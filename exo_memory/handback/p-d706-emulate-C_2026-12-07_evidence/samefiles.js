// samefiles.js (pane C, D706 emulate): which installed cars carry the copy's physics files byte-equal. Prints counts only, never a folder name.
// usage: node samefiles.js <copy data dir> <AC cars dir>
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const [copy, cars] = process.argv.slice(2), files = ['tyres.ini', 'tire_lat_curve.lut', 'tire_long_curve.lut', 'power.lut', 'drivetrain.ini', 'brakes.ini', 'car.ini', 'engine.ini', 'aero.ini', 'suspensions.ini', 'script.lua', 'script_wheelsteerctrlr.lua', 'steering_mult_options.lut'];
const h = (p) => { try { return crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex'); } catch { return null; } };
const want = Object.fromEntries(files.map((f) => [f, h(path.join(copy, f))]));
let best = { n: -1 }, withData = 0, acd = 0;
for (const c of fs.readdirSync(cars)) { const d = path.join(cars, c, 'data'); if (fs.existsSync(path.join(cars, c, 'data.acd'))) acd++; if (!fs.existsSync(d)) continue; withData++;
  const eq = files.filter((f) => want[f] && h(path.join(d, f)) === want[f]); if (eq.length > best.n && c !== path.basename(path.dirname(copy))) best = { n: eq.length, eq, ne: files.filter((f) => !eq.includes(f)), self: false }; }
console.log(`cars with a data folder: ${withData}; with data.acd: ${acd}; best match carries ${best.n} of ${files.length} byte-equal; not equal: ${best.ne.join(', ') || 'none'}`);
