// JS-SUITE: LONG
// handoff-check.test.js - node --test consonance/tools/handoff-check.test.js
//
// The packet's four rows (exo_memory/loop/packet_room_handoff_check_2026-12-06.md, "Rows"), each against a real git repo with a real
// bare "origin" made in a temp folder, plus two guards that keep the OWED and STALE rows from passing by reading everything as owed.
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const { mkdtemp } = require('./scratch.js');
const hc = require('./handoff-check.js');

const T0 = Date.parse('2026-12-06T08:00:00Z');
function sh(cwd, args, at) {
  const env = { ...process.env, GIT_AUTHOR_NAME: 't', GIT_AUTHOR_EMAIL: 't@t', GIT_COMMITTER_NAME: 't', GIT_COMMITTER_EMAIL: 't@t' };
  if (at) { const d = new Date(at).toISOString(); env.GIT_AUTHOR_DATE = d; env.GIT_COMMITTER_DATE = d; }
  const r = spawnSync('git', args, { cwd, encoding: 'utf8', env, windowsHide: true });
  if (r.status !== 0) throw new Error(`git ${args.join(' ')}: ${r.stderr}`);
  return r.stdout.trim();
}
/** A work clone of a bare origin, main pushed with one commit at T0. */
function room() {
  const dir = mkdtemp('handoff-check-');
  sh(dir, ['init', '-q', '--bare', '-b', 'main', 'origin.git']);
  sh(dir, ['clone', '-q', 'origin.git', 'work']);
  const work = path.join(dir, 'work');
  sh(work, ['checkout', '-q', '-b', 'main']);
  write(work, 'README.md', 'room\n');
  commit(work, 'first', T0);
  sh(work, ['push', '-q', 'origin', 'main']);
  return work;
}
function write(work, rel, text) { fs.mkdirSync(path.dirname(path.join(work, rel)), { recursive: true }); fs.writeFileSync(path.join(work, rel), text); }
function commit(work, msg, at) { sh(work, ['add', '-A']); sh(work, ['commit', '-q', '-m', msg], at); return sh(work, ['rev-parse', 'HEAD']); }
const find = (lines, check, state, needle) => lines.find((l) => l.check === check && l.state === state && l.text.includes(needle));

test('an origin branch with commits not in main is listed, as OWED', () => {
  const work = room();
  sh(work, ['checkout', '-q', '-b', 'x-unlanded']);
  write(work, 'a.txt', 'a\n');
  commit(work, 'work that never landed', T0 + 60e3);
  sh(work, ['push', '-q', 'origin', 'x-unlanded']);
  const lines = hc.checkBranches(work, []);
  assert.ok(find(lines, 'branches', 'OWED', 'x-unlanded'), JSON.stringify(lines));
});

test('a handoff present in the working tree but absent on origin/main reads OWED', () => {
  const work = room();
  write(work, 'exo_memory/loop/handoff_lighthouse_2026-12-06-L.md', '# handoff, machine L (for D)\n');
  const lines = hc.checkMain(work, 'L');
  assert.ok(find(lines, 'main', 'OWED', 'exo_memory/loop/handoff_lighthouse_2026-12-06-L.md'), JSON.stringify(lines));
});

test('GUARD: a handoff that is on origin/main and unchanged in the working tree is not OWED', () => {
  const work = room();
  write(work, 'exo_memory/loop/handoff_lighthouse_2026-12-06-L.md', '# handoff, machine L (for D)\n');
  write(work, 'exo_memory/loop/handoff_lighthouse_2026-12-05-D.md', '# handoff, machine D (for L)\n');   // the one written for L, so nothing is owed
  commit(work, 'handoff', T0 + 60e3);
  sh(work, ['push', '-q', 'origin', 'main']);
  const lines = hc.checkMain(work, 'L');
  assert.strictEqual(lines.filter((l) => l.state !== 'OK').length, 0, JSON.stringify(lines));
});

test('an exe older than the newest landed app commit reads OWED', () => {
  const work = room();
  const exe = path.join(path.dirname(work), 'consonance.exe');
  fs.writeFileSync(exe, 'exe');
  fs.utimesSync(exe, new Date(T0 + 120e3), new Date(T0 + 120e3));   // built at T0 + 2 min
  sh(work, ['checkout', '-q', '-b', 'b-fix']);
  write(work, 'consonance/src-tauri/src/main.rs', 'fn main() {}\n');
  commit(work, 'the fix', T0 + 60e3);                                 // written before the build, on a branch
  sh(work, ['checkout', '-q', 'main']);
  sh(work, ['merge', '-q', '--no-ff', '-m', 'land the fix', 'b-fix'], T0 + 300e3);   // landed after the build
  sh(work, ['push', '-q', 'origin', 'main']);
  const lines = hc.checkApp(work, { path: exe });
  assert.ok(find(lines, 'app', 'OWED', 'land the fix'), JSON.stringify(lines));
});

test('GUARD: an exe built after the newest landed app commit reads OK', () => {
  const work = room();
  write(work, 'consonance/src-tauri/src/main.rs', 'fn main() {}\n');
  commit(work, 'landed', T0 + 60e3);
  sh(work, ['push', '-q', 'origin', 'main']);
  const exe = path.join(path.dirname(work), 'consonance.exe');
  fs.writeFileSync(exe, 'exe');
  fs.utimesSync(exe, new Date(T0 + 120e3), new Date(T0 + 120e3));
  const lines = hc.checkApp(work, { path: exe });
  assert.ok(find(lines, 'app', 'OK', 'landed'), JSON.stringify(lines));
});

test('an OWED.md line marked done with a sha not on origin/main reads STALE, and one on origin/main does not', () => {
  const work = room();
  const onMain = sh(work, ['rev-parse', 'HEAD']);
  write(work, 'local.txt', 'never pushed\n');
  const local = commit(work, 'local only', T0 + 60e3);
  sh(work, ['reset', '-q', '--hard', onMain]);
  sh(work, ['branch', '-q', 'kept-local', local]);
  write(work, 'exo_memory/loop/OWED.md', ['| id | his word | machine | status | sha |', '|---|---|---|---|---|',
    `| item-a | "do it" (12-02, x.md:1) | L | done | ${local.slice(0, 9)} |`,
    `| item-b | "do it" (12-02, x.md:1) | L | done | ${onMain.slice(0, 9)} |`].join('\n') + '\n');
  commit(work, 'owed', T0 + 120e3);
  sh(work, ['push', '-q', 'origin', 'main']);
  const lines = hc.checkOwed(work);
  assert.ok(find(lines, 'owed', 'STALE', 'item-a'), JSON.stringify(lines));
  assert.ok(!lines.some((l) => l.state !== 'OK' && l.text.includes('item-b')), JSON.stringify(lines));
});

// ---- what the owed check costs (L378) ---------------------------------------------------------------------------------------------------------
// One git process per done row took 72 ms a row on L; at 18 rows, with the lap rows beside them, --fast ran past the start hook's 3.5 s and the
// librarian's start read "not read: ETIMEDOUT". The rows only grow, so the count of processes must not grow with them.
/** How many git processes `f` starts, and what it returned. Each git process writes one "start" event to the trace file the environment
 *  names, so the count is git's own and does not depend on how the tool spawns it. */
function gitStarts(f) {
  const file = path.join(mkdtemp('git-starts-'), 'trace.jsonl');
  const was = process.env.GIT_TRACE2_EVENT;
  process.env.GIT_TRACE2_EVENT = file;
  let out;
  try { out = f(); } finally { if (was === undefined) delete process.env.GIT_TRACE2_EVENT; else process.env.GIT_TRACE2_EVENT = was; }
  const n = fs.existsSync(file) ? fs.readFileSync(file, 'utf8').split('\n').filter((l) => l.includes('"event":"start"')).length : 0;
  return { out, n };
}
/** Push an OWED.md whose done rows are `rows` ([id, sha]) to the fixture's origin/main. */
function owedTable(work, rows) {
  write(work, 'exo_memory/loop/OWED.md', ['| id | his word | machine | status | sha |', '|---|---|---|---|---|',
    ...rows.map(([id, sha]) => `| ${id} | "do it" (12-02, x.md:1) | L | done | ${sha} |`)].join('\n') + '\n');
  commit(work, 'owed', T0 + 120e3);
  sh(work, ['push', '-q', 'origin', 'main']);
}
const staleIds = (lines) => lines.filter((l) => l.check === 'owed' && l.state === 'STALE').map((l) => l.text.split(' ')[0]).sort();

test('L378: the owed check starts as many git processes for twelve done rows as for two', () => {
  const work = room();
  const onMain = sh(work, ['rev-parse', 'HEAD']);
  write(work, 'local.txt', 'never pushed\n');
  const local = commit(work, 'local only', T0 + 60e3);
  sh(work, ['reset', '-q', '--hard', onMain]);
  sh(work, ['branch', '-q', 'kept-local', local]);
  owedTable(work, [['a1', local.slice(0, 9)], ['b1', onMain.slice(0, 9)]]);
  const two = gitStarts(() => hc.checkOwed(work));
  owedTable(work, [...[7, 8, 9, 10, 12, 16, 40].map((n, i) => [`b${i}`, onMain.slice(0, n)]), ['a1', local.slice(0, 9)], ['a2', local], ['a3', local.slice(0, 12)],
    ['b7', onMain.slice(0, 9)], ['b8', onMain.slice(0, 11)]]);
  const twelve = gitStarts(() => hc.checkOwed(work));
  assert.ok(two.n > 0, 'the counter read no git process at all, so it proves nothing');
  assert.strictEqual(twelve.n, two.n, `${two.n} git processes for 2 done rows, ${twelve.n} for 12`);
  assert.deepStrictEqual(staleIds(two.out), ['a1']);
  assert.deepStrictEqual(staleIds(twelve.out), ['a1', 'a2', 'a3']);
  assert.ok(find(twelve.out, 'owed', 'OK', '9 done row(s), each sha on origin/main; 12 row(s)'), JSON.stringify(twelve.out));
});

test('L378: a done row whose sha names no commit here, or carries no sha, reads STALE beside rows that are on origin/main', () => {
  const work = room();
  const onMain = sh(work, ['rev-parse', 'HEAD']);
  const blob = sh(work, ['rev-parse', 'HEAD:README.md']);
  owedTable(work, [['ok1', onMain.slice(0, 9)], ['gone', 'deadbeef1'], ['none', '-'], ['blob', blob.slice(0, 12)], ['ok2', onMain]]);
  const lines = hc.checkOwed(work);
  assert.deepStrictEqual(staleIds(lines), ['blob', 'gone', 'none']);
  assert.ok(find(lines, 'owed', 'STALE', 'none (L) is marked done at -, which is not on origin/main'), JSON.stringify(lines));
  assert.ok(find(lines, 'owed', 'OK', '2 done row(s), each sha on origin/main; 5 row(s)'), JSON.stringify(lines));
});

test('GUARD L378: a table with no done row reads "0 done row(s)" and its open rows as OWED', () => {
  const work = room();
  write(work, 'exo_memory/loop/OWED.md', ['| id | his word | machine | status | sha |', '|---|---|---|---|---|', '| item-o | "do it" (12-02, x.md:1) | L | open | - |'].join('\n') + '\n');
  commit(work, 'owed', T0 + 120e3);
  sh(work, ['push', '-q', 'origin', 'main']);
  const lines = hc.checkOwed(work);
  assert.ok(find(lines, 'owed', 'OWED', 'item-o (L) open'), JSON.stringify(lines));
  assert.ok(find(lines, 'owed', 'OK', '0 done row(s), each sha on origin/main; 1 row(s)'), JSON.stringify(lines));
});

// ---- the board line (L307, exo_memory/handback/p-l307-live-C_2026-12-06.md §2, ruled 06:4x) ----------------------------------------------
// The two kinds as the app writes them on the board (C:\Consonance\data\board.jsonl, 2026-12-06): the 13-row failure, and the slash command
// the door pastes on purpose.
const MALFORMED = 'NATIVE NOT SENT -> 12fb81f6: the token file is malformed: the pipe name is not a plain name (45 chars); pasted instead';
const SLASH = 'NATIVE NOT SENT -> 12fb81f6: a slash command is typed into the composer, never posted: the pipe would hand it over as a message; pasted instead';
const BUILT = Date.parse('2026-12-06T09:31:00Z');
/** A data dir with board.jsonl holding `rows` ([text, ts, role?]) and an exe file whose mtime is BUILT. */
function boardFixture(rows) {
  const dir = mkdtemp('handoff-board-');
  fs.writeFileSync(path.join(dir, 'board.jsonl'), rows.map(([text, ts, role = 'system']) => JSON.stringify({ pane: '8bcb0f46', role, text, ts, ts_source: 'test' })).join('\n') + '\n');
  const exe = path.join(dir, 'consonance.exe');
  fs.writeFileSync(exe, 'exe');
  fs.utimesSync(exe, BUILT / 1000, BUILT / 1000);
  return { dir, board: path.join(dir, 'board.jsonl'), exe: { path: exe } };
}
const MIN = 60e3;
const TONIGHT = [[MALFORMED, BUILT - 64 * MIN], [MALFORMED, BUILT - 54 * MIN], ['a line about the lap', BUILT + 2 * MIN, 'assistant'],
  [MALFORMED, BUILT + 55 * MIN], [SLASH, BUILT + 54 * MIN], ['the board logged "NATIVE NOT SENT … malformed" for B', BUILT + 60 * MIN, 'assistant'],
  [MALFORMED, BUILT + 62 * MIN], [SLASH, BUILT + 69 * MIN]];

test('board: failure rows newer than the running exe read OWED with the count, the kind and the newest time; older rows are not counted', () => {
  const f = boardFixture(TONIGHT);
  const lines = hc.checkBoard(f.exe, f.board);
  assert.strictEqual(lines.length, 1, JSON.stringify(lines));
  const [l] = lines;
  assert.strictEqual(l.check, 'board'); assert.strictEqual(l.state, 'OWED');
  assert.match(l.text, /^2 NATIVE NOT SENT row\(s\) since the exe was built \(2026-12-06T09:31Z\): the token file is malformed ×2, newest 2026-12-06T10:33Z/);
  assert.ok(!/slash/.test(l.text), 'the slash-command kind is the door working: ' + l.text);
  // read from the tail in small pieces, the answer is the same
  assert.deepStrictEqual(hc.checkBoard(f.exe, f.board, 97), lines);
  // it is a TAIL read: it stops at rows older than the build by the slack, so a row written before them in the file is not read (the limit,
  // pinned so a whole-file read is seen)
  const early = boardFixture([[MALFORMED, BUILT + 100 * MIN], ...TONIGHT]);
  assert.match(hc.checkBoard(early.exe, early.board, 97)[0].text, /^2 NATIVE NOT SENT/);
});

test('GUARD board: the slash-command kind alone, rows older than the exe, no exe and no board each read OK', () => {
  assert.strictEqual(hc.checkBoard(boardFixture([[SLASH, BUILT + 5 * MIN]]).exe, boardFixture([[SLASH, BUILT + 5 * MIN]]).board)[0].state, 'OK');
  const old = boardFixture([[MALFORMED, BUILT - 5 * MIN]]);
  assert.strictEqual(hc.checkBoard(old.exe, old.board)[0].state, 'OK');
  const same = boardFixture([[MALFORMED, BUILT]]);
  assert.strictEqual(hc.checkBoard(same.exe, same.board)[0].state, 'OK', 'a row stamped at the build time is not after it');
  assert.strictEqual(hc.checkBoard(null, old.board)[0].state, 'OK');
  assert.strictEqual(hc.checkBoard(old.exe, path.join(old.dir, 'no-board.jsonl'))[0].state, 'OK');
});

test('board: run() reads <data>/board.jsonl under --fast and prints the line after app', () => {
  const work = room(), f = boardFixture(TONIGHT), was = process.env.CONSONANCE_DATA;
  process.env.CONSONANCE_DATA = f.dir;
  try {
    const r = hc.run({ repo: work, fast: true, exe: f.exe });
    const at = r.lines.findIndex((l) => l.check === 'board');
    assert.ok(at > 0 && r.lines[at].state === 'OWED' && r.lines[at - 1].check === 'app', JSON.stringify(r.lines.map((l) => l.check)));
  } finally { if (was === undefined) delete process.env.CONSONANCE_DATA; else process.env.CONSONANCE_DATA = was; }
});

test('the branch check costs at most three git processes however many origin branches there are, and still counts each one exactly', () => {
  // D729: on git 2.40 (no %(ahead-behind:)) the check ran `rev-list --count` for every origin ref, 76 of them on D, and --fast took 5.0-5.7 s
  // against the start hook's 3.5 s. Three: the %(ahead-behind:) try, the refs not in main with their tips, one rev-list of what they reach.
  const work = room();
  for (let i = 0; i < 12; i++) sh(work, ['push', '-q', 'origin', `main:refs/heads/landed-${i}`]);   // in main: nothing to count
  sh(work, ['checkout', '-q', '-b', 'x-one']); write(work, 'a.txt', 'a\n'); commit(work, 'one', T0 + 60e3);
  sh(work, ['push', '-q', 'origin', 'x-one']);
  sh(work, ['checkout', '-q', '-b', 'x-three']); write(work, 'b.txt', 'b\n'); commit(work, 'two', T0 + 70e3);   // x-one's commit, then two more
  write(work, 'c.txt', 'c\n'); commit(work, 'three', T0 + 80e3);
  sh(work, ['push', '-q', 'origin', 'x-three']);
  sh(work, ['checkout', '-q', 'main']); sh(work, ['checkout', '-q', '-b', 'x-merge']); write(work, 'd.txt', 'd\n'); commit(work, 'side', T0 + 85e3);
  sh(work, ['merge', '-q', '--no-ff', '-m', 'merge one', 'x-one'], T0 + 86e3);                             // side, x-one's commit, the merge: 3
  sh(work, ['push', '-q', 'origin', 'x-merge']);
  sh(work, ['checkout', '-q', '-b', 'archive-me']); write(work, 'e.txt', 'e\n'); commit(work, 'parked', T0 + 90e3);
  sh(work, ['push', '-q', 'origin', 'archive-me:refs/heads/archive/old']);
  sh(work, ['fetch', '-q', 'origin']);
  const truth = (b) => Number(sh(work, ['rev-list', '--count', `origin/main..origin/${b}`]));
  assert.deepStrictEqual(['x-one', 'x-three', 'x-merge'].map(truth), [1, 3, 3]);
  const trace = path.join(path.dirname(work), 'git-trace.txt'), was = process.env.GIT_TRACE;
  process.env.GIT_TRACE = trace;
  let lines;
  try { lines = hc.checkBranches(work, []); } finally { if (was === undefined) delete process.env.GIT_TRACE; else process.env.GIT_TRACE = was; }
  const runs = fs.readFileSync(trace, 'utf8').split(/\r?\n/).filter((l) => /trace: built-in: git /.test(l));
  assert.ok(runs.length <= 3, `${runs.length} git processes for 16 origin refs:\n${runs.join('\n')}`);
  for (const [b, n] of [['x-one', 1], ['x-three', 3], ['x-merge', 3]]) assert.ok(find(lines, 'branches', 'OWED', `origin/${b} ${n} commit(s) not in main`), JSON.stringify(lines));
  assert.ok(find(lines, 'branches', 'OK', '1 parked branch(es)'), JSON.stringify(lines));
  assert.strictEqual(lines.filter((l) => /landed-/.test(l.text)).length, 0, JSON.stringify(lines));
});

// ---- 7. lap: the newest scan file (D735, the pass loop's gap 4) ----------------------------------------------------------------------
// After a close with nothing open, check 7 names the newest exo_memory/loop/scan_<lap>_<date>.md, read from the local HEAD as well as
// origin/main, so a fresh chair opens the next pass from it with no ring.
function ledgerRow(work, id, status, sha) {
  write(work, 'exo_memory/loop/LAP.md', ['# LAP — fixture', '', '| id | machine | chunk | opened | status | sha |', '|---|---|---|---|---|---|',
    `| ${id} | D | the pass | 2026-12-19 00:1x D | ${status} | ${sha || '-'} |`].join('\n') + '\n');
}
function scan(verdictLine, { vector = '## The tighter vector for pass 2' } = {}) {
  return ['# Scan D734: the landing against his inquiry', '', verdictLine, '', '## His inquiry, verbatim', '"the words"', '', vector, '- match by meaning', ''].join('\n');
}
const lapLines = (work) => hc.checkLap(work, 'D');

test('scan: a closed lap and a TIGHTEN scan committed only to local HEAD read OWED with its path, verdict and tighter vector', () => {
  const work = room();
  ledgerRow(work, 'D734', 'landed', sh(work, ['rev-parse', 'HEAD']));
  write(work, 'exo_memory/loop/scan_D734_2026-12-19.md', scan('VERDICT: TIGHTEN'));
  commit(work, 'scan, not pushed', T0 + 60e3);
  const lines = lapLines(work);
  const owed = find(lines, 'lap', 'OWED', 'exo_memory/loop/scan_D734_2026-12-19.md');
  assert.ok(owed, JSON.stringify(lines));
  assert.match(owed.text, /VERDICT: TIGHTEN/);
  assert.match(owed.text, /The tighter vector for pass 2/);
  assert.match(owed.text, /not on origin\/main/);
});

test('scan: a closed lap and a MATCH scan on origin/main read OK, with nothing OWED or STALE', () => {
  const work = room();
  ledgerRow(work, 'D734', 'landed', sh(work, ['rev-parse', 'HEAD']));
  write(work, 'exo_memory/loop/scan_D734_2026-12-19.md', scan('VERDICT: MATCH', { vector: '## Nothing missed' }));
  commit(work, 'scan', T0 + 60e3);
  sh(work, ['push', '-q', 'origin', 'main']);
  const lines = lapLines(work);
  assert.ok(find(lines, 'lap', 'OK', 'exo_memory/loop/scan_D734_2026-12-19.md: VERDICT: MATCH'), JSON.stringify(lines));
  assert.ok(!lines.some((l) => l.state !== 'OK'), JSON.stringify(lines));
});

test('GUARD scan: no scan file (a file merely named *scan*.js beside it) adds no line, so a closed lap reads one OK line', () => {
  const work = room();
  ledgerRow(work, 'D734', 'landed', sh(work, ['rev-parse', 'HEAD']));
  write(work, 'exo_memory/loop/boot_usage_scan.js', '// not a scan file\n');
  write(work, 'exo_memory/loop/scan_D734.md', 'VERDICT: TIGHTEN\n');   // no date in the name: not the pattern
  commit(work, 'no scan', T0 + 60e3);
  const lines = lapLines(work);
  assert.strictEqual(lines.length, 1, JSON.stringify(lines));
  assert.strictEqual(lines[0].state, 'OK');
});

test('scan: a malformed VERDICT line on line 3 reads STALE naming the file and what line 3 says, never silently', () => {
  for (const bad of ['VERDICT: MATCHES', 'verdict: match', 'VERDICT: TIGHTEN or MATCH', '']) {
    const work = room();
    ledgerRow(work, 'D734', 'landed', sh(work, ['rev-parse', 'HEAD']));
    write(work, 'exo_memory/loop/scan_D734_2026-12-19.md', scan(bad));
    commit(work, 'scan', T0 + 60e3);
    const lines = lapLines(work);
    const stale = find(lines, 'lap', 'STALE', 'exo_memory/loop/scan_D734_2026-12-19.md');
    assert.ok(stale, `${JSON.stringify(bad)}: ${JSON.stringify(lines)}`);
    assert.ok(stale.text.includes('line 3') && stale.text.includes(JSON.stringify(bad)), stale.text);
  }
});

test('scan: a TIGHTEN scan with no heading naming its tighter vector reads STALE', () => {
  const work = room();
  ledgerRow(work, 'D734', 'landed', sh(work, ['rev-parse', 'HEAD']));
  write(work, 'exo_memory/loop/scan_D734_2026-12-19.md', scan('VERDICT: TIGHTEN', { vector: '## What next' }));
  commit(work, 'scan', T0 + 60e3);
  assert.ok(find(lapLines(work), 'lap', 'STALE', 'tighter vector'), JSON.stringify(lapLines(work)));
});

test('scan: the newest is picked by the date in its name, then the lap number, across origin/main and local HEAD', () => {
  const work = room();
  ledgerRow(work, 'D736', 'landed', sh(work, ['rev-parse', 'HEAD']));
  write(work, 'exo_memory/loop/scan_D734_2026-12-19.md', scan('VERDICT: TIGHTEN'));
  write(work, 'exo_memory/loop/scan_D9_2026-12-18.md', scan('VERDICT: TIGHTEN'));
  commit(work, 'older scans', T0 + 60e3);
  sh(work, ['push', '-q', 'origin', 'main']);
  write(work, 'exo_memory/loop/scan_D736_2026-12-19.md', scan('VERDICT: MATCH'));
  commit(work, 'newest scan, local', T0 + 120e3);
  const lines = lapLines(work);
  assert.ok(find(lines, 'lap', 'OK', 'scan_D736_2026-12-19.md: VERDICT: MATCH'), JSON.stringify(lines));
  assert.ok(!lines.some((l) => /scan_D734|scan_D9_/.test(l.text)), JSON.stringify(lines));
});

/** A ledger of several rows, top to bottom: [id, status, sha?, machine?]. */
function ledgerRows(work, rows) {
  write(work, 'exo_memory/loop/LAP.md', ['# LAP — fixture', '', '| id | machine | chunk | opened | status | sha |', '|---|---|---|---|---|---|',
    ...rows.map(([id, status, sha, machine = 'D']) => `| ${id} | ${machine} | the pass | 2026-12-19 00:1x D | ${status} | ${sha || '-'} |`)].join('\n') + '\n');
}

// (D737: the ledger here holds the scanned lap's row too. Under the chair's wake's rule a lap open SINCE the scan is what makes it OK, and a
// TIGHTEN whose lap the ledger does not hold is STALE; the fixture before D737 held only D735.)
test('scan: with a lap open, a TIGHTEN scan is shown OK, since the pass it asks for is under way', () => {
  const work = room();
  ledgerRows(work, [['D734', 'landed', sh(work, ['rev-parse', 'HEAD'])], ['D735', 'open']]);
  write(work, 'exo_memory/loop/scan_D734_2026-12-19.md', scan('VERDICT: TIGHTEN'));
  commit(work, 'scan', T0 + 60e3);
  const lines = lapLines(work);
  assert.ok(find(lines, 'lap', 'OWED', 'D735'), JSON.stringify(lines));
  assert.ok(find(lines, 'lap', 'OK', 'scan_D734_2026-12-19.md: VERDICT: TIGHTEN'), JSON.stringify(lines));
});

// ---- D737: check 7 and the chair's wake give one answer on "open since" (R finding 5, p-d736-land-R_2026-12-19.md:72) ------------------
const body = require('../hooks/sessionstart-body.js');
/** checkScan's answer through checkLap, and nextPass's, as one word each: owed, none, or other. */
function bothReaders(work) {
  const scanLine = lapLines(work).find((l) => /scan_/.test(l.text));
  const hc7 = !scanLine ? 'no line' : scanLine.state === 'OWED' ? 'owed' : scanLine.state === 'OK' ? 'none' : 'other';
  // nextPass loads lap-open.js from the room it reads, so the fixture room carries this checkout's copy (untracked: scans are read by ls-tree)
  fs.mkdirSync(path.join(work, 'consonance', 'tools'), { recursive: true });
  fs.copyFileSync(path.join(__dirname, 'lap-open.js'), path.join(work, 'consonance', 'tools', 'lap-open.js'));
  const np = body.nextPass(work, 'D');
  return { hc7, wake: np.state, why: np.why, scanLine };
}

test('D737 scan: a TIGHTEN scan with a lap parked open ABOVE it reads owed from check 7 and from the chair\'s wake alike', () => {
  const work = room();
  const base = sh(work, ['rev-parse', 'HEAD']);
  ledgerRows(work, [['D733', 'open'], ['D735', 'landed', base]]);
  write(work, 'exo_memory/loop/scan_D735_2026-12-19.md', scan('VERDICT: TIGHTEN'));
  commit(work, 'scan', T0 + 60e3);
  const r = bothReaders(work);
  assert.deepStrictEqual({ hc7: r.hc7, wake: r.wake }, { hc7: 'owed', wake: 'owed' }, JSON.stringify(r.scanLine));
  assert.match(r.scanLine.text, /no lap on D is open since D735/);
});

test('D737 scan: the same TIGHTEN scan with a LATER lap open reads none from both readers', () => {
  const work = room();
  const base = sh(work, ['rev-parse', 'HEAD']);
  ledgerRows(work, [['D733', 'open'], ['D735', 'landed', base], ['D736', 'open']]);
  write(work, 'exo_memory/loop/scan_D735_2026-12-19.md', scan('VERDICT: TIGHTEN'));
  commit(work, 'scan', T0 + 60e3);
  const r = bothReaders(work);
  assert.deepStrictEqual({ hc7: r.hc7, wake: r.wake }, { hc7: 'none', wake: 'none' }, JSON.stringify(r.scanLine));
  assert.match(r.scanLine.text, /a lap is open since D735: D736/);
});

test('D737 scan: another machine\'s newer scan is not this machine\'s pointer, in check 7 as in the wake', () => {
  const work = room();
  const base = sh(work, ['rev-parse', 'HEAD']);
  ledgerRows(work, [['D735', 'landed', base], ['L400', 'landed', base, 'L']]);
  write(work, 'exo_memory/loop/scan_D735_2026-12-19.md', scan('VERDICT: TIGHTEN'));
  write(work, 'exo_memory/loop/scan_L400_2026-12-20.md', scan('VERDICT: MATCH', { vector: '## Nothing missed' }));
  commit(work, 'scans', T0 + 60e3);
  const r = bothReaders(work);
  assert.deepStrictEqual({ hc7: r.hc7, wake: r.wake }, { hc7: 'owed', wake: 'owed' }, JSON.stringify(r.scanLine));
  assert.match(r.scanLine.text, /scan_D735_2026-12-19\.md/);
});

// ---- D737: held branch rows fold into one count line --------------------------------------------------------------------------------
function owedRows(work, rows) {
  write(work, 'exo_memory/loop/OWED.md', ['| id | his word | machine | status | sha |', '|---|---|---|---|---|',
    ...rows.map(([id, status]) => `| ${id} | same | - | ${status} | - |`)].join('\n') + '\n');
  commit(work, 'owed', T0 + 120e3);
  sh(work, ['push', '-q', 'origin', 'main']);
}

test('D737 owed: branch rows ruled held fold into one count line that names the command listing them; a live row is never folded', () => {
  const work = room();
  owedRows(work, [['branch l238-A', 'held: archive after carry. 19/20 files on main'], ['branch m1-evidence', 'held: archive. All on main'],
    ['branch:l241-A', 'held: archive'], ['branch l282-app-floor-o', 'owed: merge, re-ported onto current main by a later lap'],
    ['heavy-run lock row', 'held: read at 260'], ['item-o', 'open']]);
  const lines = hc.checkOwed(work);
  const owed = lines.filter((l) => l.state === 'OWED').map((l) => l.text.split(' (')[0]).sort();
  assert.deepStrictEqual(owed, ['branch l282-app-floor-o', 'heavy-run lock row', 'item-o'], JSON.stringify(lines));
  assert.ok(!lines.some((l) => /l238-A|m1-evidence|l241-A/.test(l.text)), 'no folded branch is a row of its own: ' + JSON.stringify(lines));
  const fold = lines.filter((l) => l.folded);
  assert.strictEqual(fold.length, 1, JSON.stringify(lines));
  assert.strictEqual(fold[0].folded, 3, 'the count is what was folded');
  assert.strictEqual(fold[0].state, 'OK');
  assert.match(fold[0].text, /^3 branch row\(s\) ruled held \(parked\)/);
  // the command it names lists exactly the folded rows
  const cmd = /list them: (.+)$/.exec(fold[0].text)[1];
  const listed = spawnSync('bash', ['-c', cmd], { cwd: work, encoding: 'utf8', windowsHide: true }).stdout.trim().split(/\r?\n/).map((l) => l.split('|')[1].trim()).sort();
  assert.deepStrictEqual(listed, ['branch l238-A', 'branch m1-evidence', 'branch:l241-A']);
});

test('D737 owed: the fold\'s count line shows under --not-ok, and the other OK lines still do not', () => {
  const work = room();
  owedRows(work, [['branch l238-A', 'held: archive'], ['item-o', 'open']]);
  const lines = hc.checkOwed(work);
  const text = hc.render({ head: 'head', lines, owed: 1, stale: 0, ok: lines.filter((l) => l.state === 'OK').length }, { onlyNotOk: true });
  assert.match(text, /OK {4}owed {5}1 branch row\(s\) ruled held/);
  assert.doesNotMatch(text, /done row\(s\)/);
  assert.match(text, /OWED {2}owed {5}item-o/);
});

test('GUARD D737 owed: with no held branch row there is no fold line', () => {
  const work = room();
  owedRows(work, [['branch compact-panel-states', 'owed: merge'], ['branch l299-close', 'declined: not to be merged']]);
  const lines = hc.checkOwed(work);
  assert.ok(!lines.some((l) => l.folded || /ruled held/.test(l.text)), JSON.stringify(lines));
  assert.ok(find(lines, 'owed', 'OWED', 'branch compact-panel-states'), JSON.stringify(lines));
});

// Check 8, worktrees: work left in a git worktree (often under the scratch folder) is owed to the push like a branch is. Read only.
function worktreeOf(work, name, branch) {
  const wt = path.join(path.dirname(work), name);
  sh(work, ['worktree', 'add', '-q', '-b', branch, wt, 'main']);
  return wt;
}

test('a worktree with a changed tracked file reads OWED, and the check changes nothing in it', () => {
  const work = room();
  const wt = worktreeOf(work, 'wt-dirty', 'x-dirty');
  write(wt, 'README.md', 'room, edited and never committed\n');
  const lines = hc.checkWorktrees([work]);
  const owed = find(lines, 'worktrees', 'OWED', 'wt-dirty');
  assert.ok(owed, JSON.stringify(lines));
  assert.match(owed.text, /1 tracked file/, owed.text);
  assert.strictEqual(fs.readFileSync(path.join(wt, 'README.md'), 'utf8'), 'room, edited and never committed\n', 'the edit is still there');
  assert.ok(sh(work, ['worktree', 'list']).includes('wt-dirty'), 'the worktree is still listed');
});

test('a worktree whose commit is not on origin reads OWED; a clean one on origin, or with only untracked files, does not', () => {
  const work = room();
  const ahead = worktreeOf(work, 'wt-ahead', 'x-ahead');
  write(ahead, 'b.txt', 'b\n');
  commit(ahead, 'kept only in a worktree', T0 + 60e3);
  worktreeOf(work, 'wt-clean', 'x-clean');
  const loose = worktreeOf(work, 'wt-loose', 'x-loose');
  write(loose, 'scratch-only.log', 'untracked\n');
  const lines = hc.checkWorktrees([work]);
  assert.ok(find(lines, 'worktrees', 'OWED', 'wt-ahead'), JSON.stringify(lines));
  assert.match(find(lines, 'worktrees', 'OWED', 'wt-ahead').text, /not on origin/);
  assert.ok(!lines.some((l) => l.state !== 'OK' && /wt-clean|wt-loose/.test(l.text)), JSON.stringify(lines));
  assert.ok(find(lines, 'worktrees', 'OK', '3 worktree'), 'the count line names every worktree read: ' + JSON.stringify(lines));
});

test('past the cap, owing worktrees fold into one OWED count line that carries each path', () => {
  const work = room();
  for (const n of ['wt-a', 'wt-b', 'wt-c']) { const wt = worktreeOf(work, n, 'x-' + n); write(wt, 'README.md', n + '\n'); }
  const lines = hc.checkWorktrees([work], { cap: 1 });
  assert.strictEqual(lines.filter((l) => l.state === 'OWED' && !l.folded).length, 1, JSON.stringify(lines));
  const fold = lines.find((l) => l.folded);
  assert.ok(fold && fold.state === 'OWED', JSON.stringify(lines));
  assert.strictEqual(fold.folded, 2);
  assert.strictEqual(fold.items.length, 2, 'the folded paths ride in the line, for --json');
});

test('a repo with no origin remote reads OWED as not read, never as all clear', () => {
  const dir = mkdtemp('handoff-check-');
  const lone = path.join(dir, 'lone');
  fs.mkdirSync(lone); sh(lone, ['init', '-q', '-b', 'main']); write(lone, 'a.txt', 'a\n'); commit(lone, 'first', T0);
  const lines = hc.checkWorktrees([lone]);
  assert.ok(find(lines, 'worktrees', 'OWED', 'no origin'), JSON.stringify(lines));
});

test('the repos a scratch folder holds worktrees of are found from each worktree\'s .git file', () => {
  const work = room();
  const scratch = mkdtemp('handoff-check-scratch-');
  sh(work, ['worktree', 'add', '-q', '-b', 'x-s', path.join(scratch, 'wt-s'), 'main']);
  fs.mkdirSync(path.join(scratch, 'not-a-worktree'));
  const repos = hc.reposOfScratch(scratch);
  assert.deepStrictEqual(repos.map((r) => path.resolve(r).toLowerCase()), [path.resolve(work).toLowerCase()]);
  assert.deepStrictEqual(hc.reposOfScratch(path.join(scratch, 'absent')), [], 'a scratch folder that is not there gives no repos');
});

// ---- OWED.md's second section: rows written as list items after the table ------------------------------------------------------------
/** OWED.md on origin/main: explaining bullets, the table, list rows, then table rows again, as the real file is laid out. */
function owedWithList(work, items) {
  write(work, 'exo_memory/loop/OWED.md', ['# OWED', '', '- **status** is the first word of its cell: `owed`, `done`.', '- **Seeded** 2026-12-06 by pane C', '',
    '| id | his word | machine | status | sha |', '|---|---|---|---|---|', '| table-one | same | L | owed | - |', ...items, '| table-two | same | L | owed | - |'].join('\n') + '\n');
  commit(work, 'owed', T0 + 120e3); sh(work, ['push', '-q', 'origin', 'main']);
}

test('owed: a list row after the table is read like a table row: owed is listed, done is held against origin/main', () => {
  const work = room(), onMain = sh(work, ['rev-parse', '--short=9', 'HEAD']);
  owedWithList(work, ['- **L: push car14 by release** (L) owed: the 12-05 handoff asked for it', `- **gate: the sweep is blind** (both) done: ${onMain} (B). Was: owed: not built`, '- **tool: a lost commit** (D) done: 0123456789 (B)']);
  const lines = hc.checkOwed(work);
  assert.ok(find(lines, 'owed', 'OWED', 'L: push car14 by release (L) owed'), JSON.stringify(lines, null, 1));
  assert.ok(find(lines, 'owed', 'STALE', 'tool: a lost commit (D) is marked done at 0123456789'));
  assert.ok(!lines.some((l) => l.state !== 'OK' && l.text.includes('the sweep is blind')), 'a list row done on origin/main is not owed');
});

test('owed: list rows marked done with no sha read STALE in one line that names them', () => {
  const work = room();
  owedWithList(work, ['- **L: read the settings** (L) done 12-22: unset', '- **L: carry the files** (L) done: on D 2026-12-14']);
  const stale = hc.checkOwed(work).filter((l) => l.state === 'STALE');
  assert.strictEqual(stale.length, 1, JSON.stringify(stale));
  assert.match(stale[0].text, /^2 list row\(s\).*L: read the settings.*L: carry the files/);
});

test('owed: a list row that is indented is read like the others', () => {
  const work = room();
  owedWithList(work, ['  - **L: an indented one** (L) owed: his word']);
  assert.ok(find(hc.checkOwed(work), 'owed', 'OWED', 'L: an indented one (L) owed'), JSON.stringify(hc.checkOwed(work)));
});

test('owed: a list item this check cannot read as a row is said with its line number, never skipped', () => {
  const work = room();
  owedWithList(work, ['- remember to look at the other thing']);
  assert.ok(find(hc.checkOwed(work), 'owed', 'OWED', 'line 9'), JSON.stringify(hc.checkOwed(work)));
});

test('GUARD owed: the explaining bullets above the table are not rows', () => {
  const work = room();
  owedWithList(work, []);
  assert.deepStrictEqual(hc.checkOwed(work).filter((l) => l.state !== 'OK').map((l) => l.text.split(' ')[0]), ['table-one', 'table-two']);
});

for (const [name, f] of [['branches', (d) => hc.checkBranches(d, [])], ['app', (d, exe) => hc.checkApp(d, { path: exe })], ['releases', (d) => hc.checkReleases(d, 'L')]]) {
  test(`${name}: when git cannot be read the check says so and never reads OK`, () => {
    const d = mkdtemp('handoff-nogit-'), exe = path.join(d, 'x.exe'); fs.writeFileSync(exe, 'x');
    const lines = f(path.join(d, 'not-a-repo'), exe);
    assert.deepStrictEqual(lines.filter((l) => l.state === 'OK'), [], JSON.stringify(lines));
    assert.match(lines[0].text, /not read/);
  });
}

test('main: a handoff file git cannot hash reads as not compared, never as equal to origin/main', () => {
  const work = room(), p = 'exo_memory/loop/handoff_lighthouse_2026-12-05-D.md';
  write(work, p, 'the handoff\n'); commit(work, 'handoff', T0 + 60e3); sh(work, ['push', '-q', 'origin', 'main']);
  sh(work, ['config', 'filter.broken.clean', 'exit 1']); sh(work, ['config', 'filter.broken.required', 'true']); write(work, '.git/info/attributes', '*.md filter=broken\n');
  const lines = hc.checkMain(work, 'L');
  assert.ok(find(lines, 'main', 'OWED', `${p}: not read`), JSON.stringify(lines));
  assert.ok(!lines.some((l) => /equal to origin\/main/.test(l.text)), JSON.stringify(lines));
});

test('output: a last run that moved nothing of what it had, twelve hours without one that worked, and a full drive are each OWED; a run that worked is OK', () => {
  const dir = mkdtemp('handoff-check-'), now = Date.parse('2026-12-26T20:00:00Z'), at = (h) => new Date(now - h * 36e5).toISOString();
  const read = (...rows) => { fs.writeFileSync(path.join(dir, 'janitor.jsonl'), rows.map((r) => JSON.stringify({ run: 'outputs', free_gb: 120, ...r })).join('\n') + '\n'); return hc.checkOutput(dir, { archive: 'Z:/a', now }); };
  const good = { to_move: 3, moved: 3 };
  assert.deepEqual(read({ at: at(1), ...good }).map((l) => l.state), ['OK']);
  assert.ok(find(read({ at: at(4), ...good }, { at: at(1), to_move: 115, moved: 0, failed: 'none of 115 could be moved' }), 'output', 'OWED', 'none of 115'));
  assert.ok(find(read({ at: at(13), ...good }, { at: at(1), stood_aside: 'a hold' }), 'output', 'OWED', '13 hours'));
  assert.ok(find(read({ at: at(1), ...good, free_gb: 35 }), 'output', 'OWED', '35 GB'));
  fs.rmSync(path.join(dir, 'janitor.jsonl')); assert.ok(find(hc.checkOutput(dir, { archive: 'Z:/a', now }), 'output', 'OWED', 'never'));
  assert.deepEqual(hc.checkOutput(dir, { archive: null, now }).map((l) => l.state), ['OK'], 'a machine with no archive drive owes nothing');
});
