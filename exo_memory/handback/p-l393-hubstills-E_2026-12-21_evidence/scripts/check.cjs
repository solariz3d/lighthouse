// L393 E scratch: the stills' check. node check.cjs <render.json> [expected pose count]
// Each pose: the camera held through the shot; the drawn camera on the director's own point and ray; the hub's ACES tone map; and against B's
// world_frame.json (as copied into render.json): position within 1 cm, direction within 0.01 deg, vfov within 0.001 deg. Exit 1 on any miss.
'use strict';
const fs = require('fs');
const R = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), want = +(process.argv[3] || 14);
const ACES = 4;   // three's ACESFilmicToneMapping
const bad = [], rows = [];
if (R.poses.length !== want) bad.push(`poses: ${R.poses.length}, want ${want}`);
if (R.errors && R.errors.length) bad.push(`page errors: ${R.errors.length}`);
for (const p of R.poses) {
  const miss = [];
  if (!p.held_through_shot) miss.push('camera moved during the shot');
  if (!(p.drawn_frames_before >= 30)) miss.push(`drawn ${p.drawn_frames_before} frames`);
  if (p.director_cam_off_m !== undefined && p.director_cam_off_m > 1e-4) miss.push(`drawn camera ${p.director_cam_off_m} m off the director's point`);
  if (p.hub.target_off_ray_m > 1e-3) miss.push(`target ${p.hub.target_off_ray_m} m off the drawn ray`);
  if (p.pose !== 'ground' && p.pose !== 'ground_must12_literal' && Math.abs(p.exposure - Math.pow(2, p.ev)) > 1e-6) miss.push(`exposure ${p.exposure}, want 2^${p.ev}`);
  const vs = p.vs_B;
  if (vs.pos_m > 0.01) miss.push(`B: position ${vs.pos_m} m`);
  if (vs.dir_deg > 0.01) miss.push(`B: direction ${vs.dir_deg} deg`);
  if (Math.abs(vs.vfov_deg) > 1e-3) miss.push(`B: vfov ${vs.vfov_deg} deg`);
  rows.push(`${miss.length ? 'DIFF' : 'SAME'} ${p.pose.padEnd(22)} pos ${p.hub.pos.map((x) => x.toFixed(4)).join(', ')}  vfov ${p.hub.vfov_deg.toFixed(4)}  vsB ${vs.pos_m} m ${vs.dir_deg} deg${p.ctx ? `  bay ${p.ctx.bay_deg} sun ${p.ctx.sun_deg}` : ''}${miss.length ? '  <- ' + miss.join('; ') : ''}`);
  if (miss.length) bad.push(`${p.pose}: ${miss.join('; ')}`);
}
if (R.world && R.world.toneMapping !== ACES) bad.push(`tone map ${R.world.toneMapping}, want ACESFilmic (${ACES})`);
console.log(rows.join('\n'));
console.log(bad.length ? `FAIL ${bad.length}` : `PASS ${R.poses.length} poses`);
process.exitCode = bad.length ? 1 : 0;
