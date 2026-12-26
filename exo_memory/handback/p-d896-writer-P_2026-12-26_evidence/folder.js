'use strict';
// folder.js <T-180 checkout> <folder that tools/world-ac.cjs --world wrote> <out folder>: that world as a track folder the game can list and load, and the stops for one visit.
// The models are second names of the written files (hard links), so it takes no room.
const fs = require('fs'), path = require('path');
const [checkout, from, out] = process.argv.slice(2).map((p) => path.resolve(p)), at = (f) => require(path.join(checkout, f)), T = at('src/export/trackfiles.js'), W = at('tools/world-ac.cjs'), P = at('src/export/worldplace.js');
(async () => {
  const L = await W.openLand(), { PLAN } = await P.openWorld(), STOPS = await import('file:///' + path.join(checkout, 'app/home/world/areas/stops/index.js').replace(/\\/g, '/')), y = (x, z, up) => [x, +(L.at(x, z) + up).toFixed(2), z], to = path.join(out, 't180b_all_world'); if (fs.existsSync(to)) throw new Error(to + ' is there already');
  const files = fs.readFileSync(path.join(from, 'models.ini'), 'utf8').match(/^FILE=.*$/gm).map((l) => l.slice(5).trim()), start = JSON.parse(fs.readFileSync(path.join(from, 'start.json'), 'utf8'));
  for (const d of ['data', 'ui']) fs.mkdirSync(path.join(to, d), { recursive: true }); for (const f of files) fs.linkSync(path.join(from, f), path.join(to, f)); fs.copyFileSync(path.join(from, 'models.ini'), path.join(to, 'models.ini'));
  fs.writeFileSync(path.join(to, 'data/surfaces.ini'), T.surfacesIni({ softCollision: false }) + '\n[_SCRIPTING_PHYSICS]\nALLOW_APPS=1\n');
  // the map and the pictures of the list are drawn from a stretch of the drive by the start: 60 m by 8
  const { x, y: h, z, ux, uz } = start, c = (a, b) => [x + a * ux + b * uz, h, z + a * uz - b * ux], pit = (n) => ({ type: 'dummy', name: 'AC_PIT_' + n, matrix: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, ...c(-40 + 10 * n, 1.6).map((v, i) => v + (i === 1 ? 1.5 : 0)), 1], children: [] }), road = { type: 'mesh', name: '1ROAD_DRIVE', positions: new Float32Array([...c(-30, -4), ...c(-30, 4), ...c(30, 4), ...c(30, -4)]), indices: new Uint16Array([0, 1, 2, 0, 2, 3]), children: [] };
  const scene = { root: { type: 'dummy', name: 'root', matrix: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], children: [road, pit(0), pit(1)] } }, m = T.mapParams(scene);
  fs.writeFileSync(path.join(to, 'data/map.ini'), T.mapIni(m)); fs.writeFileSync(path.join(to, 'map.png'), T.mapPng(scene, m)); fs.writeFileSync(path.join(to, 'ui/outline.png'), T.outlinePng(scene)); fs.writeFileSync(path.join(to, 'ui/preview.png'), T.previewPng(scene));
  fs.writeFileSync(path.join(to, 'ui/ui_track.json'), JSON.stringify(T.uiTrack(scene, { name: 'All of the world (first look)', description: 'The land, the hub, the roads, every place, in plain colours.', length: 60, width: 8, author: 't180-track-builder' }), null, 2));
  const all = { ...PLAN.AREAS, ...PLAN.BESIDE, ...STOPS.STOPS }, by = (n, d, up) => { const p = all[n], r = Math.hypot(p.x, p.z) || 1; return { name: 'place-' + n.replace(/_/g, '-'), eye: y(p.x - p.x / r * d, p.z - p.z / r * d, up), look: [p.x, p.y + 5, p.z] }; };
  const stops = [{ name: 'start-driver' }, { name: 'start-car', eye: [x - 9 * ux + 4 * uz, h + 2.5, z - 9 * uz - 4 * ux], look: [x, h + 0.8, z] }, { name: 'start-to-hub', eye: [x, h + 6, z], look: [0, 6, 0] }, { name: 'in-the-hub', eye: [0, 2, 0], look: [x, 3, z] }, { name: 'air-hub', eye: y(-160, 120, 110), look: [0, 5, 0] }, { name: 'air-all', eye: y(0, 0, 900), look: [4000, 0, 4000] },
    by('town_streets', 260, 60), by('circuit', 420, 140), by('loop_bridge', 160, 40), by('dam', 500, 120), by('solartower', 700, 160), by('solarfarm', 500, 120), by('farms', 500, 120), by('grandstand', 300, 60), by('cave', 160, 20), by('drift', 200, 60)].filter((s) => s);
  fs.writeFileSync(path.join(out, 'stops_all.json'), JSON.stringify(stops, null, 1)); console.log(`${to}: ${files.length} models; ${stops.length} stops`); process.exit(0);
})().catch((e) => { console.error(e.stack); process.exit(1); });
