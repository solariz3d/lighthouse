#!/usr/bin/env node
'use strict';
/* credit-pace.js — the monthly API credit's pace line (L397, piece 1 of the credit lane).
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
 * THE CYCLE is taken in UTC (the ledger's `ts` is UTC ISO). Which time zone the billing page counts its day in was not found;
 * a row in the hours either side of midnight on the reset day may land in the neighbouring cycle.
 *
 * Exit 0 a line printed (including "no ledger yet"), 2 no ledger path could be found, 1 the ledger could not be read.
 */
const fs = require('fs');
const os = require('os');
const path = require('path');

// The credit's amount and its reset day, from his billing page as the research records it:
// exo_memory/research/api_credit_lane_2026-12-21.md:9, "linked Oct 29, monthly $200, next credit Dec 27"; :30 paces "to the 27th".
const CREDIT_USD = 200;
const CYCLE_DAY = 27;   // day of the month the credit renews (UTC; see THE CYCLE above)
const DAY_MS = 86400000;

function dataDir(env) {
  if (env.CONSONANCE_DATA && env.CONSONANCE_DATA.trim()) return env.CONSONANCE_DATA.trim();
  try {
    const d = (JSON.parse(fs.readFileSync(path.join(os.homedir(), '.consonance.json'), 'utf8').replace(/^\uFEFF/, '')) || {}).data_dir;
    return typeof d === 'string' && d.trim() ? d.trim() : null;
  } catch (_) { return null; }
}

function defaultLedger(env) {
  const d = dataDir(env);
  return d ? path.join(d, 'experiments', 'haiku-reader', 'usage.jsonl') : null;
}

/** The cycle holding `now`: [start, end), each the CYCLE_DAY at 00:00 UTC. */
function cycleBounds(now) {
  const y = now.getUTCFullYear(), m = now.getUTCMonth();
  let start = new Date(Date.UTC(y, m, CYCLE_DAY));
  if (now < start) start = new Date(Date.UTC(y, m - 1, CYCLE_DAY));
  const end = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, CYCLE_DAY));
  return { start, end };
}

/** Sum a ledger's text for the cycle holding `now`. Pure: no file, no clock. */
function tally(text, now) {
  const { start, end } = cycleBounds(now);
  const r = { start, end, used: 0, rows: 0, outside: 0, unreadable: 0 };
  for (const raw of text.split(/\r?\n/)) {
    if (!raw.trim()) continue;
    let row;
    try { row = JSON.parse(raw); } catch (_) { r.unreadable++; continue; }
    const t = row && typeof row.ts === 'string' ? Date.parse(row.ts) : NaN;
    if (!Number.isFinite(t) || typeof row.usd !== 'number' || !Number.isFinite(row.usd)) { r.unreadable++; continue; }
    if (t < start.getTime() || t >= end.getTime()) { r.outside++; continue; }
    r.used += row.usd; r.rows++;
  }
  r.used = Math.round(r.used * 1e6) / 1e6;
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

const day = (d) => d.toISOString().slice(0, 10);
const usd = (n) => '$' + n.toFixed(2);

function format(r) {
  const cyc = `cycle ${day(r.start)} to ${day(r.end)}`;
  if (r.ledger === 'missing') return `API credit: no ledger yet (${r.file}); ${cyc}`;
  const skipped = [r.outside ? `${r.outside} outside this cycle` : '', r.unreadable ? `${r.unreadable} unreadable` : ''].filter(Boolean);
  const rows = `${r.rows} call${r.rows === 1 ? '' : 's'}` + (skipped.length ? `; left out: ${skipped.join(', ')}` : '');
  const paceText = r.perDay === null ? 'cycle ends now' : `${usd(r.perDay)}/day to spend the rest in ${r.daysLeft.toFixed(1)} days`;
  return `API credit: ${usd(r.used)} of ${usd(CREDIT_USD)} used this cycle (${rows}); ${paceText}; ${cyc}`;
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

module.exports = { CREDIT_USD, CYCLE_DAY, cycleBounds, tally, pace, format, main };
