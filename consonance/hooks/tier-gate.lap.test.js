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

const PROVE = 'TIER: prove it — seen at once: no; cheap to undo: yes';
const LAP_NAME = 'packet_room_next_2026-12-06.md';
const L306 = { id: 'L306', machine: 'L', chunk: 'the LAP gate', opened: '2026-12-06 04:2x L', status: 'open' };
const L308_PARALLEL = { id: 'L308', machine: 'L', chunk: 'the 13 old branches', opened: '2026-12-06', status: 'parallel' };
const lapPacket = (lapLine, extra = '', tierLine = PROVE) => `# Packet: the next chunk (L, 2026-12-06)\n\n${tierLine}\n${lapLine}\n${extra}\n\n## What to build\n- the next chunk\n`;
const lapDecide = (text, set, more = {}) => G.decideLap(text, { name: LAP_NAME, set, lapLine: LO.lapLine, ...more });

/** A fixture room: a git repo with C's reader (or `reader`, the source of a stand-in), a LAP.md whose rows may name the room's own commit, and a
 * home whose ~/.consonance.json points at it with machine L. */
function lapRoom(rows, { originAtRoom = false, reader = null } = {}) {
  const root = tmp('tgx-'), loop = path.join(root, 'exo_memory', 'loop'), tools = path.join(root, 'consonance', 'tools');
  fs.mkdirSync(loop, { recursive: true }); fs.mkdirSync(tools, { recursive: true });
  fs.writeFileSync(path.join(root, 'exo_memory', 'BOOT.md'), '# boot\n');
  if (reader === null) fs.copyFileSync(LAP_OPEN, path.join(tools, 'lap-open.js'));
  else if (reader !== false) fs.writeFileSync(path.join(tools, 'lap-open.js'), reader);
  git(root, 'init', '-q'); git(root, 'add', '-A'); git(root, 'commit', '-q', '-m', 'room');
  const sha = git(root, 'rev-parse', 'HEAD').trim();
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
