// L367 item 5 (E): the librarian's (session 0c0c0c0b) requests per hour and context per request since 06:29Z, from <data>/usage-ledger.jsonl
// A 'turn' row is one request (the status line's row); context per request = total_in (in + cache_create + cache_read); ctx_size is the WINDOW.
'use strict';
const fs = require('fs'), SEAT = process.argv[2] || '0c0c0c0b', SINCE = process.argv[3] || '2026-12-14T06:29';
const rows = fs.readFileSync('C:/Consonance/data/usage-ledger.jsonl', 'utf8').trim().split('\n').slice(-40000)
  .map((l) => { try { return JSON.parse(l); } catch (_) { return null; } }).filter((r) => r && r.kind === 'turn' && r.seat === SEAT && r.t >= SINCE);
const h = {}, med = (a) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : 0; };
for (const r of rows) { const k = r.t.slice(0, 13); (h[k] = h[k] || []).push(r); }
const c = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
console.log('| hour (UTC) | requests | context per request, median | max | output per request, median | ctx_size (window) |\n|---|---|---|---|---|---|');
for (const [k, rs] of Object.entries(h)) console.log(`| ${k.slice(11)}:00 | ${rs.length} | ${c(med(rs.map((r) => r.total_in)))} | ${c(Math.max(...rs.map((r) => r.total_in)))} | ${c(med(rs.map((r) => r.out)))} | ${[...new Set(rs.map((r) => r.ctx_size))].join(',')} |`);
const span = (Date.parse(rows[rows.length - 1].t) - Date.parse(rows[0].t)) / 3600000, tin = rows.map((r) => r.total_in);
console.log(`ALL ${rows.length} requests over ${span.toFixed(2)} h = ${(rows.length / span).toFixed(1)}/h; context per request median ${c(med(tin))}, mean ${c(tin.reduce((a, b) => a + b, 0) / tin.length)}; sum of context ${c(tin.reduce((a, b) => a + b, 0))}; first ${rows[0].t} last ${rows[rows.length - 1].t}`);
