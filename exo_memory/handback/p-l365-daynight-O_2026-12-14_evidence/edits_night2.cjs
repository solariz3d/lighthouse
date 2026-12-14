// O L365 stage 1b, round 2: hash seeds kept >= 0 (TSL hash reads its seed as a uint; a negative one saturates to 0), stars after dusk only
module.exports = [
  ["const band = (C, hmax, base, sd) => { const c = floor(az.mul(C / (2 * Math.PI)).add(sd));",
   "const band = (C, hmax, base, sd) => { const c0 = floor(az.mul(C / (2 * Math.PI)).add(sd)), c = c0.add(step(c0, float(-0.5)).mul(C));   // (L365 O) wrapped to >= 0: hash reads its seed as a uint, so a negative cell saturated to 0 and the south half's blocks were all one height"],
  ["const sc = floor(d.mul(300)), star = step(0.9975,", "const sc = floor(d.mul(300)).add(301), star = step(0.9975,"],
  [".mul(smoothstep(0.04, 0.3, el));\n", ".mul(smoothstep(0.04, 0.3, el)).mul(smoothstep(0.3, 0.05, uDay));   // every hash seed here kept >= 0; the stars out after dusk only\n"],
  ["hash(floor(az.mul(900)).add(floor(el.mul(700)).mul(977.0)))", "hash(floor(az.add(Math.PI).mul(900)).add(floor(el.mul(700)).add(800).mul(977.0)))"],
  ["const u = az.mul(C * 5 / (2 * Math.PI)), v = el.mul(rows), cell = floor(u).add(floor(v).mul(1013.0)).add(sd * 71);",
   "const u = az.add(Math.PI).mul(C * 5 / (2 * Math.PI)), v = el.mul(rows), cell = floor(u).add(floor(v).add(64).mul(1013.0)).add(sd * 71);"],
];
