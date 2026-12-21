// frame393.mjs <srcdir> <out.json>  (B, L393 frame node; read-only over copies of the hub's files at a named sha)
// <srcdir>/base/{ringlayout.mjs, idlecam.cjs, idleshots.cjs, solar_carpark.js, desert.js}, <srcdir>/l392/idleshots.cjs
// Every number is computed by the hub's own functions (ringlayout, idlecam.poseOf), or read by regex from the hub's source text: none is typed here,
// except the inputs named in `chosen_inputs` (the chosen bay, the sun bearing, the ground pose), each said why.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
const [, , SRC, OUT] = process.argv;
if (!SRC || !OUT) throw new Error('usage: frame393.mjs <srcdir> <out.json>');
const req = createRequire(import.meta.url);
const RL = await import(pathToFileURL(path.join(SRC, 'base', 'ringlayout.mjs')).href);
const IC = req(path.join(SRC, 'base', 'idlecam.cjs'));
const SH = { base: req(path.join(SRC, 'base', 'idleshots.cjs')), l392: req(path.join(SRC, 'l392', 'idleshots.cjs')) };
const sc = fs.readFileSync(path.join(SRC, 'base', 'solar_carpark.js'), 'utf8');
const de = fs.readFileSync(path.join(SRC, 'base', 'desert.js'), 'utf8');
const num = (src, name) => { const m = new RegExp(`\\b${name}\\s*=\\s*(-?[0-9.]+)`).exec(src); if (!m) throw new Error(`no ${name} in source`); return +m[1]; };
const K = { RING_MIN: num(sc, 'RING_MIN'), EDGE_OUT: num(sc, 'EDGE_OUT'), CEIL: num(sc, 'CEIL'), SLAB_T: num(sc, 'SLAB_T'),
  RAMP_RC: num(sc, 'RAMP_RC'), RAMP_LANE: num(sc, 'RAMP_LANE'), RAMP_UP: num(sc, 'RAMP_UP'), GROUND_Y: num(de, 'y0') };
const FTF = K.CEIL + K.SLAB_T;
const r4 = (x) => +x.toFixed(4), v4 = (a) => a.map(r4), v6 = (a) => a.map((x) => +x.toFixed(6)), D = 180 / Math.PI;
const rrOf = (N) => Math.max(RL.ringRadius(N), K.RING_MIN);   // solar_carpark.js:92
const halfOf = (N) => rrOf(N) + K.EDGE_OUT;                    // solar_carpark.js:94
const RI = K.RAMP_RC - K.RAMP_LANE / 2, RO = K.RAMP_RC + K.RAMP_LANE / 2 + K.RAMP_UP;   // solar_carpark.js:95
const rampM = { rin: RI, rout: RO - K.RAMP_UP, rc: (RI + RO - K.RAMP_UP) / 2 };          // :399 Ri..Rd, :414 rc = (rin + rout)/2
const info = (N) => ({ rr: +rrOf(N).toFixed(2), half: +halfOf(N).toFixed(2), helix: rrOf(N) - RO >= 6 ? RO : 0, ramp: rampM });   // :667 info()

// THE FRAME. hub: as the hub draws (metres, Y up, origin the ring's centre on the Showroom deck). must12: origin at ground level under the
// same centre: y_must12 = y_hub + showroom_deck_y. blender: Z up, (X, Y, Z) = (x, -z, y), the glTF importer's own turn.
const DECK_Y = { as_drawn_today: -K.GROUND_Y, four_level_default: 2 * FTF };
const SDY = DECK_Y.four_level_default;
const m12 = (p) => [p[0], p[1] + SDY, p[2]];
const bl = (p) => [p[0], -p[2], p[1]];
const pt = (hub) => ({ hub: v4(hub), must12: v4(m12(hub)), blender: v4(bl(m12(hub))) });
const dirOut = (d) => ({ hub: v6(d), blender: v6(bl(d)) });

function ring(N) {
  const rr = rrOf(N), slots = [];
  for (let i = 0; i < N; i++) {
    const phi = RL.slotPhi(i, N), f = RL.frameAt(phi, N, rr);
    const axis = [Math.sin(f.rotY), 0, Math.cos(f.rotY)];   // the slot's local +z in the world: a turn about y by t takes (0,0,1) to (sin t, 0, cos t)
    const cam = RL.toWorld(f, RL.CAM_LOCAL), tgt = RL.toWorld(f, RL.TARGET_LOCAL);
    slots.push({ i, phi_deg: r4(phi * D), centre: pt([f.x, 0, f.z]), rotY_deg: r4(f.rotY * D), heading_deg_blender_Z: r4(f.rotY * D),
      long_axis: dirOut(axis), hub_camera: { pos: pt(cam), target: pt(tgt) } });
  }
  return { N, ringRadius: r4(RL.ringRadius(N)), rr: r4(rr), half: r4(halfOf(N)), slab_side: r4(2 * halfOf(N)), helix: !!info(N).helix, slots };
}

const N_L = +process.env.N_L;
if (!Number.isFinite(N_L)) throw new Error('N_L (the car count on L) is not set');
const CH = 0, SUN = -Math.PI / 2;
function poses(table, N) {
  const m = IC.measuresOf(info(N)), ctx = { bay: Math.atan2(RL.frameAt(RL.slotPhi(CH, N), N, rrOf(N)).z, RL.frameAt(RL.slotPhi(CH, N), N, rrOf(N)).x), sun: SUN };
  return table.SHOTS.map((s, k) => {
    const ends = [0, 1].map((u) => { const p = IC.poseOf(s, u, ctx, m), at = IC.pointAt(s.look, u, ctx, m);
      return { u, pos: pt(p.pos), target: pt(at), dir: dirOut(p.dir), vfov_deg: r4(p.fov) }; });
    return { shot: k + 1, name: s.name, lens_mm: s.lens, refs: [...new Set([...s.cam, ...s.look].map((q) => q[0]))], ev: s.ev, evNight: s.evNight, ends };
  });
}
// the ground pose (chosen, see the hand-back): a car's eye on the ground, due south of the centre, 70 m past the slab's south edge
const groundPose = (N) => { const eyeM12 = 1.0, z = -(halfOf(N) + 70), pos = [0, eyeM12 - SDY, z], at = [0, 12 - SDY, 0];
  const d = [at[0] - pos[0], at[1] - pos[1], at[2] - pos[2]], l = Math.hypot(...d);
  return { pos: pt(pos), target: pt(at), dir: dirOut(d.map((x) => x / l)), lens_mm: 24, vfov_deg: r4(IC.vfov(24)) }; };

const out = {
  frame: {
    units: 'metres', up: 'Y (hub, must12); Z (blender)',
    origin_hub: 'the ring centre on the Showroom deck (ringlayout.frameAt; world.js:215 puts each slot group at y 0)',
    origin_must12: 'the same centre, at ground level: y_must12 = y_hub + showroom_deck_y',
    showroom_deck_y: { used_below: r4(SDY), as_drawn_today: r4(DECK_Y.as_drawn_today), four_level_default: r4(DECK_Y.four_level_default),
      why: 'as_drawn_today: the desert ground is at y -0.3 under the deck (desert.js y0). four_level_default: P1 at grade, the Showroom the third level, two floors of the hub\'s own floor-to-floor (CEIL + SLAB_T) under it. Floor-to-floor is not set (Must 11: measured from the jump jacks); change this one number and every must12 and blender y moves with it' },
    compass: 'north +z, south -z, west +x, east -x (daylight.js:6-7); in blender north is -Y, west +X',
    blender_from_must12: '(X, Y, Z) = (x, -z, y): the glTF importer\'s Y-up to Z-up turn; a heading rotY about +Y in the hub is the same angle about +Z in Blender',
    constants_read: { ...K, FTF: r4(FTF), ramp: { rin: rampM.rin, rout: rampM.rout, rc: rampM.rc, helix_outer: RO } },
  },
  ring: { N_on_L: N_L, by_N: [1, 2, 9, 10, N_L, 30].filter((n, i, a) => a.indexOf(n) === i).map(ring) },
  idle: { N: N_L, chosen_inputs: { chosen_bay: CH, sun_bearing_deg: SUN * D, why: 'bay 0 (slot 0, nearest +z); the sun at -90 deg is the noon sun by daylight.js place() and idlecam.js:97\'s own fallback' },
    base_b7b840924: poses(SH.base, N_L), l392_b_l392_pair: poses(SH.l392, N_L) },
  ground_pose: { N: N_L, ...groundPose(N_L) },
};
fs.writeFileSync(OUT, JSON.stringify(out, null, 1));
console.log(`wrote ${OUT}: rings for N ${out.ring.by_N.map((r) => r.N).join(', ')}; ${out.idle.base_b7b840924.length} + ${out.idle.l392_b_l392_pair.length} idle shots; deck y ${SDY}`);
