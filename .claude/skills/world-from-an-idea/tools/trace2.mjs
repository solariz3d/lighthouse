// his drawing to metres, first kind: finds every yellow and red patch by itself, prints its two ends in metres, and writes the largest red patch as a closed ring.
// From the librarian's map tools of 2026-12-24 (rough, made for one world). It reads only: nothing in the builder is changed; it writes only the output file named on its command line.
import fs from 'node:fs'; import { readPng } from './png.mjs';
const [drawnF, baseF, sheetF, outF] = process.argv.slice(2); if (!outF) { console.error("usage: node trace2.mjs <drawn.png> <base.png> <sheet.json> <out ring.json>"); process.exit(1); } const SH = JSON.parse(fs.readFileSync(sheetF));
const HALF = SH.half, his = readPng(drawnF), mine = readPng(baseF), M = 2 * HALF / mine.w; console.log(his.w, his.h, mine.w);
const g = (p, x, y) => { const i = 3 * (Math.round(y) * p.w + Math.round(x)); return p.d[i] + p.d[i + 1] + p.d[i + 2]; };
const pts = []; for (let k = 0; k < 5000; k++) { const x = 180 + (k * 7919) % (mine.w - 420), y = 230 + (k * 104729) % (mine.h - 420); pts.push([x, y, g(mine, x, y)]); }
const err = (s, bx, by) => { let e = 0, n = 0; for (const [x, y, v] of pts) { const X = s * x + bx, Y = s * y + by; if (X < 1 || Y < 1 || X > his.w - 3 || Y > his.h - 3) continue; e += Math.min(150, Math.abs(g(his, X, Y) - v)); n++; } return n > 2200 ? e / n : 1e9; };
// the old town's grid and the hub give the start: hub (0,0) near his (797,448); the ring's south near z -1500 at y 657
const s0 = SH.span_px / SH.span_m * M; let best = [1e9];
for (let s = s0 * 0.88; s <= s0 * 1.12; s += s0 * 0.005) for (let hx = SH.hub_x[0]; hx <= SH.hub_x[1]; hx += 3) for (let hy = SH.hub_y[0]; hy <= SH.hub_y[1]; hy += 3) { const bx = hx - s * mine.w / 2, by = hy - s * mine.h / 2, e = err(s, bx, by); if (e < best[0]) best = [e, s, bx, by]; }
for (const st of [[0.002, 1], [0.0006, 0.4], [0.0002, 0.15]]) { const b = best; for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) for (let k = -4; k <= 4; k++) { const c = [0, b[1] + i * st[0], b[2] + (j * st[1]) - i * st[0] * mine.w / 2, b[3] + (k * st[1]) - i * st[0] * mine.h / 2]; c[0] = err(c[1], c[2], c[3]); if (c[0] < best[0]) best = c; } }
const [, s, bx, by] = best; console.log('fit', best.map((v) => v.toFixed(3)).join(' '), 'metres a pixel', (M / s).toFixed(3));
const W = (x, y) => [Math.round(HALF - ((x - bx) / s + 0.5) * M), Math.round(HALF - ((y - by) / s + 0.5) * M)];
const is = { yellow: (r, a, b) => r > 235 && a > 210 && b < 60, red: (r, a, b) => r > 225 && a < 45 && b < 45 };
const out = {};
for (const [n, t] of Object.entries(is)) { const q = []; for (let y = 0; y < his.h; y++) for (let x = 0; x < his.w; x++) { const i = 3 * (y * his.w + x); if (t(his.d[i], his.d[i + 1], his.d[i + 2])) q.push([x, y]); }
  const at = new Map(q.map((v, i) => [v[1] * his.w + v[0], i])), seen = new Uint8Array(q.length), gs = [];
  for (let i = 0; i < q.length; i++) { if (seen[i]) continue; const st = [i], c = []; seen[i] = 1; while (st.length) { const k = st.pop(); c.push(q[k]); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const m = at.get((q[k][1] + b) * his.w + q[k][0] + a); if (m !== undefined && !seen[m]) { seen[m] = 1; st.push(m); } } } if (c.length > 60) gs.push(c); }
  out[n] = gs; for (const c of gs) { const xs = c.map((v) => v[0]), ys = c.map((v) => v[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys); const L = c.filter((v) => v[0] <= x0 + 4), R = c.filter((v) => v[0] >= x1 - 4), av = (p) => W(p.reduce((a, v) => a + v[0], 0) / p.length, p.reduce((a, v) => a + v[1], 0) / p.length); console.log(n, c.length, 'px, screen', x0, x1, y0, y1, 'left end', av(L), 'right end', av(R)); } }
// the red ring as a closed line: from its middle, the middle of the stroke at every 10 degrees
const c = out.red.sort((a, b) => b.length - a.length)[0], mx = SH.ring_centre[0], my = SH.ring_centre[1], ring = []; for (let a = 0; a < 360; a += 10) { const d = c.map(([x, y]) => [Math.hypot(x - mx, y - my), Math.atan2(y - my, x - mx) * 180 / Math.PI]).filter(([, t]) => Math.abs(((t - a + 540) % 360) - 180) < 1.5).map((v) => v[0]); if (!d.length) { continue; } const r = (Math.min(...d) + Math.max(...d)) / 2; ring.push(W(mx + r * Math.cos(a * Math.PI / 180), my + r * Math.sin(a * Math.PI / 180))); }
let A = 0; for (let i = 0; i < ring.length; i++) { const p = ring[i], q = ring[(i + 1) % ring.length]; A += p[0] * q[1] - q[0] * p[1]; } console.log('red', JSON.stringify(ring), 'area km2', (Math.abs(A) / 2e6).toFixed(2)); fs.writeFileSync(outF, JSON.stringify(ring));
