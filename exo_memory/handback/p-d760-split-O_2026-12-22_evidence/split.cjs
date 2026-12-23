// node split.cjs <base solar_carpark.js> <app/home/world dir> : moves the room's lines into hub/*.js. Code lines are taken as they are; only the seams
// (imports, function heads, what each part hands back) are written here. Comments that are fit for the record only are replaced by NOTE below.
'use strict';
const fs = require('fs'), path = require('path');
const [SRC, WORLD] = process.argv.slice(2), text = fs.readFileSync(SRC, 'utf8'), EOL = text.includes('\r\n') ? '\r\n' : '\n';
const all = text.replace(/\r\n/g, '\n').split('\n'), used = new Set();
const at = (n) => (n <= 81 ? n : n <= 466 ? n + 3 : n === 467 ? n + 7 : n + 8);   // the numbers below are an older copy's; at() is this copy's line
const L = (a0, b0 = a0) => { const a = at(a0), b = at(b0), o = []; for (let i = a; i <= b; i++) { used.add(i); o.push(all[i - 1]); } return o.join('\n'); };
const sub = (s, ...pairs) => { for (let i = 0; i < pairs.length; i += 2) { const n = s.split(pairs[i]).length - 1; if (n !== 1) throw new Error(`seam found ${n} times: ${pairs[i]}`); s = s.replace(pairs[i], () => pairs[i + 1]); } return s; };
const THREE_ = `import * as THREE from '../../../vendor/three/build/three.webgpu.js';`, TSL_ = `import * as TSL from '../../../vendor/three/build/three.tsl.js';`;
const MERGE_ = `import { mergeGeometries } from '../../../vendor/three/addons/utils/BufferGeometryUtils.js';`;
const out = {};

// ---------------------------------------------------------------- sun.js
out['hub/sun.js'] = [`// app/home/world/hub/sun.js: THE SUN IN THE ROOM. Where his clock puts it, what it lights, the air it lights on the way, and the light on a surface.
//
//   createSun(ctx, S, solids)   S the room's sizes (solar_carpark.js roomSizes); solids what the maps are baked from, seen from above:
//                               { cols [x, z], fins [x, z, runs along x], trees [x, z], tTrees Vector3, planters [x, z, half x, half z, turn], L the leaves,
//                               WELL the well bed's radius }
//
// What it returns, for any part of the hub that shades itself (all TSL nodes; a moving sun changes their values and never a shader):
//   toSun        the direction toward the sun (vec3)            sunCol     the sun's colour now, black when it is down (vec3)
//   uAmb         the sky light in the core (float)              uFill      the leaves' share of the room's fill (float)
//   uDay         1 by day, 0 by night (float)                   uSunUp     1 while the sun is up (float)
//   sunVis(P, plants = true)    0..1, whether P is in the sun: inside this room only. It is 0 above the opening's top (EDGE_B, 6.5 m), so a surface
//                               outside or on the roof needs a test of its own
//   air(P)       the light the air scatters between the eye and P (add it last)
//   skyLight(P, N), bounce(P, N), aoAt(P)   the sky's share, the sunlit floor's warm share, and the dark at the foot of things
//   facing(P)    the surface's normal, turned to the eye        lightOf(albedo, P, N)   all of the light on a surface but the air
//   haze(col, P) the room's fade with distance                  shade(albedo(P, N), withAir = true)   a whole colorNode
//   mapUV(P), visTex   the floor map (r the sun, g the floor's AO, b the bounce, a the planters' low shade)
// and, for the room itself: start(), backdrop(), follow(desert), desertSun(), apply(), keep(), carLight(i), clock(), sunTo(), rebake(), info(), digest(), baked(), bayVis().
${THREE_}
${TSL_}
import '../themes/daylight.js';      // self.T180Daylight
import '../themes/solar_bake.js';    // self.T180SolarBake
import { frameAt, slotPhi } from '../ringlayout.js';
const { Fn, Loop, uniform, float, vec2, vec3, cameraPosition, normalize, normalWorld, positionWorld, dot, abs, fract, floor, length,
  smoothstep, mix, pow, texture, hash, atan, positionWorldDirection, exp, max, min, select, screenCoordinate,
  interleavedGradientNoise, step } = TSL;
`, `// daylight.js lightAt puts the sun where his clock says; OLD_SUN is the fixed low sun of the first build, for W.solar.sunTo's pixel compare`,
L(54, 62), L(78, 80), L(87, 88), `// 1 below a, 0 above b
export const fallTo = (a, b, x) => float(1).sub(smoothstep(a, b, x));
`, `export function createSun(ctx, S, solids) {
  const { scene, N, W } = ctx, { rr, HALF, S2, HR, helix, CEIL, EDGE_B, PAR_H, COL_W, FIN_W, FIN_D } = S, { cols, fins, trees, tTrees, planters, L, WELL } = solids;`,
L(99, 103), '', L(260, 282), L(284, 314), '', L(560, 565), L(566, 573),
`  // the sun on the car added and the sky applied, for the clock now
  const start = () => { scene.add(sun, sun.target); applyDir(travel); applySky(sky); };`,
L(575, 575), sub(L(576, 576), '  scene.backgroundNode = Fn(() => {', '  const backdrop = () => Fn(() => {'), L(577, 601), '', L(623, 662),
sub(L(664, 664), '    sunTo: (t) => {', '  const sunTo = (t) => {', 'return setClock(clockOver); },', 'return setClock(clockOver); };'),
sub(L(665, 666), '    digest: () => {', '  const digest = () => {', 'baking: !!baking }; },', 'baking: !!baking }; };'),
sub(L(668, 668), '      bake: {', '  const baked = () => ({', 'toFixed(2) }, bayVis: bayV.map((v) => +v.toFixed(2)), sky: skyInfo() }) };', 'toFixed(2) });'),
`  return { toSun, sunCol, uAmb, uFill, uDay, uSunUp, sunVis, air, openAt, skyLight, bounce, aoAt, facing, lightOf, haze, shade, mapUV, visTex,
    start, backdrop, keep, clock: setClock, sunTo, rebake, info: skyInfo, digest, baked, bayVis: () => bayV.map((v) => +v.toFixed(2)),
    apply: () => applySky(sky),
    follow: (d) => { desert = d; },   // the desert, told the sun with every applySky from now on
    desertSun: () => (sunOver ? sunOver.clone().negate() : new THREE.Vector3(...sky.toSun)),
    carLight: (i) => { sun.intensity = SUN_CAR * uSunUp.value * (0.25 + 0.75 * (bayV[i] || 0)); } };
}
`].join('\n');

// ---------------------------------------------------------------- materials.js
out['hub/materials.js'] = [`// app/home/world/hub/materials.js: WHAT THE HUB IS MADE OF. createMaterials(sun) -> mats, the one object every part of the hub is given.
//
// Ready materials (each call makes a new one; share it between meshes that look the same):
//   mats.concreteMat(uvOf, k = 1, withAir = true)   board-formed concrete. uvOf(P, N) -> [along, up] in metres; mats.byFace is the one for upright walls;
//                                                   k scales its brightness
//   mats.columnMat()      the same concrete with the worn painted guard band at the foot
//   mats.soffitMat(hole)  ply-formed concrete for a ceiling, cut away inside radius hole (0: no hole)
//   mats.steelMat()       dark painted steel
//   mats.soilMat()        planter soil
//   mats.barkMat()        trunks and branches
//   mats.mat(albedo(P, N), withAir = true)          any colour of your own under the room's light
//   mats.basic()          a bare double-sided material: set its colorNode, and light it yourself
// Patterns, as nodes that return a colour (u, v in metres):
//   mats.concrete(u, v)   boards 0.3 m, grain, tie-holes, streaks          mats.formply(u, v)   2.4 x 1.2 m plywood sheets, seams, cone holes
// The light they stand in, straight from sun.js (what each is: its header):
//   mats.sun              all of it; and by name: toSun, sunCol, uAmb, uDay, uSunUp, haze(col, P)
// The room's light (mat, concreteMat and the rest) is for surfaces under the soffit: sun.js sunVis is 0 above 6.5 m. On the roof and outside, use basic()
// with concrete(), toSun, sunCol, uAmb, uDay and haze().
// strip(geometry)         one set of attributes (position, normal; no index), so any geometries can be merged
${THREE_}
${TSL_}
import { fallTo } from './sun.js';
const { Fn, If, Discard, float, vec2, vec3, positionWorld, abs, fract, floor, length, smoothstep, mix, hash, mx_noise_float, min, select, step } = TSL;
`, sub(L(85), 'const strip', 'export const strip'), '', `export function createMaterials(sun) {
  const { shade } = sun;`, L(316, 343),
`  // the soffit: ply-formed, open over the ramp`,
sub(L(347), '  { const m =', '  const soffitMat = (hole) => { const m =').replace(/$/, ''), sub(L(348), 'const soffit = new THREE.PlaneGeometry(S2 + 1.2, S2 + 1.2, 1, 1).rotateX(Math.PI / 2).translate(0, CEIL, 0), cut', 'const cut'),
L(349), '    return m; };', sub(L(368), '    const band', '  const band'),
sub(L(369), '    room.add(new THREE.Mesh(mergeGeometries(geos.map(strip), false), mat(', '  const columnMat = () => mat(', 'band(P).mul(0.8)); }))); }', 'band(P).mul(0.8)); });'),
sub(L(382), '    room.add(new THREE.Mesh(onEdges(soil), mat(', '  const soilMat = () => mat(', ', false)));', ', false);'),
sub(L(393), '    room.add(new THREE.Mesh(mergeGeometries(trunks, false), mat(', '  const barkMat = () => mat(', ', false))); }', ', false);'),
sub(L(445), '  const steel = mat(', '  const steelMat = () => mat('),
`  const { toSun, sunCol, uAmb, uDay, uSunUp, haze } = sun;
  return { concrete, formply, basic, mat, concreteMat, byFace, soffitMat, columnMat, soilMat, barkMat, steelMat, sun, toSun, sunCol, uAmb, uDay, uSunUp, haze };
}
`].join('\n');

// ---------------------------------------------------------------- garden.js
const leafHead = `  // ---- the leaves: one instanced card each, cut to its kind's outline in the shader ----`;
out['hub/garden.js'] = [`// app/home/world/hub/garden.js: THE GREEN: planters, small trees, shrubs, grass and vines, every leaf an instance.
//
//   const g = plant(ctx, S, cols)   places everything (no material yet: the sun's maps are baked from the leaves first). S the room's sizes, cols the
//                                   columns [x, z]. One seeded random runs through it in order, so a change early in it moves every leaf after it.
//     g.L                           a row per leaf (its fields: below); g.trees, g.tTrees, g.planters, g.wellTrees, g.WELL, g.WH where the solid parts stand
//   g.buildBeds(room, mats)         soil, planter boxes, trunks
//   g.buildWell(room, mats)         the soil of the bed inside the ramp (its wall is the ramp's)
//   g.buildLeaves(room, mats)       the leaves
${THREE_}
${TSL_}
${MERGE_}
import { frameAt, slotPhi, toWorld, CAM_LOCAL } from '../ringlayout.js';
import { fallTo } from './sun.js';
import { strip } from './materials.js';
const { Fn, If, Discard, float, vec2, vec3, uv, positionWorld, cameraPosition, normalize, dot, abs, fract, sin, length,
  smoothstep, mix, pow, hash, max, min, select, attribute, step, fwidth } = TSL;
`, L(71, 74), L(83), '', `export function plant(ctx, S, cols) {
  const { N } = ctx, { rr, HALF, S2, GRID, RI, HR, helix, a0R, rampY, nFin, finP, EDGES, onEdges, CEIL, EDGE_B, PAR_H, COL_W, RAMP_UP } = S;`,
L(105), '', L(127, 258), '', `  // ---- the beds and the wood ----`, `  const buildBeds = (room, mats) => {`, L(381), `    room.add(new THREE.Mesh(onEdges(soil), mats.soilMat()));`,
L(383, 384), sub(L(385), 'false),', 'false), mats.soilMat()));'), sub(L(387), 'concreteMat(byFace)', 'mats.concreteMat(mats.byFace)'), L(388, 392),
`    room.add(new THREE.Mesh(mergeGeometries(trunks, false), mats.barkMat())); };`,
sub(L(428), '    room.add(', '  const buildWell = (room, mats) => room.add(', 'translate(0, WH - 0.06, 0),', 'translate(0, WH - 0.06, 0), mats.soilMat()));   // its soil, as the planters\''),
'', L(519), `  const buildLeaves = (room, mats) => { const { sun, basic } = mats, { sunVis, facing, haze, skyLight, bounce, sunCol, toSun, uFill } = sun;`,
sub(L(520), '  { const geo', '    const geo'), L(521, 557), sub(L(558), 'room.add(im); }', 'room.add(im); };'),
`  return { L, trees, tTrees, planters, wellTrees, WELL, WH, buildBeds, buildWell, buildLeaves };
}
`].join('\n'); used.add(at(386)); used.add(at(429));

// ---------------------------------------------------------------- floor.js
out['hub/floor.js'] = [`// app/home/world/hub/floor.js: THE FLOOR. layFloor(ctx, S, mats, rigL) finds og's floor in the scene and lays it again as this deck's concrete: its slab
// joints, painted stalls, stains and moss, in the sun and its bounce; rigL is og's bay light set (bays.js returns it), whose sheen it keeps.
${THREE_}
${TSL_}
import { fallTo } from './sun.js';
const { Fn, float, vec3, positionWorld, abs, fract, floor, smoothstep, mix, texture, hash, mx_noise_float, max, min, select, step, fwidth, lights: lightsOf } = TSL;
`, L(75, 77), '', `export function layFloor(ctx, S, mats, rigL) {
  const { scene } = ctx, { rr, HALF, S2 } = S, { haze, lightOf, air, visTex, mapUV } = mats.sun;`, L(488, 517), '}', ''].join('\n');

// ---------------------------------------------------------------- bays.js
out['hub/bays.js'] = [`// app/home/world/hub/bays.js: THE BAYS. dressBays(ctx, S, mats, room, w) hides og's own fixtures and dresses every slot of its ring (w, og's world) as this
// building's bay: the light bars' hung frame, the blades' masts, the plinth with its lit groove, the steel turntable. Returns og's bay lights, recoloured.
${THREE_}
${TSL_}
${MERGE_}
import { buildSlot, R as TT_R, H as TT_H } from '../ringlayout.js';
import { fallTo } from './sun.js';
import { strip } from './materials.js';
const { Fn, float, vec3, positionWorld, normalize, normalWorld, abs, fract, length, smoothstep, mix, mx_noise_float, atan, max, min, step, positionLocal, dot, pow, normalView, positionViewDirection, lights: lightsOf } = TSL;
`, L(81), all.slice(81, 84).map((x, i) => { used.add(82 + i); return x; }).join('\n'), '', `export function dressBays(ctx, S, mats, room, w) {
  const { scene } = ctx, { CEIL } = S, { concrete, sun: { haze, lightOf } } = mats;`, L(432, 444), `  const steel = mats.steelMat();`, L(446, 486), `  return rigL;
}
`].join('\n');

// ---------------------------------------------------------------- solar_carpark.js
out['themes/solar_carpark.js'] = [`// app/home/world/themes/solar_carpark.js: THE SHOWROOM (world.js WORLDS 'og'), one world of <t180-world> (world.js): an open concrete car park, planted, with the
// desert round it. This file is the world's entry: the room's sizes, its structure (soffit, beams, columns, edges, the ramp), and the order in which the
// parts are put together. The parts are in ../hub/:
//   materials.js  concrete, steel, soil and the rest, under plain names        sun.js     the sun by his clock, its maps, the air, the light on a surface
//   garden.js     planters, trees, leaves, vines                                floor.js   the floor
//   bays.js       the fixtures round each car
// THE RING'S WORKINGS ARE og.js's, by import: og.build makes the turntables, the fixtures, the one bay light set, the glide and the SSR post, and this world
// is built round it; og still switches the bays' lights. All made in code (no downloaded model, picture or texture).
// THE PAINT REFLECTS THE ROOM: its environment is one capture of this room from inside, taken at the open, at ENV; its share follows the day.
// W.solar (the measuring surface, for the stills): view('wide' | 'close' | null) moves the camera off the glide's place; info() the room's sizes and its
// sky; clock(date | null) sets the clock by hand (also ?solarClock=<date> at the open) and bakes at once; rebake() makes the worker's bake and crossfade now;
// sunTo([x, y, z] | null) sets the sun's travel by hand (the old fixed sun, for a pixel compare); digest() a hash of the sun's maps.`,
L(32, 36), `import { createSun } from '../hub/sun.js';
import { createMaterials, strip } from '../hub/materials.js';
import { plant, SAMPLES } from '../hub/garden.js';
import { dressBays } from '../hub/bays.js';
import { layFloor } from '../hub/floor.js';
import { ringRadius, frameAt, slotPhi, toWorld, CAM_LOCAL, TARGET_LOCAL } from '../ringlayout.js';
const { atan, length, vec4 } = TSL;
export { OLD_SUN } from '../hub/sun.js';`, '', L(44, 51), L(63, 70), '',
`// the room's sizes for n cars, given to every part as S
function roomSizes(N) {`, L(92), L(94, 98), sub(L(107), '  // ---- ', '  // ', ' ----', ''), L(108, 112),
sub(L(124), ', fins = [];', ';'),
`  const hole = helix ? HR + 0.7 : 0;   // the soffit's, over the ramp
  return { rr, HALF, S2, GRID, RI, RO, HR, helix, a0R, rampY, EDGES, onEdges, nFin, finP, hole, CEIL, EDGE_B, SLAB_T, PAR_H, COL_W, FIN_W, FIN_D, FTF, RAMP_UP };
}
`, L(90, 91), `  const S = roomSizes(N), { rr, HALF, S2, GRID, RO, RI, HR, helix, a0R, rampY, EDGES, onEdges, nFin, finP, hole } = S;`,
L(93), L(104), '', L(114, 123), `  const fins = [];`, L(125), '', `  // ---- the planting is placed first: the sun's maps are baked from it, and every material is lit by the sun ----
  const garden = plant(ctx, S, cols), { WELL, WH } = garden;
  const sun = createSun(ctx, S, { cols, fins, ...garden }), mats = createMaterials(sun), { concreteMat, byFace } = mats;`, '',
L(345), sub(L(350) , '    room.add(new THREE.Mesh(soffit, m)); }', '  room.add(new THREE.Mesh(new THREE.PlaneGeometry(S2 + 1.2, S2 + 1.2, 1, 1).rotateX(Math.PI / 2).translate(0, CEIL, 0), mats.soffitMat(hole)));'),
L(351, 367), `    room.add(new THREE.Mesh(mergeGeometries(geos.map(strip), false), mats.columnMat())); }`, '',
L(371, 379), L(380) + ' }', `  garden.buildBeds(room, mats);`, '', L(395, 427), `    garden.buildWell(room, mats);`, L(430), '',
`  const rigL = dressBays(ctx, S, mats, room, w);   // og's bay lights, in this room's colours
  layFloor(ctx, S, mats, rigL);
  garden.buildLeaves(room, mats);
  sun.start();
  scene.backgroundNode = sun.backdrop();`,
L(602), sub(L(603), 'desert = await', 'const desert = await', 'sunOver ? sunOver.clone().negate() : new THREE.Vector3(...sky.toSun)', 'sun.desertSun()'), `  sun.follow(desert);`, L(604, 618),
sub(L(619), 'applySky(sky);', 'sun.apply();'), '', L(621, 622),
sub(L(663), 'clock: setClock, rebake, sky: skyInfo,', 'clock: sun.clock, rebake: sun.rebake, sky: sun.info, sunTo: sun.sunTo, digest: sun.digest,'),
sub(L(667), 'planters: planters.length, leaves: L.length,', 'planters: garden.planters.length, leaves: garden.L.length,') + `
      bake: sun.baked(), bayVis: sun.bayVis(), sky: sun.info() }) };   // bake: what the bakes were sized to (the room's own)`,
L(669), sub(L(670), 'keep();', 'sun.keep();'), sub(L(671), 'sun.intensity = SUN_CAR * uSunUp.value * (0.25 + 0.75 * (bayV[i] || 0));', 'sun.carLight(i);'), L(672, 681), ''].join('\n');

fs.mkdirSync(path.join(WORLD, 'hub'), { recursive: true });
for (const [f, s] of Object.entries(out)) { fs.writeFileSync(path.join(WORLD, f), s.replace(/\n/g, EOL)); console.log(f, s.split('\n').length, 'lines'); }
const left = []; for (let i = 1; i <= all.length; i++) if (!used.has(i) && all[i - 1].trim()) left.push(i); console.log('base lines placed nowhere:', left.join(' '));
