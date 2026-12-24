// his drawing to metres, the later kind: many points read off enlarged crops, each only checked to be on the stroke (none is moved), then turned into metres. No heights.
// From the librarian's map tools of 2026-12-24 (rough, made for one world). It reads only: nothing in the builder is changed; it writes only the output file named on its command line.
import fs from 'node:fs'; import zlib from 'node:zlib'; import { pathToFileURL } from 'node:url'; import { readPng } from './png.mjs';
const [drawnF, baseF, sheetF, pointsF, outF] = process.argv.slice(2); if (!outF) { console.error("usage: node trace4.mjs <drawn.png> <base.png> <sheet.json> <points.json> <out.json>"); process.exit(1); } const SH = JSON.parse(fs.readFileSync(sheetF));
const HALF = SH.half, his = readPng(drawnF), mine = readPng(baseF), M = 2 * HALF / mine.w; console.log(his.w, his.h, mine.w);
const g = (p, x, y) => { const i = 3 * (Math.round(y) * p.w + Math.round(x)); return p.d[i] + p.d[i + 1] + p.d[i + 2]; };
const pts = []; for (let k = 0; k < 5000; k++) { const x = 180 + (k * 7919) % (mine.w - 420), y = 230 + (k * 104729) % (mine.h - 420); pts.push([x, y, g(mine, x, y)]); }
const err = (s, bx, by) => { let e = 0, n = 0; for (const [x, y, v] of pts) { const X = s * x + bx, Y = s * y + by; if (X < 1 || Y < 1 || X > his.w - 3 || Y > his.h - 3) continue; e += Math.min(150, Math.abs(g(his, X, Y) - v)); n++; } return n > 2200 ? e / n : 1e9; };
const s0 = SH.span_px / SH.span_m * M; let best = [1e9];
for (let s = s0 * 0.88; s <= s0 * 1.12; s += s0 * 0.005) for (let hx = SH.hub_x[0]; hx <= SH.hub_x[1]; hx += 3) for (let hy = SH.hub_y[0]; hy <= SH.hub_y[1]; hy += 3) { const bx = hx - s * mine.w / 2, by = hy - s * mine.h / 2, e = err(s, bx, by); if (e < best[0]) best = [e, s, bx, by]; }
for (const st of [[0.002, 1], [0.0006, 0.4], [0.0002, 0.15]]) { const b = best; for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) for (let k = -4; k <= 4; k++) { const c = [0, b[1] + i * st[0], b[2] + (j * st[1]) - i * st[0] * mine.w / 2, b[3] + (k * st[1]) - i * st[0] * mine.h / 2]; c[0] = err(c[1], c[2], c[3]); if (c[0] < best[0]) best = c; } }
const [, s, bx, by] = best; console.log('fit', best.map((v) => v.toFixed(3)).join(' '), 'metres a pixel', (M / s).toFixed(3));
const W = (x, y) => [Math.round(HALF - ((x - bx) / s + 0.5) * M), Math.round(HALF - ((y - by) / s + 0.5) * M)];
const is = { red: (r, a, b) => r > 215 && a < 55 && b < 55, orange: (r, a, b) => r > 235 && a > 140 && a < 190 && b < 60 };
const P = JSON.parse(fs.readFileSync(pointsF));
const out = {}; let bad = 0, all = 0; for (const [n, q] of Object.entries(P)) { out[n] = q.map(([x, y]) => W(x, y)); const col = n === 'wall' ? is.orange : is.red; for (const [x, y] of q) { all++; const k = 3 * (Math.round(y) * his.w + Math.round(x)); if (!col(his.d[k], his.d[k + 1], his.d[k + 2])) { bad++; console.log('off the stroke', n, x, y); } } let len = 0; for (let i = 1; i < out[n].length; i++) len += Math.hypot(out[n][i][0] - out[n][i - 1][0], out[n][i][1] - out[n][i - 1][1]); console.log(n, q.length, 'points, about', Math.round(len), 'm'); }
console.log(bad, 'of', all, 'off'); fs.writeFileSync(outF, JSON.stringify(out));
