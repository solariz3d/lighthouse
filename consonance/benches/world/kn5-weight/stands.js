'use strict';
/* stands.js: WHAT STANDS MANY TIMES in a written track. repeats: how much of a file is one shape over and over. putBack: copies kept as a list (shapes.json, its rows and its kn5) laid out again and held, triangle by
 * triangle, against a track where they are written out. */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const { readKn5 } = require('./read.js');

// a piece that hangs together is known by its triangles' side lengths, in the order they are written. any: at any size, in steps of a 60th of its longest side: the MOST that could be shared, how that looks is not judged
function repeats(file, any) {
  const seen = new Set(), sum = { points: 0, triangles: 0, oncePoints: 0, onceTriangles: 0, pieces: 0 };
  for (const m of readKn5(file, { raw: true }).meshes) { if (!m.drawn) continue; const { P, I } = m, n = P.length / 3, up = Int32Array.from({ length: n }, (_, i) => i), top = (a) => { while (up[a] !== a) { up[a] = up[up[a]]; a = up[a]; } return a; }, at = new Map();
    // (points at one place are one, so a seam in the picture does not cut a thing in two)
    for (let i = 0; i < n; i++) { const k = `${Math.round(P[3 * i] * 2000)},${Math.round(P[3 * i + 1] * 2000)},${Math.round(P[3 * i + 2] * 2000)}`, h = at.get(k); if (h === undefined) at.set(k, i); else up[top(i)] = top(h); } for (let i = 0; i < I.length; i += 3) { const a = top(I[i]); up[top(I[i + 1])] = a; up[top(I[i + 2])] = a; }
    const parts = new Map(), points = new Map(); for (let i = 0; i < I.length; i += 3) { const r = top(I[i]); if (!parts.has(r)) parts.set(r, []); parts.get(r).push(i); } for (let i = 0; i < n; i++) { const r = top(i); points.set(r, (points.get(r) || 0) + 1); }
    for (const [r, l] of parts) { const a = new Int32Array(3 * l.length); let j = 0; for (const i of l) for (let e = 0; e < 3; e++) { const p = 3 * I[i + e], q = 3 * I[i + (e + 1) % 3]; a[j++] = Math.round(Math.hypot(P[p] - P[q], P[p + 1] - P[q + 1], P[p + 2] - P[q + 2]) * 500); } if (any) { let most = 1; for (const v of a) if (v > most) most = v; for (let k = 0; k < a.length; k++) a[k] = Math.round(a[k] / most * 60); }
      const h = `${l.length}:${crypto.createHash('md5').update(Buffer.from(a.buffer)).digest('base64')}`, c = points.get(r); sum.points += c; sum.triangles += l.length; sum.pieces++; if (!seen.has(h)) { seen.add(h); sum.oncePoints += c; sum.onceTriangles += l.length; } } }
  return { ...sum, different: seen.size, now: 44 * sum.points + 6 * sum.triangles, once: 44 * sum.oncePoints + 6 * sum.onceTriangles };
}

const turned = ([x, y, z, w], [a, b, c]) => [(1 - 2 * (y * y + z * z)) * a + 2 * (x * y - z * w) * b + 2 * (x * z + y * w) * c, 2 * (x * y + z * w) * a + (1 - 2 * (x * x + z * z)) * b + 2 * (y * z - x * w) * c, 2 * (x * z - y * w) * a + 2 * (y * z + x * w) * b + (1 - 2 * (x * x + y * y)) * c];
// the copies of a list, laid out: calls each(positions, normals, indices, shape, row number) for every mesh of every copy that is there from the first metre on
function laidOut(folder, each) {
  // (the three files of the shapes lie in the folder as they were written, or where the game takes them from)
  const lies = (f) => { const at = [folder, path.join(folder, 'extension/shapes'), path.join(folder, 'extension')].map((d) => path.join(d, f)).find((p) => fs.existsSync(p)); if (!at) throw new Error(`${folder} has no ${f}`); return at; }, said = JSON.parse(fs.readFileSync(lies('shapes.json'), 'utf8')), b = fs.readFileSync(lies(said.rows)), W = said.columns.length, rows = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), at = (c) => said.columns.indexOf(c), meshes = new Map(readKn5(lies(said.file), { raw: true }).meshes.map((m) => [m.name, m]));
  const [x, t, s, up] = [at('x'), at('turn x'), at('size x'), at('rise')]; if (x < 0 || t < 0 || s < 0) throw new Error('shapes.json names no place, turn and size');
  for (const shape of said.shapes) { if (shape.versions[0].from > 0) continue; for (const { name } of shape.meshes) { const m = meshes.get(name); if (!m) throw new Error(`${name} is in the list and not in ${said.file}`); if (m.from > 0) continue; const n = m.P.length / 3;
    for (let r = shape.first; r < shape.first + shape.copies; r++) { const row = rows.subarray(W * r, W * r + W), turn = row.subarray(t, t + 4), rise = up < 0 ? 0 : row[up], P = new Float32Array(3 * n), N = new Float32Array(3 * n); for (let i = 0; i < n; i++) { const v = [0, 1, 2].map((k) => m.P[3 * i + k] * row[s + k]), w = [0, 1, 2].map((k) => m.N[3 * i + k] / row[s + k]); v[1] += rise * v[0]; w[0] -= rise * w[1]; const p = turned(turn, v), q = turned(turn, w), l = Math.hypot(...q) || 1; for (let k = 0; k < 3; k++) { P[3 * i + k] = p[k] + row[x + k]; N[3 * i + k] = q[k] / l; } } each(P, N, m.I, shape, r); } } }
  return said;
}

// ---- triangle by triangle: the one list's against the other's, each once ----
const CELL = 0.25, OFF = 0.005, BENT = 0.98;   // m; m, a corner; the cosine two normals may differ by
function openList() {
  let n = 0, P = new Float32Array(9 << 16), N = new Float32Array(9 << 16); const more = (a) => { const b = new Float32Array(a.length * 2); b.set(a); return b; };
  return { add(p, q, I) { for (let t = 0; t < I.length; t += 3) { const [a, b, c] = [I[t], I[t + 1], I[t + 2]]; if (9 * n + 9 > P.length) { P = more(P); N = more(N); } [a, b, c].forEach((v, k) => { for (let j = 0; j < 3; j++) { P[9 * n + 3 * k + j] = p[3 * v + j]; N[9 * n + 3 * k + j] = q[3 * v + j]; } }); const e = [0, 1, 2].map((k) => P[9 * n + 3 + k] - P[9 * n + k]), f = [0, 1, 2].map((k) => P[9 * n + 6 + k] - P[9 * n + k]); if (Math.hypot(e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]) > 1e-8) n++; } }, get n() { return n; }, get P() { return P; }, get N() { return N; } };
}
// a list to look triangles up in, each of which is claimed once. claim(P, N, i, asked) -> what lies in the place of the i-th of another list: { off, dot } and it is taken, or null; had: something lay there and was taken
function openIndex(list) {
  const n = list.n, size = 1 << Math.ceil(Math.log2(Math.max(16, n * 1.5))), head = new Int32Array(size).fill(-1), next = new Int32Array(n), taken = new Uint8Array(n), slot = (x, y, z) => ((Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791)) & (size - 1)), mid = (P, i, k) => (P[9 * i + k] + P[9 * i + 3 + k] + P[9 * i + 6 + k]) / 3, { P: Q, N: M } = list;
  for (let i = 0; i < n; i++) { const h = slot(Math.floor(mid(Q, i, 0) / CELL), Math.floor(mid(Q, i, 1) / CELL), Math.floor(mid(Q, i, 2) / CELL)); next[i] = head[h]; head[h] = i; }
  function claim(P, N, i, { least = -2, but = -1 } = {}) {
    let best = -1, off = Infinity, dot = -2, had = false; const done = [], span = (k) => { const v = mid(P, i, k), a = Math.floor((v - OFF) / CELL), b = Math.floor((v + OFF) / CELL); return a === b ? [a] : [a, b]; }, Y = span(1), Z = span(2);
    for (const x of span(0)) for (const y of Y) for (const z of Z) { const h = slot(x, y, z); if (done.includes(h)) continue; done.push(h); for (let j = head[h]; j >= 0; j = next[j]) { if (j === but) continue; for (let r = 0; r < 3; r++) { let far = 0; for (let k = 0; k < 3 && far <= OFF; k++) { const a = 9 * i + 3 * k, b = 9 * j + 3 * ((k + r) % 3); far = Math.max(far, Math.hypot(P[a] - Q[b], P[a + 1] - Q[b + 1], P[a + 2] - Q[b + 2])); } if (far > OFF) continue; if (taken[j]) { had = true; continue; }
      let d = 1; for (let k = 0; k < 3; k++) { const a = 9 * i + 3 * k, b = 9 * j + 3 * ((k + r) % 3); d = Math.min(d, (N[a] * M[b] + N[a + 1] * M[b + 1] + N[a + 2] * M[b + 2]) / (Math.hypot(N[a], N[a + 1], N[a + 2]) * Math.hypot(M[b], M[b + 1], M[b + 2]) || 1)); } if (d < least) continue; if (d > dot + 1e-3 || (d > dot - 1e-3 && far < off)) { off = far; best = j; dot = d; } } } }
    if (best < 0) return { off: -1, had }; taken[best] = 1; return { off, dot, had };
  }
  return { claim, taken, n };
}
const middleOf = (P, i) => [0, 1, 2].map((k) => (P[9 * i + k] + P[9 * i + 3 + k] + P[9 * i + 6 + k]) / 3);
// every triangle of one list, or those of `these`, claims its fellow in an index; two faces can lie in one place and look two ways, so who looks the same way chooses first. -> the numbers of those that found none
function claimAll(list, index, sum, these = null, tell = () => {}) {
  const left = [], one = (i, least) => { const r = index.claim(list.P, list.N, i, { least }); if (r.off < 0) return false; sum.both++; sum.off = Math.max(sum.off, r.off); if (r.dot < BENT) { sum.bent++; tell('bent', i, middleOf(list.P, i)); } return true; }, wait = [];
  if (these) { for (const i of these) if (!one(i, BENT)) wait.push(i); } else for (let i = 0; i < list.n; i++) if (!one(i, BENT)) wait.push(i); for (const i of wait) if (!one(i, -2)) left.push(i); return left;
}
function matched(was, now, tell = () => {}) {
  const sum = { both: 0, more: 0, twice: 0, bent: 0, off: 0, lost: 0 }, index = openIndex(was); for (const i of claimAll(now, index, sum, null, tell)) { if (index.claim(now.P, now.N, i).had) sum.twice++; else { sum.more++; tell('more', i, middleOf(now.P, i)); } }
  for (let i = 0; i < was.n; i++) if (!index.taken[i]) { sum.lost++; tell('lost', i, middleOf(was.P, i)); } return sum;
}

// of what matched nothing on either side: is a face gone, or only divided into other triangles? The same grid of points, STEP metres apart, is laid over both. -> m2 only the one side has, and of it what is `wide`: a point all of
// whose four neighbours are missing too, so a hole of a hand's breadth and more. What is narrow is the edge of a cut
const STEP = 0.05, DEEP = 0.01;
function onlyRecut(gone, came) {
  const lay = (l) => { const at = new Map(); for (const t of l) { const e = [0, 1, 2].map((k) => t[3 + k] - t[k]), f = [0, 1, 2].map((k) => t[6 + k] - t[k]), x = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]], long = Math.hypot(...x); if (!(long > 1e-9)) continue; const n = x.map((v) => v / long), up = [0, 1, 2].reduce((p, k) => (Math.abs(n[k]) > Math.abs(n[p]) + 1e-6 ? k : p), 0), [u, v] = [(up + 1) % 3, (up + 2) % 3], P = [0, 3, 6].map((o) => [t[o + u], t[o + v]]), way = `${up}${n[up] > 0 ? '+' : '-'}`, d = n[0] * t[0] + n[1] * t[1] + n[2] * t[2], turn = Math.sign((P[1][0] - P[0][0]) * (P[2][1] - P[0][1]) - (P[1][1] - P[0][1]) * (P[2][0] - P[0][0]));
      const lo = [0, 1].map((k) => Math.ceil(Math.min(...P.map((p) => p[k])) / STEP)), hi = [0, 1].map((k) => Math.floor(Math.max(...P.map((p) => p[k])) / STEP)); for (let i = lo[0]; i <= hi[0]; i++) for (let j = lo[1]; j <= hi[1]; j++) { const X = i * STEP, Y = j * STEP; if (![0, 1, 2].every((k) => { const p = P[k], q = P[(k + 1) % 3]; return turn * ((q[0] - p[0]) * (Y - p[1]) - (q[1] - p[1]) * (X - p[0])) >= 0; })) continue; const k = `${way},${i},${j}`; if (!at.has(k)) at.set(k, []); at.get(k).push([(d - n[u] * X - n[v] * Y) / n[up], STEP * STEP / Math.abs(n[up])]); } } return at; };
  const A = lay(gone), B = lay(came), less = (p, q) => { const miss = new Map(); let all = 0, wide = 0; for (const [k, l] of p) for (const [deep, m2] of l) if (!(q.get(k) || []).some(([e]) => Math.abs(e - deep) < DEEP)) { all += m2; if (!miss.has(k)) miss.set(k, []); miss.get(k).push([deep, m2]); }
    for (const [k, l] of miss) { const [way, i, j] = k.split(','), beside = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => miss.get(`${way},${Number(i) + a},${Number(j) + b}`)); if (beside.every(Boolean)) for (const [deep, m2] of l) if (beside.every((o) => o.some(([e]) => Math.abs(e - deep) < STEP * 2))) wide += m2; } return { all, wide }; }, g = less(A, B), c = less(B, A);
  return { gone: +g.all.toFixed(3), came: +c.all.toFixed(3), wide: { gone: +g.wide.toFixed(3), came: +c.wide.toFixed(3) } };
}
// folder: the track with a list; was: the same written out. What the folder's files hold from the first metre on, and its copies laid out, against the same files of `was`, one file after the other, so that no more than the copies and
// one file are held. only: a pattern for the files that are asked for. What goes to one file for the whole world there (`shared`) is asked last: if the folder has not got every place, what is missing of it says nothing.
// -> the sums, and by file what was wrong there: { gone, came } in m2 with faces that were only divided another way left out, and where
function putBack(was, folder, { shared = 'made.kn5', only = '', tell = () => {}, say = () => {} } = {}) {
  const fit = new RegExp(only || ''), asWritten = (d, f) => [path.join(d, `${f}.still`), path.join(`${path.resolve(d)}.still`, f), path.join(d, f)].find((p) => fs.existsSync(p)) || path.join(d, f);   // (as it was written, before what moves was taken out of it: src/export/fxlay.js keeps that beside the file, or in a folder beside the track)
  const from0 = (file) => { const into = openList(); if (fs.existsSync(file)) for (const m of readKn5(file, { raw: true }).meshes) if (m.drawn && m.from === 0) into.add(m.P, m.N, m.I); return into; }, kn5 = (d) => fs.readdirSync(d).filter((f) => /\.kn5$/i.test(f) && fit.test(f));
  const files = kn5(folder).filter((f) => f !== shared && fs.existsSync(path.join(was, f))); if (!files.length) throw new Error(`no file of ${folder} is in ${was}`); const whole = kn5(was).every((f) => f === 'ground.kn5' || fs.existsSync(path.join(folder, f)));
  const copies = openList(), whose = [], of = []; let count = 0, last = ''; laidOut(folder, (P, N, I, s, r) => { const a = copies.n; copies.add(P, N, I); if (!whose.length || whose[whose.length - 1].name !== s.name) whose.push({ name: s.name, from: a, what: Object.keys(s.files || {}).join() || s.name }); if (`${s.name}${r}` !== last) { count++; last = `${s.name}${r}`; } });
  const stood = openIndex(copies), sum = { both: 0, bent: 0, off: 0 }, by = {}, doubled = [], out = { files, copies: count, whole, was: 0, now: copies.n, lost: 0, more: 0, twice: 0 }, at9 = (l, i) => Array.from(l.P.subarray(9 * i, 9 * i + 9)), note = (f, kind, l, i) => { const e = by[f] || (by[f] = { lost: [], more: [] }); e[kind].push(at9(l, i)); out[kind]++; tell(kind, i, l); };
  for (const f of [...files, ...(fs.existsSync(path.join(was, shared)) ? [shared] : [])]) { const old = from0(asWritten(was, f)), now = from0(asWritten(folder, f)), index = openIndex(old); out.was += old.n; out.now += now.n; for (const i of claimAll(now, index, sum)) { if (index.claim(now.P, now.N, i).had) { out.twice++; doubled.push(at9(now, i)); } else note(f, 'more', now, i); }
    const left = []; for (let i = 0; i < old.n; i++) if (!index.taken[i]) left.push(i); const none = claimAll(old, stood, sum, left); if (f !== shared || whole) for (const i of none) note(f, 'lost', old, i); say(`${f}: ${old.n} near; ${now.n} in the new file, ${left.length - none.length} found among the copies, ${f !== shared || whole ? none.length : 0} without a fellow`); }
  for (const w of whose) { const to = (whose[whose.indexOf(w) + 1] || { from: copies.n }).from; for (let i = w.from; i < to; i++) if (!stood.taken[i]) { if (stood.claim(copies.P, copies.N, i, { but: i }).had) { out.twice++; stood.taken[i] = 1; doubled.push(at9(copies, i)); } else note(w.what, 'more', copies, i); } }
  // (by file, against what all files together have there: a face may have gone from one file into a copy)
  const all = Object.values(by), lost = all.flatMap((q) => q.lost), more = all.flatMap((q) => q.more), wrong = {}; for (const [f, e] of Object.entries(by)) { const g = onlyRecut(e.lost, more), h = onlyRecut(lost, e.more); if (g.gone > 0 || h.came > 0) wrong[f] = { gone: g.gone, came: h.came, wide: { gone: g.wide.gone, came: h.wide.came }, at: [...e.lost, ...e.more].slice(0, 3).map((t) => [0, 1, 2].map((k) => Math.round(t[k]))) }; }
  return { ...out, ...sum, m2: { ...onlyRecut(lost, more), twice: onlyRecut(doubled, []).gone }, wrong };
}
module.exports = { onlyRecut, repeats, putBack, laidOut, matched, openList };
