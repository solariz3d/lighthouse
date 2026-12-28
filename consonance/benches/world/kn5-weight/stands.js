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
  const said = JSON.parse(fs.readFileSync(path.join(folder, 'shapes.json'), 'utf8')), b = fs.readFileSync(path.join(folder, said.rows)), W = said.columns.length, rows = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), at = (c) => said.columns.indexOf(c), meshes = new Map(readKn5(path.join(folder, said.file), { raw: true }).meshes.map((m) => [m.name, m]));
  const [x, t, s] = [at('x'), at('turn x'), at('size x')]; if (x < 0 || t < 0 || s < 0) throw new Error('shapes.json names no place, turn and size');
  for (const shape of said.shapes) { if (shape.versions[0].from > 0) continue; for (const { name } of shape.meshes) { const m = meshes.get(name); if (!m) throw new Error(`${name} is in the list and not in ${said.file}`); if (m.from > 0) continue; const n = m.P.length / 3;
    for (let r = shape.first; r < shape.first + shape.copies; r++) { const row = rows.subarray(W * r, W * r + W), turn = row.subarray(t, t + 4), P = new Float32Array(3 * n), N = new Float32Array(3 * n); for (let i = 0; i < n; i++) { const p = turned(turn, [0, 1, 2].map((k) => m.P[3 * i + k] * row[s + k])), q = turned(turn, [0, 1, 2].map((k) => m.N[3 * i + k] / row[s + k])), l = Math.hypot(...q) || 1; for (let k = 0; k < 3; k++) { P[3 * i + k] = p[k] + row[x + k]; N[3 * i + k] = q[k] / l; } } each(P, N, m.I, shape, r); } } }
  return said;
}

// ---- triangle by triangle: the one list's against the other's, each once ----
const CELL = 0.25, OFF = 0.005, BENT = 0.98;   // m; m, a corner; the cosine two normals may differ by
function openList() {
  let n = 0, P = new Float32Array(9 << 16), N = new Float32Array(9 << 16); const more = (a) => { const b = new Float32Array(a.length * 2); b.set(a); return b; };
  return { add(p, q, I) { for (let t = 0; t < I.length; t += 3) { const [a, b, c] = [I[t], I[t + 1], I[t + 2]]; if (9 * n + 9 > P.length) { P = more(P); N = more(N); } [a, b, c].forEach((v, k) => { for (let j = 0; j < 3; j++) { P[9 * n + 3 * k + j] = p[3 * v + j]; N[9 * n + 3 * k + j] = q[3 * v + j]; } }); const e = [0, 1, 2].map((k) => P[9 * n + 3 + k] - P[9 * n + k]), f = [0, 1, 2].map((k) => P[9 * n + 6 + k] - P[9 * n + k]); if (Math.hypot(e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]) > 1e-8) n++; } }, get n() { return n; }, get P() { return P; }, get N() { return N; } };
}
function matched(was, now, tell = () => {}) {
  const size = 1 << Math.ceil(Math.log2(Math.max(16, was.n * 1.5))), head = new Int32Array(size).fill(-1), next = new Int32Array(was.n), taken = new Uint8Array(was.n), slot = (x, y, z) => ((Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791)) & (size - 1)), mid = (P, i, k) => (P[9 * i + k] + P[9 * i + 3 + k] + P[9 * i + 6 + k]) / 3;
  for (let i = 0; i < was.n; i++) { const h = slot(...[0, 1, 2].map((k) => Math.floor(mid(was.P, i, k) / CELL))); next[i] = head[h]; head[h] = i; }
  const out = { both: 0, more: 0, twice: 0, bent: 0, off: 0, lost: 0 };
  for (let i = 0; i < now.n; i++) { const m = [0, 1, 2].map((k) => mid(now.P, i, k)), sides = m.map((v) => [...new Set([Math.floor((v - OFF) / CELL), Math.floor((v + OFF) / CELL)])]); let best = -1, least = Infinity, dot = -2, had = false; const looks = (j, r) => { let d = 1; for (let k = 0; k < 3; k++) { const a = 9 * i + 3 * k, b = 9 * j + 3 * ((k + r) % 3); d = Math.min(d, now.N[a] * was.N[b] + now.N[a + 1] * was.N[b + 1] + now.N[a + 2] * was.N[b + 2]); } return d; }; const done = new Set();
    for (const x of sides[0]) for (const y of sides[1]) for (const z of sides[2]) { const h = slot(x, y, z); if (done.has(h)) continue; done.add(h); for (let j = head[h]; j >= 0; j = next[j]) for (let r = 0; r < 3; r++) { let far = 0; for (let k = 0; k < 3 && far <= OFF; k++) { const a = 9 * i + 3 * k, b = 9 * j + 3 * ((k + r) % 3); far = Math.max(far, Math.hypot(now.P[a] - was.P[b], now.P[a + 1] - was.P[b + 1], now.P[a + 2] - was.P[b + 2])); } if (far > OFF) continue; had = true; if (taken[j]) continue; const d = looks(j, r); if (d > dot + 1e-3 || (d > dot - 1e-3 && far < least)) { least = far; best = j; dot = d; } } }   // (two faces can lie in one place and look two ways)
    if (best < 0) { if (had) out.twice++; else { out.more++; tell('more', i, m); } continue; } taken[best] = 1; out.both++; out.off = Math.max(out.off, least); if (dot < BENT) { out.bent++; tell('bent', i, [0, 1, 2].map((k) => mid(now.P, i, k))); } }
  for (let i = 0; i < was.n; i++) if (!taken[i]) { out.lost++; tell('lost', i, [0, 1, 2].map((k) => mid(was.P, i, k))); } return out;
}
// of what matched nothing on either side: faces of one plane that were only divided into other triangles. By plane and square of BLOCK metres: as much area gone as came, to a hundredth or 20 cm2 -> what is left over, m2
const BLOCK = 40;
function onlyRecut(gone, came) {
  const by = new Map(), put = (l, sign) => { for (const t of l) { const e = [0, 1, 2].map((k) => t[3 + k] - t[k]), f = [0, 1, 2].map((k) => t[6 + k] - t[k]), x = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]], a = Math.hypot(...x), n = x.map((v) => v / a), at = [0, 1, 2].map((k) => (t[k] + t[k + 3] + t[k + 6]) / 3), k = [...n.map((v) => Math.round(v * 8)), ...at.map((v) => Math.round(v / BLOCK))].join(); if (!by.has(k)) by.set(k, [0, 0]); by.get(k)[sign] += a / 2; } }; put(gone, 0); put(came, 1);
  let gonest = 0, camest = 0; for (const [a, b] of by.values()) { if (Math.abs(a - b) <= Math.max(0.002, 0.01 * Math.max(a, b))) continue; if (a > b) gonest += a - b; else camest += b - a; } return { gone: gonest, came: camest, blocks: by.size };
}
// folder: the track with a list; was: the same written out. What the folder's files hold from the first metre on, and its copies laid out, against the same files of `was`. What goes to one file for the whole world there
// (`shared`) is only asked for what is here: the rest of it belongs to places this folder has not got
function putBack(was, folder, { shared = 'made.kn5', tell = () => {} } = {}) {
  const old = openList(), all = openList(), now = openList(), from0 = (file, into) => { if (fs.existsSync(file)) for (const m of readKn5(file, { raw: true }).meshes) if (m.drawn && m.from === 0) into.add(m.P, m.N, m.I); };
  const wasOf = (f) => { const p = path.join(was, f); return fs.existsSync(`${p}.still`) ? `${p}.still` : p; };   // (.still: the file as it was written, before what moves was taken out of it)
  const files = fs.readdirSync(folder).filter((f) => /\.kn5$/i.test(f) && f !== shared && fs.existsSync(path.join(was, f))); if (!files.length) throw new Error(`no file of ${folder} is in ${was}`); for (const f of files) { from0(wasOf(f), old); from0(path.join(folder, f), now); } from0(path.join(folder, shared), now); let copies = 0, last = ''; laidOut(folder, (P, N, I, s, r) => { now.add(P, N, I); if (`${s.name}${r}` !== last) { copies++; last = `${s.name}${r}`; } });
  // what is not in its own files may be in the shared one
  const extra = [], gone = [], came = [], at9 = (l, i) => Array.from(l.P.subarray(9 * i, 9 * i + 9)); const first = matched(old, now, (kind, i) => { if (kind === 'more') extra.push(i); else { if (kind === 'lost') gone.push(at9(old, i)); tell(kind, i, old); } }), rest = openList(); for (const i of extra) rest.add(now.P.subarray(9 * i, 9 * i + 9), now.N.subarray(9 * i, 9 * i + 9), [0, 1, 2]); if (extra.length) from0(wasOf(shared), all); const second = extra.length ? matched(all, rest, (kind, i) => { if (kind === 'more') { came.push(at9(rest, i)); tell(kind, i, rest); } }) : { both: 0, more: 0, twice: 0, bent: 0, off: 0 };
  const area = onlyRecut(gone, came);
  return { files, copies, m2: area, was: old.n, now: now.n, both: first.both + second.both, lost: first.lost, more: second.more, twice: first.twice + second.twice, bent: first.bent + second.bent, off: Math.max(first.off, second.off) };
}
module.exports = { onlyRecut, repeats, putBack, laidOut, matched, openList };
