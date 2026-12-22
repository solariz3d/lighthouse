// ledger-union.test.js — node --test consonance/tools/ledger-union.test.js
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync, spawn } = require('child_process');
const { canon, parseJsonl, union } = require('./ledger-union.js');
// D289: every dir here is under the scratch root again (G: when it exists), removed at exit. D287 held this file on the real OS
// temp dir because the 'REAL concurrent writer' row lost 50 placements in a row on G:; that row's unpaced writer was the cause
// (see the row), not the disk.

const TOOL = path.join(__dirname, 'ledger-union.js');
const J = (...rows) => rows.map((r) => JSON.stringify(r)).join('\n') + '\n';

/* THE STATE PIN (L072). The union now reads the STATE SET's copy too, resolved like state-sync.js (CONSONANCE_STATE,
 * then ~/.consonance.json state_dir). Unpinned, every fixture here would read this machine's REAL state set — L's
 * config declares one — and count its rows. An empty temp dir is a state set holding nothing. No assertion changed. */
process.env.CONSONANCE_STATE = require('./scratch.js').mkdtemp('lu-emptystate-');

test('the key is the WHOLE row: field order does not decide identity', () => {
  assert.strictEqual(canon({ lap: 'L1', at: 5, stage: 'open' }), canon({ stage: 'open', at: 5, lap: 'L1' }));
});

test('NO RENAMING: two generations of one lap id with the same stage and time stay TWO rows', () => {
  // the narrow key (lap, stage, at) would collapse these; the whole row must not
  const a = { lap: 'L058', stage: 'open', at: 100, inquiry: 'the 09-14 lap' };
  const b = { lap: 'L058', stage: 'open', at: 100, inquiry: 'the 09-20 lap' };
  const u = union([{ tag: 'LIVE', live: true, text: J(a) }, { tag: 'attic', text: J(b) }], 'at');
  assert.strictEqual(u.rows.length, 2, 'two different laps sharing an id were collapsed into one');
  assert.strictEqual(u.narrowDistinct, 1, 'fixture: the narrow key must see them as one, or this proves nothing');
});

test('a row only an attic copy holds is a row TO ADD; a row both hold is kept once and is not added', () => {
  const shared = { lap: 'L1', stage: 'open', at: 1 };
  const lost = { lap: 'L2', stage: 'open', at: 2 };
  const u = union([{ tag: 'LIVE', live: true, text: J(shared) }, { tag: 'attic', text: J(shared, lost) }], 'at');
  assert.deepStrictEqual(u.added.map((r) => r.obj.lap), ['L2']);
  assert.strictEqual(u.rows.length, 2);
  assert.strictEqual(u.crossSourceDup, 1, 'the shared row must be counted as held by two sources');
});

test('the positive control: identical sources add nothing — the count can be zero', () => {
  const t = J({ lap: 'L1', stage: 'open', at: 1 }, { lap: 'L1', stage: 'map', at: 2 });
  const u = union([{ tag: 'LIVE', live: true, text: t }, { tag: 'attic', text: t }], 'at');
  assert.strictEqual(u.added.length, 0);
});

test('an unparseable line is reported by line number and is never counted as a row', () => {
  const p = parseJsonl('{"lap":"L1","at":1}\n{"lap":"L2",\n{"lap":"L3","at":3}\n');
  assert.strictEqual(p.rows.length, 2);
  assert.deepStrictEqual(p.invalid.map((x) => x.line), [2]);
});

test('an unparseable line the LIVE file also holds is not news; one ONLY an attic copy holds is counted', () => {
  // The only invalid lines that matter to a union are those whose rows the live file cannot already have.
  const fused = '{"a":1}{"b":2}';
  const u = union([
    { tag: 'LIVE', live: true, text: `${fused}\n{"at":1}\n` },
    { tag: 'attic', text: `${fused}\n{"at":1}\n{"c":3}{"d":4}\n` },
  ], 'at');
  const attic = u.perSource.find((s) => s.tag === 'attic');
  assert.strictEqual(attic.invalid.length, 2, 'fixture: the attic copy has two unparseable lines');
  assert.strictEqual(attic.invalidNotInLive, 1, 'only the line the live file lacks is a line whose rows are missing');
  assert.strictEqual(u.invalidNotInLive, 1);
});

test('the proposed union is ordered by time, and rows with no time go LAST', () => {
  const u = union([{ tag: 'LIVE', live: true, text: J({ n: 'late', at: 30 }, { n: 'none' }, { n: 'early', at: 10 }) }], 'at');
  assert.deepStrictEqual(u.rows.map((r) => r.obj.n), ['early', 'late', 'none']);
  assert.strictEqual(u.noTime, 1);
});

// L071 replaced "the CLI has no --write" (L070): the write is now the authorised step. What stays refused is a write that
// did not name its ONE file — both live files are never rewritten by accident.
test('the CLI --write refuses without an explicit single --file', () => {
  const r = spawnSync(process.execPath, [TOOL, '--data', os.tmpdir(), '--write'], { encoding: 'utf8' });
  assert.strictEqual(r.status, 2);
  assert.match(r.stderr, /--write needs --file lap\|board/);
  const both = spawnSync(process.execPath, [TOOL, '--data', os.tmpdir(), '--write', '--file', 'both'], { encoding: 'utf8' });
  assert.strictEqual(both.status, 2);
});

test('the CLI refuses an --out inside the data dir, and writes nothing there', () => {
  const data = require('./scratch.js').mkdtemp('lu-data-');
  fs.writeFileSync(path.join(data, 'lap.jsonl'), J({ lap: 'L1', at: 1 }));
  const before = fs.readdirSync(data).sort();
  const r = spawnSync(process.execPath, [TOOL, '--data', data, '--out', path.join(data, 'x'), '--file', 'lap'], { encoding: 'utf8' });
  assert.strictEqual(r.status, 2);
  assert.match(r.stderr, /refusing --out inside the data dir/);
  assert.deepStrictEqual(fs.readdirSync(data).sort(), before, 'something was written into the data dir');
});

test('a dry run end to end leaves the live file and every attic copy byte-identical', () => {
  const data = require('./scratch.js').mkdtemp('lu-e2e-');
  const live = path.join(data, 'lap.jsonl');
  const atticDir = path.join(data, 'attic', 'pre-sync-2026-01-01T00-00-00-000Z');
  fs.mkdirSync(atticDir, { recursive: true });
  const atticFile = path.join(atticDir, 'lap.jsonl');
  fs.writeFileSync(live, J({ lap: 'L1', at: 1 }));
  fs.writeFileSync(atticFile, J({ lap: 'L1', at: 1 }, { lap: 'L2', at: 2 }));
  const b1 = fs.readFileSync(live), b2 = fs.readFileSync(atticFile);
  const out = require('./scratch.js').mkdtemp('lu-out-');
  const r = spawnSync(process.execPath, [TOOL, '--data', data, '--out', out, '--file', 'lap'], { encoding: 'utf8' });
  assert.strictEqual(r.status, 0, r.stderr);
  assert.match(r.stdout, /ROWS TO ADD to live\s+1/);
  assert.ok(fs.readFileSync(live).equals(b1), 'the live file changed during a dry run');
  assert.ok(fs.readFileSync(atticFile).equals(b2), 'an attic copy changed during a dry run');
});

// ------------------------------------------------------------------ THE WRITE (L071)
// Both live files are appended to while this runs: the app opens board.jsonl per write (main.rs:2127), lap-row.js
// appends lap.jsonl. Each test below puts a writer at one phase of the swap and requires its row in the result.
const { writeUnion } = require('./ledger-union.js');

function writeFixture(liveRows, atticRows, extraLive = '') {
  const data = require('./scratch.js').mkdtemp('lu-w-');
  fs.writeFileSync(path.join(data, 'lap.jsonl'), J(...liveRows) + extraLive);
  const atticDir = path.join(data, 'attic', 'pre-sync-2026-01-01T00-00-00-000Z');
  fs.mkdirSync(atticDir, { recursive: true });
  fs.writeFileSync(path.join(atticDir, 'lap.jsonl'), J(...atticRows));
  return { data, live: path.join(data, 'lap.jsonl'), attic: path.join(atticDir, 'lap.jsonl') };
}
const lines = (p) => fs.readFileSync(p, 'utf8').split('\n').filter(Boolean);
const W = (fx, hooks) => writeUnion({ dataDir: fx.data, name: 'lap.jsonl', time: 'at', hooks, settleMs: 20,
  now: () => new Date('2026-09-22T08:00:00.000Z') });

test('WRITE: the live file stays verbatim and in its own order; attic-only rows are interleaved by time', () => {
  const fx = writeFixture([{ n: 'a', at: 10 }, { n: 'c', at: 30 }], [{ n: 'a', at: 10 }, { n: 'b', at: 20 }, { n: 'd', at: 40 }]);
  const r = W(fx);
  assert.deepStrictEqual(lines(fx.live).map((l) => JSON.parse(l).n), ['a', 'b', 'c', 'd']);
  assert.strictEqual(r.added, 2);
  assert.strictEqual(r.verified, true);
});

test('WRITE: the original is kept byte-for-byte BESIDE the live file, and the attic copy is untouched', () => {
  const fx = writeFixture([{ n: 'a', at: 10 }], [{ n: 'b', at: 20 }]);
  const orig = fs.readFileSync(fx.live), atticBefore = fs.readFileSync(fx.attic);
  const r = W(fx);
  assert.strictEqual(path.dirname(r.backup), fx.data);
  assert.ok(fs.readFileSync(r.backup).equals(orig), 'the backup is not the original');
  assert.ok(fs.readFileSync(fx.attic).equals(atticBefore), 'an attic copy changed');
});

test('WRITE: an unparseable (fused) line is kept verbatim, in place — never dropped', () => {
  const fused = '{"n":"x","at":15}{"n":"y","at":16}';
  const fx = writeFixture([{ n: 'a', at: 10 }], [{ n: 'b', at: 20 }], `${fused}\n`);
  W(fx);
  const got = lines(fx.live);
  assert.ok(got.includes(fused), 'the fused line was lost');
  assert.strictEqual(got.indexOf(fused), 1, 'the fused line moved out of its place after "a"');
});

test('WRITE: NO RENAMING — two generations of one id are both written', () => {
  const fx = writeFixture([{ lap: 'L058', stage: 'open', at: 100, inquiry: '09-21' }], [{ lap: 'L058', stage: 'open', at: 50, inquiry: '09-14' }]);
  W(fx);
  assert.deepStrictEqual(lines(fx.live).map((l) => JSON.parse(l).inquiry), ['09-14', '09-21']);
});

for (const [phase, label] of [
  ['afterRead', 'after the live file was read'],
  ['afterTmp', 'after the union was written to the temp file (the catch-up)'],
]) {
  test(`WRITE: a row appended ${label} is in the result`, () => {
    const fx = writeFixture([{ n: 'a', at: 10 }], [{ n: 'b', at: 20 }]);
    W(fx, { [phase]: () => fs.appendFileSync(fx.live, JSON.stringify({ n: 'late', at: 99 }) + '\n') });
    assert.ok(lines(fx.live).some((l) => JSON.parse(l).n === 'late'), 'the concurrent row was lost');
  });
}

test('WRITE: the new file never goes BACKWARDS — at the instant it appears it already holds every row written before the freeze', () => {
  // Without the catch-up those rows would still arrive (the reconcile recovers them from the frozen original), but only
  // after the settle: for that window a reader would see a board missing its newest rows. L071 mutant 1 survived
  // every other test on exactly that difference.
  const fx = writeFixture([{ n: 'a', at: 10 }], [{ n: 'b', at: 20 }]);
  let atLink = null;
  W(fx, {
    afterTmp: () => fs.appendFileSync(fx.live, JSON.stringify({ n: 'before-freeze', at: 99 }) + '\n'),
    afterLink: () => { atLink = lines(fx.live).map((l) => JSON.parse(l).n); },
  });
  assert.ok(atLink.includes('before-freeze'), 'the placed file lacked a row written before the freeze');
});

test('WRITE: a writer that RE-CREATES the live path between freeze and swap loses nothing (the gap)', () => {
  const fx = writeFixture([{ n: 'a', at: 10 }], [{ n: 'b', at: 20 }]);
  const r = W(fx, { afterFreeze: () => fs.appendFileSync(fx.live, JSON.stringify({ n: 'gap', at: 99 }) + '\n') });
  assert.ok(lines(fx.live).some((l) => JSON.parse(l).n === 'gap'), 'the row written into the re-created file was lost');
  assert.strictEqual(r.gaps.length, 1);
});

test('WRITE: a write still in flight into the FROZEN original after the swap is reconciled in', () => {
  const fx = writeFixture([{ n: 'a', at: 10 }], [{ n: 'b', at: 20 }]);
  let backup;
  W(fx, { afterLink: (ctx) => { backup = ctx.backup; fs.appendFileSync(ctx.backup, JSON.stringify({ n: 'inflight', at: 99 }) + '\n'); } });
  assert.ok(lines(fx.live).some((l) => JSON.parse(l).n === 'inflight'), 'the row landing in the frozen file was lost');
  assert.ok(backup && fs.existsSync(backup));
});

// D289 MR: step (6)'s loop holds the union's only settle. The row above writes synchronously inside the hook, before step
// (6) starts, so the tail carry alone finds its bytes, and removing the loop changed no test. A real writer is a separate
// process with the original OPEN across the rename, writing a moment later: without the settle that row is never read.
test('WRITE: a writer holding the original open that writes DURING the settle is reconciled in', { timeout: 30000 }, async () => {
  const fx = writeFixture([{ n: 'a', at: 10 }], [{ n: 'b', at: 20 }]);
  const backup = `${fx.live}.pre-union-2026-09-22T08-00-00-000Z`;      // W's fixed clock names the backup
  const script = [
    "const fs = require('fs');",
    `const fd = fs.openSync(${JSON.stringify(fx.live)}, 'a'); process.stdout.write('open');`,
    `const B = ${JSON.stringify(backup)}; const end = Date.now() + 20000;`,
    "(function poll() { if (Date.now() > end) process.exit(3); if (!fs.existsSync(B)) return setTimeout(poll, 5);",
    "  setTimeout(() => { fs.writeSync(fd, JSON.stringify({ n: 'settle', at: 99 }) + String.fromCharCode(10)); fs.closeSync(fd); }, 150); })();",
  ].join('\n');
  const writer = spawn(process.execPath, ['-e', script], { stdio: ['ignore', 'pipe', 'ignore'] });
  await new Promise((r) => writer.stdout.once('data', r));          // the writer holds the original open before the union starts
  const exited = new Promise((r) => writer.on('exit', r));
  const r = writeUnion({ dataDir: fx.data, name: 'lap.jsonl', time: 'at', settleMs: 1500, now: () => new Date('2026-09-22T08:00:00.000Z') });
  assert.strictEqual(await exited, 0, 'the writer never saw the freeze');
  assert.ok(fs.readFileSync(backup, 'utf8').includes('"settle"'), 'the write did not land in the frozen original — the row proves nothing');
  assert.ok(lines(fx.live).some((l) => JSON.parse(l).n === 'settle'), 'a row written into the frozen original during the settle was lost');
  assert.strictEqual(r.reconciled, 1);
});

test('WRITE: a PARTIAL last line at read time (a writer mid-line) comes through once, intact', () => {
  const fx = writeFixture([{ n: 'a', at: 10 }], [{ n: 'b', at: 20 }], '{"n":"half"');
  W(fx, { afterRead: () => fs.appendFileSync(fx.live, ',"at":99}\n') });
  const got = lines(fx.live).filter((l) => l.includes('half'));
  assert.deepStrictEqual(got, ['{"n":"half","at":99}']);
});

test('WRITE: a writer that DIED mid-line leaves bytes that are carried as a line, never dropped', () => {
  const fx = writeFixture([{ n: 'a', at: 10 }], [{ n: 'b', at: 20 }], '{"n":"dead');
  const r = W(fx);
  assert.ok(lines(fx.live).includes('{"n":"dead'), 'the dead writer\'s bytes were dropped');
  assert.strictEqual(r.partialCarried, 1);
});

test('WRITE: the verification can FAIL — a line lost after the swap is reported, not certified', () => {
  const fx = writeFixture([{ n: 'a', at: 10 }, { n: 'c', at: 30 }], [{ n: 'b', at: 20 }]);
  const r = W(fx, { afterLink: () => fs.writeFileSync(fx.live, JSON.stringify({ n: 'a', at: 10 }) + '\n') });
  assert.strictEqual(r.verified, false);
  assert.ok(r.missingLines > 0 && r.missingRows > 0);
});

test('WRITE: refuses when the backup name is already taken — it never overwrites a record', () => {
  const fx = writeFixture([{ n: 'a', at: 10 }], [{ n: 'b', at: 20 }]);
  W(fx);
  const before = fs.readFileSync(fx.live);
  assert.throws(() => W(fx), /already exists/);
  assert.ok(fs.readFileSync(fx.live).equals(before), 'a refused write changed the live file');
});

test('WRITE: a second write (new stamp) adds nothing — the union is already in', () => {
  const fx = writeFixture([{ n: 'a', at: 10 }], [{ n: 'b', at: 20 }]);
  W(fx);
  const r2 = writeUnion({ dataDir: fx.data, name: 'lap.jsonl', time: 'at', settleMs: 20, now: () => new Date('2026-09-22T09:00:00.000Z') });
  assert.strictEqual(r2.added, 0);
});

// ------------------------------------------------------------------ THE STATE SET AS A SOURCE (L072)
// Under L070's stop-before-write, a launch that meets a DIVERGED ledger refuses and writes nothing — so on the other
// machine no attic copy of this machine's rows ever exists. The only copy is the state set's (<state>/data/<file>).
function stateWorld({ live, state, attic = null }) {
  const root = require('./scratch.js').mkdtemp('lu-st-');
  const data = path.join(root, 'data'), stateDir = path.join(root, 'state');
  fs.mkdirSync(data, { recursive: true });
  fs.mkdirSync(path.join(stateDir, 'data'), { recursive: true });
  fs.writeFileSync(path.join(data, 'lap.jsonl'), J(...live));
  if (state) fs.writeFileSync(path.join(stateDir, 'data', 'lap.jsonl'), J(...state));
  if (attic) {
    const a = path.join(data, 'attic', 'pre-sync-2026-01-01T00-00-00-000Z');
    fs.mkdirSync(a, { recursive: true });
    fs.writeFileSync(path.join(a, 'lap.jsonl'), J(...attic));
  }
  return { root, data, stateDir, live: path.join(data, 'lap.jsonl') };
}
/** Every file under a dir, with its bytes' sha — to prove nothing was written there. */
function treeHash(dir) {
  const out = [];
  for (const rel of fs.readdirSync(dir, { recursive: true }).sort()) {
    const p = path.join(dir, rel);
    out.push(fs.statSync(p).isFile() ? `${rel}:${require('crypto').createHash('sha256').update(fs.readFileSync(p)).digest('hex')}` : rel);
  }
  return out.join('\n');
}
const cliIn = (w, args, extraEnv = {}) => spawnSync(process.execPath, [TOOL, '--data', w.data, ...args],
  { encoding: 'utf8', env: { ...process.env, CONSONANCE_STATE: w.stateDir, ...extraEnv } });

test('STATE: a refused-install world — the other machine\'s rows exist ONLY in the state set, and the union includes them', () => {
  // L's live ledger; D's rows only in the state set (no attic copy: the install refused and wrote nothing).
  const w = stateWorld({ live: [{ lap: 'L001', at: 1 }], state: [{ lap: 'L001', at: 1 }, { lap: 'D090', at: 2 }, { lap: 'D091', at: 3 }] });
  const r = writeUnion({ dataDir: w.data, name: 'lap.jsonl', time: 'at', stateDir: w.stateDir, settleMs: 10, now: () => new Date('2026-09-22T09:00:00.000Z') });
  assert.strictEqual(r.added, 2);
  assert.deepStrictEqual(lines(w.live).map((l) => JSON.parse(l).lap), ['L001', 'D090', 'D091']);
});

test('STATE: the key is still the WHOLE row — a state row equal to a live row (fields reordered) is not added twice', () => {
  const w = stateWorld({ live: [{ lap: 'L001', stage: 'open', at: 1 }], state: [{ at: 1, stage: 'open', lap: 'L001' }] });
  const u = union([
    { tag: 'LIVE', live: true, text: fs.readFileSync(w.live, 'utf8') },
    { tag: 'STATE', text: fs.readFileSync(path.join(w.stateDir, 'data', 'lap.jsonl'), 'utf8') },
  ], 'at');
  assert.strictEqual(u.added.length, 0);
  const r = cliIn(w, ['--file', 'lap']);
  assert.match(r.stdout, /ROWS TO ADD to live\s+0/);
});

test('STATE: NOTHING is written into the state dir — neither by the dry run nor by the write', () => {
  const w = stateWorld({ live: [{ lap: 'L001', at: 1 }], state: [{ lap: 'D090', at: 2 }], attic: [{ lap: 'L000', at: 0 }] });
  const out = require('./scratch.js').mkdtemp('lu-st-out-');
  const before = treeHash(w.stateDir);
  const dry = cliIn(w, ['--out', out, '--file', 'lap']);
  assert.strictEqual(dry.status, 0, dry.stderr);
  assert.strictEqual(treeHash(w.stateDir), before, 'the dry run wrote into the state dir');
  const wr = cliIn(w, ['--write', '--file', 'lap']);
  assert.strictEqual(wr.status, 0, wr.stderr);
  assert.strictEqual(treeHash(w.stateDir), before, 'the write wrote into the state dir');
  assert.deepStrictEqual(lines(w.live).map((l) => JSON.parse(l).lap), ['L000', 'L001', 'D090']);
});

test('STATE: the dry run NAMES the state source and its row count', () => {
  const w = stateWorld({ live: [{ lap: 'L001', at: 1 }], state: [{ lap: 'D090', at: 2 }, { lap: 'D091', at: 3 }, { lap: 'L001', at: 1 }] });
  const r = cliIn(w, ['--file', 'lap']);
  assert.strictEqual(r.status, 0, r.stderr);
  assert.ok(r.stdout.includes(path.join(w.stateDir, 'data', 'lap.jsonl')), 'the state source path is not named');
  assert.match(r.stdout, /state set copy .*\b3 rows\b.*\b2 not in live\b/);
});

test('STATE: an UNDECLARED state dir refuses loudly (exit 2) — for the dry run and for the write — and writes nothing', () => {
  const w = stateWorld({ live: [{ lap: 'L001', at: 1 }], state: [{ lap: 'D090', at: 2 }] });
  const home = require('./scratch.js').mkdtemp('lu-nohome-');            // no ~/.consonance.json here
  const env = { CONSONANCE_STATE: '', USERPROFILE: home, HOME: home };
  const liveBefore = fs.readFileSync(w.live);
  for (const args of [['--file', 'lap'], ['--write', '--file', 'lap']]) {
    const r = cliIn(w, args, env);
    assert.strictEqual(r.status, 2, `${args.join(' ')}: ${r.stdout}${r.stderr}`);
    assert.match(r.stderr, /no state dir declared/);
  }
  assert.ok(fs.readFileSync(w.live).equals(liveBefore), 'a refused run changed the live file');
});

test('STATE: a DECLARED state dir that does not exist refuses — reading nothing there would hide the other machine\'s rows', () => {
  const w = stateWorld({ live: [{ lap: 'L001', at: 1 }], state: null });
  const r = cliIn(w, ['--file', 'lap'], { CONSONANCE_STATE: path.join(w.root, 'no-such-state') });
  assert.strictEqual(r.status, 2);
  assert.match(r.stderr, /state dir .*does not exist/);
});

test('STATE: a state set that holds no copy of THIS file is said out loud, and the run goes on', () => {
  const w = stateWorld({ live: [{ lap: 'L001', at: 1 }], state: null });   // the state dir exists; data/lap.jsonl does not
  const r = cliIn(w, ['--file', 'lap']);
  assert.strictEqual(r.status, 0, r.stderr);
  assert.match(r.stdout, /state set copy: NONE at /);
});

// ------------------------------------------------------------------ THE NINE (L075)
// A's L074 marked nine more ledgers install:"fast-forward". Under stop-before-write ONE diverged marked file refuses the
// WHOLE install, so every marked file needs this tool. Their SHAPES, measured from the live rows and confirmed at each
// writer (A's L074 §1 table):
//   SHAPE A — ISO-string `ts`:  precompact, sessionstart-state, sourced_ledger, carrier-drift, return_ledger,
//                                vantage_findings                       (new Date().toISOString() at every writer)
//   SHAPE B — epoch-ms `ts`:    read_ledger, resonance/atoms (a SUBDIR)  (Date.now(); main.rs SystemTime millis)
//   SHAPE C — ferry:            `ferried_at` epoch-ms, and ONE header row {epoch, note} — no key is in every row
const { FILES, fileSpec, timeOf } = require('./ledger-union.js');

function nineWorld(name, live, state) {
  const root = require('./scratch.js').mkdtemp('lu-nine-');
  const data = path.join(root, 'data'), stateDir = path.join(root, 'state');
  const lp = path.join(data, name), sp = path.join(stateDir, 'data', name);
  fs.mkdirSync(path.dirname(lp), { recursive: true });
  fs.mkdirSync(path.dirname(sp), { recursive: true });
  fs.writeFileSync(lp, J(...live));
  if (state) fs.writeFileSync(sp, J(...state));
  return { root, data, stateDir, live: lp, statePath: sp };
}
const writeNine = (w, spec) => writeUnion({ dataDir: w.data, name: spec.name, time: spec.time, stateDir: w.stateDir, settleMs: 10,
  now: () => new Date('2026-09-22T11:00:00.000Z') });

test('NINE: FILES covers EXACTLY the manifest\'s fast-forward ledgers — a newly marked file with no union entry fails here', () => {
  const man = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'state-manifest.json'), 'utf8'));
  const marked = man.rules.filter((r) => r.install === 'fast-forward').map((r) => r.glob).sort();
  assert.deepStrictEqual(Object.values(FILES).map((f) => f.name).sort(), marked);
});

test('NINE: time is read from an epoch number OR an ISO string, and from the first candidate field present', () => {
  assert.strictEqual(timeOf({ ts: 1789000000000 }, ['ts']), 1789000000000);
  assert.strictEqual(timeOf({ ts: '2026-09-22T11:00:00.000Z' }, ['ts']), Date.parse('2026-09-22T11:00:00.000Z'));
  assert.strictEqual(timeOf({ epoch: 5 }, ['ferried_at', 'epoch']), 5);
  assert.ok(Number.isNaN(timeOf({ ts: 'not a date' }, ['ts'])));
  assert.ok(Number.isNaN(timeOf({ other: 1 }, ['ts'])));
});

test('NINE shape A (ISO ts — sourced_ledger stands for the six): D\'s rows exist ONLY in the state set; the union adds them IN TIME ORDER', () => {
  const spec = fileSpec('sourced_ledger');
  const t = (m) => `2026-09-20T0${m}:00:00.000Z`;
  const w = nineWorld(spec.name, [{ ts: t(1), pane: 'L' }, { ts: t(3), pane: 'L' }], [{ ts: t(1), pane: 'L' }, { ts: t(2), pane: 'D' }, { ts: t(4), pane: 'D' }]);
  const r = writeNine(w, spec);
  assert.strictEqual(r.added, 2);
  // Ordered by the ISO time: a Number() read of an ISO string is NaN, which would have put D's rows LAST, out of order.
  assert.deepStrictEqual(lines(w.live).map((l) => JSON.parse(l).ts), [t(1), t(2), t(3), t(4)]);
});

test('NINE shape A: rows only the state set holds are interleaved in TIME order even when their KEY order is the reverse', () => {
  // L075 mutant N8 survived the test above: there D's rows sorted the same by canonical key and by time. The write's
  // interleave needs the rows to add in TIME order; a union sort that cannot read an ISO time falls back to key order.
  const spec = fileSpec('return_ledger');
  const t = (m) => `2026-09-20T0${m}:00:00.000Z`;
  const w = nineWorld(spec.name, [{ ts: t(1), pane: 'M' }, { ts: t(3), pane: 'M' }],
    [{ ts: t(4), pane: 'A' }, { ts: t(2), pane: 'Z' }]);           // key order: pane A (t4) before pane Z (t2)
  writeNine(w, spec);
  assert.deepStrictEqual(lines(w.live).map((l) => JSON.parse(l).ts), [t(1), t(2), t(3), t(4)]);
});

test('NINE shape B (epoch ts — resonance/atoms, a SUBDIR): the state set\'s copy under data/resonance/ is read, and the backup stays in the subdir', () => {
  const spec = fileSpec('resonance/atoms.jsonl');
  assert.strictEqual(spec.name, 'resonance/atoms.jsonl');
  const w = nineWorld(spec.name, [{ claim: 'a', kind: 'k', tether: 'x', ts: 10 }], [{ claim: 'a', kind: 'k', tether: 'x', ts: 10 }, { claim: 'b', kind: 'k', tether: 'y', ts: 5 }]);
  const r = writeNine(w, spec);
  assert.strictEqual(r.added, 1);
  assert.deepStrictEqual(lines(w.live).map((l) => JSON.parse(l).claim), ['b', 'a']);
  assert.strictEqual(path.dirname(r.backup), path.join(w.data, 'resonance'), 'the backup left the subdir');
});

test('NINE shape C (ferry): the {epoch, note} header row keeps its place, and a D row is ordered by ferried_at', () => {
  const spec = fileSpec('ferry');
  const w = nineWorld(spec.name,
    [{ epoch: 100, note: 'header' }, { sha: 'a', panes: ['L'], ferried_at: 200 }, { sha: 'c', panes: ['L'], ferried_at: 400 }],
    [{ epoch: 100, note: 'header' }, { sha: 'b', panes: ['D'], ferried_at: 300 }]);
  const r = writeNine(w, spec);
  assert.strictEqual(r.added, 1);
  assert.deepStrictEqual(lines(w.live).map((l) => { const o = JSON.parse(l); return o.sha || o.note; }), ['header', 'a', 'b', 'c']);
});

test('NINE: the whole-row key is unchanged — an ISO-ts row the state set also holds (fields reordered) is not added', () => {
  const spec = fileSpec('precompact');
  const w = nineWorld(spec.name, [{ ts: '2026-09-20T01:00:00.000Z', event: 'x', canary: 1 }], [{ canary: 1, event: 'x', ts: '2026-09-20T01:00:00.000Z' }]);
  assert.strictEqual(writeNine(w, spec).added, 0);
});

test('NINE: --file accepts each marked file by key, by file name, and by manifest path — and refuses anything else', () => {
  for (const f of Object.values(FILES)) {
    const key = Object.keys(FILES).find((k) => FILES[k] === f);
    for (const alias of [key, f.name, f.name.replace(/\.jsonl$/, '')]) assert.strictEqual(fileSpec(alias), f, `--file ${alias}`);
  }
  assert.strictEqual(fileSpec('dispatch-gate'), null, 'a file A did NOT mark (it is rewritten) must not be unionable by accident');
  assert.strictEqual(fileSpec('nope'), null);
});

test('NINE: NOTHING is written into the state dir — a dry run of all eleven and a write of each leave it byte-identical', () => {
  const root = require('./scratch.js').mkdtemp('lu-nine-all-');
  const data = path.join(root, 'data'), stateDir = path.join(root, 'state');
  for (const f of Object.values(FILES)) {
    const t0 = Array.isArray(f.time) ? f.time[0] : f.time;
    for (const [base, who] of [[data, 'L'], [path.join(stateDir, 'data'), 'D']]) {
      const p = path.join(base, f.name);
      fs.mkdirSync(path.dirname(p), { recursive: true });
      fs.writeFileSync(p, J({ [t0]: 1, who: 'both' }, { [t0]: who === 'L' ? 2 : 3, who }));
    }
  }
  const before = treeHash(stateDir);
  const out = require('./scratch.js').mkdtemp('lu-nine-out-');
  const dry = spawnSync(process.execPath, [TOOL, '--data', data, '--out', out, '--file', 'all'], { encoding: 'utf8', env: { ...process.env, CONSONANCE_STATE: stateDir } });
  assert.strictEqual(dry.status, 0, dry.stderr);
  for (const f of Object.values(FILES)) assert.ok(dry.stdout.includes(`=== ${f.name}`), `the dry run skipped ${f.name}`);
  assert.strictEqual(treeHash(stateDir), before, 'the dry run wrote into the state dir');
  for (const k of Object.keys(FILES)) {
    const r = spawnSync(process.execPath, [TOOL, '--data', data, '--write', '--file', k], { encoding: 'utf8', env: { ...process.env, CONSONANCE_STATE: stateDir } });
    assert.strictEqual(r.status, 0, `${k}: ${r.stderr}`);
  }
  assert.strictEqual(treeHash(stateDir), before, 'a write wrote into the state dir');
});

test('NINE: invalid lines of the nine are never printed — several carry people\'s words, like the board', () => {
  for (const [k, f] of Object.entries(FILES)) if (k !== 'lap') assert.strictEqual(f.printInvalid, false, k);
});

test('WRITE: a REAL concurrent writer process appending throughout loses no row', { timeout: 60000 }, async () => {
  const fx = writeFixture(Array.from({ length: 200 }, (_, i) => ({ n: `l${i}`, at: i })), Array.from({ length: 50 }, (_, i) => ({ n: `a${i}`, at: 1000 + i })));
  // D289: the writer is PACED, one append per millisecond (~900 rows/s measured). Unpaced (setImmediate) it appended 8,000-22,000
  // rows/s, and at that rate it can re-create the live path inside the union's rename-then-link window 51 times in a row: the
  // union then refuses loudly with nothing lost, and this row went red (3 of 20 runs on G: under 4-way load). No real writer is
  // near that: the board's busiest second since 2026-08 held 28 rows from 7 distinct stamps; only July's (910 rows, 1,086 in a
  // sliding second) reaches this pace. The re-created-path case itself is pinned deterministically by the gap row above.
  const script = [
    "const fs = require('fs'); let i = 0; const end = Date.now() + 1500;",
    `const P = ${JSON.stringify(fx.live)};`,
    "(function tick() { if (Date.now() > end) { process.stdout.write(String(i)); return; }",
    "  fs.appendFileSync(P, JSON.stringify({ n: 'w' + i, at: 5000 + i }) + String.fromCharCode(10)); i++;",
    "  const t = process.hrtime.bigint() + 1000000n; while (process.hrtime.bigint() < t); setImmediate(tick); })();",
  ].join('\n');
  const writer = spawn(process.execPath, ['-e', script], { stdio: ['ignore', 'pipe', 'ignore'] });
  let written = '';
  writer.stdout.on('data', (d) => { written += d; });
  await new Promise((r) => setTimeout(r, 200));
  writeUnion({ dataDir: fx.data, name: 'lap.jsonl', time: 'at', settleMs: 400, now: () => new Date('2026-09-22T08:00:00.000Z') });
  await new Promise((r) => writer.on('exit', r));
  const n = Number(written);
  const got = new Set(lines(fx.live).map((l) => JSON.parse(l).n));
  const missing = Array.from({ length: n }, (_, i) => `w${i}`).filter((k) => !got.has(k));
  assert.ok(n > 50, `the writer barely ran (${n} rows) — the test would prove nothing`);
  assert.deepStrictEqual(missing, [], `${missing.length} of ${n} concurrent rows were lost`);
  for (let i = 0; i < 50; i++) assert.ok(got.has(`a${i}`));
});

// ── D114 · THE LOCK (union-at-launch §4, A's AMEND-3) ────────────────────────────────────────────
// Before this, `grep -c lock ledger-union.js` was 0: nothing stopped two unions of one file from interleaving, and the
// launch's own fallback prints a command a person can run INTO a running union.
const { takeUnionLock, releaseUnionLock, LOCK } = require('./ledger-union.js');

test('D114 a second union of the same data dir is REFUSED while the first holds the lock', () => {
  const d = require('./scratch.js').mkdtemp('union-lock-');
  const first = takeUnionLock({ dataDir: d, name: 'lap.jsonl' });
  assert.ok(fs.existsSync(path.join(d, LOCK)));
  assert.throws(() => takeUnionLock({ dataDir: d, name: 'board.jsonl' }), /already running/i,
    'a live holder must stop the second union, not be overwritten');
  try {
    takeUnionLock({ dataDir: d, name: 'board.jsonl' });
  } catch (e) {
    assert.match(e.message, new RegExp(String(process.pid)), 'the refusal names the pid that holds it');
    assert.match(e.message, /Close Consonance first/, 'and tells the person what to do');
  }
  releaseUnionLock(first);
  const again = takeUnionLock({ dataDir: d, name: 'lap.jsonl' });   // released: the next one may take it
  assert.strictEqual(again.took, 'fresh');
  releaseUnionLock(again);
  fs.rmSync(d, { recursive: true, force: true });
});

test('D114 a lock whose holder is DEAD is taken over, and the takeover is reported', () => {
  const d = require('./scratch.js').mkdtemp('union-lock-');
  // a pid that cannot be running: the highest Windows pids are far below this, and process.kill(0) says so
  fs.writeFileSync(path.join(d, LOCK), JSON.stringify({ pid: 2147483646, file: 'lap.jsonl', at: '2026-09-22T00:00:00.000Z' }));
  const l = takeUnionLock({ dataDir: d, name: 'lap.jsonl' });
  assert.strictEqual(l.stale, true, 'a stale lock must not stop a union forever');
  assert.strictEqual(l.took, 'stale-takeover');
  releaseUnionLock(l);
  fs.rmSync(d, { recursive: true, force: true });
});

// ── THE SECOND RENAME, AND THE LOCK, WHEN ANOTHER PROGRAM GETS IN BETWEEN ───────────────────────────────────────────
/** Replace fs[name] while body() runs; wrap(real, ...args) stands in for it. */
function withFs(name, wrap, body) {
  const real = fs[name]; fs[name] = (...a) => wrap(real, ...a);
  try { return body(); } finally { fs[name] = real; }
}

test('WRITE: a program that makes the live file again on eighty tries in a row does not stop the union, and every row is in', () => {
  const fx = writeFixture([{ n: 'a', at: 10 }], [{ n: 'b', at: 20 }]); let tries = 0;
  const r = withFs('linkSync', (real, from, to) => {
    if (to === fx.live && ++tries <= 80) fs.appendFileSync(fx.live, JSON.stringify({ n: 'again' + tries, at: 99 }) + '\n');
    return real(from, to);
  }, () => W(fx));
  const got = lines(fx.live).map((l) => JSON.parse(l).n);
  assert.deepStrictEqual([r.verified, got.filter((n) => n.startsWith('again')).length, got.slice(0, 2)], [true, 80, ['a', 'b']]);
});

for (const code of ['EPERM', 'EBUSY', 'ENOENT']) test(`WRITE: a re-created live file that cannot be moved aside at the first try (${code}) is tried again`, () => {
  const fx = writeFixture([{ n: 'a', at: 10 }], [{ n: 'b', at: 20 }]); let made = false, refused = false;
  const r = withFs('linkSync', (real, from, to) => { if (to === fx.live && !made) { made = true; fs.appendFileSync(fx.live, JSON.stringify({ n: 'again', at: 99 }) + '\n'); } return real(from, to); },
    () => withFs('renameSync', (real, from, to) => { if (from === fx.live && String(to).includes('.gap-') && !refused) { refused = true; throw Object.assign(new Error(code), { code }); } return real(from, to); },
      () => W(fx)));
  assert.deepStrictEqual([refused, r.verified, lines(fx.live).map((l) => JSON.parse(l).n).sort()], [true, true, ['a', 'again', 'b']]);
});

test('LOCK: a dead holder\'s lock that another union has just taken over is left to it, and this one is refused', () => {
  const d = require('./scratch.js').mkdtemp('union-lock-'), p = path.join(d, LOCK), live = JSON.stringify({ pid: process.pid, file: 'board.jsonl', at: 'now' }); let first = true;
  fs.writeFileSync(p, JSON.stringify({ pid: 2147483646, file: 'lap.jsonl', at: '2026-09-22T00:00:00.000Z' }));
  withFs('readFileSync', (real, q, ...rest) => { const t = real(q, ...rest); if (first && String(q) === p) { first = false; fs.unlinkSync(p); fs.writeFileSync(p, live); } return t; },
    () => assert.throws(() => takeUnionLock({ dataDir: d, name: 'lap.jsonl' }), /already running/));
  assert.strictEqual(fs.readFileSync(p, 'utf8'), live);
});

test('LOCK: a lock that is still being written (made, and empty for a moment) is not a dead one', { timeout: 30000 }, async () => {
  const d = require('./scratch.js').mkdtemp('union-lock-'), p = path.join(d, LOCK);
  const other = spawn(process.execPath, ['-e', `const fs=require('fs'),fd=fs.openSync(${JSON.stringify(p)},'wx');process.stdout.write('made');
    setTimeout(()=>{fs.writeSync(fd,JSON.stringify({pid:process.pid,file:'board.jsonl',at:'now'}));fs.closeSync(fd);},300);setTimeout(()=>{},20000);`], { stdio: ['ignore', 'pipe', 'ignore'] });
  try {
    await new Promise((r) => other.stdout.once('data', r));
    assert.throws(() => takeUnionLock({ dataDir: d, name: 'lap.jsonl' }), new RegExp(`already running \\(pid ${other.pid}`));
  } finally { other.kill(); }
});

test('GUARD LOCK: a lock that cannot be read and is a minute old is a dead one, and is taken over', () => {
  const d = require('./scratch.js').mkdtemp('union-lock-'), p = path.join(d, LOCK), old = new Date(Date.now() - 60e3);
  fs.writeFileSync(p, ''); fs.utimesSync(p, old, old);
  assert.strictEqual(takeUnionLock({ dataDir: d, name: 'lap.jsonl' }).took, 'stale-takeover');
});

test('LOCK: releasing removes this union\'s own lock and never the one another union holds by then', () => {
  const d = require('./scratch.js').mkdtemp('union-lock-'), p = path.join(d, LOCK), mine = takeUnionLock({ dataDir: d, name: 'lap.jsonl' });
  fs.writeFileSync(p, 'another union\'s');
  releaseUnionLock(mine);
  assert.strictEqual(fs.existsSync(p), true);
});
