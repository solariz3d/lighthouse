// MIRROR's SURROUND for the Reflection Point (scratch). Every piece arrives in the same space; each one stands something drastic round it.
// The arrival space is the shared one, untouched: the light void, the water under the car, the smoke, the
// gold sun under the water. Around it MIRROR stands a KALEIDOSCOPE the size of the sky.
//
//   - THE SURROUND: three mirror walls, 240 m tall, close the arrival space into a triangular well (the car at its centre, the walls ~22 m off).
//     Three mirrors at 60 degrees tile the plane with images, so through the glass the whole arrival space goes on for ever: the car, its smoke, its
//     water, and the walls themselves, three families of parallel mirror walls running to the horizon, each seen through the one before it and a
//     little more silvered. Mullions on the glass give the walls their size. Each image of the car turns a beat after the one it was reflected from,
//     so the car's slow turn ripples outward through the field.
//   - THE HORIZON: the wall families make corridors; one runs straight to the shared gold sun, so the hall of mirrors ends in the gold (the tunnel).
//   - THE SKY: the field of light folded by the same three mirrors (a sky with the well's own symmetry, so the sky seen through a wall is the sky that
//     mirror would show): a slow pale kaleidoscope of threads, a thin prismatic seam where the sky meets its own reflection.
//   - THE ARRIVAL: the flight comes in through a wall: through the looking glass.
//
// mirrorPiece(ctx) -> { sky(d) (a TSL function of a direction, the sky above the horizon), wM, setPresence(v), dress(slot, rec), wear(slot, model, rec),
//   tick(dt, camera, slot, rec), cullAll(on), info() }
export function mirrorPiece(ctx) {
  const { THREE, TSL, uT, uFlash, VIEW, GOLD_LOCAL, Q, ABOVE, BELOW, uFlow, wobbleAt } = ctx;
  const TURN = ctx.turn || 0.36;                                       // rad/s, the hub's slow turn (core.js TURN_BASE): the trail's steady state when time is held
  // L351: THE CAR TRAVELS. It stays still in the frame; the place streams past it. Its travel turns toward where it points, a beat behind (a first-order
  // lag, MLAG s): that lag is the drift. At the hub's slow turn the car runs about TURN x MLAG rad off its own travel, sideways through the turn.
  const TRAVEL = !Q.has('mstill'), SPEED = +Q.get('mv') || 20, MLAG = +Q.get('mlag') || 3;   // m/s; s
  const { Fn, uniform, vec2, vec3, vec4, float, positionWorld, cameraPosition, normalize, dot, length, exp, pow, sin, cos, acos, atan, abs,
    smoothstep, mix, fract, max, min, lights, select, clamp, varying, instanceIndex, positionLocal, normalLocal, positionView, viewZToPerspectiveDepth, cameraNear, cameraFar } = TSL;
  // the trail and the aura stand BEHIND the car in depth (moved along the eye's own ray, so on the screen they are exactly where they stand): the car
  // always covers them, and they show only outside its outline
  const PUSH = +Q.get('mpush') || 4, behind = (more = 0) => viewZToPerspectiveDepth(positionView.z.sub(more === 0 ? PUSH : more.add(PUSH)), cameraNear, cameraFar);

  // ---- the well, in the piece's own frame (the car at the origin) ----
  const PSI = Math.atan2(GOLD_LOCAL[1], GOLD_LOCAL[0]);               // one corridor runs to the shared gold sun
  const NRM = [0, 1, 2].map((k) => { const a = PSI + Math.PI / 2 + (2 * Math.PI * k) / 3; return [Math.cos(a), Math.sin(a)]; });   // the walls' outward normals
  const TAN = NRM.map((n) => [-n[1], n[0]]);                          // along each wall
  const CAM = [-VIEW[0] * 10.0, -VIEW[1] * 10.0];                     // the hub camera, ~10 m from the car (ringlayout CAM_LOCAL)
  let R_IN = +Q.get('mr') || 12; while (NRM.some((n) => n[0] * CAM[0] + n[1] * CAM[1] > R_IN - 3)) R_IN += 0.5;   // the camera stands well inside
  const SPAN = 3 * R_IN, H = +Q.get('mh') || 16;                     // between parallel walls; their height
  const R_FIELD = +Q.get('mfield') || (TRAVEL ? 340 : 300), R_CARS = +Q.get('mcars') || (TRAVEL ? 55 : 70);   // L351: travelling, 55 m (the images fade out from ~37 m anyway; the chair's range lever)    // m: the walls drawn; the car images kept
  // the lattice's own translations: T1 crosses one wall of families 0 and 2, T2 one of families 1 and 2. The place streams by the car's travel taken
  // modulo these, so the walls loop with no seam (the shift is never more than ~0.8 SPAN)
  const nd = NRM[0][0] * NRM[1][1] - NRM[0][1] * NRM[1][0], T1 = [SPAN * NRM[1][1] / nd, -SPAN * NRM[1][0] / nd], T2 = [-SPAN * NRM[0][1] / nd, SPAN * NRM[0][0] / nd];
  const reduce = (x, z) => { const a = Math.round((NRM[0][0] * x + NRM[0][1] * z) / SPAN), b = Math.round((NRM[1][0] * x + NRM[1][1] * z) / SPAN); return [x - a * T1[0] - b * T2[0], z - a * T1[1] - b * T2[1]]; };
  const CELL = TRAVEL ? Math.max(Math.hypot(T1[0] + T2[0], T1[1] + T2[1]), Math.hypot(T1[0] - T2[0], T1[1] - T2[1])) / 2 + 2 : 0;   // the farthest the shift goes
  const R_GLASS = +Q.get('mglass') || R_IN + SPAN + 1;                 // m: walls nearer than this are glass; beyond, the lattice is carried by bars and seams (the glass cost ~11 % of the GPU at 300 m)
  const MUL_X = +Q.get('mmx') || 16, MUL_Y = +Q.get('mmy') || 24;                                        // m between mullions, across and up
  const HUE = [0.10, 0.72, 0.74], KEY = [0.94, 0.96, 1.0];
  const HAZE = [0.80, 0.81, 0.79], TOP = [0.93, 0.935, 0.92];         // the folded sky: silver at the horizon, near white above

  const wM = ctx.wM || uniform(0), uP = uniform(0), uFrame = uniform(new THREE.Vector4(0, 0, 1, 0));   // the sky's share; the piece's presence; the slot's origin and turn
  const cHue = vec3(...HUE), cKey = vec3(...KEY), cHaze = vec3(...HAZE), cTop = vec3(...TOP);
  const toLocalDir = (d) => vec2(d.x.mul(uFrame.z).sub(d.z.mul(uFrame.w)), d.x.mul(uFrame.w).add(d.z.mul(uFrame.z)));   // world -> piece (sg.rotation.y)
  const toLocal = (P) => toLocalDir(vec3(P.x.sub(uFrame.x), 0, P.z.sub(uFrame.y)));
  const uShift = uniform(new THREE.Vector2());                          // L351: where the car stands in the lattice's own frame (the travel, reduced)
  const toLat = (P) => toLocal(P).add(uShift);
  const edgeFade = (P) => smoothstep(R_FIELD - CELL - 60, R_FIELD - CELL - 8, length(toLocal(P)));   // the field's rim, gone before the wrap could show it
  const fieldM = Fn(([el]) => mix(cHaze, cTop, pow(el.max(0), 0.5)));

  // ---- THE SKY: a function of a direction above the horizon, folded by the well's mirrors (D3: the azimuth folded into 60 degrees) ----
  const W60 = Math.PI / 3, W120 = (2 * Math.PI) / 3;
  const sky = Fn(([d]) => {
    const dl = toLocalDir(d), el = d.y.max(0), ang = acos(el.min(1));
    const az = atan(dl.y, dl.x), x0 = fract(az.sub(PSI).div(W120)).mul(W120), x = x0.min(float(W120).sub(x0));   // x in [0, 60 deg]
    const col = fieldM(el).toVar();
    const u = x.mul(6 / W60), v = el.mul(9), t = uT;
    const w1 = sin(v.mul(1.1).add(sin(u.mul(1.3).add(t.mul(0.05))).mul(1.7)).add(t.mul(0.03)));
    const ph = u.mul(1.2).add(v.mul(1.6)).add(w1.mul(2.2));
    const band = pow(sin(ph).mul(0.5).add(0.5), 3.0).mul(sin(ph.mul(3.1).add(w1)).mul(0.15).add(0.85));
    const ph2 = u.mul(2.6).sub(v.mul(2.2)).add(w1.mul(1.4)).add(t.mul(0.02)), band2 = pow(sin(ph2).mul(0.5).add(0.5), 6.0);
    const mid = smoothstep(0.01, 0.08, el).mul(float(1).sub(smoothstep(0.75, 1.0, el)));
    col.addAssign(cKey.mul(1.5).sub(col).mul(band).mul(0.75).mul(mid));
    col.assign(mix(col, cHue.mul(0.8).add(0.18), band2.mul(0.45).mul(mid)));
    col.mulAssign(float(1).sub(band.mul(w1.mul(0.5).add(0.5)).mul(0.10).mul(mid)));
    const sx = min(x, float(W60).sub(x)), sw = el.mul(0.004).add(0.0025);                                // the fold seams, split like light at a mirror's edge
    const seam = vec3(exp(sx.div(sw).pow(2).negate()), exp(sx.sub(0.0035).div(sw).pow(2).negate()), exp(sx.sub(0.007).div(sw).pow(2).negate()));
    col.addAssign(cHue.mul(seam).mul(0.5).mul(smoothstep(0.01, 0.12, el)).mul(float(1).sub(smoothstep(0.5, 0.9, el))));
    col.addAssign(cKey.mul(exp(ang.mul(ang).mul(-70)).mul(16).add(exp(ang.mul(-4.5)).mul(0.45))));   // the key at the zenith
    return mix(col, cKey.mul(1.25), uFlash);
  });

  // ---- the group: every image of the well within reach, breadth first (the generation is the number of bounces) ----
  const images = [];   // (x, z) -> (a x + b z + tx, c x + d z + tz)
  { const seen = new Set(['0,0']), q = [{ a: 1, b: 0, c: 0, d: 1, tx: 0, tz: 0, gen: 0 }];
    while (q.length) { const g = q.shift();
      for (const n of NRM) { const ra = 1 - 2 * n[0] * n[0], rb = -2 * n[0] * n[1], rd = 1 - 2 * n[1] * n[1], rtx = 2 * R_IN * n[0], rtz = 2 * R_IN * n[1];   // p -> p - 2 (n.p - R) n
        const h = { a: g.a * ra + g.b * rb, b: g.a * rb + g.b * rd, c: g.c * ra + g.d * rb, d: g.c * rb + g.d * rd, tx: g.a * rtx + g.b * rtz + g.tx, tz: g.c * rtx + g.d * rtz + g.tz, gen: g.gen + 1 };
        const key = `${Math.round(h.tx * 10)},${Math.round(h.tz * 10)}`; if (seen.has(key) || Math.hypot(h.tx, h.tz) > R_CARS + CELL) continue;
        seen.add(key); h.det = h.a * h.d - h.b * h.c; images.push(h); q.push(h); } } }
  const GENS = images.length ? Math.max(...images.map((g) => g.gen)) : 0;

  // ---- the walls' glass: silvered a little (each wall seen through goes a step further into silver light), mullions, a sheen up its height ----
  const fogOf = (k) => float(1).sub(exp(length(cameraPosition.sub(positionWorld)).div(-k)));
  const glass = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide });
  { const P = positionWorld, p = toLat(P), pc = toLocal(P), dist = length(cameraPosition.sub(P)), y = P.y.abs();
    // which wall this is: the family whose line the point lies on; along it, the mullions
    const fam = NRM.map((n, k) => { const s = p.x.mul(n[0]).add(p.y.mul(n[1])).sub(R_IN), dd = abs(fract(s.div(SPAN).add(0.5)).sub(0.5)); return { dd, a: p.x.mul(TAN[k][0]).add(p.y.mul(TAN[k][1])), off: abs(pc.x.mul(n[0]).add(pc.y.mul(n[1]))) }; });
    const is0 = fam[0].dd.lessThan(fam[1].dd).and(fam[0].dd.lessThan(fam[2].dd)), is1 = fam[1].dd.lessThan(fam[2].dd);
    const a = select(is0, fam[0].a, select(is1, fam[1].a, fam[2].a));
    // L351: the glass is the walls near the car; as the place streams, a wall going out of that reach fades rather than vanishing
    const near = TRAVEL ? float(1).sub(smoothstep(R_GLASS, R_GLASS + 8, select(is0, fam[0].off, select(is1, fam[1].off, fam[2].off)))).mul(float(1).sub(edgeFade(P))).mul(smoothstep(2, 7, select(is0, fam[0].off, select(is1, fam[1].off, fam[2].off)))) : float(1);   // and a wall the car is passing through is no sheet across it
    const lw = dist.mul(0.0009).add(0.07);                                                              // a mullion never thinner than about a pixel
    const mx = abs(fract(a.div(MUL_X)).sub(0.5)).mul(MUL_X), my = abs(fract(y.div(MUL_Y)).sub(0.5)).mul(MUL_Y);
    const onX = smoothstep(float(MUL_X / 2).sub(lw.mul(1.5)), float(MUL_X / 2).sub(lw.mul(0.5)), mx), onY = smoothstep(float(MUL_Y / 2).sub(lw.mul(1.5)), float(MUL_Y / 2).sub(lw.mul(0.5)), my);
    const mull = float(1).sub(float(1).sub(onX).mul(float(1).sub(onY)));
    const V = normalize(cameraPosition.sub(P)), N = normalize(TSL.normalWorld), fr = pow(float(1).sub(abs(dot(N, V))), 3);
    const sheen = sin(y.mul(0.05).sub(uT.mul(0.08)).add(a.mul(0.01))).mul(0.5).add(0.5);
    const far = exp(dist.div(-160));
    const silver = mix(vec3(0.86, 0.89, 0.93), cHue.mul(0.5).add(0.5), sheen.mul(0.3));
    const edge = mix(vec3(0.40, 0.45, 0.53), cHue.mul(0.8).add(0.1), sheen.mul(0.4));
    glass.colorNode = mix(silver, edge, mull.mul(far));
    glass.opacityNode = float(0.06).add(fr.mul(0.22)).add(mull.mul(Q.has('mmull') ? 0.32 : 0).mul(far)).mul(uP).mul(near).min(0.9);   // mullions tried and dropped (a grid of stripes); on with &mmull
  }
  // the bars along the walls' tops: steel, a sheen of the glass's hue and gold running along them, into the light with distance
  const steel = new THREE.MeshBasicNodeMaterial();
  { const dist = length(cameraPosition.sub(positionWorld)), sh = sin(dist.mul(0.045).sub(uT.mul(0.25))).mul(0.5).add(0.5);
    const core = mix(vec3(0.36, 0.40, 0.48), mix(cHue, vec3(1.0, 0.66, 0.16), sh).mul(0.9), smoothstep(0.2, 1.0, sh).mul(0.55));
    steel.colorNode = mix(core, fieldM(float(0.02)), max(max(fogOf(300).mul(0.97), float(1).sub(uP)), TRAVEL ? edgeFade(positionWorld) : float(0))); }
  // the seams where two walls meet: thin crystal edges, iridescent with the angle to the eye
  const crystal = new THREE.MeshBasicNodeMaterial();
  { const V = normalize(cameraPosition.sub(positionWorld)), N = normalize(TSL.normalWorld), c = abs(dot(N, V)), fr = pow(float(1).sub(c), 1.5);
    const film = vec3(cos(fr.mul(7).add(uT.mul(0.1))), cos(fr.mul(7).add(2.1).add(uT.mul(0.1))), cos(fr.mul(7).add(4.2).add(uT.mul(0.1)))).mul(0.5).add(0.5);
    const body = mix(vec3(0.80, 0.84, 0.90), film.mul(0.85), fr.mul(0.9)).mul(mix(0.82, 1.08, c));
    const close = TRAVEL ? float(1).sub(smoothstep(3, 8, length(toLocal(positionWorld)))).max(float(1).sub(smoothstep(2, 6, length(cameraPosition.xz.sub(positionWorld.xz))))) : float(0);   // L351: a seam passing through the car or the camera goes into the light
    crystal.colorNode = mix(body, fieldM(float(0.02)), max(max(fogOf(320).mul(0.96), float(1).sub(uP)), TRAVEL ? edgeFade(positionWorld).max(close) : float(0))); }

  // ---- dress: the walls and their seams ----
  let glassList = [], glassIms = [], root = null, carSets = [], smokeSets = [], cullOff = false, capturing = false;
  const M4 = new THREE.Matrix4(), M5 = new THREE.Matrix4(), RY = new THREE.Matrix4(), FZ = new THREE.Matrix4().makeScale(1, 1, -1), OFF = new THREE.Matrix4();
  const Y = new THREE.Vector3(0, 1, 0), Qt = new THREE.Quaternion(), V0 = new THREE.Vector3(), S0 = new THREE.Vector3();
  const gMat = (g) => M4.set(g.a, 0, g.b, g.tx, 0, 1, 0, 0, g.c, 0, g.d, g.tz, 0, 0, 0, 1);
  const quad = (parent, list) => list.map(([sy, sz]) => { const g = new THREE.Group(); g.scale.set(1, sy, sz); parent.add(g); return g; });
  let nWalls = 0;
  function dress(slot, rec) {
    const sg = slot.sg; root = new THREE.Group(); rec.holder.add(root);
    uFrame.value.set(sg.position.x, sg.position.z, Math.cos(sg.rotation.y), Math.sin(sg.rotation.y));
    const M = Math.ceil(R_FIELD / SPAN) + 1, walls = [], seams = [];
    for (const n of NRM) for (let m = -M; m <= M; m++) { const off = R_IN + m * SPAN; if (Math.abs(off) >= R_FIELD) continue; walls.push({ n, off, len: 2 * Math.sqrt(R_FIELD * R_FIELD - off * off) }); }
    const n0 = NRM[0], n1 = NRM[1], det = n0[0] * n1[1] - n0[1] * n1[0];
    for (let i = -M; i <= M; i++) for (let j = -M; j <= M; j++) { const c0 = R_IN + i * SPAN, c1 = R_IN + j * SPAN, x = (c0 * n1[1] - c1 * n0[1]) / det, z = (n0[0] * c1 - n1[0] * c0) / det; if (Math.hypot(x, z) < R_FIELD) seams.push([x, z]); }
    // each wall is one long pane along its whole line, above the water, and its image under it (drawn before the water, which lays its reflectance over it)
    const near = walls.filter((w) => Math.abs(w.off) <= R_GLASS + CELL + 8); glassList = near; glassIms = [];   // L351: travelling, the glass is chosen each frame from those that can come near
    for (const [y0, ro] of [[H / 2, 9], [-H / 2, 2]]) { const im = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, H), glass, near.length);
      near.forEach((w, k) => { Qt.setFromAxisAngle(Y, Math.atan2(w.n[0], w.n[1])); M5.compose(V0.set(w.n[0] * w.off, y0, w.n[1] * w.off), Qt, S0.set(w.len, 1, 1)); im.setMatrixAt(k, M5); });
      im.frustumCulled = false; im.renderOrder = ro; glassIms.push({ im, y0 }); if (!Q.has('mnoglass')) root.add(im); }   // &mnoglass: a cost split only
    nWalls = walls.length;
    const barIm = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.22, 0.22), steel, walls.length * 2);
    walls.forEach((w, k) => { Qt.setFromAxisAngle(Y, Math.atan2(w.n[0], w.n[1])); for (const sy of [1, -1]) { M5.compose(V0.set(w.n[0] * w.off, sy * H, w.n[1] * w.off), Qt, S0.set(w.len, 1, 1)); barIm.setMatrixAt(k * 2 + (sy > 0 ? 0 : 1), M5); } });
    barIm.frustumCulled = false; root.add(barIm);
    const seamIm = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.42, 0.42, 2 * H, 6, 1), crystal, seams.length);
    seams.forEach(([x, z], k) => seamIm.setMatrixAt(k, M4.makeTranslation(x, 0, z))); seamIm.frustumCulled = false; root.add(seamIm);
    // the shared smoke in the mirrors (off by default: the shared arc runs out past the walls, so its images came back into the well over the car)
    const sets = quad(root, [[1, 1], [1, -1]]); smokeSets = [];
    const srcs = []; rec.holder.traverse((o) => { if (o.isMesh && !o.isInstancedMesh && o.geometry.attributes.sheen) srcs.push(o); });
    if (Q.has('msmoke')) for (const o of srcs) sets.forEach((grp, q) => { const im = new THREE.InstancedMesh(o.geometry, o.material, images.length); im.frustumCulled = false; im.renderOrder = 8; im.count = 0; grp.add(im); smokeSets.push({ im, q, src: o }); });
    if (TRAVEL && !Q.has('mribbons')) { for (const o of rec.holder.children) if (o !== root) o.visible = false; for (const o of rec.mirror.children) o.visible = false; }   // L351: the shared slide's smoke stands in the car's frame, so it would travel with the car
    rec.mirrorPiece = true;
  }

  // ---- AGE: one ramp from the present to the far past, warm near and cool far (gold, rose, violet, a cold blue). The echoes round the car and the
  // images in the mirrors both take their colour from it, so a thing's colour says how long ago it was ----
  const AGE = [[1.0, 0.60, 0.10], [1.0, 0.20, 0.50], [0.56, 0.22, 1.0], [0.10, 0.58, 1.0]];
  const ramp = Fn(([t]) => { const s = clamp(t, 0, 1).mul(AGE.length - 1);
    return mix(mix(mix(vec3(...AGE[0]), vec3(...AGE[1]), smoothstep(0, 1, s)), vec3(...AGE[2]), smoothstep(1, 2, s)), vec3(...AGE[3]), smoothstep(2, 3, s)); });

  // ---- the TRAIL: the car's own past, stood where it was. K echoes, each the car as it stood D seconds before the one in front of it, a little larger
  // (the trail opens outward, as a feedback loop zooms), coloured by its age and fading with it. Above and under the water, like the car ----
  const TIMES0 = Q.has('mtimes') ? Q.get('mtimes').split(',').map(Number).filter((x) => x > 0) : (TRAVEL && !Q.has('mk') && !Q.has('md') ? [0.2, 0.6, 1.2] : null);   // L359: variant C, his pick, is the default   // L357: the echoes' ages, s (further back, so the path's bend shows)
  const K = TIMES0 ? TIMES0.length : Math.max(0, Math.round(Q.has('mk') ? +Q.get('mk') : 3)), D = +Q.get('md') || (TRAVEL ? 0.12 : 0.8), GROW = Q.has('mgrow') ? +Q.get('mgrow') : (TRAVEL ? 0.02 : 0.07);   // tried: 5 at 0.45 s, 0.06 (a cloud over the car); 4, and under the water too (+12 points)
  const TAU = +Q.get('mtau') || D, TIMES = TIMES0 || Array.from({ length: K }, (_, i) => (i + 1) * D), NEAR = !Q.has('mnonear');
  const uEA = TIMES.map(() => uniform(1));   // L357: each echo's own fade: one that comes nearer the camera than the car fades, so a long trail cannot tangle over the car facing away
  const TYRE = TRAVEL && Q.has('mtyre'), SMK_AGE = TYRE ? (+Q.get('mtyre') || 2.2) : 0, SMK_N = 40; let smoke = null;
  let FWD = +Q.get('mfwd') || 1, wheel = null, lastDt = 0, lastPsi = 0; const uWheel = uniform(0);   // L351: which way the car's nose points in its own frame (found from the tyres); the wheels' turn                                    // s: each generation in the mirrors lags the one it was reflected from by the trail's own beat
  const ghostMat = (plane, flip) => { const m = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: true, side: flip ? THREE.BackSide : THREE.FrontSide });
    const t = varying(float(instanceIndex)).div(Math.max(1, K - 1)), rim = pow(float(1).sub(dot(TSL.normalView, TSL.positionViewDirection).abs()), 1.6);
    m.colorNode = ramp(t).mul(mix(0.70, 1.10, rim));
    const ii = varying(float(instanceIndex)); let ea = float(0); uEA.forEach((u, k) => { ea = ea.add(u.mul(float(1).sub(abs(ii.sub(k)).min(1)))); });
    m.opacityNode = mix(0.78, 0.34, t).mul(rim.mul(0.55).add(0.45)).mul(uP).mul(ea);
    if (!Q.has('mnodepth')) m.depthNode = behind(t.mul(Math.max(1, K - 1) * 1.5).add(1));   // each echo behind the one newer than it: they stack outward by age, the newest nearest the car
    m.clippingPlanes = plane ? [plane] : null; return m; };
  // the AURA on the present car: a shell a hand's width out, behind it in depth (so a band round its outline), warm, breathing slowly between gold and rose
  const AURA_W = Q.has('maura') ? +Q.get('maura') : 0.10;
  const auraMat = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: true });
  { const fr = pow(float(1).sub(dot(TSL.normalView, TSL.positionViewDirection).abs()), 1.3), br = sin(uT.mul(0.9)).mul(0.5).add(0.5);
    auraMat.positionNode = positionLocal.add(normalLocal.mul(AURA_W));
    auraMat.colorNode = mix(vec3(...AGE[0]), vec3(1.0, 0.36, 0.42), br.mul(0.6)).mul(1.1);
    auraMat.opacityNode = float(1).sub(pow(fr, 3)).mul(0.62).mul(uP); auraMat.depthNode = behind(); auraMat.clippingPlanes = ABOVE ? [ABOVE] : null; }

  // ---- wear: the car's images. Each mesh of the car, instanced into four groups ([plain, mirrored in a wall] x [above, under the water]), so every
  // instance matrix is a proper rotation and three flips the winding per group. The images take no live light, only the place's (env) and a rim.
  // L350: each takes the AGE ramp by its distance from the car (the generations go out with distance), and fades into the light with it ----
  let echoSets = [], auraMeshes = [], meshInfo = [];
  function wear(slot, model, rec) {
    const mk = (m) => { const d = m.clone(); d.lightsNode = lights([]); d.clippingPlanes = null; d.positionNode = null;
      const rim = pow(float(1).sub(dot(TSL.normalView, TSL.positionViewDirection).abs()), 2), age = clamp(length(toLocal(positionWorld)).sub(R_IN * 1.6).div(R_CARS - R_IN * 1.6), 0, 1);
      const hue = ramp(age), lum = dot(TSL.output.rgb, vec3(0.30, 0.59, 0.11));
      d.emissiveNode = hue.mul(rim).mul(0.6);
      const dyed = mix(TSL.output.rgb, hue.mul(lum.mul(0.9).add(0.35)), float(0.55).add(age.mul(0.15))).add(hue.mul(rim).mul(0.35));
      const dc = length(toLocal(positionWorld)), gone = TRAVEL ? smoothstep(R_CARS - 18, R_CARS - 2, dc).max(float(1).sub(smoothstep(7, 15, dc))) : float(0);   // L351: an image the travel brings close, or takes to the edge of the kept ones, goes into the light
      d.outputNode = vec4(mix(dyed, fieldM(float(0.02)), max(max(fogOf(150).mul(0.85), float(1).sub(uP)), gone)), TSL.output.a); return d; };
    const matOf = new Map(), sets = quad(root, [[1, 1], [1, -1], [-1, 1], [-1, -1]]); carSets = [];
    // L356: one car and its trail only. The car's images in the mirrors are not built (his 07:03: they read as left over from the first pass); &mimg brings them back
    if (Q.has('mimg')) model.group.traverse((o) => { if (!o.isMesh) return; if (!matOf.has(o.material)) matOf.set(o.material, mk(o.material));
      sets.forEach((grp, q) => { const im = new THREE.InstancedMesh(o.geometry, matOf.get(o.material), images.length); im.frustumCulled = false; im.count = 0; grp.add(im); carSets.push({ im, q }); }); });
    rec.mirrorYaw = new Array(GENS + 1).fill(0); rec.mirrorOff = model.group.position.clone();
    // the trail: one instanced mesh per car mesh, K echoes, above the water and mirrored under it
    echoSets = []; const meshes = []; model.group.traverse((o) => { if (o.isMesh) meshes.push(o); });
    meshInfo = meshes.map((o) => { o.geometry.computeBoundingSphere(); return { tris: Math.round((o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3), r: +o.geometry.boundingSphere.radius.toFixed(2) }; });
    if (K > 0 && !Q.has('mnoecho')) for (const [sy, plane] of (Q.has('mbelow') ? [[1, ABOVE], [-1, BELOW]] : [[1, ABOVE]])) {   // under the water too with &mbelow (measured: the trail's cost is its triangles, and the water shows it faintly)
      const grp = new THREE.Group(); grp.scale.y = sy; slot.sg.add(grp); const mat = ghostMat(plane, sy < 0);
      for (const o of meshes) { const im = new THREE.InstancedMesh(o.geometry, mat, K); im.frustumCulled = false; im.renderOrder = sy > 0 ? 10 : 3; grp.add(im); echoSets.push(im); } }
    auraMeshes = []; if (AURA_W > 0 && !Q.has('mnoaura')) for (const o of meshes) { const a = new THREE.Mesh(o.geometry, auraMat); a.renderOrder = 11; o.add(a); auraMeshes.push(a); }
    // L351: THE WHEELS TURN. Found from the tyres (the core gives a tyre roughness 0.88): per corner the axle's centre, radius and width. The
    // narrower pair is taken for the front, which gives the nose's direction. Everything inside a wheel's drum turns about its axle (the rim, the tyre)
    wheel = null; const tyres = meshes.filter((o) => o.material && o.material.roughness === 0.88);
    if (tyres.length && !Q.has('mnowheel')) { const P = []; for (const o of tyres) { const a = o.geometry.attributes.position; for (let i = 0; i < a.count; i++) P.push([a.getX(i), a.getY(i), a.getZ(i)]); }
      const mid = (k) => { let lo = Infinity, hi = -Infinity; for (const p of P) { lo = Math.min(lo, p[k]); hi = Math.max(hi, p[k]); } return (lo + hi) / 2; }, mx = mid(0), mz = mid(2);
      const C = [0, 1, 2, 3].map((q) => { const b = [[Infinity, -Infinity], [Infinity, -Infinity], [Infinity, -Infinity]]; let n = 0;
        for (const p of P) if ((p[0] > mx) === !!(q & 1) && (p[2] > mz) === !!(q & 2)) { n++; for (let k = 0; k < 3; k++) { b[k][0] = Math.min(b[k][0], p[k]); b[k][1] = Math.max(b[k][1], p[k]); } }
        return n ? { c: b.map((x) => (x[0] + x[1]) / 2), r: (b[1][1] - b[1][0]) / 2, hw: (b[0][1] - b[0][0]) / 2, n } : null; });
      if (C.every(Boolean)) { const wFront = C[2].hw + C[3].hw, wBack = C[0].hw + C[1].hw;   // q & 2: the +z pair
        if (!Q.has('mfwd')) FWD = wFront < wBack ? 1 : (wFront > wBack ? -1 : 1);
        wheel = { r: C.reduce((s, c) => s + c.r, 0) / 4, corners: C.map((c) => ({ c: c.c.map((x) => +x.toFixed(3)), r: +c.r.toFixed(3), hw: +c.hw.toFixed(3) })), fwd: FWD, widthPlusZ: +wFront.toFixed(3), widthMinusZ: +wBack.toFixed(3) };
        const V4 = C.map((c) => vec4(c.c[0], c.c[1], c.c[2], c.r)), HW = C.map((c) => float(c.hw));
        const spin = Fn(([p]) => { const r = p.x.greaterThan(mx), f = p.z.greaterThan(mz), c = select(f, select(r, V4[3], V4[2]), select(r, V4[1], V4[0])), hw = select(f, select(r, HW[3], HW[2]), select(r, HW[1], HW[0]));
          const dy = p.y.sub(c.y), dz = p.z.sub(c.z), inside = abs(p.x.sub(c.x)).lessThan(hw.add(0.03)).and(dy.mul(dy).add(dz.mul(dz)).lessThan(c.w.add(0.02).mul(c.w.add(0.02))));
          const cw = cos(uWheel), sw = sin(uWheel);
          return select(inside, vec3(p.x, c.y.add(dy.mul(cw)).sub(dz.mul(sw)), c.z.add(dy.mul(sw)).add(dz.mul(cw))), p); });
        if (rec.twin) for (const [m, d] of rec.twin) { m.positionNode = spin(positionLocal); m.needsUpdate = true; if (wobbleAt) { d.positionNode = wobbleAt(spin(positionLocal)); d.needsUpdate = true; } } } }
    // L351 (&mtyre): SMOKE off the sliding rear tyres, in A's smoke (its material, a strip with a foot): a curtain stood up from each rear tyre's path
    // over the last SMK_AGE s, as tall as the slide is sideways (none running straight), spreading with age
    smoke = null;
    if (TYRE && wheel && ctx.smokeMat) { const rear = [0, 1].map((q) => (FWD > 0 ? wheel.corners[q] : wheel.corners[q + 2]));
      const mat = ctx.smokeMat(rec.pres, ctx.hue || [0.08, 0.76, 0.68], 520), matDn = mat.clone(); mat.clippingPlanes = [ABOVE]; matDn.clippingPlanes = [BELOW]; matDn.colorNode = mat.colorNode; matDn.opacityNode = mat.opacityNode; if (wobbleAt) matDn.positionNode = wobbleAt(positionLocal);
      const NS = SMK_N, n2 = NS * 2, strips = rear.map((w, j) => { const g = new THREE.BufferGeometry(), idx = [];
        const A = (name, arr, n) => { const a = new THREE.BufferAttribute(arr, n); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(name, a); return arr; };
        const pos = A('position', new Float32Array(n2 * 3), 3), uvs = A('uv', new Float32Array(n2 * 2), 2), ar = A('arc', new Float32Array(n2), 1);
        A('sheen', new Float32Array(n2).map((_, o) => (o % 2 ? 0.92 : 0.18)), 1); A('seed', new Float32Array(n2).fill(0.3 + j * 0.37), 1); A('ring', new Float32Array(n2), 1); A('foot', new Float32Array(n2).fill(1), 1);
        for (let i = 0; i < NS; i++) for (let k = 0; k < 2; k++) { uvs[(i * 2 + k) * 2] = i / (NS - 1); uvs[(i * 2 + k) * 2 + 1] = k ? 1 : -1; }
        for (let i = 0; i < NS - 1; i++) { const o = i * 2; idx.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); } g.setIndex(idx);
        const up = new THREE.Mesh(g, mat), dn = new THREE.Mesh(g, matDn); up.frustumCulled = dn.frustumCulled = false; up.renderOrder = 8; dn.renderOrder = 2;
        const gd = new THREE.Group(); gd.scale.y = -1; gd.add(dn); slot.sg.add(up, gd); return { w: [w.c[0] + rec.mirrorOff.x, w.c[2] + rec.mirrorOff.z], g, pos, ar, meshes: [up, dn] }; });
      smoke = { strips, NS }; }
    rec.trailT = 0; rec.trail = [];
    rec.mirrorTris = model.tris;
  }

  // ---- each frame: the travel, the place streamed past, the trail along the path, the images in view ----
  const frustum = new THREE.Frustum(), PV = new THREE.Matrix4(), sphere = new THREE.Sphere(new THREE.Vector3(), 3.2);
  let shown = 0;
  const S1 = new THREE.Vector3(), PS = [0, 0, 0, 0], tv = { psi: null, x: 0, z: 0 };
  const WAVE = +Q.get('mwave') || 30, WMAX = +Q.get('mwheel') || 14, SPD = TRAVEL ? SPEED : 0;   // m/s: how fast the car's past runs out through the mirrors; rad/s: the wheels' cap (a 30 fps clip strobes above it)
  // the car's state `ago` seconds back, from its own record [t, angle, x, z, travel]; before the record began it went straight on (and, standing, turned
  // at the hub's slow turn)
  const past = (rec, ago, o) => { const h = rec.trail, t = rec.trailT - ago;
    if (t <= h[0][0]) { const e = h[0], b = e[0] - t; o[0] = e[1] - (TRAVEL ? 0 : TURN * b); o[1] = e[2] - SPD * FWD * Math.sin(e[4]) * b; o[2] = e[3] - SPD * FWD * Math.cos(e[4]) * b; o[3] = e[4]; return o; }
    let lo = 0, hi = h.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (h[m][0] > t) hi = m; else lo = m; }
    const p = h[lo], q = h[hi], f = q[0] === p[0] ? 1 : Math.min(1, (t - p[0]) / (q[0] - p[0]));
    o[0] = p[1] + (q[1] - p[1]) * f; o[1] = p[2] + (q[2] - p[2]) * f; o[2] = p[3] + (q[3] - p[3]) * f; o[3] = p[4] + (q[4] - p[4]) * f; return o; };
  function tick(dt, camera, slot, rec) {
    if (!rec || !root) return; uP.value = rec.pres.value; if (!rec.mirrorYaw) return;
    const held = !(dt > 0), th = slot.angle;
    if (tv.psi === null) tv.psi = th;
    if (!held) { if (TRAVEL) { tv.psi += (th - tv.psi) * (1 - Math.exp(-dt / MLAG)); tv.x += SPEED * FWD * Math.sin(tv.psi) * dt; tv.z += SPEED * FWD * Math.cos(tv.psi) * dt;
        if (wheel) uWheel.value += Math.max(-WMAX, Math.min(WMAX, SPEED * FWD * Math.cos(tv.psi - th) / wheel.r)) * dt; }
      rec.trailT += dt; }
    if (!held || !rec.trail.length) { rec.trail.push([rec.trailT, th, tv.x, tv.z, tv.psi]); const keep = Math.max(TIMES[K - 1] || 0, R_CARS / WAVE, SMK_AGE) + 1; while (rec.trail.length > 2 && rec.trail[1][0] < rec.trailT - keep) rec.trail.shift(); }
    else rec.trail[rec.trail.length - 1][1] = th;   // a still: the car stands at the angle it was set to
    // the place, streamed: the lattice stands where the travel puts it, modulo its own translations
    const [xr, zr] = TRAVEL ? reduce(tv.x, tv.z) : [0, 0];
    root.position.set(-xr, 0, -zr); uShift.value.set(xr, zr);
    if (uFlow && TRAVEL) { const c = Math.cos(slot.sg.rotation.y), s = Math.sin(slot.sg.rotation.y); uFlow.value.set(tv.x * c + tv.z * s, -tv.x * s + tv.z * c); }
    for (const { im, y0 } of glassIms) { let n = 0;
      for (const w of glassList) { if (Math.abs(w.off - (w.n[0] * xr + w.n[1] * zr)) > (TRAVEL ? R_GLASS + 8 : R_GLASS)) continue;
        Qt.setFromAxisAngle(Y, Math.atan2(w.n[0], w.n[1])); M5.compose(V0.set(w.n[0] * w.off, y0, w.n[1] * w.off), Qt, S0.set(w.len, 1, 1)); im.setMatrixAt(n++, M5); }
      im.count = n; im.instanceMatrix.needsUpdate = true; }
    // the trail: each echo where the car WAS in the place, at the angle it had then
    if (echoSets.length) { camera.updateMatrixWorld(); S1.set(0, 0.7, 0).applyMatrix4(slot.sg.matrixWorld); const dCar = S1.distanceTo(camera.position);
      for (let k = 1; k <= K; k++) { const s = 1 + GROW * k; past(rec, TIMES[k - 1], PS);
        if (NEAR) { S1.set(PS[1] - tv.x, 0.7, PS[2] - tv.z).applyMatrix4(slot.sg.matrixWorld); const d = dCar - S1.distanceTo(camera.position), f = Math.min(1, Math.max(0, (d - 1.5) / 3)); uEA[k - 1].value = 1 - f * f * (3 - 2 * f); }
        M5.makeTranslation(PS[1] - tv.x, 0, PS[2] - tv.z).multiply(RY.makeRotationY(PS[0])).multiply(M4.makeScale(s, s, s)).multiply(OFF.makeTranslation(rec.mirrorOff.x, rec.mirrorOff.y, rec.mirrorOff.z));
        for (const im of echoSets) im.setMatrixAt(k - 1, M5); }
      for (const im of echoSets) { im.instanceMatrix.needsUpdate = true; im.visible = !capturing; } }
    camera.updateMatrixWorld(); PV.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); frustum.setFromProjectionMatrix(PV);
    const sgW = slot.sg.matrixWorld, idx = [[], [], [], []];
    images.forEach((g, k) => { const ix = g.a * xr + g.b * zr + g.tx - xr, iz = g.c * xr + g.d * zr + g.tz - zr, r = Math.hypot(ix, iz); g.r = r;
      if (TRAVEL && (r > R_CARS || r < 6)) return;
      for (const below of (Q.has('mnoimgbelow') ? [0] : [0, 1])) {   // &mnoimgbelow: the images' own reflections in the water left out (a cost lever)
        sphere.center.set(ix, below ? -0.6 : 0.6, iz).applyMatrix4(sgW);
        if (cullOff || frustum.intersectsSphere(sphere)) idx[(g.det < 0 ? 1 : 0) + below * 2].push(k); } });
    shown = idx[0].length + idx[1].length;
    // each image is the car as it was r / WAVE seconds ago (its past running out through the mirrors), stood where the mirrors put that past
    for (const set of carSets) { const list = idx[set.q]; let n = 0;
      for (const k of list) { const g = images[k]; past(rec, g.r / WAVE, PS); RY.makeRotationY(PS[0]); OFF.makeTranslation(rec.mirrorOff.x, rec.mirrorOff.y, rec.mirrorOff.z);
        gMat(g).multiply(M5.makeTranslation(xr + PS[1] - tv.x, 0, zr + PS[2] - tv.z)).multiply(RY).multiply(OFF); if (set.q % 2) M4.premultiply(FZ); set.im.setMatrixAt(n++, M4); }
      set.im.count = n; set.im.visible = n > 0 && !capturing; set.im.instanceMatrix.needsUpdate = true; }
    for (const set of smokeSets) { const list = idx[set.q].filter((k) => images[k].gen <= 2); let n = 0;
      for (const k of list) { gMat(images[k]); if (set.q % 2) M4.premultiply(FZ); M4.multiply(set.src.matrix); set.im.setMatrixAt(n++, M4); }
      set.im.count = n; set.im.visible = n > 0 && !capturing; set.im.instanceMatrix.needsUpdate = true; }
    if (smoke) for (const st of smoke.strips) { const N = smoke.NS;
      for (let i = 0; i < N; i++) { const a = (i / (N - 1)) * SMK_AGE; past(rec, a, PS); const c = Math.cos(PS[0]), s = Math.sin(PS[0]);
        const x = PS[1] - tv.x + st.w[0] * c + st.w[1] * s, z = PS[2] - tv.z - st.w[0] * s + st.w[1] * c, slip = Math.abs(Math.sin(PS[0] - PS[3]));
        const h = slip * (0.35 + 1.1 * a) * (1 - Math.exp(-i * 0.8));
        for (let k = 0; k < 2; k++) { const o = (i * 2 + k) * 3; st.pos[o] = x; st.pos[o + 1] = 0.02 + k * h; st.pos[o + 2] = z; st.ar[i * 2 + k] = SPD * (rec.trailT - a); } }
      st.g.attributes.position.needsUpdate = true; st.g.attributes.arc.needsUpdate = true; for (const m of st.meshes) m.visible = !capturing; }
    lastDt = dt; lastPsi = tv.psi;
  }
  const setPresence = (v) => { wM.value = v; };

  // ---- TRY (&mfb): a screen-space feedback loop. A trail buffer at half size: each frame it takes the last frame's coloured things (the car, its
  // echoes, its images; not the white and grey of the place), and keeps the trail it had, zoomed out from the car a little, turned a little round the
  // hue circle (towards the cold end) and faded. The frame is laid over the trail: the trail shows only where this frame is not itself coloured ----
  const FB = !Q.has('mnofb'), renderer = ctx.renderer;   // on: it cost under a point (rows in the hand-back); &mnofb for the frame without it
  const ZR = Q.has('fbz') ? +Q.get('fbz') : (TRAVEL ? 0 : 0.55), FADE = +Q.get('fbf') || (TRAVEL ? 2.6 : 0.7),   /* L359: C's feedback, no zoom, 2.6 s */ HUE_RATE = Q.has('fbh') ? +Q.get('fbh') : 0.8, FB_AMT = Q.has('fba') ? +Q.get('fba') : 0.8;   // tried 0.9 s, 1.1 rad/s, 0.85: a rainbow haze   // /s zoom; s life; rad/s hue; strength
  let fb = null;
  function feedback(scenePass, col) {
    if (!FB) return col;
    const rt = () => new THREE.RenderTarget(2, 2, { type: THREE.HalfFloatType, depthBuffer: false });
    const A = rt(), B = rt(), prev = TSL.texture(A.texture), src = TSL.texture(scenePass.getTexture('output')), show = TSL.texture(A.texture);
    const uZoom = uniform(1), uKeep = uniform(1), uHueA = uniform(0), uC = uniform(new THREE.Vector2(0.5, 0.5));
    // L351: the trail streams with the place. Each pixel is taken back onto a plane through the car square to the view, moved by the place's travel this
    // frame, and projected again: there the trail was a frame ago (toward the camera it grows, away it shrinks, across it slides)
    const uVP = uniform(new THREE.Matrix4()), uIVP = uniform(new THREE.Matrix4()), uCam = uniform(new THREE.Vector3()), uPn = uniform(new THREE.Vector3(0, 0, 1)), uPc = uniform(new THREE.Vector3()), uDel = uniform(new THREE.Vector3());
    const reproj = (q) => { const w = uIVP.mul(vec4(q.x.mul(2).sub(1), float(1).sub(q.y.mul(2)), 0.5, 1)), dir = w.xyz.div(w.w).sub(uCam), t = dot(uPn, uPc.sub(uCam)).div(dot(uPn, dir));
      const c = uVP.mul(vec4(uCam.add(dir.mul(t)).add(uDel), 1)); return vec2(c.x.div(c.w).mul(0.5).add(0.5), float(0.5).sub(c.y.div(c.w).mul(0.5))); };
    const satOf = (s) => { const hi = max(s.r, max(s.g, s.b)), lo = min(s.r, min(s.g, s.b)); return { hi, w: smoothstep(0.30, 0.65, float(1).sub(lo.div(hi.max(1e-3)))) }; };
    const step = Fn(() => {
      const uv = TSL.uv(), old = prev.sample(uC.add(reproj(uv).sub(uC).mul(uZoom))).toVar();
      const ax = vec3(0.57735), c = cos(uHueA), sn = sin(uHueA), v = old.rgb;   // the hue turned about the grey axis
      const turned = v.mul(c).add(TSL.cross(ax, v).mul(sn)).add(ax.mul(dot(ax, v)).mul(float(1).sub(c)));
      const s = src.sample(uv).rgb, S = satOf(s), sN = s.div(S.hi.max(1e-3)).clamp(0, 1), a = old.a.mul(uKeep), na = max(a, S.w);
      return vec4(mix(turned.max(0), sN, S.w.div(na.max(1e-3)).clamp(0, 1)), na); })();
    const mat = new THREE.NodeMaterial(); mat.fragmentNode = step; const quad = new THREE.QuadMesh(mat);
    fb = { A, B, prev, show, quad, uZoom, uKeep, uHueA, uC, uVP, uIVP, uCam, uPn, uPc, uDel, n: 0 };
    const tr = show.sample(TSL.screenUV), here = satOf(col.rgb).w, lum = dot(col.rgb, vec3(0.30, 0.59, 0.11));
    return vec4(mix(col.rgb, tr.rgb.mul(lum.min(1.2)), tr.a.mul(FB_AMT).mul(float(1).sub(here)).mul(uP)), col.a);
  }
  const V2 = new THREE.Vector2(), P3 = new THREE.Vector3();
  function feedbackStep(dt, camera, slot) {
    if (!fb || !(dt > 0) || capturing) return;
    renderer.getDrawingBufferSize(V2); const w = Math.max(2, V2.x >> 1), h = Math.max(2, V2.y >> 1);
    if (fb.A.width !== w || fb.A.height !== h) { fb.A.setSize(w, h); fb.B.setSize(w, h); }
    fb.uZoom.value = Math.exp(-ZR * dt); fb.uKeep.value = Math.exp(-dt / FADE); fb.uHueA.value = HUE_RATE * dt;
    P3.set(0, 0.7, 0).applyMatrix4(slot.sg.matrixWorld); fb.uPc.value.copy(P3); P3.project(camera); fb.uC.value.set(P3.x * 0.5 + 0.5, 0.5 - P3.y * 0.5);
    camera.updateMatrixWorld(); fb.uVP.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); fb.uIVP.value.copy(fb.uVP.value).invert(); fb.uCam.value.setFromMatrixPosition(camera.matrixWorld);
    fb.uPn.value.copy(fb.uPc.value).sub(fb.uCam.value).setY(0).normalize();
    { const c = Math.cos(slot.sg.rotation.y), s = Math.sin(slot.sg.rotation.y), ux = SPD * FWD * Math.sin(lastPsi) * dt, uz = SPD * FWD * Math.cos(lastPsi) * dt; fb.uDel.value.set(ux * c + uz * s, 0, -ux * s + uz * c); }
    fb.prev.value = fb.A.texture; const keep = renderer.getRenderTarget(); renderer.setRenderTarget(fb.B); fb.quad.render(renderer); renderer.setRenderTarget(keep);
    const t = fb.A; fb.A = fb.B; fb.B = t; fb.show.value = fb.A.texture; fb.n++;
  }
  return { sky, wM, setPresence, dress, wear, tick, feedback, feedbackStep,
    cullAll: (on) => { cullOff = on; capturing = on; for (const set of [...carSets, ...smokeSets]) if (on) set.im.visible = false; for (const im of echoSets) im.visible = !on; for (const a of auraMeshes) a.visible = !on; },   // the env capture: the walls, not the images (their materials would compile against the placeholder env)
    travel: () => tv, info: () => ({ travel: TRAVEL ? { speed: SPEED, lag: MLAG, wave: WAVE, psi: +(tv.psi || 0).toFixed(3), x: +tv.x.toFixed(1), z: +tv.z.toFixed(1), fwd: FWD, wheel } : null, meshInfo, K, D, grow: GROW, tau: TAU, aura: auraMeshes.length > 0, echoes: echoSets.length, rCars: R_CARS, images: images.length, gens: GENS, shown, rIn: R_IN, span: SPAN, H, walls: nWalls, psiDeg: +(PSI * 180 / Math.PI).toFixed(1) }) };
}
