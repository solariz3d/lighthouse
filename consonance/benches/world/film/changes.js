'use strict';
/* changes.js: WHAT CHANGED IN THE PICTURE, by name. A count of points says that something came in; this says what: after each picture every thing drawn is looked over in the page,
 * and one that is drawn now and was not, or the other way, or has another shape than in the picture before, is written down with where it lies and how large it stands in the
 * picture. Beside it the steps of the light: when the sun moved, when each shadow picture was taken again, and from when to when the land's shade was walked through.
 * The hub's clock is then not held at one moment, as the stills hold it (held, the sun never moves and no step would ever be seen): it runs on with the film, so a step comes as
 * often in the film as in the hub, and the run-up is timed so that one falls inside each shot, the one at which the places' shadows are due too. */
const say = (what) => `(window.__steps && window.__steps.push(${what})), `;
// lines of the hub that are told to speak. One that a checkout does not have is said to be missing, and its steps are then not in the list
const PATCHES = [
  { id: 'say-sun', file: '/world/hub/sun.js', from: 'const now = performance.now(); if (now - lastSky < 10000) return; lastSky = now;', to: 'const now = window.__film && window.__film.wall ? window.__film.wall() : performance.now(); if (window.__film) window.__film.sky = lastSky; if (now - lastSky < 10000) return; lastSky = now; if (window.__film) window.__film.sky = now; window.__steps && window.__steps.push(\'the sun moves\');' },
  // (the hub's newer sun: it follows at a shot's cut, and by the clock only outside the shots)
  { id: 'say-sun-now', file: '/world/hub/sun.js', from: 'const keep = () => { const now = performance.now();', to: 'const keep = () => { const now = window.__film && window.__film.wall ? window.__film.wall() : performance.now();' },
  { id: 'say-sun-follows', file: '/world/hub/sun.js', from: 'const follow = (now) => { lastSky = now;', to: 'const follow = (now) => { lastSky = now; window.__steps && window.__steps.push(\'the sun moves\');' },
  { id: 'say-hour', file: '/world/hub/sun.js', from: 'const clockNow = () => clockOver || new Date()', to: 'const clockNow = () => clockOver || (window.__film && window.__film.hour ? new Date(window.__film.hour()) : new Date())' },
  { id: 'say-building', file: '/world/hub/sun.js', from: 'rest = [() => { if (!aim()) rest = []; }, lay];', to: `rest = [() => { ${say("'the building\\'s shadow is taken again'")}0; if (!aim()) rest = []; }, lay];` },
  { id: 'say-place', file: '/world/kit/index.js', from: 'if (stale(s)) { s.drawn = light.sun.clone();', to: `if (stale(s)) { ${say("'a place\\'s shadow is taken again: number ' + shadows.indexOf(s)")}0; s.drawn = light.sun.clone();` },
  { id: 'say-land', file: '/world/outside/landdraw.js', from: 'const start = () => { job =', to: `const start = () => { ${say("'the land\\'s shade begins anew'")}0; job =` },
];

/** set up in the page once the hub is open */
const watch = (page) => page.evaluate(() => { const W = window.__W, was = new Map(); let V = null; window.__steps = [];
  const nameOf = (o) => { const n = []; for (let q = o; q && q !== W.scene; q = q.parent) if (q.name) n.unshift(q.name); return n.slice(-3).join(' / ') || o.type; };
  const formOf = (o) => { const g = o.geometry, a = g.attributes; return [g.id, g.drawRange.start, g.drawRange.count, g.index ? g.index.version : 0, a.position ? a.position.version : 0, o.isInstancedMesh ? `${o.count}` : ''].join(' '); };
  window.__changes = (first) => { const C = W.camera, now = new Set(), out = []; if (!V) V = { ball: null, eye: C.position.clone(), look: C.position.clone() }; V.eye.setFromMatrixPosition(C.matrixWorld); C.getWorldDirection(V.look); const half = Math.tan(C.fov * Math.PI / 360), corner = Math.atan(half * Math.hypot(1, C.aspect));
    const at = (o) => { const g = o.geometry; if (o.isInstancedMesh) { if (!o.boundingSphere) o.computeBoundingSphere(); } else if (!g.boundingSphere) g.computeBoundingSphere(); const b = (V.ball = V.ball || (o.boundingSphere || g.boundingSphere).clone()).copy(o.isInstancedMesh ? o.boundingSphere : g.boundingSphere).applyMatrix4(o.matrixWorld), d = b.center.clone().sub(V.eye), far = d.length(), off = far > b.radius ? d.angleTo(V.look) - Math.asin(Math.min(1, b.radius / far)) : 0;
      return { far: Math.round(far), size: Math.round(Math.min(2, b.radius / Math.max(far, 1) / half) * 270), in: off < corner, x: Math.round(b.center.x), z: Math.round(b.center.z) }; };
    const note = (o, what) => { let p; try { p = at(o); } catch (e) { return; } if (p.in && p.size > 1) out.push({ what, name: nameOf(o), ...p }); };
    W.scene.traverseVisible((o) => { if (!(o.isMesh || o.isPoints || o.isLine) || !o.geometry) return; now.add(o); const f = formOf(o), b = was.get(o); if (!first && f !== b) note(o, b === undefined ? 'comes' : 'another shape'); was.set(o, f); });
    for (const o of [...was.keys()]) if (!now.has(o)) { was.delete(o); if (!first) note(o, 'goes'); }
    const i = W.renderer.info.render; return { out, steps: window.__steps.splice(0), draws: i.drawCalls, tris: i.triangles }; }; });

const SUN = 'the sun moves', PLACE = "a place's shadow";
/** the hub's clock let go at the light's own hour, and running with the film */
const clock = (page, hour) => page.evaluate((hour) => { const F = window.__film, at0 = performance.now(), from = Date.parse(hour), n0 = F.now || 0; F.wall = () => at0 + (F.now || 0) - n0; F.hour = () => from + (F.now || 0) - n0; window.__W.solar.clock(null); }, hour);
/** the run-up: on till the places' shadows were taken again and the sun has moved three times since, and LEAD s more. The next step is then theirs too, some 5 s into the shot */
const LEAD = 3.5;
async function runUp(page, step) { const on = async () => { await page.evaluate(() => window.dispatchEvent(new Event("wheel"))); await step(500); };   // (a turn of the wheel each time, or the hub begins a run of its own meanwhile)
  let since = -1; for (let k = 0; k < 160 && since < 3; k++) { await on(); for (const s of await page.evaluate(() => window.__steps.splice(0))) if (s.startsWith(PLACE)) since = 0; else if (s === SUN && since >= 0) since++; } for (let k = 0; k < LEAD * 2; k++) await on(); return since >= 3; }

/** the same change in one picture, over many pieces of a kind, is one line: [{ t, what, name, n, size (the largest, in points of a picture 540 high), far }] */
function lines(rows) { const out = []; for (const { t, out: list, steps } of rows) { const by = new Map();
  for (const c of list) { const name = c.name.replace(/-?\d+(\.\d+)?/g, '#'), k = `${c.what} ${name}`, q = by.get(k); if (!q) by.set(k, { t, what: c.what, name, one: c.name, n: 1, size: c.size, far: c.far }); else { q.n++; if (c.size > q.size) Object.assign(q, { size: c.size, far: c.far, one: c.name }); } }
  out.push(...[...by.values()].sort((a, b) => b.size - a.size)); for (const s of new Set(steps)) out.push({ t, what: 'light', name: s, n: steps.filter((q) => q === s).length }); } return out; }

const text = (l) => `${l.t.toFixed(2)} s  ${l.what === 'light' ? `${l.name}${l.n > 1 ? ` (${l.n} times)` : ''}` : `${l.what}: ${l.n} x ${l.one}, the largest ${l.size} of 540 points high, ${l.far} m off`}`;
/** what changes in every picture is something that moves, not something that pops: those names are said once */
function split(all, pictures) { const often = new Map(); for (const l of all) if (l.what !== 'light') often.set(l.name, (often.get(l.name) || new Set()).add(l.t)); const moves = [...often].filter(([, s]) => s.size > pictures / 3).map(([n]) => n); return { moves, pops: all.filter((l) => l.what === 'light' || !moves.includes(l.name)) }; }
module.exports = { PATCHES, clock, runUp, watch, lines, text, split };
