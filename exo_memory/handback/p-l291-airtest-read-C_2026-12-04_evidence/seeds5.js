// seeds5.js (pane C, L291 read): B's five 'pitch' seeds from seeds_air.js, copied here by hand (needle, replacement), each applied
// to a copy of carout-pitch's 20_driver.lua (LF, as seeds_air writes it) in at/seed<k>/. Prints each needle's count first.
'use strict'; const fs = require('fs'), path = require('path');
const SRC = 'C:/consonance-scratch/b-l291/wt/driver/parts/carout-pitch';
const S = [
  ['ruleB 0.3', '  local ruleB = tHat <= AIR_RULE_B_S\n', '  local ruleB = tHat <= 0.3\n'],
  ['ruleB true', '  local ruleB = tHat <= AIR_RULE_B_S\n', '  local ruleB = true\n'],
  ['d without the rate', '(theta + thetaRate * tHat - a.slope)', '(theta - a.slope)'],
  ['brake with the press', '  local brake = 0\n', '  local brake = clutch < 1 and 1 or 0\n'],
  ['gas held at the lip', '  local gas, clutch, jet, why = AirPitch.step(alpha, a.alphaRate, ruleB, d)\n',
    '  local gas, clutch, jet, why = AirPitch.step(alpha, a.alphaRate, ruleB, d)\n  gas = self.groundGas or gas\n'],
];
const drv = fs.readFileSync(path.join(SRC, '20_driver.lua'), 'utf8').replace(/\r\n/g, '\n');
S.forEach(([name, a, b], k) => {
  const n = drv.split(a).length - 1; console.log(`seed${k + 1} ${name}: needle found ${n}`);
  const dst = path.join(__dirname, `seed${k + 1}`); fs.mkdirSync(dst, { recursive: true });
  for (const f of fs.readdirSync(SRC)) fs.copyFileSync(path.join(SRC, f), path.join(dst, f));
  if (n === 1) fs.writeFileSync(path.join(dst, '20_driver.lua'), drv.replace(a, b));
});
// where '  local brake = 0' sits
drv.split('\n').forEach((l, i) => { if (l === '  local brake = 0') console.log(`  local brake = 0 at 20_driver.lua:${i + 1}`); });
