# OneForAll Tune — shared server helpers.
# Windows PowerShell 5.1 compatible. No external modules are required.

$script:ServerDir = Split-Path -Parent $PSScriptRoot
$script:AppRoot = Split-Path -Parent $script:ServerDir
if ([string]::IsNullOrWhiteSpace($env:LOCALAPPDATA)) {
    $script:DataRoot = Join-Path ([System.IO.Path]::GetTempPath()) 'OneForAllTune'
} else {
    $script:DataRoot = Join-Path $env:LOCALAPPDATA 'OneForAllTune'
}
$script:BackupsDir = Join-Path $script:DataRoot 'backups'
$script:JobsDir = Join-Path $script:DataRoot 'jobs'
$script:LogsDir = Join-Path $script:DataRoot 'logs'
$script:Utf8 = New-Object System.Text.UTF8Encoding($false)

function Initialize-OTEnvironment {
    foreach ($dir in @($script:DataRoot, $script:BackupsDir, $script:JobsDir, $script:LogsDir)) {
        if (-not (Test-Path -LiteralPath $dir)) {
            New-Item -ItemType Directory -Path $dir -Force | Out-Null
        }
    }
}

function Write-OTLog {
    param(
        [Parameter(Mandatory = $true)][string]$Message,
        [ValidateSet('INFO', 'WARN', 'ERROR', 'DEBUG')][string]$Level = 'INFO'
    )
    $stamp = (Get-Date).ToString('HH:mm:ss')
    $line = "[$stamp] [$Level] $Message"
    switch ($Level) {
        'ERROR' { Write-Host $line -ForegroundColor Red }
        'WARN'  { Write-Host $line -ForegroundColor Yellow }
        'DEBUG' { Write-Host $line -ForegroundColor DarkGray }
        default { Write-Host $line }
    }
    try {
        $file = Join-Path $script:LogsDir ('server-' + (Get-Date).ToString('yyyy-MM-dd') + '.log')
        [System.IO.File]::AppendAllText($file, $line + [Environment]::NewLine, $script:Utf8)
    } catch {
        # Logging must never take down the server.
    }
}

function New-OTId {
    return [Guid]::NewGuid().ToString('N').Substring(0, 12)
}

function Test-OTAdmin {
    try {
        $identity = [Security.Principal.WindowsIdentity]::GetCurrent()
        $principal = New-Object Security.Principal.WindowsPrincipal($identity)
        return $principal.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
    } catch {
        return $false
    }
}

function Test-OTWindows {
    return ($env:OS -eq 'Windows_NT')
}

function Read-OTJsonBody {
    param([Parameter(Mandatory = $true)]$Context)
    $reader = New-Object System.IO.StreamReader($Context.Request.InputStream, [System.Text.Encoding]::UTF8)
    try {
        $text = $reader.ReadToEnd()
    } finally {
        $reader.Close()
    }
    if ([string]::IsNullOrWhiteSpace($text)) { return @{} }
    try {
        return ($text | ConvertFrom-Json)
    } catch {
        throw 'The request body was not valid JSON.'
    }
}

function Send-OTJson {
    param(
        [Parameter(Mandatory = $true)]$Context,
        $Data,
        [int]$StatusCode = 200
    )
    $json = ConvertTo-Json -InputObject $Data -Depth 12 -Compress
    $bytes = [System.Text.Encoding]::UTF8.GetBytes($json)
    $Context.Response.StatusCode = $StatusCode
    $Context.Response.ContentType = 'application/json; charset=utf-8'
    $Context.Response.Headers['Cache-Control'] = 'no-store'
    $Context.Response.Headers['X-Content-Type-Options'] = 'nosniff'
    $Context.Response.ContentLength64 = $bytes.Length
    $Context.Response.OutputStream.Write($bytes, 0, $bytes.Length)
    $Context.Response.OutputStream.Close()
}

function Send-OTError {
    param(
        [Parameter(Mandatory = $true)]$Context,
        [string]$Message = 'Request failed.',
        [int]$StatusCode = 400
    )
    Send-OTJson -Context $Context -StatusCode $StatusCode -Data @{
        ok = $false
        error = $Message
    }
}

function Send-OTBytes {
    param(
        [Parameter(Mandatory = $true)]$Context,
        [Parameter(Mandatory = $true)][byte[]]$Bytes,
        [Parameter(Mandatory = $true)][string]$ContentType,
        [int]$StatusCode = 200
    )
    $Context.Response.StatusCode = $StatusCode
    $Context.Response.ContentType = $ContentType
    $Context.Response.Headers['Cache-Control'] = 'no-store'
    $Context.Response.Headers['X-Content-Type-Options'] = 'nosniff'
    $Context.Response.ContentLength64 = $Bytes.Length
    $Context.Response.OutputStream.Write($Bytes, 0, $Bytes.Length)
    $Context.Response.OutputStream.Close()
}

function Get-OTMimeType {
    param([Parameter(Mandatory = $true)][string]$Path)
    switch ([System.IO.Path]::GetExtension($Path).ToLowerInvariant()) {
        '.html' { return 'text/html; charset=utf-8' }
        '.htm'  { return 'text/html; charset=utf-8' }
        '.css'  { return 'text/css; charset=utf-8' }
        '.js'   { return 'text/javascript; charset=utf-8' }
        '.json' { return 'application/json; charset=utf-8' }
        '.svg'  { return 'image/svg+xml' }
        '.png'  { return 'image/png' }
        '.jpg'  { return 'image/jpeg' }
        '.jpeg' { return 'image/jpeg' }
        '.webp' { return 'image/webp' }
        '.gif'  { return 'image/gif' }
        '.ico'  { return 'image/x-icon' }
        '.woff' { return 'font/woff' }
        '.woff2'{ return 'font/woff2' }
        '.ttf'  { return 'font/ttf' }
        '.txt'  { return 'text/plain; charset=utf-8' }
        '.md'   { return 'text/markdown; charset=utf-8' }
        '.ps1'  { return 'text/plain; charset=utf-8' }
        default { return 'application/octet-stream' }
    }
}

function Write-OTTextFile {
    param(
        [Parameter(Mandatory = $true)][string]$Path,
        [Parameter(Mandatory = $true)][string]$Text
    )
    $tmp = $Path + '.tmp'
    [System.IO.File]::WriteAllText($tmp, $Text, $script:Utf8)
    Move-Item -LiteralPath $tmp -Destination $Path -Force
}

function Read-OTStateFile {
    param([Parameter(Mandatory = $true)][string]$Path)
    if (-not (Test-Path -LiteralPath $Path)) { return $null }
    try {
        return (Get-Content -LiteralPath $Path -Raw -Encoding UTF8 | ConvertFrom-Json)
    } catch {
        return $null
    }
}

function Save-OTStateFile {
    param(
        [Parameter(Mandatory = $true)][string]$Path,
        [Parameter(Mandatory = $true)]$State
    )
    $json = ConvertTo-Json -InputObject $State -Depth 12 -Compress
    Write-OTTextFile -Path $Path -Text $json
}

function New-OTBackup {
    param([string]$Kind = 'tweaks')
    $id = New-OTId
    $dir = Join-Path $script:BackupsDir $id
    New-Item -ItemType Directory -Path $dir -Force | Out-Null
    return @{
        id = $id
        kind = $Kind
        createdAt = (Get-Date).ToString('o')
        dir = $dir
        entries = @()
        nonUndoable = $false
    }
}

function Save-OTBackup {
    param([Parameter(Mandatory = $true)]$Backup)
    $path = Join-Path $script:BackupsDir ($Backup.id + '.json')
    $copy = @{
        id = $Backup.id
        kind = $Backup.kind
        createdAt = $Backup.createdAt
        dir = $Backup.dir
        nonUndoable = [bool]$Backup.nonUndoable
        entries = @($Backup.entries)
    }
    Write-OTTextFile -Path $path -Text (ConvertTo-Json -InputObject $copy -Depth 14)
    return $path
}

function Get-OTBackup {
    param([Parameter(Mandatory = $true)][string]$Id)
    if ($Id -notmatch '^[a-zA-Z0-9]+$') { return $null }
    $path = Join-Path $script:BackupsDir ($Id + '.json')
    if (-not (Test-Path -LiteralPath $path)) { return $null }
    try {
        return (Get-Content -LiteralPath $path -Raw -Encoding UTF8 | ConvertFrom-Json)
    } catch {
        return $null
    }
}

function Add-OTBackupEntry {
    param(
        [Parameter(Mandatory = $true)]$Backup,
        [Parameter(Mandatory = $true)]$Entry
    )
    $Backup.entries = @($Backup.entries) + @($Entry)
}

function Resolve-OTPath {
    param([Parameter(Mandatory = $true)][string]$Path)
    return [Environment]::ExpandEnvironmentVariables($Path)
}

function Get-OTRegistryPath {
    param([string]$Hive, [string]$Path)
    switch ($Hive.ToUpperInvariant()) {
        'HKLM' { return "HKLM:\$Path" }
        'HKCU' { return "HKCU:\$Path" }
        'HKCR' { return "HKCR:\$Path" }
        'HKU'  { return "HKU:\$Path" }
        default { throw "Unsupported registry hive: $Hive" }
    }
}

function Get-OTWingetPath {
    $command = Get-Command winget.exe -ErrorAction SilentlyContinue
    if ($command) { return $command.Source }
    $candidates = @()
    if ($env:LOCALAPPDATA) { $candidates += (Join-Path $env:LOCALAPPDATA 'Microsoft\WindowsApps\winget.exe') }
    if ($env:ProgramFiles) { $candidates += (Join-Path $env:ProgramFiles 'WindowsApps\winget.exe') }
    foreach ($candidate in $candidates) {
        if ($candidate -and (Test-Path -LiteralPath $candidate)) { return $candidate }
    }
    return $null
}

Initialize-OTEnvironment
