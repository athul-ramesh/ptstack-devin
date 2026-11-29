# Port pstack 0.15.49 Lean statecharts to Devin

Audited on 2026-11-29 on branch `port/pstack-4d5593e` (base `8d12cfe`, plugin 0.14.0). Selective port of upstream `/statechart` Lean 4 compilation.

## Source

| Commit | PR | Topic |
| --- | --- | --- |
| [`4d5593e`](https://github.com/cursor/plugins/commit/4d5593ed7f5d978ab643800443aad3d8c131d289) | [#1366](https://github.com/cursor/plugins/pull/1366) | Lean 4 proof compilation in `/statechart` (pstack 0.15.49) |

The upstream change is `statechart FILE.lean THEOREM`. It elaborates the file once, writes a lemma dependency chart, a proof tree, an audit report, and `facts.json`, and adds `--view` and `--tactics`. Parent `statechart.ts`, `worker.ts`, and `pipeline.test.ts` in this repo matched that commit's parent, so those three files took the upstream diff. New `scripts/lean/` modules and the replay corpus were copied.

## Disposition

| Upstream change | Devin disposition |
| --- | --- |
| `scripts/lean/`, CLI dispatch, worker mode, replay tests | **Ported.** `STATECHART_LEAN_REPLAY` fixtures do not need Lean. `lean-live.test.ts` skips unless `LEAN_SYSROOT` is set. |
| `SKILL.md` | **Adapted.** Keeps `triggers: [user]`, `/pstack:statechart`, `exec`, ask-before-install, Obsidian paste, and the existing TLA+ sections. Adds the Lean command, exit codes, view rules, and a stop message when `lean` or `lake` is missing. Does not use `disable-model-invocation`. Keeps "reader" instead of the upstream rename to "operator". |
| `references/render.md` Lean flowchart CSS | **Adapted.** Light and dark rules for the Lean classes are in the existing style block. The ask-before-install and missing-renderer sentences stay. |
| README skills-table row and `docs/guide/06-verify-and-ship.md` | **Adapted** into `## Using 0.14.0`, the Statecharts section, and `docs/usage-guide.md`. This repo has no upstream skills table. |
| `skills/poteto-help/SKILL.md` row | **Adapted** to `/pstack:statechart` and the Lean requirement. A recipe says not to install Lean unless the user agrees. |
| Version 0.15.49 | **Skipped as a number.** This plugin versions on its own. 0.13.0 is the previous release, so this feature is 0.14.0. |
| Harness tree (`harness/pstack/claude-code/` and the duplicate plugin copies) | **Skipped.** This repo is the Devin plugin root. It has no generated harness tree. |

## Devin compatibility

| Capability | Evidence |
| --- | --- |
| User-only skills | Documented `triggers` field. This skill keeps `triggers: [user]`. [Creating skills](https://docs.devin.ai/cli/extensibility/skills/creating-skills). |
| `disable-model-invocation` | Product docs name it as an alias of `triggers: ["user"]`. The CLI creating-skills table does not list that key. This port uses `triggers` only. |
| `exec` | Documented tool name. The skill still says to run the checker in the foreground so approval can be requested. [Creating skills](https://docs.devin.ai/cli/extensibility/skills/creating-skills). |
| Missing Lean | The command prints `Cannot find Lean v4.34.1` and points at elan or `LEAN_SYSROOT` when `lean` is absent and mise cannot install. The skill tells the agent to stop and say the chart was not produced before that download. |
| TLA+ path | `--tactics` on a `.tla` file exits 2. `--config` on a `.lean` file exits 2. A `.tla` run does not call the Lean resolver. |
| Plugin slash form | Skills install as `/<plugin>:<skill>`. Plugin name is `pstack`. [Plugins](https://docs.devin.ai/cli/extensibility/plugins/overview). |
| `platforms: ["local"]` | Unchanged. The plugin still loads only in Devin CLI and Devin Desktop. |

## Uncertain

Native registration and `/pstack:statechart` activation on Devin CLI and Desktop were not run.

Live elaboration with Lean `v4.34.1` was not run. `lean` and `lake` were not installed in this session. Replay tests compare committed `facts.json` files. They do not prove that `Extract.lean` still matches those facts on this machine.

The mise asset list covers Linux and macOS. Windows must supply `v4.34.1` through `LEAN_SYSROOT` or `PATH`. That path was not run.

`lake setup-file` can write `.lake/` and `lake-manifest.json` into the package. The skill says to copy the package into a scratch folder first. Whether Devin denies that scratch folder when it sits outside the workspace was not retested. The existing TLA+ instructions already use a scratch folder outside the repo.

Extraction uses `os.tmpdir()`, as the TLA+ checker already does. A sandbox that blocks that directory would fail both paths. This session's tests wrote there successfully.

Native Devin CLI inline Mermaid rendering remains untested, same as the earlier statechart port.

## Checks

Measured on 2026-11-29 in this worktree:

- `node --test tests/*.test.mjs`: 60 passed, 0 failed.
- `npm test --prefix skills/statechart/scripts` with TLC 1.7.4 on `TLA2TOOLS`: 524 tests, 506 passed, 18 skipped, 0 failed. The skips are `lean-live.test.ts`, which skips unless `LEAN_SYSROOT` is set. The TLA+ corpus comparisons passed.
- A `.lean` file with no Lean installed exits 2 and prints `Cannot find Lean v4.34.1` and the elan or `LEAN_SYSROOT` line. `--tactics` on a `.tla` file exits 2. A `.tla` file with no config still exits 2 on the missing TLC config.
- `git diff --check` passes.

Native activation of 0.14.0 remains untested.
