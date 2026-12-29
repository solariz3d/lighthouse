// the stops and the list of the one visit: today's map, our own way, the patch's way, the same tour in each
import fs from 'node:fs';
const { ROADS, runs } = await import('file:///C:/consonance-scratch/e-d988/app/home/world/outside/network.js');
const OUT = 'Z:/consonance/e-d990/visit'; fs.mkdirSync(OUT, { recursive: true });
const tour = JSON.parse(fs.readFileSync('C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-l415-visit-A_2026-12-29_evidence/stops.json')), by = (n) => { const s = tour.find((x) => x.name === n); if (!s) throw new Error('no stop ' + n); return s; };
// along a road, 1.3 m over its middle, a point every 40 m, from so many metres on for so many metres
function along(name, from, length, up = 1.3) { const r = ROADS.find((q) => q.name === name), at = runs(r.p), all = at.at(-1), out = []; for (let m = from; m <= from + length; m += 40) { const w = r.closed ? m % all : m; if (w > all) break; let k = at.findIndex((a) => a > w); if (k < 1) k = 1; const t = (w - at[k - 1]) / (at[k] - at[k - 1]); const mix = (a) => a[k - 1] + (a[k] - a[k - 1]) * t; out.push([mix(r.p.map((p) => p[0])), mix(r.y) + up, mix(r.p.map((p) => p[1]))].map((v) => +v.toFixed(1))); } return out; }
const five = ['seat', 'hub', 'nuclear', 'canyon-a', 'far-off'].map(by);
const stops = [...five,
  { ...by('hub'), name: 'hub-long', fov: 20 },
  { name: 'rim-93', car: [924.12, 5, 1155.48], facing: [-0.51, 0, 0.86], calm: true },
  { name: 'rim-drive', way: along('rim road', 0, 3000), speed: 100, ahead: 50 },
  { name: 'rim-look', way: along('rim road', 0, 3000), speed: 100, ahead: 50, seen: 500 },
  by('pass'),
  { name: 'fall', way: [[-2760, 1000, 4248], [-2900, 420, 3900]], speed: 60, ahead: 40, seen: 75 },
  { ...by('hub'), name: 'hub-after', jump: 6 }, { ...by('canyon-a'), name: 'canyon-leap', jump: 6 },
  { ...by('hub'), name: 'hub-night', clock: 21.5 }];
fs.writeFileSync(OUT + '/stops.json', JSON.stringify(stops, null, 1));
const G = 'G:/t180-land-trial/', part = (name, track, more = {}) => ({ name, track: G + track, stops: 'stops.json', hour: 12, date: '2026-12-21', settle: 4, watch: 3, 'load-limit': 100, 'tour-limit': 460, ...more });
fs.writeFileSync(OUT + '/list.json', JSON.stringify({ parts: [part('today', 't180b_land_a', { title: 'today' }), part('ours', 't180b_new_script', { title: 'our own way', beside: 'today', twice: 'yes' }), part('patch', 't180b_new_patch', { title: 'the way of the patch', beside: 'today', twice: 'yes' })] }, null, 1));
for (const s of stops) if (s.way) console.log(s.name, s.way.length, 'points', s.way[0].join(), '->', s.way.at(-1).join());
