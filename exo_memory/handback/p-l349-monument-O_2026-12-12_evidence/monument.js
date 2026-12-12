// L349 O (scratch), AMENDMENT 1 (his 04:16): the arrival space stays shared (A's light void and water); MONUMENT is a DRASTIC SURROUND round it.
// Its verb, from A's L337: "A T-180's downforce pushes along its own floor, so a wall is a road." Taken all the way, the surround is ROADS STANDING UP:
//   THE GATE   - a colossal stone loop beyond the car, a road that climbs, goes over on its back and comes down beside where it went in, and through
//                its mouth the gold tunnel of the shared grammar, rings drawing in to a white heart ("a little frightening").
//   THE RING   - more loops standing round the whole horizon, near and far, turned every way (face-on rings, edge-on arcs), going into the light.
//   THE GREAT ROAD - one road arching across the sky over the whole frame, springing from the horizon at both sides, laid back into the light.
// All real geometry, merged into ONE mesh (and its mirrored copy under the water): 2 draws. Its own shading only; the floor and sky are A's.
//   makeMonument(ctx) -> { build(holder, mirror, pres, rotY), smokeLine(side), tris }
export function makeMonument({ THREE, TSL, u, c, field, ABOVE, BELOW }) {
  const { Fn, vec3, float, positionWorld, cameraPosition, dot, length, exp, pow, sin, log, abs, smoothstep, mix, attribute, normalWorld, fract } = TSL;
  const { uT } = u;
  const { cKey, cZen, cGold } = c;
  const Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : new URLSearchParams('');
  const HUE = vec3(0.30, 0.55, 1.0), SLIT = 2.2;

  // ---- geometry, piece-local: x = a (along the hub camera's line through the car), y up, z = s (across it; s < 0 is the frame's left) ----
  // attributes: kind (0 a road face, 1 stone, 3 the tunnel), lu (across the road / round the tunnel), lv (along the road / into the tunnel)
  const G = { pos: [], nor: [], kind: [], lu: [], lv: [] };
  const quad = (p, n, k, lus, lvs) => { for (const j of [0, 1, 2, 0, 2, 3]) { G.pos.push(...p[j]); G.nor.push(...n[j]); G.kind.push(k); G.lu.push(lus[j]); G.lv.push(lvs[j]); } };
  const add3 = (p, q, k = 1) => [p[0] + q[0] * k, p[1] + q[1] * k, p[2] + q[2] * k];
  // a road swept along a frame list: q = { c (centre of its face), n (the face's normal), w (across, unit), l (arc length) }; width W, thickness T
  const ribbon = (qs, W, T) => {
    const h = W / 2, off = (q, x, d) => add3(add3(q.c, q.w, x), q.n, -d);
    for (let i = 0; i + 1 < qs.length; i++) {
      const q0 = qs[i], q1 = qs[i + 1], nb0 = q0.n.map((x) => -x), nb1 = q1.n.map((x) => -x), L = [q0.l, q0.l, q1.l, q1.l];
      const wn0 = q0.w.map((x) => -x), wn1 = q1.w.map((x) => -x);
      quad([off(q0, -h, 0), off(q0, h, 0), off(q1, h, 0), off(q1, -h, 0)], [q0.n, q0.n, q1.n, q1.n], 0, [-h, h, h, -h], L);               // the road
      quad([off(q0, h, T), off(q0, -h, T), off(q1, -h, T), off(q1, h, T)], [nb0, nb0, nb1, nb1], 1, [0, 0, 0, 0], L);                    // its underside
      quad([off(q0, h, 0), off(q0, h, T), off(q1, h, T), off(q1, h, 0)], [q0.w, q0.w, q1.w, q1.w], 1, [0, 0, 0, 0], L);                  // its edges
      quad([off(q0, -h, T), off(q0, -h, 0), off(q1, -h, 0), off(q1, -h, T)], [wn0, wn0, wn1, wn1], 1, [0, 0, 0, 0], L);
    }
  };
  // a loop: its foot at (a, s), its road running along bearing uA on the floor; radius R, width W, thickness T; a helix (it comes down beside where it went in)
  const loop = (a, s, uA, R, W, T, steps = 96, sink = 0) => {
    const U = [Math.cos(uA), 0, Math.sin(uA)], w = [-Math.sin(uA), 0, Math.cos(uA)], SH = W * 1.35, qs = [];
    for (let i = 0; i <= steps; i++) {
      const th = (i / steps) * 2 * Math.PI, sw = -SH / 2 + SH * (i / steps);
      const cc = [a + U[0] * R * Math.sin(th) + w[0] * sw, R * (1 - Math.cos(th)) - sink, s + U[2] * R * Math.sin(th) + w[2] * sw];
      qs.push({ c: cc, n: [-U[0] * Math.sin(th), Math.cos(th), -U[2] * Math.sin(th)], w, l: R * th });
    }
    ribbon(qs, W, T);
    return { U, w };
  };

  // THE GATE: the near loop, beyond the car to the left, its ring turned to the camera at a slant
  const LC = +Q.get('mondist') || 1350, ANG_C = -(+Q.get('monside') || 0.20), RL = +Q.get('monr') || 92;
  const CA = LC * Math.cos(ANG_C), CS = LC * Math.sin(ANG_C), uA = ANG_C + (+Q.get('monturn') || 0.95);
  const gate = loop(CA, CS, uA, RL, 34, 22, 128);
  // the gold tunnel through its mouth, straight away from the car (one looks into it, never at its outside), narrowing to a white heart
  { const DA = [CA / LC, CS / LC], mouth = RL * 0.86, M = 48, D = 14, TUN = 520, U = gate.U;
    for (let j = 0; j < D; j++) for (let i = 0; i < M; i++) {
      const z0 = j / D, z1 = (j + 1) / D, r0 = mouth * (1 - 0.86 * z0 ** 0.7), r1 = mouth * (1 - 0.86 * z1 ** 0.7), a0 = (i / M) * 2 * Math.PI, a1 = ((i + 1) / M) * 2 * Math.PI;
      const P = (z, r, an) => [CA + DA[0] * z * TUN + U[0] * r * Math.cos(an), RL + r * Math.sin(an), CS + DA[1] * z * TUN + U[2] * r * Math.cos(an)];
      const N = (an) => [-U[0] * Math.cos(an), -Math.sin(an), -U[2] * Math.cos(an)];
      quad([P(z0, r0, a0), P(z0, r0, a1), P(z1, r1, a1), P(z1, r1, a0)], [N(a0), N(a1), N(a1), N(a0)], 3, [a0, a1, a1, a0], [z0, z0, z1, z1]);
    } }

  // THE RING: loops standing round the whole horizon - [bearing off the view's line (rad, + right), distance (m), radius (m), turn of its road off the
  // line to it (rad: ~0 edge-on, an arc of road standing; ~pi/2 face-on, a ring)]
  const RING = [
    [0.34, 3000, 200, 0.22], [-0.46, 3400, 230, 1.25],                                  // middle distance: an arc of road standing edge-on, a ring face-on
    [0.13, 8200, 720, 1.0, 0.45], [-0.24, 9600, 860, 0.38, 0.3], [0.47, 7000, 600, 1.45, 0.55],          // far: giants towering out of the frame into the light
    [0.85, 2600, 170, 1.4], [-0.9, 3300, 240, 0.5], [1.5, 3000, 220, 0.9], [-1.6, 2500, 180, 1.2], [2.2, 3400, 260, 0.3], [-2.3, 3900, 280, 1.0], [3.0, 2800, 200, 0.6]];   // round the back, for the flight
  for (const [b, d, R, t, k = 0] of RING) loop(d * Math.cos(b), d * Math.sin(b), b + t, R, R * 0.36, R * 0.22, 72, k * R * 2);   // k: how far it stands sunk in the water (of its height)

  // THE GREAT ROAD: one road arching across the sky over the whole frame: a half-circle springing from the horizon either side, laid back into the light
  { const D = +Q.get('archd') || 3000, R = +Q.get('archr') || 1900, tau = +Q.get('archtau') || 1.2, W = 150, T = 60, steps = 160;
    const e1 = [0, 0, 1], e2 = [Math.sin(tau), Math.cos(tau), 0], ax = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]], qs = [];
    for (let i = 0; i <= steps; i++) {
      const th = Math.PI * (i / steps), r = [e1[0] * Math.cos(th) + e2[0] * Math.sin(th), e1[1] * Math.cos(th) + e2[1] * Math.sin(th), e1[2] * Math.cos(th) + e2[2] * Math.sin(th)];
      qs.push({ c: [D + R * r[0], R * r[1], R * r[2]], n: r.map((x) => -x), w: ax, l: R * th });
    }
    ribbon(qs, W, T);
  }

  const geo = new THREE.BufferGeometry(), F32 = (x) => new Float32Array(x);
  geo.setAttribute('position', new THREE.BufferAttribute(F32(G.pos), 3)); geo.setAttribute('normal', new THREE.BufferAttribute(F32(G.nor), 3));
  for (const k of ['kind', 'lu', 'lv']) geo.setAttribute(k, new THREE.BufferAttribute(F32(G[k]), 1));
  const tris = G.kind.length / 3;

  // ---- the shading: stone lit by the void's field and the key from above; a road face carries its lanes and its slit, a light running along it; the tunnel
  // gold in rings drawing inward; everything goes into the light with distance (A's field, so it stands IN the shared void), and with the piece's presence ----
  const stoneMat = (pres) => {
    const m = new THREE.MeshBasicNodeMaterial({ side: THREE.DoubleSide });
    m.colorNode = Fn(() => {
      const kind = attribute('kind', 'float'), lu = attribute('lu', 'float'), lv = attribute('lv', 'float'), n = normalWorld;
      const P = positionWorld, toC = cameraPosition.sub(P), dist = length(toC), V = toC.div(dist), el = V.y.negate().max(0);
      const isK = (k) => float(1).sub(smoothstep(0.0, 0.5, abs(kind.sub(k))));
      const up = n.y.max(0), down = n.y.negate().max(0), facing = dot(n, V).abs();
      const base = vec3(0.50, 0.505, 0.52).mul(+Q.get('monbase') || 0.3);   // cool grey stone, darker than the void, so distance reads as it goes into the light
      const lit = field(float(0.4)).mul(0.62).add(cKey.mul(up).mul(0.75)).sub(vec3(0.12, 0.12, 0.10).mul(down)).add(cZen.mul(pow(float(1).sub(facing), 3)).mul(0.2));
      const col = base.mul(lit).toVar();
      // a road face: its lanes, its courses, and the slit down its middle with a light running along it
      const aw = dist.mul(0.0007).add(0.06);
      const lane = float(1).sub(smoothstep(aw.mul(0.4), aw, abs(fract(abs(lu).div(8.5).add(0.5)).sub(0.5)).mul(8.5)));
      const crs = float(1).sub(smoothstep(aw.mul(0.4), aw, abs(fract(lv.div(18).add(0.5)).sub(0.5)).mul(18)));
      const slit = float(1).sub(smoothstep(aw.mul(0.5).add(SLIT / 2 - 0.2), aw.add(SLIT / 2), abs(lu)));
      const run = lv.sub(uT.mul(70).mod(1400)), cpulse = exp(run.mul(run).div(-1400));
      col.assign(mix(col, col.mul(0.92).add(HUE.mul(0.3).add(cZen.mul(0.45)).mul(lane).mul(0.5)).sub(crs.mul(0.03)), isK(0)));
      col.addAssign(mix(cGold, vec3(1.0, 0.96, 0.84), cpulse).mul(slit).mul(cpulse.mul(2.2).add(0.7)).mul(isK(0)));
      // THE TUNNEL: gold, in rings drawing in toward its heart; amber shade between them
      const rings = sin(log(lv.add(0.04)).mul(7.5).sub(uT.mul(0.35))).mul(0.5).add(0.5);
      const walls = mix(vec3(0.40, 0.17, 0.02), cGold.mul(1.2), pow(rings, 1.4).mul(0.85).add(0.15));
      const heart = smoothstep(0.55, 1.0, lv);
      col.assign(mix(col, mix(walls, vec3(1.0, 0.94, 0.76).mul(2.6), heart.mul(heart)), isK(3)));
      // into the light: with distance (the tunnel keeps more of its gold: the light comes out of it), and with the piece's presence
      const fog = float(1).sub(exp(dist.div(-(+Q.get('monfog') || 3600)))).mul(float(1).sub(isK(3).mul(0.6))).max(float(1).sub(pres));
      return mix(col, field(el.mul(0.4)), fog);
    })();
    return m;
  };

  function build(holder, mirror, pres, rotY) {
    const up = stoneMat(pres), dn = up.clone(); up.clippingPlanes = [ABOVE]; dn.clippingPlanes = [BELOW]; dn.colorNode = up.colorNode;
    const a = new THREE.Mesh(geo, up), b = new THREE.Mesh(geo, dn);
    for (const [m, g] of [[a, holder], [b, mirror]]) { m.rotation.y = rotY; m.frustumCulled = false; m.renderOrder = g === holder ? 0 : 1; g.add(m); }
    return { tris };
  }

  // the smoke's line, piece-local (a, s, y): from the car over the water to the gate's road, then up into the loop
  const smokeLine = (side) => {
    const U = gate.U, w = gate.w, SH = 34 * 1.35, fa = CA - U[0] * 60 - w[0] * SH / 2, fs = CS - U[2] * 60 - w[2] * SH / 2, line = [[1.5, side * 0.9, 0.02]];
    for (const t of [0.012, 0.05, 0.14, 0.3, 0.5, 0.7, 0.88, 1]) line.push([fa * t, fs * t + side * (0.9 + 6 * Math.sin(t * Math.PI)), 0.02]);
    for (const th of [0.2, 0.5, 0.8, 1.1, 1.4]) {
      const sw = -SH / 2 + SH * (th / (2 * Math.PI)) + side * 4, ru = (RL - 1.2) * Math.sin(th), y = RL * (1 - Math.cos(th)) + 1.2 * Math.cos(th);
      line.push([CA + U[0] * ru + w[0] * sw, CS + U[2] * ru + w[2] * sw, y]);
    }
    return line;
  };

  return { build, smokeLine, tris };
}
