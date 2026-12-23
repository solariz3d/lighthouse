'use strict';
/* green-jump: does a plant change in one frame as the camera draws away from it? A straight flight out from one green thing in equal steps. The lens closes as
 * the camera backs off, so the green keeps its size in the picture and nothing but a change of the green itself moves its pixels. Every step is drawn twice, with the
 * green and without, so its pixels are known exactly. The steps that stand out from those round them are then narrowed to FINE metres: that pair is the switch, if
 * there is one, and the pair of the same length just before it is the control. */
const fs = require('fs');
const path = require('path');
const { openHub, isHub } = require('../../lib/hubworld.js');
const T = require('../../lib/tree.js');
const LIGHTS = { noon: '2026-12-21T12:00:00', low: '2026-12-21T15:00:00', dusk: '2026-12-21T16:28:00', night: '2026-12-21T22:00:00' };

const PX = [1600, 900], PATCH = 100, TONE = 8, FINE = 0.05, AROUND = 5, CANDIDATES = 2;   // TONE: leaves in the shade of leaves stand near 40 of 255, so one for another is a small step
// THE LINE between a jump and none, in points (percent) over the control pair:
//   share   how many pixels the green fills, against how many it filled      light  its mean tone, against what it was
//   patch   of the green in the worst 100 x 100 px square, how much changed tone by more than TONE of 255       ground  the same for all that is not green: its shadow
const LINE = { share: 1, light: 1, patch: 8, ground: 0.5 };
const NAMES = Object.keys(LINE);

// ---- in the page ----
const inPage = (PATCH, TONE) => {
  const W = window.__W, frame = () => new Promise((r) => requestAnimationFrame(() => r())), canvas = (W.renderer && W.renderer.domElement) || document.querySelector('t180-world canvas');
  let objs = [], cv = null;
  const names = () => { const n = new Map(); W.scene.traverse((o) => { if (o.name) n.set(o.name, (n.get(o.name) || 0) + 1); }); return [...n].map(([k, c]) => (c > 1 ? `${k} x${c}` : k)); };
  const find = (pattern, one) => { const re = new RegExp(pattern), hit = []; const walk = (o) => { if (o.name && re.test(o.name)) { hit.push(o); return; } o.children.forEach(walk); }; W.scene.updateMatrixWorld(true); walk(W.scene);
    objs = one >= 0 ? hit.slice(one, one + 1) : hit; if (!objs.length) return { found: hit.length, names: names() };
    // the ball round every leaf, by its own bounds
    let lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const top of objs) top.traverse((m) => { if (!m.isMesh) return; if (m.isInstancedMesh ? !m.boundingSphere : !m.geometry.boundingSphere) (m.isInstancedMesh ? m : m.geometry).computeBoundingSphere();
      const s = (m.isInstancedMesh ? m : m.geometry).boundingSphere.clone().applyMatrix4(m.matrixWorld), c = s.center.toArray(); lo = lo.map((v, i) => Math.min(v, c[i] - s.radius)); hi = hi.map((v, i) => Math.max(v, c[i] + s.radius)); });
    return { found: hit.length, used: objs.length, centre: lo.map((v, i) => (v + hi[i]) / 2), radius: Math.max(...lo.map((v, i) => (hi[i] - v) / 2)) }; };
  // one picture of the page as it stands, so many whole frames after it was changed
  const shot = async (frames) => { const F = window.__still, n = F.drawn || 0; while ((F.drawn || 0) < n + frames) await frame(); W.render();
    if (!cv) { cv = document.createElement('canvas'); cv.width = canvas.width; cv.height = canvas.height; cv.g = cv.getContext('2d', { willReadFrequently: true }); }
    cv.g.drawImage(canvas, 0, 0); return cv.g.getImageData(0, 0, cv.width, cv.height).data; };
  const see = async (pose, whole = true) => { window.__still = { pose, ev: pose.ev, drawn: 0 }; const a = await shot(2); if (!whole) return null;
    for (const o of objs) o.visible = false; let b; try { b = await shot(1); } finally { for (const o of objs) o.visible = true; }
    const n = a.length / 4, Y = new Uint8Array(n), M = new Uint8Array(n); let count = 0, sum = 0;
    for (let i = 0, j = 0; i < n; i++, j += 4) { const r = a[j], g = a[j + 1], u = a[j + 2]; Y[i] = (r * 54 + g * 183 + u * 19) >> 8; if (Math.abs(r - b[j]) + Math.abs(g - b[j + 1]) + Math.abs(u - b[j + 2]) > 18) { M[i] = 1; count++; sum += Y[i]; } }
    return { Y, M, count, light: count ? sum / count : 0, w: cv.width }; };
  // how the second picture differs from the first, in points
  const against = (p, q) => { const n = p.Y.length, w = p.w, cols = Math.ceil(w / PATCH), G = new Int32Array(cols * Math.ceil(n / w / PATCH)), C = new Int32Array(G.length); let bare = 0, moved = 0;
    for (let i = 0; i < n; i++) { const d = Math.abs(p.Y[i] - q.Y[i]) > TONE; if (p.M[i] | q.M[i]) { const k = Math.floor(Math.floor(i / w) / PATCH) * cols + Math.floor((i % w) / PATCH); G[k]++; if (d) C[k]++; } else { bare++; if (d) moved++; } }
    let patch = 0; G.forEach((g, k) => { if (g > PATCH * PATCH * 0.15) patch = Math.max(patch, 100 * C[k] / g); });
    return { share: p.count ? 100 * Math.abs(q.count / p.count - 1) : 0, light: p.light ? 100 * Math.abs(q.light / p.light - 1) : 0, patch, ground: bare ? 100 * moved / bare : 0 }; };
  window.__jump = { names, find,
    fly: async (poses) => { const rows = []; let p = null; for (const pose of poses) { const q = await see(pose); rows.push({ d: pose.d, fill: 100 * q.count / q.Y.length, light: q.light, ...(p ? { step: against(p, q) } : {}) }); p = q; } return rows; },
    // back in first, so a switch that waits before it turns back is on its near side again
    walk: async (back, poses) => { await see(back, false); const out = []; let p = null; for (const pose of poses) { const q = await see(pose); if (p) out.push(against(p, q)); p = q; } return out; },
    stand: (pose) => { window.__still = { pose, ev: pose.ev, drawn: 0 }; } };
};

// ---- out here ----
const median = (l) => { const s = [...l].sort((a, b) => a - b); return s.length ? s[s.length >> 1] : 0; };
const score = (s, base) => Math.max(...NAMES.map((k) => (s[k] - base[k]) / LINE[k]));   // how far s stands over base, in lines
/** Each step's figures over the middle of those round it: what stands out. rows: fly's. */
function standout(rows) {
  const st = rows.slice(1).map((r, i) => ({ from: rows[i].d, to: r.d, ...r.step }));
  return st.map((s, i) => { const near = st.slice(Math.max(0, i - AROUND), i + AROUND + 1).filter((x) => x !== s), usual = Object.fromEntries(NAMES.map((k) => [k, median(near.map((x) => x[k]))])); return { ...s, usual, score: score(s, usual) }; });
}
const over = (s, control) => NAMES.filter((k) => s[k] - control[k] > LINE[k]);
const say = (s) => NAMES.map((k) => `${k} ${s[k].toFixed(2)}`).join('  ');

async function settle(page, ms = 90000) {   // the areas' near versions are only asked for once the camera is close
  const late = await page.evaluate(async (limit) => { const D = window.__desert, end = performance.now() + limit, frame = () => new Promise((r) => requestAnimationFrame(() => r())); for (let k = 0; k < 4; k++) await frame(); if (!D) return null;
    if (D.areas && D.areas.settled) await Promise.race([D.areas.settled(), new Promise((r) => setTimeout(r, limit))]); while (D.shade && D.shade.busy && D.shade.busy() && performance.now() < end) await frame(); return performance.now() < end ? null : 'the areas or the land\'s shadow were not ready in ' + limit / 1000 + ' s'; }, ms);
  if (late) throw new Error(late);
}
const picture = async (page, file) => { const cdp = await page.createCDPSession(); fs.writeFileSync(file, Buffer.from((await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 90 })).data, 'base64')); await cdp.detach(); };
const num = (v, what) => { const n = Number(v); if (!Number.isFinite(n)) throw T.refuse(`${what} is a number, not ${v}`); return n; };

async function run({ inputs, out, log }) {
  const roots = T.list(inputs.checkouts).map((r) => path.resolve(r)), light = inputs.light, from = num(inputs.from, 'from'), to = num(inputs.to, 'to'), step = num(inputs.step, 'step'), rise = num(inputs.rise, 'rise') * Math.PI / 180, one = inputs.one === undefined || inputs.one === '' ? -1 : num(inputs.one, 'one');
  if (!roots.length) throw T.refuse('which checkouts? give one, or before,after'); for (const r of roots) if (!isHub(r)) throw T.refuse(r + ' is not a T-180 checkout: no app/home/world there');
  if (!LIGHTS[light]) throw T.refuse(`there is no light called ${light}: ${Object.keys(LIGHTS).join(', ')}`); if (!inputs.green) throw T.refuse('which green? give a pattern of its name in the scene'); if (!(from > 0 && to > from + step && step >= 2 * FINE)) throw T.refuse(`from ${from} to ${to} by ${step}: a flight goes outward, by steps of at least ${2 * FINE} m`);
  if (!process.env.CONSONANCE_HEAVY_RUN_TOKEN) T.beHeavy([{ cargo: true, node: [] }], 'green jump ' + path.basename(roots[0]));
  const t0 = Date.now(), all = []; let aim = null, seenAt = [], bad = 0;
  for (const [n, root] of roots.entries()) {
    const label = roots.length > 1 ? `${n + 1}_${path.basename(root)}` : path.basename(root), hub = await openHub({ root, cars: num(inputs.cars, 'cars'), px: PX, date: LIGHTS[light], hold: true, log });
    try {
      const { page } = hub; await page.evaluate(`(${inPage})(${PATCH}, ${TONE})`);
      if (inputs.near) { const p = require('../map-stills/run.js').ALL.find((x) => x.name === inputs.near); if (!p || !p.cam) throw T.refuse(`there is no place called ${inputs.near} (map-stills has them)`); const v = p.look.map((x, i) => x - p.cam[i]), l = Math.hypot(...v);
        await page.evaluate((q) => window.__jump.stand(q), { pos: p.cam, dir: v.map((x) => x / l), fov: 40, ev: 0 }); await settle(page); }
      const g = await page.evaluate((p, i) => window.__jump.find(p, i), inputs.green, one);
      if (!g.used) throw T.refuse(`nothing in ${label} is called ${inputs.green}${one >= 0 ? `, number ${one} (${g.found} are)` : ''}. Names there: ${g.names.filter((x) => /green|lea|tree|palm|tuft|shrub|grass|wild|crop|joshua|creosote/i.test(x)).slice(0, 60).join(', ') || g.names.slice(0, 60).join(', ')}`);
      if (!aim) aim = g;   // the first checkout's green sets the camera's line for all of them, so their pictures lie one on the other
      const c = aim.centre, b = inputs.bearing === undefined || inputs.bearing === '' ? Math.atan2(c[2], c[0]) : num(inputs.bearing, 'bearing') * Math.PI / 180, dir = [Math.cos(b) * Math.cos(rise), Math.sin(rise), Math.sin(b) * Math.cos(rise)], half = Math.min(aim.radius * 1.1, from * 0.8);
      const pose = (d) => ({ d, pos: c.map((v, i) => v + dir[i] * d), dir: dir.map((v) => -v), fov: 2 * Math.atan(half / d) * 180 / Math.PI, ev: light === 'night' ? 0 : -1 });
      if (!n) log(`${g.used} of ${g.found} called ${inputs.green}; centre ${c.map((v) => v.toFixed(1)).join(', ')}, radius ${aim.radius.toFixed(1)} m; out along ${(b * 180 / Math.PI).toFixed(0)} deg, ${light}`);
      const low = await page.evaluate((ps) => { const L = window.__desert && window.__desert.land; return L && L.at ? ps.filter((p) => p.pos[1] < L.at(p.pos[0], p.pos[2]) + 1).map((p) => p.d) : []; }, [from, (from + to) / 2, to].map(pose)); if (low.length) throw T.refuse(`the camera would be in the ground ${low[0]} m out: give more rise`);
      await page.evaluate((p) => window.__jump.stand(p), pose(from)); await settle(page);
      const ds = []; for (let d = from; d <= to + 1e-6; d += step) ds.push(+d.toFixed(3));
      const rows = await page.evaluate((ps) => window.__jump.fly(ps), ds.map(pose)), steps = standout(rows);
      const walk = (...at) => page.evaluate((x, l) => window.__jump.walk(x, l), pose(Math.max(from * 0.5, at[0] * 0.85)), at.map(pose));
      // the half that stands over the other holds the switch: both halves carry the same movement, so it cancels
      const narrow = async (a, z) => { while (z - a > FINE * 1.01) { const m = (a + z) / 2, [p, q] = await walk(a, m, z); if (score(p, q) >= score(q, p)) z = m; else a = m; } return [a, z]; };
      const fine = async (a, z, why) => { const l = z - a, [control, , s] = await walk(a - 2 * l, a - l, a, z), jump = over(s, control); return { at: +a.toFixed(3), length: +l.toFixed(3), why, ...s, control, jump }; };
      const tests = []; for (const s of [...steps].sort((p, q) => q.score - p.score).slice(0, CANDIDATES)) { const [a, z] = await narrow(s.from, s.to); tests.push(await fine(a, z, 'stands out most here')); }
      for (const [a, z] of seenAt) tests.push(await fine(a, z, 'where the first one jumped'));
      const jumps = tests.filter((t) => t.jump.length); bad += jumps.length ? 1 : 0;
      if (!n) seenAt = [...jumps].sort((p, q) => score(q, q.control) - score(p, p.control)).slice(0, 1).map((t) => [t.at, t.at + t.length]);
      const show = seenAt[0] || [tests[0].at, tests[0].at + tests[0].length], pics = [];
      for (const [k, d] of [['a_inside', show[0]], ['b_outside', show[1]]]) { await page.evaluate(async (x, y) => { await window.__jump.walk(x, []); window.__jump.stand(y); }, pose(show[0] * 0.85), pose(d)); await page.waitForFunction(() => window.__still.drawn >= 4, { timeout: 60000, polling: 50 }); const f = path.join(out, `${label}_${k}.jpg`); await picture(page, f); pics.push(f); }
      const faults = [...hub.errors.filter((e) => !/^warn/.test(e)), ...hub.missing.map((m) => 'not found: ' + m)]; if (faults.length) { bad++; for (const f of [...new Set(faults)].slice(0, 6)) log('FAULT ' + f); }
      all.push({ checkout: root, light, green: inputs.green, aim, bearing: b * 180 / Math.PI, line: LINE, rows, steps, tests, pictures: pics, faults });
      log(`${label}: ${steps.length} steps of ${step} m, ${from} to ${to}. The usual step: ${say(Object.fromEntries(NAMES.map((k) => [k, median(steps.map((s) => s[k]))])))}`);
      for (const t of tests) log(`  ${t.jump.length ? 'JUMP   ' : 'no jump'} ${t.at.toFixed(2)} m, ${(t.length * 100).toFixed(0)} cm further (${t.why}): ${say(t)}   control ${say(t.control)}${t.jump.length ? '   by ' + t.jump.join(', ') : ''}`);
    } finally { await hub.close(); }
  }
  fs.writeFileSync(path.join(out, 'jumps.json'), JSON.stringify(all, null, 1));
  log(`the line, in points over the control: ${say(LINE)}. ${((Date.now() - t0) / 1000).toFixed(0)} s. Pictures and jumps.json in ${out}`);
  return bad ? 1 : 0;
}
module.exports = { run, standout, over, LINE, leftIn: () => [] };
