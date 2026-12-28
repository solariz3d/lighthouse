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
// AMENDED (prove it names what it touches): a new packet is held to that rule whatever date its name carries, so the fixtures' prove-it line names
// a category. The rules these rows test are unchanged.
const JUST = tier('just do it', 'yes', 'yes'), CHECK = tier('check it', 'yes', 'yes'), PROVE = tier('prove it (gate)', 'no', 'yes');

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
  assert.match(vague.reason, /export, geometry, stored data, deletes, install, push, release, credentials, concurrency, a gate/);   // AMENDED: the list gained deletes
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

// ── prove it names what it touches (packets from 2026-12-22) ──────────────────────────────────────────────────────

const NAMED = 'packet_room_thing_2026-12-22.md';
const LIST = 'export, geometry, stored data, deletes, install, push, release, credentials, concurrency, gate';

test('prove it that names nothing from the list is refused, also with a "no" in its answers; the refusal says to write it as check it', () => {
  for (const t of [tier('prove it', 'no', 'yes'), tier('prove it', 'yes', 'no'), tier('prove it', 'no', 'no'), tier('prove it', 'yes', 'yes')]) {
    const d = G.decide(packet(t, '- take the old switch out'), { name: NAMED });
    assert.strictEqual(d.decision, 'deny', t);
    assert.ok(d.reason.includes(LIST), `the list, in: ${d.reason}`);
    assert.match(d.reason, /TIER: check it — /, 'the line to write instead');
    assert.match(d.reason, /Removing code is not on the list/);
  }
});

test('prove it that names what it touches passes whatever its answers: each name on the list, with an article, in the plural, or several joined', () => {
  const review = '\nREVIEW: exo_memory/handback/p-review-B_2026-12-22.md — the just-do-it and check-it diffs since 0.4.43';   // a release names its review
  for (const cat of [...LIST.split(', '), 'a gate', 'gates', 'pushes', 'a delete', 'a credential', 'install, push, gate', 'stored data and deletes', 'export + geometry',
    'a hook', 'hooks', 'a hook or gate', 'push & install', 'install; push', 'stored-data', 'install, push, or gate']) {
    for (const [seen, cheap] of [['no', 'yes'], ['yes', 'yes']]) {
      const d = G.decide(packet(tier(`prove it (${cat})`, seen, cheap), '- the mutation harness' + (/release/.test(cat) ? review : '')), { name: NAMED });
      assert.strictEqual(d.decision, 'allow', `${cat} (${seen}; ${cheap}): ${d.reason}`);
      assert.strictEqual(d.tier, 'prove it', cat);
    }
  }
});

test('a name that is not on the list is refused with the name quoted: removing code, a sentence that holds a list word, empty brackets, brackets holding only a separator, one bad name among good', () => {
  for (const cat of ['removing code', 'the removal deletes shipped code', 'a gate at the door', 'to be safe', '', 'gate, to be safe', ',', '/', 'and', ', and']) {
    const d = G.decide(packet(tier(`prove it (${cat})`, 'no', 'no'), '- take it out'), { name: NAMED });
    assert.strictEqual(d.decision, 'deny', cat);
    if (cat) assert.ok(d.reason.includes(`"${cat}" is not on the list`), `${cat}, in: ${d.reason}`);
    assert.match(d.reason, /Removing code is not on the list/);
  }
});

test('a packet that cannot name one is check it: check it with a "no" in its answers passes; just do it with a "no" is still refused, and told check it', () => {
  for (const t of [tier('check it', 'no', 'yes'), tier('check it', 'yes', 'no'), tier('check it', 'no', 'no')]) {
    const d = G.decide(packet(t, '- take the old switch out and run a.test.js'), { name: NAMED });
    assert.strictEqual(d.decision, 'allow', `${t}: ${d.reason}`);
    assert.strictEqual(d.tier, 'check it');
  }
  const just = G.decide(packet(tier('just do it', 'no', 'yes'), '- take it out'), { name: NAMED });
  assert.strictEqual(just.decision, 'deny');
  assert.match(just.reason, /is check it/);
  assert.doesNotMatch(just.reason, /not cheap to undo is prove it/, 'the old advice, which the gate would now refuse');
});

test('the advice is a line that would pass: a named-wrong packet is told to name it first, one that touches a prove-it area is not told check it, and a heavy check is named', () => {
  const lines = (r) => r.split('\n');
  const plain = G.decide(packet(tier('prove it', 'no', 'yes'), '- take the old switch out'), { name: NAMED }).reason;
  assert.ok(plain.indexOf('TIER: check it — ') < plain.indexOf(G.NAMED_FORM), 'unnamed: check it first');
  const wrong = G.decide(packet(tier('prove it (to be safe)', 'no', 'yes'), '- take the old switch out'), { name: NAMED }).reason;
  assert.ok(wrong.indexOf(G.NAMED_FORM) < wrong.indexOf('TIER: check it — '), 'a wrong name: name it first');
  const hook = G.decide(packet(tier('prove it', 'no', 'yes'), '- edit consonance/hooks/tier-gate.js'), { name: NAMED }).reason;
  assert.match(hook, /a hook or gate/);
  assert.ok(!hook.includes('TIER: check it — '), 'check it would be refused for the area, so it is not offered');
  assert.ok(hook.includes(G.NAMED_FORM));
  const heavy = G.decide(packet(tier('prove it', 'no', 'yes'), '- take the old switch out\n- then the full suite with TAP'), { name: NAMED }).reason;
  assert.ok(lines(heavy).some((l) => /As check it, it drops a full suite/.test(l)), heavy);
  assert.ok(heavy.includes('- then the full suite with TAP'));
  const three = G.decide(packet(tier('prove it', 'no', 'yes'), '- run a.test.js, b.test.js and c.test.js'), { name: NAMED }).reason;
  assert.match(three, /As check it, it names one or two test files, not 3 \(a\.test\.js, b\.test\.js, c\.test\.js\)/);
  // and following the advice does pass
  const offered = /^ {2}(TIER: check it — .*)$/m.exec(plain)[1];
  assert.strictEqual(G.decide(packet(offered, '- take the old switch out'), { name: NAMED }).decision, 'allow');
});

test('a check-it packet that touches a prove-it area is still refused, and the refusal gives the list to name it from', () => {
  const d = G.decide(packet(tier('check it', 'no', 'yes'), '- edit consonance/hooks/tier-gate.js and run tier-gate.test.js'), { name: NAMED });
  assert.strictEqual(d.decision, 'deny');
  assert.match(d.reason, /a hook or gate/);
  assert.ok(d.reason.includes(LIST), `the list, in: ${d.reason}`);
});

test('older packets are not re-judged: one that exists under an earlier date keeps the rule it was written under; a new packet given an earlier date does not', () => {
  const old = 'packet_room_thing_2026-12-21.md', unnamed = packet(tier('prove it', 'no', 'yes'), '- take it out'), low = packet(tier('check it', 'no', 'yes'), '- take it out');
  assert.strictEqual(G.decide(unnamed, { name: old, prior: unnamed }).decision, 'allow', 'an existing packet, unnamed prove it');
  assert.strictEqual(G.decide(unnamed, { name: old }).decision, 'allow', 'prior not said: the date decides');
  assert.strictEqual(G.decide(low, { name: old, prior: low }).decision, 'deny', 'and it still holds the rule it was written under');
  assert.strictEqual(G.decide(unnamed, { name: old, prior: null }).decision, 'deny', 'a new packet, whatever its date');
  assert.strictEqual(G.decide(unnamed, { name: NAMED, prior: unnamed }).decision, 'deny', 'dated on the day or after, existing or not');
  assert.strictEqual(G.decide(unnamed, { name: 'packet_room_thing.md', prior: unnamed }).decision, 'deny', 'an undated packet is held to it');
  assert.strictEqual(G.decide(packet('', '- check set'), { name: 'packet_old_2026-11-30.md', prior: null }).decision, 'deny', 'nor does a date before the gate exempt a new packet');
  assert.strictEqual(G.decide(packet('', '- check set'), { name: 'packet_old_2026-11-30.md', prior: packet('', '- check set') }).decision, 'allow', 'it exempts one that exists');
});

test('after a miss an Amended section may still raise to prove it without a name; a cut-down to check it may keep a "no", one to just do it may not', () => {
  const raise = packet(tier('check it', 'yes', 'yes'), '- take it out') + '\n## Amended\n' + tier('prove it', 'no', 'yes') + '\nWhat went wrong: the first pass left a row behind.\n- a test seen red first\n';
  assert.strictEqual(G.decide(raise, { name: NAMED }).decision, 'allow');
  const cut = (to) => packet(tier('prove it (gate)', 'no', 'yes'), '- the row') + '\n## Amended\n' + tier(to, 'no', 'yes') + '\nWhat went wrong: hours on one row.\n';
  assert.strictEqual(G.decide(cut('check it'), { name: NAMED }).decision, 'allow');
  const d = G.decide(cut('just do it'), { name: NAMED });
  assert.strictEqual(d.decision, 'deny');
  assert.match(d.reason, /lowers the tier/);
  const badName = G.decide(raise.replace(tier('prove it', 'no', 'yes'), tier('prove it (removing code)', 'no', 'yes')), { name: NAMED });
  assert.strictEqual(badName.decision, 'deny', 'a name the raise does give is held to the list');
  assert.ok(badName.reason.includes('"removing code" is not on the list'), badName.reason);
  assert.strictEqual(G.decide(raise.replace(tier('prove it', 'no', 'yes'), tier('prove it (gate)', 'no', 'yes')), { name: NAMED }).decision, 'allow');
  // a new packet has had no miss: written already Amended, its raise names what it touches
  const born = G.decide(raise, { name: NAMED, prior: null });
  assert.strictEqual(born.decision, 'deny');
  assert.match(born.reason, /a new packet has had none/);
  assert.strictEqual(G.decide(raise.replace(tier('prove it', 'no', 'yes'), tier('prove it (gate)', 'no', 'yes')), { name: NAMED, prior: null }).decision, 'allow', 'named, it passes new too');
  assert.strictEqual(G.decide(raise, { name: NAMED, prior: packet(tier('check it', 'yes', 'yes'), '- take it out') }).decision, 'allow', 'on a packet that exists, the raise follows its miss');
});

// ── check it whose own title names what only prove it covers ───────────────────────────────────────────────────────
// Four names on the list have no under-tiering row (AREAS): geometry, stored data, deletes, concurrency. A title that says one, beside a "no",
// is prove it by the title's own word.

const titled = (title, tierLine, body = '- run a.test.js') => `# Packet: ${title}\n\n${tierLine}\n\n## What to build\n${body}\n`;
const lineFor = (what, seen, cheap) => `TIER: prove it (${what}) — seen at once: ${seen}; cheap to undo: ${cheap}`;

test('check it with a "no" is refused when its title names geometry, stored data, deletes or concurrency; the refusal gives the line that would pass, and that line passes', () => {
  for (const [title, what] of [['the ring geometry closes', 'geometry'], ['two geometries meet', 'geometry'], ['a geometric seam', 'geometry'], ['migrate the stored data', 'stored data'], ['stored-data clean-up', 'stored data'],
    ['delete the old rows', 'deletes'], ['the tool that deletes a run', 'deletes'], ['deleting by age', 'deletes'], ['deletion by age', 'deletes'], ['Concurrent writers', 'concurrency'], ['the concurrency of two runs', 'concurrency']]) {
    for (const [seen, cheap] of [['no', 'yes'], ['yes', 'no'], ['no', 'no']]) {
      const d = G.decide(titled(title, tier('check it', seen, cheap)), { name: NAMED });
      assert.strictEqual(d.decision, 'deny', title);
      assert.ok(d.reason.includes(lineFor(what, seen, cheap)), `${title}, in: ${d.reason}`);
      assert.strictEqual(G.decide(titled(title, lineFor(what, seen, cheap)), { name: NAMED }).decision, 'allow', 'the line it gives');
    }
  }
});

test('a title that names two of the four is given both in the line that would pass', () => {
  const d = G.decide(titled('concurrent deletes', tier('check it', 'no', 'no')), { name: NAMED });
  assert.ok(d.reason.includes(lineFor('deletes, concurrency', 'no', 'no')), d.reason);
  assert.strictEqual(G.decide(titled('concurrent deletes', lineFor('deletes, concurrency', 'no', 'no')), { name: NAMED }).decision, 'allow');
});

test('check it with a "no" still passes when the title names none of the four: the word in the body, in quotes, struck through, inside another word, or no title at all', () => {
  const low = tier('check it', 'no', 'yes');
  assert.strictEqual(G.decide(titled('take the old switch out', low, '- the geometry is not touched; delete the stored data row, concurrently'), { name: NAMED }).decision, 'allow', 'the body');
  for (const title of ['the "delete" label reads wrong', 'the “geometry” tab', '~~delete the rows~~ rename the tab', 'the undeleted rows', 'a concurrence of dates', 'data that is stored']) {
    assert.strictEqual(G.decide(titled(title, low), { name: NAMED }).decision, 'allow', title);
  }
  assert.strictEqual(G.decide(`${low}\n\n- delete the row\n`, { name: NAMED }).decision, 'allow', 'no title');
  assert.strictEqual(G.decide(`> # delete the rows\n\n${low}\n`, { name: NAMED }).decision, 'allow', 'a quoted line is not the title');
});

test('check it with two "yes" answers passes whatever its title names', () => {
  assert.strictEqual(G.decide(titled('delete the old label', CHECK), { name: NAMED }).decision, 'allow');
});

test('the title rule reads the tier the packet has now: an Amended cut-down to check it with a "no" is refused, a raise to prove it is not', () => {
  const cut = titled('delete the old rows', lineFor('deletes', 'no', 'no')) + '\n## Amended\n' + tier('check it', 'no', 'yes') + '\nWhat went wrong: hours on one row.\n';
  const d = G.decide(cut, { name: NAMED });
  assert.strictEqual(d.decision, 'deny');
  assert.ok(d.reason.includes(lineFor('deletes', 'no', 'yes')), d.reason);
  const raised = titled('delete the old rows', CHECK) + '\n## Amended\n' + lineFor('deletes', 'no', 'no') + '\nWhat went wrong: a row he kept went too.\n';
  assert.strictEqual(G.decide(raised, { name: NAMED }).decision, 'allow');
});

test('a title is read the same with CRLF line ends', () => {
  assert.strictEqual(G.decide(titled('delete the old rows', tier('check it', 'no', 'yes')).replace(/\n/g, '\r\n'), { name: NAMED }).decision, 'deny');
  assert.strictEqual(G.decide(titled('rename the tab', tier('check it', 'no', 'yes')).replace(/\n/g, '\r\n'), { name: NAMED }).decision, 'allow');
});

test('a packet that exists under an earlier date keeps the rule it was written under: the title rule gives it no line', () => {
  const low = titled('delete the old rows', tier('check it', 'no', 'yes')), old = 'packet_room_thing_2026-12-21.md';
  assert.doesNotMatch(G.decide(low, { name: old, prior: low }).reason, /prove it \(deletes\)/);
  assert.ok(G.decide(low, { name: old, prior: null }).reason.includes(lineFor('deletes', 'no', 'yes')), 'a new packet, whatever its date');
});

test('an unnamed prove it whose title names one of the four is told that name, never check it', () => {
  for (const cat of ['', ' (to be safe)']) {
    const d = G.decide(titled('delete the old rows', tier(`prove it${cat}`, 'no', 'yes')), { name: NAMED });
    assert.strictEqual(d.decision, 'deny');
    assert.ok(d.reason.includes(lineFor('deletes', 'no', 'yes')), d.reason);
    assert.ok(!d.reason.includes('TIER: check it'), d.reason);
  }
});

test('the hook refuses a Write of a check-it packet with a "no" whose title names deletes, and passes the line it gives', () => {
  const { root, loop } = loopDir(), file = path.join(loop, NAMED);
  const write = (tierLine) => runHook({ tool_name: 'Write', tool_input: { file_path: file, content: lapped(titled('delete the old rows', tierLine)) } }, root);
  const out = write(tier('check it', 'no', 'yes'));
  assert.ok(denied(out), JSON.stringify(out));
  assert.ok(out.hookSpecificOutput.permissionDecisionReason.includes(lineFor('deletes', 'no', 'yes')));
  assert.strictEqual(write(lineFor('deletes', 'no', 'yes')), null);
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

// AMENDED (B1, ordered 11:55Z): a NEW packet is lap-judged whatever date its name carries, so the tier rows' new 2026-12-02 packets now meet the
// lap rule too. The tier rows' hook runs in a fixture room with one open lap, L900, never the real room, and a new packet carries its LAP line
// (`lapped`). The tier rule these rows test is unchanged.
let TIER_ROOM = null;
const tierRoom = () => (TIER_ROOM = TIER_ROOM || lapRoom(() => ['| L900 | L | the tier rows\' lap | 2026-12-06 | open | - |']));
// AMENDED (D729, the split rule): a new packet carries a SPLIT line too, so `lapped` adds one; the tier and lap rules these rows test are unchanged
// AMENDED (the read-first rule): and a READ FIRST line that names research, for the same reason
const lapped = (text) => text.replace(/^(# [^\n]*\n)/, '$1LAP: L900 — the tier rows\' lap\nSPLIT: the fixture\'s one pane builds; none idle.\nREAD FIRST: exo_memory/research/fixture.md\n');
function runHook(payload, data) {
  const env = { ...process.env, CONSONANCE_DATA: data, HOME: tierRoom().home, USERPROFILE: tierRoom().home };
  delete env.FERRY_REPO; delete env.CONSONANCE_MACHINE;
  const r = spawnSync(process.execPath, [HOOK], {
    input: typeof payload === 'string' ? payload : JSON.stringify(payload),
    encoding: 'utf8', windowsHide: true, env,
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
  assert.strictEqual(runHook({ tool_name: 'Write', tool_input: { file_path: file, content: lapped(packet(JUST, '- draw')) } }, root), null);   // AMENDED (B1): lapped
  const rows = fs.readFileSync(path.join(root, 'tier-gate.jsonl'), 'utf8').trim().split('\n').map(JSON.parse).filter((r) => !r.rule);   // AMENDED (B1): the tier rows; (D729) the split rule's rows are not the tier's either
  assert.deepStrictEqual(rows.map((r) => r.decision), ['deny', 'allow']);
});

test('the hook holds a new packet to naming what its prove it touches, whatever date its name carries, and leaves an existing earlier packet alone', () => {
  const { root, loop } = loopDir();
  const file = path.join(loop, 'packet_room_thing_2026-12-21.md'), unnamed = lapped(packet(tier('prove it', 'no', 'yes'), '- take it out'));
  const out = runHook({ tool_name: 'Write', tool_input: { file_path: file, content: unnamed } }, root);
  assert.ok(denied(out), JSON.stringify(out));
  assert.match(out.hookSpecificOutput.permissionDecisionReason, /names nothing it touches/);
  fs.writeFileSync(file, unnamed);
  assert.strictEqual(runHook({ tool_name: 'Edit', tool_input: { file_path: file, old_string: '- take it out', new_string: '- take it out, and its row' } }, root), null);
});

test('at a commit an older packet reaching HEAD for the first time is not re-judged; one dated on the day is', () => {
  const root = tmp('tgn-'), loop = path.join(root, 'exo_memory', 'loop');
  git(root, 'init', '-q'); fs.mkdirSync(loop, { recursive: true });
  fs.writeFileSync(path.join(root, 'a.txt'), 'a'); git(root, 'add', 'a.txt'); git(root, 'commit', '-q', '-m', 'a');
  const unnamed = lapped(packet(tier('prove it', 'no', 'yes'), '- take it out'));
  for (const [name, refused] of [['packet_room_thing_2026-12-21.md', false], [NAMED, true]]) {
    fs.writeFileSync(path.join(loop, name), unnamed);
    const out = runHook({ tool_name: 'Bash', cwd: root, tool_input: { command: `git commit -q -m x -- exo_memory/loop/${name}` } }, root);
    assert.strictEqual(denied(out), refused, `${name}: ${JSON.stringify(out)}`);
  }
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
  fs.writeFileSync(path.join(loop, NAME), lapped(packet(PROVE, '- the full suite')));   // AMENDED (B1): lapped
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

// The hook runs before the command does, so a packet that the same command stages is not in the index yet.
/** A repo whose HEAD holds a.txt and a packet that passes, with a second packet, untracked, that has no TIER line. */
function addRepo() {
  const root = tmp('tga-'), loop = path.join(root, 'exo_memory', 'loop'), at = 'exo_memory/loop/packet_room_kept_2026-12-02.md', rel = `exo_memory/loop/${NAME}`;
  git(root, 'init', '-q'); fs.mkdirSync(loop, { recursive: true });
  fs.writeFileSync(path.join(root, 'a.txt'), 'a'); fs.writeFileSync(path.join(root, at), lapped(packet(JUST, '- draw')));
  git(root, 'add', '-A'); git(root, 'commit', '-q', '-m', 'a');
  fs.writeFileSync(path.join(root, rel), packet('', '- draw'));
  const data = tmp('tgd-');   // the ledger is kept out of the repo, which some rows stage whole
  const run = (command, tool = 'Bash', cwd = root) => runHook({ tool_name: tool, cwd, tool_input: { command } }, data);
  return { root, at, rel, run, data };
}

test('a packet the same command stages before its commit is judged: by path, folder, glob or everything', () => {
  const { root, rel, run } = addRepo();
  for (const command of [`git add ${rel} && git commit -q -m x`, `git add "${rel}"; git commit -q -m x`, `git add -- ${rel}\ngit commit -q -m x`, `git stage ${rel} && git commit -q -m x`,
    'git add -A && git commit -q -m x', 'git add --all && git commit -q -m x', 'git add . && git commit -q -m x', 'git add -Av && git commit -q -m "one; two"', 'git add exo_memory && git commit -q -m x',
    'git add exo_memory/loop/*.md && git commit -q -m x', `cd exo_memory/loop && git add ${NAME} && git commit -q -m x`, `(git add ${rel} && git commit -q -m x)`,
    'git add . && git commit -q -m x 2>&1 | tail -1', 'git add . && git commit -q --author "A B <a@b.c>" -m x', `git add . && git commit -q -m "$(cat <<'EOF'\nit's a "title"\nEOF\n)"`,
    'git add a.txt && git add exo_memory && git commit -q -m x', `git commit -q --allow-empty -m "it's one" && git add . && git commit -q -m x`]) {
    const out = run(command);
    assert.ok(denied(out), command);
    assert.match(out.hookSpecificOutput.permissionDecisionReason, new RegExp(NAME), command);
  }
  assert.ok(denied(run(`git -C '${root}' add -A; git -C '${root}' commit -q -m x`, 'PowerShell', os.tmpdir())), 'git -C');
  assert.ok(denied(run('git add -A; if ($?) { git commit -q -m x }', 'PowerShell')), 'PowerShell\'s own chain');
  assert.ok(denied(run('git add . && GIT_EDITOR=true git commit -q -m x')), 'a variable set for the commit');
});

test('a commit of every tracked change judges a changed packet, and leaves an untracked one behind', () => {
  const { root, at, rel, run } = addRepo();
  const all = ['git commit -am x', 'git commit -a -m x', 'git commit --all -m x', 'git commit -qam "a message"', 'git add -u && git commit -q -m x'];
  for (const command of all) assert.strictEqual(run(command), null, `untracked: ${command}`);
  fs.unlinkSync(path.join(root, rel)); fs.writeFileSync(path.join(root, at), packet('', '- draw'));
  for (const command of all) assert.ok(denied(run(command)), command);
});

test('a commit that does not carry the unstaged packet is not refused for it', () => {
  const { root, at, rel, run } = addRepo();
  fs.writeFileSync(path.join(root, 'b.txt'), 'b'); fs.writeFileSync(path.join(root, at), packet('', '- draw'));
  for (const command of ['git add b.txt && git commit -q -m x', 'git commit -q -m x', 'git add . && git commit -q -m x -- b.txt', 'git add . && git commit -q -m x b.txt', 'git add -n . && git commit -q -m x',
    'git add --dry-run . && git commit -q -m x', 'git add -N . && git commit -q -m x', 'git add . && git reset -q exo_memory && git commit -q -m x', 'git add . && git restore --staged exo_memory; git commit -q -m x',
    'git commit -q -m x && git add .', `git add ${rel}`, 'echo "git add ." && git commit -q -m x', 'git commit -q -m "never git add -A; never commit -a" -- a.txt', 'git commit -q -m "-a"', 'git commit -q -m -a',
    'git commit -q -m "a note\ngit add -A\ngit commit -am wip\n"', `cat > notes.md <<'EOF'\ngit add -A\ngit commit -am "wip"\nEOF`, `git commit -q -m "$(cat <<'EOF'\ntitle "one"\n\ngit add -A\ngit commit -am wip\nEOF\n)"`,
    'git add . && git status && echo "ready to git commit"', 'git add . ; grep -rn "git commit" a.txt', 'grep -rn "git commit -a" a.txt', 'echo git commit -am x',
    '# git add .\ngit commit -q -m x', 'git add ../outside && git commit -q -m x', 'git add nowhere.md && git commit -q -m x', 'git add "$f" && git commit -q -m x']) assert.strictEqual(run(command), null, command);
  const other = addRepo();
  assert.strictEqual(run(`git -C '${other.root}' add . && git commit -q -m x`), null, 'staged in another repo');
});

test('a packet the command itself deletes or moves away before it stages is not in the commit, and a dry run commits nothing', () => {
  const { rel, run } = addRepo();
  for (const c of [`rm ${rel} && git add -A && git commit -q -m x`, `rm -f "${rel}"; git add . && git commit -q -m x`, `mv ${rel} ../ && git add -A && git commit -q -m x`, 'git add -A && git commit --dry-run', 'git commit -a --dry-run -m x']) assert.strictEqual(run(c), null, c);
  assert.strictEqual(run(`Remove-Item ${rel}; git add -A; git commit -q -m x`, 'PowerShell'), null, 'Remove-Item');
  assert.ok(denied(run('rm a.txt && git add -A && git commit -q -m x')), 'another file deleted');
});

test('a good packet the same command stages passes, a deleted one is not read, and one the command rewrites first is not judged by its old text', () => {
  const { root, at, rel, run } = addRepo();
  assert.strictEqual(run(`sed -i 's/^/x/' ${rel} && git add ${rel} && git commit -q -m x`), null, 'rewritten in the command');
  assert.strictEqual(run(`cat > ${rel} <<'EOF'\ntext\nEOF\ngit add ${rel} && git commit -q -m x`), null, 'written in the command');
  assert.ok(denied(run(`cat ${rel} && git add ${rel} && git commit -q -m x`)), 'only read');
  git(root, 'add', rel);   // the index holds the text without a TIER line; the command stages the good one over it
  fs.writeFileSync(path.join(root, rel), lapped(packet(PROVE, '- the full suite')));
  assert.strictEqual(run(`git add ${rel} && git commit -q -m x`), null, 'a good packet, over a staged one that was not');
  git(root, 'reset', '-q'); fs.unlinkSync(path.join(root, at));
  assert.strictEqual(run('git add -A && git commit -q -m x'), null, 'a deleted packet beside it');
  assert.strictEqual(run('git commit -qam x'), null, 'a deleted packet');
});

test('a command that stages what git cannot list is still judged by what was staged before it, and the ledger says why', () => {
  const { root, rel, run, data } = addRepo();
  git(root, 'add', rel);
  assert.ok(denied(run('git add ../outside; git commit -q -m x')));
  assert.match(fs.readFileSync(path.join(data, 'tier-gate.jsonl'), 'utf8'), /"decision":"allow-error"/);
});

test('with no settings file the ledger lands in the folder the app uses there', () => {
  const { root, loop } = loopDir(), home = tmp('tgh-');
  fs.mkdirSync(path.join(home, '.consonance'));
  const env = { ...process.env, HOME: home, USERPROFILE: home }; delete env.CONSONANCE_DATA; delete env.FERRY_REPO; delete env.CONSONANCE_MACHINE;
  const r = spawnSync(process.execPath, [HOOK], { input: JSON.stringify({ tool_name: 'Write', tool_input: { file_path: path.join(loop, NAME), content: packet('', '- draw') } }), cwd: root, encoding: 'utf8', windowsHide: true, env });
  assert.ok(denied(JSON.parse(r.stdout)));
  const ledger = path.join(home, '.consonance', 'tier-gate.jsonl');
  assert.ok(fs.existsSync(ledger), 'no ledger row');
  assert.strictEqual(JSON.parse(fs.readFileSync(ledger, 'utf8').split('\n')[0]).decision, 'deny');
});

// D729: a commit through PowerShell after `Set-Location <dir>;` is judged in that dir, as one after `cd <dir> &&` is (p-l306-read-O F9). The
// payload's cwd is a folder with no repo, so a commit the gate did not follow into the pane's dir would fail open and pass.
test('a commit after PowerShell\'s Set-Location, or its aliases and Push-Location, is judged in the dir it moved to', () => {
  const root = tmp('tg sl-'), loop = path.join(root, 'exo_memory', 'loop'), rel = `exo_memory/loop/${NAME}`;
  git(root, 'init', '-q'); fs.mkdirSync(loop, { recursive: true });
  fs.writeFileSync(path.join(loop, NAME), packet('', '- draw')); git(root, 'add', rel);
  const away = tmp('tg-away-');
  for (const move of [`Set-Location '${root}'`, `Set-Location -Path "${root}"`, `Set-Location -LiteralPath '${root}'`, `set-location '${root}'`,
    `sl '${root}'`, `chdir '${root}'`, `pushd '${root}'`, `Push-Location -Path '${root}'`, `cd '${root}'`]) {
    const out = runHook({ tool_name: 'PowerShell', cwd: away, tool_input: { command: `${move}; git commit -q -m x` } }, root);
    assert.ok(denied(out), `not followed: ${move.replace(root, '<root>')}`);
  }
});

test('a Set-Location to a dir that is not a repo, before a commit, fails open rather than refusing', () => {
  const away = tmp('tg-away-'), plain = tmp('tg-plain-');
  assert.strictEqual(runHook({ tool_name: 'PowerShell', cwd: away, tool_input: { command: `Set-Location '${plain}'; git commit -q -m x` } }, away), null);
});

// ── the SPLIT rule (D729): every packet names the split, each builder's piece or why none ───────────────────────────────────────
// The split is the chair's (librarian/2026-12-16.laptop.md:113), so the line is in the chair's packets. Packets written before the gate are not
// re-judged: a packet whose text before this write had no SPLIT line keeps that, whatever its date; a new one, or one that had the line, needs it.
const SPLIT = 'SPLIT: B and C build; E idle (its piece waits on the land).';
const splitDecide = (text, prior = null) => G.decideSplit(text, { name: NAME, prior });

test('a new packet without a SPLIT line is refused, and the reason gives the line it needs', () => {
  const d = splitDecide(packet(PROVE, '- draw'));
  assert.strictEqual(d.decision, 'deny');
  assert.match(d.reason, /SPLIT: <each of the four builders: its piece, or why none>/);
  assert.match(d.reason, new RegExp(NAME));
});

test('a SPLIT line anywhere outside a fence passes: plain, as a list item, or bold', () => {
  for (const line of [SPLIT, `- ${SPLIT}`, '**SPLIT:** every pane has a piece.', '- **SPLIT**: none idle; all five build.']) {
    assert.strictEqual(splitDecide(packet(PROVE, `- draw\n${'\n'.repeat(30)}${line}`)).decision, 'allow', line);
  }
});

test('an empty or placeholder SPLIT line is refused, quoting it', () => {
  for (const line of ['SPLIT:', 'SPLIT: none', '- SPLIT: n/a', 'SPLIT: -', 'SPLIT: <each of the four builders: its piece, or why none>', '**SPLIT:** TBD', 'SPLIT: **none**']) {
    const d = splitDecide(packet(PROVE, `- draw\n${line}`));
    assert.strictEqual(d.decision, 'deny', line);
    assert.ok(d.reason.includes(line.trim()), `the reason quotes ${line}`);
  }
});

test('a SPLIT line inside a fenced block, behind a ">" quote, or mid-sentence does not count', () => {
  for (const body of ['```\nSPLIT: B builds\n```', '> SPLIT: B builds', '- the gate refuses a packet without a `SPLIT:` line']) {
    assert.strictEqual(splitDecide(packet(PROVE, body)).decision, 'deny', body);
  }
});

test('a packet that had no SPLIT line before the gate is not re-judged; removing the line from one that had it is refused', () => {
  const old = packet(PROVE, '- draw');
  assert.strictEqual(splitDecide(packet(PROVE, '- draw the road'), old).decision, 'allow');
  assert.strictEqual(splitDecide(packet(PROVE, '- draw the road'), packet(PROVE, `- draw\n${SPLIT}`)).decision, 'deny');
});

test('the hook denies a Write or a commit of a new packet without a SPLIT line, and allows one with it', () => {
  const root = tmp('tgs-'), loop = path.join(root, 'exo_memory', 'loop'), rel = `exo_memory/loop/${NAME}`, file = path.join(loop, NAME);
  git(root, 'init', '-q'); fs.mkdirSync(loop, { recursive: true });
  const bare = lapped(packet(PROVE, '- draw')).replace(/^SPLIT:.*\n/m, '');
  const no = runHook({ tool_name: 'Write', tool_input: { file_path: file, content: bare } }, root);
  assert.ok(denied(no));
  assert.match(no.hookSpecificOutput.permissionDecisionReason, /split gate/);
  assert.strictEqual(runHook({ tool_name: 'Write', tool_input: { file_path: file, content: `${bare}${SPLIT}\n` } }, root), null);
  fs.writeFileSync(file, bare); git(root, 'add', rel);
  assert.ok(denied(runHook({ tool_name: 'Bash', cwd: root, tool_input: { command: 'git commit -q -m x' } }, root)), 'a staged new packet');
});

// ── the READ FIRST rule: a packet carries a READ FIRST list that names research, or says none was found and what was searched ─────────
const READ = (block) => `# Packet: a thing\n\n${PROVE}\n\n${block}\n\n## What to build\n- draw\n`;
const readDecide = (text, more = {}) => G.decideReadFirst(text, { name: NAMED, prior: null, ...more });
const NONE_FORM = 'READ FIRST: no research found — searched: <where, and for what>';

test('a new packet with no READ FIRST list is refused, and the reason names the packet and gives both ways to pass', () => {
  const d = readDecide(READ('- his words: "make it so"'));
  assert.strictEqual(d.decision, 'deny');
  assert.ok(d.reason.startsWith(`read-first gate: ${NAMED} is refused.`), d.reason);
  assert.match(d.reason, /has no READ FIRST list/);
  assert.match(d.reason, /exo_memory\/research\//);
  assert.ok(d.reason.includes(NONE_FORM), d.reason);
  assert.strictEqual(readDecide('').decision, 'deny', 'an empty packet');
});

test('a READ FIRST list that names no research is refused, quoting where the list starts', () => {
  const d = readDecide(READ('## READ FIRST (word for word)\n1. His words: "make it so"\n2. exo_memory/loop/map_x.md:3-9'));
  assert.strictEqual(d.decision, 'deny');
  assert.match(d.reason, /names no research/);
  assert.ok(d.reason.includes('## READ FIRST (word for word)'), d.reason);
  assert.ok(d.reason.includes(NONE_FORM), d.reason);
});

test('a READ FIRST list that names a research file passes: bare, in the room, by a full path with either slash, at a line, as a link', () => {
  for (const item of ['research/x.md', '`exo_memory/research/x_2026-12-22.md:40-54`: when a review stops', 'C:/room/exo_memory/research/x.md', 'C:\\room\\exo_memory\\research\\x.md', '[the read](research/x.md)', '"research/sub/x.md"',
    'exo_memory/research/INDEX.md, then research/x.md']) {
    assert.strictEqual(readDecide(READ(`## READ FIRST\n1. His words: "go"\n2. ${item}`)).decision, 'allow', item);
  }
});

test('a READ FIRST list that names a paper passes: a web address, or an arXiv id', () => {
  for (const item of ['https://example.org/paper', 'arXiv:2406.01234', 'arXiv 2406.01234v2', 'arxiv: 2406.01234']) assert.strictEqual(readDecide(READ(`## READ FIRST\n- ${item}`)).decision, 'allow', item);
});

test('what only looks like research is not: the index, a folder, a form\'s blank, another folder whose name ends in the word, arXiv with no id', () => {
  for (const item of ['exo_memory/research/INDEX.md', 'exo_memory/research/', 'research/<the file>.md', 'research/*.md', 'exo_memory/old-research/x.md', 'https://<the paper>', 'arXiv, some day', 'the research is in the map']) {
    assert.strictEqual(readDecide(READ(`## READ FIRST\n- ${item}`)).decision, 'deny', item);
  }
});

test('the list is its own block: research named under the next heading of its level does not count, a sub-heading stays inside it; a line form runs to a blank line', () => {
  assert.strictEqual(readDecide(READ('## READ FIRST\n1. the map\n\n## Later\n- research/x.md')).decision, 'deny', 'the next heading of its own level');
  assert.strictEqual(readDecide(READ('### READ FIRST\n1. the map\n\n## Later\n- research/x.md')).decision, 'deny', 'a heading above its level');
  assert.strictEqual(readDecide(READ('## READ FIRST\n1. the map\n\n### The research\n- research/x.md')).decision, 'allow', 'a sub-heading is part of the list');
  assert.strictEqual(readDecide(READ('READ FIRST:\n\n- research/x.md\n\n- more')).decision, 'allow', 'a bare opener starts at its first line that says anything');
  assert.strictEqual(readDecide(READ('READ FIRST:\n\n- the map\n\n- research/x.md')).decision, 'deny', 'and still ends at the blank line after it');
  assert.strictEqual(readDecide(READ('## READ FIRST\n1. the map\n\n2. research/x.md')).decision, 'allow', 'a blank line does not end a heading\'s block');
  for (const line of ['READ FIRST: research/x.md', '- **READ FIRST**: research/x.md', '**READ FIRST:** the map\n- research/x.md', '- **READ FIRST, every seat: each pane and the lander.** research/x.md']) {
    assert.strictEqual(readDecide(READ(line)).decision, 'allow', line);
  }
  assert.strictEqual(readDecide(READ('READ FIRST: the map\n\n- research/x.md')).decision, 'deny');
  assert.strictEqual(readDecide(READ('READ FIRST: the map\n## Sources\n- research/x.md')).decision, 'deny');
  assert.strictEqual(readDecide(READ('- READ FIRST opened: research/x.md')).decision, 'deny', 'what a hand-back says it opened is not the packet\'s list');
  assert.strictEqual(readDecide(READ('- say which READ FIRST items you opened: research/x.md')).decision, 'deny', 'nor is a mention');
});

test('a list in a fenced block, or behind a ">" quote, is shown and not said; a fence inside the list does not end it', () => {
  for (const block of ['```\n## READ FIRST\n- research/x.md\n```', '> ## READ FIRST\n> - research/x.md', '> READ FIRST: research/x.md', '## READ FIRST\n> research/x.md', '## READ FIRST\n~~~\nresearch/x.md\n~~~']) {
    assert.strictEqual(readDecide(READ(block)).decision, 'deny', block);
  }
  assert.strictEqual(readDecide(READ('## READ FIRST\n```\n# a comment\n```\n- research/x.md')).decision, 'allow');
});

test('a list that says no research was found, and what was searched, passes in any of the ways it is said', () => {
  for (const line of ['no research found — searched: exo_memory/research and arXiv, for lap gates', 'Nothing found; searched the room for "ledger"', 'none found (looked in exo_memory/research for hooks)', 'Searched exo_memory/research for "ledger" and found nothing.',
    'found none; grepped research/ for ledger', 'no earlier research on this was found, looked through the index', 'no research: looked for ledgers in\n  exo_memory/research']) {
    assert.strictEqual(readDecide(READ(`## READ FIRST\n- his words\n- ${line}`)).decision, 'allow', line);
    assert.strictEqual(readDecide(READ(`READ FIRST: ${line}`)).decision, 'allow', line);
  }
});

test('a list that names the folder and then its files, or says none in the folder covers the ground and what was grepped, passes', () => {
  assert.strictEqual(readDecide(READ('## READ FIRST\n1. the map\nAlso, in `exo_memory/research/`: `review_2026-12-06.md:40-54`, `tests_2026-11-25.md`.')).decision, 'allow');
  assert.strictEqual(readDecide(READ('## READ FIRST\n- Research: none in `exo_memory/research/` covers this ground (grepped names for sync, close, leave)')).decision, 'allow');
  assert.strictEqual(readDecide(READ('## READ FIRST\n- in `exo_memory/research/`: `INDEX.md`')).decision, 'deny', 'the index is not research, however it is named');
  assert.strictEqual(readDecide(READ('## READ FIRST\n- Research: none in `exo_memory/research/` covers this ground')).decision, 'deny', 'not what was searched');
});

test('a list that says none was found and not what was searched is refused, and so is the form with its blank left in', () => {
  for (const line of [NONE_FORM, 'READ FIRST: no research found', 'READ FIRST: no research found — searched:', 'READ FIRST: nothing found, searched: n/a', 'READ FIRST: nothing found, searched: none', 'READ FIRST: searched the whole room', 'READ FIRST: none']) {
    assert.strictEqual(readDecide(READ(line)).decision, 'deny', line);
  }
  assert.strictEqual(readDecide(READ('## READ FIRST\n- nothing found\n- searched the room')).decision, 'allow', 'the two may be two items of the list');
});

test('none found and what was searched pass as two items of the list, and with the search said first', () => {
  for (const block of ['## READ FIRST\n- No research found.\n- Searched: exo_memory/research and arXiv, for lap gates.',
    '## READ FIRST\n1. Research: nothing was found.\n2. What was searched: exo_memory/research/INDEX.md, grep "lap gate".',
    '## READ FIRST\n- Searched exo_memory/research for "ledger": nothing.',
    '## READ FIRST\n- No research on this exists (searches: INDEX.md, arXiv).']) assert.strictEqual(readDecide(READ(block)).decision, 'allow', block);
  assert.strictEqual(readDecide(READ('## READ FIRST\n- his words\n- Searched: exo_memory/research, for lap gates')).decision, 'deny', 'a search with nothing said of what it found');
});

test('the list is found under its name in any case, numbered, or as a bold line of its own', () => {
  for (const block of ['## Read first\n- exo_memory/research/x.md', '## 1. READ FIRST\n- exo_memory/research/x.md', '**READ FIRST**\n- exo_memory/research/x.md', '**Read first**\n- research/x.md',
    'Read first, so this does not repeat it: `research/x.md`', '1. READ FIRST: research/x.md']) assert.strictEqual(readDecide(READ(block)).decision, 'allow', block);
  for (const block of ['## Read first\n- the map', '**READ FIRST**\n- the map', 'read first the map, then research/x.md', '- Read first opened: research/x.md']) assert.strictEqual(readDecide(READ(block)).decision, 'deny', block);
});

test('a list with no research does not pass on a stray "nothing" and a stray "looked at": none found is said of the search, and quoted words do not say it', () => {
  for (const block of ['## READ FIRST\n1. His words: "nothing works since the update".\n2. exo_memory/loop/map_x.md: the chair looked at the launcher and the buttons.',
    '## READ FIRST\n- nothing new here\n- searched: the room',
    '## READ FIRST\n1. His words: "nothing was found last time".\n2. The chair searched the launcher log.']) assert.strictEqual(readDecide(READ(block)).decision, 'deny', block);
  assert.strictEqual(readDecide(READ('## READ FIRST\n- Search of exo_memory/research for "ledger" turned up nothing.')).decision, 'allow');
});

test('every READ FIRST list in the packet is read: a line or heading that only starts with the words does not hide the list below it', () => {
  for (const block of ['- Read first, then build: the order matters.\n\nREAD FIRST: exo_memory/research/x.md', '## Read first, the order\n- "go"\n\n## READ FIRST\n- exo_memory/research/x.md']) {
    assert.strictEqual(readDecide(READ(block)).decision, 'allow', block);
  }
  assert.strictEqual(readDecide(READ('## Read first, the order\n- "go"\n\n## READ FIRST\n- the map')).decision, 'deny', 'two lists, neither naming research');
});

test('the READ FIRST rule reads CRLF line ends the same', () => {
  assert.strictEqual(readDecide(READ('## READ FIRST\n- research/x.md').replace(/\n/g, '\r\n')).decision, 'allow');
  assert.strictEqual(readDecide(READ('READ FIRST: the map\n\n- research/x.md').replace(/\n/g, '\r\n')).decision, 'deny');
});

test('packets written before the READ FIRST rule are not re-judged: an earlier date exempts one that exists, and so does a text the rule would have refused', () => {
  const none = READ('## READ FIRST\n- the map'), good = READ('## READ FIRST\n- research/x.md'), old = 'packet_room_thing_2026-12-21.md';
  assert.strictEqual(readDecide(none, { name: old, prior: good }).decision, 'allow', 'an earlier date, existing');
  assert.strictEqual(readDecide(none, { name: old, prior: undefined }).decision, 'allow', 'prior not said: the date decides');
  assert.strictEqual(readDecide(none, { name: old, prior: null }).decision, 'deny', 'a new packet, whatever its date');
  const kept = readDecide(none + '- one more line\n', { prior: none });
  assert.strictEqual(kept.decision, 'allow');
  assert.strictEqual(kept.why, 'written before the rule');
  assert.strictEqual(readDecide(none, { prior: good }).decision, 'deny', 'taking the research out of a list that had it');
  assert.strictEqual(readDecide(none, { prior: undefined }).decision, 'deny', 'dated on the day, prior not said');
  assert.strictEqual(readDecide(none, { name: 'packet_room_thing.md', prior: undefined }).decision, 'deny', 'undated');
});

test('the hook refuses a Write or a commit of a new packet whose READ FIRST names no research, passes one that does, and records the rule', () => {
  const root = tmp('tgr-'), loop = path.join(root, 'exo_memory', 'loop'), rel = `exo_memory/loop/${NAMED}`, file = path.join(loop, NAMED);
  git(root, 'init', '-q'); fs.mkdirSync(loop, { recursive: true });
  const good = lapped(packet(PROVE, '- draw')), bare = good.replace(/^READ FIRST:.*$/m, 'READ FIRST: the map');
  const no = runHook({ tool_name: 'Write', tool_input: { file_path: file, content: bare } }, root);
  assert.ok(denied(no), JSON.stringify(no));
  assert.match(no.hookSpecificOutput.permissionDecisionReason, /^read-first gate/);
  assert.strictEqual(runHook({ tool_name: 'Write', tool_input: { file_path: file, content: good } }, root), null);
  const rows = fs.readFileSync(path.join(root, 'tier-gate.jsonl'), 'utf8').trim().split('\n').map(JSON.parse).filter((r) => r.rule === 'read-first');
  assert.deepStrictEqual(rows.map((r) => r.decision), ['deny', 'allow']);
  fs.writeFileSync(file, bare); git(root, 'add', rel);
  assert.ok(denied(runHook({ tool_name: 'Bash', cwd: root, tool_input: { command: 'git commit -q -m x' } }, root)), 'staged');
  assert.strictEqual(runHook({ tool_name: 'Edit', tool_input: { file_path: file, old_string: '- draw', new_string: '- draw the road' } }, root), null, 'an edit of one written before the rule');
});

// ── the LAP rule (L306): a packet names its lap, and only a lap in the open set passes ─────────────────────────────────────
// The gate codes against C's consonance/tools/lap-open.js (openSet, lapLine; packet_room_lap_gate_2026-12-06.md, and the librarian's 05:0x
// rulings on O's read, librarian/2026-12-06.laptop.md). Where this tree has a lap-open.js with openSet, the rows use it; where it does not yet
// (C adds openSet beside this, on c-l306-reader), a stub with the same contract stands in. The hook rows read a fixture room (a temp repo with
// its own LAP.md, machine column and origin/main), never the real one.
// AMENDED (fix round, 05:0x rulings, pane A, 2026-12-06): F3 refuses a lap id not in the open set, also when none is open, so the rows that let
// a second lap through on a PARALLEL line alone, or with no lap open, were rewritten by name below (37, 38, 43); F2 makes `parallel` a status
// in the open set; the rows pass a set, not one open lap.
function stubLapOpen() {
  const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
  const rows = (dir) => {
    let t; try { t = fs.readFileSync(path.join(dir, 'exo_memory', 'loop', 'LAP.md'), 'utf8'); } catch (_) { return []; }
    return t.split(/\r?\n/).filter((l) => /^\s*\|\s*[A-Za-z]+\d/.test(l)).map((l) => l.trim().split('|').slice(1, -1).map((c) => c.trim()))
      .map((c) => ({ id: c[0], machine: c[1], chunk: c[2], opened: c[3], status: (c[4].split(/\s+/)[0] || '').toLowerCase(), sha: c[5] }));
  };
  const onOrigin = (dir, sha) => /^[0-9a-f]{7,40}$/i.test(sha)
    && spawnSync('git', ['-C', dir, 'merge-base', '--is-ancestor', sha, 'refs/remotes/origin/main'], { windowsHide: true }).status === 0;
  // C's contract (c-l306-reader, the fix round's working copy, B3/F12): this machine's rows; per machine the newest open one, plus every
  // `parallel` one. No machine: EACH machine's newest open row, plus every parallel row.
  const openSet = (dir, machine) => {
    const mine = rows(dir).filter((r) => !machine || r.machine.toLowerCase() === String(machine).toLowerCase());
    const open = mine.filter((r) => r.status !== 'dropped' && r.status !== 'parallel' && !(r.status === 'landed' && onOrigin(dir, r.sha)));
    const machines = [...new Set(mine.map((r) => r.machine.toLowerCase()))];
    const newest = new Set(machines.map((m) => open.filter((r) => r.machine.toLowerCase() === m).pop()).filter(Boolean));
    return mine.filter((r) => newest.has(r) || r.status === 'parallel');
  };
  // F10 (O's read §7.4): C's ledgerFaults(repoDir, machine), final at c-l306-reader 1966d0372: this machine's rows whose status the ledger does
  // not define, as [{ id, machine, word, row }]
  const ledgerFaults = (dir, machine) => rows(dir).filter((r) => (!machine || r.machine.toLowerCase() === String(machine).toLowerCase()) && !['open', 'parallel', 'landed', 'dropped'].includes(r.status))
    .map((r) => ({ id: r.id, machine: r.machine, word: r.status, row: r }));
  const lapLine = (text) => {
    for (const l of String(text).split(/\r?\n/).slice(0, 15)) {
      const m = /^\s*(?:[-*]\s+)?(?:\*\*)?LAP:(?:\*\*)?\s+([A-Za-z]+\d+[A-Za-z0-9]*)(?:\s*(?:—|–|--|:|-)\s*(.*?))?\s*$/.exec(l);
      if (m) return { id: m[1], chunk: (m[2] || '').trim() };
    }
    return null;
  };
  return { openSet, lapLine, ledgerFaults };
}
const REAL_LAP_OPEN = path.join(__dirname, '..', 'tools', 'lap-open.js');
const { LO, LO_IS_REAL } = (() => {
  try { const m = require(REAL_LAP_OPEN); if (typeof m.openSet === 'function' && typeof m.ledgerFaults === 'function') return { LO: m, LO_IS_REAL: true }; } catch (_) { /* not in this tree */ }
  return { LO: stubLapOpen(), LO_IS_REAL: false };
})();

const LAP_NAME = 'packet_room_next_2026-12-06.md';
const L306 = { id: 'L306', machine: 'L', chunk: 'the LAP gate', opened: '2026-12-06 04:2x L', status: 'open', sha: '-' };
const OPEN = [L306];
// AMENDED (D729, the split rule): the lap rows' packets carry a SPLIT line, so the hook rows judge the lap rule alone
const lapPacket = (lapLine, extra = '') => `# Packet: the next chunk (L, 2026-12-06)\n\n${PROVE}\n${lapLine}\n${extra}\n\n## What to build\n- the next chunk\nSPLIT: the fixture's one pane builds; none idle.\nREAD FIRST: exo_memory/research/fixture.md\n`;   // AMENDED (the read-first rule): its line
const lapDecide = (text, set, more = {}) => G.decideLap(text, { name: LAP_NAME, set, lapLine: LO.lapLine, ...more });
const HIS = 'PARALLEL: "run the old branches beside it, they dont touch the gate" (2026-12-06, exo_memory/librarian/2026-12-06.laptop.md)';
const L308_PARALLEL = { id: 'L308', machine: 'L', chunk: 'the 13 old branches', opened: '2026-12-06', status: 'parallel', sha: '-' };

test('the lap rule: a packet for a second lap while L306 is open is refused, and the reason names the open lap', () => {
  const d = lapDecide(lapPacket('LAP: L307 — the four gate and tool defects'), OPEN);
  assert.strictEqual(d.decision, 'deny');
  assert.match(d.reason, /L307/);
  assert.match(d.reason, /L306 is open/);
});

test('the lap rule: a mini-lap packet for the open lap passes', () => {
  assert.strictEqual(lapDecide(lapPacket('LAP: L306 — the LAP gate, the packet gate'), OPEN).decision, 'allow');
});

// AMENDED by name (F2, F3): PARALLEL no longer admits a lap on its own; it is the words a `parallel` row's packet must carry.
test('the lap rule: a packet for a `parallel` row passes with his quoted words on its PARALLEL line, and is refused without them', () => {
  const set = [L306, L308_PARALLEL], second = 'LAP: L308 — the 13 old branches';
  assert.strictEqual(lapDecide(lapPacket(second, HIS), set).decision, 'allow', 'straight quotes');
  assert.strictEqual(lapDecide(lapPacket(second, HIS.replace('"', '“').replace('"', '”')), set).decision, 'allow', 'curly quotes');
  const bare = lapDecide(lapPacket(second, HIS.replace(/"/g, '')), set);
  assert.strictEqual(bare.decision, 'deny', 'no quotes');
  assert.match(bare.reason, /PARALLEL: "<his words>"/);
  assert.strictEqual(lapDecide(lapPacket(second), set).decision, 'deny', 'no PARALLEL line');
  assert.strictEqual(lapDecide(lapPacket(second, 'PARALLEL: "" (2026-12-06, exo_memory/librarian/2026-12-06.laptop.md)'), set).decision, 'deny', 'empty quotes');
  assert.strictEqual(lapDecide(lapPacket(second, 'PARALLEL: "run it beside" (2026-12-06)'), set).decision, 'deny', 'no path');
  assert.strictEqual(lapDecide(lapPacket(second, 'PARALLEL: "run it beside" (today, exo_memory/librarian/2026-12-06.laptop.md)'), set).decision, 'deny', 'no date');
});

// AMENDED by name (F3): with no lap open, a lap id is refused until LAP.md has its row.
test('the lap rule: with L306 landed and no row for L307, a packet for L307 is refused; with L307\'s row open, it passes', () => {
  const none = lapDecide(lapPacket('LAP: L307 — the four gate and tool defects'), []);
  assert.strictEqual(none.decision, 'deny');
  assert.match(none.reason, /open its row in LAP\.md first/);
  assert.strictEqual(lapDecide(lapPacket('LAP: L307 — the four gate and tool defects'), [{ ...L306, id: 'L307', chunk: 'the four gate and tool defects' }]).decision, 'allow');
});

test('the lap rule: a packet dated 2026-12-06 or later needs a LAP line in its first 15 lines, whether a lap is open or not', () => {
  for (const set of [OPEN, []]) {
    const d = lapDecide(lapPacket(''), set);
    assert.strictEqual(d.decision, 'deny');
    assert.match(d.reason, /LAP: <id>/);
  }
  const filler = Array.from({ length: 20 }, (_, i) => `- step ${i}`).join('\n');
  assert.strictEqual(lapDecide(`# Packet\n\n${PROVE}\n${filler}\nLAP: L306 — the LAP gate\n`, OPEN).decision, 'deny', 'below line 15');
  assert.strictEqual(G.decideLap(lapPacket(''), { name: 'packet_room_x_2026-12-07.md', set: OPEN, lapLine: LO.lapLine }).decision, 'deny', 'a later date');
});

// AMENDED by name (B1, B's read §3, ordered 11:55Z): the date exempts only a packet that already exists; a new file is judged whatever its name.
test('the lap rule: an existing packet dated before 2026-12-06 by its file name is not held to it', () => {
  const old = lapPacket('');
  assert.strictEqual(G.decideLap(old + '\n- an edit\n', { name: 'packet_room_thing_2026-12-05.md', set: OPEN, lapLine: LO.lapLine, prior: old }).decision, 'allow');
});

test('the lap rule: an edit that keeps the lap id the packet already had passes after its lap closed; a changed id is judged anew', () => {
  const L307 = [{ ...L306, id: 'L307', chunk: 'the four gate and tool defects' }];
  const before = lapPacket('LAP: L306 — the LAP gate');
  assert.strictEqual(lapDecide(before + '\n## Landed\n- 1a2b3c4d5\n', L307, { prior: before }).decision, 'allow', 'kept id');
  assert.strictEqual(lapDecide(lapPacket('LAP: L308 — the old branches'), L307, { prior: before }).decision, 'deny', 'changed id');
  assert.strictEqual(lapDecide(before, L307, { prior: null }).decision, 'deny', 'a new file');
});

// ── the fix round (O's read §3, ruled 05:0x): one row per change ───────────────────────────────────────────────────────────
test('F3: a lap id not in the open set is refused, also when none is open, and a PARALLEL line does not open it', () => {
  for (const [set, extra] of [[[], ''], [[], HIS], [OPEN, HIS]]) {
    const d = lapDecide(lapPacket('LAP: L309 — another chunk', extra), set);
    assert.strictEqual(d.decision, 'deny', `${set.length} open, ${extra ? 'with' : 'without'} PARALLEL`);
    assert.match(d.reason, /open its row in LAP\.md first/);
  }
});

test('F2 (openSet): every lap in the open set passes, the open one and a `parallel` one, so the first lap is not shut out by the second', () => {
  const set = [L306, L308_PARALLEL];
  assert.strictEqual(lapDecide(lapPacket('LAP: L306 — a mini lap'), set).decision, 'allow', 'L306, the open row');
  assert.strictEqual(lapDecide(lapPacket('LAP: L308 — the 13 old branches', HIS), set).decision, 'allow', 'L308, the parallel row');
});

test('F6: PARALLEL accepts any quote pair that closes right before " (", so his words may hold straight quotes', () => {
  const set = [L306, L308_PARALLEL], second = 'LAP: L308 — the 13 old branches', where = '(2026-12-06, exo_memory/librarian/2026-12-06.laptop.md)';
  const his0252 = 'a "lap" to me is a substanstial chunk of a project, not just output going around in a circle';
  for (const [open, close] of [['"', '"'], ['“', '”'], ["'", "'"], ['‘', '’'], ['«', '»']]) {
    assert.strictEqual(lapDecide(lapPacket(second, `PARALLEL: ${open}${his0252}${close} ${where}`), set).decision, 'allow', `${open}…${close}`);
  }
  assert.strictEqual(lapDecide(lapPacket(second, `PARALLEL: "${his0252}" and more ${where}`), set).decision, 'deny', 'the quote does not close right before " ("');
  assert.strictEqual(lapDecide(lapPacket(second, `PARALLEL: "${his0252}” ${where}`), set).decision, 'deny', 'not a pair');
});

test('F7: a PARALLEL line inside a fenced block does not count', () => {
  const set = [L306, L308_PARALLEL], second = 'LAP: L308 — the 13 old branches';
  for (const fence of ['```', '~~~']) {
    const d = lapDecide(lapPacket(second, `The form:\n${fence}\n${HIS}\n${fence}`), set);
    assert.strictEqual(d.decision, 'deny', fence);
  }
  assert.strictEqual(lapDecide(lapPacket(second, `The form:\n\`\`\`\nPARALLEL: "<his words>" (date, path)\n\`\`\`\n${HIS}`), set).decision, 'allow', 'a real line after the fence');
});

// ── the LAP rule, through the hook as installed, over a fixture room ──────────────────────────────────────────────────
// A room is a git repository only where the row needs one: its rows name the room's commit, origin/main is set, or the test commits into it
// (repo: true). The others read LAP.md from a plain folder, which is what the hook does on a Write or an Edit.
function lapRoom(rows, { originAtRoom = false, lapOpen = true, machine = 'L', repo = originAtRoom || rows.length > 0 } = {}) {
  const root = tmp('tgl-'), loop = path.join(root, 'exo_memory', 'loop'), tools = path.join(root, 'consonance', 'tools');
  fs.mkdirSync(loop, { recursive: true }); fs.mkdirSync(tools, { recursive: true });
  fs.writeFileSync(path.join(root, 'exo_memory', 'BOOT.md'), '# boot\n');
  if (lapOpen === 'no-openSet') fs.writeFileSync(path.join(tools, 'lap-open.js'), `'use strict';\nmodule.exports = { openLap: () => null, lapLine: () => null };\n`);
  else if (lapOpen) {
    if (LO_IS_REAL) fs.copyFileSync(REAL_LAP_OPEN, path.join(tools, 'lap-open.js'));
    else fs.writeFileSync(path.join(tools, 'lap-open.js'), `'use strict';\nmodule.exports = (${stubLapOpen.toString()})();\n`);
  }
  let sha = null;
  if (repo) { git(root, 'init', '-q'); git(root, 'add', '-A'); git(root, 'commit', '-q', '-m', 'room'); sha = git(root, 'rev-parse', 'HEAD').trim(); }
  if (originAtRoom) git(root, 'update-ref', 'refs/remotes/origin/main', sha);
  fs.writeFileSync(path.join(loop, 'LAP.md'), `# LAP\n\n| id | machine | chunk | opened | status | sha |\n|---|---|---|---|---|---|\n${rows(sha).join('\n')}\n`);
  const home = tmp('tgh-');
  fs.writeFileSync(path.join(home, '.consonance.json'), JSON.stringify({ room_path: path.join(root, 'exo_memory', 'BOOT.md'), ...(machine ? { machine_tag: machine } : {}) }));
  return { root, loop, home, data: tmp('tgd-'), sha };
}
function runHookAt(payload, { home, data }, { hook = HOOK, ferry = null, machine = null } = {}) {
  const env = { ...process.env, CONSONANCE_DATA: data, HOME: home, USERPROFILE: home };
  delete env.FERRY_REPO; delete env.CONSONANCE_MACHINE;
  if (ferry) env.FERRY_REPO = ferry;
  if (machine) env.CONSONANCE_MACHINE = machine;
  const r = spawnSync(process.execPath, [hook], { input: JSON.stringify(payload), encoding: 'utf8', windowsHide: true, env });
  assert.strictEqual(r.status, 0, r.stderr);
  return r.stdout ? JSON.parse(r.stdout) : null;
}
const lapRows = (data) => fs.readFileSync(path.join(data, 'tier-gate.jsonl'), 'utf8').trim().split('\n').map(JSON.parse).filter((r) => r.rule === 'lap');
const OPEN_306 = () => ['| L306 | L | the LAP gate | 2026-12-06 04:2x L | open | - |'];

test('the hook refuses a Write of a second lap\'s packet, reading the open lap from the room\'s LAP.md, and passes a mini-lap packet', () => {
  const r = lapRoom(OPEN_306);
  const pane = loopDir();   // a pane's worktree: the open lap is read from the room, not from here
  const file = path.join(pane.loop, LAP_NAME);
  const no = runHookAt({ tool_name: 'Write', tool_input: { file_path: file, content: lapPacket('LAP: L307 — the four gate and tool defects') } }, r);
  assert.ok(denied(no));
  assert.match(no.hookSpecificOutput.permissionDecisionReason, /L306 is open/);
  assert.strictEqual(runHookAt({ tool_name: 'Write', tool_input: { file_path: file, content: lapPacket('LAP: L306 — the packet gate') } }, r), null);
  assert.deepStrictEqual(lapRows(r.data).map((x) => [x.decision, x.lap, x.open]), [['deny', 'L307', 'L306'], ['allow', 'L306', 'L306']]);
});

// AMENDED by name (F3): landed with no next row now refuses; the next lap passes once its row is open.
test('the hook passes a packet for L307 once L306 has landed on origin/main and L307\'s row is open, and refuses it while L306\'s landed sha is not on origin/main', () => {
  const landed = (sha) => [`| L306 | L | the LAP gate | 2026-12-06 04:2x L | landed | ${sha} |`, '| L307 | L | the four gate and tool defects | 2026-12-06 | open | - |'];
  const content = lapPacket('LAP: L307 — the four gate and tool defects');
  const on = lapRoom(landed, { originAtRoom: true });
  assert.strictEqual(runHookAt({ tool_name: 'Write', tool_input: { file_path: path.join(on.loop, LAP_NAME), content } }, on), null);
  const off = lapRoom((sha) => [`| L306 | L | the LAP gate | 2026-12-06 04:2x L | landed | ${sha} |`]);
  assert.ok(denied(runHookAt({ tool_name: 'Write', tool_input: { file_path: path.join(off.loop, LAP_NAME), content } }, off)));
  const none = lapRoom((sha) => [`| L306 | L | the LAP gate | 2026-12-06 04:2x L | landed | ${sha} |`], { originAtRoom: true });
  const out = runHookAt({ tool_name: 'Write', tool_input: { file_path: path.join(none.loop, LAP_NAME), content } }, none);
  assert.ok(denied(out), 'landed, and no row for L307 (F3)');
  assert.match(out.hookSpecificOutput.permissionDecisionReason, /open its row in LAP\.md first/);
});

test('the hook judges a commit: a staged packet for a second lap is refused; an amended packet keeping the lap id it had at HEAD passes', () => {
  const r = lapRoom((sha) => [`| L306 | L | the LAP gate | 2026-12-06 04:2x L | landed | ${sha} |`, '| L307 | L | the four gate and tool defects | 2026-12-06 | open | - |'], { originAtRoom: true });
  const old = `exo_memory/loop/${LAP_NAME}`, fresh = 'exo_memory/loop/packet_room_branches_2026-12-06.md';
  fs.writeFileSync(path.join(r.root, old), lapPacket('LAP: L306 — the LAP gate'));
  git(r.root, 'add', old); git(r.root, 'commit', '-q', '-m', 'L306 packet');   // written while L306 was open
  fs.appendFileSync(path.join(r.root, old), '\n## Landed\n- landed on main\n');
  assert.strictEqual(runHookAt({ tool_name: 'Bash', cwd: r.root, tool_input: { command: `git commit -q -m landed -- ${old}` } }, r), null, 'amended, same id');
  fs.writeFileSync(path.join(r.root, fresh), lapPacket('LAP: L308 — the 13 old branches'));
  git(r.root, 'add', fresh);
  const out = runHookAt({ tool_name: 'Bash', cwd: r.root, tool_input: { command: 'git commit -q -m next' } }, r);
  assert.ok(denied(out), 'a second lap, staged');
  assert.match(out.hookSpecificOutput.permissionDecisionReason, /L307 is open/);
});

// Added at the librarian's ruling on C's §4 items 1-2 (chair, 10:33Z): the load path and the checkout.
test('the hook fails open when it cannot load lap-open.js, and says so in one visible line naming the path, and in the ledger', () => {
  const r = lapRoom(OPEN_306, { lapOpen: false });
  const out = runHookAt({ tool_name: 'Write', tool_input: { file_path: path.join(r.loop, LAP_NAME), content: lapPacket('LAP: L307 — the four gate and tool defects') } }, r);
  assert.ok(out && !denied(out), 'allowed');
  assert.strictEqual(out.systemMessage, `LAP gate off: cannot load lap-open.js (${path.join(r.root, 'consonance', 'tools', 'lap-open.js')})`);
  assert.deepStrictEqual(lapRows(r.data).map((x) => x.decision), ['allow-error']);
  const lost = { home: tmp('tgh-'), data: tmp('tgd-') };   // no room_path and no FERRY_REPO: the line still shows
  const none = runHookAt({ tool_name: 'Write', tool_input: { file_path: path.join(r.loop, LAP_NAME), content: lapPacket('LAP: L307 — x') } }, lost);
  assert.match(none.systemMessage, /^LAP gate off: cannot load lap-open\.js \(/);
});

test('the hook as installed, from a folder with no tools folder beside it, still loads lap-open.js from the room', () => {
  const r = lapRoom(OPEN_306);
  const installed = path.join(r.home, '.claude', 'shell', 'hooks');
  fs.mkdirSync(installed, { recursive: true });
  fs.copyFileSync(HOOK, path.join(installed, 'tier-gate.js'));
  const out = runHookAt({ tool_name: 'Write', tool_input: { file_path: path.join(r.loop, LAP_NAME), content: lapPacket('LAP: L307 — the four gate and tool defects') } }, r, { hook: path.join(installed, 'tier-gate.js') });
  assert.ok(denied(out), 'refused, so the reader loaded');
  assert.match(out.hookSpecificOutput.permissionDecisionReason, /L306 is open/);
});

test('a pane\'s worktree whose LAP.md differs from the room\'s still reads the room\'s, by room_path and by FERRY_REPO', () => {
  const r = lapRoom(OPEN_306);
  const pane = lapRoom(() => ['| L306 | L | the LAP gate | 2026-12-06 04:2x L | dropped | - |', '| L307 | L | the four gate and tool defects | 2026-12-06 | open | - |'], { repo: true });
  const content = lapPacket('LAP: L307 — the four gate and tool defects');
  const write = { tool_name: 'Write', cwd: pane.root, tool_input: { file_path: path.join(pane.loop, LAP_NAME), content } };
  const byRoomPath = runHookAt(write, r);
  assert.ok(denied(byRoomPath), 'room_path');
  assert.match(byRoomPath.hookSpecificOutput.permissionDecisionReason, /L306 is open/);
  const byFerry = runHookAt(write, { home: tmp('tgh-'), data: tmp('tgd-') }, { ferry: r.root });
  assert.ok(denied(byFerry), 'FERRY_REPO');
  const commit = { tool_name: 'Bash', cwd: pane.root, tool_input: { command: `git add exo_memory/loop/${LAP_NAME} && git commit -q -m x -- exo_memory/loop/${LAP_NAME}` } };
  fs.writeFileSync(path.join(pane.loop, LAP_NAME), content);
  assert.ok(denied(runHookAt(commit, r)), 'a commit in the pane');
});

test('openSet through the hook: the open set is this machine\'s (machine_tag), and a reader without openSet turns the gate off visibly', () => {
  const rows = () => ['| L306 | L | the LAP gate | 2026-12-06 04:2x L | open | - |', '| D697 | D | the D chunk | 2026-12-06 | open | - |'];
  const onL = lapRoom(rows, { machine: 'L' });
  const write = (r, lap) => runHookAt({ tool_name: 'Write', tool_input: { file_path: path.join(r.loop, LAP_NAME), content: lapPacket(lap) } }, r);
  assert.strictEqual(write(onL, 'LAP: L306 — a mini lap'), null, 'L306 on L');
  assert.ok(denied(write(onL, 'LAP: D697 — the D chunk')), 'D697 is not open on L');
  const onD = lapRoom(rows, { machine: 'D' });
  assert.strictEqual(write(onD, 'LAP: D697 — the D chunk'), null, 'D697 on D');
  assert.ok(denied(write(onD, 'LAP: L306 — a mini lap')), 'L306 is not open on D');
  const old = lapRoom(OPEN_306, { lapOpen: 'no-openSet' });
  const out = write(old, 'LAP: L307 — x');
  assert.ok(out && !denied(out), 'fails open');
  assert.match(out.systemMessage, /^LAP gate off: cannot load lap-open\.js \(/);
});

// Added at the librarian's ruling on C's §5 hole 1 (chair, 11:08Z): the machine is CONSONANCE_MACHINE, else machine_tag, else none.
test('the machine: with no CONSONANCE_MACHINE and no machine_tag, openSet gets no machine and reads room-wide (never the host name); the env wins over the tag', () => {
  const r = lapRoom(OPEN_306, { machine: null });
  const write = (room, lap, opts) => runHookAt({ tool_name: 'Write', tool_input: { file_path: path.join(room.loop, LAP_NAME), content: lapPacket(lap) } }, room, opts);
  assert.strictEqual(write(r, 'LAP: L306 — a mini lap'), null, 'no tag: L306 is read, room-wide');
  assert.ok(denied(write(r, 'LAP: L307 — x')), 'no tag: still closed to a lap with no row');
  assert.deepStrictEqual(lapRows(r.data).map((x) => [x.decision, x.machine]), [['allow', null], ['deny', null]]);
  const both = lapRoom(() => ['| L306 | L | the LAP gate | 2026-12-06 04:2x L | open | - |', '| D697 | D | the D chunk | 2026-12-06 | open | - |'], { machine: 'L' });
  assert.strictEqual(write(both, 'LAP: D697 — the D chunk', { machine: 'D' }), null, 'CONSONANCE_MACHINE=D over machine_tag L');
  assert.ok(denied(write(both, 'LAP: L306 — a mini lap', { machine: 'D' })), 'L306 is not open on D');
});

// ── the edges from B's read of the fix round (exo_memory/handback/p-l306-readA-B_2026-12-06.md §3; ordered 11:55Z): one row per change ──
test('B1: a NEW packet whose name carries an earlier date is judged; the date exempts only a file that already exists (on disk or at HEAD)', () => {
  const name = 'packet_room_old_2026-12-05.md';
  const fresh = G.decideLap(lapPacket('LAP: L999 — a lap with no row'), { name, set: [], lapLine: LO.lapLine, prior: null });
  assert.strictEqual(fresh.decision, 'deny', 'new, pure');
  assert.match(fresh.reason, /open its row in LAP\.md first/);
  assert.strictEqual(G.decideLap(lapPacket(''), { name: 'packet_2026-12-01_redo_2026-12-06.md', set: OPEN, lapLine: LO.lapLine, prior: null }).decision, 'deny', 'the first date in the name, new file');
  const r = lapRoom(OPEN_306, { repo: true });
  const out = runHookAt({ tool_name: 'Write', tool_input: { file_path: path.join(r.loop, name), content: lapPacket('LAP: L999 — a lap with no row') } }, r);
  assert.ok(denied(out), 'new, through the hook');
  fs.writeFileSync(path.join(r.loop, name), lapPacket(''));   // an old packet with no LAP line, already on disk
  assert.strictEqual(runHookAt({ tool_name: 'Edit', tool_input: { file_path: path.join(r.loop, name), old_string: '- the next chunk', new_string: '- the next chunk, amended' } }, r), null, 'existing, through the hook');
  git(r.root, 'add', '-A'); git(r.root, 'commit', '-q', '-m', 'old packet');
  fs.appendFileSync(path.join(r.loop, name), '\n- amended\n');
  assert.strictEqual(runHookAt({ tool_name: 'Bash', cwd: r.root, tool_input: { command: `git commit -q -m x -- exo_memory/loop/${name}` } }, r), null, 'at HEAD, through a commit');
});

test('B3: with no machine set, the refusal says the read was room-wide and how to set one; with a machine set it does not', () => {
  const D697 = { id: 'D697', machine: 'D', chunk: 'the D chunk', opened: '2026-12-06', status: 'open' };
  const note = '(no machine set: CONSONANCE_MACHINE or machine_tag; read room-wide)';
  const none = G.decideLap(lapPacket('LAP: L306 — a mini lap'), { name: LAP_NAME, set: [D697], lapLine: LO.lapLine, prior: null, machine: null });
  assert.strictEqual(none.decision, 'deny');
  assert.ok(none.reason.includes(note), none.reason);
  const set = G.decideLap(lapPacket('LAP: L306 — a mini lap'), { name: LAP_NAME, set: [D697], lapLine: LO.lapLine, prior: null, machine: 'L' });
  assert.ok(!set.reason.includes('no machine set'), set.reason);
  const r = lapRoom(() => ['| L306 | L | the LAP gate | 2026-12-06 04:2x L | open | - |', '| D697 | D | the D chunk | 2026-12-06 | open | - |'], { machine: null });
  const out = runHookAt({ tool_name: 'Write', tool_input: { file_path: path.join(r.loop, LAP_NAME), content: lapPacket('LAP: L999 — a lap with no row') } }, r);
  assert.ok(denied(out), 'L999 has no row, read room-wide');
  assert.ok(out.hookSpecificOutput.permissionDecisionReason.includes(note), 'through the hook');
});

test('B4: a ">"-quoted PARALLEL line does not count, as F4 skips ">"-quoted LAP lines', () => {
  const set = [L306, L308_PARALLEL], second = 'LAP: L308 — the 13 old branches';
  assert.strictEqual(lapDecide(lapPacket(second, '> ' + HIS), set).decision, 'deny', '"> PARALLEL:"');
  assert.strictEqual(lapDecide(lapPacket(second, '>PARALLEL: "run it beside" (2026-12-06, exo_memory/librarian/2026-12-06.laptop.md)'), set).decision, 'deny', '">PARALLEL:"');
  assert.strictEqual(lapDecide(lapPacket(second, '- ' + HIS), set).decision, 'allow', 'a list bullet still counts');
});

test('B5: "**PARALLEL:**" with the colon inside the bold is read, as TIER_RE reads TIER', () => {
  const set = [L306, L308_PARALLEL], second = 'LAP: L308 — the 13 old branches';
  assert.strictEqual(lapDecide(lapPacket(second, HIS.replace('PARALLEL:', '**PARALLEL:**')), set).decision, 'allow', 'colon inside');
  assert.strictEqual(lapDecide(lapPacket(second, HIS.replace('PARALLEL:', '**PARALLEL**:')), set).decision, 'allow', 'colon outside');
  assert.strictEqual(lapDecide(lapPacket(second, HIS.replace('PARALLEL:', '**PARALLEL**')), set).decision, 'deny', 'no colon at all');
});

test('B6: fences pair by kind: a ``` fence is not closed by ~~~ (nor ~~~ by ```), and a closing fence is at least as long as its opener', () => {
  const set = [L306, L308_PARALLEL], second = 'LAP: L308 — the 13 old branches';
  assert.strictEqual(lapDecide(lapPacket(second, '```\nexample\n~~~\n' + HIS + '\n```'), set).decision, 'deny', '``` then ~~~: still fenced');
  assert.strictEqual(lapDecide(lapPacket(second, '~~~\nexample\n```\n' + HIS + '\n~~~'), set).decision, 'deny', '~~~ then ```: still fenced');
  assert.strictEqual(lapDecide(lapPacket(second, '````\n```\n```\n' + HIS + '\n````'), set).decision, 'deny', 'a ``` pair inside ````: still fenced');
  assert.strictEqual(lapDecide(lapPacket(second, '```\nexample\n```\n' + HIS), set).decision, 'allow', 'closed by its own kind: read');
});

// ── F10 (O's fix-round read §7.4, ordered 11:59Z): a ledger fault refuses every lap, naming the row and the bad word ──────────────────
test('F10: while the reader reports a ledger fault (a status the ledger does not define), every lap id is refused, naming the row and the word', () => {
  const faults = [{ id: 'L307', machine: 'L', word: 'paralel', row: {} }];
  for (const id of ['L306', 'L307']) {
    const d = G.decideLap(lapPacket(`LAP: ${id} — x`), { name: LAP_NAME, set: [L306, { ...L306, id: 'L307', status: 'paralel' }], lapLine: LO.lapLine, prior: null, faults });
    assert.strictEqual(d.decision, 'deny', id);
    assert.match(d.reason, /L307/);
    assert.match(d.reason, /"paralel"/);
  }
  const r = lapRoom(() => ['| L306 | L | the LAP gate | 2026-12-06 04:2x L | open | - |', '| L307 | L | the defects | 2026-12-06 | paralel | - |']);
  const out = runHookAt({ tool_name: 'Write', tool_input: { file_path: path.join(r.loop, LAP_NAME), content: lapPacket('LAP: L306 — a mini lap') } }, r);
  assert.ok(denied(out), 'the real open lap is refused while the ledger has a fault');
  assert.match(out.hookSpecificOutput.permissionDecisionReason, /L307.*"paralel"/);
  const clean = lapRoom(OPEN_306);
  assert.strictEqual(runHookAt({ tool_name: 'Write', tool_input: { file_path: path.join(clean.loop, LAP_NAME), content: lapPacket('LAP: L306 — a mini lap') } }, clean), null, 'no fault: as before');
  const old = lapRoom(OPEN_306, { lapOpen: 'no-openSet' });
  fs.writeFileSync(path.join(old.root, 'consonance', 'tools', 'lap-open.js'), `'use strict';\nconst s = (${stubLapOpen.toString()})();\nmodule.exports = { openSet: s.openSet, lapLine: s.lapLine };\n`);
  const off = runHookAt({ tool_name: 'Write', tool_input: { file_path: path.join(old.loop, LAP_NAME), content: lapPacket('LAP: L306 — x') } }, old);
  assert.ok(off && !denied(off), 'a reader with no fault export: fails open');
  assert.match(off.systemMessage, /^LAP gate off: cannot load lap-open\.js \(/, 'and says so');
});

// ── C's probe of what E's mutants leave alone (exo_memory/handback/p-l306-readE-C_2026-12-06.md §4; ordered 12:10Z): one row each ─────────
test('A1: a reader with openSet and ledgerFaults but no lapLine turns the gate off with the visible line, never silently', () => {
  const r = lapRoom(OPEN_306);
  fs.writeFileSync(path.join(r.root, 'consonance', 'tools', 'lap-open.js'), `'use strict';\nconst s = (${stubLapOpen.toString()})();\nmodule.exports = { openSet: s.openSet, ledgerFaults: s.ledgerFaults };\n`);
  const out = runHookAt({ tool_name: 'Write', tool_input: { file_path: path.join(r.loop, LAP_NAME), content: lapPacket('LAP: L306 — x') } }, r);
  assert.ok(out && !denied(out), 'fails open');
  assert.match(out.systemMessage || '', /^LAP gate off: cannot load lap-open\.js \(/);
});

test('A5: a lower-case "parallel:" line is read', () => {
  const set = [L306, L308_PARALLEL];
  assert.strictEqual(lapDecide(lapPacket('LAP: L308 — the 13 old branches', HIS.replace('PARALLEL:', 'parallel:')), set).decision, 'allow');
});

test('A6: his words may hold " (date, path)"; the last one on the line closes them', () => {
  const set = [L306, L308_PARALLEL];
  const line = 'PARALLEL: "as I said before (2026-12-05, exo_memory/librarian/2026-12-05.md), run them beside it" (2026-12-06, exo_memory/librarian/2026-12-06.laptop.md)';
  assert.strictEqual(lapDecide(lapPacket('LAP: L308 — the 13 old branches', line), set).decision, 'allow');
});

// Restored: written with their code before the convergence rule (12:11:19Z; the code applied at 06:11:13 local), so they stay with it.
test('A7: the second-lap hint names the row whose status is open, not the first row of the set', () => {
  for (const set of [[L308_PARALLEL, L306], [L306, L308_PARALLEL]]) {
    const d = lapDecide(lapPacket('LAP: L309 — another chunk'), set);
    assert.strictEqual(d.decision, 'deny');
    assert.match(d.reason, /\(write LAP: L306\)/, set.map((r) => r.id).join(','));
  }
});

test('a row with no id is a ledger fault: every lap is refused, as the dispatch gate refuses (C §4)', () => {
  const r = lapRoom(OPEN_306);
  fs.writeFileSync(path.join(r.root, 'consonance', 'tools', 'lap-open.js'), `'use strict';\nconst s = (${stubLapOpen.toString()})();\nmodule.exports = { lapLine: s.lapLine, ledgerFaults: () => [], openSet: () => [{ id: 'L306', status: 'open' }, { status: 'open', chunk: 'no id' }] };\n`);
  const out = runHookAt({ tool_name: 'Write', tool_input: { file_path: path.join(r.loop, LAP_NAME), content: lapPacket('LAP: L306 — x') } }, r);
  assert.ok(denied(out), 'fails closed');
  assert.match(out.hookSpecificOutput.permissionDecisionReason, /a row with no id/);
});

test('since 12-25 a packet that is not prove it orders no test run; a bug\'s own test, a prove-it piece and an older packet pass', () => {
  const at = (day, t, line) => G.decide(packet(t, line), { name: `packet_l900_a_${day}.md` }).decision, run = '- run consonance/hooks/a.test.js';
  assert.strictEqual(at('2026-12-25', CHECK, run), 'deny');
  assert.strictEqual(at('2026-12-25', CHECK, '- run the touched files\' tests'), 'deny');
  assert.strictEqual(at('2026-12-25', CHECK, '- the bug: a.test.js shows it, then the fix'), 'allow');
  assert.strictEqual(at('2026-12-25', CHECK, '- build the button and use it once'), 'allow');
  assert.strictEqual(at('2026-12-25', CHECK, '- builders write and run no tests'), 'allow', 'an order that forbids tests is not one that asks for them');
  assert.strictEqual(at('2026-12-25', PROVE, run), 'allow');
  assert.strictEqual(at('2026-12-24', CHECK, run), 'allow');
});
