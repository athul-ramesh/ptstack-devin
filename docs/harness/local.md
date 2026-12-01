# Devin Desktop local setup and troubleshooting

This page covers the local side of pstack-devin: Devin Desktop, the CLI, local subagents, writer isolation, and recall. Local sessions have no cloud dependency.

## Probe the machine

```bash
python3 scripts/probe_devin_local.py --json
python3 scripts/local_sessions.py schema
```

The probe reports the CLI, Desktop app, session database schema, Docker, sandbox availability, and installed plugin cache entries that match `pstack`. The sessions adapter probes the SQLite schema read-only and never writes to the database.

## Install for authoring

```bash
devin plugins install --local -y .
```

The install is linked to the folder. Edits apply to the next session.

## What works at install time

Everything inside the active Desktop session: fan-out with `run_subagent`, edits, verification, interactive PR work through `gh`, review triage, and local recall. This is most of pstack's daily value and needs nothing beyond the plugin install.

## Local subagents and permissions

Relevant profiles include `subagent_explore`, `subagent_general`, `pstack:poteto-agent`, and `pstack:comment-sicko`. Profile names depend on the install layout. Foreground is the safe default for writers. Background workers cannot prompt for new permission. If a background worker is denied, resume it once in the foreground.

## Writer isolation ladder

Concurrent writers never share one checkout. The root provisions isolation before dispatch:

1. **Git worktree** (default). Zero extra dependencies.
2. **Seatbelt `--sandbox`** on macOS when stronger process isolation is required.
3. **Docker** when Linux or dependency isolation is required. Probe with `scripts/probe_devin_local.py`. On macOS, bind-mount workspace paths, not `/tmp`, because Docker Desktop does not share `/tmp` reliably.

Never share mutable state between writers.

## Local recall

`scripts/local_sessions.py` reads Desktop's session database read-only:

```bash
python3 scripts/local_sessions.py search \
  --query "execution router" \
  --days 7 \
  --workspace "$PWD"
```

By default it matches sessions whose working directory is the requested workspace or inside it. Parent-folder sessions need `--include-parent-workspaces`. Cross-project recall needs `--all-workspaces`. If the schema probe returns anything other than `schema-probed`, do not mine the database.

## Common failures

| Symptom | Meaning | Next step |
| --- | --- | --- |
| `devin` not found in shell | Desktop may still be installed; the binary is not on `PATH` | Install the standalone CLI or use the app-bundled binary |
| Recall schema unknown | Desktop internal schema changed | Do not mine SQLite; report the drift |
| Docker mount appears empty | macOS Docker Desktop does not share `/tmp` | Bind-mount workspace paths instead |
| Duplicate skills in the menu | Both a managed plugin and a symlink install are active | Keep one install layout |

## Validate the repository

```bash
python3 -m compileall -q scripts tests
python3 -m unittest discover -s tests -v
python3 scripts/validate_plugin.py
node --test tests/*.test.mjs
```

CI runs the same checks on every push and pull request.

## Live Devin CLI verification

Observed on Devin CLI `3000.15.14` against this checkout after `devin plugins install --local -y .`:

| Check | Result | Evidence |
| --- | --- | --- |
| `python3 scripts/validate_plugin.py` | PASS | `validate_plugin: PASS` inside a Devin session |
| `python3 scripts/probe_devin_local.py --json` | PASS | `schema_version` 1, CLI auth `authenticated`, sessions DB `schema-probed` |
| `python3 scripts/local_sessions.py schema` | PASS | `schema-probed` on `~/.local/share/devin/cli/sessions.db` |
| `/pstack:recall` skill text | PASS | names `local-session-db` and `local_sessions.py` |

`accept-edits` alone rejected `exec` for these scripts in a non-interactive headless run. The live pass used a permission mode that could approve `exec`. Docker stayed `unavailable` on this host; the isolation ladder still documents the Docker step when Docker is present.