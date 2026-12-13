#!/usr/bin/env python3
"""OneForAll Tune developer tooling.

The shipped app is PowerShell + HTML/CSS/JS with no build step. This Python
helper is optional tooling, in the spirit of WinUtil's small helper scripts:

  python3 tools/ot.py preview          # static preview server (demo mode)
  python3 tools/ot.py check            # verify links, scripts, and catalogs
  python3 tools/ot.py check --strict   # fail on warnings too
  python3 tools/ot.py smoke            # HTTP smoke test of the static app

It uses only the Python standard library.
"""

from __future__ import annotations

import argparse
import functools
import http.server
import os
import re
import shutil
import socketserver
import subprocess
import sys
import threading
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DOCS = ROOT / "docs"
SERVER = ROOT / "server"

GREEN = "\033[32m"
YELLOW = "\033[33m"
RED = "\033[31m"
DIM = "\033[2m"
RESET = "\033[0m"


def ok(message: str) -> None:
    print(f"{GREEN}  ok{RESET}  {message}")


def warn(message: str) -> None:
    print(f"{YELLOW}warn{RESET}  {message}")


def fail(message: str) -> None:
    print(f"{RED}fail{RESET}  {message}")


def read(path: Path) -> str:
    return path.read_text(encoding="utf-8", errors="replace")


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, fmt: str, *args) -> None:  # noqa: A003
        if getattr(self.server, "verbose", False):
            super().log_message(fmt, *args)


def serve(directory: Path, port: int, open_browser: bool, verbose: bool) -> None:
    handler = functools.partial(QuietHandler, directory=str(directory))
    with socketserver.ThreadingTCPServer(("127.0.0.1", port), handler) as httpd:
        httpd.daemon_threads = True
        httpd.verbose = verbose  # type: ignore[attr-defined]
        url = f"http://127.0.0.1:{port}/"
        print(f"OneForAll Tune preview: {url}")
        print(f"{DIM}Serving {directory} · demo mode (no PowerShell backend){RESET}")
        print("Press Ctrl+C to stop.")
        if open_browser:
            import webbrowser

            threading.Timer(0.4, lambda: webbrowser.open(url)).start()
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nStopped.")


def discover_ids(js: str, start_marker: str, end_marker: str, items_only: bool = False) -> set[str]:
    """Collect `id: 'name'` values between two markers in data.js."""
    start = js.find(start_marker)
    if start == -1:
        return set()
    end = js.find(end_marker, start)
    section = js[start:] if end == -1 else js[start:end]
    if items_only:
        section = "\n".join(re.findall(r"items:\s*\[(.*?)\n\s*\]", section, flags=re.S))
    return set(re.findall(r"\bid:\s*'([A-Za-z0-9_.-]+)'", section))


def check_links() -> list[str]:
    problems: list[str] = []
    index = ROOT / "index.html"
    if not index.exists():
        return ["index.html is missing"]
    html = read(index)
    for ref in re.findall(r'(?:src|href)="([^"]+)"', html):
        if ref.startswith(("http:", "https:", "#", "data:", "mailto:")):
            continue
        clean = ref.split("?")[0].lstrip("/")
        if clean and not (ROOT / clean).exists():
            problems.append(f"index.html references missing file: {ref}")
    for script in re.findall(r'<script src="([^"]+)"', html):
        clean = script.split("?")[0]
        if (ROOT / clean).exists() and (ROOT / clean).stat().st_size == 0:
            problems.append(f"script is empty: {clean}")
    return problems


def check_scripts() -> list[str]:
    problems: list[str] = []
    required = [
        SERVER / "Start.ps1",
        SERVER / "OneForAllTune.ps1",
        SERVER / "lib" / "Common.ps1",
        SERVER / "lib" / "Catalog.ps1",
        SERVER / "lib" / "Engine.ps1",
        SERVER / "lib" / "Apps.ps1",
    ]
    for path in required:
        if not path.exists():
            problems.append(f"missing server file: {path.relative_to(ROOT)}")
    if not (ROOT / "install.ps1").exists():
        problems.append("missing install.ps1")
    if not (ROOT / "Start-OneForAllTune.cmd").exists():
        problems.append("missing Start-OneForAllTune.cmd")

    # Balanced braces are a cheap smoke test for the inline catalog. A real
    # parse runs when pwsh is available (see check_powershell).
    for path in ROOT.rglob("*.ps1"):
        text = re.sub(r"@'.*?'@", "", read(path), flags=re.S)
        text = re.sub(r'@".*?"@', "", text, flags=re.S)
        text = re.sub(r"(?m)#.*$", "", text)
        if text.count("{") != text.count("}"):
            problems.append(f"unbalanced braces in {path.relative_to(ROOT)}")
    return problems


def check_powershell() -> list[str]:
    pwsh = shutil.which("pwsh") or shutil.which("powershell")
    if not pwsh:
        warn("PowerShell is not installed here; skipped the parser check")
        return []
    script = (
        "$failed = 0; "
        "Get-ChildItem -Path $args[0] -Recurse -Filter *.ps1 | ForEach-Object { "
        "$errors = $null; "
        "[void][System.Management.Automation.Language.Parser]::ParseFile($_.FullName, [ref]$null, [ref]$errors); "
        "if ($errors.Count -gt 0) { $failed++; Write-Output ('PARSE ' + $_.FullName); $errors | ForEach-Object { Write-Output ('  ' + $_.Message) } } }; "
        "exit $failed"
    )
    result = subprocess.run(
        [pwsh, "-NoProfile", "-Command", script, str(ROOT)],
        capture_output=True,
        text=True,
    )
    if result.returncode != 0:
        return [line for line in result.stdout.splitlines() if line.strip()]
    ok("PowerShell parser accepted every .ps1 file")
    return []


def check_catalogs() -> list[str]:
    problems: list[str] = []
    data = ROOT / "js" / "data.js"
    catalog = SERVER / "lib" / "Catalog.ps1"
    if not data.exists() or not catalog.exists():
        return ["data.js or Catalog.ps1 is missing"]

    js = read(data)
    ps = read(catalog)
    tweak_ids = discover_ids(js, "const tweakGroups", "const tweakPresets", items_only=True)
    app_ids = discover_ids(js, "const appCatalog", "const cleanupItems")

    if not tweak_ids:
        problems.append("could not read tweak ids from js/data.js")
    if not app_ids:
        problems.append("could not read app ids from js/data.js")

    block = ps.split("$script:TweakOps", 1)[-1].split("# Cleanup catalog", 1)[0]
    implemented = set(re.findall(r"^\s{4}([A-Za-z0-9_]+)\s*=", block, flags=re.M))
    missing = sorted(tweak_ids - implemented)
    extra = sorted(implemented - tweak_ids)
    if missing:
        problems.append("tweaks have no server implementation: " + ", ".join(missing))
    if extra:
        warn("server implements tweaks not in the UI: " + ", ".join(extra))

    winget_block = ps.split("$script:WingetIds", 1)[-1]
    mapped = set(re.findall(r"^\s{4}'?([A-Za-z0-9_.-]+)'?\s*=", winget_block, flags=re.M))
    unmapped = sorted(app_ids - mapped)
    if unmapped:
        warn("apps without a winget mapping (manual install): " + ", ".join(unmapped))

    ok(f"catalog: {len(tweak_ids)} tweaks, {len(app_ids)} apps, {len(mapped)} winget ids")
    return problems


def check_docs() -> list[str]:
    problems: list[str] = []
    index = DOCS / "index.html"
    if not index.exists():
        return ["docs/index.html is missing"]
    html = read(index)
    for ref in re.findall(r'(?:src|href)="([^"]+)"', html):
        if ref.startswith(("http:", "https:", "#", "data:", "mailto:")):
            continue
        clean = ref.split("?")[0].lstrip("/")
        if clean and not (DOCS / clean).exists():
            problems.append(f"docs/index.html references missing file: {ref}")
    screenshots = DOCS / "assets" / "screenshots"
    shots = list(screenshots.glob("*.png")) + list(screenshots.glob("*.jpg")) + list(screenshots.glob("*.jpeg")) if screenshots.exists() else []
    if not shots:
        problems.append("docs screenshots are missing")

    readme = ROOT / "README.md"
    if readme.exists():
        for ref in re.findall(r'!\[[^\]]*\]\(([^)]+)\)', read(readme)):
            if ref.startswith(("http:", "https:")):
                continue
            if not (ROOT / ref).exists():
                problems.append(f"README references missing image: {ref}")
    return problems


def run_check(strict: bool = False) -> int:
    print("Checking OneForAll Tune…")
    problems: list[str] = []
    problems += check_links()
    problems += check_scripts()
    problems += check_powershell()
    problems += check_catalogs()
    problems += check_docs()
    for problem in problems:
        fail(problem)
    if problems:
        print(f"\n{RED}{len(problems)} problem(s) found.{RESET}")
        return 1 if strict or any(not p.startswith("docs") for p in problems) else 0
    ok("all checks passed")
    return 0


def run_smoke(port: int = 4180) -> int:
    handler = functools.partial(QuietHandler, directory=str(ROOT))
    with socketserver.ThreadingTCPServer(("127.0.0.1", port), handler) as httpd:
        httpd.daemon_threads = True
        thread = threading.Thread(target=httpd.serve_forever, daemon=True)
        thread.start()
        failures = 0
        for path in ("/", "/index.html", "/js/core.js", "/js/app.js", "/css/base.css", "/assets/logos/googlechrome.svg"):
            url = f"http://127.0.0.1:{port}{path}"
            try:
                with urllib.request.urlopen(url, timeout=5) as response:
                    body = response.read()
                    if response.status != 200 or not body:
                        raise RuntimeError(f"HTTP {response.status}")
                ok(f"GET {path}")
            except Exception as exc:  # noqa: BLE001
                fail(f"GET {path}: {exc}")
                failures += 1
        httpd.shutdown()
    return 1 if failures else 0


def main() -> int:
    parser = argparse.ArgumentParser(description="OneForAll Tune developer tools")
    sub = parser.add_subparsers(dest="command", required=True)

    preview = sub.add_parser("preview", help="serve the static app in demo mode")
    preview.add_argument("--port", type=int, default=4173)
    preview.add_argument("--open", action="store_true")
    preview.add_argument("--verbose", action="store_true")

    check = sub.add_parser("check", help="validate links, scripts, and catalogs")
    check.add_argument("--strict", action="store_true")

    smoke = sub.add_parser("smoke", help="HTTP smoke test the static app")
    smoke.add_argument("--port", type=int, default=4180)

    args = parser.parse_args()
    if args.command == "preview":
        serve(ROOT, args.port, args.open, args.verbose)
        return 0
    if args.command == "check":
        return run_check(args.strict)
    if args.command == "smoke":
        return run_smoke(args.port)
    return 2


if __name__ == "__main__":
    sys.exit(main())
