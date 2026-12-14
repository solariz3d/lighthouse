// O L365 stage 1b: the edits to solar_carpark.js (anchored; tools/edit.cjs applies them)
module.exports = [
  // ---- the header ----
  ["//   the sun     one fixed low sun (SUN, about 11 deg up) raking in SIDEWAYS between the slabs through two open sides.",
   "//   the sun     (L365 O: where his clock puts it, daylight.js; it was one fixed low sun about 11 deg up) raking in SIDEWAYS between the slabs through the open sides."],
  ["// W.solar (the measuring surface, for the stills): view('wide' | 'close' | null) moves the camera off the glide's place; info() the room's sizes.\n",
   "// DAY AND NIGHT (L365 O, plan part 6; his 00:32: \"day and night cycle for showroom depending on users time IMAGINE, and enhanced lighting and even outside\n" +
   "// environment at night\"): the sun and the moon from the PC's clock and date alone (daylight.js; no location, the latitude a constant). The maps are baked\n" +
   "// for that sun at the open (solar_bake.js, on the page, as before: no added load) and again every REBAKE_MS in a worker, crossfaded; night bakes no sun.\n" +
   "// The sun's place and light are uniforms, so a moving sun never rebuilds a shader. Night: the sun off, a night sky with stars and the moon in its phase\n" +
   "// (its lit side faces where the sun is), the city's windows and streets lit, the room's own sky light down so the bays' lights are the key; the\n" +
   "// exposure goes up NIGHT_EV. The room's environment is captured once at the open (as before) and its share follows the day.\n" +
   "// W.solar (the measuring surface, for the stills): view('wide' | 'close' | null) moves the camera off the glide's place; info() the room's sizes and its\n" +
   "// sky; clock(date | null) sets the clock by hand (the stills at dawn, noon, dusk, midnight; also ?solarClock=<date> at the open) and bakes at once;\n" +
   "// rebake() makes the worker's bake and crossfade now; sunTo([x, y, z] | null) sets the sun's travel by hand (the old fixed sun, for a pixel compare).\n"],
  ["import * as og from './og.js';\n", "import * as og from './og.js';\nimport './daylight.js';      // self.T180Daylight\nimport './solar_bake.js';    // self.T180SolarBake\n"],
  // ---- the constants ----
  ["const SUN = new THREE.Vector3(0.41, -0.19, 0.89).normalize();   // the sun's travel: about 11 deg up, in through the far (-z) side and a little the -x\n",
   "// L365 O: the sun is no longer a constant here: daylight.js lightAt puts it where his clock says (the old one, about 11 deg up in through -z and a\n" +
   "// little -x, is OLD_SUN, for W.solar.sunTo's pixel compare)\n" +
   "export const OLD_SUN = [0.41, -0.19, 0.89];\n" +
   "const SUN_HI = [1.0, 0.94, 0.86];                     // the sun's colour high in the sky (SUN_COL is its colour low)\n" +
   "const REBAKE_MS = 12 * 60 * 1000, FADE_S = 2, FADE_STEPS = 12;   // a re-bake every 12 min (the sun moves about 3 deg); its crossfade: FADE_S, in FADE_STEPS uploads\n" +
   "const NIGHT_AMB = 0.2, NIGHT_FILL = 0.12, NIGHT_ENV = 0.3, NIGHT_HAZE = 0.15, NIGHT_EV = 1.0;   // at night, the share kept of: the room's sky light, the\n" +
   "                                                      // leaves' fill, the environment, the haze; and the exposure raised NIGHT_EV stops\n"],
  ["  const hl = Math.hypot(SUN.x, SUN.z), hx = SUN.x / hl, hz = SUN.z / hl, tanE = -SUN.y / hl;\n",
   "  // the clock: his, or the debug override (?solarClock=<date> at the open, W.solar.clock(date) after it) for the stills\n" +
   "  let clockOver = null, sunOver = null;\n" +
   "  { const q = typeof location !== 'undefined' ? new URLSearchParams(location.search).get('solarClock') : null;\n" +
   "    if (q) { const d = new Date(q); if (!Number.isFinite(d.getTime())) throw new Error(`solarClock: not a date (${q})`); clockOver = d; } }\n" +
   "  const clockNow = () => clockOver || new Date();\n"],
  // ---- the bakes, now solar_bake.js ----
  { from: "  // ---- the shadow map (r: past the columns, fins and ramp; g: the floor's AO; b: the sunlit floor, blurred, for the bounce) ----\n",
    to: "  const visTex = dataTex(visU8, VIS_N, VIS_N), plTex = dataTex(plU8, PL_W, 2 * PL_H);\n",
    with:
   "  // ---- THE BAKES (L365 O: solar_bake.js, the maps L362 C made here, for any sun): made here at the open for the sun his clock gives, as before; every\n" +
   "  // REBAKE_MS after it in a worker, crossfaded (keep, below). Night needs no sun bake: the floor's AO only ----\n" +
   "  const BAKE = self.T180SolarBake, { lightAt } = self.T180Daylight;\n" +
   "  const leaves = new Float32Array(L.length * 5); L.forEach((l, k) => { leaves[k * 5] = l[0]; leaves[k * 5 + 1] = l[1]; leaves[k * 5 + 2] = l[2]; leaves[k * 5 + 3] = l[9]; leaves[k * 5 + 4] = l[10]; });\n" +
   "  const F = { HALF, S2, VIS_N, PL_W, PL_H, COL_W, FIN_W, FIN_D, PAR_H, EDGE_B, CEIL, helix, HR, cols, fins, trees, tTrees: tTrees.map((p) => [p.x, p.z]), planters, leaves,\n" +
   "    bays: Array.from({ length: N }, (_, i) => { const f = frameAt(slotPhi(i, N), N); return [f.x, f.z]; }) };\n" +
   "  const aod = BAKE.bakeAO(F);\n" +
   "  const SUN_MIN_ELEV = -1;   // deg: a sun under it lights nothing in the room, so nothing is baked for it\n" +
   "  const travelOf = (l) => (sunOver ? sunOver.clone() : new THREE.Vector3(-l.toSun[0], -l.toSun[1], -l.toSun[2]));\n" +
   "  const sunLit = (l) => !!sunOver || l.elev > SUN_MIN_ELEV;\n" +
   "  let sky = lightAt(clockNow()), travel = travelOf(sky);\n" +
   "  const first = sunLit(sky) ? BAKE.bakeSun(F, BAKE.sunOf(travel), aod) : BAKE.bakeDark(F, aod);\n" +
   "  const visTex = dataTex(first.visU8, VIS_N, VIS_N), plTex = dataTex(first.plU8, PL_W, 2 * PL_H);\n" +
   "  let bayV = first.bayV.slice();\n" },
  // ---- the light: uniforms ----
  ["  const sunCol = vec3(...SUN_COL), toSun = vec3(-SUN.x, -SUN.y, -SUN.z);\n",
   "  // the sun's place and light are uniforms (L365 O), so a moving sun changes values and never a shader. sunVis's edge test is worked in the room\n" +
   "  // mirrored so the sun travels toward +x and +z (uSx, uSz its signs; uHx, uHz the sizes of its ground direction), as solar_bake.js makes the planting map\n" +
   "  const uHx = uniform(1), uHz = uniform(1), uTanE = uniform(0.2), uSx = uniform(1), uSz = uniform(1), uToSun = uniform(new THREE.Vector3(0, 1, 0)), uToMoon = uniform(new THREE.Vector3(0, 1, 0));\n" +
   "  const uSunCol = uniform(new THREE.Color(...SUN_COL)), uAmb = uniform(AMB), uFill = uniform(1), uHaze = uniform(1), uDay = uniform(1), uSunUp = uniform(1), uMoonI = uniform(0);\n" +
   "  const sunCol = vec3(uSunCol), toSun = vec3(uToSun);\n"],
  ["    const d1 = P.x.add(HALF).div(hx), d2 = P.z.add(HALF).div(hz), onX = d1.lessThan(d2), d = min(d1, d2).max(0), yE = P.y.add(d.mul(tanE));\n",
   "    const mx = P.x.mul(uSx), mz = P.z.mul(uSz), d1 = mx.add(HALF).div(uHx), d2 = mz.add(HALF).div(uHz), onX = d1.lessThan(d2), d = min(d1, d2).max(0), yE = P.y.add(d.mul(uTanE));\n"],
  ["    if (plants) { const s = select(onX, P.z.sub(d.mul(hz)), P.x.sub(d.mul(hx)));\n",
   "    if (plants) { const s = select(onX, mz.sub(d.mul(uHz)), mx.sub(d.mul(uHx)));\n"],
  ["vec3(0.9, 0.96, 1.06).mul(AMB)", "vec3(0.9, 0.96, 1.06).mul(uAmb)"],
  ["  const hazeCol = vec3(0.16, 0.165, 0.175);\n", "  const hazeCol = vec3(0.16, 0.165, 0.175).mul(uHaze);\n"],
  [".add(vec3(0.5, 0.55, 0.5)).mul(ao)", ".add(vec3(0.5, 0.55, 0.5).mul(uFill)).mul(ao)"],
  // ---- the sun on the car, and the sky applied ----
  { from: "  const sun = new THREE.DirectionalLight(new THREE.Color(...SUN_COL), SUN_CAR);",
    to: "bayVis(i));\n",
    with:
   "  const sun = new THREE.DirectionalLight(new THREE.Color(...SUN_COL), SUN_CAR); scene.add(sun, sun.target);\n" +
   "  // THE SKY APPLIED (L365 O): the sun's direction (that of the maps shown), its colour by its height, the day's share of the room's light, the exposure\n" +
   "  const applyDir = (t) => { const s = BAKE.sunOf(t); uHx.value = Math.max(1e-4, Math.abs(s.hx)); uHz.value = Math.max(1e-4, Math.abs(s.hz)); uSx.value = s.sx; uSz.value = s.sz; uTanE.value = s.tanE;\n" +
   "    uToSun.value.set(-t.x, -t.y, -t.z).normalize(); sun.position.copy(uToSun.value).multiplyScalar(60); };\n" +
   "  const LOW_COL = new THREE.Color(...SUN_COL);\n" +
   "  const applySky = (l) => { const lo = sunOver ? 1 : l.low, up = sunOver ? 1 : l.sunUp, day = sunOver ? 1 : l.day;\n" +
   "    uSunCol.value.setRGB(...SUN_HI).lerp(LOW_COL, lo).multiplyScalar(up); uSunUp.value = up; uDay.value = day;\n" +
   "    uAmb.value = AMB * (NIGHT_AMB + (1 - NIGHT_AMB) * day); uFill.value = NIGHT_FILL + (1 - NIGHT_FILL) * day; uHaze.value = NIGHT_HAZE + (1 - NIGHT_HAZE) * day;\n" +
   "    uToMoon.value.set(...l.moon.toMoon); uMoonI.value = l.moon.illum;\n" +
   "    scene.environmentIntensity = ENV * (NIGHT_ENV + (1 - NIGHT_ENV) * day); ctx.renderer.toneMappingExposure = Math.pow(2, NIGHT_EV * (1 - day)); };\n" +
   "  applyDir(travel); applySky(sky);\n" },
  // ---- the sky: by day L362 C's, by night stars, the moon, the city lit ----
  { from: "  scene.backgroundNode = Fn(() => {\n",
    to: "    return c;\n  })();\n",
    with:
   "  scene.backgroundNode = Fn(() => {\n" +
   "    const d = normalize(positionWorldDirection), el = d.y, cs = dot(d, toSun).max(0), az = atan(d.z, d.x), night = float(1).sub(uDay);\n" +
   "    // by day (L362 C's sky; the sun's disc only while it is up)\n" +
   "    const hor = mix(vec3(0.42, 0.47, 0.55), vec3(1.0, 0.7, 0.42), pow(cs, float(3)));\n" +
   "    const skyD = mix(hor, vec3(0.2, 0.34, 0.6), smoothstep(0.0, 0.6, el)).mul(0.6).add(vec3(1.0, 0.78, 0.5).mul(pow(cs, float(40)).mul(1.2))).add(vec3(1, 0.92, 0.8).mul(smoothstep(0.99985, 0.99995, cs).mul(40)).mul(uSunUp));\n" +
   "    const band = (C, hmax, base, sd) => { const c = floor(az.mul(C / (2 * Math.PI)).add(sd)); return pow(hash(c.add(sd * 7)), float(2.2)).mul(hmax).add(base).mul(step(0.22, hash(c.add(sd * 13 + 50)))); };\n" +
   "    const slate = vec3(0.07, 0.08, 0.09).mul(float(1).sub(cs.mul(0.5)));\n" +
   "    const land = mix(hor.mul(0.75), vec3(0.11, 0.13, 0.1), smoothstep(-0.01, -0.25, el));\n" +
   "    // by night (L365 O): a dark sky with the city's sodium glow low on it, stars, the moon in its phase; the land's streets and the blocks' windows lit\n" +
   "    const glow = vec3(0.07, 0.045, 0.028).mul(fallTo(0.0, 0.22, el));\n" +
   "    const sc = floor(d.mul(300)), star = step(0.9975, hash(sc.x.add(sc.y.mul(311.7)).add(sc.z.mul(157.3)))).mul(hash(sc.x.mul(3.1).add(sc.z)).mul(1.4).add(0.2)).mul(smoothstep(0.04, 0.3, el));\n" +
   "    const md = vec3(uToMoon), cm = dot(d, md), SR = 0.021;   // the moon's disc: about 1.2 deg its radius (larger than life, as the eye remembers it)\n" +
   "    const o = d.sub(md.mul(cm)), rho = length(o).div(SR), inDisc = fallTo(0.9, 1.0, rho).mul(step(0, cm));\n" +
   "    const nrm = o.div(SR).sub(md.mul(TSL.sqrt(float(1).sub(rho.mul(rho)).max(0)))), mlit = smoothstep(-0.03, 0.08, dot(nrm, toSun));   // its face toward us, lit where it faces the sun\n" +
   "    const moon = vec3(0.85, 0.88, 0.95).mul(mlit.mul(1.8).add(0.025)).mul(inDisc).add(vec3(0.5, 0.55, 0.7).mul(pow(cm.max(0), float(900)).mul(0.25).mul(uMoonI)));\n" +
   "    const skyN = mix(vec3(0.018, 0.02, 0.03), vec3(0.004, 0.007, 0.02), smoothstep(0.0, 0.5, el)).add(glow).add(vec3(star)).add(moon);\n" +
   "    const landN = vec3(0.01, 0.011, 0.012).add(vec3(1.0, 0.62, 0.3).mul(step(0.993, hash(floor(az.mul(900)).add(floor(el.mul(700)).mul(977.0))))).mul(0.8).mul(smoothstep(-0.2, -0.01, el)));\n" +
   "    const cityN = (C, rows, sd) => { const u = az.mul(C * 5 / (2 * Math.PI)), v = el.mul(rows), cell = floor(u).add(floor(v).mul(1013.0)).add(sd * 71);\n" +
   "      const lit = step(0.66, hash(cell)).mul(step(0.35, fract(u))).mul(step(0.4, fract(v))).mul(hash(cell.add(5.0)).mul(0.9).add(0.3));\n" +
   "      return vec3(0.012, 0.013, 0.017).add(vec3(1.0, 0.74, 0.42).mul(lit).mul(0.9)); };\n" +
   "    let c = select(el.lessThan(-0.006), mix(landN, land, uDay), mix(skyN, skyD, uDay));\n" +
   "    c = select(el.lessThan(band(420, 0.022, 0.003, 1).sub(0.006)), mix(mix(hor, slate, 0.45), cityN(420, 900, 1), night), c);\n" +
   "    c = select(el.lessThan(band(170, 0.04, 0.0, 2).sub(0.008)), mix(mix(hor, slate, 0.65), cityN(170, 500, 2), night), c);\n" +
   "    c = select(el.lessThan(band(70, 0.055, -0.004, 3).sub(0.01)), mix(mix(hor, slate.mul(vec3(0.9, 1.05, 0.9)), 0.82), cityN(70, 300, 3), night), c);\n" +
   "    return c;\n  })();\n" },
  ["  scene.environmentIntensity = ENV;\n", "  applySky(sky);   // the environment's share (ENV by day), the room's light and the exposure, for the sky now\n"],
  // ---- W.solar and the clock kept ----
  { from: "  W.solar = { view: (m) => { view = m || null; }, info:",
    to: "sun.intensity = SUN_CAR * (0.25 + 0.75 * (bayV[i] || 0));\n",
    with:
   "  // THE CLOCK KEPT (L365 O): every minute the sky's light follows his clock (values only); every REBAKE_MS the maps are made again in the worker for\n" +
   "  // where the sun is then and crossfaded over FADE_S in FADE_STEPS uploads (each a blend of the two sets), the sun's direction eased with them\n" +
   "  let worker = null, workerReady = null, baking = null, fade = null, lastSky = performance.now(), lastBake = performance.now(), askN = 0;\n" +
   "  const ask = (msg, transfer) => new Promise((res, rej) => { const id = ++askN;\n" +
   "    const on = (e) => { if (e.data.id !== id) return; worker.removeEventListener('message', on); if (e.data.ok) res(e.data); else rej(new Error(e.data.message)); };\n" +
   "    worker.addEventListener('message', on); worker.postMessage({ ...msg, id }, transfer || []); });\n" +
   "  const rebake = () => {\n" +
   "    if (baking) return baking;\n" +
   "    const l = lightAt(clockNow()), t = travelOf(l);\n" +
   "    if (!sunLit(l)) { lastBake = performance.now(); return Promise.resolve(false); }   // night: no sun bake\n" +
   "    if (!worker) { worker = new Worker(new URL('./solar_bake.js', import.meta.url)); worker.addEventListener('error', (e) => console.error(`the car park's bake worker failed: ${e.message}`));\n" +
   "      workerReady = ask({ kind: 'init', F }); ctx.cleanup.push(() => worker.terminate()); }\n" +
   "    baking = workerReady.then(() => ask({ kind: 'sun', travel: { x: t.x, y: t.y, z: t.z } })).then((r) => new Promise((done) => {\n" +
   "      fade = { start: performance.now(), step: 0, vis0: visTex.image.data.slice(), pl0: plTex.image.data.slice(), vis1: r.visU8, pl1: r.plU8, bay0: bayV.slice(), bay1: r.bayV, dir0: travel.clone(), dir1: t, done }; }))\n" +
   "      .catch((e) => { console.error(`the car park's re-bake failed: ${e && e.message}`); return false; })\n" +
   "      .finally(() => { baking = null; lastBake = performance.now(); });\n" +
   "    return baking;\n" +
   "  };\n" +
   "  const blend = (dst, a, b, u) => { for (let k = 0; k < dst.length; k++) dst[k] = a[k] + (b[k] - a[k]) * u + 0.5; };   // into a Uint8Array, rounded\n" +
   "  const keep = () => {\n" +
   "    const now = performance.now();\n" +
   "    if (fade) {\n" +
   "      const u = Math.min(1, (now - fade.start) / (FADE_S * 1000)), k = Math.floor(u * FADE_STEPS);\n" +
   "      travel = fade.dir0.clone().lerp(fade.dir1, u).normalize(); applyDir(travel); bayV = fade.bay0.map((v, i) => v + (fade.bay1[i] - v) * u);\n" +
   "      if (k > fade.step || u >= 1) { fade.step = k; blend(visTex.image.data, fade.vis0, fade.vis1, k / FADE_STEPS); blend(plTex.image.data, fade.pl0, fade.pl1, k / FADE_STEPS); visTex.needsUpdate = plTex.needsUpdate = true; }\n" +
   "      if (u >= 1) { const d = fade.done; fade = null; d(true); }\n" +
   "    }\n" +
   "    if (now - lastSky > 60000) { lastSky = now; sky = lightAt(clockNow()); applySky(sky); }\n" +
   "    if (!clockOver && !sunOver && !baking && now - lastBake > REBAKE_MS) rebake();\n" +
   "  };\n" +
   "  const skyInfo = () => ({ clock: clockNow().toString(), elev: +sky.elev.toFixed(2), az: +sky.az.toFixed(2), day: +sky.day.toFixed(3), sunUp: +sky.sunUp.toFixed(3),\n" +
   "    moonAge: +sky.moon.age.toFixed(3), moonIllum: +sky.moon.illum.toFixed(3), moonElev: +sky.moon.elev.toFixed(2), ev: sunOver ? 0 : +(NIGHT_EV * (1 - sky.day)).toFixed(2), baked: sunLit(sky) ? 'sun' : 'dark' });\n" +
   "  const setClock = (d) => {   // the debug override: a date (or its text) for his clock, null for his own; the maps made at once on the page, as at the open\n" +
   "    if (d === null || d === undefined) clockOver = null;\n" +
   "    else { const x = d instanceof Date ? d : new Date(d); if (!Number.isFinite(x.getTime())) throw new Error(`W.solar.clock: not a date (${d})`); clockOver = x; }\n" +
   "    if (fade) { const f = fade; fade = null; f.done(false); }\n" +
   "    sky = lightAt(clockNow()); travel = travelOf(sky);\n" +
   "    const r = sunLit(sky) ? BAKE.bakeSun(F, BAKE.sunOf(travel), aod) : BAKE.bakeDark(F, aod);\n" +
   "    visTex.image.data.set(r.visU8); plTex.image.data.set(r.plU8); visTex.needsUpdate = plTex.needsUpdate = true; bayV = r.bayV.slice();\n" +
   "    applyDir(travel); applySky(sky); lastSky = lastBake = performance.now(); return skyInfo(); };\n" +
   "  W.solar = { view: (m) => { view = m || null; }, clock: setClock, rebake, sky: skyInfo,\n" +
   "    sunTo: (t) => { sunOver = t ? new THREE.Vector3(t[0], t[1], t[2]).normalize() : null; return setClock(clockOver); },\n" +
   "    info: () => ({ rr: +rr.toFixed(2), half: +HALF.toFixed(2), cols: cols.length, fins: fins.length, helix: helix ? HR : 0, leaves: L.length, bayVis: bayV.map((v) => +v.toFixed(2)), sky: skyInfo() }) };\n" +
   "  const place = () => {\n" +
   "    keep();\n" +
   "    w.place(); const i = chosen(); sun.intensity = SUN_CAR * uSunUp.value * (0.25 + 0.75 * (bayV[i] || 0));\n" },
];
