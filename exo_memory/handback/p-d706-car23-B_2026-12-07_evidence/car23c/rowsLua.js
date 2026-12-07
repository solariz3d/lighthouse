'use strict';
// rowsLua.js (pane B, D706, section 9.2 P2): car23b's 17 passes as medians by row, and P1's fit, as a Lua chunk for the closed loop.
// Per row 140-370: each pass's mean over its frames at that row, then the median over the passes, of km/h, 211, 206, yaw and course
// rate and signed slip. The start at row 150: those medians, and the course's angle to the line from 206's rate (asin(d206/dt / V)).
// Numbers only.   node rowsLua.js <c23b.json> <c23b_fit.json> <out.lua>
const fs = require('fs');
const [jp, fp, out] = process.argv.slice(2);
const P = JSON.parse(fs.readFileSync(jp, 'utf8')), fit = JSON.parse(fs.readFileSync(fp, 'utf8'));
const med = (a) => { const b = [...a].sort((x, y) => x - y); const n = b.length; return n % 2 ? b[n >> 1] : (b[n / 2 - 1] + b[n / 2]) / 2; };
const keys = ['kmh', 'd', 'o', 'yaw', 'crs', 'slip'];
const M = {}; for (const k of keys) M[k] = {};
for (let r = 140; r <= 370; r++) {
  const per = {}; for (const k of keys) per[k] = [];
  for (const W of P) { const fr = W.filter((q) => q.r === r); if (!fr.length) continue; for (const k of keys) per[k].push(fr.reduce((a, q) => a + q[k], 0) / fr.length); }
  if (per.kmh.length) for (const k of keys) M[k][r] = med(per[k]);
}
// the course's angle to the line at row 150: each pass's d206/dt over rows 148-152, over V
const ang = [];
for (const W of P) { const a = W.find((q) => q.r >= 148), b = W.find((q) => q.r >= 152); if (a && b && b.t > a.t) ang.push(Math.asin(Math.max(-1, Math.min(1, ((b.o - a.o) / (b.t - a.t)) / (((a.kmh + b.kmh) / 2) / 3.6))))); }
const tl = (o) => '{ ' + Object.entries(o).map(([r, v]) => `[${r}] = ${v}`).join(', ') + ' }';
const s = `REC = { kmh = ${tl(M.kmh)}, d211 = ${tl(M.d)}, o = ${tl(M.o)}, yaw = ${tl(M.yaw)}, crs = ${tl(M.crs)}, slip = ${tl(M.slip)},\n`
  + `  start = { row = 150, o = ${M.o[150]}, a = ${med(ang)}, r = ${M.yaw[150]}, wc = ${M.crs[150]}, beta = ${M.slip[150]} },\n`
  + `  fit = { k = ${fit.k}, d = ${fit.d}, Ty = ${fit.Ty}, tc = ${fit.tc} }, n = ${P.length} }\n`;
fs.writeFileSync(out, s);
const f = (x) => (x >= 0 ? '+' : '') + x.toFixed(2);
console.log(`start at row 150: 206 ${f(M.o[150])} m, course angle ${f(med(ang) * 180 / Math.PI)} deg, yaw ${f(M.yaw[150])}, course ${f(M.crs[150])} rad/s, slip ${f(M.slip[150])} deg, ${M.kmh[150].toFixed(0)} km/h`);
console.log('median 206 at rows 160-360 by 10: ' + [160, 170, 180, 190, 200, 210, 220, 230, 240, 250, 260, 270, 280, 290, 300, 310, 320, 330, 340, 350, 360].map((r) => `${r} ${f(M.o[r])}`).join(', '));
console.log('median km/h at rows 150/250/300/330/350/365: ' + [150, 250, 300, 330, 350, 365].map((r) => M.kmh[r].toFixed(0)).join(' / '));
