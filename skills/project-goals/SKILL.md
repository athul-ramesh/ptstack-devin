---
name: project-goals
description: "Map this project and its core subsystems, propose one measurable target for the whole project and one per subsystem, run today's baseline, stop for approval, then save the targets and the commands that measure them. Use for /pstack:project-goals."
triggers:
  - user
---

# Project goals

Answer "is this good enough?" with a number and a command. A vague aim such as faster or cleaner is not a target.

`/pstack:project-goals` is the task. Do not wrap it in `/pstack:poteto-mode`. Invoke sibling commands as `/pstack:<name>`. This run writes project files only after the user approves the targets. That stop overrides [`principle-never-block-on-the-human`](../principle-never-block-on-the-human/SKILL.md).

Read [`principle-explain-the-number`](../principle-explain-the-number/SKILL.md) before you trust a baseline. Read [`principle-prove-it-works`](../principle-prove-it-works/SKILL.md) before you report one. When a target is a performance number, also run [`benchmark-checklist`](../benchmark-checklist/SKILL.md).

## Artifacts

Write the locked goals to `.devin/skills/project-goals/SKILL.md` in the consuming project. Put each measurement script next to that skill, under `.devin/skills/project-goals/`. Devin loads project skills from `.devin/skills/` ([Creating skills](https://docs.devin.ai/cli/extensibility/skills/creating-skills)). The generated skill uses `name: project-goals` and default triggers so a later agent can load the targets when judging whether work is done. Do not write the plugin copy. Do not dump the scorecard into `AGENTS.md`.

If the project skill already exists, update it in place after approval. Keep targets the user has not changed.

## Map and propose

1. Map the project from the repo. Name the whole-project outcome a user waits on, and the core subsystems that produce it. Ask the user only for a boundary the code does not show.
2. Propose one measurable number for the whole project and one hard number for each core subsystem. Each target names the unit, the fixture or dataset, and the result that counts as done.
3. Reject a vague goal. Replace it with a number or drop it.
4. Name the exact command that measures each metric. Prefer a command the repo can already run. If a script is missing, draft the smallest script that prints the number and exits nonzero when it cannot measure. Do not write that script under `.devin/skills/project-goals/` until the user approves the targets.
5. Run today's baseline with `exec` when the command already exists. Record the number, the command, the date, and anything that made the run inconclusive. A command that did not run is not a baseline. If the baseline needs a new script, say so and wait for approval before writing and running it.

## Approval gate

Stop. Do not write or overwrite `.devin/skills/project-goals/`. Wait for the user's explicit yes on the whole-project target and on each subsystem target. A question or silence is not approval. If the user changes a number, restate the targets and stop again.

## Write after approval

After approval, write the project skill and any missing scripts, then run every baseline that still lacks a number. The skill lists each target, today's baseline, the command, and the rule that a later change ships only when the relevant number moves in the intended direction, or when the user accepts a named miss. Re-run the baseline after every change that claims to move a target.

## Eval

After the files exist, re-run every baseline command. The printed numbers must match the recorded baseline within the noise the first run showed. A mismatch is a broken script or a stale number. Fix that before you call the goals locked.

**Reply:** the map, each proposed target with its command and baseline, the approval stop or the written paths, and any measurement that could not run.

## Attribution

Concept from Lauren Tan's 28 Dec 2026 post ([x.com/poteto/status/2137630422595231887](https://x.com/poteto/status/2137630422595231887)). Structure informed by @Av1dlive's community blueprint ([x.com/Av1dlive/status/2137654159109431348](https://x.com/Av1dlive/status/2137654159109431348)). Not official pstack. May be superseded if upstream publishes its own.
