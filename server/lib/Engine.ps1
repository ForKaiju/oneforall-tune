# OneForAll Tune — operation engine.
# Applies fixed catalog operations, records previous values, and restores them.

function Invoke-OTRegistryOperation {
    param($Op, $Backup)

    $regPath = Get-OTRegistryPath -Hive $Op.hive -Path $Op.path
    $keyExists = Test-Path -LiteralPath $regPath
    $existed = $false
    $oldValue = $null
    $oldKind = $null

    if ($keyExists) {
        try {
            $item = Get-ItemProperty -LiteralPath $regPath -Name $Op.name -ErrorAction Stop
            $existed = $true
            $oldValue = $item.($Op.name)
            $oldKind = (Get-Item -LiteralPath $regPath).GetValueKind($Op.name).ToString()
        } catch {
            $existed = $false
        }
    }

    Add-OTBackupEntry -Backup $Backup -Entry @{
        op = 'reg'
        hive = $Op.hive
        path = $Op.path
        name = $Op.name
        existed = $existed
        value = $oldValue
        kind = $oldKind
    }

    if ($Op.remove) {
        if ($existed) {
            Remove-ItemProperty -LiteralPath $regPath -Name $Op.name -ErrorAction Stop
        }
        return @{ ok = $true }
    }

    if (-not $keyExists) {
        New-Item -Path $regPath -Force -ErrorAction Stop | Out-Null
    }
    Set-ItemProperty -LiteralPath $regPath -Name $Op.name -Value $Op.value -Type $Op.type -ErrorAction Stop
    return @{ ok = $true }
}

function Invoke-OTServiceOperation {
    param($Op, $Backup)

    $service = Get-Service -Name $Op.name -ErrorAction Stop
    $wmi = Get-CimInstance Win32_Service -Filter "Name='$($Op.name)'" -ErrorAction Stop
    Add-OTBackupEntry -Backup $Backup -Entry @{
        op = 'service'
        name = $Op.name
        start = $wmi.StartMode
        wasRunning = ($service.Status -eq 'Running')
    }
    Set-Service -Name $Op.name -StartupType $Op.start -ErrorAction Stop
    if ($Op.start -eq 'Disabled') {
        try { Stop-Service -Name $Op.name -Force -ErrorAction Stop } catch { }
    } elseif ($service.Status -ne 'Running') {
        try { Start-Service -Name $Op.name -ErrorAction Stop } catch { }
    }
    return @{ ok = $true }
}

function Invoke-OTDismOperation {
    param($Op, $Backup)

    $feature = Get-WindowsOptionalFeature -Online -FeatureName $Op.feature -ErrorAction Stop
    Add-OTBackupEntry -Backup $Backup -Entry @{
        op = 'dism'
        feature = $Op.feature
        state = $feature.State.ToString()
    }
    if ($Op.enable) {
        if ($feature.State -ne 'Enabled') {
            Enable-WindowsOptionalFeature -Online -FeatureName $Op.feature -NoRestart -ErrorAction Stop | Out-Null
        }
    } else {
        if ($feature.State -ne 'Disabled') {
            Disable-WindowsOptionalFeature -Online -FeatureName $Op.feature -NoRestart -ErrorAction Stop | Out-Null
        }
    }
    return @{ ok = $true; restart = $true }
}

function Invoke-OTAppxOperation {
    param($Op, $Backup)

    $removed = New-Object System.Collections.ArrayList
    $packages = @(Get-AppxPackage -Name $Op.pattern -ErrorAction SilentlyContinue)
    foreach ($package in $packages) {
        [void]$removed.Add($package.PackageFullName)
        Remove-AppxPackage -Package $package.PackageFullName -ErrorAction Stop
    }

    $provisioned = New-Object System.Collections.ArrayList
    if ($Op.provisioned) {
        $prov = @(Get-AppxProvisionedPackage -Online -ErrorAction SilentlyContinue | Where-Object { $_.DisplayName -like $Op.pattern })
        foreach ($entry in $prov) {
            [void]$provisioned.Add($entry.PackageName)
            Remove-AppxProvisionedPackage -Online -PackageName $entry.PackageName -ErrorAction Stop | Out-Null
        }
    }

    Add-OTBackupEntry -Backup $Backup -Entry @{
        op = 'appx'
        pattern = $Op.pattern
        removed = @($removed)
        provisioned = @($provisioned)
        nonUndoable = $true
    }
    $Backup.nonUndoable = $true
    if ($removed.Count -eq 0 -and $provisioned.Count -eq 0) {
        return @{ ok = $true; note = 'Nothing matched on this PC.' }
    }
    return @{ ok = $true; note = "Removed $($removed.Count + $provisioned.Count) package(s)." }
}

function Invoke-OTFileOperation {
    param($Op, $Backup)

    $resolved = Resolve-OTPath -Path $Op.pattern
    $files = @(Get-ChildItem -Path $resolved -File -ErrorAction SilentlyContinue)
    if (-not $files -or $files.Count -eq 0) {
        return @{ ok = $true; note = 'No matching startup entry was present.' }
    }

    $destDir = Join-Path $Backup.dir 'files'
    if (-not (Test-Path -LiteralPath $destDir)) {
        New-Item -ItemType Directory -Path $destDir -Force | Out-Null
    }
    foreach ($file in $files) {
        $dest = Join-Path $destDir (([Guid]::NewGuid().ToString('N').Substring(0, 8)) + '-' + $file.Name)
        Move-Item -LiteralPath $file.FullName -Destination $dest -Force -ErrorAction Stop
        Add-OTBackupEntry -Backup $Backup -Entry @{
            op = 'file'
            from = $file.FullName
            to = $dest
        }
    }
    return @{ ok = $true; note = "Moved $($files.Count) startup entry(s)." }
}

function Invoke-OTCommandOperation {
    param($Op, $Backup)

    Add-OTBackupEntry -Backup $Backup -Entry @{
        op = 'cmd'
        command = $Op.command
        undo = $Op.undo
        label = $Op.label
    }

    $output = & cmd.exe /c $Op.command 2>&1
    $code = $LASTEXITCODE
    if ($null -ne $code -and $code -ne 0) {
        throw ("{0} returned exit code {1}. {2}" -f $Op.label, $code, (($output | Out-String).Trim()))
    }
    if (-not $Op.undo) {
        $Backup.nonUndoable = $true
    }
    return @{ ok = $true }
}

function Invoke-OTScriptOperation {
    param($Op, $Backup)

    Add-OTBackupEntry -Backup $Backup -Entry @{
        op = 'ps'
        script = $Op.script
        undo = $Op.undo
        label = $Op.label
    }
    $null = & ([scriptblock]::Create($Op.script))
    if (-not $Op.undo) {
        $Backup.nonUndoable = $true
    }
    return @{ ok = $true }
}

function Invoke-OTPowerOperation {
    param($Op, $Backup)

    $output = & powercfg.exe -q SCHEME_CURRENT SUB_PROCESSOR $Op.setting 2>$null
    $ac = $null
    $dc = $null
    foreach ($line in @($output)) {
        if ($line -match 'Current AC Power Setting Index:\s*(0x[0-9a-fA-F]+)') { $ac = $matches[1] }
        if ($line -match 'Current DC Power Setting Index:\s*(0x[0-9a-fA-F]+)') { $dc = $matches[1] }
    }
    Add-OTBackupEntry -Backup $Backup -Entry @{
        op = 'power'
        setting = $Op.setting
        ac = $ac
        dc = $dc
    }
    $null = & powercfg.exe -setacvalueindex SCHEME_CURRENT SUB_PROCESSOR $Op.setting $Op.value
    $null = & powercfg.exe -setdcvalueindex SCHEME_CURRENT SUB_PROCESSOR $Op.setting $Op.value
    $null = & powercfg.exe -setactive SCHEME_CURRENT
    return @{ ok = $true; restart = $false }
}

function Invoke-OTDnsOperation {
    param($Op, $Backup)

    $adapters = @(Get-NetAdapter -Physical -ErrorAction SilentlyContinue | Where-Object { $_.Status -eq 'Up' })
    if ($adapters.Count -eq 0) {
        $adapters = @(Get-NetAdapter -ErrorAction SilentlyContinue | Where-Object { $_.Status -eq 'Up' })
    }
    if ($adapters.Count -eq 0) {
        throw 'No active network adapter was found.'
    }

    $previous = @()
    foreach ($adapter in $adapters) {
        $addresses = @()
        try {
            $addresses = @((Get-DnsClientServerAddress -InterfaceIndex $adapter.ifIndex -AddressFamily IPv4 -ErrorAction Stop).ServerAddresses)
        } catch { }
        $previous += @{ interfaceIndex = $adapter.ifIndex; alias = $adapter.Name; addresses = $addresses }
    }
    Add-OTBackupEntry -Backup $Backup -Entry @{ op = 'dns'; interfaces = $previous }

    $servers = switch ($Op.provider) {
        'Cloudflare' { @('1.1.1.1', '1.0.0.1') }
        'Google'     { @('8.8.8.8', '8.8.4.4') }
        'Quad9'      { @('9.9.9.9', '149.112.112.112') }
        default      { @() }
    }

    foreach ($adapter in $adapters) {
        if ($servers.Count -eq 0) {
            Set-DnsClientServerAddress -InterfaceIndex $adapter.ifIndex -ResetServerAddresses -ErrorAction Stop
        } else {
            Set-DnsClientServerAddress -InterfaceIndex $adapter.ifIndex -ServerAddresses $servers -ErrorAction Stop
        }
    }
    return @{ ok = $true }
}

function Invoke-OTOperation {
    param($Op, $Backup)

    switch ($Op.op) {
        'reg'     { return (Invoke-OTRegistryOperation -Op $Op -Backup $Backup) }
        'service' { return (Invoke-OTServiceOperation -Op $Op -Backup $Backup) }
        'dism'    { return (Invoke-OTDismOperation -Op $Op -Backup $Backup) }
        'appx'    { return (Invoke-OTAppxOperation -Op $Op -Backup $Backup) }
        'file'    { return (Invoke-OTFileOperation -Op $Op -Backup $Backup) }
        'cmd'     { return (Invoke-OTCommandOperation -Op $Op -Backup $Backup) }
        'ps'      { return (Invoke-OTScriptOperation -Op $Op -Backup $Backup) }
        'power'   { return (Invoke-OTPowerOperation -Op $Op -Backup $Backup) }
        'dns'     { return (Invoke-OTDnsOperation -Op $Op -Backup $Backup) }
        'manual'  { return @{ ok = $false; manual = $true; message = $Op.message } }
        default   { return @{ ok = $false; manual = $true; message = "Unknown operation: $($Op.op)" } }
    }
}

function Undo-OTEntry {
    param($Entry)

    switch ($Entry.op) {
        'reg' {
            $regPath = Get-OTRegistryPath -Hive $Entry.hive -Path $Entry.path
            if ($Entry.existed) {
                if (-not (Test-Path -LiteralPath $regPath)) { New-Item -Path $regPath -Force | Out-Null }
                $type = if ($Entry.kind) { $Entry.kind } else { 'String' }
                Set-ItemProperty -LiteralPath $regPath -Name $Entry.name -Value $Entry.value -Type $type -ErrorAction Stop
            } else {
                if (Test-Path -LiteralPath $regPath) {
                    Remove-ItemProperty -LiteralPath $regPath -Name $Entry.name -ErrorAction SilentlyContinue
                }
            }
        }
        'service' {
            $start = switch ($Entry.start) { 'Auto' { 'Automatic' } default { $Entry.start } }
            Set-Service -Name $Entry.name -StartupType $start -ErrorAction Stop
            if ($Entry.wasRunning) {
                try { Start-Service -Name $Entry.name -ErrorAction Stop } catch { }
            }
        }
        'dism' {
            if ($Entry.state -eq 'Enabled') {
                Enable-WindowsOptionalFeature -Online -FeatureName $Entry.feature -NoRestart -ErrorAction Stop | Out-Null
            } else {
                Disable-WindowsOptionalFeature -Online -FeatureName $Entry.feature -NoRestart -ErrorAction Stop | Out-Null
            }
        }
        'file' {
            if ((Test-Path -LiteralPath $Entry.to) -and -not (Test-Path -LiteralPath $Entry.from)) {
                $parent = Split-Path -Parent $Entry.from
                if (-not (Test-Path -LiteralPath $parent)) { New-Item -ItemType Directory -Path $parent -Force | Out-Null }
                Move-Item -LiteralPath $Entry.to -Destination $Entry.from -Force -ErrorAction Stop
            }
        }
        'cmd' {
            if ($Entry.undo) {
                $output = & cmd.exe /c $Entry.undo 2>&1
                if ($LASTEXITCODE -ne 0) { throw ("Undo command failed: " + (($output | Out-String).Trim())) }
            }
        }
        'ps' {
            if ($Entry.undo) {
                $null = & ([scriptblock]::Create($Entry.undo))
            }
        }
        'power' {
            if ($Entry.ac) { $null = & powercfg.exe -setacvalueindex SCHEME_CURRENT SUB_PROCESSOR $Entry.setting $Entry.ac }
            if ($Entry.dc) { $null = & powercfg.exe -setdcvalueindex SCHEME_CURRENT SUB_PROCESSOR $Entry.setting $Entry.dc }
            $null = & powercfg.exe -setactive SCHEME_CURRENT
        }
        'dns' {
            foreach ($adapter in @($Entry.interfaces)) {
                if ($adapter.addresses -and @($adapter.addresses).Count -gt 0) {
                    Set-DnsClientServerAddress -InterfaceIndex $adapter.interfaceIndex -ServerAddresses @($adapter.addresses) -ErrorAction Stop
                } else {
                    Set-DnsClientServerAddress -InterfaceIndex $adapter.interfaceIndex -ResetServerAddresses -ErrorAction Stop
                }
            }
        }
        'appx' {
            return @{ ok = $false; skipped = $true; message = 'Removed Store apps are not reinstalled automatically.' }
        }
        default {
            return @{ ok = $false; skipped = $true; message = "Unknown backup entry: $($Entry.op)" }
        }
    }
    return @{ ok = $true }
}

function Undo-OTEntries {
    param($Entries)
    $results = @()
    $list = @($Entries)
    for ($i = $list.Count - 1; $i -ge 0; $i--) {
        $result = Undo-OTEntry -Entry $list[$i]
        if ($result) { $results += $result }
    }
    return $results
}

function Invoke-OTOps {
    param($Ops, $Backup)

    $start = @($Backup.entries).Count
    foreach ($op in @($Ops)) {
        $result = Invoke-OTOperation -Op $op -Backup $Backup
        if ($result -and $result.manual) {
            $all = @($Backup.entries)
            if ($all.Count -gt $start) {
                $toUndo = @($all[$start..($all.Count - 1)])
                $null = Undo-OTEntries -Entries $toUndo
                $Backup.entries = @($all | Select-Object -First $start)
            }
            return $result
        }
    }
    return @{ ok = $true }
}

function Invoke-OTTuningApply {
    param([string]$Scope, $Values)

    $backup = New-OTBackup -Kind $Scope
    $results = @()

    if ($Scope -eq 'tweaks') {
        foreach ($property in $Values.PSObject.Properties) {
            $id = $property.Name
            $desired = $property.Value
            if (-not $script:TweakOps.ContainsKey($id)) {
                $results += @{ id = $id; ok = $false; message = 'No implementation is defined for this tweak.' }
                continue
            }
            $definition = $script:TweakOps[$id]
            $ops = @()
            if ($definition.ContainsKey('choice') -and $definition.choice) {
                if ($id -eq 'dns') {
                    $ops = @((New-OTDnsOp -Provider ([string]$desired)))
                } else {
                    $results += @{ id = $id; ok = $false; message = 'This choice needs a manual step.' }
                    continue
                }
            } else {
                $isOn = ($desired -eq $true -or $desired -eq 1 -or $desired -eq '1' -or $desired -eq 'True')
                $ops = if ($isOn) { @($definition.on) } else { @($definition.off) }
            }
            if ($ops.Count -eq 0) {
                $results += @{ id = $id; ok = $false; message = 'No operation is needed or available for this value.' }
                continue
            }
            try {
                $result = Invoke-OTOps -Ops $ops -Backup $backup
                $results += @{ id = $id; ok = [bool]$result.ok; message = $result.message }
            } catch {
                $results += @{ id = $id; ok = $false; message = $_.Exception.Message }
            }
        }
    } elseif ($Scope -eq 'customize') {
        foreach ($property in $Values.PSObject.Properties) {
            $key = $property.Name
            $ops = @(Get-OTCustomizeOps -Key $key -Value $property.Value)
            if ($ops.Count -eq 0) {
                $results += @{ id = $key; ok = $false; message = 'This appearance setting is not mapped.' }
                continue
            }
            try {
                $result = Invoke-OTOps -Ops $ops -Backup $backup
                $results += @{ id = $key; ok = [bool]$result.ok; message = $result.message }
            } catch {
                $results += @{ id = $key; ok = $false; message = $_.Exception.Message }
            }
        }
    } elseif ($Scope -eq 'cpu') {
        foreach ($property in $Values.PSObject.Properties) {
            $key = $property.Name
            $ops = @(Get-OTPowerOps -Key $key -Value $property.Value)
            if ($ops.Count -eq 0) {
                $results += @{ id = $key; ok = $false; message = 'This CPU control is not supported.' }
                continue
            }
            try {
                $result = Invoke-OTOps -Ops $ops -Backup $backup
                $results += @{ id = $key; ok = [bool]$result.ok; message = $result.message }
            } catch {
                $results += @{ id = $key; ok = $false; message = $_.Exception.Message }
            }
        }
    } elseif ($Scope -eq 'gpu') {
        foreach ($property in $Values.PSObject.Properties) {
            $results += @{ id = $property.Name; ok = $false; message = 'GPU clocks, power limits, and fan curves need NVIDIA App, AMD Software, or Afterburner. OneForAll Tune does not write them.' }
        }
    } elseif ($Scope -eq 'bios') {
        foreach ($property in $Values.PSObject.Properties) {
            $results += @{ id = $property.Name; ok = $false; message = 'BIOS settings cannot be changed from Windows. Apply these in your motherboard firmware.' }
        }
    } else {
        $results += @{ id = $Scope; ok = $false; message = 'Unknown tuning scope.' }
    }

    if (@($backup.entries).Count -gt 0) {
        $null = Save-OTBackup -Backup $backup
    }
    return @{
        ok = $true
        batchId = $backup.id
        undoable = (-not $backup.nonUndoable)
        results = @($results)
    }
}

function Invoke-OTCleanupApply {
    param($Ids, [bool]$RestorePoint = $false)

    $restoreResult = $null
    if ($RestorePoint) {
        try {
            $restoreResult = New-OTRestorePoint
        } catch {
            $restoreResult = @{ ok = $false; message = $_.Exception.Message }
        }
    }

    $backup = New-OTBackup -Kind 'cleanup'
    $results = @()
    foreach ($id in @($Ids)) {
        if (-not $script:CleanupOps.ContainsKey($id)) {
            $results += @{ id = $id; ok = $false; message = 'No cleanup implementation is defined for this item.' }
            continue
        }
        try {
            $result = Invoke-OTOps -Ops @($script:CleanupOps[$id]) -Backup $backup
            $results += @{ id = $id; ok = [bool]$result.ok; message = $result.message }
        } catch {
            $results += @{ id = $id; ok = $false; message = $_.Exception.Message }
        }
    }
    if (@($backup.entries).Count -gt 0) {
        $null = Save-OTBackup -Backup $backup
    }
    return @{
        ok = $true
        batchId = $backup.id
        undoable = (-not $backup.nonUndoable)
        results = @($results)
        restorePoint = $restoreResult
    }
}

function Restore-OTBackupById {
    param([string]$Id)

    $backup = Get-OTBackup -Id $Id
    if (-not $backup) {
        return @{ ok = $false; error = 'That recovery batch was not found.' }
    }
    $entries = @($backup.entries)
    $results = @()
    for ($i = $entries.Count - 1; $i -ge 0; $i--) {
        try {
            $result = Undo-OTEntry -Entry $entries[$i]
            $results += @{ op = $entries[$i].op; ok = [bool]$result.ok; message = $result.message }
        } catch {
            $results += @{ op = $entries[$i].op; ok = $false; message = $_.Exception.Message }
        }
    }
    $failed = @($results | Where-Object { -not $_.ok })
    return @{
        ok = ($failed.Count -eq 0)
        restored = @($results | Where-Object { $_.ok }).Count
        skipped = $failed.Count
        results = @($results)
        nonUndoable = [bool]$backup.nonUndoable
    }
}

function New-OTRestorePoint {
    if (-not (Test-OTWindows)) {
        return @{ ok = $false; message = 'System restore points are only available on Windows.' }
    }
    $key = 'HKLM:\SOFTWARE\Microsoft\Windows NT\CurrentVersion\SystemRestore'
    $oldFrequency = $null
    $hadFrequency = $false
    try {
        $item = Get-ItemProperty -Path $key -Name SystemRestorePointCreationFrequency -ErrorAction Stop
        $oldFrequency = $item.SystemRestorePointCreationFrequency
        $hadFrequency = $true
    } catch { }
    try {
        if (-not (Test-Path -Path $key)) { New-Item -Path $key -Force | Out-Null }
        Set-ItemProperty -Path $key -Name SystemRestorePointCreationFrequency -Value 0 -Type DWord -ErrorAction Stop
        Enable-ComputerRestore -Drive "$env:SystemDrive\" -ErrorAction Stop
        Checkpoint-Computer -Description 'OneForAll Tune' -RestorePointType 'MODIFY_SETTINGS' -ErrorAction Stop
        return @{ ok = $true; message = 'Restore point created.' }
    } catch {
        return @{ ok = $false; message = $_.Exception.Message }
    } finally {
        try {
            if ($hadFrequency) {
                Set-ItemProperty -Path $key -Name SystemRestorePointCreationFrequency -Value $oldFrequency -Type DWord -ErrorAction SilentlyContinue
            } else {
                Remove-ItemProperty -Path $key -Name SystemRestorePointCreationFrequency -ErrorAction SilentlyContinue
            }
        } catch { }
    }
}

function Get-OTSystemInfo {
    param([switch]$Force)

    if (-not $Force -and $script:CachedSystemInfo) { return $script:CachedSystemInfo }
    if (-not (Test-OTWindows)) {
        return @{
            os = 'Windows (preview host)'
            windows = 'Windows 10/11'
            cpu = 'Windows CPU'
            gpu = 'Windows GPU'
            ram = 'Unknown'
            board = 'Unknown'
            secureBoot = 'Unknown'
            tpm = 'Unknown'
            powerPlan = 'Unknown'
            winget = 'Not detected'
            defender = 'Unknown'
            pendingReboot = $false
            freeDisk = 'Unknown'
            uptime = 'Unknown'
        }
    }

    $cpu = 'Unknown'
    $gpu = 'Unknown'
    $ram = 'Unknown'
    $board = 'Unknown'
    $os = 'Windows'
    $windows = 'Windows 10/11'
    $secureBoot = 'Unknown'
    $tpm = 'Unknown'
    $powerPlan = 'Unknown'
    $winget = 'Not detected'
    $defender = 'Unknown'
    $pendingReboot = $false
    $freeDisk = 'Unknown'
    $uptime = 'Unknown'

    try {
        $cpuInfo = Get-CimInstance Win32_Processor -ErrorAction Stop | Select-Object -First 1
        $cpu = $cpuInfo.Name.Trim()
    } catch { }
    try {
        $gpuInfo = Get-CimInstance Win32_VideoController -ErrorAction Stop | Where-Object { $_.Name -notmatch 'Basic Display' } | Select-Object -First 1
        if ($gpuInfo) { $gpu = $gpuInfo.Name.Trim() }
    } catch { }
    try {
        $cs = Get-CimInstance Win32_ComputerSystem -ErrorAction Stop
        $ram = ([math]::Round($cs.TotalPhysicalMemory / 1GB)).ToString() + ' GB'
    } catch { }
    try {
        $base = Get-CimInstance Win32_BaseBoard -ErrorAction Stop
        $board = ($base.Manufacturer + ' ' + $base.Product).Trim()
    } catch { }
    try {
        $osInfo = Get-CimInstance Win32_OperatingSystem -ErrorAction Stop
        $os = $osInfo.Caption
        $windows = $osInfo.Caption + ' · ' + $osInfo.Version
        $uptime = ((Get-Date) - $osInfo.LastBootUpTime).ToString('d\d\ hh\h\ mm\m')
        $free = ([math]::Round($osInfo.FreePhysicalMemory / 1MB, 1)).ToString() + ' GB free RAM'
    } catch { }
    try {
        $secureBoot = if (Confirm-SecureBootUEFI -ErrorAction Stop) { 'Enabled' } else { 'Disabled' }
    } catch { }
    try {
        $tpmInfo = Get-Tpm -ErrorAction Stop
        $tpm = if ($tpmInfo.TpmPresent) { 'Present' } else { 'Not present' }
    } catch { }
    try {
        $scheme = (powercfg.exe /getactivescheme 2>$null) -join ' '
        if ($scheme -match '\(([^)]+)\)') { $powerPlan = $matches[1] }
    } catch { }
    try {
        $wg = Get-OTWingetPath
        if ($wg) {
            $version = (& $wg --version 2>$null | Select-Object -First 1)
            if ($version) { $winget = [string]$version }
        }
    } catch { }
    try {
        $mp = Get-MpComputerStatus -ErrorAction Stop
        $defender = if ($mp.RealTimeProtectionEnabled) { 'On' } else { 'Off' }
    } catch { }
    try {
        $pendingReboot = (Test-Path 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Component Based Servicing\RebootPending') -or
            (Test-Path 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\WindowsUpdate\Auto Update\RebootRequired')
    } catch { }

    $script:CachedSystemInfo = @{
        os = $os
        windows = $windows
        cpu = $cpu
        gpu = $gpu
        ram = $ram
        board = $board
        secureBoot = $secureBoot
        tpm = $tpm
        powerPlan = $powerPlan
        winget = $winget
        defender = $defender
        pendingReboot = [bool]$pendingReboot
        freeDisk = $freeDisk
        uptime = $uptime
    }
    return $script:CachedSystemInfo
}

function Invoke-OTScan {
    $system = Get-OTSystemInfo -Force:$true
    $suggestions = @()

    if ($system.defender -eq 'Off') {
        $suggestions += @{ title = 'Defender real-time protection is off'; detail = 'Turn it back on unless you use another antivirus.'; action = 'tweaks'; id = 'defenderrtp' }
    }
    if ($system.pendingReboot) {
        $suggestions += @{ title = 'A restart is pending'; detail = 'Restart before applying more changes so Windows can finish its work.'; action = 'history'; id = $null }
    }
    if ($system.powerPlan -match 'Balanced') {
        $suggestions += @{ title = 'Balanced power plan is active'; detail = 'A high-performance plan can help desktops, but it raises idle power and heat.'; action = 'cpu'; id = 'boost' }
    }
    $suggestions += @{ title = 'Review the recommended tweak preset'; detail = 'A low-risk starting point is staged for you to review. Nothing applies without confirmation.'; action = 'tweaks'; id = $null }
    $suggestions += @{ title = 'Create a restore point'; detail = 'Keep a Windows snapshot before a tuning or cleanup session.'; action = 'history'; id = $null }

    return @{
        ok = $true
        system = $system
        suggestions = @($suggestions)
        summary = if ($system.pendingReboot) { 'A restart is pending.' } else { 'No blocking issues were found.' }
    }
}

function Get-OTInstalledApps {
    $winget = Get-OTWingetPath
    if (-not $winget) {
        return @{ ok = $false; error = 'winget is not available on this PC.'; mapped = @(); installed = @{} }
    }

    $lines = @()
    try {
        $lines = @(& $winget list --accept-source-agreements --disable-interactivity 2>$null)
    } catch {
        return @{ ok = $false; error = 'winget could not list installed apps.'; mapped = @(); installed = @{} }
    }

    $installed = @{}
    $mapped = @()
    foreach ($appId in $script:WingetIds.Keys) {
        $mapped += $appId
        $wingetId = $script:WingetIds[$appId]
        $match = $lines | Where-Object { $_ -match [regex]::Escape($wingetId) } | Select-Object -First 1
        if ($match) {
            $version = ''
            $parts = $match -split '\s{2,}'
            if ($parts.Count -ge 3) { $version = $parts[2].Trim() }
            $installed[$appId] = @{ version = $version }
        }
    }
    return @{ ok = $true; mapped = @($mapped); installed = $installed }
}
