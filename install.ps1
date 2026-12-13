# OneForAll Tune — installer.
# Usage (Windows PowerShell):
#   irm https://raw.githubusercontent.com/ForKaiju/oneforall-tune/main/install.ps1 | iex
# Optional flags cannot be passed through the one-liner; clone the repo and run
# this file directly for -Port, -NoLaunch, or -Uninstall.

[CmdletBinding()]
param(
    [int]$Port = 0,
    [switch]$NoLaunch,
    [switch]$Uninstall,
    [switch]$KeepData
)

$ErrorActionPreference = 'Stop'

if ($env:OS -ne 'Windows_NT') {
    Write-Host 'OneForAll Tune installs on Windows 10 or Windows 11.' -ForegroundColor Red
    exit 1
}

$repo = 'ForKaiju/oneforall-tune'
$branch = 'main'
$dataRoot = Join-Path $env:LOCALAPPDATA 'OneForAllTune'
$appRoot = Join-Path $dataRoot 'app'
$launcher = Join-Path $appRoot 'server\Start.ps1'
$shortcutPath = Join-Path ([Environment]::GetFolderPath('Desktop')) 'OneForAll Tune.lnk'

function Remove-OneForAllShortcut {
    if (Test-Path -LiteralPath $shortcutPath) {
        Remove-Item -LiteralPath $shortcutPath -Force -ErrorAction SilentlyContinue
    }
    $startMenu = Join-Path ([Environment]::GetFolderPath('Programs')) 'OneForAll Tune.lnk'
    if (Test-Path -LiteralPath $startMenu) {
        Remove-Item -LiteralPath $startMenu -Force -ErrorAction SilentlyContinue
    }
}

if ($Uninstall) {
    Write-Host 'Removing OneForAll Tune…' -ForegroundColor Yellow
    Remove-OneForAllShortcut
    if (Test-Path -LiteralPath $appRoot) {
        Remove-Item -LiteralPath $appRoot -Recurse -Force -ErrorAction SilentlyContinue
    }
    if (-not $KeepData -and (Test-Path -LiteralPath $dataRoot)) {
        $backups = Join-Path $dataRoot 'backups'
        if (Test-Path -LiteralPath $backups) {
            Write-Host ("Recovery snapshots are still in {0}" -f $backups) -ForegroundColor DarkGray
        }
    }
    Write-Host 'OneForAll Tune was removed. Windows changes that were already applied stay in place.' -ForegroundColor Green
    exit 0
}

Write-Host ''
Write-Host '  OneForAll Tune' -ForegroundColor Cyan
Write-Host '  Installing the local app and PowerShell engine…' -ForegroundColor White
Write-Host ''

if (-not (Test-Path -LiteralPath $dataRoot)) {
    New-Item -ItemType Directory -Path $dataRoot -Force | Out-Null
}

$tempZip = Join-Path ([System.IO.Path]::GetTempPath()) ('oneforall-tune-' + [Guid]::NewGuid().ToString('N') + '.zip')
$tempDir = Join-Path ([System.IO.Path]::GetTempPath()) ('oneforall-tune-' + [Guid]::NewGuid().ToString('N'))
$url = "https://codeload.github.com/$repo/zip/refs/heads/$branch"

try {
    Write-Host "  Downloading $repo ($branch)…" -ForegroundColor DarkGray
    $progress = $ProgressPreference
    $ProgressPreference = 'SilentlyContinue'
    Invoke-WebRequest -Uri $url -OutFile $tempZip -UseBasicParsing
    $ProgressPreference = $progress

    Expand-Archive -LiteralPath $tempZip -DestinationPath $tempDir -Force
    $inner = Get-ChildItem -LiteralPath $tempDir -Directory | Select-Object -First 1
    if (-not $inner) { throw 'The downloaded archive was empty.' }

    if (Test-Path -LiteralPath $appRoot) {
        Remove-Item -LiteralPath $appRoot -Recurse -Force
    }
    New-Item -ItemType Directory -Path $appRoot -Force | Out-Null
    Get-ChildItem -LiteralPath $inner.FullName -Force | ForEach-Object {
        Move-Item -LiteralPath $_.FullName -Destination $appRoot -Force
    }

    if (-not (Test-Path -LiteralPath $launcher)) {
        throw 'The download did not contain server\Start.ps1.'
    }

    try {
        $shell = New-Object -ComObject WScript.Shell
        $shortcut = $shell.CreateShortcut($shortcutPath)
        $shortcut.TargetPath = Join-Path $env:SystemRoot 'System32\WindowsPowerShell\v1.0\powershell.exe'
        $shortcut.Arguments = '-NoProfile -ExecutionPolicy Bypass -File "' + $launcher + '"'
        $shortcut.WorkingDirectory = $appRoot
        $shortcut.Description = 'OneForAll Tune — local Windows tuning dashboard'
        $shortcut.IconLocation = '%SystemRoot%\System32\shell32.dll,21'
        $shortcut.Save()
        Write-Host '  Desktop shortcut created.' -ForegroundColor DarkGray
    } catch {
        Write-Host '  Could not create the desktop shortcut; launch Start-OneForAllTune.cmd instead.' -ForegroundColor Yellow
    }

    Write-Host ''
    Write-Host ("  Installed to {0}" -f $appRoot) -ForegroundColor Green
    Write-Host '  The app runs on 127.0.0.1 only and asks for administrator rights when it starts.' -ForegroundColor DarkGray
    Write-Host ''

    if (-not $NoLaunch) {
        $arguments = @('-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', $launcher)
        if ($Port -gt 0) { $arguments += @('-Port', $Port) }
        Start-Process -FilePath (Join-Path $env:SystemRoot 'System32\WindowsPowerShell\v1.0\powershell.exe') -ArgumentList $arguments
    } else {
        Write-Host '  Launch later with the Desktop shortcut or Start-OneForAllTune.cmd.' -ForegroundColor White
    }
} finally {
    if (Test-Path -LiteralPath $tempZip) { Remove-Item -LiteralPath $tempZip -Force -ErrorAction SilentlyContinue }
    if (Test-Path -LiteralPath $tempDir) { Remove-Item -LiteralPath $tempDir -Recurse -Force -ErrorAction SilentlyContinue }
}
