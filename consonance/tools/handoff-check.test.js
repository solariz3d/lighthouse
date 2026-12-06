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
