---
name: statechart
description: "Check a TLA+ model or a Lean 4 proof and draw it as Mermaid. For TLA+, checks rules with TLC and shows the shortest path to each state that breaks a rule. For Lean 4, draws lemma dependencies and proof trees in plain English, flagging unproven gaps, failing steps, native code, and custom axioms. Use for /pstack:statechart, or to show a bug as a path through states."
triggers:
  - user
---

# Statechart

The chart shows how a TLA+ system moves between states, or how a Lean 4 theorem is proved, in the words of the person who reads it. That person, the reader, decides whether the behavior or the proof is right.

## Run

`scripts/statechart.ts` is TypeScript, so run it with a runtime that can execute TypeScript. `scripts/statechart` is a POSIX shell script that picks Node 22.18 to 22.x, Node 23.6 or later, Bun 1.1.5 or later, or Deno 2.0 or later. On native Windows, run `node --disable-warning=ExperimentalWarning <skill dir>/scripts/statechart.ts` with Node 22.18 to 22.x, or Node 23.6 or later.

Resolve `<skill dir>` from the path returned by the skill tool. Use `exec` in the foreground so command approval can be requested.

The command chooses TLA+ or Lean from the first file argument. `--config` is TLA+ only and exits 2 on a `.lean` file. `--tactics` is Lean only and exits 2 on a `.tla` file.

### TLA+ models

Work in a scratch folder outside the repo. Write a TLA+ spec and its config. Then run:

```sh
<skill dir>/scripts/statechart SPEC.tla [--config FILE] [--view FILE] [--out DIR]
```

Before a TLA+ run, check for a supported runtime: Node 22.18 to 22.x, Node 23.6 or later, Bun 1.1.5 or later, or Deno 2.0 or later. The checker also needs TLC and Java 11 or later. If already installed, set `TLA2TOOLS` to the absolute path of `tla2tools.jar` and optionally `JAVA` to the Java executable. Otherwise the command uses mise to install pinned TLC 1.7.4 and Java Temurin 25, which needs network access. Ask before installing a missing toolchain unless the user already authorized it. If mise is missing, report that prerequisite. Never describe a check that could not run as a pass. A TLA+ run does not need Lean.

### Lean 4 proofs

Run against a `.lean` file whose package pins Lean `v4.34.1`, or a standalone `.lean` file with no `lean-toolchain`:

```sh
<skill dir>/scripts/statechart FILE.lean THEOREM [--view FILE] [--tactics] [--out DIR]
```

- `THEOREM` is a full declaration name or a unique dotted suffix in `FILE.lean`. Unsafe declarations and definitions that are not theorems exit 2.
- Pass `--out` to a new or empty scratch folder. Without `--out`, the output goes to `<short-theorem>-proof` beside `FILE.lean`.
- `--view FILE` applies a plain-English view module to `lemmas.mmd` and `proof.mmd`.
- `--tactics` puts raw Lean tactic lines back inside `proof.mmd` boxes. Without it, boxes show claims, new local assumptions, invoked lemmas, and proof outcomes. `report.md` keeps the full hypotheses and tactic scripts either way.

Before a Lean run, check for `lean` and `lake` that both report `v4.34.1`, or set `LEAN_SYSROOT` to a directory whose `bin/lean` and `bin/lake` report that version. Lookup order in the command is `LEAN_SYSROOT`, then `lean` and `lake` on `PATH`, then a pinned mise download of Lean `v4.34.1`. That download covers Linux and macOS. On Windows, install Lean `v4.34.1` and set `LEAN_SYSROOT`, or put `lean` and `lake` on `PATH`. A `lean-toolchain` pin other than `v4.34.1` exits 2. A binary that reports any other version exits 2.

If `lean` or `lake` is missing, do not run the command yet. Tell the reader the Lean chart was not produced. Statechart needs Lean `v4.34.1` (`lean` and `lake`), from [elan](https://github.com/leanprover/elan) or from `LEAN_SYSROOT`. Ask before installing. When `mise` is already installed, running the command downloads that pinned release, the same way a missing TLC install does. If the reader declines, stop. The TLA+ command stays available.

`lake setup-file` writes a `.lake/` directory in the package and can create `lake-manifest.json` when the package has none. Copy the package into the scratch folder before the run so the checkout stays clean. If a write outside the workspace is denied, use a scratch folder inside the workspace and say so. Never describe a Lean chart that did not run as a pass.

## Write the spec

- Write each rule that the reader agrees to as an INVARIANT. A rule can be about a screen, a result, a stored value, or a message. If the model has no variable for a rule, add the variable. Never weaken a rule to make it hold.
- Write `Next` as a disjunction of the actions, such as `YouPressPlay \/ YouPressStop`. If you do not, TLC names every step `Next`.
- A state with no step out breaks `NoDeadlock`, also when it is a correct end state. When an INVARIANT or a PROPERTY already has that name, the rule is `CHECK_DEADLOCK`. Add to `Next` an action that is true only in the end states and changes nothing, such as `Done == phase \in {"paid", "failed"} /\ UNCHANGED vars`, and give it a label in `step()`.

## Pick the chart

You do the work that needs judgment: the words on each state and arrow, the phases and their colors, the title, and the report to the reader. Put your work in a view module, and give it with `--view`.

To show the reader's words, the view exports `state(vars)`. The value that `state()` returns picks the form:

- A string gives a flat chart: `export const state = (v) => (v.paid ? "Paid" : "Paying");`
- An array gives parent states: `export const state = (v) => v.main.split(".");`
- An object gives one parallel region for each key: `export const state = (v) => ({ Playback: v.playback, Volume: v.volume });`

Label each state with what the reader can see or cares about, such as "Paying" or "Lease held, write pending". Keep variable names out of labels. In `vars`, a TLA+ sequence is an object with keys from 1, so `v.pc[1]` is `pc[1]`. A set is an array.

The view can also export `step(action, from, to)`. It gets the TLC action name and the values before and after the step, and it returns the label of the arrow. Write each step label as the user sees it happen, such as "you press play" or "the connect fails". Do not name the code or the TLA+ action. Two actions that end the same in the chart get the same label, so that they share one arrow.

When a step can occur only in some conditions, end its label with the condition in brackets, in the reader's words, such as `you press play [while the file loads]`. In a regions chart, the command writes the condition on the other regions on the arrow, in the words of their labels, such as `[when Offline]`. Your brackets replace it, and two arrows from one state can then look the same. So in a regions chart, do not write brackets for a condition on another region. When a value that no label shows decides where a step goes, name the result in the label, such as "the roster read fails".

The view can also export these:

- `group(vars)` returns the name of a phase. Each chart state gets the color of its group. When the model states behind one chart state are in different groups, that state gets no color.
- `colors` gives each group name a color class.
- `title` is a string that the chart shows at the top.

The command calls `state()` and `group()` at most once for each model state, and `step()` at most once for each step. The chart and the report both use those answers. So make each function depend only on its arguments.

The chart does not draw a step that stays in one label. Split a label when the reader must see such a step.

Aim for about 20 arrows or fewer, because a busier chart is hard to read. First return coarser labels from `state()`. Give one label to values that act the same, and leave out a detail that the reader does not need, such as a call in flight whose return changes nothing. Keep each state of a bug path, and keep each mark. When a merge changes a `breaks` state to `mayBreak`, it hides where a rule breaks. Do not merge two states that break different rules, because the reader then cannot see which rule breaks where. If the chart is still too busy, return `null` from `step()` for the steps that the reader does not need, such as a reset that every state has, or a step whose arrow repeats what other arrows show. Obey these rules when you hide steps:

- Keep each chart state reachable by arrows from a start state.
- Keep at least one arrow out of each chart state that has a step out in the model.
- Hide all the steps of an arrow, or none of them. When you hide only some, its condition gets narrower.
- In the hand-off, say which steps the chart hides.

## Read the report

- In the chart, a state that breaks a rule has the class `breaks`. When only some model states behind it break the rule, it has the class `mayBreak`. The Legend names the rules of each mark. When two rules break, it names both on one mark, so say in the hand-off which state breaks which rule. In a regions chart, a state gets a mark when each combination of region states that includes it can break a rule. When a combination can break a rule and none of its states has a mark, each state in that combination gets a mark.
- TLC goes past a state that breaks a rule, so the chart shows the states after a bug.
- Because TLC goes past bugs, a model with no limit on its states can run without end. Keep the constants small, or add a CONSTRAINT.
- With a VIEW or a SYMMETRY, TLC counts states that it treats as the same as one state, and the chart draws that one state. An arrow can lead to it rather than to the state that the step reaches, and the report says so.
- TLC checks the rules in each state past a CONSTRAINT or an ACTION_CONSTRAINT, but it does not explore that state or check it for deadlock. When TLC's shortest path for a rule ends in such a state, the chart draws that state, and the report gives that path. The chart does not draw the other states past the bound. A deadlock in such a state does not show. TLC also checks the rules after each step that an ACTION_CONSTRAINT excludes, also when it reaches the next state another way. When TLC's shortest path for a rule ends with such a step, the chart draws that step.
- The command checks the rules with TLC on the config as written, with one worker. When a rule breaks, the command removes that rule and runs TLC again, until no rule breaks. After the first break, each run stops at 100,000 distinct states, so that a large model does not run without end. When a run reaches that bound or stops on an error, the report lists the rules that it did not check under "Rules not checked", and the chart does not mark them. A rule that is not checked can hold or break. To check it, remove the rules that break from the config, or make the model smaller. The bound adds a module that changes TLC's order of the variables, so for a property TLC can find a different counterexample than a run without the bound.
- `tlc.out` is what TLC printed on the config as written. When the chart does not show the bug path of a rule that breaks, `tlc-RULE.out` is what TLC printed for the run that found it. When TLC repeats its first warning, plain TLC prints it twice, but `tlc.out` shows it once, because TLC leaves the second copy out of the output that this command reads. That happens only when Java runs with `-XX:+UseParallelGC`, since otherwise TLC's first warning is its advice to pass that flag, which it prints once.

## Lean 4 workflow

One command elaborates `FILE.lean` once and writes up to four files into `--out`:

- `lemmas.mmd` is the theorem dependency flowchart (`flowchart TD`), capped at 60 nodes. By default, each lemma leads with its docstring summary, clipped on word or clause boundaries, above its short name. The legend says `Arrows mean uses`. Solid edges cross compiler auxiliaries only. Dotted `via def` edges cross user definitions, opaques, or inductives. Thick edges trace the shortest unproven paths.
- `proof.mmd` is the proof tree (`flowchart TD`), written when the theorem has tactic steps and capped at 40 blocks. By default, boxes omit type and binder preambles and omit raw tactic scripts. They translate standard Lean case tags (`mp`, `mpr`, `inl`, `inr`, `zero`, `succ`, `nil`, `cons`, `true`, `false`) into plain English, strip repeated parent prefixes such as `mp.` from nested splits, and show claims, new local assumptions, invoked lemmas, and outcomes (`Proven`, `Unproven gap (sorry)`, `Failing step`, `Depends on unproven gap`). Pass `--tactics` to show raw tactic lines inside boxes.
- `report.md` is the audit verdict, shortest unproven paths, full axiom list, untruncated hypotheses, goals, tactic scripts per block, lemma statements, and Lean diagnostics scoped to the target theorem.
- `facts.json` is versioned JSON (`format: 1`) written by `scripts/lean/Extract.lean`.

For a reader who is not a Lean author, lead with `lemmas.mmd` and treat `proof.mmd` as an optional drill-down. Put plain-English titles, claim summaries, group names, and branch descriptions in a `--view FILE` module:

- `title` is a string, or `{ lemmas?: string, proof?: string }`.
- `lemma(info)` returns a plain-English string, `{ label, group?, hide? }`, `null` to hide a clean low-level lemma, or `undefined`.
- `group(info)` returns a plain-English subgraph title, `null`, or `undefined`.
- `branch(info)` returns a plain-English string or `{ label, detail? }` for a proof-tree node. `info` carries stable `id` (`"root"`, `"root.0"`, and so on), `goal`, `newHyps`, `tactics`, `lemmas`, `status`, `caseTag`, `rawCaseTag`, `depth`, `isRoot`, `isLeaf`, and `times`. When `times > 1` folds branches with different goals, `info.goal` is `""` and `info.newHyps` is empty.
- `caseLabel(tag, info)` returns a plain-English edge label for a split branch, or `undefined`.

The compiler enforces these limits. A view cannot hide the target theorem, any node with `sorry`, any node with a failing step, any custom axiom, any native computation node, or any lemma that depends on an unproven gap or axiom. Trying to hide one exits 2. A view cannot change trust classes or turn an unproven branch green. Status classes, red or amber shapes, thick edges, and trust badges always come from Lean facts. When a view hides a clean supporting lemma, the compiler bridges transitive dependency edges across it, keeps every axiom so the drawn set still matches `Lean.collectAxioms`, and notes the hidden count in the chart legend and in `report.md`. Say in the hand-off which supporting lemmas the view hides.

Exit codes for a Lean run:

- Exit `0` means a closed proof resting on `propext`, `Classical.choice`, and `Quot.sound` at most.
- Exit `1` means an audit finding: `sorry`, a failing step in the target theorem, an open goal, unchecked native code such as `native_decide` or `Lean.ofReduceBool`, or a custom axiom.
- Exit `2` means invalid arguments, a bad `--view` export or a soundness violation, an unsupported Lean pin, a `module` header, a missing or ambiguous theorem, or a hard invariant failure.
- Exit `130` or `143` means `SIGINT` or `SIGTERM` stopped the run, killed the worker process group, and wrote nothing.

Lean charts explain a proof. They do not replace a standalone build or an axiom check outside this command.

## Show the chart

Show `chart.mmd` for TLA+, or `lemmas.mmd` and `proof.mmd` for Lean 4, to the user as `mermaid` code blocks. For a reader who is not a Lean author, lead with `lemmas.mmd`. For TLA+, the chart has a budget of 500 states, counted by TLC on the config as written. Above that, the chart draws only the paths to the rules that break, and when no rule breaks, the command writes no `chart.mmd`. It still checks each rule, and the report gives the state count and each bug path. To see the whole graph, make the model smaller.

Give the complete fenced Mermaid text even when the terminal cannot render it. The user can paste it into Obsidian, which renders Mermaid. Pele-specific styling can differ there; embedding the SVG preserves its appearance. Do not claim native Devin CLI inline rendering.

Render charts with Pele. When the user asks for an image, or a chart is too large to read as text, follow `references/render.md`. Do not use a different renderer unless the user asks for it.

## Hand off

Give each chart and its Mermaid text to the person who must decide. For TLA+, add one line for each bug: the rule, the reader's sentence for that rule, and the path as the report numbers it. Say what the model leaves out. For Lean 4, lead with the plain-English lemma chart, include `proof.mmd` as an optional drill-down, list each unproven path and the exit verdict from `report.md`, and note any supporting lemmas hidden by `--view`. Give the command that makes the files again, with a new `--out` folder.

When a TLA+ model describes code, replay each bug path against the real code, as a test or a live repro, one step for each action. If a bug does not occur, think that the model is wrong until you show that it is not.
