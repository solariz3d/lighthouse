// L337 A (scratch): THE REFLECTION POINT as one hub theme, in the shape of P's plan (plan_hub_themes_2026-12-12.md section 2):
//   build({ THREE, TSL, renderer, scene, camera, cars, N, look }) -> { frameOf(i), standHeight, dress(slot), wear(slot, model), post(scenePass, pp),
//     flight: { go(i, from), tick(dt) -> { pose, fov, arrived }, cut(i), at(), moving() }, lights: { depart(i), arrive(i) }, tick(dt), setLook(k),
//     setTime(t), warm(), dispose(), measures }
// His words (brief t180_home_launcher.md :398, 02:51): "a void of light and wispy elegant silky flowing streaks and abstract shapes of an infinite realm,
// the racing ether, the seat of the racing gods beyond time". So the void is LIGHT.
//
// THE THREE INVARIANTS, identical in every piece (E's research section 6, turned to light):
//   1. THE FLOOR: one mirror of light at y = 0 with one ripple (RK, RW, RA below: the same wavelength, speed and height everywhere). It is not a
//      reflector pass: the world under the floor is drawn mirrored (the sky's own function folded at the horizon and rippled, the car as a mirrored
//      copy, each ribbon as a mirrored copy), and the floor is one blended plane over it: out = under x reflectance + its own light.
//   2. THE GOLD AT DEPTH: one gold sun under the mirror, ahead of the camera and below the horizon, the same hue and the same place in the frame.
//   3. ONE KEY FROM ABOVE: the light at the zenith (seen in the sky, and on the paint), one live area light on the car that matches it.
// A PIECE is one verb in silk: its ribbons (real geometry, a flowing thread pattern) and its share of the sky. The camera FLIES between pieces
// skimming the floor through a white-out; the flight eases out of rest on a quintic (zero speed and zero acceleration at take-off).
import { mirrorPiece } from './mirror.js';   // L349 B: MIRROR's surround (its walls, their images, its sky); the arrival space stays this file's, shared
export async function build({ THREE, TSL, renderer, scene, camera, cars, N, look, query }) {
  const { Fn, If, uniform, vec2, vec3, vec4, float, positionWorldDirection, positionWorld, positionLocal, cameraPosition, modelWorldMatrix, modelWorldMatrixInverse,
    normalize, reflect, cross, dot, length, exp, pow, sin, cos, log, acos, atan, abs, smoothstep, mix, clamp, max, min, mx_noise_float, screenUV, renderOutput, lights,
    pmremTexture, uv, attribute } = TSL;
  const Q = query || new URLSearchParams('');
  const V3 = (a) => new THREE.Vector3(a[0], a[1], a[2]);

  // ---- the frame of a piece: the hub's own camera on the car (ringlayout.js CAM_LOCAL, TARGET_LOCAL), so the Drive panels sit as they do ----
  const L0 = 5.6, CAM_LOCAL = [L0 * 1.05, 1.7, L0 * 1.45], TARGET_LOCAL = [0, 0.75, 0], FOV = 30;
  const VIEW = (() => { const l = Math.hypot(CAM_LOCAL[0], CAM_LOCAL[2]); return [-CAM_LOCAL[0] / l, -CAM_LOCAL[2] / l]; })();   // camera -> car, on the floor
  const SEP = 190;                                                    // m between neighbouring pieces
  const lapR = N <= 1 ? 0 : SEP / (2 * Math.sin(Math.PI / Math.max(2, N)));
  const A_VIEW = Math.atan2(VIEW[1], VIEW[0]);
  // THE LAP: the pieces stand round one closed line, each turned so its camera looks OUTWARD (its gold and its far forms lie away from the others)
  const frameOf = (i) => { const phi = (2 * Math.PI * i) / Math.max(1, N) + Math.PI / 2; return { x: lapR * Math.cos(phi), z: lapR * Math.sin(phi), rotY: A_VIEW - phi }; };
  const toWorld = (f, p) => { const c = Math.cos(f.rotY), s = Math.sin(f.rotY); return [f.x + p[0] * c + p[2] * s, p[1], f.z - p[0] * s + p[2] * c]; };
  const dirWorld = (f, d) => { const c = Math.cos(f.rotY), s = Math.sin(f.rotY); return [d[0] * c + d[1] * s, -d[0] * s + d[1] * c]; };
  const frames = Array.from({ length: N }, (_, i) => frameOf(i));

  // ---- the invariants' constants ----
  const RK = 2.4, RW = 1.3, RA = 0.055, RFALL = 16, AMB = 0.022;      // the ripple: rad/m, rad/s, slope at the car, its reach (m), the ambient swell
  const GOLD = [1.0, 0.66, 0.16], GOLD_AHEAD = 420, GOLD_SIDE = -95, GOLD_DEPTH = 34, GOLD_SH = 62, GOLD_SV = 30;   // the gold sun: hue, m beyond the car, m under, its half-sizes
  const KEY = [1.0, 0.975, 0.93], ZEN = [1.0, 0.972, 0.905], FLD = [0.90, 0.85, 0.72];
  const PIECES = [
    { key: 'monument', verb: 'MONUMENT', haze: [0.74, 0.69, 0.58], hue: [0.30, 0.55, 1.0], silk: 0.55, mon: 1, arcs: 0.30 },
    { key: 'gyre', verb: 'FRACTAL', haze: [0.76, 0.67, 0.58], hue: [0.92, 0.34, 0.80], silk: 0.9, mon: 0, arcs: 0.9 },
    { key: 'mirror', verb: 'MIRROR', haze: [0.74, 0.71, 0.57], hue: [0.08, 0.76, 0.68], silk: 0.5, mon: 0, arcs: 0.2 },
  ];
  const pieceOf = (i) => PIECES[((+Q.get('first') || 0) + i) % PIECES.length];

  // ---- the uniforms (the flight moves them; at rest they are one piece's) ----
  const uT = uniform(0), uCar = uniform(new THREE.Vector3()), uGold = uniform(new THREE.Vector3()), uPulse = uniform(-100), uPulseAmp = uniform(0);
  const uHaze = uniform(new THREE.Vector3()), uHue = uniform(new THREE.Vector3()), uSilk = uniform(0), uMon = uniform(0), uMonDir = uniform(new THREE.Vector2(1, 0)), uArcs = uniform(0);
  const uFlash = uniform(0), uWall = uniform(0), uFwd = uniform(new THREE.Vector2(1, 0)), uTravel = uniform(0), uPres = uniform(1), uShadow = uniform(new THREE.Vector4(1, 2.8, 0, 1));
  const uMW = uniform(0), uFlow = uniform(new THREE.Vector2());   // L351 B: the water's own drift under a travelling car (world m)   // L349 B: MIRROR's share of the sky (0 elsewhere, 1 at MIRROR, between in the flight)
  const cGold = vec3(...GOLD), cKey = vec3(...KEY), cZen = vec3(...ZEN);

  // ---- 1a. the ripple's slope at a floor point (the one function the sky's mirror, the floor and the mirrored car all read) ----
  const slopeAt = Fn(([p, dist]) => {
    const rel = p.sub(uCar.xz), r = length(rel).max(0.001), dirr = rel.div(r);
    const ring = cos(r.mul(RK).sub(uT.mul(RW))).mul(RA).mul(exp(r.div(-RFALL)));
    const pr = r.sub(uPulse), pulse = exp(pr.mul(pr).mul(-0.35)).mul(pr).mul(uPulseAmp);          // the arrival's ring going out
    const q = p.add(uFlow).mul(0.31), tt = uT.mul(0.11);
    const amb = vec2(mx_noise_float(vec3(q, tt)), mx_noise_float(vec3(q.add(31.7), tt.add(9.1)))).mul(AMB);
    const fade = float(1).div(dist.mul(0.02).add(1));                                             // far ripples soften: grazing angles magnify them
    return dirr.mul(ring.add(pulse)).add(amb).mul(fade);
  });

  // ---- the field of light: the sky above the horizon, as a function of direction (so the floor can mirror it and fog can fade into it) ----
  const cFld = vec3(...FLD);
  const field = Fn(([el]) => mix(uHaze, cFld, pow(el.max(0), 0.45)));                     // a tinted haze at the horizon, light overhead
  // one layer of far silk: sine-warped bands with fine threads along them; every azimuth term is a whole multiple, so the seam closes
  const silk = (az, el, k, ph) => {
    const y = el.mul(k), t = uT;
    const w1 = sin(y.mul(2.3).add(t.mul(0.07)).add(ph).add(sin(az.mul(3).sub(t.mul(0.05))).mul(1.6)));
    const w2 = sin(az.mul(2).add(y.mul(1.9)).add(w1.mul(1.8)).add(t.mul(0.04)));
    const phi = y.mul(5).add(w1.mul(2.4)).add(w2.mul(1.5)).add(az);
    const band = pow(sin(phi).mul(0.5).add(0.5), 2.2), thread = sin(phi.mul(2.3).add(w2.mul(2))).mul(0.14).add(0.86);
    return vec2(band.mul(thread), w2);
  };
  // three great arcs: thin circles of light at the scale of the sky (the architecture of the place)
  const ARCS = [[0.22, 0.86, 0.46], [-0.58, 0.70, -0.42], [0.74, 0.52, -0.43]].map((n) => { const l = Math.hypot(...n); return vec3(n[0] / l, n[1] / l, n[2] / l); });
  const MON_DN = 420;
  const skyAbove = Fn(([d, arcK]) => {
    const el = d.y.max(0), ang = acos(el.min(1)), az = atan(d.z, d.x);
    const col = field(el).toVar();
    // the silk: two layers, pale light and the piece's hue, strongest in the middle of the sky
    const s1 = silk(az, el, float(3.4), float(0)), s2 = silk(az.negate(), el, float(6.1), float(2.3));
    const mid = smoothstep(0.0, 0.16, el).mul(float(1).sub(smoothstep(0.82, 1.0, el)));
    col.addAssign(cZen.mul(1.5).sub(col).mul(s1.x).mul(uSilk).mul(0.62).mul(mid));
    col.assign(mix(col, uHue.mul(0.85).add(0.2), s2.x.mul(uSilk).mul(0.34).mul(mid)));
    col.mulAssign(float(1).sub(s1.y.mul(0.5).add(0.5).mul(s1.x).mul(uSilk).mul(0.10).mul(mid)));   // each band has a shaded side, as a fold of cloth does
    col.assign(mix(col, cGold.mul(1.15), s1.x.mul(s2.x).mul(uSilk).mul(0.35).mul(mid)));          // where two silks cross, a thread of gold
    // the great arcs
    const arc = float(0).toVar();
    for (const n of ARCS) arc.addAssign(float(1).sub(smoothstep(0.0, 0.0035, abs(dot(d, n)))));
    col.addAssign(cZen.mul(0.9).mul(arc).mul(uArcs).mul(arcK).mul(smoothstep(0.02, 0.2, el)));
    // THE KEY: the light at the zenith
    col.addAssign(cKey.mul(exp(ang.mul(ang).mul(-70)).mul(16).add(exp(ang.mul(-4.5)).mul(0.55))).mul(uPres));
    // MONUMENT: one colossal slab far behind the car, paler than the haze (the air between), with a slit of light up its middle
    const h = normalize(d.xz.add(vec2(1e-5, 0))), front = dot(h, uMonDir), lat = h.x.mul(uMonDir.y).sub(h.y.mul(uMonDir.x));
    const flat = length(d.xz).max(1e-4), mu = lat.div(front.max(1e-3)).mul(MON_DN), mv = d.y.div(flat.mul(front.max(1e-3))).mul(MON_DN);
    const inside = smoothstep(0.0, 0.02, front).mul(float(1).sub(smoothstep(24, 25, abs(mu)))).mul(uMon);
    const slabCol = mix(uHaze.mul(0.66), cFld, float(1).sub(exp(mv.div(-700))));                   // it fades up into the light
    const slit = float(1).sub(smoothstep(0.5, 1.6, abs(mu))), rung = float(1).sub(smoothstep(0.0, 1.6, abs(mv.sub(uT.mul(3)).mod(60).sub(30)).sub(28.4).abs()));
    const edge = float(1).sub(smoothstep(0.0, 0.7, abs(abs(mu).sub(23))));
    col.assign(mix(col, slabCol.add(cZen.mul(edge).mul(0.25)).add(uHue.mul(rung).mul(0.10).mul(float(1).sub(smoothstep(4, 12, abs(mu))))), inside));
    col.addAssign(cKey.mul(slit).mul(inside).mul(5.0).mul(exp(mv.div(-1400)).mul(0.8).add(0.2)));
    // THE FLIGHT's walls: silk drawn out along the line of travel, either side of the camera
    const lw = d.x.mul(uFwd.y.negate()).add(d.z.mul(uFwd.x)), fw = d.x.mul(uFwd.x).add(d.z.mul(uFwd.y)), al = abs(lw).max(1e-3);
    const wu = fw.div(al).mul(26).add(uTravel), wv = d.y.div(al).mul(26);
    const lines = pow(sin(wv.mul(2.7).add(sin(wv.mul(0.41)).mul(4))).mul(0.5).add(0.5), 5), run = pow(sin(wu.mul(0.09).add(wv.mul(1.3))).mul(0.5).add(0.5), 2);
    col.addAssign(mix(cGold, cZen, 0.6).mul(lines).mul(run).mul(exp(wv.div(-40))).mul(smoothstep(0.0, 0.2, al)).mul(uWall).mul(1.6));
    return mix(col, cZen.mul(1.25), uFlash);                                                        // the white-out between pieces
  });
  // the whole background: above the horizon the sky; below it the sky mirrored in the rippled floor (the floor plane then weighs it and adds its own)
  const bgA = Fn(() => {
    const d = normalize(positionWorldDirection), dir = vec3(d).toVar(), arcK = float(1).toVar();
    If(d.y.lessThan(0), () => {
      const tHit = cameraPosition.y.div(d.y.negate().max(1e-4)), P = cameraPosition.xz.add(d.xz.mul(tHit));
      const s = slopeAt(P, tHit), n = normalize(vec3(s.x.negate(), 1, s.y.negate())), r = reflect(d, n);
      dir.assign(normalize(vec3(r.x, abs(r.y).max(0.003), r.z))); arcK.assign(smoothstep(40, 260, tHit));
    });
    const out = vec3(0).toVar();   // L349 B: above the horizon MIRROR's own sky by its share uMW; the shared water reflects whichever is up
    If(uMW.lessThan(0.999), () => { out.assign(skyAbove(dir, arcK)); });
    If(uMW.greaterThan(0.001), () => { out.assign(mix(out, MIR.sky(dir), uMW)); });
    return out;
  });

  // ---- 1b. the floor: one blended plane. out = under x alpha + own. alpha is the mirror's reflectance; own is the gold and the water's faint body ----
  const floorMat = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false });
  Object.assign(floorMat, { blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.SrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor });
  const floorOut = Fn(() => {
    const P = positionWorld, toCam = cameraPosition.sub(P), dist = length(toCam), V = toCam.div(dist);
    const s = slopeAt(P.xz, dist), n = normalize(vec3(s.x.negate(), 1, s.y.negate()));
    const fres = pow(float(1).sub(dot(n, V).max(0)), 3), refl = mix(0.56, 1.0, fres);
    // 2. the gold at depth: the eye's ray goes on under the mirror (bent by the ripple) and passes the gold sun
    const bent = normalize(V.negate().add(vec3(s.x, 0, s.y).mul(0.6))), toG = uGold.sub(P), along = dot(toG, bent).max(0), miss = toG.sub(bent.mul(along));
    const side = normalize(vec3(bent.z.negate(), 0, bent.x)), mh = dot(miss, side), mvv = miss.y;
    const m2 = mh.mul(mh).div(GOLD_SH * GOLD_SH).add(mvv.mul(mvv).div(GOLD_SV * GOLD_SV));
    // THE TUNNEL (the drivers' gathering, brief :413: "a little frightening"): the gold is a mouth. Rings stand in it, closer and closer toward its
    // heart, and draw slowly inward; between them the gold goes to amber shade. It is the one place in the light that pulls.
    const rr = m2.add(1e-4).sqrt(), rings = sin(log(rr.add(0.035)).mul(7.5).add(uT.mul(0.22))).mul(0.5).add(0.5);
    const gm = exp(m2.mul(-0.9)).mul(0.94).add(float(0.14).div(m2.mul(0.3).add(1))).mul(float(1).sub(fres.mul(0.5))).min(0.96);
    const walls = mix(vec3(0.50, 0.24, 0.03), cGold.mul(1.15), pow(rings, 1.5).mul(0.8).add(0.2));
    const goldCol = mix(walls, vec3(1.0, 0.95, 0.78).mul(1.7), exp(m2.mul(-10)));
    // the car's shade on the water (the key is overhead): a soft pool under it, in the car's own turn
    const rel = P.xz.sub(uCar.xz), ca = cos(uShadow.z), sa = sin(uShadow.z), lx = rel.x.mul(ca).sub(rel.y.mul(sa)), lz = rel.x.mul(sa).add(rel.y.mul(ca));
    const e = length(vec2(lx.div(uShadow.x), lz.div(uShadow.y))), sh = float(1).sub(smoothstep(0.35, 1.25, e)).mul(0.5).mul(uShadow.w);
    const body = vec3(0.62, 0.74, 0.92).mul(float(1).sub(refl)).mul(0.9);
    const keep = float(1).sub(sh);
    return vec4(body.mul(float(1).sub(gm)).add(goldCol.mul(gm)).mul(keep), refl.mul(float(1).sub(gm)).mul(keep));
  })();
  floorMat.colorNode = floorOut.rgb; floorMat.opacityNode = floorOut.a;
  const floor = new THREE.Mesh(new THREE.CircleGeometry(6000, 96).rotateX(-Math.PI / 2), floorMat); floor.renderOrder = 5; floor.frustumCulled = false; scene.add(floor);

  // ---- the mirrored world's wobble: what stands under the floor sways with the ripple, joined at the waterline ----
  const wobbleAt = Fn(([pl]) => {   // L351 B: of a given local position (the turning wheels' mirrored copy)
    const wp = modelWorldMatrix.mul(vec4(pl, 1)).xyz, depth = wp.y.negate().max(0), r = length(wp.xz.sub(uCar.xz));
    const ph = r.mul(RK).sub(uT.mul(RW)), amp = smoothstep(0.0, 0.6, depth).mul(0.06);
    const ow = vec3(sin(ph.add(depth.mul(8))).mul(amp), 0, cos(ph.mul(0.8).add(depth.mul(6))).mul(amp));
    return pl.add(modelWorldMatrixInverse.mul(vec4(ow, 0)).xyz);
  });
  const wobble = wobbleAt(positionLocal);
  const ABOVE = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), BELOW = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0);
  renderer.localClippingEnabled = true;

  // ---- THE SMOKE (his 02:59: "I love the smoke idea"): the line a car leaves, drawn in tyre smoke. Real strips along the line, a few layered for
  // body, their edges scalloped by a slow billow, spreading and thinning as the smoke ages. Against a field of light a white smoke would vanish, so
  // it is a BODY in the light: shaded where it is thick and turned down, bright where its face turns up, the piece's hue and gold where it is thin.
  const smokeMat = (pres, hue, fogL) => {
    const m = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide });
    const u = uv().x, v = uv().y, lit = attribute('sheen', 'float'), arc = attribute('arc', 'float'), sd = attribute('seed', 'float');
    const dist = length(cameraPosition.sub(positionWorld)), el = normalize(positionWorld.sub(cameraPosition)).y.abs();
    const s = arc.mul(0.42).sub(uT.mul(0.09)).add(sd.mul(17)), ve = mix(v.abs(), v.mul(0.5).add(0.5), attribute('foot', 'float'));                                    // it drifts, under the speed the eye calls motion
    const w1 = sin(s.add(v.mul(1.7)).add(sin(s.mul(0.37).add(v.mul(2.9))).mul(1.9))), w2 = sin(s.mul(2.3).sub(v.mul(1.1)).add(w1.mul(1.6)));
    const billow = w1.mul(0.5).add(0.5).mul(0.65).add(w2.mul(0.5).add(0.5).mul(0.35));
    const edge = float(1).sub(smoothstep(billow.mul(0.5).add(0.12), billow.mul(0.35).add(0.9), ve));
    const ends = mix(smoothstep(0.0, 0.035, u).mul(float(1).sub(smoothstep(0.72, 1.0, u))), float(1), attribute('ring', 'float'));
    const dens = edge.mul(billow.mul(0.6).add(0.4)).mul(ends);
    const body = mix(vec3(0.33, 0.35, 0.46), cZen.mul(1.45), pow(lit.mul(0.7).add(billow.mul(0.3)), 1.6));
    const fringe = mix(vec3(...hue), cGold, v.mul(0.5).add(0.5));                                  // prismatic at its edges: the piece's hue one side, gold the other
    const col = mix(body, fringe.mul(1.1).add(0.1), pow(float(1).sub(dens), 2).mul(0.7).mul(edge));
    const fog = float(1).sub(exp(dist.div(-fogL)));                                               // it goes into the light with distance
    m.colorNode = mix(col, field(el), fog);
    m.opacityNode = dens.mul(0.8).mul(mix(1.0, mix(0.45, 1.0, attribute('ring', 'float')), u)).mul(pres).mul(float(1).sub(fog.mul(0.8)));
    return m;
  };
  // a strip along a list of points. Its width runs along `dir` when given (else three's Frenet frame, turned by twist). A strip with a FOOT stands
  // on its line and rises from it (smoke off the water); without one it is centred on its line. A trail spreads with age.
  const ribbonGeo = (pts, { width = 2, twists = 0, phase = 0, closed = false, seg = 260, spread = 0, seedV = 0, dir = null, foot = false } = {}) => {
    const curve = new THREE.CatmullRomCurve3(pts.map(V3), closed, 'centripetal'), P = curve.getSpacedPoints(seg), len = curve.getLength(), fr = dir ? null : curve.computeFrenetFrames(seg, closed);
    const n2 = (seg + 1) * 2, pos = new Float32Array(n2 * 3), uvs = new Float32Array(n2 * 2), sh = new Float32Array(n2), ar = new Float32Array(n2), idx = [], T = new THREE.Vector3();
    for (let i = 0; i <= seg; i++) {
      const u = i / seg; let wx, wy, wz;
      if (dir) { curve.getTangentAt(Math.min(1, u), T); const d = dir(P[i], T, u); wx = d.x; wy = d.y; wz = d.z; }
      else { const a = phase + twists * 2 * Math.PI * u, n = fr.normals[Math.min(i, fr.normals.length - 1)], b = fr.binormals[Math.min(i, fr.binormals.length - 1)];
        wx = n.x * Math.cos(a) + b.x * Math.sin(a); wy = n.y * Math.cos(a) + b.y * Math.sin(a); wz = n.z * Math.cos(a) + b.z * Math.sin(a); }
      const w = width * (1 + spread * u ** 0.7);
      for (let k = 0; k < 2; k++) { const sg = k ? 1 : -1, off = foot ? k : sg * 0.5, o = i * 2 + k, up = wy * sg;
        pos[o * 3] = P[i].x + wx * w * off; pos[o * 3 + 1] = P[i].y + wy * w * off; pos[o * 3 + 2] = P[i].z + wz * w * off;
        uvs[o * 2] = u; uvs[o * 2 + 1] = sg; ar[o] = u * len;
        sh[o] = foot ? (k ? 0.92 : 0.18) : (up > 0.3 ? 0.55 + 0.45 * up : (up < -0.3 ? 0.12 : 0.5)); }       // lit from above: the top of a plume, the upper edge of a band
      if (i < seg) { const o = i * 2; idx.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); }
    }
    const g = new THREE.BufferGeometry(), A = (name, arr, n) => g.setAttribute(name, new THREE.BufferAttribute(arr, n));
    A('position', pos, 3); A('uv', uvs, 2); A('sheen', sh, 1); A('arc', ar, 1); A('seed', new Float32Array(n2).fill(seedV), 1); A('ring', new Float32Array(n2).fill(closed ? 1 : 0), 1); A('foot', new Float32Array(n2).fill(foot ? 1 : 0), 1);
    g.setIndex(idx); return g;
  };
  let seed = 11; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const VX = VIEW[0], VZ = VIEW[1], SX = -VZ, SZ = VX;                                             // piece-local: the view's line, and the line across it
  const along = (a, s, y) => [VX * a + SX * s, y, VZ * a + SZ * s];
  const MON_D = 420;                                                                               // m from the car to the standing road
  // smoke stands UP from its line; where the line itself climbs (the slab), it spreads across the face it climbs
  const D2 = new THREE.Vector3(), D3 = new THREE.Vector3();
  const upDir = (P, t) => { D2.set(0, 1, 0).addScaledVector(t, -t.y); const l = D2.length(); if (l < 0.6) D2.add(D3.set(SX, 0, SZ).multiplyScalar((0.6 - l) * 4)); return D2.normalize(); };
  // a trail is laid as three plumes on one line, each a little off it, so it has body
  const trail = (line, o) => [0, 1, 2].map((j) => ({ pts: line.map(([a, s, y], i) => along(a + (j - 1) * 0.3, s + (j - 1) * o.off * (0.3 + i / line.length), y)), width: o.width * (1 - j * 0.18), spread: o.spread, dir: upDir, foot: true }));
  const SHAPES = {
    // MONUMENT: the line came DOWN the standing road. The smoke runs from the car, snaking over the water to the foot of the slab, and climbs it out of sight
    monument: () => { const out = [];
      for (const side of [-1, 1]) { const w = side * 0.9, line = [[1.5, w, 0.02], [9, w * 2.5 + side * 2, 0.02], [40, 9 * side + 6, 0.02], [120, -24 + side * 5, 0.02], [250, 38 + side * 6, 0.02], [360, 6 + side * 9, 0.02], [MON_D - 14, side * 7, 0.02], [MON_D - 5, side * 6, 40], [MON_D - 4, side * 5, 200], [MON_D - 4, side * 4, 600]];
        out.push(...trail(line, { width: 0.9, off: 2.2, spread: 5 })); }
      return { ribbons: out, spin: 0, fogL: 900 }; },
    // FRACTAL: the line of a car that spins as it orbits, stood upright behind it: loops riding on a ring, and each ring out carries more of them
    // (5, 8, 13, 21 loops on rings of 8, 13, 21, 34 m). The half under the water is the floor's to mirror.
    gyre: () => { const out = [];
      [[8, 5], [13, 8], [21, 13], [34, 21]].forEach(([R, n], q) => { const r = (1.25 * R) / n, m = n * 14, pts = [];
        for (let i = 0; i < m; i++) { const a = (i / m) * 6.28318; pts.push([R * Math.cos(a) + r * Math.cos(n * a), R * Math.sin(a) + r * Math.sin(n * a), 0]); }
        out.push({ pts, width: 0.8 + q * 0.5, closed: true, group: q, seg: n * 36, dir: (P) => D2.set(P.x, P.y, 0).normalize() }); });
      return { ribbons: out, spin: 1, fogL: 700, centre: along(200, 0, 0), face: Math.atan2(-SZ, SX) }; },
    // MIRROR: one long slide. The two tracks of the rear wheels sweep away from the car in an arc, and the car's versions stand along it
    mirror: () => { const out = [], R = ARC_R;
      for (const w of [-0.95, 0.95]) { const line = []; for (let j = 0; j <= 14; j++) { const th = j * 0.19; line.push([(R + w) * Math.sin(th) + (j ? 0 : 1.2), (R + w) * (1 - Math.cos(th)) + (j ? 0 : w), 0.02]); }
        out.push(...trail(line, { width: 0.5, off: 1.0, spread: 2.4 })); }
      return { ribbons: out, spin: 0, fogL: 520 }; },
  };
  // L349 B: MIRROR's surround, built from its own module (mirror.js); one of its corridors runs to the shared gold sun
  const GL = along(GOLD_AHEAD, GOLD_SIDE, 0), MIR = mirrorPiece({ THREE, TSL, uT, uFlash, VIEW, GOLD_LOCAL: [GL[0], GL[2]], Q, wM: uMW, ABOVE, BELOW, renderer, uFlow, wobbleAt, smokeMat, hue: PIECES[2].hue });   // L350 B: the clip planes for the trail; the renderer for the feedback try
  scene.backgroundNode = bgA();
  const ARC_R = 52, arcAt = (th) => along(ARC_R * Math.sin(th), ARC_R * (1 - Math.cos(th)), 0);

  // ---- the slots ----
  const S = [];   // per slot: the theme's own record
  function dress(slot) {
    const p = pieceOf(slot.i), pres = uniform(0), rec = { p, pres, rise: 0, spinners: [], keyOn: 0 }; S[slot.i] = rec;
    // 3. the one key from above (and its mirror image for the mirrored car), and the gold's warm light from under and ahead
    const mk = (y, rx) => { const l = new THREE.RectAreaLight(new THREE.Color(...KEY), 0, 6.5, 10); l.position.set(0, y, 0); l.rotation.x = rx; slot.sg.add(l); return l; };
    rec.key = mk(9.5, -Math.PI / 2); rec.keyM = mk(-9.5, Math.PI / 2);
    const gd = (sy) => { const l = new THREE.DirectionalLight(new THREE.Color(...GOLD), 0); l.position.set(VX * 40, sy * -9, VZ * 40); const t = new THREE.Object3D(); t.position.set(0, sy * 0.6, 0); slot.sg.add(t); l.target = t; slot.sg.add(l); return l; };
    rec.gold = gd(1); rec.goldM = gd(-1);   // (the gold's light on the car comes from ahead and under, as the gold does)
    // the piece's silk
    const shape = SHAPES[p.key](), mat = smokeMat(pres, p.hue, shape.fogL), holder = new THREE.Group(), mirror = new THREE.Group(); mirror.scale.y = -1; slot.sg.add(holder, mirror);
    const matUp = mat, matDn = mat.clone(); matUp.clippingPlanes = [ABOVE]; matDn.clippingPlanes = [BELOW]; matDn.positionNode = wobble;
    matDn.colorNode = mat.colorNode; matDn.opacityNode = mat.opacityNode;
    rec.ribbons = 0;
    for (const r of (Q.has('noribbons') ? [] : shape.ribbons)) {
      const g = ribbonGeo(r.pts, { ...r, seedV: rnd() }), a = new THREE.Mesh(g, matUp), b = new THREE.Mesh(g, matDn); a.frustumCulled = b.frustumCulled = false; a.renderOrder = 8; b.renderOrder = 2;
      if (shape.spin) { const ga = new THREE.Group(), gb = new THREE.Group(); for (const gq of [ga, gb]) { gq.position.set(...shape.centre); gq.rotation.set(0, shape.face, r.group * 0.7); } ga.add(a); gb.add(b); holder.add(ga); mirror.add(gb); rec.spinners.push({ ga, gb, w: (r.group % 2 ? 1 : -1) * 0.03 / (1 + r.group * 0.4) }); }
      else { holder.add(a); mirror.add(b); }
      rec.ribbons++;
    }
    rec.holder = holder; rec.mirror = mirror; holder.visible = mirror.visible = false;
    if (p.key === 'mirror') { MIR.dress(slot, rec); rec.mirSlot = slot; }
  }
  // a car has been placed: it takes the piece's two lights and stands above the water; its mirrored copy stands under it
  async function wear(slot, model) {
    const rec = S[slot.i], up = lights([rec.key, rec.gold]), dn = lights([rec.keyM, rec.goldM]);
    const holder = new THREE.Group(); holder.scale.y = -1; slot.turn.add(holder);
    const clone = model.group.clone(true); holder.add(clone);
    const twin = new Map();
    model.group.traverse((o) => { if (!o.isMesh) return; const m = o.material; if (!twin.has(m)) { const d = m.clone(); d.lightsNode = dn; d.clippingPlanes = [BELOW]; d.positionNode = wobble; twin.set(m, d); m.lightsNode = up; m.clippingPlanes = [ABOVE]; m.needsUpdate = true; } });
    clone.traverse((o) => { if (o.isMesh) { o.material = twin.get(o.material) || o.material; o.renderOrder = 1; } });
    Object.assign(rec, { twin, model, clone, baseY: model.group.position.y, mats: [...twin.keys(), ...twin.values()] });
    if (rec.p.key === 'mirror') MIR.wear(slot, model, rec);
    setRise(slot.i, slot.i === cur ? 1 : 0);
  }
  const setRise = (i, r) => { const rec = S[i]; if (!rec || !rec.model) return; rec.rise = r; const y = rec.baseY - (1 - r) * (rec.model.height + 0.25); rec.model.group.position.y = y; rec.clone.position.y = y; rec.model.group.visible = rec.clone.visible = r > 0.001; if (rec.vers) rec.vers.visible = r > 0.001; };

  // MIRROR's versions: the car again and again down two lanes, each repeating its turn a beat later, each further one paler (going into the light)
  function versions(slot, model, rec) {
    const n = 8, root = new THREE.Group(); slot.sg.add(root);
    const meshes = [], matOf = new Map(), spots = [];
    for (let k = 1; k <= n; k++) spots.push({ k, pos: arcAt(k * 0.2 + 0.03 * k * k * 0.1) });
    const mkMat = (m, plane, mirrored) => { const d = m.clone(); d.lightsNode = lights([]); d.clippingPlanes = [plane];
      const dist = length(cameraPosition.sub(positionWorld)), fog = float(1).sub(exp(dist.div(-85))), rim = pow(float(1).sub(dot(TSL.normalView, TSL.positionViewDirection).abs()), 3);
      d.emissiveNode = vec3(...rec.p.hue).mul(rim).mul(0.35).mul(rec.pres); d.outputNode = vec4(mix(TSL.output.rgb, field(float(0.3)), fog.mul(0.92)), TSL.output.a);   // a rim of the piece's hue; the whole of it fades into the light
      if (mirrored) d.positionNode = wobble; return d; };
    for (const half of [1, -1]) {
      const grp = new THREE.Group(); grp.scale.y = half; root.add(grp);
      model.group.traverse((o) => { if (!o.isMesh) return; const key = o.material.uuid + half; if (!matOf.has(key)) matOf.set(key, mkMat(o.material, half > 0 ? ABOVE : BELOW, half < 0));
        const im = new THREE.InstancedMesh(o.geometry, matOf.get(key), n); im.frustumCulled = false; im.renderOrder = half > 0 ? 0 : 1; grp.add(im); meshes.push(im); });
    }
    rec.vers = root; rec.versState = { meshes, spots, yaw: spots.map(() => 0), off: model.group.position.clone(), n };
    rec.versTris = model.tris * n * 2;
  }
  const M4 = new THREE.Matrix4(), Qt = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), ONE = new THREE.Vector3(1, 1, 1), Pv = new THREE.Vector3();
  function tickVersions(rec, angle, dt) {
    const st = rec.versState, lag = 1 - Math.exp(-dt / 0.28);
    for (let j = 0; j < st.n; j++) {
      const sp = st.spots[j], lead = sp.k === 1 ? angle : st.yaw[j - 1];        // each follows the one before it in its lane
      st.yaw[j] += (lead - st.yaw[j]) * (dt > 0 ? lag : 1);
      Qt.setFromAxisAngle(UP, st.yaw[j]); Pv.copy(st.off).applyQuaternion(Qt).add(V3(sp.pos)); Pv.y = rec.model.group.position.y;
      M4.compose(Pv, Qt, ONE); for (const im of st.meshes) im.setMatrixAt(j, M4);
    }
    for (const im of st.meshes) im.instanceMatrix.needsUpdate = true;
  }

  // ---- a piece's share of the sky, the gold and the ripple ----
  const goldAt = (i) => V3(toWorld(frames[i], along(GOLD_AHEAD, GOLD_SIDE, -GOLD_DEPTH)));
  const skyOf = (i) => { const p = pieceOf(i), md = dirWorld(frames[i], VIEW); return { haze: p.haze, hue: p.hue, silk: p.silk, mon: p.mon, arcs: p.arcs, monDir: md, mw: p.key === 'mirror' ? 1 : 0 }; };
  const lerp = (a, b, t) => a + (b - a) * t, lerp3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
  const setSky = (a, b, t) => { uHaze.value.set(...lerp3(a.haze, b.haze, t)); uHue.value.set(...lerp3(a.hue, b.hue, t)); uSilk.value = lerp(a.silk, b.silk, t); uMon.value = t < 0.5 ? a.mon * (1 - t * 2) : b.mon * (t * 2 - 1); uArcs.value = lerp(a.arcs, b.arcs, t);
    const md = t < 0.5 ? a.monDir : b.monDir; uMonDir.value.set(md[0], md[1]);
    MIR.setPresence(lerp(a.mw || 0, b.mw || 0, t)); };
  const poseOf = (i) => ({ position: V3(toWorld(frames[i], CAM_LOCAL)), target: V3(toWorld(frames[i], TARGET_LOCAL)) });
  const carAt = (i) => V3(toWorld(frames[i], [0, 0, 0]));
  const setPresence = (i, v) => { const rec = S[i]; if (!rec) return; rec.pres.value = v; rec.holder.visible = rec.mirror.visible = v > 0.002; rec.key.intensity = rec.keyM.intensity = 7.5 * v; rec.gold.intensity = rec.goldM.intensity = 0.35 * v; };

  // ---- the environment the paint reflects: each piece's own place, taken once (the car hidden), swapped in the white-out ----
  const pmrem = new THREE.PMREMGenerator(renderer), envNode = pmremTexture(new THREE.Texture()), envs = [];
  scene.environmentNode = envNode; scene.environmentIntensity = +Q.get('env') || 0.62;
  async function warm() {
    for (let i = 0; i < N; i++) {
      if (envs[i] || !S[i]) continue;
      const keep = { mw: uMW.value, haze: uHaze.value.clone(), hue: uHue.value.clone(), silk: uSilk.value, mon: uMon.value, arcs: uArcs.value, md: uMonDir.value.clone(), car: uCar.value.clone(), gold: uGold.value.clone(), pres: uPres.value };
      const hidden = []; scene.traverse((o) => { if ((o.isMesh || o.isInstancedMesh) && o !== floor && o.visible) { let mine = false; for (let p = o.parent; p; p = p.parent) if (p === S[i].holder || p === S[i].mirror) mine = true; if (!mine) { o.visible = false; hidden.push(o); } } });
      const vis = [S[i].holder.visible, S[i].pres.value]; S[i].holder.visible = S[i].mirror.visible = true; S[i].pres.value = 1;
      const sky = skyOf(i); setSky(sky, sky, 0); uCar.value.copy(carAt(i)); uGold.value.copy(goldAt(i)); uPres.value = 1;
      const rt = new THREE.CubeRenderTarget(256, { type: THREE.HalfFloatType }), cc = new THREE.CubeCamera(0.1, 9000, rt); cc.position.copy(carAt(i)); cc.position.y = 0.9;
      MIR.cullAll(true); if (S[i].mirSlot) MIR.tick(0, camera, S[i].mirSlot, S[i]);   // L349 B: every image, not only those the hub camera sees
      scene.add(cc); cc.update(renderer, scene); scene.remove(cc); MIR.cullAll(false);
      envs[i] = pmrem.fromCubemap(rt.texture).texture; rt.dispose();
      for (const o of hidden) o.visible = true; S[i].holder.visible = S[i].mirror.visible = vis[0]; S[i].pres.value = vis[1];
      uHaze.value.copy(keep.haze); uHue.value.copy(keep.hue); uSilk.value = keep.silk; uMon.value = keep.mon; uArcs.value = keep.arcs; uMonDir.value.copy(keep.md); uCar.value.copy(keep.car); uGold.value.copy(keep.gold); uPres.value = keep.pres; MIR.setPresence(keep.mw);
    }
    if (envs[cur]) envNode.value = envs[cur];
  }

  // ---- the flight ----
  let cur = 0, fl = null, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches && !Q.has('motion');
  const pos = new THREE.Vector3(), tgt = new THREE.Vector3(), vel = new THREE.Vector3(), prev = new THREE.Vector3(); let fov = FOV;
  const SKIM = 0.7;
  function cut(i) {
    for (let k = 0; k < N; k++) { setPresence(k, k === i ? 1 : 0); setRise(k, k === i ? 1 : 0); }
    cur = i; fl = null; const p = poseOf(i); pos.copy(p.position); tgt.copy(p.target); vel.set(0, 0, 0); fov = FOV;
    const sky = skyOf(i); setSky(sky, sky, 0); uCar.value.copy(carAt(i)); uGold.value.copy(goldAt(i)); uFlash.value = 0; uWall.value = 0; uPres.value = 1; uPulse.value = -100; uPulseAmp.value = 0;
    if (envs[i]) envNode.value = envs[i];
  }
  function go(i, from) {
    if (i === cur && !fl) return;
    if (reduce) { cut(i); return; }                                                               // the core's contract: reduced motion is a cut
    const B = poseOf(i), A = { position: pos.clone(), target: tgt.clone() }, span = A.position.distanceTo(B.position), dur = Math.min(3.4, Math.max(1.5, 1.0 + span / 80));
    const dir = B.position.clone().sub(A.position).normalize(), k = span > 1 ? Math.max(0, Math.min(2.5, (vel.dot(dir) * dur) / span)) : 0;   // retarget, never queue: the new flight starts at the speed it has along its new line
    const skyNow = { haze: uHaze.value.toArray(), hue: uHue.value.toArray(), silk: uSilk.value, mon: uMon.value, arcs: uArcs.value, monDir: uMonDir.value.toArray() };
    fl = { A, B, s: 0, dur, k, to: i, from: from === undefined ? cur : from, sky0: skyNow, sky1: skyOf(i), gold0: uGold.value.clone(), gold1: goldAt(i), pres0: S.map((r) => (r ? r.pres.value : 0)), rise0: S.map((r) => (r ? r.rise : 0)), fwd: new THREE.Vector2(dir.x, dir.z).normalize(), swapped: false, span };
    uFwd.value.copy(fl.fwd); cur = i;
  }
  const ease = (s, k) => k * s + (10 - 6 * k) * s ** 3 + (-15 + 8 * k) * s ** 4 + (6 - 3 * k) * s ** 5;   // a quintic: speed k at the start, no acceleration at either end, rest at the end
  const sst = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  function flightTick(dt) {
    let arrived = false;
    if (fl) {
      fl.s = Math.min(1, fl.s + dt / fl.dur); const s = fl.s, e = Math.min(1, Math.max(0, ease(s, fl.k)));
      prev.copy(pos);
      pos.lerpVectors(fl.A.position, fl.B.position, e);
      const low = 1 - Math.abs(2 * e - 1) ** 2.2; pos.y = pos.y + (SKIM - pos.y) * low * Math.min(1, fl.span / 40);   // it comes down to the water, crosses, and rises to the car
      tgt.lerpVectors(fl.A.target, fl.B.target, sst(0.05, 0.8, e));
      if (dt > 0) vel.copy(pos).sub(prev).divideScalar(dt);
      const speed = Math.sin(Math.PI * e);
      fov = FOV + 11 * speed * Math.min(1, fl.span / 60);
      // the light: the place left goes down, the white-out, the place reached comes up as the camera lands
      for (let k = 0; k < N; k++) { const target = k === fl.to ? sst(0.55, 0.98, s) : 0, start = fl.pres0[k]; setPresence(k, k === fl.to ? Math.max(target, start * (1 - sst(0, 0.3, s))) : start * (1 - sst(0, 0.38, s)));
        setRise(k, k === fl.to ? Math.max(fl.rise0[k] * (1 - sst(0, 0.3, s)), sst(0.5, 0.93, s)) : fl.rise0[k] * (1 - sst(0.0, 0.4, s))); }
      setSky(fl.sky0, fl.sky1, sst(0.25, 0.75, s));
      uGold.value.lerpVectors(fl.gold0, fl.gold1, e);
      uFlash.value = Math.sin(Math.PI * sst(0.12, 0.88, s)) ** 2 * 0.45 * Math.min(1, fl.span / 60); uWall.value = speed ** 1.5; uTravel.value = pos.x * fl.fwd.x + pos.z * fl.fwd.y;
      uPres.value = Math.max(1 - sst(0, 0.35, s), sst(0.6, 1, s));
      if (!fl.swapped && s >= 0.5) { fl.swapped = true; uCar.value.copy(carAt(fl.to)); if (envs[fl.to]) envNode.value = envs[fl.to]; }
      if (s > 0.62) { uPulse.value = (s - 0.62) * fl.dur * 7.5; uPulseAmp.value = 0.09 * (1 - sst(0.62, 1, s)) ; }
      if (s >= 1) { fl = null; arrived = true; vel.set(0, 0, 0); fov = FOV; uFlash.value = 0; uWall.value = 0; uPulseAmp.value = 0; }
    }
    return { pose: { position: pos, target: tgt }, fov, arrived };
  }

  // ---- each frame: the world's slow time, the silk's turning, the car's shade, the versions ----
  let hold = null;
  function tick(dt, cam) {
    uT.value = hold !== null ? hold : uT.value + dt;
    for (let i = 0; i < N; i++) { const rec = S[i]; if (!rec || rec.pres.value < 0.002) continue;
      for (const sp of rec.spinners) { sp.ga.rotation.z += sp.w * dt; sp.gb.rotation.z = sp.ga.rotation.z; } }
    const sl = slotsRef[cur], rec = S[cur];
    if (sl && rec && rec.model) { uShadow.value.set(rec.model.half[0] * 1.25, rec.model.half[1] * 1.12, sl.angle + frames[cur].rotY, Q.has('noshade') ? 0 : rec.rise * rec.pres.value); if (rec.versState) tickVersions(rec, sl.angle, dt); }
    for (let i = 0; i < N; i++) if (S[i] && S[i].mirSlot && S[i].pres.value > 0.002) { MIR.tick(dt, cam || camera, S[i].mirSlot, S[i]); MIR.feedbackStep(dt, cam || camera, S[i].mirSlot); }   // L349 B; L350 B the feedback try
  }
  const slotsRef = [];
  const dress0 = dress; const dressAndKeep = (slot) => { slotsRef[slot.i] = slot; dress0(slot); };

  // ---- the post chain: the prism at the frame's edges (the place's fracture, as a look), Neutral, SMAA ----
  let SMAA = null, BLOOM = null;
  if (!Q.has('nosmaa')) SMAA = (await import('/app/vendor/three/addons/tsl/display/SMAANode.js')).smaa;
  if (Q.has('bloom')) BLOOM = (await import('/app/vendor/three/addons/tsl/display/BloomNode.js')).bloom;
  renderer.toneMapping = Q.get('tm') === 'aces' ? THREE.ACESFilmicToneMapping : THREE.NeutralToneMapping;   // (a picture switch: the comparison on the page)
  renderer.toneMappingExposure = +Q.get('exp') || 0.95;   // L349 B: on its own line (in A's bench copy it had fallen inside the comment above, so the exposure was three's default 1.0)
  function post(scenePass, pp) {
    const tex = scenePass.getTextureNode('output'); let col = tex;
    if (!Q.has('noprism')) { const c = screenUV.sub(0.5), e = smoothstep(0.30, 0.72, length(c.mul(vec2(1.0, 0.62)))), off = c.mul(e).mul(0.011);
      col = vec4(tex.sample(screenUV.add(off)).r, tex.g, tex.sample(screenUV.sub(off)).b, tex.a); }
    col = MIR.feedback(scenePass, col);   // L350 B: the feedback try (&mfb); the frame unchanged without it
    if (BLOOM) col = vec4(col.rgb.add(BLOOM(tex, +Q.get('bloom') || 0.35, 0.55, +Q.get('bth') || 1.25).rgb), col.a);
    if (SMAA) { pp.outputColorTransform = false; return SMAA(renderOutput(col)); }
    return col;
  }

  return { frameOf, standHeight: 0, dress: dressAndKeep, wear, post, tick,
    flight: { go, tick: flightTick, cut, at: () => cur, moving: () => !!fl },
    lights: { depart() {}, arrive() {} },     // the Reflection Point's light is one piece with its flight (flightTick); the hooks stay for the core's shape
    setLook() {}, setTime: (t) => { hold = t; }, warm, dispose() { pmrem.dispose(); },
    measures: { mir: MIR, pieces: PIECES.map((p) => p.key), pieceOf: (i) => pieceOf(i).key, info: () => ({ slots: S.map((r, i) => ({ i, piece: r.p.key, ribbons: r.ribbons })), mirror: MIR.info() }) } };
}
