#!/usr/bin/env node
/* usage-median.js — L368 piece 7 (pane E, L, 2026-12-14): the instruments for the one-lap falsifier
 * (`exo_memory/loop/plan_one_lap_cores_sessions_2026-12-14.md`, "Falsifier"; the spec is its piece 7).
 *
 *   node consonance/tools/usage-median.js --since 2026-12-14T06:00:00Z [--until <ISO>] [--json]
 *
 * THE COST HALF. Context per request, per seat and across all seats, from <data>/usage-ledger.jsonl (the status-line
 * writer, consonance/hooks/usage-ledger.js). One `kind: "turn"` row is one request. Its context is
 * in + cache_create + cache_read; NEVER `ctx_size`, which is the window size (1,000,000 on every row), not the context used.
 * A row with none of those three fields is skipped and counted as skipped, never read as zero (a zero would pull the median
 * down and make a night look cheaper than it was). Exact repeats (same seat and the same five numbers) are counted and
 * printed but not dropped: on 2026-12-14 they were 37 of 5,966 rows, and nothing on the row says whether a repeat is a
 * second request or a second paint of one.
 *
 * THE SELF HALF'S "KEPT BEFORE" BASELINE. Refusals per seat, per gate ledger, in the same window: <data>/<gate>-gate.jsonl
 * for dispatch, push, send, sources, tier, wake and delete. A refusal is `deny`, `deny-error` or `denied`; `warn` and
 * `asked` are counted as warnings beside it. dispatch-gate.jsonl names the RECIPIENT (`target`), not the sender, so its
 * rows are keyed by verb: `chair_inject` is the chair's own verb (MAIN); a `call_chair` row's sender is not recorded.
 *
 * Seats: the ledger's `seat` is a session id's first 8 characters. The three fixed ids are MAIN, LIBRARIAN and
 * THIRD-PLACE (main.rs MAIN_SID, LIBRARIAN_SID, THIRD_PLACE_SID); a pane is named by its letter from <data>/letters.json;
 * anything else is shown as its id. Read only: this tool writes nothing.
 */
'use strict';
const fs = require('fs');
const path = require('path');

const GATES = ['dispatch', 'push', 'send', 'sources', 'tier', 'wake', 'delete'];
const FIXED = { '0c0c0c0a': 'MAIN', '0c0c0c0b': 'LIBRARIAN', '3d000000': 'THIRD-PLACE' };
const REFUSED = new Set(['deny', 'deny-error', 'denied']);
const WARNED = new Set(['warn', 'asked']);

const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
/** Context of one request, or null when the row carries no usage at all. */
function contextOf(r) {
  const parts = [num(r.in), num(r.cache_create), num(r.cache_read)];
  if (parts.every((p) => p === null)) return null;
  return parts.reduce((a, p) => a + (p || 0), 0);
}
function median(xs) {
  if (!xs.length) return null;
  const s = [...xs].sort((a, b) => a - b), m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}
const timeOf = (r) => Date.parse(r.t || r.ts || '');
function inWindow(r, w) {
  const t = timeOf(r);
  return Number.isFinite(t) && t >= Date.parse(w.since) && (w.until == null || t < Date.parse(w.until));
}
function stats(values, skipped, repeats) {
  return { n: values.length, skipped, repeats, median: median(values), mean: values.length ? values.reduce((a, b) => a + b, 0) / values.length : null };
}
/** The cost half: { all, seats: { <seat>: stats } } for the ledger rows in the window. */
function summarize(rows, w, seatOf = (id) => id) {
  const per = new Map(), all = [];
  let skippedAll = 0, repeatsAll = 0;
  const seen = new Set();
  for (const r of rows) {
    if (!r || r.kind !== 'turn' || !inWindow(r, w)) continue;
    const seat = seatOf(String(r.seat || '?'));
    const s = per.get(seat) || per.set(seat, { values: [], skipped: 0, repeats: 0 }).get(seat);
    const c = contextOf(r);
    if (c === null) { s.skipped++; skippedAll++; continue; }
    const key = [r.seat, r.in, r.cache_create, r.cache_read, r.out, r.total_out].join('|');
    if (seen.has(key)) { s.repeats++; repeatsAll++; }
    seen.add(key);
    s.values.push(c); all.push(c);
  }
  const seats = {};
  for (const [k, s] of [...per.entries()].sort((a, b) => a[0].localeCompare(b[0]))) seats[k] = stats(s.values, s.skipped, s.repeats);
  return { all: stats(all, skippedAll, repeatsAll), seats };
}
/** The self half's baseline for one gate ledger: { <seat>: { rows, refused, warned } } in the window. */
function gateCounts(rows, w, seatOf = (id) => id) {
  const by = {};
  for (const r of rows) {
    if (!r || !inWindow(r, w)) continue;
    let seat;
    if (r.verb) { const v = String(r.verb).replace(/^mcp__consonance__/, ''); seat = v === 'chair_inject' ? 'MAIN' : `${v} (sender not recorded)`; }
    else seat = seatOf(String(r.seat || r.session || '?'));
    const d = String(r.decision || r.outcome || '');
    const b = by[seat] || (by[seat] = { rows: 0, refused: 0, warned: 0 });
    b.rows++;
    if (REFUSED.has(d)) b.refused++;
    else if (WARNED.has(d)) b.warned++;
  }
  return by;
}
function seatNamer(dataDir) {
  let letters = {};
  try { letters = JSON.parse(fs.readFileSync(path.join(dataDir, 'letters.json'), 'utf8')); } catch (_) { /* no letters: ids are shown */ }
  const byPrefix = {};
  for (const [id, letter] of Object.entries(letters)) byPrefix[id.slice(0, 8)] = letter;
  return (id) => FIXED[id.slice(0, 8)] || (byPrefix[id.slice(0, 8)] ? `pane ${byPrefix[id.slice(0, 8)]}` : id.slice(0, 8));
}
function readJsonl(file) {
  // A ledger that cannot be read is an error, never an empty count: a silent zero would read as "no refusals".
  return fs.readFileSync(file, 'utf8').split('\n').filter(Boolean).map((l) => { try { return JSON.parse(l); } catch (_) { return null; } }).filter(Boolean);
}
function parseArgs(argv) {
  const a = { json: false };
  for (let i = 0; i < argv.length; i++) {
    const f = argv[i], need = () => { if (i + 1 >= argv.length) throw new Error(`${f} needs a value`); return argv[++i]; };
    if (f === '--since') a.since = need();
    else if (f === '--until') a.until = need();
    else if (f === '--data') a.data = need();
    else if (f === '--json') a.json = true;
    else throw new Error(`unknown flag ${f}`);
  }
  if (!a.since || !Number.isFinite(Date.parse(a.since))) throw new Error('--since <ISO time> is required');
  if (a.until != null && !Number.isFinite(Date.parse(a.until))) throw new Error('--until must be an ISO time');
  return a;
}
function main() {
  let a;
  try { a = parseArgs(process.argv.slice(2)); } catch (e) { console.error(`usage-median.js: ${e.message}`); process.exit(2); }
  const dataDir = a.data || require('../hooks/usage-ledger.js').dataDir();
  const w = { since: a.since, until: a.until || new Date().toISOString() };
  const seatOf = seatNamer(dataDir);
  const cost = summarize(readJsonl(path.join(dataDir, 'usage-ledger.jsonl')), w, seatOf);
  const gates = {};
  for (const g of GATES) gates[g] = gateCounts(readJsonl(path.join(dataDir, `${g}-gate.jsonl`)), w, seatOf);
  const out = { window: w, cost, gates };
  if (a.json) { console.log(JSON.stringify(out, null, 1)); return; }
  const c = (n) => (n == null ? '-' : String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','));
  console.log(`window ${w.since} → ${w.until}`);
  console.log('| seat | requests | context per request, median | mean | skipped (no usage) | exact repeats |\n|---|---|---|---|---|---|');
  for (const [k, s] of Object.entries(cost.seats)) console.log(`| ${k} | ${s.n} | ${c(s.median)} | ${c(s.mean)} | ${s.skipped} | ${s.repeats} |`);
  console.log(`| **all seats** | ${cost.all.n} | ${c(cost.all.median)} | ${c(cost.all.mean)} | ${cost.all.skipped} | ${cost.all.repeats} |`);
  console.log('\n| gate | seat | rows | refused | warned |\n|---|---|---|---|---|');
  for (const g of GATES) for (const [k, b] of Object.entries(gates[g]).sort((x, y) => x[0].localeCompare(y[0]))) console.log(`| ${g} | ${k} | ${b.rows} | ${b.refused} | ${b.warned} |`);
}
if (require.main === module) main();
module.exports = { contextOf, median, summarize, gateCounts, seatNamer, parseArgs, GATES };
