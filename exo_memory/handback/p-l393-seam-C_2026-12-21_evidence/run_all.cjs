// run_all.cjs: builds every case with Blender (build_case.py), then reads its saved .blend back with measure.py (seam-b).
// Run under heavy-run. Writes out/build.json and out/measure.json, and a line per step to stdout.
'use strict';
const { spawnSync } = require('child_process');
const fs = require('fs'), path = require('path');

const BLENDER = 'C:/Program Files (x86)/Steam/steamapps/common/Blender/blender.exe';
const HERE = __dirname, OUT = path.join(HERE, 'out');
const CASES = [
  ['sheet', 0], ['sheet', 0.005], ['sheet', 0.05],          // the packet's three forms
  ['sheet', 0.0015], ['sheet', 0.0025],                     // either side of the rule's 2 mm 'on' distance (measure.js:30)
  ['step', 0.005], ['step', 0.05],                          // the crack planted as a rise, not in plan
  ['line', 0], ['line', 0.05],                              // the tools case's one straight wall, the other sides open
  ['box', 0], ['box', 0.005], ['box', 0.05],                // the tools case as built there: closed boxes
];
fs.mkdirSync(OUT, { recursive: true });
const MARK = '@@JSON@@';
const jsonOf = (s) => { const l = s.split(/\r?\n/).filter((x) => x.startsWith(MARK)); if (l.length !== 1) throw new Error(`expected one ${MARK} line, got ${l.length}`); return JSON.parse(l[0].slice(MARK.length)); };
function blender(args, tag) {
  const r = spawnSync(BLENDER, args, { encoding: 'utf8', windowsHide: true, timeout: 120000, maxBuffer: 64 << 20 });
  fs.writeFileSync(path.join(OUT, `${tag}.log`), `${r.stdout}\n--- stderr ---\n${r.stderr}`);
  if (r.status !== 0) throw new Error(`${tag}: blender exited ${r.status} ${r.error || ''}`);
  return jsonOf(r.stdout);
}
const build = [], measure = [];
for (const [shape, gap] of CASES) {
  const id = `${shape}_${(gap * 1000).toFixed(1)}mm`, blend = path.join(OUT, `${id}.blend`), glb = path.join(OUT, `${id}.glb`);
  const b = blender(['-b', '--factory-startup', '--python', path.join(HERE, 'build_case.py'), '--', '--shape', shape, '--gap', String(gap), '--blend', blend, '--glb', glb], `build_${id}`);
  if (!b.ok) throw new Error(`${id}: build not ok`);
  build.push({ id, ...b });
  const m = blender(['-b', '--factory-startup', blend, '--python', path.join(HERE, 'measure.py')], `measure_${id}`);
  measure.push({ id, ...m });
  const ab = m.pairs.find((p) => p.a === '1ROAD_tile_a' && p.b === '1ROAD_tile_b');
  console.log(`${id}: built; measure.py tile_a-tile_b min_gap_m ${ab ? ab.min_gap_m : 'n/a'}`);
}
fs.writeFileSync(path.join(OUT, 'build.json'), JSON.stringify(build, null, 1));
fs.writeFileSync(path.join(OUT, 'measure.json'), JSON.stringify(measure, null, 1));
console.log('done', build.length);
