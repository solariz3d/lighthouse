// candidate fixes, in arithmetic only: G3's stand-in gearbox at full gas (window W x 1.5), sweeping 0 -> his speed on every one of his
// rows of gear >= 3 (every 50th row); (a) the step-down never enters a gear his table never drives; (b) (a) plus: ask the next gear up
// once the engaged gear's step to it would leave the window. Prints counts and window ratios only.
const fs = require('fs'), path = require('path');
const [dataDir] = process.argv.slice(2);
const sec = (t, want) => { let s = null; const v = {}; for (const l of t.split(/\r?\n/)) { const h = l.match(/^\s*\[([^\]]+)\]/); if (h) { s = h[1]; continue; } const m = l.replace(/;.*$/, '').match(/^\s*([A-Z0-9_]+)\s*=\s*(-?[\d.]+)/); if (m && s === want) v[m[1]] = +m[2]; } return v; };
const rd = (n) => fs.readFileSync(path.join(dataDir, n), 'utf8');
const G = sec(rd('drivetrain.ini'), 'GEARS'), GB = sec(rd('drivetrain.ini'), 'GEARBOX'), E = sec(rd('engine.ini'), 'ENGINE_DATA'), T = sec(rd('tyres.ini'), 'REAR');
const r = [0, G.GEAR_1, G.GEAR_2, G.GEAR_3, G.GEAR_4, G.GEAR_5, G.GEAR_6].map(Math.abs), W = GB.VALID_SHIFT_RPM_WINDOW, LIM = E.LIMITER, WIN = W * (1 + GB.CONTROLS_WINDOW_GAIN * 1);
const rpm = (g, v) => v / T.RADIUS * r[g] * G.FINAL * 60 / (2 * Math.PI);
const ref = { gear: [], v: [] }; let hdr = false;
for (const l of rd('t180_tech_ref.txt').split(/\r?\n/)) { if (l.startsWith('row,delta')) { hdr = true; continue; } if (!hdr || !l) continue; const c = l.split(',').map(Number); ref.gear[c[0]] = c[4]; ref.v[c[0]] = c[5] / 3.6; }
const n = ref.gear.length - 1, low = {}; for (let i = 1; i <= n; i++) { const g = ref.gear[i]; if (low[g] === undefined || ref.v[i] < low[g]) low[g] = ref.v[i]; }
const lowest = Math.min(...Object.keys(low).map(Number));
const stepNow = (g, v) => { while (g > 1 && low[g] !== undefined && v < low[g]) g--; return g; };
const stepA = (g, v) => { while (g > lowest && low[g - 1] !== undefined && v < low[g]) g--; return g; };
const upAt = (g) => Math.min(LIM, 0.9 * WIN / (1 - r[g + 1] / r[g]));   // (b): the engaged gear's rpm at which its upshift still fits 0.9 of the window
const fitUp = (eng, v, top) => { let g = 1; while (g < top && rpm(g, v) >= upAt(g)) g++; return g; };   // the lowest gear not past its upshift rpm
for (const [name, ask] of [['now', (g, v) => stepNow(g, v)], ['(a)', (g, v) => stepA(g, v)], ['(a)+(b)', null]]) {
  let rows = 0, ended = 0, refusedRows = 0, worst = 0, overRev = 0;
  for (let i = 1; i <= n; i += 50) {
    if (ref.gear[i] < 3) continue; rows++;
    let eng = 6, refused = false;
    for (let kmh = 0; kmh <= ref.v[i] * 3.6; kmh += 2) {
      const v = kmh / 3.6;
      let a = ask ? ask(ref.gear[i], v) : Math.min(ref.gear[i], Math.max(stepA(ref.gear[i], v), fitUp(eng, v, ref.gear[i])));
      if (!ask && a > eng + 1) a = eng + 1;
      if (a !== eng) { const s = Math.abs(rpm(eng, v) - rpm(a, v)); worst = Math.max(worst, s / W); if (s <= WIN) eng = a; else refused = true; }
      if (rpm(eng, v) > LIM * 1.02) overRev++;
    }
    if (eng === ref.gear[i]) ended++; if (refused) refusedRows++;
  }
  process.stdout.write(`${name}: ${rows} of his rows swept; ended in his gear ${ended}; rows with a refused shift ${refusedRows}; largest step asked ${worst.toFixed(2)} windows (window at full gas ${(WIN / W).toFixed(2)}); sweep steps over the limiter ${overRev}\n`);
}
process.stdout.write(`his table drives gear ${lowest} up; the limiter speed of each gear over the floor of the next: ${[1, 2, 3, 4, 5].map((g) => (low[g + 1] ? (LIM / rpm(g, 1) / low[g + 1]).toFixed(2) : '-')).join(', ')}\n`);
