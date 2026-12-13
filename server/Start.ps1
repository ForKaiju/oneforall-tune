# OneForAll Tune — launcher.
# Starts the local Windows server and opens the app in the default browser.
# Elevation is requested with a normal UAC prompt; declining keeps the app in
# limited mode instead of failing closed.

[CmdletBinding()]
param(
    [int]$Port = 0,
    [switch]$NoBrowser,
    [switch]$NoElevate,
    [switch]$PreviewOnly,
    [switch]$Elevated
)

$ErrorActionPreference = 'Stop'
$script:Here = $PSScriptRoot
$serverScript = Join-Path $script:Here 'OneForAllTune.ps1'

if (-not (Test-Path -LiteralPath $serverScript)) {
    Write-Host 'OneForAllTune.ps1 is missing. Re-download the project.' -ForegroundColor Red
    exit 1
}

function Test-IsAdmin {
    try {
        $identity = [Security.Principal.WindowsIdentity]::GetCurrent()
        $principal = New-Object Security.Principal.WindowsPrincipal($identity)
        return $principal.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
    } catch {
        return $false
    }
}

function Find-FreePort {
    foreach ($candidate in 8730..8749) {
        $listener = $null
        try {
            $listener = New-Object System.Net.Sockets.TcpListener([System.Net.IPAddress]::Loopback, $candidate)
            $listener.Start()
            $listener.Stop()
            return $candidate
        } catch {
            if ($listener) { try { $listener.Stop() } catch { } }
        }
    }
    return 8730
}

if ($Port -le 0) { $Port = Find-FreePort }

if (-not (Test-IsAdmin) -and -not $NoElevate -and -not $Elevated) {
    if ($env:OS -eq 'Windows_NT') {
        Write-Host 'OneForAll Tune asks for administrator rights so Windows settings can be changed.' -ForegroundColor Yellow
        $arguments = @(
            '-NoProfile',
            '-ExecutionPolicy', 'Bypass',
            '-File', ('"' + $PSCommandPath.Replace('"', '""') + '"'),
            '-Port', $Port,
            '-Elevated'
        )
        if ($NoBrowser) { $arguments += '-NoBrowser' }
        if ($PreviewOnly) { $arguments += '-PreviewOnly' }
        $windowsPowerShell = Join-Path $env:SystemRoot 'System32\WindowsPowerShell\v1.0\powershell.exe'
        if (-not (Test-Path -LiteralPath $windowsPowerShell)) { $windowsPowerShell = 'powershell.exe' }
        try {
            Start-Process -FilePath $windowsPowerShell -Verb RunAs -ArgumentList $arguments | Out-Null
            exit 0
        } catch {
            Write-Host 'Elevation was declined. Continuing in limited mode; protected changes will be skipped.' -ForegroundColor Yellow
            Start-Sleep -Seconds 2
        }
    }
}

if ($env:OS -ne 'Windows_NT') {
    Write-Host 'This is not Windows. The server will run in preview mode with read-only system information.' -ForegroundColor Yellow
    $PreviewOnly = $true
}

& $serverScript -Port $Port -NoBrowser:$NoBrowser -PreviewOnly:$PreviewOnly
