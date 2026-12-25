'use strict';
/* gather.js: many runs of this bench as one list, by who made the parts: one line for each way a maker's parts go wrong, however many copies stand and wherever.
 *   gather({ folder, out, log, show })   reads every joints.json under folder; writes list.json and list.txt to out. A folder in it with a failed.txt and no list is told as not looked at. */
const fs = require('fs');
const path = require('path');
const short = (by) => String(by || '').split(' for ').map((s) => s.trim()).join(' for ');

function gather({ folder, out, log, show = 40, leave = null }) {
  if (!fs.existsSync(folder)) throw new Error('refused: there is no folder ' + folder);
  const runs = [], failed = []; for (const n of fs.readdirSync(folder).sort()) { const f = path.join(folder, n, 'joints.json'), bad = path.join(folder, n, 'failed.txt'); if (fs.existsSync(f)) runs.push({ n, ...JSON.parse(fs.readFileSync(f, 'utf8')) }); else if (fs.existsSync(bad)) failed.push({ what: n, why: fs.readFileSync(bad, 'utf8').trim().slice(0, 300) }); }
  if (!runs.length) throw new Error('refused: no joints.json in any folder of ' + folder);
  // how many of each model stand: the most of any of its materials
  const copies = new Map(); for (const r of runs) if (!r.apart) { const here = new Map(); for (const [name, n] of Object.entries(r.pieces)) { const m = name.replace(/-[^-]*$/, ''); here.set(m, Math.max(here.get(m) || 0, n)); } for (const [m, n] of here) copies.set(m, (copies.get(m) || 0) + n); }
  const rows = new Map(); let plants = 0; for (const r of runs) for (const row of r.rows) {
    if (leave && [row.places[0].a, row.places[0].b].some((q) => q && (leave.test(q.name) || leave.test(short(q.by).split(':')[0])))) { plants += row.count; continue; }
    const was = rows.get(row.key), model = r.apart ? row.places[0].set : null, n = row.count * (model ? copies.get(model) || 0 : 1), place = { place: r.apart ? 'model ' + model : r.title, count: row.count, copies: model ? copies.get(model) || 0 : null, picture: row.picture ? r.n + '/' + row.picture : null };
    if (!was) rows.set(row.key, { kind: row.kind, how: row.how, shows: row.shows, makers: [...new Set([row.places[0].a, row.places[0].b].filter(Boolean).map((q) => short(q.by)))], a: row.places[0].a, b: row.places[0].b, score: row.score, stands: n, made: row.count, worst: { ...row.places[0], eye: row.eye }, places: [place], examples: row.places.slice(0, 5).map((p) => ({ place: place.place, at: p.at, depth: p.depth, along: p.along, out: p.out })) });
    else { was.stands += n; was.made += row.count; was.places.push(place); was.shows = was.shows || row.shows; if (row.score > was.score) Object.assign(was, { score: row.score, a: row.places[0].a, b: row.places[0].b, worst: { ...row.places[0], eye: row.eye } }); } }
  const list = [...rows.values()].sort((a, b) => b.score * Math.log2(2 + b.stands) - a.score * Math.log2(2 + a.stands)), showing = list.filter((r) => r.shows), sum = (l) => l.reduce((s, r) => s + r.stands, 0), by = (l, f) => { const m = new Map(); for (const r of l) for (const k of [].concat(f(r))) { if (!m.has(k)) m.set(k, []); m.get(k).push(r); } return [...m].sort((a, b) => sum(b[1]) - sum(a[1])); };
  const files = (r) => [...new Set(r.makers.map((m) => m.split(':')[0]))], kinds = by(showing, (r) => r.kind), makers = by(showing, files);
  const text = [runs.length + ' runs, ' + runs.reduce((s, r) => s + r.parts, 0) + ' parts looked at: ' + sum(showing) + ' places that show, in ' + showing.length + ' lines; ' + sum(list.filter((r) => !r.shows)) + ' more go into each other and look joined', 'BY KIND', ...kinds.map(([k, l]) => '  ' + String(sum(l)).padStart(7) + '  ' + k + ' (' + l.length + ' lines, ' + new Set(l.flatMap(files)).size + ' makers)'),
    'BY MAKER', ...makers.slice(0, show).map(([k, l]) => '  ' + String(sum(l)).padStart(7) + '  ' + k + ': ' + by(l, (r) => r.kind).map(([q, m]) => sum(m) + ' ' + q).join(', ')), ...(plants ? ['LEFT OUT BY NAME OR MAKER: ' + plants + ' places'] : []), 'NOT LOOKED AT', ...(failed.length ? failed.map((f) => '  ' + f.what + ': ' + f.why.split('\n')[0]) : ['  nothing of what was asked'])].join('\n');
  fs.mkdirSync(out, { recursive: true }); fs.writeFileSync(path.join(out, 'list.txt'), text + '\n'); log(text);
  const seen = {}, left = {}; for (const r of runs) { for (const k of Object.keys(r.left)) left[k] = (left[k] || 0) + r.left[k]; seen[r.title] = { parts: r.parts, smaller: r.small, told: r.told }; }
  fs.writeFileSync(path.join(out, 'list.json'), JSON.stringify({ looked: seen, failed, left, 'left out here': plants, kinds: kinds.map(([kind, l]) => ({ kind, stands: sum(l), lines: l.length, makers: by(l, files).map(([k, m]) => ({ file: k, stands: sum(m) })) })), makers: makers.map(([file, l]) => ({ file, stands: sum(l), kinds: Object.fromEntries(by(l, (r) => r.kind).map(([k, m]) => [k, sum(m)])) })), rows: list }));
  return 0;
}
module.exports = { gather };
