'use strict';
// build18.js (pane B, D706; the chair's 08:46:45Z order): car18 and car18b, his way at touchdown, each from car16 by exact anchors.
//   car18  = car16 + the landing recovery's steer held at 0 for the first LAND_STEER_HOLD_S (0.5 s) after touchdown. Brake as car16.
//   car18b = car18 + full gas and no brake for the first LAND_GAS_S (0.5 s) after touchdown, then to the recovery window's end
//            (LAND_REC_S, 2.0 s) the profile's brake rising at most LAND_BRAKE_RATE (0.5) per s from 0; the profile's own after it.
// Only data/script_opponent.lua changes. Each anchor must occur exactly once or the build refuses. Writes <out>/<car>/ (the car
// tree) and <out>/<car>.sha (sha256 and path of every file, sorted by path, LF; the car's tree sha is the sha256 of that list,
// as C's treesha.js). The list format is checked first by rebuilding car16.sha byte-equal from car16's tree.
//   node build18.js <car16 dir, holding the car folder> <car16.sha> <out dir>
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const [c16, c16sha, outDir] = process.argv.slice(2);
if (!c16 || !c16sha || !outDir) { console.error('usage: node build18.js <car16 dir> <car16.sha> <out dir>'); process.exit(2); }
const die = (m) => { console.error('REFUSED: ' + m); process.exit(1); };
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
function list(root) {
  const out = [];
  (function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else out.push(p); } })(root);
  return out.map((p) => [sha(fs.readFileSync(p)), path.relative(root, p).split(path.sep).join('/')])
    .sort((a, b) => (a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : 0)).map(([h, r]) => `${h}  ${r}`).join('\n') + '\n';
}
const want16 = fs.readFileSync(c16sha, 'utf8');
if (list(c16) !== want16) die('the list format does not rebuild car16.sha from car16, or car16 is not the car16 of that list');
if (sha(Buffer.from(want16)) !== 'ef0504b405a159448477cbfd0cabc1e4442f8d7d5a13fc8c45585af0e59840c6') die('car16.sha is not the registered car16 (ef0504b4...)');
const cars = fs.readdirSync(c16); if (cars.length !== 1) die('the car16 dir must hold one car folder');
const CAR = cars[0], SCRIPT = path.join(CAR, 'data', 'script_opponent.lua');
const once = (src, a, b, what) => {
  const n = src.split(a).length - 1; if (n !== 1) die(`${what}: anchor found ${n} times`);
  return src.replace(a, () => b);
};
const NL = '\r\n';
const EDITS = {
  car18: [
    ['the hold constant',
      'local LAND_STEER_RATE_OUT = 4.0     -- after the window, the rate at which it rejoins the line law\'s steer, per s' + NL,
      'local LAND_STEER_RATE_OUT = 4.0     -- after the window, the rate at which it rejoins the line law\'s steer, per s' + NL +
      'local LAND_STEER_HOLD_S = 0.5      -- (D706, car18) his way at touchdown: the recovery\'s steer is 0 for this long, then as above' + NL],
    ['the start line',
      '      ac.log(string.format(\'T-180 local AI: landing recovery from row %d: steer capped at %.2f, %.1f per s, for %.2f s\', i,' + NL +
      '        LAND_STEER_CAP, LAND_STEER_RATE, LAND_REC_S))' + NL,
      '      ac.log(string.format(\'T-180 local AI: landing recovery from row %d: steer capped at %.2f, %.1f per s, for %.2f s; held at 0 for the first %.2f s\', i,' + NL +
      '        LAND_STEER_CAP, LAND_STEER_RATE, LAND_REC_S, LAND_STEER_HOLD_S))' + NL],
    ['the held steer',
      '      local want = inWin and math.clamp(steer, -LAND_STEER_CAP, LAND_STEER_CAP) or steer' + NL,
      '      -- (D706, car18) his steer 0 at touchdown: the first LAND_STEER_HOLD_S the recovery asks 0 (out starts at 0, so it stays 0)' + NL +
      '      local want = r.t <= LAND_STEER_HOLD_S and 0 or inWin and math.clamp(steer, -LAND_STEER_CAP, LAND_STEER_CAP) or steer' + NL],
  ],
  car18b: [
    ['the pedal constants',
      'local LAND_STEER_HOLD_S = 0.5      -- (D706, car18) his way at touchdown: the recovery\'s steer is 0 for this long, then as above' + NL,
      'local LAND_STEER_HOLD_S = 0.5      -- (D706, car18) his way at touchdown: the recovery\'s steer is 0 for this long, then as above' + NL +
      'local LAND_GAS_S = 0.5             -- (D706, car18b) his way at touchdown: full gas and no brake for this long after it' + NL +
      'local LAND_BRAKE_RATE = 0.5        -- (D706, car18b) then, to LAND_REC_S, the profile\'s brake rises at most this per s from 0' + NL],
    ['the start line',
      '        LAND_STEER_CAP, LAND_STEER_RATE, LAND_REC_S, LAND_STEER_HOLD_S))' + NL,
      '        LAND_STEER_CAP, LAND_STEER_RATE, LAND_REC_S, LAND_STEER_HOLD_S) ..' + NL +
      '        string.format(\'; full gas, no brake for %.2f s, then the brake at most %.2f per s\', LAND_GAS_S, LAND_BRAKE_RATE))' + NL],
    ['the pedals',
      '    gas, brake = self:profilePedals(target, floor, dt)' + NL + '    self.groundGas, self.groundBrake = gas, brake' + NL,
      '    gas, brake = self:profilePedals(target, floor, dt)' + NL +
      '    -- (D706, car18b) his way at touchdown: no brake slam, the gas kept; then the profile\'s brake comes back ramped, not at once' + NL +
      '    if r and r.t <= LAND_GAS_S then gas, brake = 1, 0' + NL +
      '    elseif r and r.t <= LAND_REC_S then brake = math.min(brake, LAND_BRAKE_RATE * (r.t - LAND_GAS_S)) end' + NL +
      '    self.groundGas, self.groundBrake = gas, brake' + NL],
  ],
};
function build(from, name) {
  const dest = path.join(outDir, name);
  if (fs.existsSync(dest)) die('exists: ' + dest);
  fs.cpSync(from, dest, { recursive: true, errorOnExist: true, force: false });
  const f = path.join(dest, SCRIPT); let src = fs.readFileSync(f, 'utf8');
  for (const [what, a, b] of EDITS[name]) src = once(src, a, b, `${name} ${what}`);
  fs.writeFileSync(f, src);
  const l = list(dest); fs.writeFileSync(path.join(outDir, name + '.sha'), l);
  console.log(`${name}: script_opponent.lua ${sha(fs.readFileSync(f)).slice(0, 16)}; ${l.split('\n').length - 1} files; tree sha256 ${sha(Buffer.from(l))}`);
  return dest;
}
fs.mkdirSync(outDir, { recursive: true });
console.log(`car16: list rebuilt byte-equal (${want16.split('\n').length - 1} files), tree sha256 ef0504b4...`);
const d18 = build(c16, 'car18');
build(d18, 'car18b');
