// tier-gate.test.js - node --test consonance/hooks/tier-gate.test.js   (D688, the tier gate)
//
// The rule (decide) is tested as a pure function on packet text; the hook is run as it is installed (a child process reading the payload on stdin),
// against real files in temp dirs and a real git repo for the commit path. The ledger goes to a temp CONSONANCE_DATA.
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const HOOK = path.join(__dirname, 'tier-gate.js');
const G = require('./tier-gate.js');

const OS_TMP = process.env.CONSONANCE_OS_TMP || os.tmpdir();
const tmp = (p) => require('../tools/scratch.js').mkdtemp(p, OS_TMP);
const git = (cwd, ...args) => {
  const r = spawnSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'init.defaultBranch=main', '-c', 'core.autocrlf=false', ...args], { cwd, encoding: 'utf8', windowsHide: true });
  if (r.status !== 0) throw new Error(`git ${args.join(' ')}: ${r.stderr}`);
  return r.stdout;
};

const NAME = 'packet_room_thing_2026-12-02.md';
const tier = (t, seen, cheap) => `TIER: ${t} — seen at once: ${seen}; cheap to undo: ${cheap}`;
const packet = (tierLine, body = '') => `# Packet: a thing (D, 2026-12-02)\n\n${tierLine}\n\n**His words:**\n- 10:32: "make it so"\n\n## What to build\n${body}\n`;
const JUST = tier('just do it', 'yes', 'yes'), CHECK = tier('check it', 'yes', 'yes'), PROVE = tier('prove it', 'no', 'yes');

// ── the rule, on text ───────────────────────────────────────────────────────────────────────────────────────────────

test('a packet without a TIER line is refused, and the reason gives the line it needs', () => {
  const d = G.decide(packet('', '- draw the road'), { name: NAME });
  assert.strictEqual(d.decision, 'deny');
  assert.match(d.reason, /TIER: just do it \| check it \| prove it/);
});

test('a TIER line in the wrong form is refused, quoting the line', () => {
  const d = G.decide(packet('TIER: quick', '- draw the road'), { name: NAME });
  assert.strictEqual(d.decision, 'deny');
  assert.match(d.reason, /TIER: quick/);
});

test('a TIER line far below the top does not count as near the top', () => {
  const filler = Array.from({ length: 30 }, (_, i) => `- step ${i}`).join('\n');
  const d = G.decide(`# Packet\n\n${filler}\n\n${JUST}\n`, { name: NAME });
  assert.strictEqual(d.decision, 'deny');
});

test('a just-do-it packet with a check set is refused, with the line that tripped it', () => {
  const d = G.decide(packet(JUST, '- draw the road\n- check set: five tracks at three sizes'), { name: NAME });
  assert.strictEqual(d.decision, 'deny');
  assert.match(d.reason, /check set: five tracks at three sizes/);
});

test('a just-do-it packet is refused for each heavy check: a picture round, mutants, a full suite, a wait on a review', () => {
  for (const line of [
    '- send the pictures to the librarian before him',
    '- run the mutation harness on the file',
    '- the full suite with TAP',
    '- wait for the review before the next step',
  ]) {
    const d = G.decide(packet(JUST, `- draw the road\n${line}`), { name: NAME });
    assert.strictEqual(d.decision, 'deny', line);
    assert.ok(d.reason.includes(line.slice(2)), line);
  }
});

test('a just-do-it packet that says it carries no check set, or quotes his words about suites, is allowed', () => {
  const body = '- draw the road; no check set, no mutants, no full suite\n- his words: "not wait hours for the full suite"';
  assert.strictEqual(G.decide(packet(JUST, body), { name: NAME }).decision, 'allow');
  const quoted = '- draw the road\n- his 10:32: "we ran the full suite and a check set every time and it took hours"';
  assert.strictEqual(G.decide(packet(JUST, quoted), { name: NAME }).decision, 'allow');
  assert.strictEqual(G.decide(packet(JUST, '- draw the road\n- we ran the full suite every time'), { name: NAME }).decision, 'deny');
});

test('the landing\'s own suite is not this lap\'s check: "the whole suite once at the landing" is allowed in just do it and check it', () => {
  const line = '- Touched tests only; the whole suite once at the landing.';
  assert.strictEqual(G.decide(packet(JUST, '- draw the road\n' + line), { name: NAME }).decision, 'allow');
  assert.strictEqual(G.decide(packet(CHECK, '- run a.test.js\n' + line), { name: NAME }).decision, 'allow');
  assert.strictEqual(G.decide(packet(JUST, '- The whole suite has not run on 0dfbee3.'), { name: NAME }).decision, 'allow');
  assert.strictEqual(G.decide(packet(JUST, '- then the whole suite on the tip'), { name: NAME }).decision, 'deny');
});

test('a clause wrapped across a line break is read whole: "the whole suite once at the / landing" is allowed', () => {
  assert.strictEqual(G.decide(packet(JUST, '- draw the road\nTouched tests only; the whole suite once at the\nlanding.'), { name: NAME }).decision, 'allow');
});

test('a check-it packet\'s rows taken from a reader\'s hand-back evidence do not count as test files it runs', () => {
  const body = '- run a.test.js and b.test.js\n- rows from `handback/p-x_evidence/c-read.test.js` into a.test.js';
  assert.strictEqual(G.decide(packet(CHECK, body), { name: NAME }).decision, 'allow');
});

test('a line that only starts with the word "tier" is not a TIER line', () => {
  const d = G.decide(packet('tier three is a machine path, not a step', '- draw'), { name: NAME });
  assert.match(d.reason, /no TIER line/);
});

test('a prove-it packet with a harness, mutants and the full suite is allowed', () => {
  const body = '- test first\n- the mutation harness that names the file, applied N / caught N\n- the full suite with TAP\n- check set: five tracks';
  assert.strictEqual(G.decide(packet(PROVE, body), { name: NAME }).decision, 'allow');
});

test('a check-it packet may name two touched test files, and is refused at three or with a harness', () => {
  const two = '- run consonance/hooks/a.test.js and consonance/hooks/b.test.js';
  assert.strictEqual(G.decide(packet(CHECK, two), { name: NAME }).decision, 'allow');
  const three = two + ' and consonance/hooks/c.test.js';
  const d3 = G.decide(packet(CHECK, three), { name: NAME });
  assert.strictEqual(d3.decision, 'deny');
  assert.match(d3.reason, /c\.test\.js/);
  const harness = G.decide(packet(CHECK, '- run a.test.js\n- run the mutant harness for it'), { name: NAME });
  assert.strictEqual(harness.decision, 'deny');
  assert.match(harness.reason, /mutant harness/);
  const plain = G.decide(packet(CHECK, '- run a.test.js\n- then the export harness over it'), { name: NAME });
  assert.strictEqual(plain.decision, 'deny');
  assert.match(plain.reason, /a harness/);
});

test('a mistake not seen at once, or not cheap to undo, makes it prove it: a lower tier with a "no" is refused', () => {
  for (const t of [tier('just do it', 'no', 'yes'), tier('check it', 'yes', 'no')]) {
    const d = G.decide(packet(t, '- draw'), { name: NAME });
    assert.strictEqual(d.decision, 'deny', t);
    assert.match(d.reason, /prove it/);
  }
});

test('prove it by default is refused: seen at once and cheap to undo raises only after a miss, in an Amended section', () => {
  const d = G.decide(packet(tier('prove it', 'yes', 'yes'), '- draw'), { name: NAME });
  assert.strictEqual(d.decision, 'deny');
  assert.match(d.reason, /Amended/);
});

test('prove it with "yes; yes" is allowed when it names its prove-it category, and refused when the name is not one (ruled 11:0x)', () => {
  for (const cat of ['install', 'a gate', 'push, release', 'stored data']) {
    // Amended 11:4x: naming the release category makes it a release packet, which names its review (the review net), so that case carries one
    const review = /release/.test(cat) ? '\nREVIEW: exo_memory/handback/p-review-B_2026-12-02.md — the just-do-it and check-it diffs since 0.4.43' : '';
    const d = G.decide(packet(`TIER: prove it (${cat}) — seen at once: yes; cheap to undo: yes`, '- the mutation harness' + review), { name: NAME });
    assert.strictEqual(d.decision, 'allow', cat);
    assert.strictEqual(d.tier, 'prove it', cat);
  }
  const vague = G.decide(packet('TIER: prove it (to be safe) — seen at once: yes; cheap to undo: yes', '- draw'), { name: NAME });
  assert.strictEqual(vague.decision, 'deny');
  assert.match(vague.reason, /to be safe/);
  assert.match(vague.reason, /export, geometry, stored data, install, push, release, credentials, concurrency, a gate/);
});

test('an Amended section that says what went wrong may raise the tier, and its heavier checks are allowed', () => {
  const text = packet(JUST, '- draw the road') +
    '\n## Amended (10:50)\n' + tier('prove it', 'yes', 'yes') +
    '\nWhat went wrong: the drawing crossed itself on [T2], unseen until he streamed it.\n- the mutation harness on the renderer\n- the full suite\n';
  assert.strictEqual(G.decide(text, { name: NAME }).decision, 'allow');
});

test('an Amended raise that does not say what went wrong is refused', () => {
  const text = packet(JUST, '- draw the road') + '\n## Amended\n' + tier('prove it', 'yes', 'yes') + '\n';
  const d = G.decide(text, { name: NAME });
  assert.strictEqual(d.decision, 'deny');
  assert.match(d.reason, /what went wrong/);
});

test('an Amended cut-down to just do it is checked as just do it: a check set left in the body is refused', () => {
  const text = packet(tier('prove it', 'no', 'yes'), '- check set: five tracks') +
    '\n## Amended\n' + JUST + '\nWhat went wrong: hours on a visible drawing.\n';
  const d = G.decide(text, { name: NAME });
  assert.strictEqual(d.decision, 'deny');
  assert.match(d.reason, /check set: five tracks/);
});

test('an Amended section may not lower the tier while it says a mistake is not seen at once', () => {
  const text = packet(tier('prove it', 'no', 'yes'), '- draw') + '\n## Amended\n' + tier('just do it', 'no', 'yes') + '\nWhat went wrong: too slow.\n';
  const d = G.decide(text, { name: NAME });
  assert.strictEqual(d.decision, 'deny');
  assert.match(d.reason, /lowers the tier/);
});

test('a cut-down to just do it that strikes its old heavy steps through is allowed', () => {
  const text = packet(tier('prove it', 'no', 'yes'), '- draw the road\n- ~~check set: five tracks at three sizes~~\n- ~~pictures to the librarian before him~~') +
    '\n## Amended (10:32)\n' + JUST + '\nWhat went wrong: hours of checks on a drawing he checks by eye in seconds.\n';
  assert.strictEqual(G.decide(text, { name: NAME }).decision, 'allow');
  assert.match(G.decide(text.replace('~~check set: five tracks at three sizes~~', 'check set: five tracks at three sizes'), { name: NAME }).reason, /struck through/);
});

test('a packet dated before the gate is not held to it', () => {
  assert.strictEqual(G.decide(packet('', '- check set'), { name: 'packet_old_2026-11-30.md' }).decision, 'allow');
});

test('the room\'s own D688 packet passes its gate', () => {
  const p = path.join(__dirname, '..', '..', 'exo_memory', 'loop', 'packet_room_tier_gate_2026-12-02.md');
  assert.strictEqual(G.decide(fs.readFileSync(p, 'utf8'), { name: path.basename(p) }).decision, 'allow');
});

// ── Amended 11:4x: under-tiering, the override, the review net ────────────────────────────────────────────────────

test('under-tiering is refused: a just-do-it or check-it packet whose named files or subject touch a prove-it area, with the area named', () => {
  const exp = G.decide(packet(JUST, '- change src/export/trackfiles.js so the outline is drawn'), { name: NAME });
  assert.strictEqual(exp.decision, 'deny');
  assert.match(exp.reason, /src\/export\//);
  const hook = G.decide(packet(CHECK, '- edit consonance/hooks/tier-gate.js and run tier-gate.test.js'), { name: NAME });
  assert.strictEqual(hook.decision, 'deny');
  assert.match(hook.reason, /a hook or gate/);
  const subj = G.decide(`# Packet: install the overlay on his machine (D, 2026-12-02)\n\n${JUST}\n\n- copy it over\n`, { name: NAME });
  assert.strictEqual(subj.decision, 'deny');
  assert.match(subj.reason, /install/);
  for (const [area, line] of [['src/core/', '- touch src/core/doc.js'], ['a saved-track format', '- add a field to the saved track format'],
    ['a hook or gate', '- edit consonance/hooks/sessionstart-pinned.js so it reads one more line'],
    ['credentials', '- read the key from .env']]) {
    const d = G.decide(packet(JUST, line), { name: NAME });
    assert.strictEqual(d.decision, 'deny', area);
    assert.ok(d.reason.includes(area), `${area} named in: ${d.reason.split('\n')[0]}`);
  }
});

test('a prove-it area only cited, or named as not touched, is not under-tiering: a path:line citation, a BASE line, a "do not touch"', () => {
  for (const body of ['- CM reads the sizes the app writes (src/export/trackfiles.js:179-194)', 'BASE: C:/t180 2406936 (src/export/layouts.js:76-77)',
    'SOURCES: src/core/doc.js and consonance/hooks/sessionstart-pinned.js (read this turn)',
    '- do not touch src/core/ or consonance/hooks/', '- the overlay only; "push it to install" were his words']) {
    assert.strictEqual(G.decide(packet(CHECK, body), { name: NAME }).decision, 'allow', body);
  }
  assert.strictEqual(G.decide(packet(PROVE, '- change src/export/trackfiles.js'), { name: NAME }).decision, 'allow', 'prove it may touch anything');
});

test('this is wrong, found by calibration: a title that only dates the work by an install, and a saved track used as an input, are not under-tiering', () => {
  // packet_t180_theme_colours_A_2026-11-26.md: "Packet L244 (pane A; on L): per-theme handle colours, after the install"
  const title = `# Packet L244 (pane A; on L): per-theme handle colours, after the install\n\n${JUST}\n\n- the handles take the theme's colour\n`;
  assert.strictEqual(G.decide(title, { name: NAME }).decision, 'allow');
  // packet_t180_undo_ghost_A / pickup_on_D: a saved track named as the input, or its format's version said, is not a change to the format
  for (const body of ['- open his `%APPDATA%\\com.t180\\tracks\\s.t180b.core` and take two pictures', '- a track saved on L is `t180b.core/7`; open it and look']) {
    assert.strictEqual(G.decide(packet(JUST, body), { name: NAME }).decision, 'allow', body);
  }
  assert.strictEqual(G.decide(`# Packet: install the overlay (D)\n\n${JUST}\n`, { name: NAME }).decision, 'deny', 'an install that is the subject is still refused');
});

test('the Amended override allows under-tiering only for the area it names, and only with both reasons', () => {
  const touch = '- change src/export/trackfiles.js so the outline is drawn';
  const ok = `${packet(JUST, touch)}\n## Amended 12:0x\nTOUCHES: src/export/ — seen at once: the outline shows in CM on the next open; cheap to undo: one file, reverted with git\n`;
  assert.strictEqual(G.decide(ok, { name: NAME }).decision, 'allow');
  const other = `${packet(JUST, touch)}\n## Amended 12:0x\nTOUCHES: install — seen at once: yes it is; cheap to undo: one file\n`;
  const d = G.decide(other, { name: NAME });
  assert.strictEqual(d.decision, 'deny', 'an override for another area does not cover src/export/');
  assert.match(d.reason, /TOUCHES: src\/export\//, 'the refusal gives the override line to write');
  const bare = `${packet(JUST, touch)}\n## Amended 12:0x\nTOUCHES: src/export/ — seen at once: no; cheap to undo: yes\n`;
  assert.strictEqual(G.decide(bare, { name: NAME }).decision, 'deny', 'a "no" is not a reason it is visible');
  const top = `${packet(JUST, touch)}\nTOUCHES: src/export/ — seen at once: the outline shows in CM; cheap to undo: one file\n`;
  assert.strictEqual(G.decide(top, { name: NAME }).decision, 'deny', 'outside an Amended section it is no override');
});

test('a release packet without its review of the just-do-it and check-it diffs is refused; naming it is allowed (COMMITTEE.md:103)', () => {
  const rel = (extra = '') => `# Packet: release 0.4.44 (L, 2026-12-02)\n\n${tier('prove it (release)', 'yes', 'yes')}\n\n- build, sign, publish\n${extra}`;
  const d = G.decide(rel(), { name: NAME });
  assert.strictEqual(d.decision, 'deny');
  assert.match(d.reason, /REVIEW:/);
  assert.strictEqual(G.decide(rel('REVIEW: exo_memory/handback/p-review-B_2026-12-02.md — the just-do-it and check-it diffs since 0.4.43\n'), { name: NAME }).decision, 'allow');
  assert.strictEqual(G.decide(rel('REVIEW: exo_memory/handback/p-review-B_2026-12-02.md\n'), { name: NAME }).decision, 'deny', 'a review with no "since" does not say what it covered');
  const byCat = `# Packet: ship it\n\n${tier('prove it (push, release)', 'yes', 'yes')}\n`;
  assert.strictEqual(G.decide(byCat, { name: NAME }).decision, 'deny', 'a TIER line naming the release category makes it a release packet');
  const notRel = `# Packet: why CI is red on every release\n\n${tier('prove it', 'no', 'yes')}\n`;
  assert.strictEqual(G.decide(notRel, { name: NAME }).decision, 'allow', 'a title that only mentions releases is not a release');
});

test('the room\'s D689 packet passes its gate', () => {
  const p = path.join(__dirname, '..', '..', 'exo_memory', 'loop', 'packet_room_pinned_carry_2026-12-02.md');
  assert.strictEqual(G.decide(fs.readFileSync(p, 'utf8'), { name: path.basename(p) }).decision, 'allow');
});

// ── the hook, as installed ─────────────────────────────────────────────────────────────────────────────────────────

function runHook(payload, data) {
  const r = spawnSync(process.execPath, [HOOK], {
    input: typeof payload === 'string' ? payload : JSON.stringify(payload),
    encoding: 'utf8', windowsHide: true, env: { ...process.env, CONSONANCE_DATA: data },
  });
  assert.strictEqual(r.status, 0, r.stderr);
  return r.stdout ? JSON.parse(r.stdout) : null;
}
const denied = (out) => !!(out && out.hookSpecificOutput && out.hookSpecificOutput.permissionDecision === 'deny');
function loopDir() { const root = tmp('tg-'); const loop = path.join(root, 'exo_memory', 'loop'); fs.mkdirSync(loop, { recursive: true }); return { root, loop }; }

test('the hook denies a Write of a packet without TIER, and allows one with it', () => {
  const { root, loop } = loopDir();
  const file = path.join(loop, NAME);
  const no = runHook({ tool_name: 'Write', tool_input: { file_path: file, content: packet('', '- draw') } }, root);
  assert.ok(denied(no));
  assert.match(no.hookSpecificOutput.permissionDecisionReason, /TIER/);
  assert.strictEqual(runHook({ tool_name: 'Write', tool_input: { file_path: file, content: packet(JUST, '- draw') } }, root), null);
  const rows = fs.readFileSync(path.join(root, 'tier-gate.jsonl'), 'utf8').trim().split('\n').map(JSON.parse);
  assert.deepStrictEqual(rows.map((r) => r.decision), ['deny', 'allow']);
});

test('the hook leaves every other file alone', () => {
  const { root } = loopDir();
  assert.strictEqual(runHook({ tool_name: 'Write', tool_input: { file_path: path.join(root, 'notes.md'), content: '- check set' } }, root), null);
  assert.strictEqual(runHook({ tool_name: 'Write', tool_input: { file_path: path.join(root, 'exo_memory', 'handback', NAME), content: 'x' } }, root), null);
});

test('the hook judges an Edit by the file it would leave: removing the TIER line is refused', () => {
  const { root, loop } = loopDir();
  const file = path.join(loop, NAME);
  fs.writeFileSync(file, packet(JUST, '- draw'));
  const out = runHook({ tool_name: 'Edit', tool_input: { file_path: file, old_string: JUST + '\n', new_string: '' } }, root);
  assert.ok(denied(out));
  assert.strictEqual(runHook({ tool_name: 'Edit', tool_input: { file_path: file, old_string: '- draw', new_string: '- draw the road' } }, root), null);
});

test('the hook fails open: an unreadable payload, an Edit of a missing file, an Edit whose old text is not there', () => {
  const { root, loop } = loopDir();
  assert.strictEqual(runHook('not json', root), null);
  assert.strictEqual(runHook({ tool_name: 'Edit', tool_input: { file_path: path.join(loop, 'packet_gone_2026-12-02.md'), old_string: 'a', new_string: 'b' } }, root), null);
  const file = path.join(loop, NAME);
  fs.writeFileSync(file, packet('', '- draw'));
  assert.strictEqual(runHook({ tool_name: 'Edit', tool_input: { file_path: file, old_string: 'nowhere', new_string: 'b' } }, root), null);
  assert.strictEqual(runHook({ tool_name: 'Write', tool_input: { file_path: file, content: 42 } }, root), null);
});

test('the hook denies a git commit that carries a packet without TIER, and allows other commits', () => {
  const root = tmp('tgc-'), loop = path.join(root, 'exo_memory', 'loop');
  git(root, 'init', '-q'); fs.mkdirSync(loop, { recursive: true });
  fs.writeFileSync(path.join(root, 'a.txt'), 'a'); git(root, 'add', 'a.txt'); git(root, 'commit', '-q', '-m', 'a');
  fs.writeFileSync(path.join(loop, NAME), packet('', '- draw'));
  const rel = `exo_memory/loop/${NAME}`;
  const named = runHook({ tool_name: 'Bash', cwd: root, tool_input: { command: `git add ${rel} && git commit -q -F msg.txt -- ${rel}` } }, root);
  assert.ok(denied(named), 'named path');
  assert.match(named.hookSpecificOutput.permissionDecisionReason, new RegExp(NAME));
  git(root, 'add', rel);
  assert.ok(denied(runHook({ tool_name: 'Bash', cwd: root, tool_input: { command: 'git commit -q -m x' } }, root)), 'staged');
  assert.ok(denied(runHook({ tool_name: 'PowerShell', cwd: os.tmpdir(), tool_input: { command: `git -C ${root} commit -q -m x` } }, root)), 'git -C');
  git(root, 'reset', '-q');
  fs.writeFileSync(path.join(root, 'b.txt'), 'b');
  assert.strictEqual(runHook({ tool_name: 'Bash', cwd: root, tool_input: { command: 'git commit -q -m b -- b.txt' } }, root), null, 'not a packet');
  assert.strictEqual(runHook({ tool_name: 'Bash', cwd: root, tool_input: { command: 'git status' } }, root), null, 'not a commit');
  fs.writeFileSync(path.join(loop, NAME), packet(PROVE, '- the full suite'));
  assert.strictEqual(runHook({ tool_name: 'Bash', cwd: root, tool_input: { command: `git commit -q -m p -- ${rel}` } }, root), null, 'a good packet');
});

test('the hook does not judge a packet named on a commit that leaves it unchanged', () => {
  const root = tmp('tgu-'), loop = path.join(root, 'exo_memory', 'loop'), rel = `exo_memory/loop/${NAME}`;
  git(root, 'init', '-q'); fs.mkdirSync(loop, { recursive: true });
  fs.writeFileSync(path.join(loop, NAME), packet('', '- draw'));   // committed before the gate was installed
  git(root, 'add', rel); git(root, 'commit', '-q', '-m', 'old');
  fs.writeFileSync(path.join(root, 'b.txt'), 'b'); git(root, 'add', 'b.txt');
  assert.strictEqual(runHook({ tool_name: 'Bash', cwd: root, tool_input: { command: `git commit -q -m b -- b.txt ${rel}` } }, root), null);
});
