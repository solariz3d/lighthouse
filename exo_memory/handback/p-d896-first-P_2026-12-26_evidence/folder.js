'use strict';
// folder.js <T-180 checkout> <land folder> <places folder> <out folder>: the whole world as a track folder the game can list and load, and the list of stops for the visit.
// The models are second names of the written files (hard links), so it takes no room. Everything else comes from the builder's own writers.
const fs = require('fs'), path = require('path');
const [checkout, land, places, out] = process.argv.slice(2).map((p) => path.resolve(p)), at = (f) => require(path.join(checkout, f));
const T = at('src/export/trackfiles.js'), W = at('tools/world-ac.cjs'), P = at('src/export/worldplace.js');
(async () => {
  const L = await W.openLand(), { PLAN } = await P.openWorld(), y = (x, z, up) => [x, +(L.at(x, z) + up).toFixed(2), z], to = path.join(out, 't180b_whole_world'); if (fs.existsSync(to)) throw new Error(to + ' is there already');
  for (const d of ['data', 'ui']) fs.mkdirSync(path.join(to, d), { recursive: true });
  const list = [['ground.kn5', land], ...fs.readdirSync(land).filter((f) => /^land_\d+\.kn5$/.test(f)).sort().map((f) => [f, land]), ...fs.readdirSync(places).filter((f) => /^place_\w+\.kn5$/.test(f)).sort().map((f) => [f, places])];
  for (const [f, d] of list) fs.linkSync(path.join(d, f), path.join(to, f)); fs.writeFileSync(path.join(to, 'models.ini'), T.modelsIni(list.map(([f]) => f)));
  // the flag that lets a script put the car far out; the car is a stock one, so no soft road
  fs.writeFileSync(path.join(to, 'data/surfaces.ini'), T.surfacesIni({ softCollision: false }) + '\n[_SCRIPTING_PHYSICS]\nALLOW_APPS=1\n');
  // the pad, as the ground file holds it: what the map, the outline and the count of pits are drawn from
  const pit = (n) => ({ type: 'dummy', name: 'AC_PIT_' + n, matrix: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 14, 1.5, 10 * n - 30, 1], children: [] }), pad = { type: 'mesh', name: '1ROAD_PAD', positions: new Float32Array([-20, 0, -60, 20, 0, -60, 20, 0, 60, -20, 0, 60]), indices: new Uint16Array([0, 2, 1, 0, 3, 2]), children: [] };
  const scene = { root: { type: 'dummy', name: 'root', matrix: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], children: [pad, pit(0), pit(1)] } }, m = T.mapParams(scene);
  fs.writeFileSync(path.join(to, 'data/map.ini'), T.mapIni(m)); fs.writeFileSync(path.join(to, 'map.png'), T.mapPng(scene, m)); fs.writeFileSync(path.join(to, 'ui/outline.png'), T.outlinePng(scene)); fs.writeFileSync(path.join(to, 'ui/preview.png'), T.previewPng(scene));
  fs.writeFileSync(path.join(to, 'ui/ui_track.json'), JSON.stringify(T.uiTrack(scene, { name: 'Whole World (first look)', description: 'The land and nine places, grey.', length: 120, width: 40, author: 't180-track-builder' }), null, 2));

  // the stops. near, middle and far versions are told apart by their names; what has one version only stays grey
  const single = [], near = '{ LAND_x?_floor_?, LAND_x?_wall_? }', ends = /_(floor|wall)_\d+$/; for (const [f, d] of list) if (/^land_/.test(f)) for (const q of W.readBack(path.join(d, f)).meshes) if (ends.test(q.name) && q.lodOut >= 20000) single.push(q.name);
  const paint = [{ what: 'near', find: near, rgb: [1, 0.05, 0.05] }, { what: 'middle', find: 'LAND_x?_far_?_2', rgb: [0.05, 0.8, 0.05] }, { what: 'far', find: '{ LAND_FAR_?, LAND_x?_far_?_4 }', rgb: [0.05, 0.15, 1] }, { what: 'one version', find: '{ ' + single.join(', ') + ' }', rgb: [0.5, 0.5, 0.5] }];
  const sun = PLAN.AREAS.solarfarm, all = PLAN.NAMES.map((n) => n + '_?'), hub = { eye: y(0, 0, 600), look: [sun.x, 0, sun.z] }, farm = { eye: y(sun.x + 700, sun.z + 500, 180), look: y(sun.x, sun.z, 0) }, worst = { eye: y(1280, 2240, 1.6), look: y(995, 1723, 5) }, land1 = { eye: y(-4160, 4480, 1.6), look: y(-2400, 3000, 10) }, out1 = [6900, 6900], edge = { eye: y(6890, 6880, 6), look: y(...out1, 0.8) };
  const stops = [{ name: 'pad-driver', car: null }, { name: 'pad-car', car: [0, 0.1, 20], eye: [6, 2.5, 12], look: [0, 0.8, 20] }, { name: 'air-hub', ...hub }, { name: 'air-solarfarm', ...farm }, { name: 'land-heaviest', ...land1 }, { name: 'all-heaviest', ...worst },
    { name: 'far-car', car: y(...out1, 0.5), ...edge }, { name: 'far-driver' }, { name: 'air-far-to-hub', eye: y(6900, 6900, 500), look: [0, 0, 0] },
    { name: 'all-heaviest-no-places', ...worst, hide: all }, { name: 'air-solarfarm-no-places', ...farm }, { name: 'no-near-air-hub', ...hub, hide: [near] }, { name: 'painted-air-hub', ...hub, show: [near], paint }, { name: 'painted-high', eye: [0, 5000, 0.1], look: [0, 0, 0], fov: 75 }, { name: 'painted-land', ...land1 }].map(({ car, ...s }) => (car ? { ...s, car } : s));
  fs.writeFileSync(path.join(out, 'stops.json'), JSON.stringify(stops, null, 1)); console.log(`${to}: ${list.length} models; ${single.length} pieces have one version; ${stops.length} stops`);
})().catch((e) => { console.error(e.stack); process.exitCode = 1; });
