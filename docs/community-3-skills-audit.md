# Community skills: design-principles, project-goals, empirical-research

Audited on 2026-12-29 on branch `port/community-3-skills-2137654` (base `main`, plugin 0.16.0). Athul-requested addition. Not an upstream pstack port.

## Source

| Source | What it is |
| --- | --- |
| [Lauren Tan, 28 Dec 2026](https://x.com/poteto/status/2137630422595231887) | Names `/design-principles`, `/project-goals`, and `/empirical-research`. Says to stay in the loop while fleshing principles and goals out, then eval them. Did not publish skill files. |
| [@Av1dlive, 28 Dec 2026](https://x.com/Av1dlive/status/2137654159109431348) | Three infographic blueprints. Community interpretation. No license stated. |

Skill bodies are original wording. They do not paste the infographic prompts.

## Disposition

| Item | Devin disposition |
| --- | --- |
| Plugin skills | `/pstack:design-principles`, `/pstack:project-goals`, `/pstack:empirical-research`, each with `triggers: [user]`. |
| Project artifacts | Consuming repo gets `.devin/skills/design-principles/SKILL.md` and `.devin/skills/project-goals/SKILL.md`, plus measurement scripts beside the goals skill. |
| Approval gates | Explicit stops before locking principles, locking targets, and writing lessons back. |
| Help, recipes, README, usage guide, release notes | Updated. Public skill count is 48. Principle leaves stay 24. Playbooks stay 19. |
| Version | Plugin minor bump from 0.15.0 to 0.16.0. |

## Devin compatibility

| Capability | Evidence |
| --- | --- |
| User-only skills | Documented `triggers` field. Set `triggers: [user]`. [Creating skills](https://docs.devin.ai/cli/extensibility/skills/creating-skills), [Skills overview](https://docs.devin.ai/cli/extensibility/skills/overview). |
| Project skills | Documented path `.devin/skills/<name>/SKILL.md`. Also listed: `.agents/skills/`. This port already writes project skills under `.devin/skills/`. |
| Always-on rules | `AGENTS.md` and `.devin/rules/` load as rules. Docs say keep them small and prefer skills. These skills do not dump principles into `AGENTS.md`. [Rules](https://docs.devin.ai/cli/extensibility/rules). |
| Plugin slash form | `/<plugin>:<skill>`. Plugin name is `pstack`. [Plugins](https://docs.devin.ai/cli/extensibility/plugins/overview). |
| Subagents | `run_subagent` takes a profile. Subagents cannot call `ask_user_question`. [Subagents](https://docs.devin.ai/cli/subagents). |
| `webfetch` | Documented as a disableable tool. These skills cite the source posts and do not need to fetch them during a run. [Changelog](https://docs.devin.ai/cli/changelog/stable). |
| Product skills page | Also documents `.cursor/skills/` for Devin web. This CLI port keeps `.devin/skills/`, matching existing project-skill writers. [Devin Skills](https://docs.devin.ai/product-guides/skills). |

## Uncertain

Native `/pstack:design-principles`, `/pstack:project-goals`, and `/pstack:empirical-research` activation on Devin CLI and Desktop was not run. These checks are static.

Whether a later agent auto-loads the generated project skills from their descriptions is untested.

Whether `gh` review comments are available in a given Devin session depends on auth. The principles skill marks that as an evidence gap.

The infographic images were read as community structure only. No license was stated, so no infographic text is copied.

If upstream pstack later ships official skills with these names, this addition may be superseded.
