'use strict';
/* passpage.js: the page of a race's passes, one strip each: the road from above, drawn wider than it is so that two lanes can be told apart; both speeds along the same road, over what each does
 * there when alone; and where the time came from. draw(o, png);  windowOf(pass, bins round) -> { from, to, top, slow } */
const paint = require('./draw.js').draw;
const { BIN } = require('./read.js');
const { HUE } = require('./sheet.js');
const INK = '#191919', SOFT = '#666666', LINE = '#e7e7e7', AXIS = '#c2c2c2', ROAD = '#ececea', RIM = '#b9b9b5', PAPER = '#ffffff';
const W = 2880, M = 60, ROW = 470, TOP = 230, ACROSS = 3, MOST = 12;   // ACROSS: times the road's true width
const KIND = { 'by line': 'BY A BETTER LINE', 'a step aside': 'BY A STEP ASIDE', given: 'GIVEN BY THE OTHER', 'cannot tell': 'CANNOT TELL' };

/** what is shown of a pass: from before the bend that comes before being level, or before the other line is taken, to the end of the next fast piece */
function windowOf(p, N) {
  const back = (k) => p.k - (((p.k % N) - k + 2 * N) % N), slow = p.bends.map((b) => ({ slow: back(b.slow), top: back(b.slow) - ((b.slow - b.top + N) % N) })).sort((a, b) => b.slow - a.slow)[0] || null, on = p.bends.map((b) => p.k + (((b.top - (p.k % N)) + N) % N)).sort((a, b) => a - b)[0];
  const near = slow && p.k - slow.slow < 900 / BIN ? slow : null, first = Math.min(p.out === null ? p.k : p.out, near ? near.top : p.k), from = Math.max(p.k - 1100 / BIN, first - 100 / BIN), to = Math.min(p.k + 500 / BIN, Math.max(p.k + 120 / BIN, on === undefined ? 0 : on));
  return { from: Math.round(from), to: Math.round(to), top: near ? near.top : null, slow: near ? near.slow : null };
}

function draw(o, png) {
  const { L, people, title, sub, end } = o, list = o.passes.slice(0, MOST), H = TOP + Math.max(1, list.length) * ROW + 130, N = Math.round(L.n / BIN), ops = [`SIZE\t${W}\t${H}\t${PAPER}`], f1 = (v) => v.toFixed(1), pts = (a) => a.map((p) => `${f1(p[0])},${f1(p[1])}`).join(' ');
  const poly = (c, w, dash, a) => { if (a.length > 1) ops.push(`L\t${c}\t${w}\t${dash ? 1 : 0}\t${pts(a)}`); }, fill = (c, a) => ops.push(`P\t${c}\t${pts(a)}`), dot = (c, x, y, r) => ops.push(`C\t${c}\t${f1(x)}\t${f1(y)}\t${r}`);
  const text = (s, x, y, size = 28, c = INK, al = 'l', bold = 0) => ops.push(`T\t${c}\t${size}\t${bold}\t${al}\t${f1(x)}\t${f1(y)}\t${String(s).replace(/[\t\n]/g, ' ')}`);
  const hue = (i, p) => (people.length <= HUE.length ? HUE[people[i].slot] : HUE[i === p.who ? 0 : 1]), name = (i, p) => (people.length <= HUE.length ? hue(i, p).name : `car ${people[i].name}`), cap = (s) => s[0].toUpperCase() + s.slice(1);
  text(title, M, 34, 50, INK, 'l', 1); text(`${sub}. Left: the road from above, drawn ${ACROSS} times as wide as it is. Middle: the two speeds on the same piece of road; dashed: what each does there when nobody is in its way.`, M, 100, 27, SOFT);
  if (people.length <= HUE.length) people.forEach((c, i) => { poly(HUE[c.slot].c, 8, 0, [[M + i * 260, 172], [M + i * 260 + 60, 172]]); text(HUE[c.slot].name, M + i * 260 + 74, 153, 28); }); if (!list.length) text('Nobody came by anybody.', M, TOP + 30, 34, SOFT);
  const mark = (c, x, y, full) => { dot(PAPER, x, y, 15); dot(c, x, y, 12); if (!full) dot(PAPER, x, y, 6); };
  list.forEach((p, q) => {
    const y0 = TOP + q * ROW, P = people[p.who], O = people[p.by], z = p.shown || windowOf(p, N), ks = []; for (let k = z.from; k <= z.to; k++) ks.push(k); poly(LINE, 2, 0, [[M, y0 - 14], [W - M, y0 - 14]]);
    const A = (k) => P.road.get(k), B = (k) => O.road.get(k - p.turn), rowOf = (k) => L.rows[(((k * BIN) % L.n) + L.n) % L.n];

    // 1. from above, turned so that the piece lies along the strip
    const bx = { x: M, y: y0 + 8, w: 960, h: ROW - 50 }, nrm = (r) => { const a = [-r.T[2], r.T[0]], l = Math.hypot(...a) || 1, s = a[0] * r.L[0] + a[1] * r.L[2] < 0 ? -1 : 1; return [s * a[0] / l, s * a[1] / l]; }, wide = (r, d) => { const v = nrm(r); return [r.p[0] + v[0] * d * ACROSS, r.p[2] + v[1] * d * ACROSS]; }, edge = (r) => r.edge || [6, 6];
    const s0 = rowOf(z.from).p, s1 = rowOf(z.to).p, dir = Math.atan2(s1[2] - s0[2], s1[0] - s0[0]), co = Math.cos(-dir), si = Math.sin(-dir), turn = (v) => [v[0] * co - v[1] * si, v[0] * si + v[1] * co], rim = ks.flatMap((k) => { const r = rowOf(k), e = edge(r); return [turn(wide(r, e[0])), turn(wide(r, -e[1]))]; });
    const lo = [0, 1].map((j) => Math.min(...rim.map((v) => v[j]))), hi = [0, 1].map((j) => Math.max(...rim.map((v) => v[j]))), sc = Math.min(bx.w / (hi[0] - lo[0]), bx.h / (hi[1] - lo[1])), px = (bx.w - sc * (hi[0] - lo[0])) / 2, py = (bx.h - sc * (hi[1] - lo[1])) / 2, put = (v) => { const t = turn(v); return [bx.x + px + (t[0] - lo[0]) * sc, bx.y + py + (t[1] - lo[1]) * sc]; };   // z grows down the page: the other way round the road would be its own mirror image
    const PIECE = 8, parts = []; for (let i = 0; i < ks.length - 1; i += PIECE) parts.push(ks.slice(i, i + PIECE + 1)); parts.sort((a, b) => rowOf(a[0]).p[1] - rowOf(b[0]).p[1]);
    for (const part of parts) { const g = part.filter((k) => !rowOf(k).air), l = g.map((k) => put(wide(rowOf(k), edge(rowOf(k))[0]))), r = g.map((k) => put(wide(rowOf(k), -edge(rowOf(k))[1]))); if (l.length > 1) { fill(ROAD, [...l, ...r.slice().reverse()]); poly(RIM, 2, 0, l); poly(RIM, 2, 0, r); }
      for (const [get, i, w] of [[B, p.by, 7], [A, p.who, 7]]) poly(hue(i, p).c, w, 0, part.map((k) => [k, get(k)]).filter((x) => x[1] && x[1].on && Math.abs(x[1].off) < 30).map(([k, x]) => put(wide(rowOf(k), x.off)))); }
    const spot = (k, get, i, full) => { const x = get(k); if (x) { const v = put(wide(rowOf(k), x.off)); mark(hue(i, p).c, v[0], v[1], full); } }; if (p.out !== null && p.out > z.from && p.k - p.out > 6) spot(p.out, A, p.who, false); spot(p.k, B, p.by, true); spot(p.k, A, p.who, true);
    { const k = z.from + 4, a = put(wide(rowOf(k), edge(rowOf(k))[0] + 5)), b = put(wide(rowOf(k + 8), edge(rowOf(k + 8))[0] + 5)), v = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...v) || 1, u = [v[0] / l, v[1] / l]; fill(SOFT, [[a[0] + u[0] * 40, a[1] + u[1] * 40], [a[0] - u[1] * 13, a[1] + u[0] * 13], [a[0] + u[1] * 13, a[1] - u[0] * 13]]); }

    // 2. both speeds along that road
    const s = { x: 1130, y: y0 + 44, w: 860, h: ROW - 140 }, val = ks.flatMap((k) => [A(k), B(k)].filter(Boolean).map((x) => x.v * 3.6)), top = Math.ceil(Math.max(...val) / 50) * 50, low = Math.floor(Math.min(...val) / 50) * 50, X = (k) => s.x + (k - z.from) / (z.to - z.from) * s.w, Y = (v) => s.y + s.h - (v - low) / (top - low || 1) * s.h, step = top - low > 250 ? 100 : 50;
    for (let v = low; v <= top; v += step) { poly(LINE, 2, 0, [[s.x, Y(v)], [s.x + s.w, Y(v)]]); text(v, s.x - 12, Y(v) - 15, 23, SOFT, 'r'); } text('km/h', s.x - 12, s.y - 42, 22, SOFT, 'r');
    if (z.slow !== null && z.slow >= z.from) { poly(AXIS, 2, 0, [[X(z.slow), s.y + s.h], [X(z.slow), s.y + s.h + 10]]); if (Math.abs(X(z.slow) - X(p.k)) > 130) text('bend', X(z.slow), s.y + s.h + 12, 24, SOFT, 'c'); }
    if (p.out !== null && p.out > z.from && X(p.k) - X(p.out) > 24) { poly(SOFT, 2, 1, [[X(p.out), s.y - 6], [X(p.out), s.y + s.h]]); if (X(p.k) - X(p.out) > 200) text('takes another line', X(p.out), s.y - 40, 24, SOFT, 'c'); } poly(INK, 2, 0, [[X(p.k), s.y - 6], [X(p.k), s.y + s.h]]); text('level', X(p.k), s.y - 40, 24, INK, 'c', 1);
    const lapA = p.lap, wrap = (k) => (Math.floor(k / N) < Math.floor(p.k / N) ? 1 : 0), own = (c, shift, lap) => ks.map((k) => [k, c.usual(k - shift, lap - wrap(k))]).filter((x) => x[1]).map(([k, v]) => [X(k), Math.max(s.y, Math.min(s.y + s.h, Y(v * 3.6)))]);
    poly(`${hue(p.by, p).c}@0.8`, 3, 1, own(O, p.turn, O.track[0].base + Math.floor((p.k - p.turn) / N))); poly(`${hue(p.who, p).c}@0.8`, 3, 1, own(P, 0, lapA)); for (const [get, i] of [[B, p.by], [A, p.who]]) poly(hue(i, p).c, 6, 0, ks.map((k) => [k, get(k)]).filter((x) => x[1]).map(([k, x]) => [X(k), Y(x.v * 3.6)]));
    text(`${Math.round((z.to - z.from) * BIN)} m of road`, s.x + s.w, s.y + s.h + 12, 23, SOFT, 'r');

    // 3. what won it
    const tx = 2070; text(`${q + 1}. ${KIND[p.kind]}`, tx, y0 + 2, 38, INK, 'l', 1); text(`${cap(name(p.who, p))} by ${name(p.by, p)} at ${((p.row) / 1000).toFixed(1)} km, lap ${p.lap}, ${p.across.toFixed(1)} m to the ${p.side}${p.why ? `; ${p.why}` : ''}`, tx, y0 + 54, 27, SOFT);
    const rows = [['speed it has anyway', p.part.usual + p.part.own, p.kind === 'a step aside'], ['the other line', p.part.line, p.kind === 'by line'], [`${name(p.by, p)} lost`, p.part.other, p.kind === 'given']], big = Math.max(...rows.map((r) => Math.abs(r[1])), 0.05), zero = tx + 440, half = 230;
    text(`Where the ${p.won.toFixed(2)} s came from`, tx, y0 + 108, 27, INK, 'l', 1); rows.forEach(([w, v, on], i) => { const y = y0 + 158 + i * 58, x = zero + v / big * half * (v < 0 ? 0.55 : 1); text(cap(w), tx, y, 27, on ? INK : SOFT, 'l', on ? 1 : 0); fill(on ? INK : AXIS, [[zero, y + 2], [x, y + 2], [x, y + 34], [zero, y + 34]]); text(`${v < 0 ? '−' : ''}${Math.abs(v).toFixed(2)} s`, v < 0 ? zero + 12 : x + 12, y, 27, on ? INK : SOFT, 'l', on ? 1 : 0); }); poly(SOFT, 2, 0, [[zero, y0 + 150], [zero, y0 + 326]]);
    text(p.out === null || p.k - p.out <= 6 ? 'In the other\'s lane until they were level.' : `Took another line ${Math.round((p.k - p.out) * BIN)} m before, ${Math.round(p.outBehind)} m behind.`, tx, y0 + 350, 26, SOFT); });
  if (o.passes.length > MOST) text(`${o.passes.length - MOST} more are told in the text beside this picture.`, W - M, H - 50, 26, SOFT, 'r');
  if (end && end[0]) { text(`${end[0]}.`, M, H - 112, 32, INK, 'l', 1); text(end[1], M, H - 66, 27, SOFT); }
  paint(ops, png); return { W, H };
}
module.exports = { draw, windowOf };
