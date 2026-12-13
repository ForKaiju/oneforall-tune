# Security policy

OneForAll Tune runs with the rights you grant it. The launcher asks for administrator access because HKLM keys, services, optional features, and restore points require it.

## Reporting a vulnerability

Please **do not open a public issue** for a vulnerability that could let another process or website trigger changes.

Use GitHub's private vulnerability reporting:

<https://github.com/ForKaiju/oneforall-tune/security/advisories/new>

Include:

- The affected version
- A description of the attack path
- Whether elevation is required
- A minimal reproduction if possible

You should receive a response within a few days. If the report is valid, a fix and advisory will be published together.

## Security model

- The HTTP listener binds `127.0.0.1` only.
- Every API request except `/api/health` requires the per-run `X-OT-Token`.
- `Host` must be `127.0.0.1:<port>` or `localhost:<port>`.
- State-changing requests with a foreign `Origin` are rejected.
- Static serving refuses `server/`, dotfiles, and paths outside the app root.
- Operations are fixed keys in `server/lib/Catalog.ps1`; the browser cannot send a command string.
- There is no telemetry, cloud account, or remote update channel.

## Scope

This is a local power tool, not a sandbox. A user who runs it as administrator can change their own machine. Reports about that are not vulnerabilities unless they bypass the token, origin, host, or path checks, or allow a non-local process to invoke operations.

## Safe testing

- Use a virtual machine or a spare Windows install for destructive tests.
- Create a restore point before testing cleanup.
- Keep recovery batches so you can verify undo behaviour.
