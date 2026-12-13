# OneForAll Tune — operation catalog.
# Every operation is a fixed, reviewable unit. Nothing here accepts free-form
# commands from the browser: the server only runs operations defined below.

function New-OTRegOp {
    param(
        [string]$Hive,
        [string]$Path,
        [string]$Name,
        [string]$Type = 'DWord',
        $Value = 1
    )
    return @{ op = 'reg'; hive = $Hive; path = $Path; name = $Name; type = $Type; value = $Value }
}

function New-OTRegDelOp {
    param([string]$Hive, [string]$Path, [string]$Name)
    return @{ op = 'reg'; hive = $Hive; path = $Path; name = $Name; remove = $true }
}

function New-OTServiceOp {
    param([string]$Name, [string]$Start)
    return @{ op = 'service'; name = $Name; start = $Start }
}

function New-OTCmdOp {
    param([string]$Command, [string]$Undo = $null, [string]$Label = 'command')
    return @{ op = 'cmd'; command = $Command; undo = $Undo; label = $Label }
}

function New-OTScriptOp {
    param([string]$Script, [string]$Undo = $null, [string]$Label = 'script')
    return @{ op = 'ps'; script = $Script; undo = $Undo; label = $Label }
}

function New-OTDismOp {
    param([string]$Feature, [bool]$Enable = $false)
    return @{ op = 'dism'; feature = $Feature; enable = $Enable }
}

function New-OTAppxOp {
    param([string]$Pattern, [bool]$Provisioned = $true)
    return @{ op = 'appx'; pattern = $Pattern; provisioned = $Provisioned }
}

function New-OTFileOp {
    param([string]$Pattern)
    return @{ op = 'file'; pattern = $Pattern }
}

function New-OTDnsOp {
    param([string]$Provider)
    return @{ op = 'dns'; provider = $Provider }
}

function New-OTPowerOp {
    param([string]$Setting, [string]$Value)
    return @{ op = 'power'; setting = $Setting; value = $Value }
}

function New-OTManualOp {
    param([string]$Message)
    return @{ op = 'manual'; message = $Message }
}

function New-OTToggle {
    param($On, $Off = @())
    return @{ on = @($On); off = @($Off) }
}

# Frequently used registry paths --------------------------------
$script:PathDataCollection = 'SOFTWARE\Policies\Microsoft\Windows\DataCollection'
$script:PathSearch = 'SOFTWARE\Microsoft\Windows\CurrentVersion\Search'
$script:PathExplorerAdvanced = 'SOFTWARE\Microsoft\Windows\CurrentVersion\Explorer\Advanced'
$script:PathContentDelivery = 'SOFTWARE\Microsoft\Windows\CurrentVersion\ContentDeliveryManager'
$script:PathDsh = 'SOFTWARE\Policies\Microsoft\Windows\Dsh'
$script:PathCopilot = 'SOFTWARE\Policies\Microsoft\Windows\WindowsCopilot'
$script:PathGameDvr = 'SYSTEM\GameConfigStore'
$script:PathGameBar = 'SOFTWARE\Microsoft\Windows\CurrentVersion\GameDVR'
$script:PathPrivacy = 'SOFTWARE\Microsoft\Windows\CurrentVersion\Privacy'
$script:PathAppPrivacy = 'SOFTWARE\Policies\Microsoft\Windows\AppPrivacy'
$script:PathSystemPolicy = 'SOFTWARE\Policies\Microsoft\Windows\System'
$script:PathWindowsUpdate = 'SOFTWARE\Policies\Microsoft\Windows\WindowsUpdate'
$script:PathWindowsUpdateAu = 'SOFTWARE\Policies\Microsoft\Windows\WindowsUpdate\AU'
$script:PathDeliveryOptimization = 'SOFTWARE\Policies\Microsoft\Windows\DeliveryOptimization'
$script:PathEdge = 'SOFTWARE\Policies\Microsoft\Edge'
$script:PathPower = 'SYSTEM\CurrentControlSet\Control\Power'
$script:PathGraphicsDrivers = 'SYSTEM\CurrentControlSet\Control\GraphicsDrivers'
$script:PathTcpip = 'SYSTEM\CurrentControlSet\Services\Tcpip\Parameters'
$script:PathTcpip6 = 'SYSTEM\CurrentControlSet\Services\Tcpip6\Parameters'
$script:PathMemory = 'SYSTEM\CurrentControlSet\Control\Session Manager\Memory Management'
$script:PathPrefetch = 'SYSTEM\CurrentControlSet\Control\Session Manager\Memory Management\PrefetchParameters'
$script:PathWindowsStore = 'SOFTWARE\Policies\Microsoft\WindowsStore'
$script:PathTerminalServer = 'SYSTEM\CurrentControlSet\Control\Terminal Server'
$script:PathConsentWebcam = 'SOFTWARE\Microsoft\Windows\CurrentVersion\CapabilityAccessManager\ConsentStore\webcam'
$script:PathConsentMicrophone = 'SOFTWARE\Microsoft\Windows\CurrentVersion\CapabilityAccessManager\ConsentStore\microphone'
$script:PathStartupApproved = 'SOFTWARE\Microsoft\Windows\CurrentVersion\Explorer\StartupApproved\StartupFolder'
$script:PathStartupFolder = '%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup'

# Tweak catalog ------------------------------------------------
# Each entry has an "on" list (turn the tweak on) and an "off" list
# (return to the Windows default). The engine records previous values.
$script:TweakOps = @{
    telemetry = New-OTToggle -On @(
        (New-OTRegOp -Hive HKLM -Path $script:PathDataCollection -Name AllowTelemetry -Value 0),
        (New-OTRegOp -Hive HKLM -Path $script:PathDataCollection -Name AllowDeviceNameInTelemetry -Value 0),
        (New-OTServiceOp -Name DiagTrack -Start Disabled),
        (New-OTServiceOp -Name dmwappushservice -Start Disabled)
    ) -Off @(
        (New-OTRegDelOp -Hive HKLM -Path $script:PathDataCollection -Name AllowTelemetry),
        (New-OTRegDelOp -Hive HKLM -Path $script:PathDataCollection -Name AllowDeviceNameInTelemetry),
        (New-OTServiceOp -Name DiagTrack -Start Automatic),
        (New-OTServiceOp -Name dmwappushservice -Start Manual)
    )

    cortana = New-OTToggle -On @(
        (New-OTRegOp -Hive HKLM -Path 'SOFTWARE\Policies\Microsoft\Windows\Windows Search' -Name AllowCortana -Value 0)
    ) -Off @(
        (New-OTRegDelOp -Hive HKLM -Path 'SOFTWARE\Policies\Microsoft\Windows\Windows Search' -Name AllowCortana)
    )

    bingsearch = New-OTToggle -On @(
        (New-OTRegOp -Hive HKCU -Path $script:PathSearch -Name BingSearchEnabled -Value 0),
        (New-OTRegOp -Hive HKCU -Path $script:PathSearch -Name CortanaConsent -Value 0)
    ) -Off @(
        (New-OTRegOp -Hive HKCU -Path $script:PathSearch -Name BingSearchEnabled -Value 1),
        (New-OTRegOp -Hive HKCU -Path $script:PathSearch -Name CortanaConsent -Value 1)
    )

    suggestedapps = New-OTToggle -On @(
        (New-OTRegOp -Hive HKCU -Path $script:PathContentDelivery -Name SilentInstalledAppsEnabled -Value 0),
        (New-OTRegOp -Hive HKCU -Path $script:PathContentDelivery -Name SystemPaneSuggestionsEnabled -Value 0),
        (New-OTRegOp -Hive HKCU -Path $script:PathContentDelivery -Name SubscribedContent-338388Enabled -Value 0),
        (New-OTRegOp -Hive HKCU -Path $script:PathContentDelivery -Name SubscribedContent-338389Enabled -Value 0),
        (New-OTRegOp -Hive HKCU -Path $script:PathContentDelivery -Name SubscribedContent-353694Enabled -Value 0),
        (New-OTRegOp -Hive HKCU -Path $script:PathContentDelivery -Name SubscribedContent-353696Enabled -Value 0),
        (New-OTRegOp -Hive HKCU -Path $script:PathContentDelivery -Name OemPreInstalledAppsEnabled -Value 0),
        (New-OTRegOp -Hive HKCU -Path $script:PathContentDelivery -Name PreInstalledAppsEnabled -Value 0)
    ) -Off @(
        (New-OTRegDelOp -Hive HKCU -Path $script:PathContentDelivery -Name SilentInstalledAppsEnabled),
        (New-OTRegDelOp -Hive HKCU -Path $script:PathContentDelivery -Name SystemPaneSuggestionsEnabled),
        (New-OTRegDelOp -Hive HKCU -Path $script:PathContentDelivery -Name SubscribedContent-338388Enabled),
        (New-OTRegDelOp -Hive HKCU -Path $script:PathContentDelivery -Name SubscribedContent-338389Enabled),
        (New-OTRegDelOp -Hive HKCU -Path $script:PathContentDelivery -Name SubscribedContent-353694Enabled),
        (New-OTRegDelOp -Hive HKCU -Path $script:PathContentDelivery -Name SubscribedContent-353696Enabled),
        (New-OTRegDelOp -Hive HKCU -Path $script:PathContentDelivery -Name OemPreInstalledAppsEnabled),
        (New-OTRegDelOp -Hive HKCU -Path $script:PathContentDelivery -Name PreInstalledAppsEnabled)
    )

    widgets = New-OTToggle -On @(
        (New-OTRegOp -Hive HKLM -Path $script:PathDsh -Name AllowNewsAndInterests -Value 0)
    ) -Off @(
        (New-OTRegDelOp -Hive HKLM -Path $script:PathDsh -Name AllowNewsAndInterests)
    )

    chat = New-OTToggle -On @(
        (New-OTRegOp -Hive HKCU -Path $script:PathExplorerAdvanced -Name TaskbarMn -Value 0)
    ) -Off @(
        (New-OTRegOp -Hive HKCU -Path $script:PathExplorerAdvanced -Name TaskbarMn -Value 1)
    )

    copilot = New-OTToggle -On @(
        (New-OTRegOp -Hive HKCU -Path $script:PathCopilot -Name TurnOffWindowsCopilot -Value 1),
        (New-OTRegOp -Hive HKCU -Path $script:PathExplorerAdvanced -Name ShowCopilotButton -Value 0)
    ) -Off @(
        (New-OTRegDelOp -Hive HKCU -Path $script:PathCopilot -Name TurnOffWindowsCopilot),
        (New-OTRegOp -Hive HKCU -Path $script:PathExplorerAdvanced -Name ShowCopilotButton -Value 1)
    )

    gamedvr = New-OTToggle -On @(
        (New-OTRegOp -Hive HKCU -Path $script:PathGameDvr -Name GameDVR_Enabled -Value 0),
        (New-OTRegOp -Hive HKCU -Path $script:PathGameBar -Name AppCaptureEnabled -Value 0),
        (New-OTRegOp -Hive HKLM -Path 'SOFTWARE\Policies\Microsoft\Windows\GameDVR' -Name AllowGameDVR -Value 0)
    ) -Off @(
        (New-OTRegOp -Hive HKCU -Path $script:PathGameDvr -Name GameDVR_Enabled -Value 1),
        (New-OTRegOp -Hive HKCU -Path $script:PathGameBar -Name AppCaptureEnabled -Value 1),
        (New-OTRegDelOp -Hive HKLM -Path 'SOFTWARE\Policies\Microsoft\Windows\GameDVR' -Name AllowGameDVR)
    )

    mouseaccel = New-OTToggle -On @(
        (New-OTRegOp -Hive HKCU -Path 'Control Panel\Mouse' -Name MouseSpeed -Type String -Value '0'),
        (New-OTRegOp -Hive HKCU -Path 'Control Panel\Mouse' -Name MouseThreshold1 -Type String -Value '0'),
        (New-OTRegOp -Hive HKCU -Path 'Control Panel\Mouse' -Name MouseThreshold2 -Type String -Value '0')
    ) -Off @(
        (New-OTRegOp -Hive HKCU -Path 'Control Panel\Mouse' -Name MouseSpeed -Type String -Value '1'),
        (New-OTRegOp -Hive HKCU -Path 'Control Panel\Mouse' -Name MouseThreshold1 -Type String -Value '6'),
        (New-OTRegOp -Hive HKCU -Path 'Control Panel\Mouse' -Name MouseThreshold2 -Type String -Value '10')
    )

    stickykeys = New-OTToggle -On @(
        (New-OTRegOp -Hive HKCU -Path 'Control Panel\Accessibility\StickyKeys' -Name Flags -Type String -Value '506')
    ) -Off @(
        (New-OTRegOp -Hive HKCU -Path 'Control Panel\Accessibility\StickyKeys' -Name Flags -Type String -Value '510')
    )

    faststartup = New-OTToggle -On @(
        (New-OTRegOp -Hive HKLM -Path 'SYSTEM\CurrentControlSet\Control\Session Manager\Power' -Name HiberbootEnabled -Value 0)
    ) -Off @(
        (New-OTRegOp -Hive HKLM -Path 'SYSTEM\CurrentControlSet\Control\Session Manager\Power' -Name HiberbootEnabled -Value 1)
    )

    hibernation = New-OTToggle -On @(
        (New-OTCmdOp -Command 'powercfg.exe /hibernate off' -Undo 'powercfg.exe /hibernate on' -Label 'Hibernate off')
    ) -Off @(
        (New-OTCmdOp -Command 'powercfg.exe /hibernate on' -Undo 'powercfg.exe /hibernate off' -Label 'Hibernate on')
    )

    utcclock = New-OTToggle -On @(
        (New-OTRegOp -Hive HKLM -Path 'SYSTEM\CurrentControlSet\Control\TimeZoneInformation' -Name RealTimeIsUniversal -Type QWord -Value 1)
    ) -Off @(
        (New-OTRegOp -Hive HKLM -Path 'SYSTEM\CurrentControlSet\Control\TimeZoneInformation' -Name RealTimeIsUniversal -Type QWord -Value 0)
    )

    recentfiles = New-OTToggle -On @(
        (New-OTRegOp -Hive HKCU -Path $script:PathExplorerAdvanced -Name ShowRecent -Value 0),
        (New-OTRegOp -Hive HKCU -Path $script:PathExplorerAdvanced -Name Start_TrackDocs -Value 0)
    ) -Off @(
        (New-OTRegOp -Hive HKCU -Path $script:PathExplorerAdvanced -Name ShowRecent -Value 1),
        (New-OTRegOp -Hive HKCU -Path $script:PathExplorerAdvanced -Name Start_TrackDocs -Value 1)
    )

    errorreporting = New-OTToggle -On @(
        (New-OTRegOp -Hive HKLM -Path 'SOFTWARE\Microsoft\Windows\Windows Error Reporting' -Name Disabled -Value 1),
        (New-OTServiceOp -Name WerSvc -Start Disabled)
    ) -Off @(
        (New-OTRegDelOp -Hive HKLM -Path 'SOFTWARE\Microsoft\Windows\Windows Error Reporting' -Name Disabled),
        (New-OTServiceOp -Name WerSvc -Start Manual)
    )

    storagesense = New-OTToggle -On @(
        (New-OTRegOp -Hive HKCU -Path 'SOFTWARE\Microsoft\Windows\CurrentVersion\StorageSense\Parameters\StoragePolicy' -Name '01' -Value 0)
    ) -Off @(
        (New-OTRegOp -Hive HKCU -Path 'SOFTWARE\Microsoft\Windows\CurrentVersion\StorageSense\Parameters\StoragePolicy' -Name '01' -Value 1)
    )

    fullscreenopt = New-OTToggle -On @(
        (New-OTRegOp -Hive HKCU -Path $script:PathGameDvr -Name GameDVR_FSEBehaviorMode -Value 2),
        (New-OTRegOp -Hive HKCU -Path $script:PathGameDvr -Name GameDVR_HonorUserFSEBehaviorMode -Value 1),
        (New-OTRegOp -Hive HKCU -Path $script:PathGameDvr -Name GameDVR_DXGIHonorFSEWindowsCompatible -Value 1),
        (New-OTRegOp -Hive HKCU -Path $script:PathGameDvr -Name GameDVR_EFSEFeatureFlags -Value 0)
    ) -Off @(
        (New-OTRegDelOp -Hive HKCU -Path $script:PathGameDvr -Name GameDVR_FSEBehaviorMode),
        (New-OTRegDelOp -Hive HKCU -Path $script:PathGameDvr -Name GameDVR_HonorUserFSEBehaviorMode),
        (New-OTRegDelOp -Hive HKCU -Path $script:PathGameDvr -Name GameDVR_DXGIHonorFSEWindowsCompatible),
        (New-OTRegDelOp -Hive HKCU -Path $script:PathGameDvr -Name GameDVR_EFSEFeatureFlags)
    )

    hags = New-OTToggle -On @(
        (New-OTRegOp -Hive HKLM -Path $script:PathGraphicsDrivers -Name HwSchMode -Value 2)
    ) -Off @(
        (New-OTRegOp -Hive HKLM -Path $script:PathGraphicsDrivers -Name HwSchMode -Value 1)
    )

    powerthrottle = New-OTToggle -On @(
        (New-OTRegOp -Hive HKLM -Path $script:PathPower -Name PowerThrottlingOff -Value 1)
    ) -Off @(
        (New-OTRegOp -Hive HKLM -Path $script:PathPower -Name PowerThrottlingOff -Value 0)
    )

    sysmain = New-OTToggle -On @(
        (New-OTServiceOp -Name SysMain -Start Disabled)
    ) -Off @(
        (New-OTServiceOp -Name SysMain -Start Automatic)
    )

    searchindex = New-OTToggle -On @(
        (New-OTServiceOp -Name WSearch -Start Disabled)
    ) -Off @(
        (New-OTServiceOp -Name WSearch -Start Automatic)
    )

    backgroundapps = New-OTToggle -On @(
        (New-OTRegOp -Hive HKCU -Path 'SOFTWARE\Microsoft\Windows\CurrentVersion\BackgroundAccessApplications' -Name GlobalUserDisabled -Value 1),
        (New-OTRegOp -Hive HKLM -Path $script:PathAppPrivacy -Name LetAppsRunInBackground -Value 2)
    ) -Off @(
        (New-OTRegOp -Hive HKCU -Path 'SOFTWARE\Microsoft\Windows\CurrentVersion\BackgroundAccessApplications' -Name GlobalUserDisabled -Value 0),
        (New-OTRegDelOp -Hive HKLM -Path $script:PathAppPrivacy -Name LetAppsRunInBackground)
    )

    startupdelay = New-OTToggle -On @(
        (New-OTRegOp -Hive HKCU -Path 'SOFTWARE\Microsoft\Windows\CurrentVersion\Explorer\Serialize' -Name StartupDelayInMSec -Value 0)
    ) -Off @(
        (New-OTRegDelOp -Hive HKCU -Path 'SOFTWARE\Microsoft\Windows\CurrentVersion\Explorer\Serialize' -Name StartupDelayInMSec)
    )

    ultperf = New-OTToggle -On @(
        (New-OTScriptOp -Label 'Ultimate Performance plan' `
            -Undo 'powercfg.exe /setactive SCHEME_BALANCED' `
            -Script @'
$src = "e9a42b02-d5df-448d-aa00-03f14749eb61"
$out = powercfg.exe -duplicatescheme $src 2>$null
if ($out -match "([a-fA-F0-9]{8}-[a-fA-F0-9]{4}-[a-fA-F0-9]{4}-[a-fA-F0-9]{4}-[a-fA-F0-9]{12})") {
    powercfg.exe /setactive $matches[1]
} else {
    powercfg.exe /setactive $src
}
'@)
    ) -Off @(
        (New-OTCmdOp -Command 'powercfg.exe /setactive SCHEME_BALANCED' -Undo 'powercfg.exe /setactive SCHEME_HIGH' -Label 'Balanced power plan')
    )

    nagle = New-OTToggle -On @(
        (New-OTRegOp -Hive HKLM -Path $script:PathTcpip -Name TcpAckFrequency -Value 1),
        (New-OTRegOp -Hive HKLM -Path $script:PathTcpip -Name TCPNoDelay -Value 1),
        (New-OTRegOp -Hive HKLM -Path $script:PathTcpip -Name TcpDelAckTicks -Value 0)
    ) -Off @(
        (New-OTRegDelOp -Hive HKLM -Path $script:PathTcpip -Name TcpAckFrequency),
        (New-OTRegDelOp -Hive HKLM -Path $script:PathTcpip -Name TCPNoDelay),
        (New-OTRegDelOp -Hive HKLM -Path $script:PathTcpip -Name TcpDelAckTicks)
    )

    animations = New-OTToggle -On @(
        (New-OTRegOp -Hive HKCU -Path 'SOFTWARE\Microsoft\Windows\CurrentVersion\Explorer\VisualEffects' -Name VisualFXSetting -Value 2)
    ) -Off @(
        (New-OTRegOp -Hive HKCU -Path 'SOFTWARE\Microsoft\Windows\CurrentVersion\Explorer\VisualEffects' -Name VisualFXSetting -Value 0)
    )

    xboxbar = New-OTToggle -On @(
        (New-OTRegOp -Hive HKCU -Path 'SOFTWARE\Microsoft\Windows\CurrentVersion\GameBar' -Name ShowStartupPanel -Value 0),
        (New-OTRegOp -Hive HKCU -Path 'SOFTWARE\Microsoft\Windows\CurrentVersion\GameBar' -Name UseNexusForGameBarEnabled -Value 0)
    ) -Off @(
        (New-OTRegOp -Hive HKCU -Path 'SOFTWARE\Microsoft\Windows\CurrentVersion\GameBar' -Name ShowStartupPanel -Value 1),
        (New-OTRegOp -Hive HKCU -Path 'SOFTWARE\Microsoft\Windows\CurrentVersion\GameBar' -Name UseNexusForGameBarEnabled -Value 1)
    )

    edgestartup = New-OTToggle -On @(
        (New-OTRegOp -Hive HKLM -Path $script:PathEdge -Name StartupBoostEnabled -Value 0),
        (New-OTRegOp -Hive HKLM -Path $script:PathEdge -Name BackgroundModeEnabled -Value 0)
    ) -Off @(
        (New-OTRegDelOp -Hive HKLM -Path $script:PathEdge -Name StartupBoostEnabled),
        (New-OTRegDelOp -Hive HKLM -Path $script:PathEdge -Name BackgroundModeEnabled)
    )

    adid = New-OTToggle -On @(
        (New-OTRegOp -Hive HKCU -Path 'SOFTWARE\Microsoft\Windows\CurrentVersion\AdvertisingInfo' -Name Enabled -Value 0)
    ) -Off @(
        (New-OTRegOp -Hive HKCU -Path 'SOFTWARE\Microsoft\Windows\CurrentVersion\AdvertisingInfo' -Name Enabled -Value 1)
    )

    activity = New-OTToggle -On @(
        (New-OTRegOp -Hive HKLM -Path $script:PathSystemPolicy -Name EnableActivityFeed -Value 0),
        (New-OTRegOp -Hive HKLM -Path $script:PathSystemPolicy -Name PublishUserActivities -Value 0),
        (New-OTRegOp -Hive HKLM -Path $script:PathSystemPolicy -Name UploadUserActivities -Value 0)
    ) -Off @(
        (New-OTRegDelOp -Hive HKLM -Path $script:PathSystemPolicy -Name EnableActivityFeed),
        (New-OTRegDelOp -Hive HKLM -Path $script:PathSystemPolicy -Name PublishUserActivities),
        (New-OTRegDelOp -Hive HKLM -Path $script:PathSystemPolicy -Name UploadUserActivities)
    )

    applaunch = New-OTToggle -On @(
        (New-OTRegOp -Hive HKCU -Path $script:PathExplorerAdvanced -Name Start_TrackProgs -Value 0)
    ) -Off @(
        (New-OTRegOp -Hive HKCU -Path $script:PathExplorerAdvanced -Name Start_TrackProgs -Value 1)
    )

    feedback = New-OTToggle -On @(
        (New-OTRegOp -Hive HKCU -Path 'SOFTWARE\Microsoft\Siuf\Rules' -Name NumberOfSIUFInPeriod -Value 0),
        (New-OTRegOp -Hive HKLM -Path 'SOFTWARE\Policies\Microsoft\Windows\DataCollection' -Name DoNotShowFeedbackNotifications -Value 1)
    ) -Off @(
        (New-OTRegDelOp -Hive HKCU -Path 'SOFTWARE\Microsoft\Siuf\Rules' -Name NumberOfSIUFInPeriod),
        (New-OTRegDelOp -Hive HKLM -Path 'SOFTWARE\Policies\Microsoft\Windows\DataCollection' -Name DoNotShowFeedbackNotifications)
    )

    location = New-OTToggle -On @(
        (New-OTRegOp -Hive HKLM -Path $script:PathAppPrivacy -Name LetAppsAccessLocation -Value 2),
        (New-OTServiceOp -Name lfsvc -Start Disabled)
    ) -Off @(
        (New-OTRegDelOp -Hive HKLM -Path $script:PathAppPrivacy -Name LetAppsAccessLocation),
        (New-OTServiceOp -Name lfsvc -Start Manual)
    )

    camera = New-OTToggle -On @(
        (New-OTRegOp -Hive HKLM -Path $script:PathConsentWebcam -Name Value -Type String -Value 'Deny')
    ) -Off @(
        (New-OTRegOp -Hive HKLM -Path $script:PathConsentWebcam -Name Value -Type String -Value 'Allow')
    )

    microphone = New-OTToggle -On @(
        (New-OTRegOp -Hive HKLM -Path $script:PathConsentMicrophone -Name Value -Type String -Value 'Deny')
    ) -Off @(
        (New-OTRegOp -Hive HKLM -Path $script:PathConsentMicrophone -Name Value -Type String -Value 'Allow')
    )

    clipboardsync = New-OTToggle -On @(
        (New-OTRegOp -Hive HKLM -Path $script:PathSystemPolicy -Name AllowCrossDeviceClipboard -Value 0)
    ) -Off @(
        (New-OTRegOp -Hive HKLM -Path $script:PathSystemPolicy -Name AllowCrossDeviceClipboard -Value 1)
    )

    tailored = New-OTToggle -On @(
        (New-OTRegOp -Hive HKCU -Path $script:PathPrivacy -Name TailoredExperiencesWithDiagnosticDataEnabled -Value 0)
    ) -Off @(
        (New-OTRegOp -Hive HKCU -Path $script:PathPrivacy -Name TailoredExperiencesWithDiagnosticDataEnabled -Value 1)
    )

    speech = New-OTToggle -On @(
        (New-OTRegOp -Hive HKCU -Path 'SOFTWARE\Microsoft\Speech_OneCore\Settings\OnlineSpeechPrivacy' -Name HasAccepted -Value 0)
    ) -Off @(
        (New-OTRegOp -Hive HKCU -Path 'SOFTWARE\Microsoft\Speech_OneCore\Settings\OnlineSpeechPrivacy' -Name HasAccepted -Value 1)
    )

    diagnostics = New-OTToggle -On @(
        (New-OTRegOp -Hive HKLM -Path $script:PathDataCollection -Name AllowTelemetry -Value 0)
    ) -Off @(
        (New-OTRegDelOp -Hive HKLM -Path $script:PathDataCollection -Name AllowTelemetry)
    )

    handwriting = New-OTToggle -On @(
        (New-OTRegOp -Hive HKCU -Path 'SOFTWARE\Microsoft\InputPersonalization' -Name RestrictImplicitInkCollection -Value 1),
        (New-OTRegOp -Hive HKCU -Path 'SOFTWARE\Microsoft\InputPersonalization' -Name RestrictImplicitTextCollection -Value 1)
    ) -Off @(
        (New-OTRegOp -Hive HKCU -Path 'SOFTWARE\Microsoft\InputPersonalization' -Name RestrictImplicitInkCollection -Value 0),
        (New-OTRegOp -Hive HKCU -Path 'SOFTWARE\Microsoft\InputPersonalization' -Name RestrictImplicitTextCollection -Value 0)
    )

    inkworkspace = New-OTToggle -On @(
        (New-OTRegOp -Hive HKCU -Path 'SOFTWARE\Microsoft\Windows\CurrentVersion\PenWorkspace' -Name InkWorkspaceEnabled -Value 0)
    ) -Off @(
        (New-OTRegOp -Hive HKCU -Path 'SOFTWARE\Microsoft\Windows\CurrentVersion\PenWorkspace' -Name InkWorkspaceEnabled -Value 1)
    )

    wifisense = New-OTToggle -On @(
        (New-OTManualOp -Message 'Wi-Fi Sense is removed in current Windows builds. No change was needed.')
    ) -Off @()

    nearbysharing = New-OTToggle -On @(
        (New-OTRegOp -Hive HKLM -Path 'SOFTWARE\Policies\Microsoft\Windows\NearbySharing' -Name Disabled -Value 1)
    ) -Off @(
        (New-OTRegDelOp -Hive HKLM -Path 'SOFTWARE\Policies\Microsoft\Windows\NearbySharing' -Name Disabled)
    )

    wunotify = New-OTToggle -On @(
        (New-OTRegOp -Hive HKLM -Path $script:PathWindowsUpdateAu -Name AUOptions -Value 2),
        (New-OTRegOp -Hive HKLM -Path $script:PathWindowsUpdateAu -Name NoAutoUpdate -Value 0)
    ) -Off @(
        (New-OTRegDelOp -Hive HKLM -Path $script:PathWindowsUpdateAu -Name AUOptions),
        (New-OTRegDelOp -Hive HKLM -Path $script:PathWindowsUpdateAu -Name NoAutoUpdate)
    )

    wunoautorestart = New-OTToggle -On @(
        (New-OTRegOp -Hive HKLM -Path $script:PathWindowsUpdateAu -Name NoAutoRebootWithLoggedOnUsers -Value 1)
    ) -Off @(
        (New-OTRegDelOp -Hive HKLM -Path $script:PathWindowsUpdateAu -Name NoAutoRebootWithLoggedOnUsers)
    )

    activehours = New-OTToggle -On @(
        (New-OTRegOp -Hive HKLM -Path $script:PathWindowsUpdate -Name SetActiveHours -Value 1),
        (New-OTRegOp -Hive HKLM -Path $script:PathWindowsUpdate -Name ActiveHoursStart -Value 8),
        (New-OTRegOp -Hive HKLM -Path $script:PathWindowsUpdate -Name ActiveHoursEnd -Value 23)
    ) -Off @(
        (New-OTRegDelOp -Hive HKLM -Path $script:PathWindowsUpdate -Name SetActiveHours),
        (New-OTRegDelOp -Hive HKLM -Path $script:PathWindowsUpdate -Name ActiveHoursStart),
        (New-OTRegDelOp -Hive HKLM -Path $script:PathWindowsUpdate -Name ActiveHoursEnd)
    )

    wudrivers = New-OTToggle -On @(
        (New-OTRegOp -Hive HKLM -Path $script:PathWindowsUpdate -Name ExcludeWUDriversInQualityUpdate -Value 1)
    ) -Off @(
        (New-OTRegOp -Hive HKLM -Path $script:PathWindowsUpdate -Name ExcludeWUDriversInQualityUpdate -Value 0)
    )

    deferfeature = New-OTToggle -On @(
        (New-OTRegOp -Hive HKLM -Path $script:PathWindowsUpdate -Name DeferFeatureUpdates -Value 1),
        (New-OTRegOp -Hive HKLM -Path $script:PathWindowsUpdate -Name DeferFeatureUpdatesPeriodInDays -Value 365),
        (New-OTRegOp -Hive HKLM -Path $script:PathWindowsUpdate -Name BranchReadinessLevel -Value 20)
    ) -Off @(
        (New-OTRegDelOp -Hive HKLM -Path $script:PathWindowsUpdate -Name DeferFeatureUpdates),
        (New-OTRegDelOp -Hive HKLM -Path $script:PathWindowsUpdate -Name DeferFeatureUpdatesPeriodInDays),
        (New-OTRegDelOp -Hive HKLM -Path $script:PathWindowsUpdate -Name BranchReadinessLevel)
    )

    deferquality = New-OTToggle -On @(
        (New-OTRegOp -Hive HKLM -Path $script:PathWindowsUpdate -Name DeferQualityUpdates -Value 1),
        (New-OTRegOp -Hive HKLM -Path $script:PathWindowsUpdate -Name DeferQualityUpdatesPeriodInDays -Value 30)
    ) -Off @(
        (New-OTRegDelOp -Hive HKLM -Path $script:PathWindowsUpdate -Name DeferQualityUpdates),
        (New-OTRegDelOp -Hive HKLM -Path $script:PathWindowsUpdate -Name DeferQualityUpdatesPeriodInDays)
    )

    deliveryopt = New-OTToggle -On @(
        (New-OTRegOp -Hive HKLM -Path $script:PathDeliveryOptimization -Name DODownloadMode -Value 0)
    ) -Off @(
        (New-OTRegOp -Hive HKLM -Path $script:PathDeliveryOptimization -Name DODownloadMode -Value 1)
    )

    wupause = New-OTToggle -On @(
        (New-OTManualOp -Message 'Pausing Windows Update is date-based and is not applied automatically. Use Settings > Windows Update to pause.')
    ) -Off @()

    wureset = New-OTToggle -On @(
        (New-OTRegDelOp -Hive HKLM -Path $script:PathWindowsUpdateAu -Name AUOptions),
        (New-OTRegDelOp -Hive HKLM -Path $script:PathWindowsUpdateAu -Name NoAutoUpdate),
        (New-OTRegDelOp -Hive HKLM -Path $script:PathWindowsUpdateAu -Name NoAutoRebootWithLoggedOnUsers),
        (New-OTRegDelOp -Hive HKLM -Path $script:PathWindowsUpdate -Name SetActiveHours),
        (New-OTRegDelOp -Hive HKLM -Path $script:PathWindowsUpdate -Name ActiveHoursStart),
        (New-OTRegDelOp -Hive HKLM -Path $script:PathWindowsUpdate -Name ActiveHoursEnd),
        (New-OTRegDelOp -Hive HKLM -Path $script:PathWindowsUpdate -Name ExcludeWUDriversInQualityUpdate),
        (New-OTRegDelOp -Hive HKLM -Path $script:PathWindowsUpdate -Name DeferFeatureUpdates),
        (New-OTRegDelOp -Hive HKLM -Path $script:PathWindowsUpdate -Name DeferFeatureUpdatesPeriodInDays),
        (New-OTRegDelOp -Hive HKLM -Path $script:PathWindowsUpdate -Name DeferQualityUpdates),
        (New-OTRegDelOp -Hive HKLM -Path $script:PathWindowsUpdate -Name DeferQualityUpdatesPeriodInDays)
    ) -Off @()

    ipv6 = New-OTToggle -On @(
        (New-OTRegOp -Hive HKLM -Path $script:PathTcpip6 -Name DisabledComponents -Value 0xFF)
    ) -Off @(
        (New-OTRegOp -Hive HKLM -Path $script:PathTcpip6 -Name DisabledComponents -Value 0)
    )

    netbios = New-OTToggle -On @(
        (New-OTScriptOp -Label 'Disable NetBIOS' `
            -Undo @'
Get-CimInstance Win32_NetworkAdapterConfiguration -Filter "IPEnabled=True" | ForEach-Object {
    Invoke-CimMethod -InputObject $_ -MethodName SetTcpipNetbios -Arguments @{ TcpipNetbiosOptions = 0 } | Out-Null
}
'@ `
            -Script @'
Get-CimInstance Win32_NetworkAdapterConfiguration -Filter "IPEnabled=True" | ForEach-Object {
    Invoke-CimMethod -InputObject $_ -MethodName SetTcpipNetbios -Arguments @{ TcpipNetbiosOptions = 2 } | Out-Null
}
'@)
    ) -Off @()

    llmnr = New-OTToggle -On @(
        (New-OTRegOp -Hive HKLM -Path 'SOFTWARE\Policies\Microsoft\Windows NT\DNSClient' -Name EnableMulticast -Value 0)
    ) -Off @(
        (New-OTRegDelOp -Hive HKLM -Path 'SOFTWARE\Policies\Microsoft\Windows NT\DNSClient' -Name EnableMulticast)
    )

    smb1 = New-OTToggle -On @(
        (New-OTDismOp -Feature 'SMB1Protocol' -Enable $false),
        (New-OTDismOp -Feature 'SMB1Protocol-Client' -Enable $false),
        (New-OTScriptOp -Label 'Disable SMB1 server' -Script 'Set-SmbServerConfiguration -EnableSMB1Protocol $false -Force' -Undo 'Set-SmbServerConfiguration -EnableSMB1Protocol $true -Force')
    ) -Off @(
        (New-OTDismOp -Feature 'SMB1Protocol' -Enable $true),
        (New-OTDismOp -Feature 'SMB1Protocol-Client' -Enable $true),
        (New-OTScriptOp -Label 'Enable SMB1 server' -Script 'Set-SmbServerConfiguration -EnableSMB1Protocol $true -Force' -Undo 'Set-SmbServerConfiguration -EnableSMB1Protocol $false -Force')
    )

    smb1client = New-OTToggle -On @(
        (New-OTDismOp -Feature 'SMB1Protocol-Client' -Enable $false)
    ) -Off @(
        (New-OTDismOp -Feature 'SMB1Protocol-Client' -Enable $true)
    )

    qos = New-OTToggle -On @(
        (New-OTRegOp -Hive HKLM -Path 'SOFTWARE\Policies\Microsoft\Windows\Psched' -Name NonBestEffortLimit -Value 0)
    ) -Off @(
        (New-OTRegDelOp -Hive HKLM -Path 'SOFTWARE\Policies\Microsoft\Windows\Psched' -Name NonBestEffortLimit)
    )

    teredo = New-OTToggle -On @(
        (New-OTCmdOp -Command 'netsh.exe interface teredo set state disabled' -Undo 'netsh.exe interface teredo set state type=default' -Label 'Teredo disabled')
    ) -Off @(
        (New-OTCmdOp -Command 'netsh.exe interface teredo set state type=default' -Undo 'netsh.exe interface teredo set state disabled' -Label 'Teredo default')
    )

    dns = @{ choice = $true }

    ntp = New-OTToggle -On @(
        (New-OTCmdOp -Command 'w32tm.exe /config /manualpeerlist:time.windows.com /syncfromflags:manual /reliable:no /update' -Undo 'w32tm.exe /config /syncfromflags:domhier /update' -Label 'Windows time server'),
        (New-OTServiceOp -Name w32time -Start Automatic)
    ) -Off @(
        (New-OTCmdOp -Command 'w32tm.exe /config /syncfromflags:domhier /update' -Undo 'w32tm.exe /config /manualpeerlist:time.windows.com /syncfromflags:manual /update' -Label 'Domain time server')
    )

    defenderrtp = New-OTToggle -On @(
        (New-OTScriptOp -Label 'Defender real-time off' -Script 'Set-MpPreference -DisableRealtimeMonitoring $true' -Undo 'Set-MpPreference -DisableRealtimeMonitoring $false')
    ) -Off @(
        (New-OTScriptOp -Label 'Defender real-time on' -Script 'Set-MpPreference -DisableRealtimeMonitoring $false' -Undo 'Set-MpPreference -DisableRealtimeMonitoring $true')
    )

    firewall = New-OTToggle -On @(
        (New-OTScriptOp -Label 'Firewall off' -Script 'Set-NetFirewallProfile -Profile Domain,Public,Private -Enabled False' -Undo 'Set-NetFirewallProfile -Profile Domain,Public,Private -Enabled True')
    ) -Off @(
        (New-OTScriptOp -Label 'Firewall on' -Script 'Set-NetFirewallProfile -Profile Domain,Public,Private -Enabled True' -Undo 'Set-NetFirewallProfile -Profile Domain,Public,Private -Enabled False')
    )

    smartscreen = New-OTToggle -On @(
        (New-OTRegOp -Hive HKCU -Path 'SOFTWARE\Microsoft\Windows\CurrentVersion\AppHost' -Name SmartScreenEnabled -Type String -Value 'Off'),
        (New-OTRegOp -Hive HKLM -Path $script:PathSystemPolicy -Name EnableSmartScreen -Value 0)
    ) -Off @(
        (New-OTRegDelOp -Hive HKCU -Path 'SOFTWARE\Microsoft\Windows\CurrentVersion\AppHost' -Name SmartScreenEnabled),
        (New-OTRegDelOp -Hive HKLM -Path $script:PathSystemPolicy -Name EnableSmartScreen)
    )

    uac = New-OTToggle -On @(
        (New-OTRegOp -Hive HKLM -Path 'SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\System' -Name EnableLUA -Value 0)
    ) -Off @(
        (New-OTRegOp -Hive HKLM -Path 'SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\System' -Name EnableLUA -Value 1)
    )

    rdp = New-OTToggle -On @(
        (New-OTRegOp -Hive HKLM -Path $script:PathTerminalServer -Name fDenyTSConnections -Value 1)
    ) -Off @(
        (New-OTRegOp -Hive HKLM -Path $script:PathTerminalServer -Name fDenyTSConnections -Value 0)
    )

    autorun = New-OTToggle -On @(
        (New-OTRegOp -Hive HKLM -Path 'SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\Explorer' -Name NoDriveTypeAutoRun -Value 255)
    ) -Off @(
        (New-OTRegOp -Hive HKLM -Path 'SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\Explorer' -Name NoDriveTypeAutoRun -Value 145)
    )

    controlledfolder = New-OTToggle -On @(
        (New-OTScriptOp -Label 'Controlled folder access on' -Script 'Set-MpPreference -EnableControlledFolderAccess Enabled' -Undo 'Set-MpPreference -EnableControlledFolderAccess Disabled')
    ) -Off @(
        (New-OTScriptOp -Label 'Controlled folder access off' -Script 'Set-MpPreference -EnableControlledFolderAccess Disabled' -Undo 'Set-MpPreference -EnableControlledFolderAccess Enabled')
    )

    scriptblock = New-OTToggle -On @(
        (New-OTRegOp -Hive HKLM -Path 'SOFTWARE\Policies\Microsoft\Windows\PowerShell\ScriptBlockLogging' -Name EnableScriptBlockLogging -Value 1)
    ) -Off @(
        (New-OTRegOp -Hive HKLM -Path 'SOFTWARE\Policies\Microsoft\Windows\PowerShell\ScriptBlockLogging' -Name EnableScriptBlockLogging -Value 0)
    )

    mitigations = New-OTToggle -On @(
        (New-OTRegOp -Hive HKLM -Path $script:PathMemory -Name FeatureSettingsOverride -Value 3),
        (New-OTRegOp -Hive HKLM -Path $script:PathMemory -Name FeatureSettingsOverrideMask -Value 3)
    ) -Off @(
        (New-OTRegOp -Hive HKLM -Path $script:PathMemory -Name FeatureSettingsOverride -Value 0),
        (New-OTRegOp -Hive HKLM -Path $script:PathMemory -Name FeatureSettingsOverrideMask -Value 0)
    )

    hpet = New-OTToggle -On @(
        (New-OTCmdOp -Command 'bcdedit.exe /deletevalue useplatformclock' -Undo 'bcdedit.exe /set useplatformclock true' -Label 'HPET off')
    ) -Off @(
        (New-OTCmdOp -Command 'bcdedit.exe /set useplatformclock true' -Undo 'bcdedit.exe /deletevalue useplatformclock' -Label 'HPET on')
    )

    coreparking = New-OTToggle -On @(
        (New-OTPowerOp -Setting 'CPMINCORES' -Value '100')
    ) -Off @(
        (New-OTPowerOp -Setting 'CPMINCORES' -Value '0')
    )

    pagefile = New-OTToggle -On @(
        (New-OTManualOp -Message 'The page file is managed by Windows and is not changed automatically. Use System Properties > Advanced > Performance if you need to change it.')
    ) -Off @()

    prefetch = New-OTToggle -On @(
        (New-OTRegOp -Hive HKLM -Path $script:PathPrefetch -Name EnablePrefetcher -Value 0),
        (New-OTRegOp -Hive HKLM -Path $script:PathPrefetch -Name EnableSuperfetch -Value 0)
    ) -Off @(
        (New-OTRegOp -Hive HKLM -Path $script:PathPrefetch -Name EnablePrefetcher -Value 3),
        (New-OTRegOp -Hive HKLM -Path $script:PathPrefetch -Name EnableSuperfetch -Value 3)
    )

    wsearchservice = New-OTToggle -On @(
        (New-OTServiceOp -Name WSearch -Start Disabled)
    ) -Off @(
        (New-OTServiceOp -Name WSearch -Start Automatic)
    )

    diagtrack = New-OTToggle -On @(
        (New-OTServiceOp -Name DiagTrack -Start Disabled)
    ) -Off @(
        (New-OTServiceOp -Name DiagTrack -Start Automatic)
    )

    newsinterests = New-OTToggle -On @(
        (New-OTRegOp -Hive HKLM -Path $script:PathDsh -Name AllowNewsAndInterests -Value 0)
    ) -Off @(
        (New-OTRegOp -Hive HKLM -Path $script:PathDsh -Name AllowNewsAndInterests -Value 1)
    )

    people = New-OTToggle -On @(
        (New-OTRegOp -Hive HKCU -Path $script:PathExplorerAdvanced -Name PeopleBand -Value 0)
    ) -Off @(
        (New-OTRegOp -Hive HKCU -Path $script:PathExplorerAdvanced -Name PeopleBand -Value 1)
    )

    meetnow = New-OTToggle -On @(
        (New-OTRegOp -Hive HKCU -Path $script:PathExplorerAdvanced -Name HideSCAMeetNow -Value 1)
    ) -Off @(
        (New-OTRegOp -Hive HKCU -Path $script:PathExplorerAdvanced -Name HideSCAMeetNow -Value 0)
    )

    timeline = New-OTToggle -On @(
        (New-OTRegOp -Hive HKLM -Path $script:PathSystemPolicy -Name EnableActivityFeed -Value 0),
        (New-OTRegOp -Hive HKLM -Path $script:PathSystemPolicy -Name PublishUserActivities -Value 0)
    ) -Off @(
        (New-OTRegOp -Hive HKLM -Path $script:PathSystemPolicy -Name EnableActivityFeed -Value 1),
        (New-OTRegOp -Hive HKLM -Path $script:PathSystemPolicy -Name PublishUserActivities -Value 1)
    )

    candycrush = New-OTToggle -On @(
        (New-OTAppxOp -Pattern '*CandyCrush*' -Provisioned $true)
    ) -Off @()

    storeautoupdate = New-OTToggle -On @(
        (New-OTRegOp -Hive HKLM -Path $script:PathWindowsStore -Name AutoDownload -Value 2)
    ) -Off @(
        (New-OTRegOp -Hive HKLM -Path $script:PathWindowsStore -Name AutoDownload -Value 4)
    )

    classiccontext = New-OTToggle -On @(
        (New-OTRegOp -Hive HKCU -Path $script:PathExplorerAdvanced -Name ClassicContextMenu -Value 1)
    ) -Off @(
        (New-OTRegOp -Hive HKCU -Path $script:PathExplorerAdvanced -Name ClassicContextMenu -Value 0)
    )

    onedriveexplorer = New-OTToggle -On @(
        (New-OTManualOp -Message 'Hiding OneDrive from Explorer is not changed automatically. Use OneDrive settings if you want to remove it.')
    ) -Off @()
}

# Cleanup catalog ----------------------------------------------
$script:CleanupOps = @{
    bing = @(
        (New-OTRegOp -Hive HKCU -Path $script:PathSearch -Name BingSearchEnabled -Value 0),
        (New-OTRegOp -Hive HKCU -Path $script:PathSearch -Name CortanaConsent -Value 0)
    )
    copilot = @(
        (New-OTRegOp -Hive HKCU -Path $script:PathCopilot -Name TurnOffWindowsCopilot -Value 1),
        (New-OTRegOp -Hive HKCU -Path $script:PathExplorerAdvanced -Name ShowCopilotButton -Value 0)
    )
    teams = @(
        (New-OTAppxOp -Pattern '*MSTeams*' -Provisioned $true)
    )
    xbox = @(
        (New-OTAppxOp -Pattern 'Microsoft.XboxGamingOverlay' -Provisioned $false)
    )
    phone = @(
        (New-OTAppxOp -Pattern 'Microsoft.YourPhone' -Provisioned $true)
    )
    edgeboost = @(
        (New-OTRegOp -Hive HKLM -Path $script:PathEdge -Name StartupBoostEnabled -Value 0),
        (New-OTRegOp -Hive HKLM -Path $script:PathEdge -Name BackgroundModeEnabled -Value 0)
    )
    spotify = @(
        (New-OTFileOp -Pattern (Join-Path $script:PathStartupFolder '*Spotify*.lnk'))
    )
    adobe = @(
        (New-OTFileOp -Pattern (Join-Path $script:PathStartupFolder '*Creative Cloud*.lnk'))
    )
    delivery = @(
        (New-OTRegOp -Hive HKLM -Path $script:PathDeliveryOptimization -Name DODownloadMode -Value 0)
    )
    tips = @(
        (New-OTRegOp -Hive HKCU -Path $script:PathContentDelivery -Name SubscribedContent-338389Enabled -Value 0),
        (New-OTRegOp -Hive HKCU -Path $script:PathContentDelivery -Name SoftLandingEnabled -Value 0),
        (New-OTRegOp -Hive HKCU -Path $script:PathContentDelivery -Name SystemPaneSuggestionsEnabled -Value 0)
    )
    telemetry = @(
        (New-OTRegOp -Hive HKLM -Path $script:PathDataCollection -Name AllowTelemetry -Value 0),
        (New-OTServiceOp -Name DiagTrack -Start Disabled)
    )
    adid = @(
        (New-OTRegOp -Hive HKCU -Path 'SOFTWARE\Microsoft\Windows\CurrentVersion\AdvertisingInfo' -Name Enabled -Value 0)
    )
    activity = @(
        (New-OTRegOp -Hive HKLM -Path $script:PathSystemPolicy -Name EnableActivityFeed -Value 0),
        (New-OTRegOp -Hive HKLM -Path $script:PathSystemPolicy -Name PublishUserActivities -Value 0),
        (New-OTRegOp -Hive HKLM -Path $script:PathSystemPolicy -Name UploadUserActivities -Value 0)
    )
    location = @(
        (New-OTRegOp -Hive HKLM -Path $script:PathAppPrivacy -Name LetAppsAccessLocation -Value 2),
        (New-OTServiceOp -Name lfsvc -Start Disabled)
    )
    ie = @(
        (New-OTDismOp -Feature 'Internet-Explorer-Optional-amd64' -Enable $false)
    )
    fax = @(
        (New-OTDismOp -Feature 'FaxService' -Enable $false)
    )
}

# Visual customization -----------------------------------------
function Get-OTCustomizeOps {
    param([string]$Key, $Value)

    $dark = ($Value -eq 'Dark')
    $onOff = if ($Value) { 1 } else { 0 }
    switch ($Key) {
        'theme' {
            return @(
                (New-OTRegOp -Hive HKCU -Path 'SOFTWARE\Microsoft\Windows\CurrentVersion\Themes\Personalize' -Name AppsUseLightTheme -Value $(if ($dark) { 0 } else { 1 })),
                (New-OTRegOp -Hive HKCU -Path 'SOFTWARE\Microsoft\Windows\CurrentVersion\Themes\Personalize' -Name SystemUsesLightTheme -Value $(if ($dark) { 0 } else { 1 }))
            )
        }
        'accent' {
            $colors = @{
                lime = 0xFFCAD67F; peach = 0xFFAEC9F2; sky = 0xFFEED6B7
                lavender = 0xFFECC4CF; mint = 0xFFCDDDB9; rose = 0xFFC6C4EE
            }
            $argb = $colors[$Value]
            if ($null -eq $argb) { $argb = $colors['lime'] }
            return @(
                (New-OTRegOp -Hive HKCU -Path 'SOFTWARE\Microsoft\Windows\DWM' -Name AccentColor -Value $argb),
                (New-OTRegOp -Hive HKCU -Path 'SOFTWARE\Microsoft\Windows\CurrentVersion\Explorer\Accent' -Name AccentColorMenu -Value $argb),
                (New-OTRegOp -Hive HKCU -Path 'SOFTWARE\Microsoft\Windows\DWM' -Name ColorPrevalence -Value 1)
            )
        }
        'transparency' {
            return @((New-OTRegOp -Hive HKCU -Path 'SOFTWARE\Microsoft\Windows\CurrentVersion\Themes\Personalize' -Name EnableTransparency -Value $onOff))
        }
        'taskbarAlign' {
            return @((New-OTRegOp -Hive HKCU -Path $script:PathExplorerAdvanced -Name TaskbarAl -Value $(if ($Value -eq 'Center') { 1 } else { 0 })))
        }
        'showSearch' {
            return @((New-OTRegOp -Hive HKCU -Path $script:PathSearch -Name SearchboxTaskbarMode -Value $(if ($Value) { 2 } else { 0 })))
        }
        'showWidgets' {
            return @((New-OTRegOp -Hive HKCU -Path $script:PathExplorerAdvanced -Name TaskbarDa -Value $onOff))
        }
        'fileExtensions' {
            return @((New-OTRegOp -Hive HKCU -Path $script:PathExplorerAdvanced -Name HideFileExt -Value $(if ($Value) { 0 } else { 1 })))
        }
        'hiddenFiles' {
            return @((New-OTRegOp -Hive HKCU -Path $script:PathExplorerAdvanced -Name Hidden -Value $(if ($Value) { 1 } else { 2 })))
        }
        'compactView' {
            return @((New-OTRegOp -Hive HKCU -Path $script:PathExplorerAdvanced -Name UseCompactMode -Value $onOff))
        }
        'notificationBanners' {
            return @((New-OTRegOp -Hive HKCU -Path 'SOFTWARE\Microsoft\Windows\CurrentVersion\PushNotifications' -Name ToastEnabled -Value $onOff))
        }
        'suggestions' {
            return @(
                (New-OTRegOp -Hive HKCU -Path $script:PathContentDelivery -Name SubscribedContent-338389Enabled -Value $onOff),
                (New-OTRegOp -Hive HKCU -Path $script:PathContentDelivery -Name SystemPaneSuggestionsEnabled -Value $onOff)
            )
        }
        'animations' {
            return @((New-OTRegOp -Hive HKCU -Path 'SOFTWARE\Microsoft\Windows\CurrentVersion\Explorer\VisualEffects' -Name VisualFXSetting -Value $(if ($Value) { 0 } else { 2 })))
        }
        default {
            return @()
        }
    }
}

# CPU power controls -------------------------------------------
function Get-OTPowerOps {
    param([string]$Key, $Value)

    switch ($Key) {
        'boost' {
            return @((New-OTPowerOp -Setting 'PERFBOOSTMODE' -Value $(if ($Value) { '2' } else { '0' })))
        }
        'coreParking' {
            return @((New-OTPowerOp -Setting 'CPMINCORES' -Value $(if ($Value) { '100' } else { '0' })))
        }
        'cstates' {
            return @((New-OTPowerOp -Setting 'IDLEDISABLE' -Value $(if ($Value) { '0' } else { '1' })))
        }
        'ppt' {
            return @((New-OTManualOp -Message 'Package power limits are a firmware/driver control. Use Ryzen Master, Intel XTU, or your BIOS.'))
        }
        'tempLimit' {
            return @((New-OTManualOp -Message 'Thermal limits are a firmware control. Use your motherboard or CPU vendor utility.'))
        }
        default {
            return @()
        }
    }
}

# Winget package mapping ----------------------------------------
# Only the listed IDs are used. If an app has no mapping, the server reports
# that it needs a manual install instead of guessing a package.
$script:WingetIds = @{
    chrome = 'Google.Chrome'
    firefox = 'Mozilla.Firefox'
    brave = 'Brave.Brave'
    discord = 'Discord.Discord'
    slack = 'Slack.Slack'
    zoom = 'Zoom.Zoom'
    vscode = 'Microsoft.VisualStudioCode'
    git = 'Git.Git'
    nodejs = 'OpenJS.NodeJS.LTS'
    terminal = 'Microsoft.WindowsTerminal'
    python = 'Python.Python.3.13'
    vlc = 'VideoLAN.VLC'
    obs = 'OBSProject.OBSStudio'
    spotify = 'Spotify.Spotify'
    handbrake = 'HandBrake.HandBrake'
    '7zip' = '7zip.7zip'
    powertoys = 'Microsoft.PowerToys'
    everything = 'voidtools.Everything'
    rufus = 'Rufus.Rufus'
    claude = 'Anthropic.Claude'
    chatgpt = 'OpenAI.ChatGPT'
    copilot = 'Microsoft.Copilot'
    cursor = 'Anysphere.Cursor'
    windsurf = 'Codeium.Windsurf'
    perplexity = 'Perplexity.Perplexity'
    googlegemini = 'Google.Gemini'
    ollama = 'Ollama.Ollama'
    lmstudio = 'ElementLabs.LMStudio'
    vcredist2022x64 = 'Microsoft.VCRedist.2015+.x64'
    vcredist2022x86 = 'Microsoft.VCRedist.2015+.x86'
    vcredist2013x64 = 'Microsoft.VCRedist.2013.x64'
    vcredist2013x86 = 'Microsoft.VCRedist.2013.x86'
    vcredist2012x64 = 'Microsoft.VCRedist.2012.x64'
    vcredist2012x86 = 'Microsoft.VCRedist.2012.x86'
    vcredist2010x64 = 'Microsoft.VCRedist.2010.x64'
    vcredist2010x86 = 'Microsoft.VCRedist.2010.x86'
    vcredist2008x64 = 'Microsoft.VCRedist.2008.x64'
    vcredist2008x86 = 'Microsoft.VCRedist.2008.x86'
    revo = 'RevoUninstaller.RevoUninstaller'
    nvcleanstall = 'TechPowerUp.NVCleanstall'
    lightshot = 'Skillbrains.Lightshot'
    nvidiacontrolpanel = 'Nvidia.ControlPanel'
    nvidiaapp = 'Nvidia.App'
    ddu = 'Wagnardsoft.DisplayDriverUninstaller'
    gpuz = 'TechPowerUp.GPU-Z'
    cpuz = 'CPUID.CPU-Z'
    steam = 'Valve.Steam'
    epic = 'EpicGames.EpicGamesLauncher'
    playnite = 'Playnite.Playnite'
    opera = 'Opera.Opera'
    operagx = 'Opera.OperaGX'
    vivaldi = 'VivaldiTechnologies.Vivaldi'
    torbrowser = 'TorProject.TorBrowser'
    telegram = 'Telegram.TelegramDesktop'
    signal = 'OpenWhisperSystems.Signal'
    whatsapp = 'WhatsApp.WhatsApp'
    thunderbird = 'Mozilla.Thunderbird'
    element = 'Element.Element'
    github = 'GitHub.GitHubDesktop'
    gh = 'GitHub.cli'
    docker = 'Docker.DockerDesktop'
    postman = 'Postman.Postman'
    intellijidea = 'JetBrains.IntelliJIDEA.Community'
    unity = 'Unity.UnityHub'
    jetbrains = 'JetBrains.Toolbox'
    sublimetext = 'SublimeHQ.SublimeText.4'
    audacity = 'Audacity.Audacity'
    davinciresolve = 'BlackmagicDesign.DaVinciResolve'
    plex = 'Plex.Plex'
    gimp = 'GIMP.GIMP'
    inkscape = 'Inkscape.Inkscape'
    krita = 'KDE.Krita'
    notepadplusplus = 'Notepad++.Notepad++'
    bitwarden = 'Bitwarden.Bitwarden'
    keepassxc = 'KeePassXCTeam.KeePassXC'
    sharex = 'ShareX.ShareX'
    autohotkey = 'AutoHotkey.AutoHotkey'
    anydesk = 'AnyDesk.AnyDesk'
    tailscale = 'Tailscale.Tailscale'
    protonvpn = 'Proton.ProtonVPN'
    nordvpn = 'NordSecurity.NordVPN'
    malwarebytes = 'Malwarebytes.Malwarebytes'
    gogdotcom = 'GOG.Galaxy'
    ea = 'ElectronicArts.EADesktop'
    ubisoft = 'Ubisoft.Connect'
    battledotnet = 'Blizzard.BattleNet'
    rockstargames = 'RockstarGames.Launcher'
    itchdotio = 'ItchIo.Itch'
}
