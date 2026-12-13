<p align="center">
  <a href="https://forkaiju.github.io/oneforall-tune/">
    <img src="docs/assets/banner.svg" alt="OneForAll Tune — Windows, tuned with receipts" width="100%">
  </a>
</p>

<h1 align="center">OneForAll Tune</h1>

<p align="center">
  <b>A Windows tuning dashboard with a real localhost PowerShell engine.</b><br>
  Reviewable tweaks, winget installs, cleanup, restore points, and an undo path for every supported change.
</p>

<p align="center">
  <a href="https://github.com/ForKaiju/oneforall-tune/releases/latest"><img src="https://img.shields.io/github/v/release/ForKaiju/oneforall-tune?style=for-the-badge&color=2f8a80&label=release" alt="Latest release"></a>
  <img src="https://img.shields.io/badge/platform-Windows%2010%20%7C%2011-2f8a80?style=for-the-badge" alt="Windows 10 and 11">
  <img src="https://img.shields.io/badge/PowerShell-5.1%2B-2f8a80?style=for-the-badge" alt="PowerShell 5.1+">
  <a href="LICENSE"><img src="https://img.shields.io/github/license/ForKaiju/oneforall-tune?style=for-the-badge&color=2f8a80" alt="MIT license"></a>
  <a href="https://github.com/ForKaiju/oneforall-tune/stargazers"><img src="https://img.shields.io/github/stars/ForKaiju/oneforall-tune?style=for-the-badge&color=2f8a80" alt="GitHub stars"></a>
</p>

<p align="center">
  <a href="#install"><b>Install</b></a> ·
  <a href="https://forkaiju.github.io/oneforall-tune/"><b>Website</b></a> ·
  <a href="#screenshots"><b>Screenshots</b></a> ·
  <a href="#what-is-real"><b>What is real</b></a> ·
  <a href="#security"><b>Security</b></a> ·
  <a href="#faq"><b>FAQ</b></a>
</p>

---

## Install

> **The launcher asks for administrator rights.** Protected tweaks, services, optional features, and restore points need elevation. If you decline, the app still opens in limited mode and reports what was skipped.

Open **Windows PowerShell** on Windows 10 or 11:

```powershell
irm https://raw.githubusercontent.com/ForKaiju/oneforall-tune/main/install.ps1 | iex
```

The installer downloads this repository to `%LOCALAPPDATA%\OneForAllTune\app`, creates a Desktop shortcut, and starts the dashboard on `127.0.0.1`.

<details>
<summary><b>Or clone and launch</b></summary>

```powershell
git clone https://github.com/ForKaiju/oneforall-tune.git
cd oneforall-tune
.\Start-OneForAllTune.cmd
```

`Start-OneForAllTune.cmd` runs `server\Start.ps1`, picks a free port from `8730–8749`, requests UAC elevation, starts the loopback server, and opens your browser.

</details>

<details>
<summary><b>Uninstall</b></summary>

```powershell
.\install.ps1 -Uninstall
```

This removes the installed app and shortcut. Windows changes you already applied stay in place until you undo them first. Recovery batches remain in `%LOCALAPPDATA%\OneForAllTune\backups`.

</details>

> **SmartScreen / execution policy:** this is an unsigned community script. Read `install.ps1` and `server\Start.ps1` first. They download this repository and start the files you can inspect — no arbitrary remote commands.

---

## Screenshots

Real captures from the running app. The public site hosts this README's landing page and the same screenshots; only the Windows launcher enables live mode.

<p align="center">
  <img src="docs/assets/screenshots/apps.jpg" alt="Apps page with winget categories, install controls, and installed state" width="100%">
</p>

| | |
| --- | --- |
| <img src="docs/assets/screenshots/tweaks.jpg" alt="Tweaks page grouped by category"> | <img src="docs/assets/screenshots/performance.jpg" alt="CPU tuning with power-plan controls"> |
| **Tweaks** — grouped, explained, staged until you review them. | **CPU** — power-plan controls Windows can actually apply. |
| <img src="docs/assets/screenshots/cleanup.jpg" alt="Windows cleanup with a restore point switch"> | <img src="docs/assets/screenshots/activity.jpg" alt="Activity page with change batches and undo"> |
| **Cleanup** — a recommended set, a restore point, reversible items. | **Activity** — before values, batches, and one-click undo. |
| <img src="docs/assets/screenshots/profiles.jpg" alt="Profiles page with Everyday Balance and gaming profiles"> | <img src="docs/assets/screenshots/settings.jpg" alt="Settings page with appearance and privacy controls"> |
| **Profiles** — starting points, never applied without review. | **Settings** — local data, appearance, diagnostics, updates. |

---

## Why OneForAll Tune

Most tuning tools ask you to trust a toggle. This one tries to show the trade-off first.

- **Review sheets** list every setting, service, feature, and package in a change.
- **Risk labels** call out restarts, battery impact, and features that may need manual repair.
- **Honest boundaries** keep GPU and BIOS work out of the automation path.
- **Local recovery** stores a JSON batch of previous values before applying supported operations.
- **A real backend** means the buttons keep working after the demo tab is closed.
- **No cloud account, no telemetry, no Electron, no Node build step.**

---

## What is real

| Area | What happens | Recovery |
| --- | --- | --- |
| **Tweaks** | Registry values, services, optional features, and selected commands from a fixed catalog. | Previous values stored per batch; **Undo** in Activity. |
| **Apps** | `winget install`, `winget upgrade`, and `winget uninstall` for mapped package IDs, run as a background job. | Reinstall or remove manually; package downloads are not rolled back. |
| **Cleanup** | Privacy values, startup shortcuts, optional features, and selected Store packages. | Batch undo for reversible items; removed Store packages need a reinstall. |
| **CPU** | Power-plan controls through `powercfg`: boost mode, core parking, idle states. | Recorded AC/DC values restore through undo. |
| **Restore points** | Windows `Checkpoint-Computer`, on request or before cleanup. | Windows System Protection. |
| **GPU** | Clocks, power limits, fan curves, and undervolts are **guidance only**. | Use NVIDIA App, AMD Software, or Afterburner. |
| **BIOS** | Firmware stays a firmware job. The app links the safe path and recovery steps. | Clear CMOS or load optimized defaults. |

> OneForAll Tune does not write firmware, overclock a GPU, or pass free-form browser input to PowerShell. Every operation is a named key in [`server/lib/Catalog.ps1`](server/lib/Catalog.ps1).

---

## How it works

```text
Browser (HTML/CSS/JS)
        │  fetch + X-OT-Token
        ▼
PowerShell HttpListener on 127.0.0.1:8730–8749
        │
        ├── server/lib/Catalog.ps1   fixed tweak, cleanup, appearance, CPU, winget catalogs
        ├── server/lib/Engine.ps1    apply, capture, undo, scan, restore points
        ├── server/lib/Apps.ps1      background winget jobs + progress files
        └── server/lib/Common.ps1    paths, JSON, logging, security helpers
```

- `GET /api/health` returns capabilities, elevation state, a system summary, and the per-run session token.
- Every other API request must send `X-OT-Token`. The listener binds loopback only and validates `Host` and `Origin`.
- Static files are served from the repository root; `server/`, dotfiles, and path traversal are refused.
- `POST /api/shutdown` stops the server. **Stop server** in the app calls it.
- Recovery batches and logs live under `%LOCALAPPDATA%\OneForAllTune`.

### API

| Method | Route | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Capabilities, token, elevation, system summary |
| `POST` | `/api/tuning/apply` | Apply `tweaks`, `customize`, `cpu`, `gpu`, or `bios` values |
| `POST` | `/api/cleanup/apply` | Apply cleanup IDs, optional restore point |
| `POST` | `/api/restorepoint` | Create a Windows restore point |
| `POST` | `/api/scan` | Local system scan and suggestions |
| `POST` | `/api/undo` | Restore a saved batch by `batchId` |
| `GET` | `/api/apps/installed` | Map winget packages to catalog IDs |
| `POST` | `/api/apps/apply` | Start an install / upgrade / remove job |
| `GET` | `/api/jobs/<id>` | Poll winget job progress and results |
| `POST` | `/api/shutdown` | Stop the local server |

`-PreviewOnly` starts the server with all apply routes disabled — useful for screenshots and UI work.

---

## Security

- Loopback binding only: no LAN access, no remote mode.
- Per-run bearer token, printed in the server console and handed to the page by `/api/health`.
- `Host` must be `127.0.0.1:<port>` or `localhost:<port>`; state-changing requests with a foreign `Origin` are rejected.
- Static serving blocks `server/`, dotfiles, and traversal outside the app root.
- No telemetry, no update ping, no cloud account.
- winget runs as the same user; elevation is requested explicitly by the launcher, and the browser is opened through `explorer.exe` so it does not inherit the elevated process.

This is a local power tool, not a sandbox. Review the source before running it with administrator rights. To report a bypass privately, follow [SECURITY.md](SECURITY.md).

---

## Requirements

- **Windows 10 21H2+ or Windows 11**
- **Windows PowerShell 5.1** (included with Windows)
- **winget / App Installer** for the app catalog — [install from the Microsoft Store](https://apps.microsoft.com/detail/9nblggh4nns1) if `winget --version` fails
- Administrator rights for protected tweaks, cleanup, and restore points
- Optional: **Python 3.9+** for the developer preview server and checks

Python is not required at runtime. The shipped backend is PowerShell only.

---

## Development

```bash
python3 tools/ot.py preview          # static demo at 127.0.0.1:4173
python3 tools/ot.py preview --open   # open it in a browser
python3 tools/ot.py check            # links, scripts, PowerShell parse, catalog coverage
python3 tools/ot.py smoke            # HTTP smoke test of the static app
```

`check` uses the PowerShell parser when `pwsh` or `powershell` is available. It compares tweak and app IDs in `js/data.js` with the server catalog, and warns about apps that have no winget mapping.

### Project layout

```text
index.html                     app shell
css/                           design system and page styles
js/
  config.js                    repository links and install command
  data.js                      demo state, tweak/app catalogs, profiles
  core.js                      shell, navigation, search, modals, toasts
  backend.js                   localhost bridge and preview fallback
  app.js                       tweak, CPU, cleanup, recovery, device actions
  apps.js                      winget review/apply flow
  pages*.js                    page markup
server/
  Start.ps1                    elevation, port selection, launcher
  OneForAllTune.ps1            HttpListener and routes
  lib/Common.ps1               shared helpers
  lib/Catalog.ps1              every allowed operation and winget ID
  lib/Engine.ps1               apply / undo / scan / restore engine
  lib/Apps.ps1                 background winget jobs
install.ps1                    one-line installer / uninstaller
Start-OneForAllTune.cmd        Windows entry point
tools/ot.py                    Python preview, checks, smoke tests
docs/                          GitHub Pages landing page and screenshots
```

### Adding a tweak

1. Add `{ id, name, desc, default }` to the right group in `js/data.js`.
2. Add `-On` and `-Off` operations to `TweakOps` in `server/lib/Catalog.ps1`.
3. Run `python3 tools/ot.py check`.
4. Apply it through the launcher, undo it from Activity, and confirm the original value returns.

Do not add free-form scripts driven by user input. Keep each operation named, small, and reversible where Windows allows.

---

## FAQ

<details>
<summary><b>Does this actually change Windows?</b></summary>

Yes, when the page is opened through the Windows launcher. The PowerShell engine applies registry values, services, optional features, DNS settings, power-plan values, and winget packages. If the backend is not running, the page stays in preview mode and nothing is applied.
</details>

<details>
<summary><b>Why does it need administrator rights?</b></summary>

HKLM keys, services, optional features, and restore points need elevation. The launcher uses a normal UAC prompt. Decline and the app still loads in limited mode, reporting protected operations as skipped.
</details>

<details>
<summary><b>Can I undo everything?</b></summary>

No — and the UI says so. Supported registry, service, DNS, startup-file, feature, and power changes restore from a saved batch. Removed Store packages and uninstalled apps are not downloaded again automatically. A Windows restore point is the broader safety net.
</details>

<details>
<summary><b>Is any data sent to a server?</b></summary>

No. There is no account, no analytics, and no update ping. The server binds loopback only. Activity history and recovery batches live under `%LOCALAPPDATA%\OneForAllTune`.
</details>

<details>
<summary><b>Why are GPU and BIOS controls not automated?</b></summary>

Those values belong to vendor drivers or firmware. Writing them from a generic script is how machines end up unstable or unable to boot. OneForAll Tune keeps them as documented guidance and marks them clearly.
</details>

<details>
<summary><b>Which Windows versions are supported?</b></summary>

Windows 10 21H2 or newer and Windows 11. Some controls depend on build, hardware, and whether App Installer is present; unsupported items are skipped with a message.
</details>

<details>
<summary><b>What does the public website do?</b></summary>

It is a static landing page with screenshots. GitHub Pages has no backend, so it cannot apply changes. The app runs only when you start the Windows launcher on your own PC.
</details>

---

## Contributing

Hardware reports, recovery notes, and copy fixes are welcome. A useful contribution explains the trade-off, not just the setting. Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request.

- Open an issue with your Windows build, CPU/GPU, and the exact step that failed.
- Keep catalog changes paired with an undo path or an explicit **not reversible** label.
- Never add GPU voltage, fan-curve writes, or firmware automation without a recovery plan.
- Run `python3 tools/ot.py check` before opening a pull request.

If this saves you time, a ⭐ helps other people find it.

---

## License

[MIT](LICENSE). OneForAll Tune is an independent community project. Windows is a trademark of Microsoft.
