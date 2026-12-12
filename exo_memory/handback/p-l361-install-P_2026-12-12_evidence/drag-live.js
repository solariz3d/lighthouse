// L361 (P, D): the drag check on the INSTALLED hub, through WebView2's DevTools port on the process world-live.js started (port 9333).
//   node drag-live.js    Drive tab; wait for the world and the intro; name what is on top at the world's centre; then a RIGHT drag and a LEFT drag
//                        of +200 px as real mouse input (CDP Input.dispatchMouseEvent: the page's own hit-testing picks the target), measuring the
//                        chosen car's turn (the object whose rotation.y the world's tick writes) before the press and at the release.
// The design: world.js pointerdown `if (e.button !== 2) return`; a drag turns the car TURN.RAD_PER_PX = 0.008 rad a px, on top of the slow turn
// TURN.BASE = 0.36 rad/s. So a 200 px drag adds about 1.6 rad; with no drag the turn moves about 0.36 rad/s x the drag's time.
// Car folder names never leave the page: only element names, counts, angles and times are printed.
'use strict';
const PORT = 9333;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function page() {
  let tgt; for (let i = 0; i < 60 && !tgt; i++) { try { tgt = (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find((t) => t.type === 'page' && /home\/index\.html/.test(t.url)); } catch (e) { /* not up yet */ } if (!tgt) await sleep(500); }
  if (!tgt) throw new Error('no hub page on the DevTools port');
  const ws = new WebSocket(tgt.webSocketDebuggerUrl); await new Promise((r, j) => { ws.onopen = r; ws.onerror = () => j(new Error('socket')); });
  let id = 0; const pend = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); } };
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async (expr) => { const d = await send('Runtime.evaluate', { expression: `(async () => { ${expr} })()`, awaitPromise: true, returnByValue: true });
    if (!d.result || d.result.exceptionDetails) throw new Error(`page: ${JSON.stringify(d.result).slice(0, 600)}`); return d.result.result.value; };
  return { ev, send, close: () => ws.close() };
}

const WORLD = `const el = document.querySelector('t180-world'); if (!el) throw new Error('no t180-world element'); const W = el.W;`;
const NAME = `const nm = (n) => n ? n.tagName.toLowerCase() + (n.id ? '#' + n.id : '') + (n.className && typeof n.className === 'string' ? '.' + n.className.trim().split(/\\s+/).join('.') : '') : null;`;

(async () => {
  const p = await page();
  const out = {};
  await p.ev(`document.querySelector('.tab[data-tab="drive"]').click();`);
  // the world's first frame and its rest, then the intro's end
  let st; for (let i = 0; i < 240; i++) { await sleep(500);
    st = await p.ev(`const el = document.querySelector('t180-world'); return { el: !!el, first: el && el.W ? el.W.firstFrameMs : null, tab: document.body.dataset.tab, mode: document.body.dataset.mode || null };`);
    if (st.first) break; }
  out.world = st; if (!st.first) throw new Error(`no first frame: ${JSON.stringify(st)}`);
  await p.ev(`${WORLD} await W.restDone; return true;`);
  await sleep(12000);   // the intro plays at least a lap after the load; give it time to leave (L361: 4 s was not enough on a 1.7 s load)
  // what is on top at the world's centre, and up the chain
  out.top = await p.ev(`${WORLD} ${NAME} const r = el.getBoundingClientRect(); const x = Math.round(r.left + r.width / 2), y = Math.round(r.top + r.height / 2);
    const stack = document.elementsFromPoint(x, y).slice(0, 6).map(nm); const top = document.elementFromPoint(x, y);
    const inWorld = !!(top && (top === el || el.contains(top)));
    const chain = []; for (let n = top; n && chain.length < 8; n = n.parentElement) chain.push(nm(n));
    const cs = top ? getComputedStyle(top) : null;
    return { x, y, rect: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)], dpr: devicePixelRatio, inWorld, top: nm(top), chain, stack,
      topStyle: cs ? { position: cs.position, zIndex: cs.zIndex, pointerEvents: cs.pointerEvents, opacity: cs.opacity, display: cs.display } : null,
      reduce: matchMedia('(prefers-reduced-motion: reduce)').matches, visible: document.visibilityState };`);
  // the turn object: the scene object whose rotation.y moves at the slow turn's rate
  await p.ev(`${WORLD} const objs = []; W.scene.traverse((o) => objs.push(o)); window.__dragSnap = objs.map((o) => o.rotation.y); window.__dragObjs = objs; window.__dragT = performance.now(); return objs.length;`);
  await sleep(1000);
  out.turnObj = await p.ev(`const objs = window.__dragObjs, dt = (performance.now() - window.__dragT) / 1000; const c = [];
    objs.forEach((o, i) => { const d = o.rotation.y - window.__dragSnap[i]; if (Math.abs(d) > 1e-4) c.push({ i, d, rate: d / dt }); });
    c.sort((a, b) => Math.abs(a.rate - 0.36) - Math.abs(b.rate - 0.36)); window.__turnI = c.length ? c[0].i : -1;
    return { moving: c.length, best: c[0] ? { rate: +c[0].rate.toFixed(3) } : null, others: c.slice(1, 4).map((x) => +x.rate.toFixed(3)) };`);
  if (out.turnObj.best === null) throw new Error(`no turning object: ${JSON.stringify(out.turnObj)}`);
  // every pointerdown, wherever it lands, with its button: the record of what took the press
  await p.ev(`${NAME} window.__downs = []; window.addEventListener('pointerdown', (e) => window.__downs.push({ button: e.button, target: nm(e.target) }), true);
    window.addEventListener('pointerup', (e) => window.__downs.push({ up: e.button, target: nm(e.target) }), true);
    window.addEventListener('contextmenu', (e) => window.__downs.push({ contextmenu: true, target: nm(e.target), prevented: e.defaultPrevented }), false); return true;`);
  const angle = () => p.ev(`const o = window.__dragObjs[window.__turnI]; return { a: o.rotation.y, t: performance.now() };`);
  const drag = async (button) => {
    const { x, y } = out.top, bmask = button === 'right' ? 2 : 1;
    await p.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y, button: 'none', buttons: 0 });
    await sleep(2500);   // anything before settles: a fling eases back with TAU 0.9 s of the world's own time
    await p.ev(`${WORLD} const objs = []; W.scene.traverse((o) => objs.push(o)); window.__dragSnap = objs.map((o) => o.rotation.y); window.__dragObjs = objs; window.__dragT = performance.now(); return true;`);
    await sleep(600);
    const found = await p.ev(`const objs = window.__dragObjs, dt = (performance.now() - window.__dragT) / 1000; const c = [];
      objs.forEach((o, i) => { const d = o.rotation.y - window.__dragSnap[i]; if (Math.abs(d) > 1e-4) c.push({ i, rate: d / dt }); });
      c.sort((a, b) => Math.abs(a.rate - 0.36) - Math.abs(b.rate - 0.36)); window.__turnI = c.length ? c[0].i : -1; return { moving: c.length, rate: c[0] ? +c[0].rate.toFixed(3) : null };`);
    const seen = () => p.ev(`${WORLD} return { chosen: W.chosen(), gliding: W.moving(), choice: (() => { const h = el.home; const i = h.state.cars.findIndex((c) => c.id === h.state.choice.car); return i; })() };`);
    const before = await seen();
    let i0, a0, idleRate, tries = 0;   // the idle turn must sit at the slow turn (0.36 rad/s) before the press: nothing else moving the car
    do { i0 = await angle(); await sleep(450); a0 = await angle(); idleRate = (a0.a - i0.a) / ((a0.t - i0.t) / 1000); tries++; } while (Math.abs(idleRate - 0.36) > 0.05 && tries < 20);
    await p.ev(`window.__downs.splice(0); return true;`);
    await p.send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button, buttons: bmask, clickCount: 1 });
    for (let k = 1; k <= 10; k++) { await sleep(30); await p.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: x + 20 * k, y, button, buttons: bmask }); }
    await sleep(30);
    await p.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: x + 200, y, button, buttons: 0, clickCount: 1 });
    const a1 = await angle(); const atRelease = await seen();
    const trail = []; for (let k = 0; k < 8; k++) { await sleep(150); const q = await angle(); trail.push(+(q.a - a0.a).toFixed(3)); }
    const after = await seen();
    const secs = (a1.t - a0.t) / 1000, d = a1.a - a0.a, slow = idleRate * secs;
    const downs = await p.ev(`const d = window.__downs.splice(0); return d;`);
    await sleep(1500);   // the fling eases back to the slow turn before the next drag
    return { button, movedRad: +d.toFixed(3), secs: +secs.toFixed(3), idleRatePerS: +idleRate.toFixed(3), idleTries: tries, idleShareRad: +slow.toFixed(3), dragShareRad: +(d - slow).toFixed(3), designRad: 1.6, found, before, atRelease, after, trailRad: trail, events: downs };
  };
  const order = (process.argv[2] || 'right,left').split(',');
  for (const b of order) out[b + (out[b] ? '2' : '')] = await drag(b);
  out.after = await p.ev(`return { tab: document.body.dataset.tab, mode: document.body.dataset.mode || null };`);
  console.log(JSON.stringify(out, null, 1));
  p.close();
})().catch((e) => { console.error(e.message || e); process.exit(1); });
