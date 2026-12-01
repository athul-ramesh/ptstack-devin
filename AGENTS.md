# pstack-devin

Local Devin CLI plugin. `.devin-plugin/plugin.json` declares `platforms: ["local"]`, so the plugin loads only in Devin CLI and Devin Desktop. Not a generic skill pack.

## Default routing

For any non-trivial engineering task (a feature, bug fix, refactor, debugging, performance work, or any multi-step code change), load the poteto-mode skill with the skill tool and follow it. It is the default entry point. Pure questions and trivial one-line edits do not need it. If you were dispatched as a subagent to execute a specific task, ignore this block; poteto-mode governs the orchestrating session and already shaped your dispatch.

User and repository instructions take precedence over this default.

## Plugin conventions

- Skill format: Devin SKILL.md under skills/<name>/SKILL.md.
- Plugin manifest: .devin-plugin/plugin.json.
- Subagents: agents/<name>/AGENT.md. Custom plugin subagents are local-only per Devin docs, consistent with `platforms: ["local"]`.
- Hooks: hooks.json (Devin SessionStart). Plugin hooks are best effort and fail open, so they assist routing rather than carry critical obligations alone.
- Model ids: swe, opus, sonnet, codex (and whatever `devin` reports). Never leave claude-* or Cursor slugs in shipped files.
- Tool names in shipped prose: read, edit, grep, glob, exec, skill, run_subagent, read_subagent.
- `run_subagent` takes `profile`, `task`, `title`, `is_background`, and optional `resume`, never a model argument. Collect a worker result with `read_subagent`.
- Invoke sibling skills as /<skill> or the plugin form /pstack:<skill>.
- Drop Cursor `/loop`, Graphite, cloud VM swarms, and AskUserQuestion unless rewritten to Devin. Devin `/loop <prompt>` is an interactive CLI command that runs a prompt then auto-reviews the diff in a loop. It is not Cursor's autonomous "run until X" and is not an agent-callable timer.
- State each capability as documented, locally observed, unavailable, or untested. Do not infer runtime behavior from structure.

## Local contracts

| Rule | Enforced by |
| --- | --- |
| `platforms: ["local"]` only | `python3 scripts/validate_plugin.py` |
| Agents live at `agents/*/AGENT.md` with Devin model pins | `python3 scripts/validate_plugin.py` |
| Skills reachable (no `disable-model-invocation`) | `python3 scripts/validate_plugin.py` |
| Script references resolve to repo `scripts/` or skill symlinks | `python3 scripts/validate_plugin.py` |
| Cross-skill paths use sibling-relative `../` form | `python3 scripts/validate_plugin.py` |
| Cut playbooks (`shipping`, `autopilot-full`, `autopilot-stack`) stay absent | `python3 scripts/validate_plugin.py` |
| Local session DB stays read-only | `scripts/local_sessions.py` (SQLite URI `mode=ro`) |
| Port and delegation contracts | `node --test tests/*.test.mjs` |
| Python harness behavior | `python3 -m unittest discover -s tests -v` |

Verify before merge:

```bash
python3 -m compileall -q scripts tests
python3 -m unittest discover -s tests -v
python3 scripts/validate_plugin.py
node --test tests/*.test.mjs
```
