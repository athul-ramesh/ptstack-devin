# pstack for Devin CLI

Local Devin CLI plugin. `.devin-plugin/plugin.json` declares `platforms: ["local"]`, so this plugin loads only in Devin CLI and Devin Desktop. Custom plugin subagents are local-only per Devin docs.

Install from this directory, then start a new session:

```
devin plugins install --local -y .
```

Public skills are `/pstack:<name>`. Principle leaves are model-triggered only. SessionStart injects a route to `/pstack:poteto-mode` on local Devin CLI.

`/pstack:setup-pstack` preserves configured roles and notes in `$HOME/.config/devin/pstack-models.md`, populating missing roles from profile `model:` pins present in `devin models list`. Poteto keeps dispatch at root and resolves code-writing passes through the deterministic same-pin counterpart `pstack:panel-<alias>` → `pstack:poteto-agent-<alias>`. Background workers require already-approved permissions and return results through completion notifications; every dispatch records the returned identity, configured profile pin, and assigned workspace, is collected with `read_subagent` by agent id, and is inspected by the root before the parent verdict. Concurrent writers get a root-provisioned, verified worktree or directory, never two writers in one checkout.

`shipping`, `autopilot-full`, and `autopilot-stack` are cut from this port. An explicit request for one gets that capability verdict and the bounded in-session alternative, not a silent fallback to figure-it-out. Merge stays with the operator. This plugin has no agent-callable scheduled wakeup. `/loop <prompt>` is an interactive command that runs a prompt then auto-reviews the diff in a loop, not a time-based scheduler.

Pause and resume do not create delivery authority. An ordinary pause records each worker's identity, profile, workspace, and state in a `resume.md` a cold-start session can read back.

Shipped behavior is in [`docs/release-notes.md`](docs/release-notes.md).

The 0.2.0 release was verified against Devin CLI 3000.11.3 (9c803229faa4), local CLI on macOS. Historical native observations are in [port verification](docs/port-verification.md). Native activation of 0.5.0 remains untested. See the latest port audit for evidence limits.

Avoid installing two copies with the same plugin name. Devin may source-qualify inventory names while loading skills from an older copy; verify the path returned by the skill tool.

## Using 0.16.0

This release adds three explicit-user skills that are not an upstream pstack port. [`/pstack:design-principles`](skills/design-principles/SKILL.md) drafts durable principles from this repo's commits and PR reviews and waits for approval before writing `.devin/skills/design-principles/SKILL.md`. [`/pstack:project-goals`](skills/project-goals/SKILL.md) proposes one measurable target for the whole project and one per core subsystem, runs today's baseline, and waits for a yes before writing `.devin/skills/project-goals/`. [`/pstack:empirical-research`](skills/empirical-research/SKILL.md) checks a new ask against those project files and a measured spike, then returns yes with proof or no with the failed gate. Concept from [Lauren Tan's 28 Dec 2026 post](https://x.com/poteto/status/2137630422595231887). Structure informed by [@Av1dlive's community blueprint](https://x.com/Av1dlive/status/2137654159109431348). See the [community skills audit](docs/community-3-skills-audit.md).

## Using 0.15.0

Invoke [`/pstack:no-prose`](skills/no-prose/SKILL.md) to cut agent-facing markdown that restates the code. It inventories `AGENTS.md`, Devin rules, and skills, turns enforceable claims into types, lints, or tests, and deletes the prose those checks replace. Text that survives is kept only when a pre-registered blinded ablation says the larger set is worth it. The eval uses a control arm, a negative-control task when the edit could over-trigger, and an ablation for multi-part edits. Deterministic checks run before any judge. The judge is a shipped cross-judge profile (`pstack:panel-opus` or `pstack:panel-swe`), not a new Gemini seat. Devin has no `agent-transcripts/` directory, so contamination is audited from this conversation or a `devin --export` jsonl you name, and is marked unsupported otherwise. It runs only when you type `/pstack:no-prose`.

This release ports upstream pstack 0.15.51 (`aa9d1df`). See the [0.15.51 port audit](docs/pstack-0.15.51-port-audit.md).

## Using 0.14.0

`/pstack:statechart` now also accepts `FILE.lean THEOREM`. It writes a lemma dependency chart, a proof tree, and an audit report for Lean `v4.34.1`. `--view` supplies plain-English labels. `--tactics` puts raw tactic lines back in the proof tree. A missing `lean` or `lake` stops with that requirement and does not install until you allow it. A `.tla` run is unchanged and does not need Lean. See the [0.15.49 port audit](docs/pstack-0.15.49-port-audit.md).

## Using 0.13.0

Invoke [`/pstack:reframe`](skills/reframe/SKILL.md) when you can't name what you're building, so you can't ask an agent for it clearly. It starts from your files and your own words. If those words could describe more than one problem, it lists the two or three it could be, with the term that names each and the sign that tells them apart, then teaches the words for the most likely one and says why. It then gives 8 to 12 expert terms, ranked by how much each would change what you build. Each term is tied to the part of your description it names and to a real project whose link it checked with `webfetch`. It borrows terms from 2 or 3 neighboring fields that solved the same problem under other names, says where each analogy breaks, and rewrites your description with the new words. It does not do the task. It runs only when you type `/pstack:reframe`. Send the rewrite yourself, or run `/pstack:sharpen` on it.

This release ports upstream pstack 0.15.47 and 0.15.48 (`2dd5c0c`, `9e278fe`). See the [0.15.48 port audit](docs/pstack-0.15.48-port-audit.md).

## Using 0.12.0

This release ports control adapters and same-session PR watching. [`/pstack:control-ui`](skills/control-ui/SKILL.md) and [`/pstack:control-cli`](skills/control-cli/SKILL.md) drive web and terminal surfaces with local harness recipes. Babysit uses the bundled `skills/poteto-mode/scripts/watch-pr` watcher when Bun is available, with `gh pr checks --watch` as fallback. Watches never outlive the session. Merge stays with the operator.

## Using 0.11.1

`/pstack:setup-pstack` checks each profile's `model:` pin against `devin models list --format json`. The profile suffix is a role label. Text output is the fallback when JSON is missing or not a catalog. `agents/panel-terra` and `agents/poteto-agent-terra` stay registered with pin `gpt-6-1-terra-medium`.

## Using 0.11.0

This release ports upstream pstack 0.15.43 (`e559e62`). Fourteen principle leaves, unslop, and technical-writing have shorter bodies. Opening a PR, Babysit, and the multi-phase plan are shorter. The plan no longer runs `check-plan.mjs`. Reflect reads the transcript itself and waits for approval. Architect is a short brief. It sketches inline and does not spawn. Parallel design attempts need an explicit `/pstack:arena`. A run with no spawns after architect alone is expected, not a bug. A large or contested design belongs in arena. A standing program routes to `/pstack:figure-it-out`. Every `run_subagent` task starts by pointing at `skills/poteto-mode/worker.md`. Child follow-through is locally observed on Devin CLI (Tier 2: WORKER_MD_OK, agent 8e71b7f6). Devin docs still do not document a kickoff file as a platform feature.

`/pstack:setup-pstack` writes `# defaults: 3` and drops the architect and reflect roles. A sheet that already has `# defaults: 2` keeps its choices. Profile pins stay `gpt-6-2-sol-medium`, `glm-5-3-flash-high`, and `swe`. Devin's docs still do not publish `claude-opus-5-5-xhigh-fast`, `claude-fable-5-2-high`, or `gemini-4-carbon-high`, so those pins and the three effort budgets were not added. See the [0.15.43 port audit](docs/pstack-0.15.43-port-audit.md).

## Using 0.10.0

`/pstack:why` is a short cited read of commits and PR discussion. `/pstack:how` is one read-only `subagent_explore` pass. Poteto-mode traces the code itself. Teach and poteto-help still offer both skills. Recall starts one investigator per git or `gh` source.

`/pstack:setup-pstack` writes `# defaults: 2`. An older sheet drops the retired how and why roles. A `bug-fix` or `hillclimb` row that is still the old `pstack:poteto-agent-sonnet` default moves to `pstack:poteto-agent-opus` when `opus` is available. Any other choice stays. Profile `model:` pins are unchanged. Devin's docs do not publish the Cursor slugs `claude-fable-5-2-*`, `claude-opus-5-5-*`, or `gemini-4-carbon-*`, so those pins were not added. See the [0.15.42 port audit](docs/pstack-0.15.42-port-audit.md).

## Using 0.9.2

Ask `/pstack:poteto-help` with a setup or workflow question. This explicit-user skill answers with one suggested prompt and a source link. It does not start a task for a help question. A request to do work follows poteto-mode instead.

Invoke [`/pstack:ketchup`](skills/ketchup/SKILL.md) to catch up on this chat since your last message. It is explicit-user and read-only. It keeps the story short, then lists every call waiting on you, each with its link, what it changes, the evidence, the risk, and a pick, so you can decide from the reply alone. A large batch makes a long reply rather than a cut list. Small visuals appear only when the host renders them; the CLI uses compact text otherwise.

The [usage guide](docs/usage-guide.md) covers prompting, investigation, prototypes before plans, real behavior verification, benchmark evidence, repeated-mistake enforcement, and bounded in-session delivery. The help skill includes [prompting guidance](skills/poteto-help/references/prompting.md) and [copyable recipes](skills/poteto-help/references/recipes.md).

Invoke [`/pstack:sharpen`](skills/sharpen/SKILL.md) on a prompt before you send it. The agent says what a top professional would add, the raw material and methods they would use, and an outside check, then hands back the rewritten prompt. The rewrite asks the agent to prototype a choice an experiment can settle and recommend from what it observed. Product and preference choices stay with you. It does not do the task. It runs only when requested.

Invoke [`/pstack:create-formal-verification-skill`](skills/create-formal-verification-skill/SKILL.md) when tests cannot reach the case that breaks a race, retry, state machine, parser, or unsafe code. It verifies one property with a tool that fits and runs on your machine, shows the check failing on a broken variant, and writes a project skill under `.devin/skills/` to recheck it. [`/pstack:maintain-formal-verification-skill`](skills/maintain-formal-verification-skill/SKILL.md) brings that verification back in line after the covered code changes. This plugin bundles no verifier; the agent asks before installing one.

Invoke [`/pstack:in-your-own-words`](skills/in-your-own-words/SKILL.md) to hear the goals and problem the agent understood. It runs only when requested and adds no confirmation gate.

Release 0.8.0 selectively ports upstream pstack 0.15.33 through 0.15.35 to `ab1f702`; see the [0.15.35 port audit](docs/pstack-0.15.35-port-audit.md). Release 0.7.0 selectively ported upstream pstack 0.15.26 through 0.15.32 and follow-ups to `e73df47`; see the [0.15.32 port audit](docs/pstack-0.15.32-port-audit.md). Release 0.6.1 selectively ported upstream pstack 0.15.25; see the [0.15.25 port audit](docs/pstack-0.15.25-port-audit.md). Release 0.6.0 selectively ported upstream pstack 0.15.24; see the [0.15.24 port audit](docs/pstack-0.15.24-port-audit.md). The prior release selectively ported upstream pstack 0.15.23. It adds goal playback, shorter ketchup replies, usable-state verification, a cheap observability proposal after deep debugging, robust Markdown fence checks, and configurable worktree merge bases. Devin dispatch, profile pins, and delivery authority are preserved. See the [port audit](docs/pstack-0.15.23-port-audit.md) for source coverage, exclusions, and evidence limits. Earlier audits cover [0.15.17](docs/pstack-0.15.17-port-audit.md) and [0.15.13](docs/pstack-0.15.13-port-audit.md).

## Features retained from 0.2.0

- Invoke `/pstack:correct` when the same repository mistake keeps recurring. It looks for at least two occurrences and favors structural enforcement, with proof that the check rejects a historical bad form.
- Invoke `/pstack:benchmark-checklist` before trusting a measured speedup or regression. Comparisons require at least five interleaved runs per side, median and range, correct outputs, and proof that the timed work happened. A requested ballpark permits one labeled run with errors and actual work still checked.
- Run `/pstack:setup-pstack` without losing your configured role lists or notes. Explicit role changes use repeatable `--role "role=profile[,profile...]"` arguments to its installed `write-models.mjs` helper. Repeated profiles remain separate fresh-context perspectives.
- Existing performance workflows now use the measurement checklist and try avoiding work before optimizing its cost. Follow-ups after a completed worker use a fresh context; permission repair retains the same worker.
- Multi-phase plans are a checklist with one section per PR. As of 0.11.0 they do not run `check-plan.mjs`. CLI evidence can be a transcript; screenshots require a UI adapter.
- Decision logs retain their history and identify separate runs. PR descriptions now include both What changed and Scope, with deliberate exclusions stated explicitly.

Profile pins and merge authority are unchanged. Native verification confirmed routing, both new slash commands, foreground workers, separate sequential passes, and background collection. Narrowly approved background permissions and same-worker permission repair remain untested.

## Checks

Structural contract checks:

```
node --test tests/*.test.mjs
```

They cover relative reference resolution, the principle catalog, registered profile mapping and same-pin comparison, explicit cut-workflow routing, writer workspace provisioning, and the documented `run_subagent` fields. They are static checks, not native Devin execution.

## Statecharts

Invoke [`/pstack:statechart`](skills/statechart/SKILL.md) to check a TLA+ model and show the paths that break its rules, or to draw a Lean 4 theorem as a lemma chart and a proof tree. The skill returns Mermaid text, a report, and SVG output through Pele. Paste the complete Mermaid code block into Obsidian, or embed the SVG to preserve Pele styling. Native Devin CLI inline rendering is untested.

A TLA+ check needs a supported TypeScript runtime, TLC, and Java. It can use an existing TLC jar through `TLA2TOOLS`, or install TLC and Java through mise after authorization. A Lean check needs Lean `v4.34.1` (`lean` and `lake`), from elan or `LEAN_SYSROOT`. The command can download that pin with mise after authorization. If Lean is missing and you do not authorize an install, the skill reports that and leaves the TLA+ command available. Renderer installation also requires authorization. See the [statechart port audit](docs/statechart-port-audit.md) and the [0.15.49 port audit](docs/pstack-0.15.49-port-audit.md).
