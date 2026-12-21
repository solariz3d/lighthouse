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
  assert.strictEqual(cp.format(r), 'API credit: $2.00 of $200.00 used this cycle (1 call); $36.00/day to spend the rest in 5.5 days; cycle 2026-11-27 to 2026-12-27');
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
  assert.strictEqual(cp.format(r), 'API credit: $0.00 of $200.00 used this cycle (0 calls); $36.36/day to spend the rest in 5.5 days; cycle 2026-11-27 to 2026-12-27');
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
  assert.deepStrictEqual([p.status, p.stdout.trim()], [0, 'API credit: $2.00 of $200.00 used this cycle (1 call); $36.00/day to spend the rest in 5.5 days; cycle 2026-11-27 to 2026-12-27']);
});

test('the CLI with no ledger path anywhere says so and exits 2', () => {
  const home = fs.mkdtempSync(path.join(ROOT, 'home-'));
  const env = { ...process.env, CONSONANCE_DATA: '', HOME: home, USERPROFILE: home };
  const p = spawnSync(process.execPath, [path.join(__dirname, 'credit-pace.js'), '--now', NOW.toISOString()], { encoding: 'utf8', env });
  assert.deepStrictEqual([p.status, /no ledger path/.test(p.stdout)], [2, true]);
});
