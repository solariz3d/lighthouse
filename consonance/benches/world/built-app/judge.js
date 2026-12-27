'use strict';
// What a recording of the built hub says: no browser here. rows: [ms, frame ms, at, making]; every frame of a flight, and of the rest only the long ones.
const r1 = (x) => Math.round(x * 10) / 10;
/** the first way out after a click: { off, took, frames, late: [{ at, ms, making }], longest } or null where the camera never set off */
function flight(rows, click, over = 25) {
  const i = rows.findIndex((r) => r[0] >= click && r[2] === 'out'); if (i < 0) return null; let k = i; while (k < rows.length && rows[k][2] === 'out') k++;
  const F = rows.slice(i, k), t = F[0][0]; const b = rows.slice(0, i).pop(); return { off: r1((t - click) / 1000), already: !!b && b[2] === 'out', took: r1((F[F.length - 1][0] - t) / 1000), frames: F.length, longest: r1(Math.max(...F.map((r) => r[1]))), late: F.filter((r) => r[1] > over).map((r) => ({ at: r1((r[0] - t) / 1000), ms: r1(r[1]), making: r[3] || '' })) };
}
/** the long steps from a to b, the longest first; what: the scripts the browser names for it, where it names any */
function steps(rows, a, b, long = []) {
  return rows.filter((r) => r[0] >= a && r[0] - r[1] <= b).sort((x, y) => y[1] - x[1]).map((r) => { const l = long.filter((e) => e[0] < r[0] && e[0] + e[1] > r[0] - r[1]).sort((x, y) => y[1] - x[1])[0]; return { t: r1(r[0] / 1000), ms: r1(r[1]), making: r[3] || '', what: l ? l[2] : '' }; });
}
/** which places are not in, and whether anything asked for each: asked is { name: who asked } */
function out(all, came, failed, asked) { return all.filter((n) => !(n in came) && !(n in failed)).map((n) => ({ name: n, asked: asked[n] || null })); }
/** who asks for each place: the hub, else a shot that ran, else one that did not, else the round place; `all` is the hub's own table */
function askers(all, ran) {
  const by = {}, put = (who, l) => { for (const n of l) by[n] = who; }; put('asked for only from the round place', all.protos); const shots = Object.entries(all.shots).filter(([, l]) => l);
  for (const [s, l] of shots) if (!ran.includes(s)) put('asked for by a shot that did not run: ' + s, l); for (const [s, l] of shots) if (ran.includes(s)) put('ASKED FOR by a shot that ran: ' + s, l); put('ASKED FOR by the hub', all.hub); return by;
}
module.exports = { flight, steps, out, askers };
