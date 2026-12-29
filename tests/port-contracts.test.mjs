import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, readdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = (path) => readFileSync(join(root, path), 'utf8');
const header = 'ts\tphase\tdecision\twhy\tevidence\tresult\n';
function disposable(action) {
  const dir = mkdtempSync(join(tmpdir(), 'pstack-port-contract-'));
  try { action(dir); } finally { rmSync(dir, { recursive: true, force: true }); }
}
function append(file, cells = ['phase', 'decision', 'why', 'evidence', 'result']) {
  const result = spawnSync('bash', [join(root, 'skills/show-me-your-work/scripts/log.sh'), file, ...cells], { encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  return readFileSync(file, 'utf8');
}

test('log helper creates missing and empty logs with exactly one header', () => disposable((dir) => {
  for (const state of ['missing', 'empty']) {
    const file = join(dir, state, 'decisions.tsv');
    if (state === 'empty') {
      const empty = join(dir, 'empty.tsv');
      writeFileSync(empty, '');
      assert.ok(append(empty).startsWith(header));
      assert.equal(append(empty).split(header).length - 1, 1);
    } else {
      assert.ok(append(file).startsWith(header));
      assert.equal(append(file).split(header).length - 1, 1);
    }
  }
}));

test('log appends preserve historical bytes, including an existing headerless log', () => disposable((dir) => {
  for (const prior of [header + 'old\trow\tkept\twhy\tproof\tPASS\n', 'historical bytes without a header\n']) {
    const file = join(dir, 'existing.tsv');
    writeFileSync(file, prior);
    const after = append(file);
    assert.ok(after.startsWith(prior));
    assert.equal(after.slice(prior.length).trimEnd().split('\t').length, 6);
    assert.equal(after.split('\n').length, prior.split('\n').length + 1);
  }
}));

test('log subprocess sanitizes all cells and protects formula prefixes', () => disposable((dir) => {
  const result = append(join(dir, 'log.tsv'), ['=SUM(A1)', '+command', '-2', '@evil\tline\nnext\rend', 'plain\tvalue']);
  const lines = result.trimEnd().split('\n');
  assert.equal(lines.length, 2);
  const cells = lines[1].split('\t');
  assert.equal(cells.length, 6);
  assert.match(cells[0], /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/);
  assert.deepEqual(cells.slice(1), ["'=SUM(A1)", "'+command", "'-2", "'@evil line next end", 'plain value']);
}));

test('interleaved run documentation assigns boundaries and supersedes history', () => {
  const text = read('skills/show-me-your-work/SKILL.md');
  for (const pattern of [/one conversation, including later turns and compaction/, /pickup, replacement agent, or new chat starts a new run/, /start` row naming the run and the prior row range it did not write/, /returning after another run's segment/, /Audit only this run's stretches/, /never edit or delete history/i, /superseding/]) assert.match(text, pattern);
});

test('portable skills retain user activation and numeric principle model activation', () => {
  for (const name of ['statechart', 'correct', 'benchmark-checklist', 'ketchup', 'in-your-own-words', 'sharpen', 'reframe', 'no-prose', 'create-formal-verification-skill', 'maintain-formal-verification-skill', 'control-ui', 'control-cli', 'design-principles', 'project-goals', 'empirical-research']) {
    const text = read(`skills/${name}/SKILL.md`);
    assert.match(text, new RegExp(`^name: ${name}$`, 'm'));
    assert.match(text, /triggers:\n  - user/);
  }
  assert.match(read('skills/principle-explain-the-number/SKILL.md'), /triggers:\n  - model/);
  assert.match(read('skills/poteto-mode/references/principles.md'), /principle-explain-the-number/);
});

test('benchmark contract covers all seven checks and rejects misleading comparisons', () => {
  const text = read('skills/benchmark-checklist/SKILL.md');
  assert.deepEqual([...text.matchAll(/^(\d)\. \*\*/gm)].map((match) => Number(match[1])), [1, 2, 3, 4, 5, 6, 7]);
  for (const pattern of [/limiter/, /production/, /limits/, /outputs are correct/, /at least 5 times/, /alternate the sides/, /median and the range/, /gap smaller than the run-to-run variation as no measurable difference/, /end-to-end/, /work ran inside the timed region/, /no-op/, /do not pick a winner/, /inconclusive/, /ballpark the user asked for, one run/, /Still check questions 4 and 7/, /uname -s/, /command -v/, /macOS/, /evidence limitation/]) assert.match(text, pattern);
});

test('correct contract requires real repeated evidence and historical rejection proof', () => disposable((dir) => {
  const text = read('skills/correct/SKILL.md');
  for (const pattern of [/happened twice/, /architecture/, /types/, /lint or CI/, /Test the behavior/, /docs or agent rules last/, /fails on a real past mistake/, /pairs each rule with what enforces it/, /Human approval/, /evidence gaps/]) assert.match(text, pattern);
  const git = (...args) => {
    const result = spawnSync('git', ['-C', dir, ...args], { encoding: 'utf8', env: { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1' } });
    assert.equal(result.status, 0, result.stderr);
    return result.stdout.trim();
  };
  git('init', '-q');
  git('config', 'user.name', 'Port contract fixture');
  git('config', 'user.email', 'fixture@example.invalid');
  const historical = [];
  for (const occurrence of [1, 2]) {
    writeFileSync(join(dir, 'consumer.js'), `import state from './internal/state.js';\n// occurrence ${occurrence}\n`);
    git('add', 'consumer.js'); git('commit', '-qm', `repeat unsupported import ${occurrence}`);
    historical.push(git('rev-parse', 'HEAD'));
  }
  writeFileSync(join(dir, 'check-imports.mjs'), `import {readFileSync} from 'node:fs';\nconst source=readFileSync(process.argv[2],'utf8');\nif (/from ['"]\\.\\/internal\\//.test(source)) { console.error('Use the public state API'); process.exit(1); }\n`);
  for (const sha of historical) {
    writeFileSync(join(dir, 'historical.js'), git('show', `${sha}:consumer.js`));
    const bad = spawnSync(process.execPath, [join(dir, 'check-imports.mjs'), join(dir, 'historical.js')], { encoding: 'utf8' });
    assert.equal(bad.status, 1); assert.match(bad.stderr, /public state API/);
  }
  writeFileSync(join(dir, 'consumer.js'), "import state from './state.js';\n");
  assert.equal(spawnSync(process.execPath, [join(dir, 'check-imports.mjs'), join(dir, 'consumer.js')]).status, 0);
}));

test('fresh-worker and swarm evidence contracts preserve bounded recovery and ownership', () => {
  const delegation = read('skills/poteto-mode/references/delegation.md');
  for (const pattern of [/subsequent queue units, substantive follow-ups, and retries use a fresh worker identity/, /original intent, later directives, prior findings, current workspace state, and verification requirements/, /Same-worker foreground resume.*permission repair or justified costly-state recovery/, /Never replace a writer while it may still own the workspace/, /read_subagent/, /root-owned dispatch/, /same-pin counterpart mapping/, /runtime model metadata/]) assert.match(delegation, pattern);
  const swarm = read('skills/swarm/SKILL.md');
  for (const pattern of [/exact SHAs/, /sample count, sample definition, and execution order/, /Results repeat those identifiers and methodology/, /ISSUES.*every demonstrated issue/, /Reject a result missing required evidence/, /at most one fresh-worker retry/, /second miss stays an evidence gap/, /Never replace an in-flight writer/]) assert.match(swarm, pattern);
});

test('all implementation and panel pins remain matched', () => {
  for (const [alias, pin] of Object.entries({ codex: 'gpt-6-2-sol-medium', opus: 'gpt-6-2-sol-medium', sonnet: 'glm-5-3-flash-high', swe: 'swe', terra: 'gpt-6-1-terra-medium' })) {
    for (const prefix of ['panel', 'poteto-agent']) assert.match(read(`agents/${prefix}-${alias}/AGENT.md`), new RegExp(`^model: ${pin}$`, 'm'));
  }
  assert.match(read('agents/poteto-agent/AGENT.md'), /^model: gpt-6-2-sol-medium$/m);
});

test('0.15.25 port keeps ketchup fallback and reasoning-style principles', () => {
  const ketchup = read('skills/ketchup/SKILL.md');
  assert.match(ketchup, /help them understand each change/);
  assert.match(ketchup, /action items as plain bullets/);
  assert.match(ketchup, /When rendering is unavailable/);
  assert.doesNotMatch(ketchup, /\/visualize/);
  assert.doesNotMatch(read('skills/principle-attack-the-premise/SKILL.md'), /census/);
  assert.match(read('skills/principle-fix-root-causes/SKILL.md'), /A guard is a fix only when the state it handles is legitimate/);
  assert.doesNotMatch(read('skills/principle-test-behavior-not-implementation/SKILL.md'), /every imported function/);
  for (const name of ['principle-attack-the-premise', 'principle-fix-root-causes', 'principle-make-operations-idempotent', 'principle-test-behavior-not-implementation']) {
    assert.match(read(`skills/${name}/SKILL.md`), /triggers:\n  - model/);
  }
});

test('every skill is named after its folder', () => {
  for (const name of readdirSync(join(root, 'skills'))) {
    assert.match(read(`skills/${name}/SKILL.md`), new RegExp(`^---\\n(?:[^\\n]*\\n)*?name: ${name}\\n`), name);
  }
});

test('0.15.42 port keeps a short why, one how pass, and traced playbooks', () => {
  const why = read('skills/why/SKILL.md');
  const how = read('skills/how/SKILL.md');
  assert.match(why, /Quote what the authors wrote/);
  assert.match(why, /exec` for `git` and `gh`/);
  assert.doesNotMatch(why, /references\/|Datadog|Linear|synthesizer/);
  assert.match(how, /pstack:panel-swe/);
  assert.match(how, /read_subagent/);
  assert.doesNotMatch(how, /how explorer|how explainer|references\//);
  assert.match(read('skills/poteto-mode/SKILL.md'), /Do not route that trace through `\/pstack:how`/);
  assert.match(read('skills/poteto-mode/playbooks/feature.md'), /Trace the affected subsystem/);
  assert.match(read('skills/recall/SKILL.md'), /one investigator `run_subagent` per source/);
  assert.throws(() => read('skills/why/references/epistemics.md'));
  assert.throws(() => read('skills/how/references/explainer-prompt.md'));
});

test('plugin manifest is local-only and current release', () => {
  const manifest = JSON.parse(read('.devin-plugin/plugin.json'));
  assert.deepEqual(manifest.platforms, ['local']);
  assert.equal(manifest.version, '0.16.0');
});

test('0.14.0 port ships Lean 4 statechart without dropping TLA+', () => {
  const skill = read('skills/statechart/SKILL.md');
  assert.match(skill, /^name: statechart$/m);
  assert.match(skill, /triggers:\n  - user/);
  assert.doesNotMatch(skill, /disable-model-invocation/);
  assert.match(skill, /\/pstack:statechart/);
  assert.match(skill, /SPEC\.tla \[--config FILE\]/);
  assert.match(skill, /FILE\.lean THEOREM/);
  assert.match(skill, /--tactics/);
  assert.match(skill, /v4\.34\.1/);
  assert.match(skill, /LEAN_SYSROOT/);
  assert.match(skill, /Ask before installing/);
  assert.match(skill, /the Lean chart was not produced/);
  assert.match(skill, /A TLA\+ run does not need Lean/);
  assert.match(skill, /Do not claim native Devin CLI inline rendering/);
  assert.match(read('skills/statechart/references/render.md'), /\.pele \.sorry rect/);
  assert.match(read('skills/statechart/references/render.md'), /Ask before installation/);
  assert.match(read('skills/poteto-help/SKILL.md'), /Lean 4/);
  assert.match(read('skills/poteto-help/references/recipes.md'), /FILE\.lean THEOREM/);
  assert.match(read('README.md'), /\/pstack:statechart/);
  assert.match(read('docs/usage-guide.md'), /Lean 4/);
  assert.match(read('docs/release-notes.md'), /0\.14\.0/);
});

test('0.16.0 ships community design-principles, project-goals, and empirical-research', () => {
  for (const name of ['design-principles', 'project-goals', 'empirical-research']) {
    const text = read(`skills/${name}/SKILL.md`);
    assert.match(text, new RegExp(`^name: ${name}$`, 'm'));
    assert.match(text, /triggers:\n  - user/);
    assert.match(text, new RegExp(`/pstack:${name}`));
    assert.match(text, /x\.com\/poteto\/status\/2137630422595231887/);
    assert.match(text, /x\.com\/Av1dlive\/status\/2137654159109431348/);
    assert.match(text, /Not official pstack/);
    assert.doesNotMatch(text, /disable-model-invocation/);
    assert.doesNotMatch(text, /\.cursor/);
  }
  const principles = read('skills/design-principles/SKILL.md');
  assert.match(principles, /last 100 commits/);
  assert.match(principles, /never|Do not invent a commit/);
  assert.match(principles, /Approval gate/);
  assert.match(principles, /\.devin\/skills\/design-principles\/SKILL\.md/);
  assert.match(principles, /five of five|five past merged/);
  const goals = read('skills/project-goals/SKILL.md');
  assert.match(goals, /faster or cleaner/);
  assert.match(goals, /Approval gate/);
  assert.match(goals, /\.devin\/skills\/project-goals\/SKILL\.md/);
  assert.match(goals, /principle-explain-the-number/);
  assert.match(goals, /benchmark-checklist/);
  const research = read('skills/empirical-research/SKILL.md');
  assert.match(research, /Three gates/);
  assert.match(research, /design-principles\/SKILL\.md/);
  assert.match(research, /project-goals\/SKILL\.md/);
  assert.match(research, /five of five/);
  assert.match(research, /principle-prove-it-works/);
  assert.match(read('skills/poteto-help/SKILL.md'), /\/pstack:design-principles/);
  assert.match(read('skills/poteto-help/SKILL.md'), /\/pstack:project-goals/);
  assert.match(read('skills/poteto-help/SKILL.md'), /\/pstack:empirical-research/);
  assert.match(read('skills/poteto-help/references/recipes.md'), /\/pstack:design-principles/);
  assert.match(read('skills/poteto-help/references/recipes.md'), /\/pstack:project-goals/);
  assert.match(read('skills/poteto-help/references/recipes.md'), /\/pstack:empirical-research/);
  assert.match(read('README.md'), /\/pstack:design-principles/);
  assert.match(read('docs/usage-guide.md'), /\/pstack:empirical-research/);
  assert.match(read('docs/release-notes.md'), /0\.16\.0/);
  assert.match(read('docs/release-notes.md'), /48 public skills/);
});

test('0.15.0 port ships user-only no-prose and a sized eval', () => {
  const skill = read('skills/no-prose/SKILL.md');
  assert.match(skill, /^name: no-prose$/m);
  assert.match(skill, /triggers:\n  - user/);
  assert.match(skill, /\/pstack:no-prose/);
  assert.match(skill, /principle-encode-lessons-in-structure/);
  assert.match(skill, /Condition A/);
  assert.match(skill, /Condition C/);
  assert.match(skill, /pre-registered prune rule/i);
  assert.match(skill, /agent-transcripts/);
  assert.match(skill, /devin --export/);
  assert.match(skill, /Gemini/);
  assert.match(skill, /\.devin\/rules/);
  assert.doesNotMatch(skill, /disable-model-invocation/);
  assert.doesNotMatch(skill, /claude-opus/);
  const evalPlaybook = read('skills/poteto-mode/playbooks/eval.md');
  for (const pattern of [/Scale the design to the change/, /negative-control/, /ablation/, /k >= 2/, /swap A\/B order/, /verbosity bias/, /promote, trim, or reject/, /pstack:panel-opus/, /pstack:panel-swe/, /Do not add a Gemini seat/, /agent-transcripts/, /devin --export/, /mark the file-open audit unsupported/]) assert.match(evalPlaybook, pattern);
  assert.doesNotMatch(evalPlaybook, /claude-opus|gemini-4/);
  assert.match(read('skills/poteto-help/SKILL.md'), /\/pstack:no-prose/);
  assert.match(read('skills/poteto-help/SKILL.md'), /\/pstack:correct` starts from recurring agent mistakes/);
  assert.match(read('skills/poteto-help/references/recipes.md'), /\/pstack:no-prose/);
  assert.match(read('skills/poteto-help/references/recipes.md'), /\/pstack:reframe/);
  assert.match(read('README.md'), /\/pstack:no-prose/);
  assert.match(read('docs/usage-guide.md'), /\/pstack:no-prose/);
  assert.match(read('docs/release-notes.md'), /0\.15\.0/);
  assert.match(read('docs/release-notes.md'), /48 public skills/);
});

test('0.13.0 port ships user-only reframe', () => {
  const reframe = read('skills/reframe/SKILL.md');
  assert.match(reframe, /^name: reframe$/m);
  assert.match(reframe, /triggers:\n  - user/);
  assert.match(reframe, /permissions:\n  deny:\n    - edit/);
  assert.match(reframe, /\/pstack:reframe/);
  assert.match(reframe, /8 to 12 terms/);
  assert.match(reframe, /two or three problems it could be/);
  assert.match(reframe, /sign that would tell it apart/);
  assert.match(reframe, /webfetch/);
  assert.match(reframe, /Do not start the task/);
  assert.doesNotMatch(reframe, /disable-model-invocation/);
  assert.doesNotMatch(reframe, /\.cursor/);
  assert.match(read('skills/poteto-help/SKILL.md'), /\/pstack:reframe/);
  assert.match(read('skills/poteto-help/references/recipes.md'), /\/pstack:reframe/);
  assert.match(read('README.md'), /\/pstack:reframe/);
  assert.match(read('docs/usage-guide.md'), /\/pstack:reframe/);
  assert.match(read('docs/release-notes.md'), /48 public skills/);
});

test('0.12.0 port ships control adapters and babysit watch-pr wiring', () => {
  for (const name of ['control-ui', 'control-cli']) {
    const text = read(`skills/${name}/SKILL.md`);
    assert.match(text, new RegExp(`^name: ${name}$`, 'm'));
    assert.match(text, /triggers:\n  - user/);
    assert.match(text, /create-verification-skill/);
    assert.match(text, /\.pstack\//);
    assert.match(text, /Devin denies writes outside the workspace/);
    assert.doesNotMatch(text, /verify-this/);
    assert.doesNotMatch(text, /\/tmp\//);
  }
  const controlCli = read('skills/control-cli/SKILL.md');
  assert.match(controlCli, /Minimal Rex Harness/);
  assert.match(controlCli, /Prefer this over tmux/);
  assert.match(controlCli, /rex run --label cli-harness/);
  assert.match(controlCli, /Never `rex kill` a whole user session/);
  assert.match(controlCli, /\.pstack\/cli-harness/);
  assert.match(read('skills/control-ui/SKILL.md'), /\.pstack\/ui-harness/);
  const thermo = read('skills/thermo-nuclear-code-quality-review/SKILL.md');
  assert.match(thermo, /\.pstack\//);
  assert.match(thermo, /Devin denies writes outside the workspace/);
  assert.doesNotMatch(thermo, /\/tmp\//);
  assert.match(read('skills/poteto-mode/references/verification.md'), /Prefer Rex when `rex` reaches a server/);
  const babysitPlaybook = read('skills/poteto-mode/playbooks/babysit.md');
  assert.match(babysitPlaybook, /watch-pr\/watch-pr/);
  assert.match(babysitPlaybook, /--status-only/);
  assert.doesNotMatch(babysitPlaybook, /no bundled watcher/);
  const babysitSkill = read('skills/babysit/SKILL.md');
  assert.match(babysitSkill, /watch-pr\/watch-pr/);
  const delivery = read('skills/poteto-mode/references/delivery-capability.md');
  assert.match(delivery, /watch-pr/);
  assert.doesNotMatch(delivery, /Orchestrate plus Babysit/);
  assert.doesNotMatch(delivery, /Orchestrate with root/);
  assert.doesNotMatch(delivery, /Orchestrate, then Opening/);
});

test('e73df47 port keeps Devin paths, honest tool limits, and local-only reflect edits', () => {
  const sharpen = read('skills/sharpen/SKILL.md');
  assert.match(sharpen, /rewrite my prompt to ask for exactly that/);
  assert.match(sharpen, /prototype any choice an experiment can settle/);
  assert.match(sharpen, /Do not start the task/);
  assert.doesNotMatch(sharpen, /then do the work/);
  const ketchup = read('skills/ketchup/SKILL.md');
  assert.match(ketchup, /permissions:\n  deny:\n    - edit/);
  assert.match(ketchup, /Never cut items or shrink them to stay under a word count/);
  assert.match(ketchup, /Give each item's risk even when it is low/);
  assert.doesNotMatch(ketchup, /well under 150 words, not counting rendered screenshots/);
  for (const name of ['create-formal-verification-skill', 'maintain-formal-verification-skill']) {
    const text = read(`skills/${name}/SKILL.md`);
    assert.match(text, /\.devin\/skills\//);
    assert.match(text, /ask(?:s)? before installing|get the user's approval first/);
    assert.doesNotMatch(text, /\.cursor|disable-model-invocation/);
  }
  assert.match(read('skills/create-formal-verification-skill/SKILL.md'), /TLA\+ is the default/);
  assert.match(read('skills/create-formal-verification-skill/SKILL.md'), /test the real code with generated inputs/);
  const reflect = read('skills/reflect/SKILL.md');
  assert.match(reflect, /Never edit a skill inside an installed plugin/);
  assert.match(reflect, /~\/\.config\/devin\/skills\/<skill>\//);
  assert.match(reflect, /Never open a PR or push/);
  assert.doesNotMatch(reflect, /plugins\/cache/);
  assert.doesNotMatch(read('skills/typescript-best-practices/references/patterns.md'), /as AgentId/);
  for (const cut of ['ketchup-video']) assert.throws(() => read(`skills/${cut}/SKILL.md`));
});

test('0.15.43 port shortens skills and drops reflect reviewers, architect runners, and orchestrate', () => {
  assert.match(read('skills/unslop/SKILL.md'), /14\. A colon goes before a list/);
  assert.match(read('skills/principle-attack-the-premise/SKILL.md'), /triggers:\n  - model/);
  assert.doesNotMatch(read('skills/architect/SKILL.md'), /architect runners|parallel design/);
  assert.match(read('skills/architect/SKILL.md'), /\/pstack:arena/);
  assert.match(read('skills/reflect/SKILL.md'), /Read the whole transcript yourself/);
  assert.doesNotMatch(read('skills/reflect/SKILL.md'), /run_subagent/);
  assert.match(read('skills/poteto-mode/worker.md'), /Locally observed on Devin CLI/);
  assert.match(read('skills/poteto-mode/worker.md'), /WORKER_MD_OK/);
  assert.match(read('skills/poteto-mode/worker.md'), /kickoff file as a platform feature/);
  assert.match(read('skills/poteto-mode/SKILL.md'), /worker\.md before anything else/);
  assert.match(read('skills/poteto-mode/SKILL.md'), /# defaults: 3/);
  assert.match(read('skills/poteto-mode/SKILL.md'), /do not change these pins/);
  assert.doesNotMatch(read('skills/poteto-mode/SKILL.md'), /: `claude-opus-5-5/);
  assert.match(read('skills/figure-it-out/SKILL.md'), /one owner per PR/);
  assert.match(read('skills/setup-pstack/SKILL.md'), /does not write those slugs/);
  assert.match(read('skills/setup-pstack/SKILL.md'), /claude-opus-5-5-xhigh-fast/);
  assert.doesNotMatch(read('skills/setup-pstack/write-models.mjs'), /claude-opus-5-5|claude-fable|gemini-4-carbon/);
  for (const gone of [
    'skills/poteto-mode/playbooks/orchestrate.md',
    'skills/poteto-mode/scripts/check-plan.mjs',
    'skills/reflect/references/synthesizer.md',
    'skills/architect/references/runner-prompt.md',
  ]) {
    assert.throws(() => read(gone), gone);
  }
});
