// credit-pace.js: the monthly API credit's pace line.
//   node --test consonance/tools/credit-pace.test.js
// Every case runs on a fixed clock. Ledgers are written to a fresh temp folder per case and read back through the real file system.
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const cp = require('./credit-pace.js');
const NOW = new Date('2026-12-21T12:00:00Z');   // cycle 2026-11-27 to 2026-12-27, 5.5 days left
const CYCLE = 'cycle 2026-11-27 to 2026-12-27 (assumed: only one credit date has been seen, so the 27th may not be a monthly day)';
const ROOT = fs.mkdtempSync(path.join(os.tmpdir(), 'credit-pace-'));
test.after(() => fs.rmSync(ROOT, { recursive: true, force: true }));

function ledger(rows) {
  const dir = fs.mkdtempSync(path.join(ROOT, 'l-'));
  const file = path.join(dir, 'usage.jsonl');
  if (rows !== null) fs.writeFileSync(file, rows.map((r) => (typeof r === 'string' ? r : JSON.stringify(r)) + '\n').join(''));
  return file;
}

test('the cycle runs from the 27th to the 27th, in the month before when the day is earlier', () => {
  const { start, end } = cp.cycleBounds(NOW);
  assert.deepStrictEqual([start.toISOString(), end.toISOString()], ['2026-11-27T00:00:00.000Z', '2026-12-27T00:00:00.000Z']);
});

test('on the 27th itself and across the year end the next cycle has begun', () => {
  const { start, end } = cp.cycleBounds(new Date('2026-12-27T00:00:00Z'));
  assert.deepStrictEqual([start.toISOString(), end.toISOString()], ['2026-12-27T00:00:00.000Z', '2027-01-27T00:00:00.000Z']);
});

test('a mid-cycle ledger: the sum of this cycle\'s rows and the pace that spends the rest by the 27th', () => {
  const r = cp.pace(ledger([
    { ts: '2026-11-27T00:00:00Z', usd: 0.25, status: 'ok' },
    { ts: '2026-12-01T09:00:00Z', usd: 0.0035, status: 'ok' },
    { ts: '2026-12-20T23:59:00Z', usd: 1.5, status: 'ok' },
  ]), NOW);
  assert.deepStrictEqual([r.used, r.rows, r.daysLeft], [1.7535, 3, 5.5]);
  assert.strictEqual(r.perDay.toFixed(4), ((200 - 1.7535) / 5.5).toFixed(4));
});

test('a mid-cycle ledger prints dollars used and the per-day pace', () => {
  const r = cp.pace(ledger([{ ts: '2026-12-01T09:00:00Z', usd: 2, status: 'ok' }]), NOW);
  assert.strictEqual(cp.format(r), 'API credit: $2.00 of $200.00 used this cycle (1 call); $36.00/day to spend the rest in 5.5 days; ' + CYCLE);
});

test('a row from last cycle is left out of the sum and counted as left out', () => {
  const r = cp.pace(ledger([
    { ts: '2026-11-26T23:59:59Z', usd: 50, status: 'ok' },
    { ts: '2026-12-02T00:00:00Z', usd: 1, status: 'ok' },
  ]), NOW);
  assert.deepStrictEqual([r.used, r.rows, r.outside], [1, 1, 1]);
  assert.match(cp.format(r), /left out: 1 outside this cycle/);
});

test('an empty ledger is measured: $0.00 used from 0 calls, full pace', () => {
  const r = cp.pace(ledger([]), NOW);
  assert.strictEqual(cp.format(r), 'API credit: $0.00 of $200.00 used this cycle (0 calls); $36.36/day to spend the rest in 5.5 days; ' + CYCLE);
});

test('a missing ledger says "no ledger yet" and never a dollar figure', () => {
  const out = cp.format(cp.pace(ledger(null), NOW));
  assert.match(out, /no ledger yet/);
  assert.doesNotMatch(out, /\$/);
});

test('lines that are not JSON, or carry no time or no numeric usd, are counted as unreadable, not summed', () => {
  const r = cp.pace(ledger(['not json', { usd: 3 }, { ts: '2026-12-02T00:00:00Z', usd: '3' }, { ts: '2026-12-02T00:00:00Z', usd: 0.5 }]), NOW);
  assert.deepStrictEqual([r.used, r.rows, r.unreadable], [0.5, 1, 3]);
});

test('the CLI prints the line for --ledger and --now and exits 0', () => {
  const file = ledger([{ ts: '2026-12-01T09:00:00Z', usd: 2, status: 'ok' }]);
  const p = spawnSync(process.execPath, [path.join(__dirname, 'credit-pace.js'), '--ledger', file, '--now', NOW.toISOString()], { encoding: 'utf8' });
  assert.deepStrictEqual([p.status, p.stdout.trim()], [0, 'API credit: $2.00 of $200.00 used this cycle (1 call); $36.00/day to spend the rest in 5.5 days; ' + CYCLE]);
});

test('the CLI with no ledger path anywhere says so and exits 2', () => {
  const home = fs.mkdtempSync(path.join(ROOT, 'home-'));
  const env = { ...process.env, CONSONANCE_DATA: '', HOME: home, USERPROFILE: home };
  const p = spawnSync(process.execPath, [path.join(__dirname, 'credit-pace.js'), '--now', NOW.toISOString()], { encoding: 'utf8', env });
  assert.deepStrictEqual([p.status, /no ledger path/.test(p.stdout)], [2, true]);
});

test('under $1 the dollars used show enough places for one call to move them', () => {
  const used = (...usd) => /API credit: (\S+) of/.exec(cp.format(cp.pace(ledger(usd.map((u) => ({ ts: '2026-12-02T00:00:00Z', usd: u }))), NOW)))[1];
  assert.deepStrictEqual([used(0.0035), used(0.25), used(0.25, 0.0035), used(0.000075), used(0.9965, 0.0035), used(61.204)], ['$0.0035', '$0.2500', '$0.2535', '$0.000075', '$1.00', '$61.20']);
});

test('the short text for the status line: the dollars used of the credit, and nothing without a ledger', () => {
  const row = { ts: '2026-12-02T00:00:00Z', usd: 0.0035 };
  assert.deepStrictEqual([cp.brief(cp.pace(ledger([row]), NOW)), cp.brief(cp.pace(ledger([]), NOW)), cp.brief(cp.pace(ledger(null), NOW))], ['credit $0.0035 of $200', 'credit $0.00 of $200', '']);
});

test('the short text says how many rows it could not read, so a zero is never shown as if it were measured', () => {
  assert.strictEqual(cp.brief(cp.pace(ledger(['not json', { usd: 3 }]), NOW)), 'credit $0.00 of $200 (2 rows unreadable)');
});

// paceSince reads only what was appended since an earlier call. Whatever happened to the file in between, it must say what a full read says.
const line = (ts, usd) => JSON.stringify({ ts, usd, note: 'x'.repeat(300) }) + '\n';
const same = (r, file, now = NOW) => { const full = cp.pace(file, now); assert.deepStrictEqual([r.used, r.rows, r.outside, r.unreadable], [full.used, full.rows, full.outside, full.unreadable]); };
const DAYS = ['2026-11-20', '2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05'].map((d, i) => line(d + 'T00:00:00Z', 0.0035 + i));

test('an appended read says what a full read says, call after call, with a line that is not JSON among them', () => {
  const file = ledger([]);
  let mark = null;
  for (const add of [DAYS[0] + DAYS[1], '', 'not json\n', DAYS[2], DAYS[3] + DAYS[4]]) {
    fs.appendFileSync(file, add);
    const r = cp.paceSince(file, NOW, mark);
    same(r, file); mark = r.mark;
  }
});

test('a line still being written is left for the next read, and then counted once', () => {
  const file = ledger([]);
  fs.appendFileSync(file, DAYS[1] + DAYS[2].slice(0, 40));
  const a = cp.paceSince(file, NOW, null);
  fs.appendFileSync(file, DAYS[2].slice(40));
  const b = cp.paceSince(file, NOW, a.mark);
  assert.deepStrictEqual([a.rows, a.unreadable, b.rows, b.unreadable], [1, 0, 2, 0]);
});

test('a ledger changed other than by an append (a row merged in earlier, or rows gone) is read whole again', () => {
  for (const after of [DAYS[1] + DAYS[2] + DAYS[3] + DAYS[4] + DAYS[5], DAYS[4], '']) {
    const file = ledger([]);
    fs.appendFileSync(file, DAYS[1] + DAYS[3] + DAYS[4] + DAYS[5]);
    const { mark } = cp.paceSince(file, NOW, null);
    fs.writeFileSync(file, after);
    same(cp.paceSince(file, NOW, mark), file);
  }
});

test('when the cycle turns, the earlier cycle\'s sum is not carried into the new one', () => {
  const file = ledger([]);
  fs.appendFileSync(file, DAYS[1]);
  const { mark } = cp.paceSince(file, NOW, null);
  const next = new Date('2026-12-28T00:00:00Z');
  fs.appendFileSync(file, line('2026-12-27T10:00:00Z', 0.5));
  const r = cp.paceSince(file, next, mark);
  same(r, file, next);
  assert.strictEqual(r.used, 0.5);
});

test('a mark that is not one (empty, garbled, from nowhere) is ignored, and a missing ledger is still "missing"', () => {
  const file = ledger([]);
  fs.appendFileSync(file, DAYS[1]);
  for (const mark of [undefined, null, {}, [], 'x', { at: -1 }, { cycle: '2026-11-27', at: 5, digest: 'no', sum: 9 }]) same(cp.paceSince(file, NOW, mark), file);
  assert.strictEqual(cp.paceSince(file + '.none', NOW, null).ledger, 'missing');
});
