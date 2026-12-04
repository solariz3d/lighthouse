// re-derive the six amended airtest cases (and the unamended neighbours) from t180_airpitch.lua's law, by hand-coded formulas
const D = 180 / Math.PI;
const hold = (a, r = 0) => Math.max(0, Math.min(1, 0.75 * (3.5 - a) - 0.2 * r));
function step(a, ruleB, d) { const uh = hold(a); let u = uh, gas = 0, why = 'hold';
  if (ruleB) { if (d > 2) { u = 1; why = 'b-press'; } else if (d < -2) { u = 0; gas = 1; why = 'b-gas'; } else why = 'b-neutral';
    if (a > 5.6 - 1.5 && u > uh) { u = uh; why += '-top'; } if (a < -1.6 + 1.5 && u < uh) { u = uh; why += '-floor'; } }
  return { gas, clutch: 1 - u ** 5, u, uRaw: 0.75 * (3.5 - a), why }; }
const alpha = (theta, vh, vy) => Math.atan2(vy, vh) * D - theta;
const rows = (x) => 151 - (x + 1);
const show = (name, x, theta, thR, vh, vy) => { const tH = rows(x) / vh, a = alpha(theta, vh, vy), rb = tH <= 0.4, d = theta + thR * tH;
  const s = step(a, rb, d); console.log(`${name}: T-hat ${tH.toFixed(4)} ruleB ${rb} d ${rb ? d.toFixed(2) : '-'} alpha ${a.toFixed(2)} u_raw ${s.uRaw.toFixed(3)} -> gas ${s.gas} clutch ${+s.clutch.toFixed(6)} (${s.why})`); };
show('G lip  ', 99, 0, 0, 80, 0);
for (const [th, vy] of [[3,0],[-6,0],[12,0],[-12,0],[0,15],[0,-15]]) show(`A th ${th} vy ${vy}`, 104, th, 0, 80, vy);
for (const [x, th, thR] of [[120,5,0],[120,-5,0],[120,1,0],[120,0,10],[120,0,-10],[117,5,0],[117,-5,0]]) show(`P x ${x} th ${th} thR ${thR}`, x, th, thR, 80, 0);
