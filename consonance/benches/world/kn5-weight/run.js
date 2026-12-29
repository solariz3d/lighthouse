'use strict';
/* kn5-weight: WHAT A WRITTEN TRACK TAKES OF THE GRAPHICS CARD, BY NAME, and with two of them whether the second still draws what the first did. All a track's files lie on the card at once, near and far copies alike.
 * Each file is read by a thread of its own, five at a time. */
const fs = require('fs');
const path = require('path');
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const { readKn5, seenFrom, apart } = require('./read.js'), STANDS = require('./stands.js'), NEEDS = require('./needs.js'), FOLLOWS = require('./follows.js');
const mb = (v) => (v / 1e6).toFixed(1).padStart(8);

if (!isMainThread && workerData && workerData.weigh) {
  const { files, spots } = workerData.weigh, read = files.map((f) => f && readKn5(f, { points: !!spots })), out = read.map((r) => r && { pictures: r.pictures, meshes: r.meshes.map(({ faces, ...m }) => m) }); let looks = null;
  if (spots && read[0] && read[1]) { const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity]; for (const m of read[0].meshes) m.at.forEach((v, k) => { lo[k] = Math.min(lo[k], v); hi[k] = Math.max(hi[k], v); }); looks = { lost: 0, more: 0, both: 0, draws: [0, 0] };
    for (const [x, z] of spots) { const eye = [(lo[0] + hi[0]) / 2 + x, (lo[1] + hi[1]) / 2 + 2, (lo[2] + hi[2]) / 2 + z], [a, b] = read.map((r) => seenFrom(r.meshes, eye)), d = apart(a.faces, b.faces); for (const k of ['lost', 'more', 'both']) looks[k] += d[k]; looks.draws[0] += a.draws; looks.draws[1] += b.draws; } }
  parentPort.postMessage({ out, looks });
}

function filesOf(where, only) {
  if (fs.statSync(where).isFile()) return new Map([[path.basename(where), where]]); const ini = path.join(where, 'models.ini'), all = fs.existsSync(ini) ? [...fs.readFileSync(ini, 'latin1').matchAll(/^FILE=(.+?)\s*$/gm)].map((m) => m[1]) : fs.readdirSync(where).filter((f) => /\.kn5$/i.test(f)), fit = new RegExp(only || '');
  return new Map(all.filter((f) => fit.test(f)).map((f) => [f, path.join(where, f)]));
}
const one = (weigh) => new Promise((yes, no) => { const w = new Worker(__filename, { workerData: { weigh }, resourceLimits: { maxOldGenerationSizeMb: 6000 } }); w.on('message', yes); w.on('error', no); });
const FAR = [150, 400, 1000, 2600], sight = (m) => { const to = FAR.find((v) => m.to <= v); return `${m.drawn ? (m.from ? 'far copy' : 'near') : 'hit'}${m.drawn ? (to ? `, seen to ${to} m` : ', seen farther') : ''}`; };
const ROWS = { shader: (f, m) => m.shader, sight: (f, m) => sight(m), file: (f) => f, material: (f, m) => `${m.material.replace(/_\d+_/, '_N_')}`, distance: (f, m) => `${m.drawn ? (m.from ? 'far' : 'near') : 'hit'}: from ${Math.round(m.from)} m` };
function tables(read, by, top, say) {
  const meshes = read.flatMap(([f, r]) => r.meshes.map((m) => [f, m])), pics = new Map(); for (const [f, r] of read) for (const p of r.pictures) { const had = pics.get(p.id) || { ...p, files: new Set() }; had.files.add(f); pics.set(p.id, had); }
  const sum = (l) => l.reduce((s, v) => s + v, 0), drawn = sum(meshes.filter(([, m]) => m.drawn).map(([, m]) => m.bytes)), hit = sum(meshes.filter(([, m]) => !m.drawn).map(([, m]) => m.bytes)), pictures = sum([...pics.values()].map((p) => p.card));
  say(`${mb(drawn + hit + pictures)} MB in all: points drawn ${mb(drawn).trim()}, points only hit ${mb(hit).trim()}, pictures ${mb(pictures).trim()} (${pics.size}, each once); ${meshes.length} meshes`);
  for (const how of by) { say(`by ${how}:`); if (how === 'picture') { for (const p of [...pics.values()].sort((a, b) => b.card - a.card).slice(0, top)) say(`${mb(p.card)}  ${p.name}, ${p.w} x ${p.h}, ${p.kind}, in ${p.files.size} files`); continue; }
    const rows = new Map(); for (const [f, m] of meshes) { const k = ROWS[how](f, m), r = rows.get(k) || { bytes: 0, triangles: 0, n: 0 }; r.bytes += m.bytes; r.triangles += m.triangles; r.n++; rows.set(k, r); } for (const [k, r] of [...rows].sort((a, b) => b[1].bytes - a[1].bytes).slice(0, top)) say(`${mb(r.bytes)}  ${k}, ${(r.triangles / 1e6).toFixed(2)} M triangles, ${r.n} meshes`); }
  return drawn + hit + pictures;
}
async function run({ inputs, out, log }) {
  const lines = [], say = (s) => { lines.push(s); log(s); }, where = String(inputs.kn5).split(',').map((s) => path.resolve(s.trim()));
  if (inputs.stands && inputs.stands !== 'no') { const code = stands(inputs.stands, where, inputs.only, say); fs.writeFileSync(path.join(out, 'weight.txt'), lines.join('\n') + '\n'); return code; }
  const by = inputs.by.split(',').map((s) => s.trim()); for (const b of by) if (b !== 'picture' && !ROWS[b]) throw new Error(`by: ${b} is no row; file, material, shader, distance, sight or picture`);
  const lists = where.slice(0, 2).map((w) => filesOf(w, inputs.only)), names = [...new Set(lists.flatMap((l) => [...l.keys()]))], spots = lists.length > 1 && inputs.same === 'yes' ? inputs.spots.split(';').map((s) => s.split(',').map(Number)) : null, got = new Map(); if (!names.length) throw new Error('no kn5 there');
  const size = (n) => Math.max(...lists.map((l) => (l.has(n) ? fs.statSync(l.get(n)).size : 0))), left = names.slice().sort((a, b) => size(b) - size(a)); await Promise.all(Array.from({ length: 5 }, async () => { while (left.length) { const n = left.shift(); got.set(n, await one({ files: lists.map((l) => l.get(n) || null), spots })); } }));
  const sums = lists.map((_, k) => { say(`== ${where[k]}`); return tables(names.filter((n) => got.get(n).out[k]).map((n) => [n, got.get(n).out[k]]), by, Number(inputs.top), say); }); let bad = 0;
  // what a script of the map makes while the game loads it is on the card and in no file; and how much of all that a place on the roads can show at all
  where.slice(0, 2).forEach((w, k) => { const made = NEEDS.madeOf(w), files = names.filter((n) => got.get(n).out[k]).map((n) => [n, got.get(n).out[k]]); if (made) say(`${mb(made.bytes)} MB more in ${made.meshes.length} meshes that ${path.basename(w)}'s own script makes while it loads (extension/shapes): in none of the files above, and with them ${mb(sums[k] + made.bytes).trim()} MB`);
    if (inputs.needs && inputs.needs !== 'no') { const more = inputs.needs.split(',').map(Number); for (const line of NEEDS.told(files, made, more)) say(line); if (inputs.eyes) for (const line of NEEDS.toldAt(files, made, more, NEEDS.eyesOf(inputs.eyes))) say(line); } });
  if (inputs.follows === 'yes') where.slice(0, 2).forEach((w, k) => { say(`== ${w}`); for (const line of FOLLOWS.told(FOLLOWS.followed(names.filter((n) => got.get(n).out[k]).map((n) => [n, got.get(n).out[k]])))) say(line); });
  if (lists.length > 1) { say(`== the second beside the first: ${mb(sums[0] - sums[1]).trim()} MB less`); const weight = (r) => r.meshes.reduce((s, m) => s + m.bytes, 0);
    for (const n of names) { const { out: [a, b], looks } = got.get(n); if (!a || !b) { say(`${n}: only in the ${a ? 'first' : 'second'}`); continue; } if (looks && (looks.lost || looks.more)) bad++; say(`${mb(weight(a))} -> ${mb(weight(b)).trim()} MB of points, ${a.meshes.length} -> ${b.meshes.length} meshes${looks ? `; from the spots ${looks.draws[0]} -> ${looks.draws[1]} draws, ${looks.both} triangles the same, ${looks.lost} lost, ${looks.more} added` : ''}  ${n}`); } }
  fs.writeFileSync(path.join(out, 'weight.txt'), lines.join('\n') + '\n'); return bad ? 1 : 0;
}
const SEEN = 0.1;   // m2: of holes and doubles wider than a hand. More is a red; what is narrower is the edge of a cut, and is only told
// what stands many times: one file after another, for each is read whole
function stands(how, where, only, say) {
  if (how === 'put-back') { if (where.length !== 2) throw new Error('stands: put-back needs two folders, the world written out and the one with a list'); const r = STANDS.putBack(...where, { only, say }), bad = (r.m2.twice > SEEN) + (r.m2.wide.gone > SEEN) + (r.m2.wide.came > SEEN); for (const [f, w] of Object.entries(r.wrong)) say(`${w.wide.gone > SEEN || w.wide.came > SEEN ? 'RED' : 'edges of cuts'}: ${f}: ${w.gone} m2 gone, ${w.came} m2 more, of it wider than a hand ${w.wide.gone} and ${w.wide.came}; first at ${w.at.map((p) => p.join(' ')).join('; ')}`); say(`${r.files.join(', ')}: ${r.copies} copies laid out by the list; near, ${r.was} triangles were, ${r.now} are: ${r.both} the same, ${r.lost} nowhere, ${r.more} where none was, ${r.twice} twice${r.lost + r.more ? `; of those with no fellow, faces only divided another way left out: ${r.m2.gone} m2 gone, ${r.m2.came} m2 more, of it wider than a hand ${r.m2.wide.gone} and ${r.m2.wide.came}; twice ${r.m2.twice} m2` : ''}; farthest off ${(1000 * r.off).toFixed(2)} mm; ${r.bent} with a normal more than 11 degrees off`); return bad ? 1 : 0; }
  if (!['same-size', 'any-size'].includes(how)) throw new Error(`stands: ${how} is not same-size, any-size or put-back`); let now = 0, once = 0;
  for (const [f, p] of filesOf(where[0], only)) { const r = STANDS.repeats(p, how === 'any-size'); now += r.now; once += r.once; say(`${mb(r.now)} MB of shapes, ${mb(r.once)} if each is kept once; ${r.pieces} pieces, ${r.different} different  ${f}`); } say(`${mb(now)} MB of shapes in all, ${mb(once)} once`); return 0;
}
const leftIn = () => [];   // the files are only read
module.exports = { run, leftIn };
