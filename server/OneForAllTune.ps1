# OneForAll Tune — local Windows server.
# Windows PowerShell 5.1 compatible. Listens on 127.0.0.1 only and serves the
# app plus a small JSON API. Nothing is exposed to the LAN.

[CmdletBinding()]
param(
    [int]$Port = 8730,
    [switch]$NoBrowser,
    [switch]$PreviewOnly
)

$ErrorActionPreference = 'Stop'
$script:Root = Split-Path -Parent $PSScriptRoot
. (Join-Path $PSScriptRoot 'lib\Common.ps1')
. (Join-Path $PSScriptRoot 'lib\Catalog.ps1')
. (Join-Path $PSScriptRoot 'lib\Engine.ps1')
. (Join-Path $PSScriptRoot 'lib\Apps.ps1')

$script:Token = [Guid]::NewGuid().ToString('N')
$script:ShutdownRequested = $false
$script:StartedAt = Get-Date
$script:Version = '2.4.0'
$script:AllowedHosts = @()

function Test-OTLoopbackRequest {
    param($Context)
    $remote = $Context.Request.RemoteEndPoint
    if (-not $remote) { return $false }
    return ([System.Net.IPAddress]::IsLoopback($remote.Address))
}

function Test-OTHostHeader {
    param($Context)
    $hostHeader = [string]$Context.Request.Headers['Host']
    if ([string]::IsNullOrWhiteSpace($hostHeader)) { return $false }
    return ($script:AllowedHosts -contains $hostHeader.ToLowerInvariant())
}

function Test-OTOrigin {
    param($Context)
    $origin = [string]$Context.Request.Headers['Origin']
    if ([string]::IsNullOrWhiteSpace($origin)) { return $true }
    return ($script:AllowedHosts | ForEach-Object { "http://$_" }) -contains $origin.ToLowerInvariant()
}

function Test-OTToken {
    param($Context)
    $provided = [string]$Context.Request.Headers['X-OT-Token']
    if ([string]::IsNullOrWhiteSpace($provided)) { return $false }
    return ($provided -eq $script:Token)
}

function Write-OTResponse {
    param(
        $Context,
        [int]$StatusCode,
        [byte[]]$Bytes,
        [string]$ContentType,
        [string]$Method = 'GET'
    )
    $response = $Context.Response
    $response.StatusCode = $StatusCode
    $response.ContentType = $ContentType
    $response.Headers['Cache-Control'] = 'no-store'
    $response.Headers['X-Content-Type-Options'] = 'nosniff'
    $response.Headers['Referrer-Policy'] = 'no-referrer'
    $response.Headers['X-Frame-Options'] = 'DENY'
    $response.ContentLength64 = $Bytes.Length
    if ($Method -ne 'HEAD') {
        $response.OutputStream.Write($Bytes, 0, $Bytes.Length)
    }
    $response.OutputStream.Close()
}

function Send-OTFile {
    param($Context, [string]$RelativePath)

    $clean = [Uri]::UnescapeDataString($RelativePath)
    $clean = $clean.Replace('\', '/').TrimStart('/')
    if ([string]::IsNullOrWhiteSpace($clean)) { $clean = 'index.html' }
    if ($clean -match '\0') {
        Send-OTError -Context $Context -Message 'Invalid path.' -StatusCode 400
        return
    }
    if ($clean -eq 'server' -or $clean.StartsWith('server/') -or $clean -match '(^|/)\.') {
        Send-OTError -Context $Context -Message 'Not found.' -StatusCode 404
        return
    }

    $full = [System.IO.Path]::GetFullPath((Join-Path $script:Root $clean))
    $rootFull = [System.IO.Path]::GetFullPath($script:Root)
    if (-not $full.StartsWith($rootFull + [System.IO.Path]::DirectorySeparatorChar, [StringComparison]::OrdinalIgnoreCase)) {
        Send-OTError -Context $Context -Message 'Not found.' -StatusCode 404
        return
    }
    if (-not (Test-Path -LiteralPath $full -PathType Leaf)) {
        Send-OTError -Context $Context -Message 'Not found.' -StatusCode 404
        return
    }

    $bytes = [System.IO.File]::ReadAllBytes($full)
    Write-OTResponse -Context $Context -StatusCode 200 -Bytes $bytes -ContentType (Get-OTMimeType -Path $full) -Method $Context.Request.HttpMethod
}

function Invoke-OTApi {
    param($Context, [string]$Path)

    $method = $Context.Request.HttpMethod.ToUpperInvariant()

    if ($Path -eq '/api/health') {
        if ($method -ne 'GET') {
            Send-OTError -Context $Context -Message 'Method not allowed.' -StatusCode 405
            return
        }
        $system = Get-OTSystemInfo
        Send-OTJson -Context $Context -Data @{
            ok = $true
            app = 'OneForAll Tune'
            version = $script:Version
            token = $script:Token
            port = $Port
            elevated = (Test-OTAdmin)
            os = $system.windows
            startedAt = $script:StartedAt.ToString('o')
            previewOnly = [bool]$PreviewOnly
            system = $system
        }
        return
    }

    if (-not (Test-OTToken -Context $Context)) {
        Send-OTError -Context $Context -Message 'Missing or invalid session token. Reload the app from the launcher.' -StatusCode 403
        return
    }

    if ($Path -eq '/api/system') {
        Send-OTJson -Context $Context -Data @{ ok = $true; system = (Get-OTSystemInfo -Force) }
        return
    }

    if ($method -eq 'POST' -and -not (Test-OTOrigin -Context $Context)) {
        Send-OTError -Context $Context -Message 'This request did not come from the local app.' -StatusCode 403
        return
    }

    if ($PreviewOnly -and @('/api/tuning/apply', '/api/cleanup/apply', '/api/restorepoint', '/api/apps/apply') -contains $Path) {
        Send-OTError -Context $Context -Message 'The server is running in preview-only mode. Start it without -PreviewOnly to apply changes.' -StatusCode 403
        return
    }

    if ($Path -eq '/api/tuning/apply') {
        if ($method -ne 'POST') { Send-OTError -Context $Context -Message 'Method not allowed.' -StatusCode 405; return }
        $body = Read-OTJsonBody -Context $Context
        $scope = [string]$body.scope
        $allowed = @('tweaks', 'customize', 'cpu', 'gpu', 'bios')
        if ($allowed -notcontains $scope) {
            Send-OTError -Context $Context -Message 'Unknown tuning scope.' -StatusCode 400
            return
        }
        $result = Invoke-OTTuningApply -Scope $scope -Values $body.values
        Send-OTJson -Context $Context -Data $result
        return
    }

    if ($Path -eq '/api/cleanup/apply') {
        if ($method -ne 'POST') { Send-OTError -Context $Context -Message 'Method not allowed.' -StatusCode 405; return }
        $body = Read-OTJsonBody -Context $Context
        $ids = @($body.ids)
        if ($ids.Count -eq 0) {
            Send-OTError -Context $Context -Message 'Select at least one cleanup item.' -StatusCode 400
            return
        }
        $result = Invoke-OTCleanupApply -Ids $ids -RestorePoint ([bool]$body.restorePoint)
        Send-OTJson -Context $Context -Data $result
        return
    }

    if ($Path -eq '/api/restorepoint') {
        if ($method -ne 'POST') { Send-OTError -Context $Context -Message 'Method not allowed.' -StatusCode 405; return }
        Send-OTJson -Context $Context -Data (New-OTRestorePoint)
        return
    }

    if ($Path -eq '/api/scan') {
        if ($method -ne 'POST') { Send-OTError -Context $Context -Message 'Method not allowed.' -StatusCode 405; return }
        Send-OTJson -Context $Context -Data (Invoke-OTScan)
        return
    }

    if ($Path -eq '/api/undo') {
        if ($method -ne 'POST') { Send-OTError -Context $Context -Message 'Method not allowed.' -StatusCode 405; return }
        $body = Read-OTJsonBody -Context $Context
        $batchId = [string]$body.batchId
        if ([string]::IsNullOrWhiteSpace($batchId)) {
            Send-OTError -Context $Context -Message 'A recovery batch id is required.' -StatusCode 400
            return
        }
        Send-OTJson -Context $Context -Data (Restore-OTBackupById -Id $batchId)
        return
    }

    if ($Path -eq '/api/apps/installed') {
        if ($method -ne 'GET') { Send-OTError -Context $Context -Message 'Method not allowed.' -StatusCode 405; return }
        Send-OTJson -Context $Context -Data (Get-OTInstalledApps)
        return
    }

    if ($Path -eq '/api/apps/apply') {
        if ($method -ne 'POST') { Send-OTError -Context $Context -Message 'Method not allowed.' -StatusCode 405; return }
        $body = Read-OTJsonBody -Context $Context
        $items = @($body.items)
        if ($items.Count -eq 0) {
            Send-OTError -Context $Context -Message 'Select at least one app.' -StatusCode 400
            return
        }
        $clean = @()
        foreach ($item in $items) {
            $action = [string]$item.action
            if (@('install', 'update', 'remove') -notcontains $action) { $action = 'install' }
            $clean += @{ id = [string]$item.id; action = $action }
        }
        try {
            $job = Start-OTWingetJob -Items $clean
            Send-OTJson -Context $Context -Data @{ ok = $true; jobId = $job.jobId }
        } catch {
            Send-OTError -Context $Context -Message $_.Exception.Message -StatusCode 500
        }
        return
    }

    if ($Path -match '^/api/jobs/([a-zA-Z0-9]+)$') {
        if ($method -ne 'GET') { Send-OTError -Context $Context -Message 'Method not allowed.' -StatusCode 405; return }
        $state = Get-OTJobState -Id $matches[1]
        if (-not $state) {
            Send-OTJson -Context $Context -StatusCode 404 -Data @{ ok = $false; missing = $true; error = 'That job was not found.' }
            return
        }
        Send-OTJson -Context $Context -Data $state
        return
    }

    if ($Path -eq '/api/shutdown') {
        if ($method -ne 'POST') { Send-OTError -Context $Context -Message 'Method not allowed.' -StatusCode 405; return }
        Send-OTJson -Context $Context -Data @{ ok = $true; message = 'OneForAll Tune is stopping.' }
        $script:ShutdownRequested = $true
        return
    }

    Send-OTError -Context $Context -Message 'Unknown API route.' -StatusCode 404
}

function Invoke-OTRequest {
    param($Context)
    try {
        if (-not (Test-OTLoopbackRequest -Context $Context)) {
            Send-OTError -Context $Context -Message 'Local connections only.' -StatusCode 403
            return
        }
        if (-not (Test-OTHostHeader -Context $Context)) {
            Send-OTError -Context $Context -Message 'This server only answers to 127.0.0.1.' -StatusCode 421
            return
        }

        $rawPath = $Context.Request.Url.AbsolutePath
        if ([string]::IsNullOrWhiteSpace($rawPath)) { $rawPath = '/' }

        if ($rawPath.StartsWith('/api/')) {
            Invoke-OTApi -Context $Context -Path $rawPath
            return
        }

        if ($Context.Request.HttpMethod -ne 'GET' -and $Context.Request.HttpMethod -ne 'HEAD') {
            Send-OTError -Context $Context -Message 'Method not allowed.' -StatusCode 405
            return
        }

        if ($rawPath -eq '/' -or $rawPath -eq '') {
            Send-OTFile -Context $Context -RelativePath 'index.html'
            return
        }
        Send-OTFile -Context $Context -RelativePath $rawPath
    } catch {
        $message = $_.Exception.Message
        Write-OTLog -Message ("Request failed: {0}" -f $message) -Level 'ERROR'
        try {
            Send-OTError -Context $Context -Message $message -StatusCode 500
        } catch { }
    }
}

function Start-OTServer {
    $listener = New-Object System.Net.HttpListener
    $prefix = "http://127.0.0.1:$Port/"
    $listener.Prefixes.Add($prefix)
    $script:AllowedHosts = @(
        ("127.0.0.1:" + $Port),
        ("localhost:" + $Port)
    )

    try {
        $listener.Start()
    } catch {
        throw ("Could not listen on {0}. Pick another port with -Port. {1}" -f $prefix, $_.Exception.Message)
    }

    $admin = Test-OTAdmin
    Write-Host ''
    Write-Host '  OneForAll Tune' -ForegroundColor Cyan
    Write-Host ("  Server ready at {0}" -f $prefix) -ForegroundColor White
    Write-Host ("  Session token: {0}" -f $script:Token) -ForegroundColor DarkGray
    if ($admin) {
        Write-Host '  Running as administrator: all tuning and cleanup steps are available.' -ForegroundColor Green
    } else {
        Write-Host '  Running without elevation: Windows-protected changes will be reported as skipped.' -ForegroundColor Yellow
    }
    if ($PreviewOnly) {
        Write-Host '  Preview-only mode: no changes will be applied.' -ForegroundColor Yellow
    }
    Write-Host '  Press Ctrl+C or use Stop server in the app to quit.' -ForegroundColor DarkGray
    Write-Host ''

    if (-not $NoBrowser) {
        try {
            if ($env:OS -eq 'Windows_NT') {
                # explorer.exe hands the URL to the normal user session, so the
                # browser does not inherit this elevated PowerShell process.
                Start-Process -FilePath 'explorer.exe' -ArgumentList $prefix | Out-Null
            } else {
                Start-Process $prefix | Out-Null
            }
        } catch {
            Write-OTLog -Message 'Could not open the default browser automatically.' -Level 'WARN'
        }
    }

    try {
        while (-not $script:ShutdownRequested) {
            $context = $listener.GetContext()
            Invoke-OTRequest -Context $context
        }
    } finally {
        try { $listener.Stop() } catch { }
        try { $listener.Close() } catch { }
        Write-OTLog -Message 'Server stopped.'
    }
}

Write-OTLog -Message ("Starting OneForAll Tune {0} on port {1} (admin={2}, preview={3})" -f $script:Version, $Port, (Test-OTAdmin), [bool]$PreviewOnly)
Start-OTServer
