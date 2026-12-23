// node send.js <checkout> <label>: bytes sent to the card a frame, whether the card holds what the lists say in a fast flight, and the long frames while the areas load.
// Ends by itself at 6 minutes. Page only: nothing is written into the checkout.
const { openHub } = require('C:/Consonance/lighthouse/consonance/benches/lib/hubworld.js'), fs = require('fs');
const [root, label, only] = process.argv.slice(2), OUT = 'C:/consonance-scratch/b-l404-out/';
const PLACES = { hub: null, outside: { pos: [-95.9, 2.6, 99.3], at: [0, 13, 0], fov: 39.8 }, map: { pos: [-234.9, 120, -348.2], at: [350, 0, 606.2], fov: 45.7 } };
const end = setTimeout(() => { console.log('ENDED at its own 6 minutes'); process.exit(2); }, 355000); end.unref();
const t0 = Date.now(), say = (...a) => console.log(((Date.now() - t0) / 1000).toFixed(0) + 's', ...a);
// from V8's own samples: how long the page went on without a break while one of my files was on the stack, and in which of its functions
function stretches(p) { const by = new Map(p.nodes.map((n) => [n.id, n])), up = new Map(); for (const n of p.nodes) for (const c of n.children || []) up.set(c, n.id); const memo = new Map();
  const mineOf = (id) => { if (memo.has(id)) return memo.get(id); let r = null; for (let i = id; i !== undefined; i = up.get(i)) { const f = by.get(i).callFrame; if (/areas\/(solartower|solarfarm)\//.test(f.url)) { r = f.url.replace(/^.*areas\//, '').split('?')[0] + ' ' + (f.functionName || '(fn)') + ':' + (f.lineNumber + 1); break; } } memo.set(id, r); return r; };
  const out = []; let cur = null; p.samples.forEach((id, i) => { const dt = (p.timeDeltas[i + 1] || 0) / 1000, name = by.get(id).callFrame.functionName, m = mineOf(id); if (m) { cur = cur || { ms: 0, by: {} }; cur.ms += dt; cur.by[m] = (cur.by[m] || 0) + dt; } else if (cur && name === '(garbage collector)') cur.ms += dt; else if (cur) { out.push(cur); cur = null; } }); if (cur) out.push(cur);
  return out.sort((a, b) => b.ms - a.ms).slice(0, 20).map((s) => ({ ms: s.ms, what: Object.entries(s.by).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, v]) => k + ' ' + v.toFixed(0)).join(', ') })); }
(async () => {
  let cdp; const before = async (page) => { cdp = await page.createCDPSession(); await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 400 }); await cdp.send('Profiler.start'); return page.evaluateOnNewDocument(() => {
    window.__long = []; try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__long.push({ at: e.startTime, ms: e.duration, parts: (e.scripts || []).map((s) => [s.sourceURL.replace(/^.*\/world\//, ''), s.sourceFunctionName || s.invoker, s.duration]) }); }).observe({ type: 'long-animation-frame', buffered: true }); } catch (e) { window.__long = String(e); }
    const was = GPUQueue.prototype.writeBuffer; GPUQueue.prototype.writeBuffer = function (b, o, d, from, size) { if (window.__sent) { const el = d.BYTES_PER_ELEMENT || 1, n = size !== undefined ? size * el : d.byteLength - (from || 0) * el; window.__sent.push([b.size, n]); } return was.apply(this, arguments); };
  }); };
  const hub = await openHub({ root, cars: 14, px: [1600, 900], date: '2026-12-21T12:00:00', still: false, before, flags: ['--disable-gpu-vsync', '--disable-frame-rate-limit'] });
  const out = { root, label };
  try {
    const page = hub.page; say('open');
    await page.evaluate(async () => {
      const W = window.__W, D = window.__desert || {}; await Promise.all([W.sharpDone, W.looksWarm]); if (D.areas && D.areas.settled) await D.areas.settled(); window.__hand = true;
      const R = W.renderer, S = W.scene, cam = W.camera, raf = () => new Promise((r) => requestAnimationFrame(() => r())), P = window.__p = { pose: null };
      const look = (p) => { cam.position.set(...p.pos); cam.lookAt(...p.at); if (cam.fov !== p.fov) { cam.fov = p.fov; cam.updateProjectionMatrix(); } };
      const one = P.one = async () => { await raf(); W.tick(1 / 120); if (P.pose) look(P.pose); W.render(); await W.done(); };
      P.go = async (pose) => { P.pose = pose; window.dispatchEvent(new Event('pointermove')); let last = '', same = 0; for (let i = 0; i < 30 && same < 3; i++) { for (let k = 0; k < 10; k++) await one(); if (D.areas.settled) await Promise.race([D.areas.settled(), new Promise((r) => setTimeout(r, 4000))]); const j = JSON.stringify(Object.entries(D.areas.info().areas).map(([n, a]) => n + a.side)); same = j === last ? same + 1 : 0; last = j; } return last; };
      // bytes a frame, and by the size of the list they went to
      // sizes of the matrices three keeps in a uniform buffer: a shape with more than seven attributes, and 64 KB of matrices at most
      P.uniforms = () => { const s = new Set(); S.traverse((o) => { if (o.isInstancedMesh && Object.keys(o.geometry.attributes).length > 7 && o.instanceMatrix.count <= 1024) s.add(o.instanceMatrix.count * 64); }); return s; };
      P.bytes = async (n) => { const uni = P.uniforms(); let inUni = 0; const per = [], by = {}; for (let k = 0; k < n; k++) { window.__sent = []; await one(); const s = window.__sent; window.__sent = null; per.push([s.reduce((a, q) => a + q[1], 0), s.length]); for (const [size, b] of s) { if (uni.has(size)) inUni += b / n; const q = by[size] = by[size] || [0, 0]; q[0] += b / n; q[1] += 1 / n; } } const m = (i) => per.map((q) => q[i]).sort((a, b) => a - b)[n >> 1]; return { bytes: m(0), ofThemMatricesInUniformBuffers: Math.round(inUni), sends: m(1), most: Math.max(...per.map((q) => q[0])), by: Object.entries(by).map(([s, q]) => [+s, Math.round(q[0]), +q[1].toFixed(2)]).sort((a, b) => b[1] - a[1]).slice(0, 16) }; };
      // the lists of my things, and what the card holds of them
      const mine = /^(wild-near|wild-shade|heliostat|tracker-|roadside-\d)/, shown = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
      const lists = () => { const m = new Map(); S.traverse((o) => { if (!o.isMesh || !mine.test(o.name) || !shown(o)) return; const n = o.isInstancedMesh ? o.count : o.geometry.instanceCount; const put = (a, name) => { const q = m.get(a); if (!q || q.n < n) m.set(a, { a, n, name: `${o.name}.${name}` }); };
        if (o.isInstancedMesh) put(o.instanceMatrix, 'matrix'); for (const [k, a] of Object.entries(o.geometry.attributes)) { if (a.isInstancedBufferAttribute) put(a, k); else if (a.isInterleavedBufferAttribute && a.data.isInstancedInterleavedBuffer) put(a.data, k); } }); return [...m.values()]; };
      P.held = async () => { const r = { lists: 0, wrong: [], hash: 0 }; for (const q of lists()) { const st = q.a.isInstancedInterleavedBuffer ? q.a.stride : q.a.itemSize, n = Math.min(q.n * st, q.a.array.length); let card; try { card = new Float32Array(await R.getArrayBufferAsync(q.a)); } catch (e) { r.unread = (r.unread || 0) + 1; (r.not = r.not || []).push(q.name); continue; }
          const pad = card.length / q.a.array.length, wide = pad > 1.2 ? 4 : st; r.lists++; let bad = 0; for (let i = 0; i < n; i++) { const v = q.a.array[i], c = card[wide === st ? i : Math.floor(i / st) * wide + i % st]; if (v !== c && !(v !== v && c !== c)) bad++; r.hash = (Math.imul(r.hash, 31) + Math.round(v * 1000)) | 0; } if (bad) r.wrong.push([q.name, bad, n]); } return r; };
      // a straight fast flight: `per` metres a frame; the card is read in the middle of it, never after a stop
      P.fly = async (a, b, frames, checks) => { const res = [], mix = (t) => a.map((v, i) => v + (b[i] - v) * t), d = b.map((v, i) => v - a[i]); await P.go({ pos: a, at: a.map((v, i) => v + d[i]), fov: 50 }); let bytes = 0;
        for (let k = 1; k <= frames; k++) { const p = mix(k / frames); P.pose = { pos: p, at: p.map((v, i) => v + d[i]), fov: 50 }; window.__sent = []; await one(); bytes += window.__sent.reduce((s, q) => s + q[1], 0); window.__sent = null; if (k % Math.floor(frames / checks) === 0) res.push(await P.held()); } return { frames, bytes: Math.round(bytes / frames), metres: +(Math.hypot(...d) / frames).toFixed(1), checks: res.length, lists: Math.max(...res.map((r) => r.lists)), unread: Math.max(...res.map((r) => r.unread || 0)), not: res.map((r) => r.not).find(Boolean), wrong: res.flatMap((r, i) => r.wrong.map((w) => [i, ...w])), hash: res.map((r) => r.hash) }; };
      P.area = (n) => { const g = S.getObjectByName(`area-${n}`) || S.getObjectByName(n); return g ? g.getWorldPosition(cam.position.clone()).toArray() : null; };
    });
    say('areas in'); { const { profile } = await cdp.send('Profiler.stop'); out.stretches = stretches(profile); say('longest unbroken stretches with my files on the stack'); for (const s of out.stretches.slice(0, 9)) console.log('   ', s.ms.toFixed(1), 'ms', s.what); }
    out.long = await page.evaluate(() => window.__long);
    const mine = (e) => e.parts.filter((p) => /solartower\/|solarfarm\//.test(p[0])), show = (e) => `${e.ms.toFixed(0)} ms: ` + e.parts.filter((p) => p[2] > 4).map((p) => `${p[0].split('?')[0]} ${p[1]} ${p[2].toFixed(0)}`).join(' + ');
    if (Array.isArray(out.long)) { const l = out.long.filter((e) => mine(e).length); say(`long frames while loading: ${out.long.length} in all, ${l.length} with my files in them`); for (const e of l.sort((a, b) => b.ms - a.ms).slice(0, 10)) console.log('   ', show(e)); } else say('no long-frame record:', out.long);
    if (only === 'load') { fs.writeFileSync(`${OUT}load_${label}.json`, JSON.stringify(out, null, 1)); return; }
    out.places = {}; for (const [id, pose] of Object.entries(PLACES)) { await page.evaluate((p) => window.__p.go(p), pose); out.places[id] = await page.evaluate((n) => window.__p.bytes(n), 40); say(id, JSON.stringify(out.places[id])); }
    out.held = await page.evaluate(() => window.__p.held()); say('standing over the map, card against lists', JSON.stringify(out.held));
    const at = await page.evaluate(() => ({ tower: window.__p.area('solartower'), farm: window.__p.area('solarfarm') })); say('areas at', JSON.stringify(at));
    const T = at.tower, F = at.farm, flights = { desert: [[-95, 8, 99], [-95, 8, -500]], tower: [[T[0] - 300, T[1] + 14, T[2] - 260], [T[0] + 300, T[1] + 14, T[2] - 260]], farm: [[F[0] - 250, F[1] + 9, F[2] - 40], [F[0] + 250, F[1] + 9, F[2] + 40]] };
    out.flights = {}; for (const [id, [a, b]] of Object.entries(flights)) { out.flights[id] = await page.evaluate((x, y) => window.__p.fly(x, y, 60, 10), a, b); say('flight', id, JSON.stringify(out.flights[id])); }
    // a planted lag: one list no longer says it changed. The card must then be caught holding the old one, unless every list is sent every frame anyway
    out.planted = await page.evaluate(async (a, b) => { const P = window.__p; window.__W.scene.traverse((o) => { if (/^wild-near-/.test(o.name)) Object.defineProperty(o.geometry.attributes.aSeat, 'needsUpdate', { set() {} }); }); return P.fly(a, b, 60, 10); }, ...flights.desert); say('planted lag', JSON.stringify({ ...out.planted, wrong: out.planted.wrong.length, first: out.planted.wrong.slice(0, 3) }));
    if (hub.errors.length) say('page said', hub.errors.slice(0, 5).join(' | ')); out.errors = hub.errors;
    fs.writeFileSync(`${OUT}send_${label}.json`, JSON.stringify(out, null, 1));
  } finally { await hub.close(); }
  say('done'); process.exit(0);
})().catch((e) => { console.log('FAILED', e.stack.slice(0, 900)); process.exit(1); });
