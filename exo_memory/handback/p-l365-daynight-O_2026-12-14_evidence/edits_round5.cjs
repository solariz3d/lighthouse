// O L365 stage 1b, round 5: one seed per cell (a sum of the cell's coordinates repeated a seed along a curve: a dotted arc of stars, lines of windows)
module.exports = [
  ["const sc = floor(d.mul(300)).add(301), star = step(0.9975, hash(sc.x.add(sc.y.mul(311.7)).add(sc.z.mul(157.3)))).mul(hash(sc.x.mul(3.1).add(sc.z)).mul(1.4).add(0.2))",
   "const sc = floor(d.mul(300)).add(301), sid = sc.x.add(floor(hash(sc.y.add(sc.z.mul(613))).mul(16776000))), star = step(0.9975, hash(sid)).mul(hash(sid.add(7)).mul(1.4).add(0.2))"],
  ["hash(floor(az.add(Math.PI).mul(900)).add(floor(el.mul(700)).add(800).mul(977.0)))", "hash(floor(az.add(Math.PI).mul(900)).add(floor(el.mul(700)).add(800).mul(6007.0)))"],
  ["cell = floor(u).add(floor(v).add(64).mul(1013.0)).add(sd * 71);", "cell = floor(u).add(floor(v).add(64).mul(4099.0)).add(sd * 71);"],
];
