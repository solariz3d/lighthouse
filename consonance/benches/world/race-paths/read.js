'use strict';
/* read.js: a race record against a road's line. Every car's place comes from where it was (x, y, z) and not from what its script said, so runs of any driver compare.
 *   line(profile, ups, road) -> { n, rows: [{ p, T, U, L, air, edge: [left, right] or null }] }   road: room.js --sections, for the road's edges; may be ''
 *   record(folder, car, line) -> { car, laps: Map lap -> { bins: Map bin -> off, clean, from, to, time }, track: [{ t, lap, row, u, off, h, kmh, on, x, y, z }], left: [..], walls }
 *   RACE lines of the car's own script, when it writes them: changes(folder, car, its track) -> [{ t, row, why, ... }] */
const fs = require('fs');
const path = require('path');
const T = require('../../lib/tree.js');
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a, b) => add(a, b, -1), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((x) => x / l); };
const BIN = 5;        // m of road in one comparison
const FAR = 16;       // m from the line where the road's edges are not known, or
const SLOW = 40;      // km/h, once a car has been at speed: it has spun or stopped, and that lap is no line
const DEEP = 3;       // m over or under it on the ground: the car is no longer on this road
const must = (f, what) => { if (!f || !fs.existsSync(f)) throw T.refuse(`${what}: there is nothing at ${f || '(not given)'}`); return f; };

function line(profile, ups, road) {
  const num = (l) => l.split(',').map(Number), rows = fs.readFileSync(must(profile, 'the line'), 'utf8').trim().split(/\r?\n/).slice(1).map(num).map((c) => ({ p: [c[1], c[2], c[3]], air: c[7] === 1, edge: null })), n = rows.length;
  if (n < 20 || rows.some((r) => r.p.some((v) => !Number.isFinite(v)))) throw T.refuse(`${profile} does not read as a line (s_m,x,y,z,speed,floor,ceiling,air,holds)`);
  for (const l of fs.readFileSync(must(ups, "the road's up"), 'utf8').trim().split(/\r?\n/).slice(1)) { const c = num(l); if (rows[c[0] - 1]) rows[c[0] - 1].U = [c[1], c[2], c[3]]; }
  const first = rows.findIndex((r) => r.U); if (first < 0) throw T.refuse(`${ups} holds no up vector`); let last = rows[first].U; for (let k = 0; k < n; k++) { const r = rows[(first + k) % n]; if (r.U) last = r.U; else r.U = last; }
  rows.forEach((r, k) => { r.T = unit(sub(rows[(k + 2) % n].p, rows[(k - 2 + n) % n].p)); r.U = unit(add(r.U, r.T, -dot(r.U, r.T))); r.L = cross(r.U, r.T); });
  if (road) { const q = JSON.parse(fs.readFileSync(must(road, "the road's edges"), 'utf8')).filter((x) => x.edge && x.edge[0] && x.edge[1]); for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length], d = (b.row - a.row + n) % n; if (d > 25) { rows[a.row - 1].edge = a.edge; continue; } for (let k = 0; k < d; k++) rows[(a.row - 1 + k) % n].edge = [0, 1].map((s) => Math.min(24, a.edge[s] + (b.edge[s] - a.edge[s]) * k / d)); } }
  return { n, rows };
}

const kept = new Map();
function samples(folder) {
  const dir = fs.existsSync(path.join(folder, 'rec')) ? path.join(folder, 'rec') : folder; if (kept.has(dir)) return kept.get(dir);
  const names = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => /^rec_\d+\.tsv$/.test(f)).sort() : []; if (!names.length) throw T.refuse(`${folder} holds no record (rec/rec_0000.tsv)`);
  const by = new Map(), hits = new Map(); let cols = null;
  for (const f of names) for (const l of fs.readFileSync(path.join(dir, f), 'utf8').split('\n')) { const c = l.replace(/\r$/, '').split('\t');
    if (c[0] === 'H' && c[1] === 'cols_S') cols = Object.fromEntries(c[2].split(',').map((k, i) => [k, i + 1]));
    else if (c[0] === 'S' && cols && c.length === Object.keys(cols).length + 1) { const g = (k) => (cols[k] ? Number(c[cols[k]]) : NaN), s = { t: g('t'), p: [g('x'), g('y'), g('z')], kmh: g('kmh'), gas: g('gas'), mode: g('p209'), ground: g('ground') }, id = g('car'); if (!s.p.every(Number.isFinite)) continue; if (!by.has(id)) by.set(id, []); by.get(id).push(s); }
    else if (c[0] === 'E' && c[3] === 'collision') { const id = Number(c[2]); if (!hits.has(id)) hits.set(id, []); hits.get(id).push(Number(c[1])); } }
  if (!cols) throw T.refuse(`${folder}: the record has no header`); const r = { by, hits }; kept.set(dir, r); return r;
}

function record(folder, car, L) {
  const S = samples(folder), s = S.by.get(car); if (!s) throw T.refuse(`${folder} has no car ${car} (it has ${[...S.by.keys()].join(', ')})`);
  const { rows, n } = L, d2 = (k, p) => { const q = rows[(k + n) % n].p; return (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2 + (q[2] - p[2]) ** 2; };
  const track = [], left = []; let k = null, u = null, lap = 0, was = null, away = false, quick = false;
  for (const x of s) {
    if (x.mode === 6) { was = null; k = null; continue; }   // on the way out of the pits
    const jumped = was && Math.hypot(...sub(x.p, was.p)) > Math.max(25, 3 * (Math.max(x.kmh, was.kmh) / 3.6) * (x.t - was.t)); if (jumped) { left.push({ t: x.t, row: k + 1, lap: track[track.length - 1].lap, why: 'put back' }); k = null; }
    let b = -1, bd = Infinity; if (k !== null) { const reach = 30 + Math.ceil((x.kmh / 3.6) * Math.max(0.05, x.t - was.t) * 1.5); for (let i = -20; i <= reach; i++) { const d = d2(k + i, x.p); if (d < bd) { bd = d; b = (k + i + n) % n; } } }
    if (b < 0 || bd > 900) for (let i = 0; i < n; i++) { const d = d2(i, x.p); if (d < bd) { bd = d; b = i; } }
    const r = rows[b], q = sub(x.p, r.p), row = (b + Math.max(-1, Math.min(1, dot(q, r.T))) + n) % n, off = dot(q, r.L), h = dot(q, r.U);
    if (u === null) { u = row; lap = row > n * 0.6 ? 0 : 1; } else if (jumped) u = (Math.floor(u / n) + (row > n * 0.6 ? 0 : 1)) * n + row;   // put back: that lap is broken, the next line crossed begins another
    else { let step = row - (((u % n) + n) % n); if (step > n / 2) step -= n; if (step < -n / 2) step += n; u += step; }
    const l = Math.floor(u / n) + (track.length ? track[0].base : lap), edge = r.edge, on = !(bd > 900) && (Math.abs(off) < FAR || (edge && !r.air)) && (r.air || !(x.ground > 0.5) || Math.abs(h) < DEEP) && !(edge && !r.air && x.ground > 0.5 && (off > edge[0] + 1 || off < -edge[1] - 1));
    if (!on && !away && track.length && x.kmh > 20 && !jumped) left.push({ t: x.t, row: b + 1, lap: l, why: 'left the road' }); away = !on;
    if (jumped) quick = false; if (x.kmh > 150) quick = true; else if (quick && x.kmh < SLOW) { quick = false; if (on) left.push({ t: x.t, row: b + 1, lap: l, why: 'spun or stopped' }); }
    track.push({ t: x.t, base: track.length ? track[0].base : lap, lap: l, row, u, off, h, kmh: x.kmh, gas: x.gas, on, p: x.p, air: r.air }); was = x; k = b; }
  const laps = new Map(); for (let i = 0; i < track.length; i++) { const a = track[i]; let g = laps.get(a.lap); if (!g) laps.set(a.lap, g = { bins: new Map(), clean: true, from: a.t, to: a.t }); g.to = a.t; if (!a.on) { g.clean = false; continue; }
    const z = track[i + 1]; if (!z || !z.on || z.lap !== a.lap || z.row <= a.row || z.row - a.row > 60) continue;   // every bin between two samples, on the straight between them
    for (let m = Math.ceil(a.row / BIN); m * BIN < z.row; m++) { const t = (m * BIN - a.row) / (z.row - a.row); if (!rows[(m * BIN + n) % n].air) g.bins.set(m, a.off + (z.off - a.off) * t); } }
  for (const v of left) { const g = laps.get(v.lap); if (g) g.clean = false; }
  for (const g of laps.values()) g.whole = g.bins.size > 0.85 * (rows.filter((r) => !r.air).length / BIN);
  let walls = 0, lastHit = -9; const hits = S.hits.get(car) || []; for (const t of hits) { if (t - lastHit > 1) walls++; lastHit = t; }
  return { car, folder, laps, track, left, hits, walls };
}

/** what the race car's script wrote at each change of mind: RACE|car|t|row|off|own|chosen|why|other|ahead|across|closing */
function changes(folder, car, track) {
  const f = path.join(folder, 'custom_shaders_patch.log'); if (!fs.existsSync(f)) return []; const out = [];
  for (const m of fs.readFileSync(f, 'utf8').matchAll(/RACE\|([^\r\n]*)/g)) { const c = m[1].split('|'); if (Number(c[0]) !== car || !Number.isFinite(Number(c[1]))) continue; const why = (c[6] || '').replace(/^=\s*/, '').trim(); out.push({ t: +c[1], row: +c[2], off: +c[3], own: +c[4], chosen: c[5] === '' ? NaN : Number(c[5]), why }); }
  // the script's clock is not the record's: the difference is the middle one of where the same place was passed
  const d = []; for (const x of out) { let best = null; for (const s of track) if (Math.abs(s.row - x.row) < 4 && Math.abs(s.off - x.off) < 1.5 && Math.abs(s.t - x.t) < 20 && (!best || Math.abs(s.row - x.row) < Math.abs(best.row - x.row))) best = s; if (best) d.push(x.t - best.t); }
  d.sort((a, b) => a - b); const by = d.length ? d[d.length >> 1] : 0; for (const x of out) x.t -= by; return out.filter((x, i) => !i || x.why !== out[i - 1].why);
}
module.exports = { line, record, changes, BIN };
