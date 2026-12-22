#!/usr/bin/env node
'use strict';
/* credit-pace.js — the monthly API credit's pace line, and the short figure the status line shows (consonance/hooks/usage-ledger.js).
 *
 *   node consonance/tools/credit-pace.js [--ledger <file>] [--now <ISO time>] [--json]
 *
 * Reads the API-call ledger (one JSON row per call; this tool uses only `ts` and `usd`) and prints the dollars used this credit
 * cycle and the per-day pace that spends the rest by the cycle's end. A missing ledger says "no ledger yet", never $0 as if
 * measured. Rows outside this cycle (last cycle's, or dated after its end), rows with no readable `ts` or no numeric `usd`, and
 * lines that are not JSON are left out of the sum and counted in the output, never dropped silently.
 *
 * THE LEDGER is `--ledger <file>`, else <data dir>/experiments/haiku-reader/usage.jsonl, the Haiku reader's ledger
 * (haiku-reader.js, its USAGE note). Data dir: CONSONANCE_DATA, else ~/.consonance.json `data_dir`, the reader's own rule (its
 * dataDir is not exported, so the rule is repeated here). With neither, it says there is no data dir and exits 2.
 *
 * THE CYCLE'S DAY IS AN ASSUMPTION: one credit date has been seen (see CYCLE_DAY), not two a month apart, and the printed line says so.
 * The cycle is taken in UTC (the ledger's `ts` is UTC ISO). Which time zone the billing page counts its day in was not found;
 * a row in the hours either side of midnight on the reset day may land in the neighbouring cycle.
 *
 * Exit 0 a line printed (including "no ledger yet"), 2 no ledger path could be found, 1 the ledger could not be read.
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

// The credit's amount and its next date, from the account's billing page as read on 2026-12-21: $200 a month, next credit on December 27.
const CREDIT_USD = 200;
const CYCLE_DAY = 27;   // assumed to be the day of every month the credit renews. When a second credit date is seen, correct this or drop CYCLE_NOTE.
const CYCLE_NOTE = `(assumed: only one credit date has been seen, so the ${CYCLE_DAY}th may not be a monthly day)`;
const DAY_MS = 86400000;
const MARK_BYTES = 1024;   // how much of the ledger before a mark is compared before the mark is trusted; a row is about 400 bytes

function dataDir(env) {
  if (env.CONSONANCE_DATA && env.CONSONANCE_DATA.trim()) return env.CONSONANCE_DATA.trim();
  try {
    const d = (JSON.parse(fs.readFileSync(path.join(os.homedir(), '.consonance.json'), 'utf8').replace(/^\uFEFF/, '')) || {}).data_dir;
    return typeof d === 'string' && d.trim() ? d.trim() : null;
  } catch (_) { return null; }
}

const ledgerIn = (dir) => path.join(dir, 'experiments', 'haiku-reader', 'usage.jsonl');

function defaultLedger(env) {
  const d = dataDir(env);
  return d ? ledgerIn(d) : null;
}

/** The cycle holding `now`: [start, end), each the CYCLE_DAY at 00:00 UTC. */
function cycleBounds(now) {
  const y = now.getUTCFullYear(), m = now.getUTCMonth();
  let start = new Date(Date.UTC(y, m, CYCLE_DAY));
  if (now < start) start = new Date(Date.UTC(y, m - 1, CYCLE_DAY));
  const end = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, CYCLE_DAY));
  return { start, end };
}

/** Sum a ledger's text for the cycle holding `now`, on top of `from`, the count of the text before it. Pure: no file, no clock. */
function tally(text, now, from = { sum: 0, rows: 0, outside: 0, unreadable: 0 }) {
  const { start, end } = cycleBounds(now);
  const r = { start, end, sum: from.sum, rows: from.rows, outside: from.outside, unreadable: from.unreadable };
  for (const raw of text.split(/\r?\n/)) {
    if (!raw.trim()) continue;
    let row;
    try { row = JSON.parse(raw); } catch (_) { r.unreadable++; continue; }
    const t = row && typeof row.ts === 'string' ? Date.parse(row.ts) : NaN;
    if (!Number.isFinite(t) || typeof row.usd !== 'number' || !Number.isFinite(row.usd)) { r.unreadable++; continue; }
    if (t < start.getTime() || t >= end.getTime()) { r.outside++; continue; }
    r.sum += row.usd; r.rows++;
  }
  r.used = Math.round(r.sum * 1e6) / 1e6;
  r.left = Math.round((CREDIT_USD - r.used) * 1e6) / 1e6;
  r.daysLeft = (end.getTime() - now.getTime()) / DAY_MS;
  r.perDay = r.daysLeft > 0 ? Math.max(0, r.left) / r.daysLeft : null;
  return r;
}

/** Read the ledger at `file` and tally it. { ledger: 'missing' } when the file is not there. */
function pace(file, now) {
  let text;
  try { text = fs.readFileSync(file, 'utf8'); }
  catch (e) { if (e.code === 'ENOENT') return { ledger: 'missing', file, ...cycleBounds(now) }; throw e; }
  return { ledger: 'read', file, ...tally(text, now) };
}

/** As `pace`, for a caller that asks again and again: reads only what was appended since `mark`, which an earlier call returned. The mark
 * is used only for the same cycle and when the last MARK_BYTES before it are unchanged, which an append keeps and an inserted or removed row
 * does not; otherwise the whole ledger is read. A row edited in place further back is not seen until the cycle turns: `pace` always reads the
 * whole file. A last line with no newline is taken as still being written, and waits for the next call. */
function paceSince(file, now, mark) {
  const cycle = cycleBounds(now), key = day(cycle.start);
  let fd;
  try { fd = fs.openSync(file, 'r'); }
  catch (e) { if (e.code === 'ENOENT') return { ledger: 'missing', file, ...cycle }; throw e; }
  try {
    const read = (at, len) => { const b = Buffer.alloc(len); return b.subarray(0, fs.readSync(fd, b, 0, len, at)); };
    const digest = (at) => crypto.createHash('sha1').update(read(Math.max(0, at - MARK_BYTES), Math.min(at, MARK_BYTES))).digest('hex');
    const size = fs.fstatSync(fd).size;
    const good = !!mark && mark.cycle === key && Number.isInteger(mark.at) && mark.at >= 0 && mark.at <= size && Number.isFinite(mark.sum) && mark.digest === digest(mark.at);
    const at = good ? mark.at : 0;
    const added = read(at, size - at);
    const whole = added.subarray(0, added.lastIndexOf(10) + 1);
    const r = tally(whole.toString('utf8'), now, good ? mark : undefined);
    const to = at + whole.length;
    return { ledger: 'read', file, ...r, mark: { cycle: key, at: to, digest: digest(to), sum: r.sum, rows: r.rows, outside: r.outside, unreadable: r.unreadable } };
  } finally { fs.closeSync(fd); }
}

const day = (d) => d.toISOString().slice(0, 10);
const usd = (n) => '$' + n.toFixed(2);
/** Dollars used: one call is about $0.0035, so under $1 two places would read as nothing spent. */
const usdUsed = (n) => '$' + n.toFixed(n === 0 || n >= 1 ? 2 : n < 0.001 ? 6 : 4);

/** The status line's few words, or '' when there is no ledger. */
const brief = (r) => (r.ledger === 'missing' ? '' : `credit ${usdUsed(r.used)} of $${CREDIT_USD}` + (r.unreadable ? ` (${r.unreadable} row${r.unreadable === 1 ? '' : 's'} unreadable)` : ''));

function format(r) {
  const cyc = `cycle ${day(r.start)} to ${day(r.end)} ${CYCLE_NOTE}`;
  if (r.ledger === 'missing') return `API credit: no ledger yet (${r.file}); ${cyc}`;
  const skipped = [r.outside ? `${r.outside} outside this cycle` : '', r.unreadable ? `${r.unreadable} unreadable` : ''].filter(Boolean);
  const rows = `${r.rows} call${r.rows === 1 ? '' : 's'}` + (skipped.length ? `; left out: ${skipped.join(', ')}` : '');
  const paceText = r.perDay === null ? 'cycle ends now' : `${usd(r.perDay)}/day to spend the rest in ${r.daysLeft.toFixed(1)} days`;
  return `API credit: ${usdUsed(r.used)} of ${usd(CREDIT_USD)} used this cycle (${rows}); ${paceText}; ${cyc}`;
}

function main(argv, env) {
  const a = { json: false };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--ledger') a.ledger = argv[++i];
    else if (argv[i] === '--now') a.now = argv[++i];
    else if (argv[i] === '--json') a.json = true;
    else { process.stdout.write(`unknown argument: ${argv[i]}\n`); return 2; }
  }
  const now = a.now ? new Date(a.now) : new Date();
  if (Number.isNaN(now.getTime())) { process.stdout.write(`--now is not a time: ${a.now}\n`); return 2; }
  const file = a.ledger || defaultLedger(env);
  if (!file) { process.stdout.write('API credit: no ledger path (no --ledger, no CONSONANCE_DATA, no data_dir in ~/.consonance.json)\n'); return 2; }
  let r;
  try { r = pace(file, now); }
  catch (e) { process.stdout.write(`API credit: the ledger could not be read (${e.code || e.message})\n`); return 1; }
  process.stdout.write((a.json ? JSON.stringify(r) : format(r)) + '\n');
  return 0;
}

if (require.main === module) process.exitCode = main(process.argv.slice(2), process.env);

module.exports = { CREDIT_USD, CYCLE_DAY, cycleBounds, ledgerIn, tally, pace, paceSince, format, brief, main };
