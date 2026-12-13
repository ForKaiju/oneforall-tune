/* OneForAll Tune prototype — demo state and content. */
(function () {
  const profiles = [
    {
      id: 'everyday',
      name: 'Everyday Balance',
      category: 'Everyday',
      author: 'OneForAll Tune',
      version: '2.1',
      icon: 'gauge',
      tint: 'lime',
      description: 'A quiet, responsive setup for work, browsing, and everything in between.',
      reason: 'Matches your balanced focus',
      tags: ['Low noise', 'Responsive'],
      compatibility: 'Compatible with your hardware',
      useCase: 'Programming · Everyday',
      changes: [
        { group: 'Applications', icon: 'package', items: [['PowerToys', 'Keep installed and updated'], ['Windows Terminal', 'Default terminal']] },
        { group: 'CPU', icon: 'cpu', items: [['Power plan', 'Balanced'], ['Boost behavior', 'Automatic'], ['Core parking', 'Windows managed']] },
        { group: 'GPU', icon: 'gpu', items: [['Fan curve', 'Quiet'], ['Power limit', '100%'], ['Stability alerts', 'On']] },
        { group: 'Windows', icon: 'monitor', items: [['Startup apps', 'Review background apps'], ['Visual effects', 'Windows default']] },
        { group: 'Drivers', icon: 'download', items: [['GPU driver', 'Current signed release'], ['Chipset', 'Current signed release']] },
        { group: 'BIOS', icon: 'sliders', items: [['Memory profile', 'EXPO enabled'], ['Resizable BAR', 'On when supported']] }
      ]
    },
    {
      id: 'creator',
      name: 'Creator Flow',
      category: 'Creative',
      author: 'OneForAll Tune Labs',
      version: '1.4',
      icon: 'cube',
      tint: 'peach',
      badge: 'Picked for you',
      description: 'Sustained clocks and calm fans for long modelling, rendering, and export sessions.',
      reason: 'Because you use Blender',
      tags: ['Sustained', 'Temp alerts'],
      compatibility: 'Matches your RTX 4070 Ti',
      useCase: '3D modelling · Rendering',
      changes: [
        { group: 'Applications', icon: 'package', items: [['Blender', 'Install if missing'], ['OBS Studio', 'Keep installed and updated']] },
        { group: 'CPU', icon: 'cpu', items: [['Power limit', '142 W'], ['Boost behavior', 'Sustained'], ['Thermal limit', '89 °C']] },
        { group: 'GPU', icon: 'gpu', items: [['Power limit', '105%'], ['Fan curve', 'Creator flow'], ['Temp target', '83 °C']] },
        { group: 'Windows', icon: 'monitor', items: [['Power mode', 'Best performance'], ['Background apps', 'Limit during renders'], ['Temperature alerts', 'On']] },
        { group: 'Drivers', icon: 'download', items: [['GPU driver', 'NVIDIA Studio, signed'], ['Chipset', 'Current signed release']] },
        { group: 'BIOS', icon: 'sliders', items: [['Resizable BAR', 'On when supported'], ['Memory profile', 'EXPO enabled']] }
      ]
    },
    {
      id: 'fortnite',
      name: 'Fortnite Focus',
      category: 'Gaming',
      author: 'OneForAll Tune Labs',
      version: '1.1',
      icon: 'gamepad',
      tint: 'sky',
      description: 'Keeps frame delivery consistent while leaving headroom for background chat and capture.',
      reason: 'A responsive gaming starting point',
      tags: ['Gaming', 'Low latency'],
      compatibility: 'Compatible with your hardware',
      useCase: 'Fortnite · Gaming',
      changes: [
        { group: 'Applications', icon: 'package', items: [['Discord', 'Keep installed and updated'], ['Brave', 'Optional install']] },
        { group: 'CPU', icon: 'cpu', items: [['Power plan', 'High performance'], ['Core parking', 'Off'], ['Game Mode', 'On']] },
        { group: 'GPU', icon: 'gpu', items: [['Power limit', '105%'], ['Fan curve', 'Balanced'], ['Latency mode', 'On']] },
        { group: 'Windows', icon: 'monitor', items: [['Game DVR', 'Off'], ['Background apps', 'Limit'], ['Notifications', 'Muted while playing']] },
        { group: 'Drivers', icon: 'download', items: [['GPU driver', 'NVIDIA Game Ready, signed'], ['Network', 'Current signed release']] },
        { group: 'BIOS', icon: 'sliders', items: [['Core performance boost', 'Automatic'], ['Resizable BAR', 'On when supported']] }
      ]
    },
    {
      id: 'quiet',
      name: 'Quiet Hours',
      category: 'Everyday',
      author: 'Nora K.',
      version: '1.0',
      icon: 'moon',
      tint: 'lavender',
      description: 'Slower fans, a lower GPU ceiling, and fewer interruptions for late-night work.',
      reason: 'Fits your balanced focus',
      tags: ['Quiet', 'Community'],
      compatibility: 'Compatible with your hardware',
      useCase: 'Everyday · Evening',
      changes: [
        { group: 'CPU', icon: 'cpu', items: [['Power plan', 'Balanced'], ['Processor ceiling', '90%']] },
        { group: 'GPU', icon: 'gpu', items: [['Power limit', '85%'], ['Fan curve', 'Very quiet'], ['Zero RPM', 'On']] },
        { group: 'Windows', icon: 'monitor', items: [['Notifications', 'Focus mode after 21:00'], ['Visual effects', 'Reduced animations']] }
      ]
    },
    {
      id: 'blender',
      name: 'Render Steady',
      category: 'Creative',
      author: 'OneForAll Tune Labs',
      version: '1.2',
      icon: 'layers',
      tint: 'mint',
      description: 'Temperature-aware tuning that holds performance through long Blender renders.',
      reason: 'Tuned for Blender',
      tags: ['Rendering', 'Stability'],
      compatibility: 'Requires a supported NVIDIA GPU',
      useCase: 'Blender · Cycles',
      changes: [
        { group: 'CPU', icon: 'cpu', items: [['Boost duration', 'Extended'], ['Thermal limit', '87 °C'], ['Stability watch', 'On']] },
        { group: 'GPU', icon: 'gpu', items: [['Power limit', '100%'], ['Fan curve', 'Steady'], ['Thermal target', '80 °C']] },
        { group: 'Windows', icon: 'monitor', items: [['Sleep', 'Off during renders'], ['Power mode', 'Best performance']] }
      ]
    },
    {
      id: 'stream',
      name: 'Stream & Play',
      category: 'Gaming',
      author: 'Kai M.',
      version: '0.9',
      icon: 'video',
      tint: 'rose',
      description: 'A shared-resource profile that keeps encoding smooth without starving your game.',
      reason: 'Great for gaming with OBS',
      tags: ['Streaming', 'Community'],
      compatibility: 'Compatibility check needed',
      useCase: 'Streaming · Gaming',
      changes: [
        { group: 'Applications', icon: 'package', items: [['OBS Studio', 'Keep installed'], ['Discord', 'Keep installed']] },
        { group: 'CPU', icon: 'cpu', items: [['Power plan', 'High performance'], ['Core parking', 'Off']] },
        { group: 'GPU', icon: 'gpu', items: [['Encoder priority', 'Balanced'], ['Fan curve', 'Balanced']] },
        { group: 'Windows', icon: 'monitor', items: [['Game Mode', 'On'], ['Notifications', 'Muted while streaming']] },
        { group: 'Drivers', icon: 'download', items: [['GPU driver', 'NVIDIA Game Ready, signed']] },
        { group: 'BIOS', icon: 'sliders', items: [['Resizable BAR', 'On when supported']] }
      ]
    }
  ];

  const appCatalog = [
    /* Browsers */
    { id: 'chrome', name: 'Google Chrome', publisher: 'Google', category: 'Browsers', installed: true, current: '131.0', latest: '132.0', size: '112 MB', desc: 'Fast, familiar browsing with the widest extension support.' },
    { id: 'firefox', name: 'Mozilla Firefox', publisher: 'Mozilla', category: 'Browsers', installed: true, current: '133.0', latest: '133.0', size: '96 MB', desc: 'Independent browser with strong privacy controls and tab tools.' },
    { id: 'brave', name: 'Brave', publisher: 'Brave Software', category: 'Browsers', installed: false, current: null, latest: '1.73', size: '148 MB', desc: 'Chromium-based browser that blocks trackers and ads by default.' },
    /* Communication */
    { id: 'discord', name: 'Discord', publisher: 'Discord Inc.', category: 'Communication', installed: true, current: '1.0.9170', latest: '1.0.9170', size: '84 MB', desc: 'Voice, video, and text chat for communities and game groups.' },
    { id: 'slack', name: 'Slack', publisher: 'Slack Technologies', category: 'Communication', installed: false, current: null, latest: '4.41', size: '142 MB', desc: 'Team channels, huddles, and shared files for work.' },
    { id: 'zoom', name: 'Zoom Workplace', publisher: 'Zoom Video', category: 'Communication', installed: true, current: '6.2.7', latest: '6.3.1', size: '78 MB', desc: 'Meetings, screen sharing, and call recording in one client.' },
    /* Development */
    { id: 'vscode', name: 'Visual Studio Code', publisher: 'Microsoft', category: 'Development', installed: true, current: '1.96.0', latest: '1.96.0', size: '312 MB', desc: 'Extensible editor for code, notebooks, and debugging.' },
    { id: 'git', name: 'Git', publisher: 'Git Project', category: 'Development', installed: true, current: '2.47.0', latest: '2.47.1', size: '58 MB', desc: 'Version control tools for local repositories and GitHub.' },
    { id: 'nodejs', name: 'Node.js LTS', publisher: 'OpenJS Foundation', category: 'Development', installed: false, current: null, latest: '22.12.0', size: '76 MB', desc: 'JavaScript runtime for local development and build tooling.' },
    { id: 'terminal', name: 'Windows Terminal', publisher: 'Microsoft', category: 'Development', installed: true, current: '1.21.2911', latest: '1.21.2911', size: '42 MB', desc: 'Tabbed terminal for PowerShell, WSL, and command prompts.' },
    { id: 'python', name: 'Python 3', publisher: 'Python Software Foundation', category: 'Development', installed: false, current: null, latest: '3.13.1', size: '102 MB', desc: 'General-purpose language with a broad standard library.' },
    /* Media */
    { id: 'vlc', name: 'VLC media player', publisher: 'VideoLAN', category: 'Media', installed: true, current: '3.0.21', latest: '3.0.21', size: '48 MB', desc: 'Plays almost any video or audio format without extra codecs.' },
    { id: 'obs', name: 'OBS Studio', publisher: 'OBS Project', category: 'Media', installed: true, current: '31.0.0', latest: '31.0.1', size: '210 MB', desc: 'Recording and streaming with scenes, sources, and filters.' },
    { id: 'spotify', name: 'Spotify', publisher: 'Spotify AB', category: 'Media', installed: false, current: null, latest: '1.2.46', size: '96 MB', desc: 'Music and podcast streaming with offline downloads.' },
    { id: 'handbrake', name: 'HandBrake', publisher: 'HandBrake Team', category: 'Media', installed: false, current: null, latest: '1.9.0', size: '54 MB', desc: 'Converts video between formats with quality presets.' },
    /* Utilities */
    { id: '7zip', name: '7-Zip', publisher: 'Igor Pavlov', category: 'Utilities', installed: true, current: '24.09', latest: '24.09', size: '6 MB', desc: 'Small, fast archive tool with strong compression formats.' },
    { id: 'powertoys', name: 'Microsoft PowerToys', publisher: 'Microsoft', category: 'Utilities', installed: true, current: '0.87.0', latest: '0.87.1', size: '224 MB', desc: 'Window layouts, launcher, color picker, and other desktop helpers.' },
    { id: 'everything', name: 'Everything', publisher: 'voidtools', category: 'Utilities', installed: false, current: null, latest: '1.4.1', size: '3 MB', desc: 'Instant file search across local drives with tiny memory use.' },
    { id: 'rufus', name: 'Rufus', publisher: 'Rufus Project', category: 'Utilities', installed: false, current: null, latest: '4.6', size: '14 MB', desc: 'Creates bootable USB drives for Windows and Linux images.' },
    /* AI */
    { id: 'claude', name: 'Claude Desktop', publisher: 'Anthropic', category: 'AI', installed: true, current: '0.7.0', latest: '0.7.0', size: '132 MB', desc: 'Desktop client for Claude with projects, files, and MCP connectors.' },
    { id: 'claudecode', name: 'Claude Code', publisher: 'Anthropic', category: 'AI', installed: false, current: null, latest: '1.0.24', size: '28 MB', desc: 'Agentic coding tool that runs in the terminal and edits your repo.' },
    { id: 'chatgpt', name: 'ChatGPT', publisher: 'OpenAI', category: 'AI', installed: true, current: '1.2024.352', latest: '1.2024.352', size: '94 MB', desc: 'OpenAI desktop app for chat, files, voice, and screen sharing.' },
    { id: 'copilot', name: 'Microsoft Copilot', publisher: 'Microsoft', category: 'AI', installed: false, current: null, latest: '1.250.0', size: '68 MB', desc: 'Microsoft AI assistant for Windows, web, and Microsoft 365.' },
    { id: 'githubcopilot', name: 'GitHub Copilot', publisher: 'GitHub', category: 'AI', installed: false, current: null, latest: '1.250', size: '42 MB', desc: 'AI pair programmer for VS Code, Visual Studio, and JetBrains.' },
    { id: 'cursor', name: 'Cursor', publisher: 'Anysphere', category: 'AI', installed: false, current: null, latest: '0.44', size: '220 MB', desc: 'AI-first code editor built on VS Code.' },
    { id: 'windsurf', name: 'Windsurf', publisher: 'Codeium', category: 'AI', installed: false, current: null, latest: '1.2.4', size: '186 MB', desc: 'Agentic IDE with Cascade for multi-file edits.' },
    { id: 'perplexity', name: 'Perplexity', publisher: 'Perplexity AI', category: 'AI', installed: false, current: null, latest: '2.6', size: '76 MB', desc: 'AI answer engine with cited web results.' },
    { id: 'googlegemini', name: 'Google Gemini', publisher: 'Google', category: 'AI', installed: false, current: null, latest: '1.0.5', size: '62 MB', desc: 'Gemini desktop app for chat and Workspace help.' },
    { id: 'ollama', name: 'Ollama', publisher: 'Ollama', category: 'AI', installed: true, current: '0.5.4', latest: '0.5.4', size: '780 MB', desc: 'Run local language models with a simple CLI and API.' },
    { id: 'lmstudio', name: 'LM Studio', publisher: 'Element Labs', category: 'AI', installed: false, current: null, latest: '0.3.6', size: '430 MB', desc: 'Desktop app for downloading and running local models.' },
    /* Runtimes */
    { id: 'vcredist2022x64', name: 'Visual C++ 2015-2022 (x64)', publisher: 'Microsoft', category: 'Runtimes', installed: true, current: '14.42.34438', latest: '14.42.34438', size: '25 MB', desc: 'Runs 64-bit apps and games built with Visual Studio 2015 through 2022.' },
    { id: 'vcredist2022x86', name: 'Visual C++ 2015-2022 (x86)', publisher: 'Microsoft', category: 'Runtimes', installed: false, current: null, latest: '14.42.34438', size: '13 MB', desc: 'Runs 32-bit apps and games built with Visual Studio 2015 through 2022.' },
    { id: 'vcredist2013x64', name: 'Visual C++ 2013 (x64)', publisher: 'Microsoft', category: 'Runtimes', installed: false, current: null, latest: '12.0.40664', size: '11 MB', desc: 'Legacy 64-bit runtime for older games and desktop tools.' },
    { id: 'vcredist2013x86', name: 'Visual C++ 2013 (x86)', publisher: 'Microsoft', category: 'Runtimes', installed: false, current: null, latest: '12.0.40664', size: '9 MB', desc: 'Legacy 32-bit runtime for older games and desktop tools.' },
    { id: 'vcredist2012x64', name: 'Visual C++ 2012 (x64)', publisher: 'Microsoft', category: 'Runtimes', installed: false, current: null, latest: '11.0.61030', size: '10 MB', desc: 'Runtime for apps built with Visual Studio 2012.' },
    { id: 'vcredist2012x86', name: 'Visual C++ 2012 (x86)', publisher: 'Microsoft', category: 'Runtimes', installed: false, current: null, latest: '11.0.61030', size: '8 MB', desc: '32-bit runtime for apps built with Visual Studio 2012.' },
    { id: 'vcredist2010x64', name: 'Visual C++ 2010 (x64)', publisher: 'Microsoft', category: 'Runtimes', installed: false, current: null, latest: '10.0.40219', size: '10 MB', desc: 'Runtime for older software built with Visual Studio 2010.' },
    { id: 'vcredist2010x86', name: 'Visual C++ 2010 (x86)', publisher: 'Microsoft', category: 'Runtimes', installed: false, current: null, latest: '10.0.40219', size: '9 MB', desc: '32-bit runtime for older software built with Visual Studio 2010.' },
    { id: 'vcredist2008x64', name: 'Visual C++ 2008 (x64)', publisher: 'Microsoft', category: 'Runtimes', installed: false, current: null, latest: '9.0.30729', size: '5 MB', desc: 'Legacy 64-bit runtime for very old games and utilities.' },
    { id: 'vcredist2008x86', name: 'Visual C++ 2008 (x86)', publisher: 'Microsoft', category: 'Runtimes', installed: false, current: null, latest: '9.0.30729', size: '4 MB', desc: 'Legacy 32-bit runtime for very old games and utilities.' },
    /* Extra utilities */
    { id: 'revo', name: 'Revo Uninstaller', publisher: 'VS Revo Group', category: 'Utilities', installed: false, current: null, latest: '5.3.5', size: '28 MB', desc: 'Deep uninstaller that removes leftovers and startup entries.' },
    { id: 'nvcleanstall', name: 'NVCleanstall', publisher: 'TechPowerUp', category: 'Utilities', installed: false, current: null, latest: '1.18.0', size: '8 MB', desc: 'Slim NVIDIA driver installer with optional components.' },
    { id: 'lightshot', name: 'Lightshot', publisher: 'Skillbrains', category: 'Utilities', installed: false, current: null, latest: '5.5.0.7', size: '5 MB', desc: 'Quick screenshot tool with annotation and sharing.' },
    { id: 'nvidiacontrolpanel', name: 'NVIDIA Control Panel', publisher: 'NVIDIA', category: 'Utilities', installed: true, current: '8.1.964', latest: '8.1.964', size: '72 MB', desc: 'Display, 3D, and video settings for NVIDIA GPUs.' },
    { id: 'nvidiaapp', name: 'NVIDIA App', publisher: 'NVIDIA', category: 'Utilities', installed: false, current: null, latest: '11.0.3.188', size: '156 MB', desc: 'Unified driver, game, and capture control for NVIDIA GPUs.' },
    { id: 'ddu', name: 'Display Driver Uninstaller', publisher: 'Wagnardsoft', category: 'Utilities', installed: false, current: null, latest: '18.0.9.3', size: '32 MB', desc: 'Cleanly removes GPU drivers before a fresh install.' },
    { id: 'gpuz', name: 'GPU-Z', publisher: 'TechPowerUp', category: 'Utilities', installed: false, current: null, latest: '2.61.0', size: '12 MB', desc: 'GPU details, live sensors, and BIOS backup.' },
    { id: 'cpuz', name: 'CPU-Z', publisher: 'CPUID', category: 'Utilities', installed: false, current: null, latest: '2.14.0', size: '6 MB', desc: 'CPU, motherboard, and memory details.' },
    /* Gaming */
    { id: 'steam', name: 'Steam', publisher: 'Valve', category: 'Gaming', installed: true, current: '1730207445', latest: '1730207445', size: '4 MB', desc: 'Game library, store, cloud saves, and friends list.' },
    { id: 'epic', name: 'Epic Games Launcher', publisher: 'Epic Games', category: 'Gaming', installed: false, current: null, latest: '15.21.0', size: '88 MB', desc: 'Game library and store for Epic titles and free games.' },
    { id: 'playnite', name: 'Playnite', publisher: 'Playnite', category: 'Gaming', installed: false, current: null, latest: '10.35', size: '62 MB', desc: 'Open-source launcher that unifies libraries from many stores.' },
    { id: 'opera', name: 'Opera', publisher: 'Opera', category: 'Browsers', installed: false, current: null, latest: '116.0', size: '96 MB', desc: 'Chromium browser with a built-in ad blocker and free VPN.' },
    { id: 'operagx', name: 'Opera GX', publisher: 'Opera', category: 'Browsers', installed: false, current: null, latest: '116.0', size: '112 MB', desc: 'Gaming browser with CPU, RAM, and network limiters.' },
    { id: 'vivaldi', name: 'Vivaldi', publisher: 'Vivaldi Technologies', category: 'Browsers', installed: false, current: null, latest: '7.0', size: '104 MB', desc: 'Highly customizable browser with tab stacks and mail.' },
    { id: 'torbrowser', name: 'Tor Browser', publisher: 'Tor Project', category: 'Browsers', installed: false, current: null, latest: '14.0.3', size: '92 MB', desc: 'Private browsing routed through the Tor network.' },
    { id: 'telegram', name: 'Telegram Desktop', publisher: 'Telegram FZ-LLC', category: 'Communication', installed: true, current: '5.8.3', latest: '5.9.0', size: '78 MB', desc: 'Fast cloud messaging with channels, groups, and file sharing.' },
    { id: 'signal', name: 'Signal', publisher: 'Signal Foundation', category: 'Communication', installed: false, current: null, latest: '7.42', size: '176 MB', desc: 'End-to-end encrypted messaging and calls.' },
    { id: 'whatsapp', name: 'WhatsApp', publisher: 'Meta', category: 'Communication', installed: false, current: null, latest: '2.2440', size: '154 MB', desc: 'Desktop messaging and calls linked to your phone.' },
    { id: 'thunderbird', name: 'Mozilla Thunderbird', publisher: 'MZLA Technologies', category: 'Communication', installed: false, current: null, latest: '128.5', size: '68 MB', desc: 'Open-source email, calendar, and news client.' },
    { id: 'element', name: 'Element', publisher: 'Element Software', category: 'Communication', installed: false, current: null, latest: '1.11.86', size: '142 MB', desc: 'Matrix chat client for encrypted team and community rooms.' },
    { id: 'github', name: 'GitHub Desktop', publisher: 'GitHub', category: 'Development', installed: false, current: null, latest: '3.4.8', size: '188 MB', desc: 'Simple Git client for cloning, branching, and pull requests.' },
    { id: 'gh', name: 'GitHub CLI', publisher: 'GitHub', category: 'Development', installed: false, current: null, latest: '2.63.2', size: '22 MB', desc: 'Run issues, pull requests, and releases from the terminal.' },
    { id: 'docker', name: 'Docker Desktop', publisher: 'Docker Inc.', category: 'Development', installed: false, current: null, latest: '4.38', size: '1.2 GB', desc: 'Containers and local Kubernetes for development.' },
    { id: 'postman', name: 'Postman', publisher: 'Postman Inc.', category: 'Development', installed: false, current: null, latest: '11.23', size: '356 MB', desc: 'Build, test, and document HTTP APIs.' },
    { id: 'intellijidea', name: 'IntelliJ IDEA Community', publisher: 'JetBrains', category: 'Development', installed: false, current: null, latest: '2024.3', size: '1.1 GB', desc: 'Java and Kotlin IDE with deep code analysis.' },
    { id: 'unity', name: 'Unity Hub', publisher: 'Unity Technologies', category: 'Development', installed: false, current: null, latest: '3.8.0', size: '142 MB', desc: 'Manage Unity editor versions and projects.' },
    { id: 'jetbrains', name: 'JetBrains Toolbox', publisher: 'JetBrains', category: 'Development', installed: true, current: '2.5.1', latest: '2.5.1', size: '24 MB', desc: 'Installs and updates JetBrains IDEs in one place.' },
    { id: 'sublimetext', name: 'Sublime Text', publisher: 'Sublime HQ', category: 'Development', installed: false, current: null, latest: '4.0 (4180)', size: '18 MB', desc: 'Fast text editor with split editing and a plugin API.' },
    { id: 'audacity', name: 'Audacity', publisher: 'Audacity Team', category: 'Media', installed: false, current: null, latest: '3.7.1', size: '32 MB', desc: 'Record and edit multi-track audio.' },
    { id: 'davinciresolve', name: 'DaVinci Resolve', publisher: 'Blackmagic Design', category: 'Media', installed: false, current: null, latest: '19.1', size: '3.4 GB', desc: 'Video editing, color, effects, and audio post.' },
    { id: 'plex', name: 'Plex', publisher: 'Plex Inc.', category: 'Media', installed: false, current: null, latest: '1.41.4', size: '124 MB', desc: 'Streams your personal media library to other devices.' },
    { id: 'gimp', name: 'GIMP', publisher: 'GIMP Team', category: 'Media', installed: false, current: null, latest: '3.0', size: '286 MB', desc: 'Open-source image editor for photos and graphics.' },
    { id: 'inkscape', name: 'Inkscape', publisher: 'Inkscape Project', category: 'Media', installed: false, current: null, latest: '1.4', size: '142 MB', desc: 'Vector graphics editor for SVG artwork.' },
    { id: 'krita', name: 'Krita', publisher: 'KDE', category: 'Media', installed: false, current: null, latest: '5.2.6', size: '148 MB', desc: 'Digital painting and illustration studio.' },
    { id: 'notepadplusplus', name: 'Notepad++', publisher: 'Don Ho', category: 'Utilities', installed: true, current: '8.6.9', latest: '8.7.1', size: '5 MB', desc: 'Lightweight text and code editor with syntax highlighting.' },
    { id: 'bitwarden', name: 'Bitwarden', publisher: 'Bitwarden Inc.', category: 'Utilities', installed: true, current: '2024.11.2', latest: '2024.11.2', size: '82 MB', desc: 'Open-source password manager with sync and sharing.' },
    { id: 'keepassxc', name: 'KeePassXC', publisher: 'KeePassXC Team', category: 'Utilities', installed: false, current: null, latest: '2.7.9', size: '38 MB', desc: 'Offline password manager using local encrypted databases.' },
    { id: 'sharex', name: 'ShareX', publisher: 'ShareX Team', category: 'Utilities', installed: true, current: '17.0', latest: '17.0', size: '22 MB', desc: 'Screen capture, recording, and quick upload tools.' },
    { id: 'autohotkey', name: 'AutoHotkey', publisher: 'AutoHotkey Foundation', category: 'Utilities', installed: false, current: null, latest: '2.0.19', size: '6 MB', desc: 'Automate keystrokes, hotkeys, and small scripts.' },
    { id: 'anydesk', name: 'AnyDesk', publisher: 'AnyDesk Software', category: 'Utilities', installed: false, current: null, latest: '9.0.2', size: '42 MB', desc: 'Low-latency remote desktop access.' },
    { id: 'tailscale', name: 'Tailscale', publisher: 'Tailscale Inc.', category: 'Utilities', installed: false, current: null, latest: '1.78', size: '78 MB', desc: 'Private mesh VPN built on WireGuard.' },
    { id: 'protonvpn', name: 'Proton VPN', publisher: 'Proton AG', category: 'Utilities', installed: false, current: null, latest: '3.5.0', size: '88 MB', desc: 'Privacy-focused VPN with a free tier.' },
    { id: 'nordvpn', name: 'NordVPN', publisher: 'Nord Security', category: 'Utilities', installed: false, current: null, latest: '7.32', size: '112 MB', desc: 'VPN client with threat protection and meshnet.' },
    { id: 'malwarebytes', name: 'Malwarebytes', publisher: 'Malwarebytes Inc.', category: 'Utilities', installed: false, current: null, latest: '5.2', size: '154 MB', desc: 'On-demand malware scanning and removal.' },
    { id: 'gogdotcom', name: 'GOG Galaxy', publisher: 'GOG', category: 'Gaming', installed: false, current: null, latest: '2.0.79', size: '324 MB', desc: 'DRM-free game library and store client.' },
    { id: 'ea', name: 'EA app', publisher: 'Electronic Arts', category: 'Gaming', installed: false, current: null, latest: '13.38', size: '210 MB', desc: 'EA game library, store, and cloud saves.' },
    { id: 'ubisoft', name: 'Ubisoft Connect', publisher: 'Ubisoft', category: 'Gaming', installed: false, current: null, latest: '156.1', size: '188 MB', desc: 'Ubisoft games, rewards, and friends.' },
    { id: 'battledotnet', name: 'Battle.net', publisher: 'Blizzard', category: 'Gaming', installed: false, current: null, latest: '2.34', size: '96 MB', desc: 'Blizzard game launcher and social client.' },
    { id: 'rockstargames', name: 'Rockstar Games Launcher', publisher: 'Rockstar Games', category: 'Gaming', installed: false, current: null, latest: '1.0.89', size: '124 MB', desc: 'Launcher for Rockstar titles and Red Dead Online.' },
    { id: 'itchdotio', name: 'itch.io', publisher: 'itch.io', category: 'Gaming', installed: false, current: null, latest: '26.1', size: '58 MB', desc: 'Indie game store and library client.' }
  ];

  const driverCatalog = [
    {
      id: 'nvidia-grd', name: 'GeForce Game Ready Driver', device: 'GeForce RTX 4070 Ti',
      vendor: 'NVIDIA', category: 'Graphics', icon: 'gpu', tone: 'sky',
      installed: '572.83', available: '581.42', size: 729, date: '05 Dec 2026',
      signed: 'WHQL', restart: true, recommended: true,
      note: 'Adds DLSS 4 game profiles and fixes display wake on some 40-series cards.'
    },
    {
      id: 'amd-chipset', name: 'B650E Chipset Driver', device: 'B650E · Ryzen 7 7800X3D',
      vendor: 'AMD', category: 'Chipset', icon: 'cpu', tone: 'lime',
      installed: '7.01.08', available: '7.02.13', size: 62, date: '19 Nov 2026',
      signed: 'Vendor signed', restart: true, recommended: true,
      note: 'Improves USB behavior and power-plan handling on AM5 boards.'
    },
    {
      id: 'realtek-audio', name: 'Realtek HD Audio Driver', device: 'ALC4080',
      vendor: 'Realtek', category: 'Audio', icon: 'headphones', tone: 'mint',
      installed: '6.0.9785.1', available: '6.0.9823.1', size: 34, date: '27 Nov 2026',
      signed: 'Vendor signed', restart: false, recommended: true,
      note: 'Fixes microphone gain after sleep on USB audio codecs.'
    },
    {
      id: 'realtek-lan', name: '2.5GbE Ethernet Driver', device: 'RTL8125',
      vendor: 'Realtek', category: 'Network', icon: 'network', tone: 'peach',
      installed: '10.71.0', available: '10.74.1', size: 12, date: '12 Nov 2026',
      signed: 'WHQL', restart: false, recommended: true,
      note: 'Improves link stability and wake-on-LAN reliability.'
    },
    {
      id: 'mediatek-wifi', name: 'Wi-Fi 6E Driver', device: 'RZ616',
      vendor: 'MediaTek', category: 'Network', icon: 'wifi', tone: 'lavender',
      installed: '3.4.0.1268', available: '3.4.0.1342', size: 26, date: '02 Dec 2026',
      signed: 'Vendor signed', restart: true, recommended: true,
      note: 'Fixes intermittent drops on 6 GHz networks.'
    },
    {
      id: 'realtek-bt', name: 'Bluetooth Adapter Driver', device: 'Bluetooth 5.3',
      vendor: 'Realtek', category: 'Network', icon: 'wifi', tone: 'lavender',
      installed: '1.9.1051.3006', available: '1.9.1051.3006', size: 8, date: '14 Oct 2026',
      signed: 'Vendor signed', restart: false, recommended: false,
      note: 'Already current. No action needed.'
    }
  ];

  const cleanupItems = [
    { id: 'bing', category: 'Preinstalled apps', name: 'Bing Search in Start', desc: 'Removes web results and the Search Highlights panel from Start.', size: '—', icon: 'search', tone: 'sky', recommended: true, reversible: true },
    { id: 'copilot', category: 'Preinstalled apps', name: 'Windows Copilot', desc: 'Disables the Copilot entry point. The Windows feature stays installed.', size: '—', icon: 'sparkles', tone: 'lavender', recommended: false, reversible: true },
    { id: 'teams', category: 'Preinstalled apps', name: 'Microsoft Teams (personal)', desc: 'Removes the consumer Teams app bundled with Windows.', size: '68 MB', icon: 'monitor', tone: 'lavender', recommended: true, reversible: true },
    { id: 'xbox', category: 'Preinstalled apps', name: 'Xbox Game Bar', desc: 'Removes the overlay and capture bar. Some PC Game Pass features use it.', size: '38 MB', icon: 'gamepad', tone: 'mint', recommended: false, reversible: true },
    { id: 'phone', category: 'Preinstalled apps', name: 'Phone Link', desc: 'Removes the app that connects your PC to an Android or iOS phone.', size: '54 MB', icon: 'share', tone: 'sky', recommended: false, reversible: true },
    { id: 'edgeboost', category: 'Startup apps', name: 'Microsoft Edge preload', desc: 'Stops Edge from preloading in the background at sign-in.', size: '—', icon: 'eye', tone: 'sky', recommended: true, reversible: true },
    { id: 'spotify', category: 'Startup apps', name: 'Spotify startup', desc: 'Stops Spotify from launching automatically when you sign in.', size: '—', icon: 'headphones', tone: 'mint', recommended: true, reversible: true },
    { id: 'adobe', category: 'Startup apps', name: 'Adobe Creative Cloud startup', desc: 'Stops Creative Cloud from opening at sign-in. Apps still launch normally.', size: '—', icon: 'palette', tone: 'peach', recommended: false, reversible: true },
    { id: 'delivery', category: 'Background activity', name: 'Delivery Optimization P2P', desc: 'Stops Windows from uploading update fragments to other PCs.', size: '—', icon: 'refresh', tone: 'sky', recommended: true, reversible: true },
    { id: 'tips', category: 'Background activity', name: 'Tips & suggestions', desc: 'Disables Windows tips, welcome screens, and suggestion pop-ups.', size: '—', icon: 'sparkles', tone: 'sand', recommended: true, reversible: true },
    { id: 'telemetry', category: 'Background activity', name: 'Optional diagnostics', desc: 'Sets diagnostic data to Required only. Security and reliability data stays on.', size: '—', icon: 'activity', tone: 'peach', recommended: true, reversible: true },
    { id: 'adid', category: 'Privacy', name: 'Advertising ID', desc: 'Stops apps from using an advertising ID to personalise ads.', size: '—', icon: 'eye', tone: 'mint', recommended: true, reversible: true },
    { id: 'activity', category: 'Privacy', name: 'Activity history', desc: 'Clears and disables local activity history used by Timeline.', size: '—', icon: 'history', tone: 'sky', recommended: true, reversible: true },
    { id: 'location', category: 'Privacy', name: 'Location services', desc: 'Turns off system location access. Maps and Find My Device may be affected.', size: '—', icon: 'pin', tone: 'rose', recommended: false, reversible: true, risk: 'Can affect apps' },
    { id: 'ie', category: 'Windows features', name: 'Internet Explorer mode', desc: 'Removes the legacy IE11 optional component. Some business sites need it.', size: '142 MB', icon: 'code', tone: 'sky', recommended: false, reversible: false, risk: 'Needs restart' },
    { id: 'fax', category: 'Windows features', name: 'Fax & Scan', desc: 'Removes the legacy Windows Fax and Scan feature.', size: '18 MB', icon: 'monitor', tone: 'sand', recommended: false, reversible: true }
  ];

  const cpu = { coreParking: true, boost: true, cstates: true, ppt: 120, tempLimit: 89 };
  const gpu = { powerLimit: 100, coreOffset: 0, memOffset: 0, voltage: 1000, fanMode: 'Auto', tempTarget: 83, stabilityAlerts: true };
  const bios = { rebar: 'Enabled', above4g: 'Enabled', pbo: 'Auto', memoryContext: 'Auto', secureBoot: 'Enabled' };
  const customize = {
    theme: 'Dark', accent: 'lime', transparency: true, taskbarAlign: 'Center',
    showSearch: true, showWidgets: false, fileExtensions: true, hiddenFiles: false,
    compactView: false, notificationBanners: true, suggestions: false, animations: true
  };


  /* WinUtil-style Windows tweak catalog ---------------------- */
  const tweakGroups = [
    {
      id: 'essential', name: 'Essential Tweaks', icon: 'zap',
      items: [
        { id: 'telemetry', name: 'Disable telemetry', desc: 'Limits optional diagnostic data. Required security and reliability data stays on.', default: true },
        { id: 'cortana', name: 'Disable Cortana', desc: 'Removes the voice assistant entry points from Windows.', default: true },
        { id: 'bingsearch', name: 'Disable Bing search', desc: 'Removes web results from Start and taskbar search.', default: true },
        { id: 'suggestedapps', name: 'Disable suggested apps', desc: 'Stops Windows from installing promoted Store apps.', default: true },
        { id: 'widgets', name: 'Disable Widgets', desc: 'Removes the weather and news widgets panel.', default: true },
        { id: 'chat', name: 'Hide Chat icon', desc: 'Hides the Teams and Chat icon on the taskbar.', default: true },
        { id: 'copilot', name: 'Disable Copilot', desc: 'Hides the Copilot button and blocks its policy entry point.', default: true },
        { id: 'gamedvr', name: 'Disable Game DVR', desc: 'Turns off background game recording and capture.', default: true },
        { id: 'mouseaccel', name: 'Disable mouse acceleration', desc: 'Uses raw 1:1 pointer movement for games.', default: false },
        { id: 'stickykeys', name: 'Disable Sticky Keys prompt', desc: 'Stops the shortcut prompt from appearing during games.', default: false },
        { id: 'faststartup', name: 'Disable Fast Startup', desc: 'Uses a full shutdown instead of hybrid boot.', risk: 'Boot may take slightly longer.', default: false },
        { id: 'hibernation', name: 'Disable Hibernation', desc: 'Removes hiberfil.sys and frees disk space.', risk: 'Hibernate and Fast Startup stop working.', default: false },
        { id: 'utcclock', name: 'Set clock to UTC', desc: 'Keeps the hardware clock on UTC instead of local time.', risk: 'Dual-boot systems may show the wrong time.', default: false },
        { id: 'recentfiles', name: 'Disable recent files', desc: 'Hides recent items in Explorer Quick Access.', default: true },
        { id: 'errorreporting', name: 'Disable Windows Error Reporting', desc: 'Stops crash reports from being sent to Microsoft.', default: true },
        { id: 'storagesense', name: 'Disable Storage Sense', desc: 'Stops Windows from cleaning temp files automatically.', default: false }
      ]
    },
    {
      id: 'performance', name: 'Performance', icon: 'gauge',
      items: [
        { id: 'fullscreenopt', name: 'Disable fullscreen optimizations', desc: 'Prefers exclusive fullscreen in games.', default: false },
        { id: 'hags', name: 'Enable GPU scheduling', desc: 'Lets the GPU manage its own video memory scheduling.', restart: true, default: false },
        { id: 'powerthrottle', name: 'Disable Power Throttling', desc: 'Keeps background apps at full clock speed.', risk: 'Can reduce battery life on laptops.', default: false },
        { id: 'sysmain', name: 'Disable SysMain', desc: 'Stops the Superfetch prefetch service.', risk: 'Some apps may launch more slowly at first.', default: false },
        { id: 'searchindex', name: 'Disable Search indexing', desc: 'Stops Windows from indexing files in the background.', risk: 'File search becomes slower.', default: false },
        { id: 'backgroundapps', name: 'Disable background apps', desc: 'Stops Store apps from running in the background.', risk: 'Some apps stop syncing while closed.', default: false },
        { id: 'startupdelay', name: 'Remove startup delay', desc: 'Starts sign-in apps immediately.', default: false },
        { id: 'ultperf', name: 'Enable Ultimate Performance', desc: 'Adds the highest-power Windows power plan.', risk: 'Higher idle power, heat, and fan noise.', default: false },
        { id: 'nagle', name: 'Disable Nagle\u2019s algorithm', desc: 'Lowers TCP latency for small packets.', risk: 'Can reduce throughput on fast links.', default: false },
        { id: 'animations', name: 'Disable visual animations', desc: 'Turns off window, menu, and panel animations.', default: false },
        { id: 'xboxbar', name: 'Disable Xbox Game Bar', desc: 'Stops the Game Bar overlay from opening.', default: true },
        { id: 'edgestartup', name: 'Disable Edge startup boost', desc: 'Stops Edge from preloading at sign-in.', default: true }
      ]
    },
    {
      id: 'privacy', name: 'Privacy', icon: 'eye',
      items: [
        { id: 'adid', name: 'Disable advertising ID', desc: 'Stops apps from using an advertising identifier.', default: true },
        { id: 'activity', name: 'Disable activity history', desc: 'Clears and disables local activity history.', default: true },
        { id: 'applaunch', name: 'Disable app launch tracking', desc: 'Stops Windows from tracking which apps you open.', default: true },
        { id: 'feedback', name: 'Disable feedback requests', desc: 'Stops Windows from asking for feedback.', default: true },
        { id: 'location', name: 'Disable location tracking', desc: 'Turns off system location access.', risk: 'Maps and Find My Device may not work.', default: true },
        { id: 'camera', name: 'Disable camera access', desc: 'Blocks apps from using the camera.', risk: 'Video calls need this switched back on.', default: false },
        { id: 'microphone', name: 'Disable microphone access', desc: 'Blocks apps from using the microphone.', risk: 'Calls and voice apps need this switched back on.', default: false },
        { id: 'clipboardsync', name: 'Disable clipboard sync', desc: 'Stops clipboard history from syncing between devices.', default: true },
        { id: 'tailored', name: 'Disable tailored experiences', desc: 'Stops Windows from using diagnostic data for tips and ads.', default: true },
        { id: 'speech', name: 'Disable online speech recognition', desc: 'Keeps speech recognition offline.', risk: 'Dictation may be less accurate.', default: false },
        { id: 'diagnostics', name: 'Optional diagnostics only', desc: 'Sets diagnostic data to Required only.', default: true },
        { id: 'handwriting', name: 'Disable handwriting data sharing', desc: 'Stops handwriting samples from being sent to Microsoft.', default: true },
        { id: 'inkworkspace', name: 'Disable Ink Workspace', desc: 'Hides the pen and ink workspace panel.', default: true },
        { id: 'wifisense', name: 'Disable Wi-Fi Sense', desc: 'Stops Windows from sharing Wi-Fi credentials with contacts.', default: true },
        { id: 'nearbysharing', name: 'Disable Nearby Sharing', desc: 'Turns off automatic file sharing between nearby PCs.', default: true }
      ]
    },
    {
      id: 'updates', name: 'Windows Update', icon: 'refresh',
      items: [
        { id: 'wunotify', name: 'Notify before download', desc: 'Waits for approval before downloading updates.', default: true },
        { id: 'wunoautorestart', name: 'Disable automatic restart', desc: 'Stops Windows from restarting to finish updates.', default: true },
        { id: 'activehours', name: 'Set active hours', desc: 'Protects 8am to 11pm from update restarts.', default: true },
        { id: 'wudrivers', name: 'Exclude driver updates', desc: 'Stops Windows Update from installing drivers.', risk: 'Some devices may miss security fixes.', default: false },
        { id: 'deferfeature', name: 'Defer feature updates', desc: 'Delays new Windows versions for 365 days.', default: false },
        { id: 'deferquality', name: 'Defer quality updates', desc: 'Delays monthly quality updates for 30 days.', default: false },
        { id: 'deliveryopt', name: 'Disable Delivery Optimization P2P', desc: 'Stops Windows uploading update fragments to other PCs.', default: true },
        { id: 'wupause', name: 'Pause Windows Update', desc: 'Pauses all updates for 35 days.', risk: 'Security updates are delayed.', default: false },
        { id: 'wureset', name: 'Restore default update behaviour', desc: 'Returns update policy to the Windows default.', default: false }
      ]
    },
    {
      id: 'network', name: 'Network & DNS', icon: 'wifi',
      items: [
        { id: 'ipv6', name: 'Disable IPv6', desc: 'Turns off the IPv6 stack.', risk: 'Some VPNs and ISPs require IPv6.', default: false },
        { id: 'netbios', name: 'Disable NetBIOS over TCP/IP', desc: 'Stops legacy NetBIOS name resolution.', risk: 'Older LAN shares may disappear.', default: false },
        { id: 'llmnr', name: 'Disable LLMNR', desc: 'Stops multicast name resolution for local hosts.', risk: 'Some local discovery stops working.', default: false },
        { id: 'smb1', name: 'Disable SMB1', desc: 'Disables the legacy SMB1 protocol.', risk: 'Very old NAS devices may need it.', default: true },
        { id: 'smb1client', name: 'Remove SMB1 client', desc: 'Removes the SMB1 client feature entirely.', default: true },
        { id: 'qos', name: 'Disable QoS reserved bandwidth', desc: 'Releases the bandwidth Windows reserves for QoS.', default: false },
        { id: 'teredo', name: 'Disable Teredo tunneling', desc: 'Turns off the Teredo IPv6 transition tunnel.', default: false },
        { id: 'dns', kind: 'choice', name: 'DNS provider', desc: 'Choose a public resolver or keep the router\u2019s DNS.', options: ['Automatic', 'Cloudflare', 'Google', 'Quad9'], default: 'Automatic' },
        { id: 'ntp', name: 'Use Windows time server', desc: 'Forces time sync against time.windows.com.', default: false }
      ]
    },
    {
      id: 'security', name: 'Security', icon: 'shield',
      items: [
        { id: 'defenderrtp', name: 'Disable Defender real-time protection', desc: 'Turns off live malware scanning.', risk: 'Leaves the PC exposed to malware. Not recommended.', default: false },
        { id: 'firewall', name: 'Disable Windows Firewall', desc: 'Turns off the built-in firewall profiles.', risk: 'Increases exposure on untrusted networks.', default: false },
        { id: 'smartscreen', name: 'Disable SmartScreen', desc: 'Removes download and app reputation checks.', risk: 'Removes warnings for unsafe files.', default: false },
        { id: 'uac', name: 'Disable UAC prompts', desc: 'Turns off User Account Control elevation prompts.', risk: 'Apps can elevate without a prompt.', restart: true, default: false },
        { id: 'rdp', name: 'Disable Remote Desktop', desc: 'Stops Remote Desktop from accepting connections.', default: true },
        { id: 'autorun', name: 'Disable AutoRun and AutoPlay', desc: 'Stops removable drives from launching content automatically.', default: true },
        { id: 'controlledfolder', name: 'Enable controlled folder access', desc: 'Protects Documents, Pictures, and Desktop from unauthorised changes.', default: false },
        { id: 'scriptblock', name: 'Enable PowerShell script logging', desc: 'Records PowerShell script blocks in the event log.', default: false }
      ]
    },
    {
      id: 'advanced', name: 'Advanced', icon: 'sliders',
      items: [
        { id: 'mitigations', name: 'Disable Spectre and Meltdown mitigations', desc: 'Removes CPU mitigation code from the kernel.', risk: 'Reduces protection against side-channel attacks.', restart: true, default: false },
        { id: 'hpet', name: 'Disable HPET', desc: 'Uses the system timer instead of the High Precision Event Timer.', risk: 'Can change timing and stability.', default: false },
        { id: 'coreparking', name: 'Disable CPU core parking', desc: 'Keeps all cores available to the scheduler.', risk: 'Can raise idle heat and power use.', default: false },
        { id: 'pagefile', name: 'Disable page file', desc: 'Stops Windows from using a disk page file.', risk: 'Apps may crash when memory runs out.', restart: true, default: false },
        { id: 'prefetch', name: 'Disable Prefetch', desc: 'Stops Windows from preloading frequently used files.', default: false },
        { id: 'wsearchservice', name: 'Disable Windows Search service', desc: 'Stops the indexing and search service.', risk: 'Start menu search becomes slower.', default: false },
        { id: 'diagtrack', name: 'Disable DiagTrack service', desc: 'Stops the Connected User Experiences telemetry service.', default: true }
      ]
    },
    {
      id: 'legacy', name: 'Windows 10 & Legacy', icon: 'history',
      items: [
        { id: 'newsinterests', name: 'Disable News and Interests', desc: 'Removes the taskbar weather and news feed.', default: true },
        { id: 'people', name: 'Hide People icon', desc: 'Removes the People button from the taskbar.', default: true },
        { id: 'meetnow', name: 'Hide Meet Now', desc: 'Removes the Meet Now icon from the taskbar.', default: true },
        { id: 'timeline', name: 'Disable Timeline', desc: 'Turns off the task view activity timeline.', default: true },
        { id: 'candycrush', name: 'Remove promoted Store apps', desc: 'Removes Candy Crush and other preinstalled promotions.', default: true },
        { id: 'storeautoupdate', name: 'Disable Store auto-updates', desc: 'Stops Microsoft Store apps from updating automatically.', default: true },
        { id: 'classiccontext', name: 'Enable classic context menu', desc: 'Shows the full Windows 10 style right-click menu.', default: false },
        { id: 'onedriveexplorer', name: 'Hide OneDrive from Explorer', desc: 'Removes the OneDrive entry from the sidebar.', risk: 'OneDrive keeps syncing in the background.', default: false }
      ]
    }
  ];

  const tweakDefaults = {};
  tweakGroups.forEach((group) => group.items.forEach((item) => {
    tweakDefaults[item.id] = item.kind === 'choice' ? item.default : Boolean(item.default);
  }));

  const tweakPresets = {
    recommended: [
      'telemetry', 'cortana', 'bingsearch', 'suggestedapps', 'widgets', 'chat', 'copilot', 'gamedvr',
      'recentfiles', 'errorreporting', 'adid', 'activity', 'applaunch', 'feedback', 'clipboardsync',
      'tailored', 'diagnostics', 'handwriting', 'inkworkspace', 'wifisense', 'nearbysharing',
      'xboxbar', 'edgestartup', 'deliveryopt', 'wunotify', 'wunoautorestart', 'activehours',
      'smb1', 'smb1client', 'rdp', 'autorun', 'diagtrack', 'newsinterests', 'people', 'meetnow', 'timeline'
    ],
    minimal: ['telemetry', 'suggestedapps', 'widgets', 'adid', 'feedback', 'deliveryopt', 'newsinterests', 'timeline', 'autorun', 'recentfiles']
  };

  /* App logo assets (shared by Apps and Profiles) ------------ */
  const appLogos = {
    chrome: 'assets/logos/googlechrome.svg',
    firefox: 'assets/logos/firefoxbrowser.svg',
    brave: 'assets/logos/brave.svg',
    discord: 'assets/logos/discord.svg',
    slack: 'assets/logos/slack.svg',
    zoom: 'assets/logos/zoom.svg',
    vscode: 'assets/logos/visualstudiocode.svg',
    git: 'assets/logos/git.svg',
    nodejs: 'assets/logos/nodedotjs.svg',
    terminal: 'assets/logos/windowsterminal.svg',
    python: 'assets/logos/python.svg',
    vlc: 'assets/logos/vlcmediaplayer.svg',
    obs: 'assets/logos/obsstudio.svg',
    spotify: 'assets/logos/spotify.svg',
    handbrake: 'assets/logos/handbrake.png',
    '7zip': 'assets/logos/7zip.svg',
    powertoys: 'assets/logos/powertoys.png',
    everything: 'assets/logos/everything.png',
    rufus: 'assets/logos/rufus.png',
    steam: 'assets/logos/steam.svg',
    epic: 'assets/logos/epicgames.svg',
    playnite: 'assets/logos/playnite.png',
    blender: 'assets/logos/blender.svg',
    opera: 'assets/logos/opera.svg',
    operagx: 'assets/logos/operagx.svg',
    vivaldi: 'assets/logos/vivaldi.svg',
    torbrowser: 'assets/logos/torbrowser.svg',
    telegram: 'assets/logos/telegram.svg',
    signal: 'assets/logos/signal.svg',
    whatsapp: 'assets/logos/whatsapp.svg',
    thunderbird: 'assets/logos/thunderbird.svg',
    element: 'assets/logos/element.svg',
    github: 'assets/logos/github.svg',
    docker: 'assets/logos/docker.svg',
    postman: 'assets/logos/postman.svg',
    intellijidea: 'assets/logos/intellijidea.svg',
    unity: 'assets/logos/unity.svg',
    jetbrains: 'assets/logos/jetbrains.svg',
    sublimetext: 'assets/logos/sublimetext.svg',
    audacity: 'assets/logos/audacity.svg',
    davinciresolve: 'assets/logos/davinciresolve.svg',
    plex: 'assets/logos/plex.svg',
    gimp: 'assets/logos/gimp.svg',
    inkscape: 'assets/logos/inkscape.svg',
    krita: 'assets/logos/krita.svg',
    notepadplusplus: 'assets/logos/notepadplusplus.svg',
    bitwarden: 'assets/logos/bitwarden.svg',
    keepassxc: 'assets/logos/keepassxc.svg',
    sharex: 'assets/logos/sharex.svg',
    autohotkey: 'assets/logos/autohotkey.svg',
    anydesk: 'assets/logos/anydesk.svg',
    tailscale: 'assets/logos/tailscale.svg',
    protonvpn: 'assets/logos/protonvpn.svg',
    nordvpn: 'assets/logos/nordvpn.svg',
    malwarebytes: 'assets/logos/malwarebytes.svg',
    gogdotcom: 'assets/logos/gogdotcom.svg',
    ea: 'assets/logos/ea.svg',
    ubisoft: 'assets/logos/ubisoft.svg',
    battledotnet: 'assets/logos/battledotnet.svg',
    rockstargames: 'assets/logos/rockstargames.svg',
    itchdotio: 'assets/logos/itchdotio.svg',
    gh: 'assets/logos/github.svg',
    claude: 'assets/logos/claude.svg',
    claudecode: 'assets/logos/claudecode.svg',
    chatgpt: 'assets/logos/chatgpt.svg',
    copilot: 'assets/logos/copilot.svg',
    githubcopilot: 'assets/logos/githubcopilot.svg',
    cursor: 'assets/logos/cursor.svg',
    windsurf: 'assets/logos/windsurf.svg',
    perplexity: 'assets/logos/perplexity.svg',
    googlegemini: 'assets/logos/googlegemini.svg',
    ollama: 'assets/logos/ollama.svg',
    lmstudio: 'assets/logos/lmstudio.svg',
    vcredist2022x64: 'assets/logos/visualstudio.svg',
    vcredist2022x86: 'assets/logos/visualstudio.svg',
    vcredist2013x64: 'assets/logos/visualstudio.svg',
    vcredist2013x86: 'assets/logos/visualstudio.svg',
    vcredist2012x64: 'assets/logos/visualstudio.svg',
    vcredist2012x86: 'assets/logos/visualstudio.svg',
    vcredist2010x64: 'assets/logos/visualstudio.svg',
    vcredist2010x86: 'assets/logos/visualstudio.svg',
    vcredist2008x64: 'assets/logos/visualstudio.svg',
    vcredist2008x86: 'assets/logos/visualstudio.svg',
    revo: 'assets/logos/revo.png',
    nvcleanstall: 'assets/logos/nvcleanstall.png',
    lightshot: 'assets/logos/lightshot.png',
    nvidiacontrolpanel: 'assets/logos/nvidia.svg',
    nvidiaapp: 'assets/logos/nvidia.svg',
    ddu: 'assets/logos/ddu.png',
    gpuz: 'assets/logos/gpuz.png',
    cpuz: 'assets/logos/cpuz.svg'
  };

  /* Light variants for marks that would disappear on a dark background */
  const appLogosLight = {
    '7zip': 'assets/logos/7zip-light.svg',
    autohotkey: 'assets/logos/autohotkey-light.svg',
    davinciresolve: 'assets/logos/davinciresolve-light.svg',
    ea: 'assets/logos/ea-light.svg',
    epic: 'assets/logos/epicgames-light.svg',
    github: 'assets/logos/github-light.svg',
    inkscape: 'assets/logos/inkscape-light.svg',
    intellijidea: 'assets/logos/intellijidea-light.svg',
    jetbrains: 'assets/logos/jetbrains-light.svg',
    obs: 'assets/logos/obsstudio-light.svg',
    steam: 'assets/logos/steam-light.svg',
    tailscale: 'assets/logos/tailscale-light.svg',
    ubisoft: 'assets/logos/ubisoft-light.svg',
    gh: 'assets/logos/github-light.svg',
    claudecode: 'assets/logos/claudecode-light.svg',
    chatgpt: 'assets/logos/chatgpt-light.svg',
    githubcopilot: 'assets/logos/githubcopilot-light.svg',
    cursor: 'assets/logos/cursor-light.svg',
    windsurf: 'assets/logos/windsurf-light.svg',
    ollama: 'assets/logos/ollama-light.svg',
    lmstudio: 'assets/logos/lmstudio-light.svg',
    vcredist2022x64: 'assets/logos/visualstudio-light.svg',
    vcredist2022x86: 'assets/logos/visualstudio-light.svg',
    vcredist2013x64: 'assets/logos/visualstudio-light.svg',
    vcredist2013x86: 'assets/logos/visualstudio-light.svg',
    vcredist2012x64: 'assets/logos/visualstudio-light.svg',
    vcredist2012x86: 'assets/logos/visualstudio-light.svg',
    vcredist2010x64: 'assets/logos/visualstudio-light.svg',
    vcredist2010x86: 'assets/logos/visualstudio-light.svg',
    vcredist2008x64: 'assets/logos/visualstudio-light.svg',
    vcredist2008x86: 'assets/logos/visualstudio-light.svg'
  };

  window.OT = window.OT || {};
  window.OT.data = {
    profiles,
    appCatalog,
    driverCatalog,
    cleanupItems,
    appLogos,
    appLogosLight,
    tweakGroups,
    tweakDefaults,
    tweakPresets,
    cpuDefaults: { ...cpu },
    gpuDefaults: { ...gpu },
    biosDefaults: { ...bios },
    customizeDefaults: { ...customize },
    priorities: [
      { value: 'Performance', icon: 'zap', label: 'Performance', desc: 'More headroom when you need it' },
      { value: 'Cooler temperatures', icon: 'thermometer', label: 'Cooler temps', desc: 'Comfortable, controlled thermals' },
      { value: 'Quieter operation', icon: 'wind', label: 'Quieter', desc: 'Lower fans, less distraction' },
      { value: 'Lower power use', icon: 'leaf', label: 'Efficiency', desc: 'Less energy, less heat' },
      { value: 'Balanced', icon: 'scale', label: 'Balanced', desc: 'A thoughtful middle ground' }
    ],
    useCases: [
      { value: 'Gaming', icon: 'gamepad' }, { value: '3D modelling', icon: 'cube' },
      { value: 'Video editing', icon: 'video' }, { value: 'Streaming', icon: 'headphones' },
      { value: 'Programming', icon: 'code' }, { value: 'Everyday use', icon: 'monitor' }
    ],
    appSuggestions: ['Fortnite', 'Blender', 'DaVinci Resolve', 'Premiere Pro', 'OBS Studio', 'Visual Studio Code', 'Chrome', 'Unity'],
    controls: [
      { value: 'Guided', icon: 'sparkles', title: 'Guide me', desc: 'Explain each suggestion in plain language and keep the safe defaults.' },
      { value: 'Profiles', icon: 'layers', title: 'Use profiles', desc: 'Start from a curated profile and adjust only what matters to you.' },
      { value: 'Advanced', icon: 'sliders', title: 'Full control', desc: 'Show every compatible control, with advanced labels and detail.' }
    ],
    cleanupPreferences: [
      { value: 'Ask first', title: 'Ask first', desc: 'Suggest items and wait for your review.' },
      { value: 'Recommend', title: 'Recommend', desc: 'Pre-select low-risk items for you.' },
      { value: 'Skip', title: 'Skip for now', desc: 'Leave Windows apps alone.' }
    ],
    updateModes: [
      { value: 'Notify me', title: 'Notify me', desc: 'Download and install after I say yes.' },
      { value: 'Ask before downloading', title: 'Ask first', desc: 'Tell me about updates, then wait for approval.' },
      { value: 'Manual checks', title: 'Manual only', desc: 'I will check from Settings.' }
    ],
    alerts: [
      { value: 'High temperatures', icon: 'thermometer', desc: 'Tell me when a component runs hotter than my target.' },
      { value: 'Stability issues', icon: 'shield', desc: 'Warn me after repeated app crashes or failed boots.' },
      { value: 'Fan noise', icon: 'wind', desc: 'Let me know when fan speeds spike unexpectedly.' }
    ]
  };

  window.OT.initialState = {
    page: 'apps',
    activeProfile: 'everyday',
    version: '1.4.2',
    updateAvailable: true,
    updateDismissed: false,
    updatesTab: 'software',
    setup: { progress: 3, complete: false },
    personalization: {
      priority: 'Balanced', useCase: 'Programming', apps: ['Blender', 'Visual Studio Code'],
      control: 'Guided', cleanup: 'Recommend', alerts: ['High temperatures', 'Stability issues'],
      updates: 'Notify me', diagnostics: false
    },
    cpu: { ...cpu },
    cpuApplied: { ...cpu },
    gpu: { ...gpu },
    gpuApplied: { ...gpu },
    bios: { ...bios },
    biosApplied: { ...bios },
    customize: { ...customize },
    customizeApplied: { ...customize },
    tweaks: { ...tweakDefaults },
    tweaksApplied: { ...tweakDefaults },
    tweaksOpen: ['essential', 'performance', 'privacy', 'updates', 'network', 'security', 'advanced', 'legacy'],
    tweakNotes: [],
    settings: {
      updateMode: 'Notify me', autoCheck: true, diagnostics: false, crashReports: false,
      betaChannel: false, reducedMotion: false, compactMode: false,
      theme: 'Dark', advanced: false
    },
    cleanup: {
      selected: cleanupItems.filter((item) => item.recommended).map((item) => item.id),
      restorePoint: true,
      filter: 'Recommended'
    },
    apps: {
      query: '',
      filter: 'All',
      selected: [],
      collapsed: [],
      lastChecked: 'Today, 09:40'
    },
    drivers: {
      filter: 'All',
      selected: [],
      lastChecked: 'Today, 09:40'
    },
    monitorTab: 'cpu',
    profileFilter: 'All',
    wizard: null,
    review: null,
    notificationsOpen: false,
    searchOpen: false,
    history: [
      {
        id: 'seed-everyday', icon: 'layers', tone: 'lime', title: 'Everyday Balance applied',
        detail: '8 settings changed · Restore point created', time: 'Today, 09:42',
        status: 'Applied', undoable: true, kind: 'profile',
        snapshot: {
          type: 'profile', activeProfile: 'quiet',
          cpu: { boost: true, coreParking: true, cstates: true, ppt: 95, tempLimit: 89 },
          cpuApplied: { boost: true, coreParking: true, cstates: true, ppt: 95, tempLimit: 89 },
          gpu: { powerLimit: 85, coreOffset: 0, memOffset: 0, voltage: 1000, fanMode: 'Quiet', tempTarget: 80, stabilityAlerts: true },
          gpuApplied: { powerLimit: 85, coreOffset: 0, memOffset: 0, voltage: 1000, fanMode: 'Quiet', tempTarget: 80, stabilityAlerts: true }
        }
      },
      {
        id: 'seed-cleanup', icon: 'sparkles', tone: 'peach', title: 'Windows cleanup',
        detail: '6 items disabled · 428 MB reclaimed', time: 'Yesterday, 21:16',
        status: 'Applied', undoable: true, kind: 'cleanup',
        snapshot: {
          type: 'cleanup',
          selected: ['teams', 'xbox', 'spotify', 'delivery', 'tips', 'telemetry']
        }
      },
      {
        id: 'seed-driver', icon: 'gpu', tone: 'sky', title: 'GPU driver verified',
        detail: 'NVIDIA 572.83 · no stability issues found', time: 'Tue, 18:05',
        status: 'Checked', undoable: false, kind: 'system'
      }
    ]
  };

  window.OT.resetState = function () {
    return JSON.parse(JSON.stringify(window.OT.initialState));
  };
  window.OT.state = window.OT.resetState();

  window.OT.driverAvailable = function (driver) {
    return Boolean(driver && driver.available && driver.available !== driver.installed);
  };
  window.OT.driverSizeLabel = function (total) {
    if (!total) return '—';
    return total >= 1024 ? `${(total / 1024).toFixed(2)} GB` : `${total} MB`;
  };

  window.OT.biosSettings = [
    { key: 'rebar', name: 'Resizable BAR', desc: 'Lets the CPU access the full GPU frame buffer at once.', options: ['Enabled', 'Disabled'], support: 'Supported', group: 'Graphics', restart: true, recommended: 'Enabled' },
    { key: 'above4g', name: 'Above 4G Decoding', desc: 'Required by some GPUs and add-in cards for large memory mappings.', options: ['Enabled', 'Disabled'], support: 'Supported', group: 'Graphics', restart: true, recommended: 'Enabled' },
    { key: 'pbo', name: 'Precision Boost Overdrive', desc: 'Allows the CPU to use higher boost limits when cooling allows.', options: ['Auto', 'Enabled', 'Disabled'], support: 'Supported', group: 'CPU', restart: true, recommended: 'Auto', note: 'Experimental on some firmware versions', advanced: true },
    { key: 'memoryContext', name: 'Memory Context Restore', desc: 'Can shorten memory training time on supported boards. May affect stability.', options: ['Auto', 'Enabled', 'Disabled'], support: 'Supported', group: 'Memory', restart: true, recommended: 'Auto', advanced: true },
    { key: 'secureBoot', name: 'Secure Boot', desc: 'Helps protect the boot process. Managed by Windows security policy.', options: ['Enabled'], support: 'Read only', group: 'Security', restart: false, locked: true }
  ];

  window.OT.releaseNotes = {
    version: '1.5.0',
    date: 'December 5, 2026',
    size: '18.4 MB',
    title: 'A calmer way to tune',
    highlights: [
      'A new fan-curve editor with a live, draggable preview.',
      'Import and share profiles with hardware compatibility checks.',
      'Quieter first launch with a shorter, optional setup.',
      '25 compatibility fixes across AM5 and LGA1700 boards.'
    ]
  };
})();
