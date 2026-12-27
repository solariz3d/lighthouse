'use strict';
// tour.js: a hand that shows the way once, with the page's own buttons and pointer; nothing here reaches into the mode. A press of yours takes over at once.
(function () {
const T = window.TOUR = { running: false, stop() {} }, $ = (s) => document.querySelector(s), ghost = $('#ghost'), cap = $('#caption'); let x = 700, y = 600, run = 0;
class Stopped extends Error {}
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), step = async (id, ms) => { await wait(ms); if (id !== run) throw new Stopped(); };
const put = () => { ghost.style.transform = `translate(${x}px, ${y - 44}px)`; };
const fire = (type, o = {}) => { const e = document.elementFromPoint(x, y) || document.body; e.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0, pointerId: 1, ...o })); return e; };
async function go(id, X, Y, ms = 700) { const a = x, b = y, t0 = performance.now(); for (;;) { const u = Math.min(1, (performance.now() - t0) / ms), k = u * u * u * (10 - 15 * u + 6 * u * u); x = a + (X - a) * k; y = b + (Y - b) * k - Math.sin(Math.PI * u) * Math.min(30, Math.hypot(X - a, Y - b) * 0.04); put(); fire('pointermove'); if (u >= 1) break; await new Promise((r) => requestAnimationFrame(r)); if (id !== run) throw new Stopped(); } }
const down = () => { ghost.classList.add('down'); return fire('pointerdown'); }, up = () => { ghost.classList.remove('down'); return fire('pointerup'); };
const mid = (s) => { const e = typeof s === 'string' ? $(s) : s; if (!e) throw new Error(`the tour found no ${s}`); const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
async function press(id, s, ms) { await go(id, ...mid(s), ms); await step(id, 120); down(); await step(id, 110); up(); const e = typeof s === 'string' ? $(s) : s; if (e.click) e.click(); await step(id, 260); }
async function tap(id) { down(); await step(id, 110); up(); await step(id, 350); }
async function pull(id, X, Y, ms) { down(); await go(id, X, Y, ms); await step(id, 80); up(); await step(id, 300); }
// a point on the painted body near a place on the car, as the eye has it now
function on(p, reach = 90) { const v = PAINT.spot(p); for (let r = 0; r <= reach; r += 10) for (let a = 0; a < 8; a++) { const q = [v[0] + r * Math.cos(a * 0.785), v[1] + r * Math.sin(a * 0.785)], h = PAINT.hitAt(...q); if (h && h.body) return [q[0], q[1] + 44]; } throw new Error('the tour found no paint there'); }
const turnTo = async (id, deg, pitch, ms) => { const S = PAINT.S, d = ((deg * Math.PI / 180 - S.angle) % (2 * Math.PI) + 3 * Math.PI) % (2 * Math.PI) - Math.PI, W = innerWidth; await go(id, W / 2 - d * 62 , innerHeight * 0.76 - (pitch - S.pitch) * 2, 600); await pull(id, x + d / NUM.car.radPerPx, y + (pitch - S.pitch) / 0.25, ms); await step(id, 200); };
async function show() { const id = ++run, say = (t) => { cap.textContent = t; }; T.running = true; PAINT.reset(); document.body.classList.remove('toured'); ghost.classList.add('on'); x = innerWidth * 0.5; y = innerHeight * 0.8; put();
  try { await step(id, 1400); say('Paint is a tab of the hub'); await press(id, '#go-paint', 900); await step(id, 1000);
    say('Colour first'); await press(id, '#t-colour'); await press(id, '#strip [data-c="#1557d9"]'); await press(id, '#f-pearl'); await step(id, 400);
    await turnTo(id, 20, 34, 900); say('Pick a design, point, and it is already on the car'); await press(id, '#t-shapes'); await press(id, '#d-two'); let p = on([0, 0.75, 1.5]); await go(id, p[0] - 110, p[1] + 10, 900); await go(id, ...p, 700); await step(id, 250); say('Click'); await tap(id); await step(id, 300);
    say('Its handles are on the car'); await go(id, ...mid('#h-turn'), 500); { const [cx, cy] = PAINT.S.box.mid, a = 72 * Math.PI / 180, dx = x - cx, dy = y - 44 - cy; await pull(id, cx + dx * Math.cos(a) - dy * Math.sin(a), 44 + cy + dx * Math.sin(a) + dy * Math.cos(a), 900); } await go(id, ...mid('#h-size'), 500); await pull(id, x + (x - PAINT.S.box.mid[0]) * 0.55, y + (y - 44 - PAINT.S.box.mid[1]) * 0.55, 800); await step(id, 300);
    say('Turn the car: it stays where you put it'); await turnTo(id, 82, 10, 1500); await step(id, 300);
    say('A number'); await press(id, '#t-number'); p = on([0.95, 0.62, -1.15]); await go(id, ...p, 900); await step(id, 300); await tap(id); await step(id, 300);
    say('On the other side too, and it reads the right way round'); await press(id, '#h-mirror', 500); await step(id, 300); await turnTo(id, -112, 10, 1900); await step(id, 1000);
    say('Undo is one press'); await press(id, '#undo'); await step(id, 600); await press(id, '#redo', 200); await step(id, 500);
    say('Wheels and metal: colour and finish'); await press(id, '#t-parts'); { const S = PAINT.S, n = PAINT.V.w; let hit = null; for (let j = 0.75; j > 0.35 && !hit; j -= 0.02) for (let i = 0.25; i < 0.75 && !hit; i += 0.01) { const h = PAINT.hitAt(i * n, j * PAINT.V.h); if (h && PAINT.label(GLOBAL_PARTS()[h.part]) === 'Trim') hit = [i * n, j * PAINT.V.h + 44]; } if (hit) { await go(id, ...hit, 900); await step(id, 350); await tap(id); await press(id, '#strip [data-c="#ff6a13"]'); await press(id, '#f-metal'); } } await step(id, 500);
    say('Back to the hub, with the hub’s own question'); await press(id, '#hub-slab', 900); await step(id, 700); await press(id, '#ask-save', 700); await step(id, 1300); say('It is in the car’s list'); await go(id, ...mid('#skins'), 700); await step(id, 1800);
    say('A car whose body has no layout says so'); await press(id, '#other-car', 500); await step(id, 700); await press(id, '#go-paint', 800); await step(id, 2600); await press(id, '#hub-slab', 700); await step(id, 900); await press(id, '#other-car', 600); say('Now you'); await step(id, 1400); T.done = true;
  } catch (e) { if (!(e instanceof Stopped)) { console.error('tour: ' + e.message); T.fault = e.message; } } if (id === run) end(); }
const GLOBAL_PARTS = () => CARS[PAINT.S.car].parts;
function end() { T.running = false; ghost.classList.remove('on', 'down'); cap.textContent = ''; document.body.classList.add('toured'); }
T.stop = () => { if (T.running) { run++; end(); } }; T.show = show;
addEventListener('pointerdown', (e) => { if (e.isTrusted) T.stop(); }, true); addEventListener('keydown', (e) => { if (e.isTrusted) T.stop(); }, true); $('#replay').onclick = show;
addEventListener('paint-ready', () => { if (!/still/.test(location.hash)) show(); else end(); });
})();
