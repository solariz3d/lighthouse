'use strict';
/* profstates.cjs: from a CPU profile of the page, its turns (runs of samples that are not idle: one for each frame drawn), how long they are, and
 * what the slow ones hold that the fast ones do not. One-off, seat O, L405.
 *   node profstates.cjs <file.cpuprofile> [cut ms] [from s] [to s]     no cut: the lengths only, to choose one from */
const fs = require('fs');
const profile = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), cut = Number(process.argv[3]) || 0, from = Number(process.argv[4]) || 0, to = Number(process.argv[5]) || 1e9;
const byId = new Map(profile.nodes.map((n) => [n.id, n])), parent = new Map(); for (const n of profile.nodes) for (const c of n.children || []) parent.set(c, n.id);
const nameOf = (n) => { const f = n.callFrame; return `${f.functionName || '(anonymous)'} ${f.url ? f.url.split('/').slice(-2).join('/') + ':' + (f.lineNumber + 1) : ''}`.trim(); };
const groupOf = (n) => { const u = n.callFrame.url || ''; return u.includes('/vendor/three/') ? 'three' : u.includes('/app/home/world/') ? 'hub: ' + u.split('/app/home/world/')[1] : u ? u.split('/').slice(-1)[0] : n.callFrame.functionName; };
const asked = new Map(), askedBy = (id) => { if (asked.has(id)) return asked.get(id); let r = '(no hub function above)'; for (let x = id; x !== undefined; x = parent.get(x)) { const n = byId.get(x); if ((n.callFrame.url || '').includes('/app/home/world/')) { r = nameOf(n); break; } } asked.set(id, r); return r; };
const sorted = (a) => [...a].sort((x, y) => x - y), q = (a, p) => { const s = sorted(a); return s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))] : NaN; };
const turns = []; let cur = null, t = profile.startTime;
profile.samples.forEach((id, i) => { const dt = profile.timeDeltas[i]; t += dt; const n = byId.get(id), s = (t - profile.startTime) / 1e6;
  if (n.callFrame.functionName === '(idle)') { cur = null; return; }
  if (!cur) { cur = { at: s, us: 0, self: new Map(), group: new Map(), by: new Map() }; turns.push(cur); }
  cur.us += dt; const add = (m, k) => m.set(k, (m.get(k) || 0) + dt); add(cur.self, nameOf(n)); add(cur.group, groupOf(n)); add(cur.by, askedBy(id)); });
const big = turns.filter((r) => r.us > 1000 && r.at >= from && r.at <= to), len = big.map((r) => r.us / 1000);
console.log(`${process.argv[2]}: ${((t - profile.startTime) / 1e6).toFixed(1)} s, ${profile.samples.length} samples, ${big.length} turns over 1 ms between ${from} and ${Math.min(to, (t - profile.startTime) / 1e6).toFixed(1)} s`);
console.log(`turn length ms: p05 ${q(len, 0.05).toFixed(1)} p10 ${q(len, 0.1).toFixed(1)} p25 ${q(len, 0.25).toFixed(1)} p50 ${q(len, 0.5).toFixed(1)} p75 ${q(len, 0.75).toFixed(1)} p90 ${q(len, 0.9).toFixed(1)} p95 ${q(len, 0.95).toFixed(1)}`);
const bins = new Map(); for (const l of len) { const b = Math.min(20, Math.floor(l * 2) / 2); bins.set(b, (bins.get(b) || 0) + 1); }
console.log('how many turns of each length (half-ms steps):'); for (const b of sorted([...bins.keys()])) console.log(`  ${b.toFixed(1).padStart(5)} ${String(bins.get(b)).padStart(5)} ${'#'.repeat(Math.round(60 * bins.get(b) / big.length))}`);
if (!cut) process.exit(0);
const slow = big.filter((r) => r.us / 1000 > cut), fast = big.filter((r) => r.us / 1000 <= cut);
console.log(`\ncut at ${cut} ms: ${fast.length} fast turns (median ${q(fast.map((r) => r.us / 1000), 0.5).toFixed(2)}), ${slow.length} slow (median ${q(slow.map((r) => r.us / 1000), 0.5).toFixed(2)})`);
// the states in order: runs of slow and fast turns, with the seconds each began
const runs = []; for (const r of big) { const b = r.us / 1000 > cut, l = runs[runs.length - 1]; if (l && l.b === b) l.n++; else runs.push({ b, n: 1, at: r.at }); }
const longRuns = runs.filter((r) => r.n >= 5); console.log(`in order (runs of 5 turns or more; ${runs.length} runs in all): ${longRuns.slice(0, 80).map((r) => `${r.at.toFixed(1)}s ${r.b ? 'S' : 'F'}${r.n}`).join('  ')}`);
const sum = (list, key) => { const s = new Map(); for (const r of list) for (const [k, v] of r[key]) s.set(k, (s.get(k) || 0) + v); return s; };
const table = (key, title, top) => { const S = sum(slow, key), F = sum(fast, key), keys = new Set([...S.keys(), ...F.keys()]);
  const rows = [...keys].map((k) => { const a = (S.get(k) || 0) / Math.max(1, slow.length) / 1000, b = (F.get(k) || 0) / Math.max(1, fast.length) / 1000; return [k, a, b, a - b]; }).sort((x, y) => Math.abs(y[3]) - Math.abs(x[3]));
  console.log(`\n${title}: ms a turn, in a slow one | in a fast one | the difference | slow over fast`); for (const [k, a, b, d] of rows.slice(0, top)) console.log(`  ${a.toFixed(2).padStart(6)} | ${b.toFixed(2).padStart(6)} | ${(d >= 0 ? '+' : '') + d.toFixed(2)} | ${b > 0.005 ? (a / b).toFixed(1) + 'x' : '-'}  ${k}`); };
table('group', 'by file', 14); table('by', 'by the hub function that asked for it', 14); table('self', 'by the function itself', 24);
