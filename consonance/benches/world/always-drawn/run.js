'use strict';
/* always-drawn: IS EVERYTHING IN THE PICTURE STILL IN IT WHILE THE EYE RESTS? The hub is opened, first with nothing kept, then with what that left. Its eye turns and rests by turns, as a hand would
 * have it. Every draw three tells its counter of (Info.update, which a draw from a record tells too) is written down by thing and by target, so nothing is hooked that the hub itself looks at. gaps.js says what is missing. */
const fs = require('fs');
const path = require('path');
const { openHub, isHub } = require('../../lib/hubworld.js');
const T = require('../../lib/tree.js');
const { watch } = require('./gaps.js');

// in the page: hooks the counter, once
function hook(watchSrc, replay) {
  const W = window.__W, R = W.renderer, info = R.info, update = info.update; const D = window.__drawn = { drawn: new Set(), kept: new Set(), watch: (0, eval)(`(${watchSrc})`) }; if (W.replay) W.replay.on(replay);
  info.update = function (o, ...a) { const c = R._currentRenderContext, rt = c && c.renderTarget; if (rt && rt.samples > 1 && c.camera === W.camera) (rt.resolveColorBuffer === false ? D.kept : D.drawn).add(o); return update.call(this, o, ...a); };
  return { replay: !!W.replay, held: !!W.held };
}
// in the page: turns the eye for some seconds, then watches it rest
async function round(turn, rest, top, aim, aside) {
  const W = window.__W, D = window.__drawn, el = document.querySelector('t180-world') || W.renderer.domElement, frame = () => new Promise((r) => requestAnimationFrame(r)), w = innerWidth;
  const fire = (type, x, buttons) => el.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 1, button: type === 'pointermove' ? -1 : 0, buttons, clientX: x, clientY: innerHeight * 0.55 }));
  let goal = null; if (aim) { const until = performance.now() + 60000; for (;;) { W.scene.traverse((o) => { if (o.name === aim && o.geometry) goal = o; }); if (goal || performance.now() > until) break; await new Promise((r) => setTimeout(r, 250)); } if (!goal) throw new Error('nothing in the hub is named ' + aim); if (!goal.geometry.boundingSphere) goal.geometry.computeBoundingSphere(); }
  // how far to the side the named thing stands, radians, right is more
  const side = () => { W.camera.updateMatrixWorld(); const v = goal.geometry.boundingSphere.center.clone().applyMatrix4(goal.matrixWorld).applyMatrix4(W.camera.matrixWorldInverse); return Math.atan2(v.x, -v.z); };
  if (turn > 0 || goal) { const t0 = performance.now(); let x = 0.75 * w; fire('pointerdown', x, 1); for (;;) { await frame(); const t = performance.now() - t0; if (t >= turn * 1000) break; x = 0.75 * w + 0.26 * w * Math.sin(t / 1000 * 1.9); fire('pointermove', x, 1); }
    if (goal) { const off = () => { let d = side() - aside; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; }; let a = off(), gain = null; for (let k = 0; k < 300 && Math.abs(a) > 0.03; k++) { const step = gain ? Math.max(-60, Math.min(60, -a / gain)) : 20; x += step; fire('pointermove', x, 1); await frame(); await frame(); const b = off(); let d = b - a; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; if (Math.abs(d) > 1e-4) gain = d / step; a = b; } }
    fire('pointerup', x, 0); }
  const eyeNow = () => W.camera.matrixWorld.elements.join(), H = () => (W.held ? W.held.state() : { held: 0, stage: 'none' }), from = performance.now(), before = H().held, played = [], by = []; let eye = '', G = D.watch(), moved = 0, k = 0, shown = 0; D.drawn = new Set(); D.kept = new Set();
  while (performance.now() - from < rest * 1000) { await frame(); const d = D.drawn, q = D.kept; D.drawn = new Set(); D.kept = new Set(); if (!d.size) continue;
    const e = eyeNow(); if (e !== eye) { eye = e; moved++; by.push(G.end()); G = D.watch(); shown = 0; }   // an eye that still glides sees another picture: begun anew
    if (goal && d.has(goal)) shown++; G.frame(d, q); if (W.replay && ++k % 20 === 0) played.push({ ...W.replay.state().last }); }
  by.push(G.end()); const last = by[by.length - 1], name = (o) => { const l = []; for (let p = o; p && l.length < 3; p = p.parent) if (p.name) l.unshift(p.name); return (l.join('/') || o.type) + (o.material && o.material.transparent ? ' (seen through)' : '') + (o.isInstancedMesh ? ` [${o.count} of it]` : ''); }, s = played.sort((a, b) => a.played - b.played);
  const inScene = (o) => { for (let p = o; p; p = p.parent) { if (!p.visible) return false; if (p === W.scene) return true; } return false; }, 
    // a thing new to the card is drawn once wherever it lies, and then only where it is seen: out of view it is not missing. No sphere of its own, or never culled: it counts as in view
    inView = (o) => { if (!o.frustumCulled) return true; const g = o.geometry, b = (o.isInstancedMesh && o.boundingSphere) || (g && g.boundingSphere); if (!b) return true; const m = W.camera.projectionMatrix.clone().multiply(W.camera.matrixWorldInverse).elements, c = b.center.clone().applyMatrix4(o.matrixWorld), r = b.radius * o.matrixWorld.getMaxScaleOnAxis();
      for (const [row, sign] of [[0, 1], [0, -1], [1, 1], [1, -1]]) { const p = [0, 1, 2, 3].map((k) => m[4 * k + 3] + sign * m[4 * k + row]); if ((p[0] * c.x + p[1] * c.y + p[2] * c.z + p[3]) / Math.hypot(p[0], p[1], p[2]) < -r) return false; } return true; },
    empty = (o) => o.count === 0 || (o.geometry && (o.geometry.instanceCount === 0 || o.geometry.drawRange.count === 0)) || !(o.layers.mask & W.camera.layers.mask), there = last.missing.filter((x) => inScene(x.o) && !empty(x.o)), gone = there.filter((x) => inView(x.o));   // (what the hub itself has put away, another version of a place in its stead, is not missing)
  const m = s[s.length >> 1] || null; return { aimed: goal ? { shown, side: +side().toFixed(2) } : null, frames: last.frames, things: last.things, held: H().held - before, stage: H().stage, why: H().why, moved, last: m && { played: m.played, drawn: m.drawn, plain: m.plain, sent: m.sent }, empty: last.missing.filter((x) => inScene(x.o) && empty(x.o)).length, aside: there.length - gone.length, missing: gone.length, let_go: last.missing.filter((x) => !inScene(x.o)).length, named: gone.slice(0, top).map((x) => [name(x.o), x.gone, x.most]) };
}

async function run({ inputs, out, log }) {
  const root = path.resolve(String(inputs.checkout)); if (!isHub(root)) throw T.refuse(root + ' is not a T-180 checkout');
  const patches = inputs.patch ? JSON.parse(fs.readFileSync(inputs.patch, 'utf8')) : [], px = inputs.window.split('x').map(Number), num = (k) => { const v = Number(inputs[k]); if (!Number.isFinite(v) || v < 0) throw T.refuse(k + ' is not a number of 0 or more'); return v; };
  const turn = num('turn'), rest = num('rest'), seconds = num('seconds'), openings = num('openings'), top = num('top'); if (!rest || !openings) throw T.refuse('rest and openings are 1 or more');
  const aside = Number(inputs.aside); if (!Number.isFinite(aside)) throw T.refuse('aside is a number of radians');
  if (!['on', 'off'].includes(inputs.replay)) throw T.refuse('replay is on or off');
  const folder = path.join(out, 'browser'), lines = [], say = (s) => { lines.push(s); log(s); }; let port = 0, bad = false, held = 0; fs.rmSync(folder, { recursive: true, force: true });
  try { for (let i = 1; i <= openings; i++) {
    const hub = await openHub({ root, port, patches, px, date: inputs.clock, flags: ['--user-data-dir=' + folder] });
    try { port = hub.port; const t0 = Date.now(), un = patches.filter((p) => !hub.applied().includes(p.id)); if (un.length) throw T.refuse('patch not found once in the files served: ' + un.map((p) => p.id).join(', '));
      const has = await hub.page.evaluate(`(${hook})(${JSON.stringify(watch.toString())}, ${inputs.replay === 'on'})`); say(`opening ${i}: draws from records ${has.replay ? inputs.replay : 'not in this build'}, a held picture ${has.held ? 'yes' : 'no'}${patches.length ? ', patched: ' + patches.map((p) => p.id).join(', ') : ''}`);
      for (let k = 1; Date.now() - t0 < seconds * 1000; k++) { const at = ((Date.now() - t0) / 1000).toFixed(0), r = await hub.page.evaluate(`(${round})(${turn}, ${rest}, ${top}, ${JSON.stringify(inputs.aim)}, ${aside})`); held += r.held; if (r.missing || (r.aimed && r.aimed.shown < r.frames)) bad = true;
        say(`  ${at.padStart(4)} s, rest ${k}: ${r.frames} frames, ${r.held} held (${r.stage}${r.why ? ', ' + r.why : ''}), ${r.things} things${r.last ? `; played ${r.last.played}, drawn ${r.last.drawn}, plain ${r.last.plain}, sent ${r.last.sent}` : ''}; ${r.let_go} put away by the hub itself, ${r.empty} emptied by it, ${r.aside} out of view; ${r.missing} MISSING${r.aimed ? `; ${inputs.aim} drawn in ${r.aimed.shown} of ${r.frames}, ${r.aimed.side} to the side` : ''}`); for (const [n, g, m] of r.named) say(`         ${n}: gone in ${g} frames, ${m} on end`);
        await hub.page.screenshot({ path: path.join(out, `opening${i}_rest${k}.jpg`), type: 'jpeg', quality: 80 }); }
      for (const e of hub.errors.filter((x) => !/^warn|403|not a file of the cars/.test(x)).slice(0, 5)) { bad = true; say('  FAULT ' + e.slice(0, 300)); }
    } finally { await hub.close(); } }
  } finally { fs.rmSync(folder, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 }); }
  if (!held && inputs.replay === 'on') { bad = true; say('NO FRAME WAS HELD: this says nothing about a resting eye'); }
  fs.writeFileSync(path.join(out, 'drawn.txt'), lines.join('\n') + '\n'); return bad ? 1 : 0;
}
const leftIn = () => [];   // the checkout is only read, the station is not written
module.exports = { run, leftIn };
