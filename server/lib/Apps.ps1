# OneForAll Tune — winget jobs.
# Installs, upgrades, and removals run in a background PowerShell job so the
# local UI stays responsive. Progress is written to a small JSON file that the
# server reads; the browser polls /api/jobs/<id>.

function Start-OTWingetJob {
    param([Parameter(Mandatory = $true)]$Items)

    $winget = Get-OTWingetPath
    if (-not $winget) {
        throw 'winget is not available on this PC. Install App Installer from the Microsoft Store, then try again.'
    }

    $id = New-OTId
    $statePath = Join-Path $script:JobsDir ($id + '.json')
    $plan = @()
    foreach ($item in @($Items)) {
        $appId = [string]$item.id
        if (-not $script:WingetIds.ContainsKey($appId)) {
            $plan += @{ id = $appId; action = [string]$item.action; wingetId = $null }
        } else {
            $plan += @{ id = $appId; action = [string]$item.action; wingetId = [string]$script:WingetIds[$appId] }
        }
    }

    $initial = @{
        id = $id
        startedAt = (Get-Date).ToString('o')
        total = $plan.Count
        completed = 0
        current = $null
        done = $false
        lines = @()
        results = @()
        error = $null
    }
    [System.IO.File]::WriteAllText($statePath, (ConvertTo-Json -InputObject $initial -Depth 8 -Compress), $script:Utf8)

    $job = Start-Job -Name ('ot-winget-' + $id) -ArgumentList $statePath, $plan, $winget -ScriptBlock {
        param($StatePath, $Plan, $Winget)

        $utf8 = New-Object System.Text.UTF8Encoding($false)
        $state = @{
            id = $null
            startedAt = (Get-Date).ToString('o')
            total = $Plan.Count
            completed = 0
            current = $null
            done = $false
            lines = @()
            results = @()
            error = $null
        }
        try {
            $existing = [System.IO.File]::ReadAllText($StatePath) | ConvertFrom-Json
            $state.id = $existing.id
            $state.startedAt = $existing.startedAt
        } catch {
            $state.id = [System.IO.Path]::GetFileNameWithoutExtension($StatePath)
        }

        function Save-State {
            try {
                $json = ConvertTo-Json -InputObject $state -Depth 8 -Compress
                [System.IO.File]::WriteAllText($StatePath, $json, $utf8)
            } catch { }
        }

        function Add-Line {
            param([string]$Text)
            if ([string]::IsNullOrWhiteSpace($Text)) { return }
            $clean = ($Text -replace '\r', ' ' -replace '\s+', ' ').Trim()
            if (-not $clean) { return }
            if ($clean.Length -gt 220) { $clean = $clean.Substring(0, 220) }
            $list = @($state.lines) + @($clean)
            if ($list.Count -gt 24) { $list = @($list[$list.Count - 24..($list.Count - 1)]) }
            $state.lines = @($list)
        }

        foreach ($item in @($Plan)) {
            $state.current = $item.id
            Save-State

            if (-not $item.wingetId) {
                $state.completed = [int]$state.completed + 1
                $state.results = @($state.results) + @{ id = $item.id; ok = $false; message = 'No winget package is mapped for this app. Use the vendor download if it is not in the catalog.' }
                Save-State
                continue
            }

            $verb = switch ($item.action) {
                'remove' { 'Uninstalling' }
                'update' { 'Updating' }
                default  { 'Installing' }
            }
            Add-Line "$verb $($item.wingetId)…"
            Save-State

            $arguments = switch ($item.action) {
                'remove' {
                    @('uninstall', '--id', $item.wingetId, '-e', '--silent', '--disable-interactivity', '--accept-source-agreements')
                }
                'update' {
                    @('upgrade', '--id', $item.wingetId, '-e', '--silent', '--disable-interactivity', '--accept-package-agreements', '--accept-source-agreements')
                }
                default {
                    @('install', '--id', $item.wingetId, '-e', '--silent', '--disable-interactivity', '--accept-package-agreements', '--accept-source-agreements')
                }
            }

            $ok = $false
            $message = ''
            try {
                & $Winget @arguments 2>&1 | ForEach-Object {
                    Add-Line ([string]$_)
                    Save-State
                }
                $code = $LASTEXITCODE
                if ($null -eq $code -or $code -eq 0) {
                    $ok = $true
                    $message = "$verb completed."
                } else {
                    $message = ("winget exited with code {0}." -f $code)
                }
            } catch {
                $message = $_.Exception.Message
            }

            if (-not $ok) {
                if (-not $message) { $message = 'winget did not finish this package.' }
                if ($message.Length -gt 400) { $message = $message.Substring(0, 400) }
            }
            $state.completed = [int]$state.completed + 1
            $state.results = @($state.results) + @{ id = $item.id; ok = $ok; message = $message }
            Add-Line ("{0}: {1}" -f $item.id, $(if ($ok) { 'done' } else { 'failed' }))
            Save-State
        }

        $state.done = $true
        $state.current = $null
        $state.lines = @($state.lines) + @('All winget work finished.')
        Save-State
    }

    return @{ jobId = $id }
}

function Get-OTJobState {
    param([Parameter(Mandatory = $true)][string]$Id)

    if ($Id -notmatch '^[a-zA-Z0-9]+$') { return $null }
    $statePath = Join-Path $script:JobsDir ($Id + '.json')
    if (-not (Test-Path -LiteralPath $statePath)) { return $null }

    $state = $null
    for ($attempt = 0; $attempt -lt 3; $attempt++) {
        try {
            $state = [System.IO.File]::ReadAllText($statePath) | ConvertFrom-Json
            break
        } catch {
            Start-Sleep -Milliseconds 60
        }
    }
    if (-not $state) { return @{ id = $Id; missing = $true } }

    if ($state.done) {
        Get-Job -Name ('ot-winget-' + $Id) -ErrorAction SilentlyContinue | Remove-Job -Force -ErrorAction SilentlyContinue
    }
    return $state
}
