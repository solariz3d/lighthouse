'use strict';
/* sheet.js: the one picture. The road from above at its true size with the two paths of a race over the ways each driver goes alone; the places where they met, laid out straight and enlarged
 * across; and how far each was from its own way, all round. draw(o, png) */
const fs = require('fs');
const { execFileSync } = require('child_process');
const path = require('path');
const { BIN } = require('./read.js');
const { LONG, WIDE, at } = require('./compare.js');
const INK = '#191919', SOFT = '#666666', LINE = '#e7e7e7', AXIS = '#c2c2c2', ROAD = '#ececea', RIM = '#b9b9b5', PAPER = '#ffffff';
const HUE = [{ c: '#257de0', name: 'blue' }, { c: '#f47230', name: 'orange' }, { c: '#00b894', name: 'aqua' }, { c: '#f2a600', name: 'yellow' }];   // the palette's fixed order
const W = 2880, H = 1980, M = 60;

function draw(o, png) {
  const { L, cars, lap, meets, own, title, sub, end, swing } = o, ops = [`SIZE\t${W}\t${H}\t${PAPER}`], f1 = (v) => v.toFixed(1), pts = (a) => a.map((p) => `${f1(p[0])},${f1(p[1])}`).join(' ');
  const poly = (c, w, dash, a) => { if (a.length > 1) ops.push(`L\t${c}\t${w}\t${dash ? 1 : 0}\t${pts(a)}`); }, fill = (c, a) => ops.push(`P\t${c}\t${pts(a)}`), dot = (c, x, y, r) => ops.push(`C\t${c}\t${f1(x)}\t${f1(y)}\t${r}`);
  const text = (s, x, y, size = 28, c = INK, al = 'l', bold = 0) => ops.push(`T\t${c}\t${size}\t${bold}\t${al}\t${f1(x)}\t${f1(y)}\t${String(s).replace(/[\t\n]/g, ' ')}`);
  const badge = (k, x, y, r = 24) => { dot(PAPER, x, y, r + 4); dot(INK, x, y, r); text(k + 1, x, y - r * 0.82, r * 1.3, PAPER, 'c', 1); };
  text(title, M, 38, 56, INK, 'l', 1); text(sub, M, 110, 30, SOFT);
  // the key, once for all three parts
  let kx = M; const ky = 176; cars.forEach((c, i) => { poly(HUE[cars[i].slot].c, 7, 0, [[kx, ky], [kx + 64, ky]]); text(`${c.hue} car, in the race`, kx + 78, ky - 20, 28); kx += 400; poly(HUE[cars[i].slot].c, 4, 1, [[kx, ky], [kx + 64, ky]]); text(`${c.hue}, driving alone`, kx + 78, ky - 20, 28); kx += 370; });
  const { rows, n } = L, offs = cars.map((c) => c.laps.get(lap));

  // 1. from above, true to scale: what lies lower is drawn first
  const box = { x: M, y: 230, w: 1390, h: 1130 }, xs = rows.map((r) => r.p[0]), zs = rows.map((r) => r.p[2]), lo = [Math.min(...xs) - 20, Math.min(...zs) - 20], hi = [Math.max(...xs) + 20, Math.max(...zs) + 20], k = Math.min(box.w / (hi[0] - lo[0]), box.h / (hi[1] - lo[1]));
  const put = (p) => [box.x + (box.w - k * (hi[0] - lo[0])) / 2 + (p[0] - lo[0]) * k, box.y + box.h - (box.h - k * (hi[1] - lo[1])) / 2 - (p[2] - lo[1]) * k], side = (r, d) => put([0, 1, 2].map((q) => r.p[q] + r.L[q] * d));
  const edge = (r) => r.edge || [6, 6], PIECE = 20, pieces = []; for (let a = 0; a < n; a += PIECE) pieces.push(a); pieces.sort((a, b) => rows[a].p[1] - rows[b].p[1]);
  const span = (a, get) => { const out = []; for (let i = a; i <= a + PIECE; i += BIN) { const r = rows[i % n], d = get(Math.floor((i % n) / BIN)); if (d === undefined) { if (out.length > 1) break; out.length = 0; continue; } out.push(side(r, d)); } return out; };
  for (const a of pieces) { const l = [], r = []; for (let i = a - 1; i <= a + PIECE + 1; i += 2) { const q = rows[(i + n) % n]; if (q.air) continue; const e = edge(q); l.push(side(q, e[0])); r.push(side(q, -e[1])); }
    if (l.length > 1) { fill(ROAD, [...l, ...r.slice().reverse()]); poly(RIM, 1.5, 0, l); poly(RIM, 1.5, 0, r); }
    cars.forEach((c, i) => { poly(HUE[cars[i].slot].c + '@0.75', 2, 1, span(a, (b) => own[i].get(b))); }); cars.forEach((c, i) => poly(HUE[cars[i].slot].c, i ? 3 : 8, 0, span(a, (b) => offs[i] && offs[i].bins.get(b)))); }
  rows.forEach((r, i) => { if (r.air && !rows[(i - 1 + n) % n].air) { let j = i; while (rows[j % n].air) j++; poly(SOFT, 2.5, 1, [put(rows[(i - 1 + n) % n].p), put(rows[j % n].p)]); const m = put(rows[Math.round((i + j) / 2) % n].p); text('jump', m[0], m[1] + 12, 24, SOFT, 'c'); } });
  { const a = put(rows[0].p), b = put(rows[30 % n].p), s = [side(rows[0], edge(rows[0])[0]), side(rows[0], -edge(rows[0])[1])]; poly(INK, 4, 0, s); const v = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...v) || 1, u = [v[0] / l, v[1] / l], q = [a[0] + u[0] * 60 - u[1] * 34, a[1] + u[1] * 60 + u[0] * 34]; fill(INK, [[q[0] + u[0] * 22, q[1] + u[1] * 22], [q[0] - u[1] * 9, q[1] + u[0] * 9], [q[0] + u[1] * 9, q[1] - u[0] * 9]]); text('start', a[0] - u[1] * 34, a[1] + u[0] * 34 - 14, 24, SOFT, 'c'); }
  const taken = []; meets.forEach((m, i) => { const r = rows[Math.floor(m.a.row) % n], p = put(r.p); let best = null; for (let q = 0; q < 24; q++) for (const d of [58, 84]) { const x = p[0] + d * Math.cos(q * Math.PI / 12), y = p[1] + d * Math.sin(q * Math.PI / 12); let clear = Math.min(60, ...taken.map((t) => Math.hypot(t[0] - x, t[1] - y) - 58)); for (let z = 0; z < n; z += 12) { const w = put(rows[z].p); clear = Math.min(clear, Math.hypot(w[0] - x, w[1] - y) - 36); } if (!best || clear - d / 30 > best.v) best = { v: clear - d / 30, x, y }; } taken.push([best.x, best.y]); poly(INK, 2, 0, [p, [best.x, best.y]]); badge(i, best.x, best.y); });
  { const m = 200 * k, x = box.x + 10, y = box.y + box.h - 6; poly(SOFT, 2.5, 0, [[x, y], [x + m, y]]); text('200 m', x + m + 14, y - 18, 24, SOFT); }

  // 2. the places where they met: the road laid out straight, both drive to the right, across drawn larger than along
  const gx = 1500, gw = (W - M - gx - 40) / 2, top = 230, gh = 376, before = 150, after = 150;
  if (!meets.length && cars.length > 1) text(`In lap ${lap} the two were never within 40 m of each other.`, gx, top + 20, 32, SOFT);
  meets.forEach((m, i) => { const x0 = gx + (i % 2) * (gw + 40), y0 = top + Math.floor(i / 2) * gh, ph = 236, py = y0 + 82, sx = gw / (before + after), R0 = Math.round(m.a.row) - before, all = [...Array(before + after + 1).keys()];
    const row = (r) => rows[((Math.round(r) % n) + n) % n], mid = (r) => { const e = row(r).edge; return e ? (e[0] - e[1]) / 2 : 0; }, half = Math.max(8, ...all.map((d) => { const e = row(R0 + d).edge; return e ? (e[0] + e[1]) / 2 : 0; })) + 1, sy = ph / (2 * half), X = (d) => x0 + d * sx, Y = (d, off) => py + ph / 2 - (off - mid(R0 + d)) * sy;
    badge(i, x0 + 24, y0 + 28, 22); text(m.head, x0 + 60, y0 + 4, 30, INK, 'l', 1); text(m.tell, x0 + 60, y0 + 42, 25, SOFT);
    ops.push(`CLIP\t${f1(x0)}\t${py}\t${f1(gw)}\t${ph}`); fill('#f9f9f9', [[x0, py], [x0 + gw, py], [x0 + gw, py + ph], [x0, py + ph]]);
    let run = []; const flush = () => { if (run.length > 1) { const l = run.map((d) => [X(d), Y(d, row(R0 + d).edge[0])]), r = run.map((d) => [X(d), Y(d, -row(R0 + d).edge[1])]); fill(ROAD, [...l, ...r.slice().reverse()]); poly(RIM, 2, 0, l); poly(RIM, 2, 0, r); } run = []; }; for (const d of all) { const q = row(R0 + d); if (q.edge && !q.air) run.push(d); else flush(); } flush();
    const strand = (get, c, w, dash) => { let s = []; for (let d = 0; d <= before + after; d += 1) { const r = ((R0 + d) % n + n) % n; if (r % BIN) continue; const v = get(r / BIN, R0 + d); if (v === undefined) { poly(c, w, dash, s); s = []; } else s.push([X(d), Y(d, v)]); } poly(c, w, dash, s); };
    cars.forEach((c, j) => strand((b) => own[j].get(b), HUE[cars[j].slot].c, 3, 1));
    const now = [m.a, m.b], trk = now.map((q, j) => cars[j].track.filter((t) => Math.abs(t.t - m.t) < 6 && t.on).map((t) => ({ d: t.u - (now[0].u - now[0].row) - (now[j].base !== now[0].base ? (now[0].base - now[j].base) * n : 0) - R0, off: t.off, t: t.t })));
    trk.forEach((t, j) => { poly(HUE[cars[j].slot].c, j ? 4 : 9, 0, t.map((q) => [X(q.d), Y(q.d, q.off)])); });
    const body = (q, c, a) => { const x = X(q.d), y = Y(q.d, q.off), l = LONG / 2 * sx, w = WIDE / 2 * sy, b = [[x - l, y - w], [x + l * 0.5, y - w], [x + l * 1.15, y], [x + l * 0.5, y + w], [x - l, y + w]]; fill(PAPER + (a < 1 ? '@0.6' : ''), b); fill(c + (a < 1 ? `@${a}` : ''), b); if (a === 1) ops.push(`O\t${PAPER}\t2\t${pts(b)}`); };
    for (const s of [-1, 1, 0]) trk.forEach((t, j) => { if (!t.length) return; const q = t.reduce((a, b) => (Math.abs(b.t - m.t - s) < Math.abs(a.t - m.t - s) ? b : a)); if (Math.abs(q.t - m.t - s) < 0.2) body(q, HUE[cars[j].slot].c, s ? 0.35 : 1); });
    ops.push('CLIP'); if (i === 0) { const b = [x0 + 14, py + ph - 14]; fill(PAPER + '@0.85', [[x0 + 4, b[1] - 5 * sy - 10], [b[0] + 50 * sx + 78, b[1] - 5 * sy - 10], [b[0] + 50 * sx + 78, py + ph - 4], [x0 + 4, py + ph - 4]]); poly(SOFT, 2.5, 0, [[b[0], b[1]], [b[0], b[1] - 5 * sy]]); poly(SOFT, 2.5, 0, [[b[0], b[1]], [b[0] + 50 * sx, b[1]]]); text('5 m', b[0] + 8, b[1] - 5 * sy - 4, 22, SOFT); text('50 m', b[0] + 50 * sx + 8, b[1] - 24, 22, SOFT); } });
  if (meets.length) text('The road laid out straight, both drive to the right. Full cars: the nearest moment; pale: a second before and after.', gx, top + Math.ceil(meets.length / 2) * gh - 42, 25, SOFT);

  // 3. the strip: metres from its own way, all round
  const s = { x: M + 70, y: 1476, w: W - 2 * M - 70, h: 330 }, X = (r) => s.x + r / n * s.w, dev = cars.map((c, i) => { const out = []; if (offs[i]) for (let b = 0; b * BIN < n; b++) { const a = offs[i].bins.get(b), q = own[i].get(b); out.push(a === undefined || q === undefined ? null : a - q); } return out; }), big = Math.max(4, Math.min(16, Math.ceil(at(dev.flat().filter((v) => v !== null).map(Math.abs), 0.985) / 2) * 2 || 4)), Y = (v) => s.y + s.h / 2 - Math.max(-big, Math.min(big, v)) / big * s.h / 2;
  text(`How far each was from the way it drives alone, lap ${lap}, in metres`, M, s.y - 92, 34, INK, 'l', 1); text(swing, M, s.y - 48, 26, SOFT);
  rows.forEach((r, i) => { if (r.air && !rows[(i - 1 + n) % n].air) { let j = i; while (rows[j % n].air) j++; fill('#f3f3f1', [[X(i), s.y], [X(j), s.y], [X(j), s.y + s.h], [X(i), s.y + s.h]]); text('jump', (X(i) + X(j)) / 2, s.y + 6, 22, SOFT, 'c'); } });
  for (const v of [-big, -big / 2, 0, big / 2, big]) { poly(v ? LINE : AXIS, v ? 1 : 2, 0, [[s.x, Y(v)], [s.x + s.w, Y(v)]]); text(v === 0 ? '0' : Math.abs(v), s.x - 14, Y(v) - 16, 24, SOFT, 'r'); } text('left', M - 34, s.y - 4, 22, SOFT); text('right', M - 34, s.y + s.h - 24, 22, SOFT);
  for (let m = 0; m * 1000 <= n; m++) { poly(AXIS, 2, 0, [[X(m * 1000), s.y + s.h], [X(m * 1000), s.y + s.h + 8]]); text(m ? `${m} km` : 'start', X(m * 1000), s.y + s.h + 12, 24, SOFT, m ? 'c' : 'l'); }
  meets.forEach((m, i) => { const x = X(m.a.row % n); poly(SOFT, 1.5, 1, [[x, s.y], [x, s.y + s.h]]); });
  dev.forEach((d, i) => { let l = []; d.forEach((v, b) => { if (v === null) { poly(HUE[cars[i].slot].c, i ? 3 : 7, 0, l); l = []; } else l.push([X(b * BIN), Y(v)]); }); poly(HUE[cars[i].slot].c, i ? 3 : 7, 0, l); });
  meets.forEach((m, i) => badge(i, X(m.a.row % n), s.y + s.h - 26, 18));
  if (end) { text(end[0], M, H - 96, 34, INK, 'l', 1); text(end[1], M, H - 50, 27, SOFT); }
  const f = png.replace(/\.png$/, '.ops.txt'); fs.writeFileSync(f, ops.join('\n') + '\n'); execFileSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', path.join(__dirname, 'draw.ps1'), f, png], { windowsHide: true }); fs.unlinkSync(f); return { W, H };
}
module.exports = { draw, HUE };
