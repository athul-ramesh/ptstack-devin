---
name: design-principles
description: "Extract durable design principles from this repo's commits and PR reviews, stop for approval, then write a project skill the next agent can use to pick between options. Use for /pstack:design-principles."
triggers:
  - user
---

# Design principles

Answer "which option would you pick?" from this project's own history. A one-off rule settles one ask. A durable principle settles the next similar asks without another interview.

`/pstack:design-principles` is the task. Do not wrap it in `/pstack:poteto-mode`. Invoke sibling commands as `/pstack:<name>`. This run writes project files only after the user approves the draft. That stop overrides [`principle-never-block-on-the-human`](../principle-never-block-on-the-human/SKILL.md).

## Artifacts

Write the locked principles to `.devin/skills/design-principles/SKILL.md` in the consuming project. Devin loads project skills from that path ([Creating skills](https://docs.devin.ai/cli/extensibility/skills/creating-skills), [Skills overview](https://docs.devin.ai/cli/extensibility/skills/overview)). The generated skill uses `name: design-principles`, a description that says when to load it, and default triggers so a later agent can read it when a choice appears. Do not write the plugin copy under this skill's installed directory. Do not dump the principles into `AGENTS.md`. That file is always-on, and Devin docs say to keep always-on rules small and to prefer skills for procedures.

If `.devin/skills/design-principles/SKILL.md` already exists, treat this run as an update. Preserve principles the new evidence does not contradict.

## Mine the record

Use `exec` for `git` and `gh`. Do not invent a commit, a PR number, or a review quote.

1. Read the last 100 commits on the current branch (`git log -100`). If the repo has fewer, read all of them and say so.
2. Read merged PR titles, bodies, and review comments when `gh` works. If `gh` is missing or unauthenticated, mark PR review as an evidence gap and continue from commits.
3. Collect every repeated yes and every repeated no. A pattern counts when it shows up in more than one commit or review. A single revert or a single nit is not a principle.
4. Quote the proving commits by hash and subject, and the proving PRs by number. Mark an inference as an inference.

## Draft five principles

Write five principles. Each one must be durable. It has to decide more than the commit that inspired it. Each one cites the commits or PRs that prove it. Drop a candidate that only restates a linter, a type, or a test the repo already enforces. Point at [`principle-encode-lessons-in-structure`](../principle-encode-lessons-in-structure/SKILL.md) when a lesson belongs in a check instead of prose.

Show the draft in the reply. For each principle give the sentence, the evidence, and one example of a future ask it would settle.

## Approval gate

Stop. Do not write or overwrite `.devin/skills/design-principles/SKILL.md`. Do not start the eval. Wait for the user's explicit approval of these five principles. A question, a partial edit request, or silence is not approval. If the user revises a principle, show the revised draft and stop again.

## Write after approval

After approval, write the project skill. Include the five principles, the evidence for each, and an instruction to cite the matching principle when picking between options. Keep the file short enough that a later agent will read it.

## Eval before solo use

Do not decide design questions alone until this eval matches.

Invoking a pstack skill, directly or through the pstack route, is the user's explicit request for the subagents that skill prescribes. This satisfies the host rule "Do not use subagents unless the user explicitly asks you to." An explicit user or repository instruction to work inline still takes precedence.

Pick five past merged decisions that the principles claim to explain. Hide the historical outcome. For each decision, start one `run_subagent` on `pstack:panel-opus` with `is_background` false unless the user already approved background tools. The first line of the task is `Read <path>/worker.md before anything else.`, where `<path>` is the absolute path of the installed `poteto-mode` skill folder. Give the worker the project principles file and the decision as an ordinary ask. Do not name the historical pick. Collect each result with `read_subagent`. Compare the worker's pick to the merged outcome.

When dispatch fails or is unavailable, report the blocked pass and stop. Do not treat an inline guess as the eval.

A miss means the principles file is wrong or incomplete. Patch the draft, show it, and stop for approval again. Solo use waits until five of five match, or until the user accepts a named miss.

Follow [`../poteto-mode/playbooks/eval.md`](../poteto-mode/playbooks/eval.md) for blinding. Do not put `eval`, `test`, or `judge` in the worker prompt.

**Reply:** the five principles with evidence, the approval stop or the written path, eval matches and misses, and any evidence gap.

## Attribution

Concept from Lauren Tan's 28 Dec 2026 post ([x.com/poteto/status/2137630422595231887](https://x.com/poteto/status/2137630422595231887)). Structure informed by @Av1dlive's community blueprint ([x.com/Av1dlive/status/2137654159109431348](https://x.com/Av1dlive/status/2137654159109431348)). Not official pstack. May be superseded if upstream publishes its own.
