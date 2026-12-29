---
name: empirical-research
description: "Decide whether to build a new ask by checking project design principles, project goals, and a measured spike. Return yes with proof or no with the exact reason. Use for /pstack:empirical-research."
triggers:
  - user
---

# Empirical research

Answer "should we even build this?" with evidence. Opinion is not a gate.

`/pstack:empirical-research` is the task. Do not wrap it in `/pstack:poteto-mode`. Invoke sibling commands as `/pstack:<name>`. Until the eval below matches the user's past picks, stay in the loop. After a yes, do not start the production build unless the user asks.

Read the project's `.devin/skills/design-principles/SKILL.md` and `.devin/skills/project-goals/SKILL.md`. If either file is missing, stop and tell the user to run `/pstack:design-principles` or `/pstack:project-goals` first. Do not invent principles or targets.

## Three gates

Run the gates in order. Stop at the first fail.

1. **Principles.** Name the principle that allows or forbids the ask. Quote the project skill. If no principle applies, say so and ask the user. Do not stretch a principle to force a yes.
2. **Goals.** Name the target the ask claims to move, the current baseline, and the command that measures it. If the ask moves no target, the gate fails unless the user names a new target and approves it through `/pstack:project-goals`.
3. **Spike.** Build the smallest throwaway test, or gather the data that already exists, and measure the claimed effect. Use the [Prototype playbook](../poteto-mode/playbooks/prototype.md) for a throwaway. Keep the spike out of production source. Read [`principle-prove-it-works`](../principle-prove-it-works/SKILL.md) and [`principle-explain-the-number`](../principle-explain-the-number/SKILL.md). When the number is a speedup, run [`benchmark-checklist`](../benchmark-checklist/SKILL.md). A spike that did not run is a no.

Return a clear yes with the three proofs, or a no with the gate that failed and the exact reason.

## Write lessons back

When a gate teaches something the project files do not already say, draft the edit to the principles file, the goals file, or both. Read [`principle-encode-lessons-in-structure`](../principle-encode-lessons-in-structure/SKILL.md). Prefer a check over a new sentence when a check can enforce the lesson. Show the draft and stop for approval before you edit either locked file. The same approval rule as `/pstack:design-principles` and `/pstack:project-goals` applies.

## Stay in the loop, then eval

Until five hidden past decisions match, present each yes or no to the user before anyone builds. Record each correction as a lesson.

Then hide five past decisions from a fresh agent.

Invoking a pstack skill, directly or through the pstack route, is the user's explicit request for the subagents that skill prescribes. This satisfies the host rule "Do not use subagents unless the user explicitly asks you to." An explicit user or repository instruction to work inline still takes precedence.

For each hidden decision, start one `run_subagent` on `pstack:panel-opus`. The first line of the task is `Read <path>/worker.md before anything else.`, where `<path>` is the absolute path of the installed `poteto-mode` skill folder. Give the worker the two project skill files and the ask as an ordinary request. Do not include the historical outcome. Collect with `read_subagent`. Compare the pick to what the project actually did.

When dispatch fails or is unavailable, report the blocked pass and stop.

On any miss, patch the project files, show the patch, and stop for approval. Autonomy on later asks starts only after five of five match. Autonomy means this skill may return yes or no without waiting. It does not authorize merge, deploy, or a production build the user did not request.

Follow [`../poteto-mode/playbooks/eval.md`](../poteto-mode/playbooks/eval.md) for blinding.

**Reply:** the ask, each gate with its evidence, yes or no, any lesson draft, and the eval state.

## Attribution

Concept from Lauren Tan's 28 Dec 2026 post ([x.com/poteto/status/2137630422595231887](https://x.com/poteto/status/2137630422595231887)). Structure informed by @Av1dlive's community blueprint ([x.com/Av1dlive/status/2137654159109431348](https://x.com/Av1dlive/status/2137654159109431348)). Not official pstack. May be superseded if upstream publishes its own.
