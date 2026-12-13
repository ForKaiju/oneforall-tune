# Contributing to OneForAll Tune

Thanks for helping. This project is a local Windows power tool, so changes are judged by whether they are **reviewable and recoverable**, not just whether they work once.

## Before you open an issue

Run the checks:

```bash
python3 tools/ot.py check
python3 tools/ot.py smoke
```

Include:

- Windows edition, build number (`winver`), and architecture
- CPU and GPU model
- Whether the server was elevated
- The exact page and button you used
- Relevant lines from `%LOCALAPPDATA%\OneForAllTune\logs`
- For winget failures: the package ID and the full output shown in the job modal

## Pull requests

- Keep each operation named in `server/lib/Catalog.ps1`. Do not add free-form commands driven by browser input.
- Pair every catalog change with an undo path, or label it **not reversible** in the UI and the batch.
- Test the operation, undo it from Activity, and confirm the original value returns.
- Run `python3 tools/ot.py check` before pushing.
- Match the existing PowerShell 5.1 style: no PowerShell 7-only syntax, no external modules.
- Update `README.md` or the page copy when behaviour changes.

## What will not be merged

- GPU voltage, fan-curve writes, or firmware automation without a tested recovery plan
- Silent changes that bypass the review sheet
- Telemetry, analytics, remote endpoints, or accounts
- A second package manager or runtime requirement for the shipped app

## Development setup

The app is static HTML/CSS/JS plus PowerShell. No Node build is required.

```bash
python3 tools/ot.py preview --open   # static UI at 127.0.0.1:4173
python3 tools/ot.py check            # catalog and syntax checks
```

On Windows, test the real engine with:

```powershell
.\Start-OneForAllTune.cmd
```

Create a restore point before testing destructive cleanup or Store package removal.

## License

By contributing, you agree that your changes are licensed under the repository's MIT license.
