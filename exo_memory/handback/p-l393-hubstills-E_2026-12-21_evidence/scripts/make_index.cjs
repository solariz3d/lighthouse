// L393 E scratch: render.json -> poses.json and index.html (offline: relative PNGs, no script, no fetch). node make_index.cjs <render.json> <out dir> <base sha>
'use strict';
const fs = require('fs'), path = require('path');
const [, , RJ, OUTD, SHA] = process.argv;
if (!RJ || !OUTD || !SHA) { console.log('usage: node make_index.cjs <render.json> <out dir> <base sha>'); process.exit(2); }
const R = JSON.parse(fs.readFileSync(RJ, 'utf8'));
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const v3 = (a) => (a ? '(' + a.map((x) => (+x).toFixed(3)).join(', ') + ')' : '');
const poses = {
  what: 'the hub\'s own stills: every idle shot of idleshots.js at its start (u 0), and the ground pose, drawn by the hub\'s renderer and read back from W.camera',
  builder_sha: SHA, world: 'og (the Showroom)', n_cars: R.n_cars, chosen_slot: R.world.chosen, clock: R.date, room_info: R.world.info,
  standin: { size_m: { length: R.standin_m[0], width: R.standin_m[1], height: R.standin_m[2] }, note: 'every one of the N cars is this one plain grey box; no author\'s mesh is drawn' },
  image: { css: R.css, device_pixel_ratio: R.dpr, px: R.px, aspect: R.css[0] / R.css[1] },
  tone: { renderer_toneMapping: R.world.toneMapping, three_constant: 'ACESFilmicToneMapping = 4', exposure_base: R.world.exposureBefore, per_pose: 'base x 2^ev (the shot\'s own ev; the dip is left out)' },
  frames: {
    hub: 'metres, Y up, origin at the ring centre on the Showroom deck (world_frame.json frame.origin_hub)',
    must12: 'idle shots: hub y + 15.70 (world_frame.json showroom_deck_y.used_below). ground: hub y + 0.3 (the deck as drawn today) for "ground", + 15.70 for "ground_must12_literal"',
    blender: '(x, -z, y) of must12',
  },
  adapter: R.adapter,
  poses: R.poses.map((p) => ({ pose: p.pose, png: p.png, shot: p.shot, name: p.name, lens_mm: p.lens_mm, refs: p.refs, ev: p.ev, exposure: p.exposure,
    hub: p.hub, must12: p.must12, blender: p.blender, context: p.ctx, vs_world_frame: p.vs_B, held_through_shot: p.held_through_shot,
    chosen_car_in_png: p.car, reflection_in_png: p.reflection, nocar_png: fs.existsSync(path.join(OUTD, 'nocar', p.png)) ? 'nocar/' + p.png : null })),
  measure_note: 'chosen_car_in_png: the PNG against nocar/<pose>.png (every car hidden), luminance difference over 4 counted inside the chosen car box\'s screen rectangle. reflection_in_png: the same inside the strip under the car, within its mirror image\'s rectangle (p-l392-reflection-E\'s measure; there base read meanAbs 0.28-1.13, the fix 3.67-12.52)',
};
fs.writeFileSync(path.join(OUTD, 'poses.json'), JSON.stringify(poses, null, 1));
const cards = R.poses.map((p) => `<figure id="${esc(p.pose)}"><img src="${esc(p.png)}" alt="${esc(p.pose)}" loading="lazy">
<figcaption><b>${esc(p.pose)}</b>${p.name ? ' &middot; ' + esc(p.name) + ' &middot; ' + esc(p.lens_mm) + ' mm' : ''} &middot; ev ${esc(p.ev)} (exposure ${esc((+p.exposure).toFixed(3))})
<table><tr><th></th><th>position</th><th>target</th><th>vfov</th></tr>
<tr><td>hub</td><td>${v3(p.hub.pos)}</td><td>${v3(p.hub.target)}</td><td>${(+p.hub.vfov_deg).toFixed(4)}&deg;</td></tr>
<tr><td>must12</td><td>${v3(p.must12.pos)}</td><td>${v3(p.must12.target)}</td><td></td></tr>
<tr><td>world_frame.json</td><td>${v3(p.vs_B.B_pos_hub)} (hub)</td><td>${v3(p.vs_B.B_target_hub)} (hub)</td><td>${p.vs_B.B_vfov_deg !== undefined ? (+p.vs_B.B_vfov_deg).toFixed(4) + '&deg;' : ''}</td></tr></table>
against world_frame.json: ${esc(p.vs_B.pos_m)} m, ${esc(p.vs_B.dir_deg)}&deg;${p.ctx ? ` &middot; bay ${esc(p.ctx.bay_deg)}&deg;, sun ${esc(p.ctx.sun_deg)}&deg;` : ''}<br>
chosen car: ${p.car && p.car.behind_camera ? 'behind the camera' : `${esc(p.car.in_frame_share)} of its box in frame, ${esc(p.car.changed_share_of_in_frame)} of that changed by the car`} &middot; reflection strip: ${p.reflection && p.reflection.meanAbs !== undefined ? `meanAbs ${esc(p.reflection.meanAbs)}, ${esc(p.reflection.changed_share_of_in_frame)} changed` : esc(p.reflection ? p.reflection.strip : '')} ${fs.existsSync(path.join(OUTD, 'nocar', p.png)) ? ` &middot; <a href="nocar/${esc(p.png)}" style="color:#9cf">without the cars</a>` : ''}</figcaption></figure>`).join('\n');
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>The hub's own stills, idle poses and the ground pose</title>
<style>body{margin:0;background:#111;color:#ddd;font:14px/1.4 system-ui,sans-serif}header{padding:16px 20px}figure{margin:0 0 28px;padding:0 20px}img{width:100%;max-width:1600px;display:block}
figcaption{padding:6px 0;max-width:1600px}table{border-collapse:collapse;margin:4px 0}td,th{padding:2px 10px 2px 0;text-align:left;font-variant-numeric:tabular-nums}</style></head><body>
<header><h1>The hub's own stills</h1>
<p>Builder ${esc(SHA)}, world og (the Showroom), N ${esc(R.n_cars)} cars, slot ${esc(R.world.chosen)} chosen, clock ${esc(R.date)}. Every car is one plain grey box, ${esc(R.standin_m.join(' &times; '))} m (length, width, height): no author's mesh.
Each idle shot is drawn at its start (u 0) by the hub's own director, at its own ev, without the dip. The camera numbers are read back from the renderer. ${esc(R.px[0])} &times; ${esc(R.px[1])} px (16:9). Tone map: the hub's own (ACES filmic).</p>
<p>${R.poses.map((p) => `<a href="#${esc(p.pose)}" style="color:#9cf">${esc(p.pose)}</a>`).join(' &middot; ')}</p></header>
${cards}
</body></html>`;
fs.writeFileSync(path.join(OUTD, 'index.html'), html);
console.log('wrote poses.json and index.html,', R.poses.length, 'poses');
