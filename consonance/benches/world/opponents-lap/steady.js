'use strict';
/* The rule that stands in while none is given: a careful driver of nobody's. It keeps to the line, and to a speed every bend within its braking distance allows. Its use is to show that a track can be driven at all, and how a rule is written. */
const SIDE = [8, 20], GO = [6, 8], TOP = 60;   // m/s2 it takes a bend with (weakest, strongest) and brakes with, m/s it never passes
module.exports.make = (line, { skill }) => {
  const share = (skill + 1) / 2, corner = SIDE[0] + (SIDE[1] - SIDE[0]) * share, brake = GO[0] + (GO[1] - GO[0]) * share, cap = (m) => Math.min(TOP, Math.sqrt(corner / Math.max(Math.abs(line.bend(m)), 1e-6)));
  return ({ m, e, vl, vs, pull }) => {
    let allowed = cap(m); for (let d = 5, far = vl * vl / (2 * brake) + 20; d < far; d += 5) allowed = Math.min(allowed, Math.sqrt(cap(m + d) ** 2 + 2 * brake * d));
    return [vl * vl * line.bend(m) - 1.5 * e - 2.5 * vs - pull[0], Math.max(-2 * brake, Math.min(brake, allowed - vl)) - pull[1]];
  };
};
