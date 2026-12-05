# Port pstack 0.15.51 `/no-prose` to Devin

Audited on 2026-12-05 on branch `port/pstack-aa9d1df` (base `main`, plugin 0.15.0). Selective port of upstream `/no-prose` and the Eval playbook rewrite.

## Source

| Commit | PR | Topic |
| --- | --- | --- |
| [`aa9d1df`](https://github.com/cursor/plugins/commit/aa9d1dfec8a1e0a24e6cd71fb4f85d8ce66e75cb) | [#1422](https://github.com/cursor/plugins/pull/1422) | Add `/no-prose` and rework the Eval playbook (pstack 0.15.51) |

## Disposition

| Upstream change | Devin disposition |
| --- | --- |
| `skills/no-prose/SKILL.md` | **Adapted.** `/pstack:no-prose` with `triggers: [user]`. No `disable-model-invocation` key. Inventory uses documented Devin rule and skill paths. The ablation judge is a shipped cross-judge profile. Contamination follows the Eval playbook. |
| `skills/poteto-mode/playbooks/eval.md` | **Adapted** onto this repo's Devin playbook. Adds sizing, preregistration, control and negative-control arms, ablation, deterministic checks first, A/B order swap, verbosity bias, `k >= 2`, intention-to-treat, and promote / trim / reject. Keeps the observer-effect rules and `references/evidence-source.md`. |
| `skills/poteto-help/SKILL.md` | **Adapted.** Help row and a `/pstack:correct` vs `/pstack:no-prose` close call, both as `/pstack:<name>`. |
| Recipes | **Adapted.** Review bullet plus a copyable `/pstack:no-prose` block. The `/pstack:reframe` recipe from 0.13.0 already covers the one-liner this commit added upstream. |
| `docs/guide/09-make-it-yours.md` | **Adapted** into [`docs/usage-guide.md`](usage-guide.md) under repeated-failure improvement, plus the Eval playbook paragraph. |
| README skills-table row | **Adapted.** This README has no skills table. `## Using 0.15.0` states the same workflow. |
| Version 0.15.51 | **Skipped as a number.** This plugin versions on its own. 0.14.0 is the previous release, so this skill is 0.15.0. |
| Harness tree (`harness/pstack/claude-code/` and `pstack/.cursor-plugin/plugin.json`) | **Skipped.** This repo is the Devin plugin root. |
| Cursor `agent-transcripts/` contamination audit | **Adapted and marked unsupported** when Devin exposes no candidate body. See below. |
| Cross-vendor judge, including any Gemini seat | **Not added.** Judge stays on `pstack:panel-opus` and `pstack:panel-swe`. |
| `claude-opus-5-5-medium-fast` dispatcher pin and per-call reasoning | **Left out.** Devin `run_subagent` takes a profile, not a reasoning level. |

## Devin compatibility

| Capability | Evidence |
| --- | --- |
| User-only skills | Documented `triggers` field, default `[user, model]`. Set `triggers: [user]`. [Creating skills](https://docs.devin.ai/cli/extensibility/skills/creating-skills). |
| `disable-model-invocation` | The product skills page names it as an alias of `triggers: ["user"]`. The CLI creating-skills table does not list that key. This port uses `triggers` only. |
| Agent-facing files | Documented always-on names are `AGENTS.md`, `AGENTS.local.md`, `AGENT.md`, and `CLAUDE.md`. Rules also live in `.devin/rules/**` and `.devin/global_rules.md`. Skills live in `.devin/skills/**` and the other locations on the skills overview. Devin reads `.cursor/rules/**` when cursor import is on. [Rules](https://docs.devin.ai/cli/extensibility/rules), [Skills overview](https://docs.devin.ai/cli/extensibility/skills/overview). |
| `.cursor/skills/**` | **Uncertain, left out of the default inventory.** The skills overview does not list that directory. The skill includes it only when the caller names the path. |
| Session bodies | This plugin's evidence source: this conversation, or a user-named `devin --export` jsonl. `devin list` is an index, not a transcript. There is no documented per-project `agent-transcripts/` directory. Do not glob home config. |
| Cross-judge | Existing pool is `pstack:panel-opus` and `pstack:panel-swe`, compared by `model:` pin. No Gemini profile is shipped. |
| Plugin slash form | Skills install as `/<plugin>:<skill>`. Plugin name is `pstack`. |
| `platforms: ["local"]` | Unchanged. The plugin still loads only in Devin CLI and Devin Desktop. |

## Uncertain

Native registration and `/pstack:no-prose` activation on Devin CLI and Desktop were not run. These checks are static.

Whether a `devin --export` jsonl lists tool calls and opened files was not re-checked in this port. When that body is missing, the playbook marks the file-open audit unsupported rather than inventing a transcript path.

Whether Devin loads `.cursor/skills/**` was not confirmed. The default inventory omits it.

A true cross-vendor judge, in upstream's sense of a different model vendor than the parent, is only as different as the shipped pins. This port does not add a seat to force a vendor split.
