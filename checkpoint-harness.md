# Local harness levers checkpoint

Branch: `feat/local-harness-levers`

## Inspected

- Source: `/Users/athulramesh/projects/refer/devin-pstack/scripts/{local_sessions,probe_devin_local,validate_plugin}.py` and `tests/test_local_sessions.py`
- Target: agents at `agents/*/AGENT.md`; platforms local; no root `scripts/` before this branch

## Design (settled)

- Root `scripts/` canonical; `skills/recall/scripts/` symlinks
- Local-only `validate_plugin.py` without cloud lane or execution-router checks
- `local-session-db` evidence kind and recall search/get path

## Verification (measured)

```
python3 scripts/validate_plugin.py          # PASS
python3 -m unittest discover -s tests -v   # 10 OK
node --test tests/*.test.mjs                 # 61 pass
python3 scripts/probe_devin_local.py --json  # schema_version 1
python3 scripts/local_sessions.py schema    # schema-probed (this machine)
```