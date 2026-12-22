// tier-gate.lap.test.js - node --test consonance/hooks/tier-gate.lap.test.js   (L306, pane E: the packet gate's lap rule, rows the mutants asked for)
//
// WHY THIS FILE. lap-gate.mutants.js broke A's lap rule (tier-gate.js decideLap and its hook wiring) one line at a time; 8 mutants left every row in
// tier-gate.test.js green (exo_memory/handback/p-l306-mutants-E_2026-12-06.md §3), and the revised run left a ninth, #18 (§8). Each test below is the row that mutant asked for, one per
// survivor, named by it. Tests only: no gate code is changed here. tier-gate.test.js is A's file and is not touched; these rows sit beside it.
// The rule is tested as a pure function where the survivor was in the rule, and through the hook as installed (a child process reading the payload
// on stdin, over a fixture room with its own LAP.md and origin/main) where it was in the wiring. C's real lap-open.js is the reader throughout.
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const HOOK = path.join(__dirname, 'tier-gate.js');
const G = require('./tier-gate.js');
const LAP_OPEN = path.join(__dirname, '..', 'tools', 'lap-open.js');
const LO = require(LAP_OPEN);

const OS_TMP = process.env.CONSONANCE_OS_TMP || os.tmpdir();
const tmp = (p) => require('../tools/scratch.js').mkdtemp(p, OS_TMP);
const git = (cwd, ...args) => {
  const r = spawnSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'init.defaultBranch=main', '-c', 'core.autocrlf=false', ...args], { cwd, encoding: 'utf8', windowsHide: true });
  if (r.status !== 0) throw new Error(`git ${args.join(' ')}: ${r.stderr}`);
  return r.stdout;
};
const denied = (out) => !!(out && out.hookSpecificOutput && out.hookSpecificOutput.permissionDecision === 'deny');

// AMENDED (prove it names what it touches): a new packet is held to that rule whatever date its name carries, so the fixture names a category
const PROVE = 'TIER: prove it (gate) — seen at once: no; cheap to undo: yes';
const LAP_NAME = 'packet_room_next_2026-12-06.md';
const L306 = { id: 'L306', machine: 'L', chunk: 'the LAP gate', opened: '2026-12-06 04:2x L', status: 'open' };
const L308_PARALLEL = { id: 'L308', machine: 'L', chunk: 'the 13 old branches', opened: '2026-12-06', status: 'parallel' };
const lapPacket = (lapLine, extra = '', tierLine = PROVE) => `# Packet: the next chunk (L, 2026-12-06)\n\n${tierLine}\n${lapLine}\n${extra}\n\n## What to build\n- the next chunk\nREAD FIRST: exo_memory/research/fixture.md\n`;   // AMENDED (the read-first rule): its line
const lapDecide = (text, set, more = {}) => G.decideLap(text, { name: LAP_NAME, set, lapLine: LO.lapLine, ...more });

/** A fixture room: a git repo with C's reader (or `reader`, the source of a stand-in), a LAP.md whose rows may name the room's own commit, and a
 * home whose ~/.consonance.json points at it with machine L. */
function lapRoom(rows, { originAtRoom = false, reader = null, repo = originAtRoom || rows.length > 0 } = {}) {   // a git repository only where the row needs one
  const root = tmp('tgx-'), loop = path.join(root, 'exo_memory', 'loop'), tools = path.join(root, 'consonance', 'tools');
  fs.mkdirSync(loop, { recursive: true }); fs.mkdirSync(tools, { recursive: true });
  fs.writeFileSync(path.join(root, 'exo_memory', 'BOOT.md'), '# boot\n');
  if (reader === null) fs.copyFileSync(LAP_OPEN, path.join(tools, 'lap-open.js'));
  else if (reader !== false) fs.writeFileSync(path.join(tools, 'lap-open.js'), reader);
  let sha = null;
  if (repo) { git(root, 'init', '-q'); git(root, 'add', '-A'); git(root, 'commit', '-q', '-m', 'room'); sha = git(root, 'rev-parse', 'HEAD').trim(); }
  if (originAtRoom) git(root, 'update-ref', 'refs/remotes/origin/main', sha);
  fs.writeFileSync(path.join(loop, 'LAP.md'), `# LAP\n\n| id | machine | chunk | opened | status | sha |\n|---|---|---|---|---|---|\n${rows(sha).join('\n')}\n`);
  const home = tmp('tgxh-');
  fs.writeFileSync(path.join(home, '.consonance.json'), JSON.stringify({ room_path: path.join(root, 'exo_memory', 'BOOT.md'), machine_tag: 'L' }));
  return { root, loop, home, data: tmp('tgxd-') };
}
function runHook(payload, { home, data }) {
  const env = { ...process.env, CONSONANCE_DATA: data, HOME: home, USERPROFILE: home };
  delete env.FERRY_REPO; delete env.CONSONANCE_MACHINE;
  const r = spawnSync(process.execPath, [HOOK], { input: JSON.stringify(payload), encoding: 'utf8', windowsHide: true, env });
  assert.strictEqual(r.status, 0, r.stderr);
  return r.stdout ? JSON.parse(r.stdout) : null;
}
const OPEN_306 = () => ['| L306 | L | the LAP gate | 2026-12-06 04:2x L | open | - |'];

// ── in the rule ───────────────────────────────────────────────────────────────────────────────────────────────────────

// survivor 3, "an undated packet is not held": lapDue holds a packet whose file name carries no date (A's §2, as the tier rule does)
test('an undated packet with no LAP line is refused, as a dated one is', () => {
  const d = G.decideLap(lapPacket(''), { name: 'packet_room_next.md', set: [L306], lapLine: LO.lapLine });
  assert.strictEqual(d.decision, 'deny');
  assert.match(d.reason, /LAP: <id>/);
});

// survivor 5, "the no-LAP refusal does not name the open lap"
test('the refusal of a packet with no LAP line names the lap that is open, so the writer knows what to write', () => {
  const d = lapDecide(lapPacket(''), [L306]);
  assert.strictEqual(d.decision, 'deny');
  assert.match(d.reason, /L306 is open here/);
});

// survivor 8, "lap ids compared with case": A's rule compares ids without case (sameLap)
test('a packet naming the open lap in lower case ("LAP: l306") passes', () => {
  assert.strictEqual(lapDecide(lapPacket('LAP: l306 — a mini lap'), [L306]).decision, 'allow');
});

// survivor 19, "PARALLEL needs no path": the line's date is followed by a comma and words that are not a path
test('a parallel row\'s PARALLEL line whose second slot is not a path ("(2026-12-06, his words)") is refused', () => {
  const d = lapDecide(lapPacket('LAP: L308 — the 13 old branches', 'PARALLEL: "run the old branches beside it" (2026-12-06, his words)'), [L306, L308_PARALLEL]);
  assert.strictEqual(d.decision, 'deny');
});

// survivor 18, "PARALLEL with empty quotes passes": quotes holding no letter carry no words of his. `""` is refused by the length check before the
// letter check is reached, so this row's quotes are three dots: long enough, a quote pair, a date and a path, and only the letter check refuses it
test('a parallel row\'s PARALLEL line whose quotes hold no letter ("...") is refused, with that line quoted', () => {
  const bad = 'PARALLEL: "..." (2026-12-06, exo_memory/librarian/2026-12-06.laptop.md)';
  const d = lapDecide(lapPacket('LAP: L308 — the 13 old branches', bad), [L306, L308_PARALLEL]);
  assert.strictEqual(d.decision, 'deny');
  assert.ok(d.reason.includes(bad), d.reason);
});

// survivor 23, "a malformed PARALLEL line gets no form": the refusal quotes the line it could not read, not only the form
test('a malformed PARALLEL line is refused with that line quoted and the form the gate reads', () => {
  const bad = 'PARALLEL: run the old branches beside it (2026-12-06, exo_memory/librarian/2026-12-06.laptop.md)';
  const d = lapDecide(lapPacket('LAP: L308 — the 13 old branches', bad), [L306, L308_PARALLEL]);
  assert.strictEqual(d.decision, 'deny');
  assert.ok(d.reason.includes(bad), d.reason);
  assert.ok(d.reason.includes(G.PARALLEL_FORM), d.reason);
});

// ── through the hook ──────────────────────────────────────────────────────────────────────────────────────────────────

// survivor 13, "a Write or Edit reads no prior": the hook reads the packet on disk as the prior, so an edit keeping its lap id passes after that
// lap has landed and the next is open
test('the hook allows an Edit of an L306 packet that keeps its lap id, after L306 has landed and L307 is open', () => {
  const r = lapRoom((sha) => [`| L306 | L | the LAP gate | 2026-12-06 04:2x L | landed | ${sha} |`, '| L307 | L | the four gate and tool defects | 2026-12-06 | open | - |'], { originAtRoom: true });
  const file = path.join(r.loop, LAP_NAME);
  fs.writeFileSync(file, lapPacket('LAP: L306 — the LAP gate'));
  const out = runHook({ tool_name: 'Edit', tool_input: { file_path: file, old_string: '- the next chunk\n', new_string: '- the next chunk\n\n## Landed\n- on main\n' } }, r);
  assert.strictEqual(out, null, JSON.stringify(out));
});

// survivor 3 of the last run (§11), "an undated packet is not held": since A 9c1fcf909 an undated name exempts only a packet that already
// exists, so the row above for a new undated packet never reaches it; this one edits an existing undated packet to name a second lap
test('the hook refuses an Edit that moves an existing undated packet to a second lap while L306 is open', () => {
  const r = lapRoom(OPEN_306);
  const file = path.join(r.loop, 'packet_room_next.md');
  fs.writeFileSync(file, lapPacket('LAP: L306 — the LAP gate'));
  const out = runHook({ tool_name: 'Edit', tool_input: { file_path: file, old_string: 'LAP: L306 — the LAP gate', new_string: 'LAP: L307 — a second lap' } }, r);
  assert.ok(denied(out), JSON.stringify(out));
});

// survivor 31, "the off line is dropped from a deny": A's §4, a tier refusal and the off line ride in the one output
test('with the reader unloadable, a packet refused by the tier rule is denied AND carries the visible off line', () => {
  const r = lapRoom(OPEN_306, { reader: false });
  const out = runHook({ tool_name: 'Write', tool_input: { file_path: path.join(r.loop, LAP_NAME), content: lapPacket('LAP: L306 — a mini lap', '', '') } }, r);
  assert.ok(denied(out), JSON.stringify(out));
  assert.match(out.hookSpecificOutput.permissionDecisionReason, /TIER/);
  assert.strictEqual(out.systemMessage, `LAP gate off: cannot load lap-open.js (${path.join(r.root, 'consonance', 'tools', 'lap-open.js')})`);
});

// survivor 33, "an openLap with no id is trusted" (since the fix round, openSet). AMENDED by name in the last round: the rule changed at A 9c1fcf909
// (C's read of E, §4; F10): a row with no id is no longer a reason to turn the rule off, it is a ledger fault, and every lap is refused, naming it.
// The stub now exports ledgerFaults (A1 requires it). The refusal must NAME the fault: with the fault list dropped, the packet is still refused,
// but as "undefined is open here", which is the mutant this row exists to see
test('a reader whose openSet returns a row with no id refuses every lap, naming "a row with no id" as a ledger fault', () => {
  const stub = `'use strict';\nconst real = require(${JSON.stringify(LAP_OPEN)});\nmodule.exports = { openSet: () => [{ chunk: 'the LAP gate' }], lapLine: real.lapLine, ledgerFaults: () => [] };\n`;
  const r = lapRoom(OPEN_306, { reader: stub });
  const out = runHook({ tool_name: 'Write', tool_input: { file_path: path.join(r.loop, LAP_NAME), content: lapPacket('LAP: L306 — x') } }, r);
  assert.ok(denied(out), JSON.stringify(out));
  assert.match(out.hookSpecificOutput.permissionDecisionReason, /a row with no id/);
});

// ── a write of the ledger itself ─────────────────────────────────────────────────────────────────────────────────────
// The rows are judged by the room's reader (lap-open.js, rowWriteFaults; its own suite has the cases); here the hook is run over a fixture room.

const L307 = (status, chunk = 'the defects') => `| L307 | L | ${chunk} | 2026-12-06 | ${status} | - |`;
const SAID = 'the defects. PARALLEL: "run it beside" (2026-12-06, room/words.md:43)';
const ledgerOf = (r) => path.join(r.loop, 'LAP.md');
const ledgerWrite = (r, ...rows) => ({ tool_name: 'Write', tool_input: { file_path: ledgerOf(r), content: fs.readFileSync(ledgerOf(r), 'utf8') + rows.join('\n') + '\n' } });
const rowRows = (r) => fs.readFileSync(path.join(r.data, 'tier-gate.jsonl'), 'utf8').trim().split('\n').map(JSON.parse).filter((x) => x.rule === 'lap-row');

test('the hook refuses a Write of the ledger that opens a second lap on a machine, naming the row, the lap already open and both ways to pass; the first closed in the same write passes', () => {
  const r = lapRoom(OPEN_306), out = runHook(ledgerWrite(r, L307('open')), r);
  assert.ok(denied(out), JSON.stringify(out));
  const why = out.hookSpecificOutput.permissionDecisionReason;
  assert.match(why, /^lap ledger gate: LAP\.md is refused\. /);
  assert.match(why, /L307 .*L306 is already open on L/);
  assert.match(why, /landed <sha>/);
  assert.match(why, /dropped/);
  assert.ok(why.includes(G.PARALLEL_FORM), why);
  const both = ledgerWrite(r, L307('open'));
  both.tool_input.content = both.tool_input.content.replace('| open | - |', '| landed 1a2b3c4d5 | 1a2b3c4d5 |');
  assert.strictEqual(runHook(both, r), null);
  assert.deepStrictEqual(rowRows(r).map((x) => [x.file, x.decision]), [['LAP.md', 'deny'], ['LAP.md', 'allow']]);
});

test('the hook refuses a parallel row without the words, giving the form, and passes one with them beside the open lap', () => {
  const r = lapRoom(OPEN_306), out = runHook(ledgerWrite(r, L307('parallel')), r);
  assert.ok(denied(out), JSON.stringify(out));
  assert.match(out.hookSpecificOutput.permissionDecisionReason, /L307 is parallel/);
  assert.ok(out.hookSpecificOutput.permissionDecisionReason.includes(G.PARALLEL_FORM));
  assert.strictEqual(runHook(ledgerWrite(r, L307('parallel', SAID)), r), null);
});

test('one refusal of a ledger write names every row at fault', () => {
  const r = lapRoom(OPEN_306), out = runHook(ledgerWrite(r, L307('open'), L307('parallel').replace('L307', 'L308')), r);
  assert.match(out.hookSpecificOutput.permissionDecisionReason, /L307[\s\S]*L308 is parallel/);
});

test('the hook judges an Edit and a MultiEdit of the ledger by the file they would leave, on a path with either slash', () => {
  const r = lapRoom(() => [...OPEN_306(), L307('dropped')]);
  const open = { old_string: L307('dropped'), new_string: L307('open') }, close = { old_string: '04:2x L | open |', new_string: '04:2x L | dropped |' };
  for (const file of [ledgerOf(r).replace(/\//g, '\\'), ledgerOf(r).replace(/\\/g, '/')]) assert.ok(denied(runHook({ tool_name: 'Edit', tool_input: { file_path: process.platform === 'win32' ? file : ledgerOf(r), ...open } }, r)), file);
  assert.ok(denied(runHook({ tool_name: 'MultiEdit', tool_input: { file_path: ledgerOf(r), edits: [open] } }, r)));
  assert.strictEqual(runHook({ tool_name: 'MultiEdit', tool_input: { file_path: ledgerOf(r), edits: [open, close] } }, r), null, 'the first lap closed in the same write');
  assert.strictEqual(runHook({ tool_name: 'Edit', tool_input: { file_path: ledgerOf(r), ...close } }, r), null, 'closing a row');
});

test('the hook leaves a file of the same name elsewhere alone, and lets through a ledger write it cannot read whole, with a row that says so', () => {
  const r = lapRoom(OPEN_306), write = ledgerWrite(r, L307('open'));
  assert.strictEqual(runHook({ ...write, tool_input: { ...write.tool_input, file_path: path.join(r.root, 'LAP.md') } }, r), null);
  assert.strictEqual(runHook({ tool_name: 'Edit', tool_input: { file_path: ledgerOf(r), old_string: 'nowhere', new_string: 'x' } }, r), null);
  assert.strictEqual(runHook({ tool_name: 'Write', tool_input: { file_path: ledgerOf(r), content: 42 } }, r), null);
  assert.deepStrictEqual(rowRows(r).map((x) => x.decision), ['allow-unread', 'allow-unread']);
});

test('a room whose reader cannot be loaded, cannot judge a ledger write, or throws, lets the write through with one visible line and a row', () => {
  for (const reader of [false, 'module.exports = { openSet: () => [] };\n', 'module.exports = { rowWriteFaults: () => { throw new Error("no"); } };\n', 'module.exports = { rowWriteFaults: () => null };\n']) {
    const r = lapRoom(OPEN_306, { reader }), out = runHook(ledgerWrite(r, L307('open')), r);
    assert.ok(out && !denied(out), String(reader));
    assert.match(out.systemMessage, /^LAP ledger gate off: .*lap-open\.js/, String(reader));
    assert.deepStrictEqual(rowRows(r).map((x) => x.decision), ['allow-error']);
  }
});

test('the hook refuses a commit that carries a second open row, staged or named, against the ledger at HEAD; and passes one that does not carry it', () => {
  const r = lapRoom(OPEN_306, { repo: true }), rel = 'exo_memory/loop/LAP.md', commit = (args) => runHook({ tool_name: 'Bash', cwd: r.root, tool_input: { command: `git commit -q -m x${args}` } }, r);
  git(r.root, 'add', rel); git(r.root, 'commit', '-q', '-m', 'ledger');
  fs.appendFileSync(ledgerOf(r), L307('open') + '\n');
  const named = commit(` -- ${rel}`);
  assert.ok(denied(named), 'named');
  assert.match(named.hookSpecificOutput.permissionDecisionReason, /L306 is already open on L/);
  git(r.root, 'add', rel);
  assert.ok(denied(commit('')), 'staged');
  fs.writeFileSync(path.join(r.root, 'b.txt'), 'b');
  assert.strictEqual(commit(' -- b.txt'), null, 'staged, and the commit names only another file');
  git(r.root, 'reset', '-q');
  const adding = (what) => runHook({ tool_name: 'Bash', cwd: r.root, tool_input: { command: `git add ${what} && git commit -q -m x` } }, r);
  for (const what of [rel, '-A']) assert.ok(denied(adding(what)), `staged by the same command: ${what}`);
  assert.strictEqual(adding('b.txt'), null, 'the command stages only another file');
  git(r.root, 'add', rel);
  fs.writeFileSync(ledgerOf(r), fs.readFileSync(ledgerOf(r), 'utf8').replace('| open | - |', '| dropped | - |')); git(r.root, 'add', rel);
  assert.strictEqual(commit(''), null, 'the first lap closed in the same commit');
  fs.appendFileSync(ledgerOf(r), OPEN_306()[0].replace('L306', 'L305') + '\n'); git(r.root, 'add', rel); git(r.root, 'commit', '-q', '-m', 'two open, before the rule');
  fs.appendFileSync(ledgerOf(r), L307('dropped').replace('L307', 'L308') + '\n'); git(r.root, 'add', rel);
  assert.strictEqual(commit(''), null, 'what HEAD already held is not this commit\'s');
});

// ── one landing per lap ───────────────────────────────────────────────────────────────────────────────────────────────
// The rule is tested on text with what it reads from the packet's tree handed in (the other landing packets beside it, the hand-back folder's
// names), and through the hook as installed over a fixture room, for a Write, an Edit and a commit.

const LAND = 'packet_l306_land_2026-12-22.md', LAND2 = 'packet_l306_land2_2026-12-22.md';
const MIDLAP = 'MID-LAP LANDING: B needs the meter fix on main, because the reader node builds on it';
const landing = (extra = '', lap = 'L306') => `# Packet ${lap}, landing (Harmonia): the lap's work\n\nLAP: ${lap} — the LAP gate\nTIER: prove it (push) — seen at once: no; cheap to undo: yes\nSPLIT: every pane has its piece; the lander lands once.\nREAD FIRST: exo_memory/research/fixture.md\n${extra}\n\n## The landing\n- merge, check, push\n`;
const landDecide = (name, text, more = {}) => G.decideLanding(text, { name, prior: null, lapLine: LO.lapLine, others: [], handbacks: [], ...more });
const FIRST = { name: LAND, text: landing() };

test('a lap\'s first landing packet passes; a second one beside it is refused, naming the first and the line to add', () => {
  assert.strictEqual(landDecide(LAND, landing()).decision, 'allow');
  const d = landDecide(LAND2, landing(), { others: [FIRST] });
  assert.strictEqual(d.decision, 'deny');
  assert.ok(d.reason.includes(LAND), d.reason);
  assert.ok(d.reason.includes(G.MIDLAP_FORM), d.reason);
});

test('near misses pass: another lap\'s landing packet beside it, and a builder\'s packet named for its landing whose title is not addressed to the lander', () => {
  assert.strictEqual(landDecide(LAND2, landing(), { others: [{ name: 'packet_l305_land_2026-12-22.md', text: landing('', 'L305') }] }).decision, 'allow', 'another lap');
  const builder = { name: 'packet_l306_meter_land_2026-12-22.md', text: landing().replace(/^# .*$/m, '# Packet: the meter, re-registered for its landing') };
  assert.strictEqual(landDecide(LAND, landing(), { others: [builder] }).decision, 'allow', 'a builder packet beside it is not a landing');
  assert.strictEqual(landDecide(builder.name, builder.text, { others: [FIRST] }).why, 'not a landing packet');
  // the landing sits straight after the lap id: a piece's own packet is not one even when its title speaks of the lander
  assert.strictEqual(landDecide(builder.name, landing(), { others: [FIRST] }).why, 'not a landing packet');
  assert.strictEqual(landDecide(LAND, landing(), { others: [FIRST] }).decision, 'allow', 'the packet itself, read from its own folder, is not its sibling');
  assert.strictEqual(landDecide(LAND2, landing().replace(/^# .*$/m, '# Packet: a second read of the meter'), { others: [FIRST] }).why, 'not a landing packet', 'named for a landing, not addressed to the lander');
});

test('a landing packet is read by its name and its title: a re-landing is one, and a line above the title does not hide it', () => {
  assert.strictEqual(landDecide('packet_l306_reland_2026-12-22.md', landing(), { others: [FIRST] }).decision, 'deny');
  assert.strictEqual(landDecide(LAND2, 'A note above the title.\n\n' + landing(), { others: [FIRST] }).decision, 'deny');
  assert.strictEqual(landDecide(LAND2, landing(), { others: [{ name: LAND, text: 'A note above the title.\n\n' + landing() }] }).decision, 'deny', 'and the sibling is read the same way');
  assert.strictEqual(landDecide(LAND2, landing().replace('(Harmonia)', '(for the lander)'), { others: [FIRST] }).decision, 'deny', 'addressed to the lander by that word');
});

test('the MID-LAP LANDING line lets a second landing through; the form\'s own blanks, a fenced or quoted line, or one with no why do not', () => {
  const beside = { others: [FIRST] };
  for (const ok of [MIDLAP, '- ' + MIDLAP, '**MID-LAP LANDING:** B needs the meter fix on main because the reader node builds on it.', 'mid-lap landing: the chair needs it on main, because the demo is at noon',
    'MID-LAP LANDING: B needs the meter fix on origin/main, because the reader node builds on it', 'MID-LAP LANDING: B needs the meter fix on main now; because the reader node builds on it']) {
    assert.strictEqual(landDecide(LAND2, landing(ok), beside).decision, 'allow', ok);
  }
  for (const bad of [G.MIDLAP_FORM, 'MID-LAP LANDING: B needs the meter fix on main', 'MID-LAP LANDING: yes', '> ' + MIDLAP, '```\n' + MIDLAP + '\n```', 'As ruled: ' + MIDLAP, 'MID-LAP LANDING: B needs tbd on main, because n/a']) {
    assert.strictEqual(landDecide(LAND2, landing(bad), beside).decision, 'deny', bad);
  }
  const d = landDecide(LAND2, landing('MID-LAP LANDING: B wants it'), beside);
  assert.ok(d.reason.includes('MID-LAP LANDING: B wants it'), d.reason);
  assert.match(d.reason, /not in the form the gate reads/);
});

test('a landing that carries the line does not count against the lap\'s one: the end landing passes beside it, and beside its hand-back', () => {
  const EARLY = 'packet_l306_land1_2026-12-22.md', in1 = ['p-l306-land1-R_2026-12-22.md'];
  assert.strictEqual(landDecide(LAND, landing(), { others: [{ name: EARLY, text: landing(MIDLAP) }] }).decision, 'allow');
  assert.strictEqual(landDecide(LAND, landing(), { others: [{ name: EARLY, text: landing(MIDLAP) }], handbacks: in1 }).decision, 'allow');
  assert.strictEqual(landDecide(LAND, landing(), { others: [{ name: EARLY, text: landing() }] }).decision, 'deny', 'an early landing that does not say so counts');
  assert.strictEqual(landDecide(LAND, landing(), { prior: landing(), others: [{ name: EARLY, text: landing() }], handbacks: in1 }).decision, 'deny', 'and so does its hand-back');
});

test('a landing hand-back of the lap that is not this packet\'s own is a landing had, on an edit too; its own hand-back in means it has landed', () => {
  const other = ['p-l306-land1-R_2026-12-22_evidence', 'p-l306-meter-B_2026-12-22.md', 'p-l305-land-R_2026-12-21.md', 'p-l3060-land-R_2026-12-22.md'];
  assert.strictEqual(landDecide(LAND, landing(), { prior: landing(), handbacks: other }).decision, 'allow', 'an evidence folder, a builder\'s hand-back, other laps\' landings');
  const d = landDecide(LAND, landing(), { prior: landing(), handbacks: [...other, 'p-l306-land1-R_2026-12-22.md'] });
  assert.strictEqual(d.decision, 'deny');
  assert.ok(d.reason.includes('p-l306-land1-r'), d.reason);
  assert.strictEqual(landDecide(LAND, landing(), { prior: landing(), handbacks: ['p-l306-reland-Q_2026-12-22.md'] }).decision, 'deny', 'a re-landing');
  for (const piece of ['p-l306-landmark-B_2026-12-22.md', 'p-l306-landing-fresh-O_2026-12-22.md', 'p-l306-land-read-B_2026-12-22.md', 'p-l306-land2-ready.md']) {   // the last would read as land2 by seat r, were the seat not one letter
    assert.strictEqual(landDecide(LAND, landing(), { prior: landing(), handbacks: [piece] }).decision, 'allow', `a piece whose name only starts like one: ${piece}`);
  }
  const both = { others: [{ name: LAND2, text: landing() }], handbacks: ['p-l306-land1-R_2026-12-22.md', 'p-l306-land-R_2026-12-22.md'] };
  const done = landDecide(LAND, landing(), { prior: landing(), ...both });
  assert.strictEqual(done.decision, 'allow');
  assert.strictEqual(done.why, 'its own landing is in');
  assert.strictEqual(landDecide(LAND, landing(), { prior: undefined, ...both }).why, 'its own landing is in', 'and so at its first commit');
});

test('a hand-back that reads as a new landing packet\'s own is an earlier landing\'s: a new file has not landed, nor has one dated after the hand-back', () => {
  const in0 = ['p-l306-land-R_2026-12-22.md'], NEXT_DAY = 'packet_l306_land_2026-12-23.md';
  const d = landDecide(NEXT_DAY, landing(), { handbacks: in0 });
  assert.strictEqual(d.decision, 'deny', 'a new file under the first landing\'s name stem');
  assert.ok(d.reason.includes('p-l306-land-r'), d.reason);
  assert.strictEqual(landDecide(NEXT_DAY, landing(), { prior: landing(), handbacks: in0 }).decision, 'deny', 'dated after the hand-back, so not its own');
  assert.strictEqual(landDecide(LAND, landing(), { prior: landing(), handbacks: in0 }).why, 'its own landing is in', 'on or after the packet\'s date, its own');
});

test('its other work is still out: a landing packet written new into a pass that is partly in is refused, naming what is out; the lap\'s opening packet is not', () => {
  const partly = { in: ['meter'], out: ['reader', 'rows'] };
  const d = landDecide(LAND, landing(), { pass: partly });
  assert.strictEqual(d.decision, 'deny');
  assert.match(d.reason, /other work is still out \(out: reader, rows; in: meter\)/);
  assert.ok(d.reason.includes(G.MIDLAP_FORM), d.reason);
  assert.strictEqual(landDecide(LAND, landing(MIDLAP), { pass: partly }).decision, 'allow', 'with the line');
  assert.strictEqual(landDecide(LAND, landing(), { pass: { in: [], out: ['meter', 'reader'] } }).decision, 'allow', 'as the lap opens, nothing is in');
  assert.strictEqual(landDecide(LAND, landing(), { pass: { in: ['meter', 'reader'], out: [] } }).decision, 'allow', 'at the lap\'s end, everything is in');
  assert.strictEqual(landDecide(LAND, landing(), { pass: null }).decision, 'allow', 'a pass this machine cannot read');
  assert.strictEqual(landDecide(LAND, landing('- one more pin'), { prior: landing(), pass: partly }).decision, 'allow', 'an edit to the packet the lap opened with');
  assert.strictEqual(landDecide(LAND, landing(), { prior: undefined, pass: partly }).decision, 'allow', 'nor its first commit');
});

const blobId = (text) => require('crypto').createHash('sha1').update(`blob ${Buffer.byteLength(text)}\0`).update(text).digest('hex');
/** A fixture ledger: the app's registry and lap ledger in a data folder, and the lap's graph file in a room. registered: [[lap, digest,
 * extends | null]] in order, the digest 'NOW' standing for the graph file's own; handed: [[lap, digest, from, ok]]. */
function ledger(graph, registered, handed) {
  const data = tmp('tgp-'), room = tmp('tgr-'), loop = path.join(room, 'exo_memory', 'loop'), text = JSON.stringify({ lap: 'L306', ...graph });
  fs.mkdirSync(loop, { recursive: true });
  fs.writeFileSync(path.join(loop, 'pass.json'), text);
  const d = (x) => (x === 'NOW' ? blobId(text) : x);
  fs.writeFileSync(path.join(data, 'graph-registry.jsonl'), registered.map(([lap, digest, ext]) => JSON.stringify({ at: 1, by: 'chair', digest: d(digest), lap, path: 'exo_memory/loop/pass.json', ...(ext ? { extends: d(ext) } : {}) })).join('\n') + '\n');
  fs.writeFileSync(path.join(data, 'lap.jsonl'), [JSON.stringify({ chain: 'dispatch', lap: 'L306', stage: 'chain' }),
    ...handed.map(([lap, digest, from, ok]) => JSON.stringify({ at: 2, by: 'app', chain: 'graph-edge', digest: d(digest), from, to: 'harmonia', lap, ok, stage: 'chain' }))].join('\n') + '\n');
  return { data, room, loop };
}
function passOf(id, fx) {
  const keep = { d: process.env.CONSONANCE_DATA, f: process.env.FERRY_REPO };
  process.env.CONSONANCE_DATA = fx.data; process.env.FERRY_REPO = fx.room;
  try { return G.passState(id); } finally {
    if (keep.d === undefined) delete process.env.CONSONANCE_DATA; else process.env.CONSONANCE_DATA = keep.d;
    if (keep.f === undefined) delete process.env.FERRY_REPO; else process.env.FERRY_REPO = keep.f;
  }
}
const nodes = (...ids) => ids.map((id) => ({ id }));

test('the pass is read from this machine\'s ledger as the app reads it: a piece is in once it has handed on, green or red, under the registration made last', () => {
  const one = ledger({ nodes: nodes('meter', 'reader', 'rows') }, [['L307', 'x1', null], ['L306', 'NOW', null]],
    [['L306', 'NOW', 'meter', true], ['L306', 'NOW', 'reader', false], ['L306', 'NOW', 'harmonia', true], ['L307', 'x1', 'rows', true]]);
  assert.deepStrictEqual(passOf('L306', one), { in: ['meter', 'reader'], out: ['rows'] }, 'green and red are in; a delivery from the lander and another lap\'s rows are not');
  assert.deepStrictEqual(passOf('l306', one), { in: ['meter', 'reader'], out: ['rows'] }, 'the lap id without case');
  assert.strictEqual(passOf('L399', one), null, 'a lap with no registration here');
  assert.strictEqual(passOf('L306', { data: tmp('tgp-'), room: one.room }), null, 'no ledger');
  fs.appendFileSync(path.join(one.loop, 'pass.json'), '\n');
  assert.strictEqual(passOf('L306', one), null, 'a graph file saved since the registration is not this pass\'s graph');
});

test('a second pass starts with nothing in; one that extends the first neither waits for its pieces again nor counts them as in; a piece below a red is not waited for', () => {
  const again = ledger({ nodes: nodes('meter', 'reader') }, [['L306', 'd1', null], ['L306', 'NOW', null]], [['L306', 'd1', 'meter', true]]);
  assert.deepStrictEqual(passOf('L306', again), { in: [], out: ['meter', 'reader'] }, 'registered anew: the first pass\'s hand-ons are not this pass\'s');
  const grown = ledger({ nodes: nodes('meter', 'reader', 'rows', 'fix') }, [['L306', 'd1', null], ['L306', 'd2', 'd1'], ['L306', 'NOW', 'd2']], [['L306', 'd1', 'meter', true], ['L306', 'd2', 'reader', true]]);
  assert.deepStrictEqual(passOf('L306', grown), { in: [], out: ['rows', 'fix'] }, 'as an extension opens, nothing is in, and what handed on before is not waited for');
  fs.appendFileSync(path.join(grown.data, 'lap.jsonl'), JSON.stringify({ chain: 'graph-edge', digest: blobId(fs.readFileSync(path.join(grown.loop, 'pass.json'), 'utf8')), from: 'rows', to: 'harmonia', lap: 'L306', ok: true }) + '\n');
  assert.deepStrictEqual(passOf('L306', grown), { in: ['rows'], out: ['fix'] }, 'and then partly in');
  const red = ledger({ nodes: nodes('tools', 'blockout', 'stills', 'relabel'), edges: [{ from: 'tools', to: 'blockout' }, { from: 'blockout', to: 'stills' }] },
    [['L306', 'NOW', null]], [['L306', 'NOW', 'tools', false], ['L306', 'NOW', 'relabel', true]]);
  assert.deepStrictEqual(passOf('L306', red), { in: ['tools', 'relabel'], out: [] }, 'what sits below a red never hands on: the pass is over');
});

test('an edit to a packet that was already the lap\'s landing is not un-admitted by a later sibling; one that only now becomes it is judged', () => {
  const later = { name: LAND2, text: landing() }, draft = landing().replace(/^# .*$/m, '# A draft');
  assert.strictEqual(landDecide(LAND, landing('- one more pin'), { prior: landing(), others: [later] }).decision, 'allow');
  assert.strictEqual(landDecide(LAND, landing(), { prior: landing('', 'L305'), others: [later] }).decision, 'deny', 'moved onto a lap that has a landing');
  assert.strictEqual(landDecide(LAND, landing(), { prior: draft, others: [later] }).decision, 'deny', 'its title only now addressed to the lander');
  assert.strictEqual(landDecide(LAND, landing(), { prior: landing(MIDLAP), others: [later] }).decision, 'deny', 'its line only now taken out');
});

test('older landing packets are not re-judged: one that exists under an earlier date passes; a new one given an earlier date is judged', () => {
  const OLD = 'packet_l306_land2_2026-12-21.md';
  assert.strictEqual(landDecide(OLD, landing(), { prior: landing(), others: [FIRST] }).why, 'dated before the rule');
  assert.strictEqual(landDecide(OLD, landing(), { prior: null, others: [FIRST] }).decision, 'deny');
});

test('where the rule cannot know, it allows: a landing packet whose LAP line is not read, and a room with no reader', () => {
  assert.strictEqual(landDecide(LAND2, landing().replace(/^LAP:.*$/m, 'The lap is L306.'), { others: [FIRST] }).why, 'no lap read');
  assert.strictEqual(G.decideLanding(landing(), { name: LAND2, prior: null, others: [FIRST], handbacks: [] }).decision, 'allow');
});

test('the hook refuses a Write of a second landing packet beside the lap\'s first, and passes it with the line', () => {
  const r = lapRoom(OPEN_306);
  fs.writeFileSync(path.join(r.loop, LAND), landing());
  const out = runHook({ tool_name: 'Write', tool_input: { file_path: path.join(r.loop, LAND2), content: landing() } }, r);
  assert.ok(denied(out), JSON.stringify(out));
  assert.match(out.hookSpecificOutput.permissionDecisionReason, /landing gate/);
  assert.ok(out.hookSpecificOutput.permissionDecisionReason.includes(LAND));
  assert.strictEqual(runHook({ tool_name: 'Write', tool_input: { file_path: path.join(r.loop, LAND2), content: landing(MIDLAP) } }, r), null);
  const rows = fs.readFileSync(path.join(r.data, 'tier-gate.jsonl'), 'utf8').trim().split('\n').map(JSON.parse).filter((x) => x.rule === 'landing');
  assert.deepStrictEqual(rows.map((x) => [x.decision, x.lap]), [['deny', 'L306'], ['allow', 'L306']]);
});

test('the hook refuses a Write of a new landing packet into a pass its ledger shows partly in, and does not judge a commit of one by the pass', () => {
  const r = lapRoom(OPEN_306, { repo: true });
  const graph = JSON.stringify({ lap: 'L306', nodes: nodes('meter', 'reader') }), d1 = blobId(graph);
  fs.writeFileSync(path.join(r.loop, 'pass.json'), graph);
  fs.writeFileSync(path.join(r.data, 'graph-registry.jsonl'), JSON.stringify({ at: 1, by: 'chair', digest: d1, lap: 'L306', path: 'exo_memory/loop/pass.json' }) + '\n');
  const write = { tool_name: 'Write', tool_input: { file_path: path.join(r.loop, LAND), content: landing() } };
  const delivered = JSON.stringify({ at: 1, by: 'app', chain: 'graph-edge', digest: d1, from: 'harmonia', to: 'meter', lap: 'L306', ok: true, root: true }) + '\n';
  fs.writeFileSync(path.join(r.data, 'lap.jsonl'), delivered);
  assert.strictEqual(runHook(write, r), null, 'as the lap opens: registered and delivered, nothing in');
  fs.writeFileSync(path.join(r.data, 'lap.jsonl'), delivered + JSON.stringify({ at: 2, by: 'app', chain: 'graph-edge', digest: d1, from: 'meter', to: 'harmonia', lap: 'L306', ok: true }) + '\n');
  const out = runHook(write, r);
  assert.ok(denied(out), JSON.stringify(out));
  assert.match(out.hookSpecificOutput.permissionDecisionReason, /other work is still out \(out: reader; in: meter\)/);
  assert.strictEqual(runHook({ tool_name: 'Write', tool_input: { file_path: path.join(r.loop, LAND), content: landing('LEDGER ID: L310') } }, r), null, 'the pass is read under the packet\'s ledger id, and that one has no registration here');
  fs.writeFileSync(path.join(r.loop, LAND), landing());
  assert.strictEqual(runHook({ tool_name: 'Bash', cwd: r.root, tool_input: { command: `git commit -q -m land -- exo_memory/loop/${LAND}` } }, r), null, 'its first commit can come later');
});

test('the hook judges an Edit of a landing packet once an early landing\'s hand-back is in, and a commit that carries a second landing packet', () => {
  const r = lapRoom(OPEN_306, { repo: true }), back = path.join(r.root, 'exo_memory', 'handback');
  // an early landing ordered by a message has left its hand-back; the lap's landing packet is written after it, and is a new file
  fs.mkdirSync(back); fs.writeFileSync(path.join(back, 'p-l306-land-R_2026-12-22.md'), 'VERDICT: GREEN\n');
  assert.ok(denied(runHook({ tool_name: 'Write', tool_input: { file_path: path.join(r.loop, LAND), content: landing() } }, r)), 'a new file has not landed');
  fs.rmSync(back, { recursive: true });
  fs.writeFileSync(path.join(r.loop, LAND), landing());
  const edit = { tool_name: 'Edit', tool_input: { file_path: path.join(r.loop, LAND), old_string: '- merge, check, push', new_string: '- merge, check, push, and one more pin' } };
  assert.strictEqual(runHook(edit, r), null, 'no landing yet');
  fs.mkdirSync(back); fs.writeFileSync(path.join(back, 'p-l306-land1-R_2026-12-22.md'), 'VERDICT: GREEN\n');
  const out = runHook(edit, r);
  assert.ok(denied(out), JSON.stringify(out));
  assert.ok(out.hookSpecificOutput.permissionDecisionReason.includes('p-l306-land1-r'));
  fs.rmSync(back, { recursive: true });
  fs.writeFileSync(path.join(r.loop, LAND2), landing());
  assert.ok(denied(runHook({ tool_name: 'Bash', cwd: r.root, tool_input: { command: `git commit -q -m land2 -- exo_memory/loop/${LAND2}` } }, r)), 'a second landing packet named at the commit');
  git(r.root, 'add', `exo_memory/loop/${LAND2}`);
  assert.ok(denied(runHook({ tool_name: 'Bash', cwd: r.root, tool_input: { command: 'git commit -q -m land2' } }, r)), 'and staged');
  git(r.root, 'reset', '-q');
  fs.writeFileSync(path.join(r.loop, LAND2), landing(MIDLAP));
  assert.strictEqual(runHook({ tool_name: 'Bash', cwd: r.root, tool_input: { command: `git commit -q -m land -- exo_memory/loop/${LAND}` } }, r), null, 'the first, at its own first commit, beside a second that says who needed it');
});
