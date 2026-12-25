'use strict';
/* clean-joints: where the parts of a built thing are not clean: they run through each other, an end is left open, a part hangs, a foot is cut ragged by the ground
 * or stands over nothing. Worst first, alike ones as one line, with a picture of each. The sums: parts.js. What is opened: open.js. The pictures: look.js. */
const fs = require('fs');
const path = require('path');
const { partsOf, meet, flush, sameAs, crosses, near, inside, boxesMeet, inBox, len, sub } = require('./parts.js');
const { openThing } = require('./open.js');
const { eyeFor, shoot } = require('./look.js');
const { save } = require('../land-from-above/picture.js');
const { gather } = require('./gather.js');

const refuse = (m) => new Error('refused: ' + m), SAYS = { through: 'runs through', passes: 'passes clean through', pierces: 'goes through the sheet', plane: 'has a face in one plane with', sheets: 'lies in the same place as', overlap: 'overlaps', same: 'fills the same room as', ends: 'ends inside', open: 'has an open end', hangs: 'touches nothing', teeth: 'foot cut ragged', nothing: 'stands over nothing' };
const HEAVY = { through: 3, passes: 0.8, pierces: 0.1, plane: 0.6, sheets: 0.8, overlap: 2, same: 2, ends: 0.5, open: 1, hangs: 1.5, teeth: 0.4, nothing: 1 };
const number = (v, d, what, lo, hi) => { const n = v === undefined || v === '' ? d : Number(v); if (!(n >= lo && n <= hi)) throw refuse(what + ' is a number from ' + lo + ' to ' + hi + '; got ' + v); return n; };
const glob = (s) => new RegExp('^' + s.trim().replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*') + '$', 'i');
/** The four kinds a mend is made for, and the rest by their own names. A bar is three times as long as it is wide. */
const bar = (q) => q && q.dims[0] > 3 * q.dims[1];
const twice = (f) => sameAs(f.a) === sameAs(f.b) && [0, 1, 2].every((k) => Math.abs(f.a.lo[k] - f.b.lo[k]) + Math.abs(f.a.hi[k] - f.b.hi[k]) < 0.02);
const sortOf = (f) => (f.kind === 'same' && bar(f.a) && bar(f.b) && !twice(f) ? 'bars crossing' : f.kind === 'sheets' ? 'two sheets in one place' : f.kind === 'plane' || f.kind === 'same' ? 'faces in one plane' : f.kind === 'hangs' || f.kind === 'teeth' || f.kind === 'nothing' ? 'hanging foot' : f.kind === 'open' ? 'open end' : f.kind === 'pierces' ? 'through a sheet' : (f.kind === 'through' || f.kind === 'passes') && bar(f.a) && bar(f.b) ? 'bars crossing' : 'end through a part');
/** does it show: a thin thing let clean into a thick one, or clean through it, looks joined */
const looksRight = (f) => f.kind === 'pierces' || f.kind === 'passes' || (f.kind === 'ends' && !(f.out > 0.03));
/** 'leg* in shoe* 0.5; post* in ground': pairs the maker means, each with the deepest it may go. */
function readMeant(s) {
  return String(s || '').split(';').filter((l) => l.trim()).map((l) => { const m = /^\s*(.+?)\s+in\s+(.+?)(?:\s+(\d*\.?\d+))?\s*$/i.exec(l); if (!m) throw refuse('meant is "<part> in <part> <metres>", with ; between; got ' + JSON.stringify(l)); return { text: l.trim(), a: glob(m[1]), b: glob(m[2]), most: m[3] ? Number(m[3]) : Infinity, used: 0, deepest: 0 }; });
}
const metres = (v) => (v >= 10 ? v.toFixed(0) : v.toFixed(2)), where = (p) => p.map((v) => v.toFixed(1)).join(','), sized = (q) => q.dims.map(metres).join(' x ');
const step = (v) => Math.round(Math.log(Math.max(v, 0.01)) / Math.log(2.5));

/** Every fault of a heap of parts: [{ kind, a, b, depth, along, out, p }], a and b parts. */
/** What two parts do to each other, asked once for every pair that stands the same way to each other. */
function asker(tol) {
  const seen = new Map(), move = (h, d) => h && { ...h, p: h.p.map((v, k) => v + d[k]) }; return (A, B) => {
    if (sameAs(B) < sameAs(A)) [A, B] = [B, A]; const k = sameAs(A) + '|' + sameAs(B) + '|' + [0, 1, 2].map((i) => Math.round((B.lo[i] - A.lo[i]) * 500)).join(); let r = seen.get(k);
    if (!r) { const m = meet(A, B, tol), quiet = m && m.hits && (m.hits.kind === 'same' || m.hits.kind === 'buried'), s = !quiet && (!A.solid && !B.solid ? flush(A, B, 0.02, true) : flush(A, B)); r = { at: A.lo, m, s: s && s.area > 0.02 ? s : null }; seen.set(k, r); }
    const d = A.lo.map((v, i) => v - r.at[i]); return { A, B, m: r.m && { ...r.m, hits: move(r.m.hits, d) }, s: move(r.s, d) };
  };
}
function faultsOf(parts, { ground, tol, gap, teeth, meant, soil, apart, until }) {
  const faults = [], n = parts.length, up = parts.map((_, i) => i), root = (i) => { while (up[i] !== i) { up[i] = up[up[i]]; i = up[i]; } return i; }, tie = (a, b) => { up[root(a)] = root(b); }, told = { meant: 0, buried: 0, own: 0, earth: 0, pairs: 0 };
  const ask = asker(tol), order = parts.map((_, i) => i).sort((i, j) => parts[i].lo[0] - parts[j].lo[0]), live = [], beside = parts.map(() => []), late = [];
  const means = (a, b, depth) => { for (const m of meant) if ((m.a.test(a) && m.b.test(b)) || (m.a.test(b) && m.b.test(a))) { if (depth > m.most) continue; m.used++; m.deepest = Math.max(m.deepest, depth); return true; } return false; };
  for (const i of order) {
    const A = parts[i]; for (let k = live.length - 1; k >= 0; k--) {
      const j = live[k], B = parts[j]; if (B.hi[0] + gap < A.lo[0]) { live[k] = live[live.length - 1]; live.pop(); continue; } if (!boxesMeet(A, B, gap) || (apart && A.set !== B.set)) continue;
      if (Date.now() > until) throw refuse('this is more than the time given (minutes) allows: ' + told.pairs + ' pairs were done. Give more minutes, a bigger least, or leave the plants out'); beside[i].push(j); beside[j].push(i); told.pairs++;
      const earthy = soil.test(A.name) || soil.test(B.name); if (earthy && (A.solid || B.solid)) { if (crosses(A, B)) { told.earth++; tie(i, j); } else late.push([i, j]); continue; }
      const { m, s, ...two } = ask(A, B); if (m && (m.touch || m.hits)) tie(i, j); else late.push([i, j]); if (!apart && A.set && A.set === B.set) { told.own++; tie(i, j); continue; } if (s) { const thin = !A.solid && !B.solid; if (thin || !earthy) { tie(i, j); if (!means(A.name, B.name, 0)) faults.push({ kind: thin ? 'sheets' : 'plane', a: two.A, b: two.B, depth: Math.min(2, Math.sqrt(s.area)) * (A.name === B.name ? 0.3 : 1), area: s.area, along: 0, out: 0, p: s.p }); } }
      if (!m || !m.hits) continue; if (m.hits.kind === 'buried') { told.buried++; continue; }
      if (earthy) { told.earth++; continue; } if (means(A.name, B.name, m.hits.depth)) { told.meant++; continue; } faults.push({ a: two.A, b: two.B, ...m.hits });
    }
    live.push(i);
  }
  // what lies against its neighbour without going into it
  const spots = (q) => { const s = []; for (const [a, b] of q.edges) { const l = len(sub(b, a)), k = Math.min(40, Math.max(1, Math.ceil(l / 0.3))); for (let i = 0; i <= k; i++) s.push(a.map((v, c) => v + (b[c] - v) * i / k)); } return s; }, kept = new Map(), spotsOf = (i) => { if (!kept.has(i)) kept.set(i, spots(parts[i])); return kept.get(i); };
  const lies = (i, j) => spotsOf(i).some((p) => inBox(parts[j], p, gap) && near(parts[j], p, gap * 1.01) <= gap); for (const [i, j] of late) if (root(i) !== root(j) && (lies(i, j) || lies(j, i))) tie(i, j);
  const sets = new Map(); parts.forEach((q, i) => { const r = root(i); if (!sets.has(r)) sets.set(r, { list: [], area: 0, held: false }); const s = sets.get(r); s.list.push(i); s.area += q.area; if (ground && !s.held) s.held = soil.test(q.name) || spotsOf(i).some((p) => p[1] <= ground(p[0], p[2]) + gap * 4); });
  const low = new Map(); if (apart) for (const q of parts) low.set(q.set, Math.min(low.has(q.set) ? low.get(q.set) : Infinity, q.lo[1])); const foot = (q) => (apart ? low.get(q.set) : -Infinity);   // a model by itself stands on its own lowest point
  /** how far a group of parts is from all the others, up to 1.5 m */
  const short = (list, mine) => { let best = 1.5; for (const i of list.slice(0, 40)) { const s = spotsOf(i), every = Math.max(1, Math.floor(s.length / 200)); parts.forEach((q, j) => { if (mine.has(j) || !boxesMeet(parts[i], q, best) || (apart && q.set !== parts[i].set)) return; for (let k = 0; k < s.length; k += every) if (inBox(q, s[k], best)) best = near(q, s[k], best); const t = spotsOf(j), step = Math.max(1, Math.floor(t.length / 200)); for (let k = 0; k < t.length; k += step) if (inBox(parts[i], t[k], best)) best = near(parts[i], t[k], best); }); } return best; };
  const biggest = [...sets.values()].sort((a, b) => b.area - a.area)[0], first = new Set(); if (apart) for (const s of [...sets.values()].sort((a, b) => b.area - a.area)) { const of = parts[s.list[0]].set; if (!first.has(of)) { first.add(of); s.held = true; } if (s.list.some((i) => parts[i].lo[1] <= foot(parts[i]) + gap)) s.held = true; } for (const s of sets.values()) if (s !== biggest && !s.held) { const q = parts[s.list.sort((i, j) => parts[j].area - parts[i].area)[0]]; const mine = new Set(s.list), off = short(s.list, mine); faults.push({ kind: 'hangs', a: q, b: null, depth: off, along: 0, out: 0, p: [0, 1, 2].map((k) => (q.lo[k] + q.hi[k]) / 2), more: (off < 1.5 ? metres(off) + ' m short of the nearest part' : 'nothing within 1.5 m') + (s.list.length > 1 ? ', ' + s.list.length + ' parts together' : '') }); }
  // ends left open that nothing covers
  parts.forEach((q, i) => { if (soil.test(q.name) || (!apart && q.set)) return; for (const l of q.loops) {
    if (q.dims[2] < 0.06 || l.size < 4 * tol || l.area / l.size < 0.05 || l.c[1] <= foot(q) + gap) continue; const seen = [l.c, ...l.p.filter((_, k) => k % Math.ceil(l.p.length / 4) === 0).map((p) => p.map((v, k) => l.c[k] + (v - l.c[k]) * 0.7))].filter((p) => !(ground && p[1] <= ground(p[0], p[2]) + gap) && !beside[i].some((j) => inBox(parts[j], p, gap) && (inside(parts[j], p) || near(parts[j], p, gap * 1.01) <= gap)));
    if (seen.length >= 3) faults.push({ kind: 'open', a: q, b: null, depth: Math.min(2, l.area / l.size), along: l.size, out: 0, p: seen[0], more: l.n[1] ** 2 > 0.8 ? (l.c[1] < (q.lo[1] + q.hi[1]) / 2 ? 'its underside' : 'its top') : 'an end' }); } });
  // a sheet lying in the ground's own surface
  if (ground) for (const q of parts) if (!q.solid) {
    let area = 0, best = null; const every = Math.max(0.25, q.area / 20000); let carry = 0; for (let i = 0; i < q.flat.length; i += 9) { const f = q.flat, t = [0, 3, 6].map((k) => [f[i + k], f[i + k + 1], f[i + k + 2]]), n = [(t[1][1] - t[0][1]) * (t[2][2] - t[0][2]) - (t[1][2] - t[0][2]) * (t[2][1] - t[0][1]), (t[1][2] - t[0][2]) * (t[2][0] - t[0][0]) - (t[1][0] - t[0][0]) * (t[2][2] - t[0][2]), (t[1][0] - t[0][0]) * (t[2][1] - t[0][1]) - (t[1][1] - t[0][1]) * (t[2][0] - t[0][0])], a = len(n) / 2; if (Math.abs(n[1]) < 1.4 * a) continue;
      for (carry += a; carry >= every; carry -= every) { let u = Math.abs(Math.sin(i * 12.9898 + carry * 78.233) * 43758.5453) % 1, v = Math.abs(Math.sin(i * 39.346 + carry * 11.135) * 24634.6345) % 1; if (u + v > 1) { u = 1 - u; v = 1 - v; } const p = [0, 1, 2].map((k) => t[0][k] + (t[1][k] - t[0][k]) * u + (t[2][k] - t[0][k]) * v); const h = ground(p[0], p[2]); if (Math.abs(p[1] - h) < 0.02 && Math.abs((ground(p[0] + 0.5, p[2]) - h) * 2 + n[0] / n[1]) < 0.05 && Math.abs((ground(p[0], p[2] + 0.5) - h) * 2 + n[2] / n[1]) < 0.05) {   // it lies along the ground, not only through it
          area += every; best = best || p; } } }
    if (area > 0.5 && !means(q.name, 'ground', 0)) faults.push({ kind: 'sheets', a: q, b: null, depth: Math.min(2, Math.sqrt(area)), area, along: 0, out: 0, p: best, more: 'the land, ' + metres(area) + ' m2 of it within 2 cm' }); }
  // feet
  if (ground) parts.forEach((q, i) => {
    const tall = q.hi[1] - q.lo[1], wide = Math.max(q.hi[0] - q.lo[0], q.hi[2] - q.lo[2]); if (!q.solid || soil.test(q.name) || tall < 0.5 || wide > 4 * tall) return;
    const cut = [], low = []; for (const [a, b] of q.edges) { const l = len(sub(b, a)); if (Math.abs(b[1] - a[1]) > 0.5 * l) continue; const k = Math.max(1, Math.ceil(l)); for (let i = 0; i <= k; i++) { const p = a.map((v, c) => v + (b[c] - v) * i / k), h = ground(p[0], p[2]); if (h > q.lo[1] && h < q.hi[1]) cut.push([h, p]); if (p[1] < q.lo[1] + 0.1 * tall) low.push([p[1] - h, p]); } }
    if (!cut.length) return; const under = low.filter(([d]) => d < 0), over = low.filter(([d, p]) => d > 0.3 && !beside[i].some((j) => inBox(parts[j], p, gap) && (inside(parts[j], p) || near(parts[j], p, gap * 1.01) <= gap))); if (means(q.name, 'ground', 0)) { told.meant++; return; } cut.sort((x, y) => x[0] - y[0]); const drop = cut[cut.length - 1][0] - Math.max(q.lo[1], cut[0][0]);
    if (under.length && over.length) { const w = over.sort((x, y) => y[0] - x[0])[0]; faults.push({ kind: 'nothing', a: q, b: null, depth: w[0], along: 0, out: 0, p: w[1], more: Math.round(100 * over.length / low.length) + ' % of its foot, ' + metres(w[0]) + ' m up' }); }
    if (drop > teeth) faults.push({ kind: 'teeth', a: q, b: null, depth: drop, along: 0, out: 0, p: [cut[0][1][0], cut[0][0], cut[0][1][2]], more: 'the ground cuts it ' + metres(drop) + ' m higher on one side than on the other' });
  });
  // a model stands with its floor at 0 and its footings under it: what lies down there is in the ground
  const sunk = (f) => apart && f.p[1] < 0.02 && foot(f.a) < -0.02 && foot(f.a) > -4; told.sunk = faults.filter(sunk).length;
  return { faults: faults.filter((f) => !sunk(f)), told };
}
/** Alike ones as one line: the same two names, the same kind, much the same thickness and depth. */
function grouped(faults) {
  const g = new Map(); for (const f of faults) { f.score = HEAVY[f.kind] * (Math.min(3, f.depth) + (f.kind === 'through' || f.kind === 'overlap' ? 0.2 * Math.min(2, f.out) : 0)); const side = (q) => (q ? q.by + '|' + q.name + '|' + step(q.dims[1]) : ''), k = [f.kind, step(f.depth), ...[side(f.a), side(f.b)].sort()].join('/'); if (!g.has(k)) g.set(k, []); g.get(k).push(f); }
  return [...g].map(([k, l]) => { l.sort((a, b) => b.score - a.score); return { key: k, worst: l[0], all: l, score: l[0].score }; });
}
const line = (r, i) => { const f = r.worst, two = f.b ? ' ' + SAYS[f.kind] + ' ' + f.b.name + ' (' + sized(f.b) + ')' : ' ' + SAYS[f.kind]; return String(i + 1).padStart(3) + '. ' + f.a.name + ' (' + sized(f.a) + ')' + two + (f.area ? ', over ' + metres(f.area) + ' m2' : f.b ? ', ' + metres(f.depth) + ' m deep' + (f.along ? ', ' + metres(f.along) + ' m of it inside' : '') + (f.out ? ', ' + metres(f.out) + (f.kind === 'through' || f.kind === 'passes' || f.kind === 'pierces' ? ' m out on the far side' : ' m out past its side') : '') : (f.more ? ': ' + f.more : '') + (f.kind === 'open' ? ', ' + metres(f.along) + ' m across' : '')) + (r.all.length > 1 ? '  [' + r.all.length + ' alike]' : '') + '\n       at ' + where(f.p) + (r.eye ? '  eye ' + where(r.eye) : r.hidden ? '  no free sight of it' : '') + (r.picture ? '  ' + r.picture : '') + (f.a.by ? '\n       made by ' + f.a.by + (f.b && f.b.by !== f.a.by ? ' and ' + f.b.by : '') : ''); };

async function run({ inputs, out, log }) {
  const t0 = Date.now(), tol = number(inputs.tolerance, 0.03, 'tolerance', 0.001, 5), gap = number(inputs.gap, 0.05, 'gap', 0.001, 5), least = number(inputs.least, 0.3, 'least', 0, 100), show = number(inputs.show, 30, 'show', 1, 1000), pictures = number(inputs.pictures, 12, 'pictures', 0, 200), teeth = number(inputs.teeth, 1, 'teeth', 0.05, 100), minutes = number(inputs.minutes, 5, 'minutes', 0.1, 60);
  const words = (s) => { const l = String(s || '').split(',').map((v) => v.trim()).filter(Boolean).map(glob); return { test: (name) => l.some((r) => r.test(name)) }; };   // whole names, * for any run of letters: part of a word would take a door's leaf for a plant
  if (!inputs.thing && !inputs.gather) throw refuse('give a thing to look at, or gather, a folder of earlier results');
  const leave = words(inputs.leave), soil = words(inputs.earth), meant = readMeant(inputs.meant), only = inputs.only ? glob(inputs.only) : null;
  if (inputs.gather) return gather({ folder: inputs.gather, out, log, show, leave: inputs.leave ? leave : null });
  const it = await openThing({ thing: inputs.thing, checkout: inputs.checkout, ground: inputs.ground, bays: number(inputs.bays, 14, 'bays', 1, 200), only: String(inputs.of || '').split(',').map((v) => v.trim()).filter(Boolean) }), stand = it.pieces.filter((p) => !leave.test(p.name)), most = number(inputs.copies, 0, 'copies', 0, 1e6), had = new Map(), pieces = most ? stand.filter((p) => { const k = p.like || p, n = (had.get(k) || 0) + 1; had.set(k, n); return n <= most; }) : stand; if (!pieces.length) throw refuse('there is nothing in ' + it.title + ' to look at' + (it.pieces.length ? ': leave took all ' + it.pieces.length + ' pieces' : ''));
  const whole = partsOf(pieces), parts = whole.filter((q) => q.dims[0] >= least), { faults, told } = faultsOf(parts, { ground: it.ground, tol, gap, teeth, meant, soil, apart: !!it.apart, until: t0 + minutes * 60000 });
  const mine = only ? faults.filter((f) => only.test(f.a.name) || (f.b && only.test(f.b.name))) : faults, rows = grouped(mine);
  // a fault nobody can see is told after the ones that show
  rows.sort((a, b) => b.score - a.score); for (const r of rows.slice(0, 2 * Math.max(show, pictures))) { for (const f of r.all.slice(0, 4)) { const size = Math.max(1, Math.min(12, 2 * f.depth + f.out, 12), f.b ? 2 * Math.min(f.a.dims[1], f.b.dims[1]) : 1.5 * f.a.dims[1]); const eye = eyeFor({ p: f.p, size: Math.min(size, 25), parts: it.apart ? parts.filter((q) => q.set === f.a.set) : parts, ground: it.ground, one: f.a, two: f.b }); if (eye) { r.eye = eye; r.worst = f; break; } } if (!r.eye) { r.hidden = true; r.score *= 0.2; } }
  rows.sort((a, b) => b.score - a.score); fs.mkdirSync(out, { recursive: true });
  rows.slice(0, pictures).forEach((r, i) => { if (!r.eye) return; r.picture = String(i + 1).padStart(2, '0') + '_' + r.worst.kind + '.png'; save(path.join(out, r.picture), shoot({ eye: r.eye, at: r.worst.p, one: r.worst.a, two: r.worst.b, parts: it.apart ? parts.filter((q) => q.set === r.worst.a.set) : parts, ground: it.ground })); });
  const count = (l) => Object.keys(SAYS).map((k) => [k, l.filter((f) => f.kind === k).length]).filter(([, n]) => n).map(([k, n]) => n + ' ' + SAYS[k]).join(', '), small = whole.length - parts.length;
  const models = {}; for (const p of stand) if (p.model) { const m = models[p.model] = models[p.model] || {}; m[p.name] = (m[p.name] || 0) + 1; }
  const names = (l) => { const o = {}; for (const p of l) o[p.name] = (o[p.name] || 0) + 1; return o; };
  const text = [it.title + ': ' + (rows.length ? rows.length + ' kinds of place that are not clean, ' + mine.length + ' places: ' + count(mine) : 'CLEAN'),
    '  ' + parts.length + ' parts looked at (' + parts.filter((q) => !q.solid).length + ' of them sheets, which have no inside), ' + small + ' smaller than ' + least + ' m left out, ' + (it.pieces.length - stand.length) + ' pieces left out by name, ' + (most ? (stand.length - pieces.length) + ' copies past the first ' + most + ' of their shape counted and not looked at, ' : '') + told.pairs + ' pairs near each other' + (it.ground ? '' : '. No ground was given, so feet were not looked at'),
    '  let through: ' + told.meant + ' meant by name, ' + told.earth + ' let into rock or ground, ' + told.buried + ' wholly buried in another part, ' + told.own + ' inside one model (its file is looked at by itself)' + (told.sunk ? ', ' + told.sunk + ' under the floor a model stands on' : ''), ...meant.map((m) => '    meant: ' + m.text + ': ' + (m.used ? m.used + ' times, the deepest ' + metres(m.deepest) + ' m' : 'NOT ONCE, is the name right?')),
    ...rows.slice(0, show).map(line), ...(rows.length > show ? ['  and ' + (rows.length - show) + ' kinds more, in the json'] : []), '  (' + ((Date.now() - t0) / 1000).toFixed(0) + ' s)'].join('\n');
  log(text); fs.writeFileSync(path.join(out, 'joints.txt'), text + '\n');
  const q = (p) => p && { name: p.name, set: p.set, by: p.by, size: p.dims, lo: p.lo, hi: p.hi }; fs.writeFileSync(path.join(out, 'joints.json'), JSON.stringify({ title: it.title, apart: !!it.apart, checkout: inputs.checkout || null, parts: parts.length, pieces: names(stand), models: Object.fromEntries(Object.entries(models).map(([k, m]) => [k, Math.max(...Object.values(m))])), copies: most || null, uncounted: stand.length - pieces.length, left: names(it.pieces.filter((p) => leave.test(p.name))), small, told, rows: rows.map((r) => ({ key: r.key, kind: sortOf(r.worst), how: r.worst.kind, shows: !looksRight(r.worst), score: r.score, eye: r.eye || null, picture: r.picture || null, count: r.all.length, places: r.all.slice(0, 20).map((f) => ({ set: f.a.set.split('@')[0], a: q(f.a), b: q(f.b), depth: f.depth, area: f.area, along: f.along, out: f.out, at: f.p, more: f.more })) })) }, null, 1));
  return inputs.must === 'clean' && rows.length ? 1 : 0;
}
/** Nothing is kept in the station. */
function leftIn() { return []; }
module.exports = { run, leftIn, faultsOf, grouped, readMeant };
