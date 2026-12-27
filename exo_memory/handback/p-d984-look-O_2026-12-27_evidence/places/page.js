// mocks/places/page.js: the page round the drawing: the pictures behind it, the keys, and the pen that draws on a canvas. Opened from the disk, no server.
//   MOCK.at(scene, seconds)   one moment of a scene, held: 'day', 'night' (a drive, and the name of the place), 'menu' (open, two choices, go). For films and stills; ?hold leaves the bar out and waits for it
'use strict';
const $ = (id) => document.getElementById(id), canvas = $('over'), g = canvas.getContext('2d'), film = $('film'), still = $('still'), land = new Image(); land.src = 'map_land.png';
const HOLD = /[?&]hold/.test(location.search), COMES = 1.1, KEYS = { next: 'Left, right', go: 'Enter' };   // COMES: seconds into the drive at which the car comes into the place's ring
const WEIGHT = { regular: 400, semibold: 600, bold: 700 }, cut = ([r, gr, b], a) => `rgba(${r},${gr},${b},${Math.max(0, Math.min(1, a))})`;
let u = 1, half = 960; const face = (font, size) => { g.font = `${WEIGHT[font]} ${size}px "Barlow Condensed"`; };
const PEN = {
  quad(p, c, a) { g.fillStyle = cut(c, a); g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.fill(); },
  line(p, c, a, w) { g.strokeStyle = cut(c, a); g.lineWidth = w; g.lineJoin = 'round'; g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); },
  text(s, font, size, x, y, c, a) { face(font, size); g.fillStyle = cut(c, a); g.fillText(s, x, y); },
  wide(s, font, size) { face(font, size); return g.measureText(s).width; },
  shade(x0, y0, x1, y1, c, a, b, across) { x0 = Math.max(x0, -half); x1 = Math.min(x1, half); if (x1 <= x0) return; const f = across ? g.createLinearGradient(x0, 0, x1, 0) : g.createLinearGradient(0, y0, 0, y1); f.addColorStop(0, cut(c, a)); f.addColorStop(1, cut(c, b)); g.fillStyle = f; g.fillRect(x0, y0, x1 - x0, y1 - y0); },
  image(x, y, w, h, a) { if (!land.complete) return; g.globalAlpha = a; g.drawImage(land, x, y, w, h); g.globalAlpha = 1; },
  clip(x0, y0, x1, y1, f) { g.save(); g.beginPath(); g.rect(x0, y0, x1 - x0, y1 - y0); g.clip(); f(); g.restore(); },
};
const whole = (f) => { const k = Math.min(1, half / 960), was = half; g.save(); g.translate(0, 540 * (1 - k)); g.scale(k, k); half = was / k; f(); half = was; g.restore(); };   // the menu, made small enough for a narrow screen
function clear() { const r = $('stage').getBoundingClientRect(), d = window.devicePixelRatio || 1; canvas.width = Math.round(r.width * d); canvas.height = Math.round(r.height * d); u = canvas.height / 1080; half = canvas.width / 2 / u; g.setTransform(u, 0, 0, u, canvas.width / 2, 0); }

// ---- what the page is at ----
const now = () => performance.now() / 1000, S = { light: 'day', name: null, note: null, menu: null, go: null, you: [1530, 468], key: 'm', keyName: 'M', asks: false };
const PLACE_OF = { day: 3, night: 4 }, count = () => `${PLACES.filter(DRAW.known).length} of ${PLACES.length} found`;
const picture = (p, l = S.light) => `${l}_${p.shot || 'long'}.jpg`, arrive = (p) => { still.src = picture(p); film.style.visibility = 'hidden'; };
// held moments jump about in the film; a server may not allow that, so there it is fetched whole
function light(which) { S.light = which; arrive(PLACES[PLACE_OF[which]]); film.style.visibility = 'hidden'; if (HOLD) fetch(`${which}.mp4`).then((r) => (r.ok ? r.blob() : null)).then((b) => { film.src = b ? URL.createObjectURL(b) : 'none'; }); else film.src = `${which}.mp4`; film.onloadeddata = () => { film.style.visibility = 'visible'; }; $('day').setAttribute('aria-pressed', which === 'day'); $('night').setAttribute('aria-pressed', which === 'night'); }
function drive(i) { S.menu = S.note = null; const p = PLACES[i]; $('which').value = i; p.found = true; S.you = [p.at[0] + 60, p.at[1] - 60]; S.name = { place: p, from: now() + COMES }; film.currentTime = 0; if (film.readyState > 1) film.style.visibility = 'visible'; film.play().catch(() => {}); }
function toggle() { const t = now(); if (S.menu) { if (S.menu.shut == null) S.menu.shut = t; return; } S.name = S.note = null; film.pause(); let i = 0, b = 1e18; PLACES.forEach((p, k) => { const d = Math.hypot(p.at[0] - S.you[0], p.at[1] - S.you[1]); if (DRAW.known(p) && d < b) { b = d; i = k; } }); S.menu = { from: t, picked: i, before: i, since: t, shut: null }; }
function pick(step) { const m = S.menu; if (!m || S.go) return; let i = m.picked; do i = (i + step + PLACES.length) % PLACES.length; while (!DRAW.known(PLACES[i])); m.before = m.picked; m.picked = i; m.since = now(); }
function go() { if (S.menu && !S.go && Math.hypot(PLACES[S.menu.picked].at[0] - S.you[0], PLACES[S.menu.picked].at[1] - S.you[1]) >= N.menu.you.near) S.go = { from: now(), to: S.menu.picked, moved: false }; }

function frame() {
  clear(); const t = now();
  if (S.name && !DRAW.name(PEN, S.name.place, t - S.name.from, count()) && t > S.name.from) S.name = null;
  if (S.note && !DRAW.note(PEN, S.note.text, t - S.note.from)) S.note = null;
  if (S.go && !S.go.moved && t - S.go.from > N.go.close[1]) { S.go.moved = true; const p = PLACES[S.go.to]; S.you = [p.at[0], p.at[1]]; S.menu = null; film.pause(); arrive(p); }
  let up = true; if (S.menu) whole(() => { up = DRAW.menu(PEN, state(S.menu, t)); }); if (!up) { S.menu = null; film.play().catch(() => {}); }
  if (S.go && !DRAW.dark(PEN, t - S.go.from, half)) S.go = null;
  requestAnimationFrame(frame);
}
const state = (m, t) => ({ t: t - m.from, picked: m.picked, before: m.before, since: t - m.since, shut: m.shut == null ? null : t - m.shut, you: S.you, key: S.keyName, next: KEYS.next, go: KEYS.go });

const fonts = () => Promise.all(Object.values(WEIGHT).map((w) => document.fonts.load(`${w} 40px "Barlow Condensed"`)));
// ---- a held moment, for films and stills ----
const SCENES = {
  day: (t) => { DRAW.name(PEN, PLACES[3], t - COMES, '6 of 12 found'); }, night: (t) => { DRAW.name(PEN, PLACES[4], t - COMES, '5 of 12 found'); },
  menu: async (t) => { const W = [[0, 3], [2.5, 2], [3.7, 4]], k = W.filter((w) => t >= w[0]).length - 1, gone = t - 5.6; if (gone < N.go.close[1]) whole(() => DRAW.menu(PEN, { ...state({ from: 0, picked: W[k][1], before: W[Math.max(0, k - 1)][1], since: k ? W[k][0] : 0, shut: null }, t) })); DRAW.dark(PEN, gone, half); if (gone >= N.go.close[1]) { arrive(PLACES[4]); await still.decode(); } },
  bare: () => {}, each: (t) => { const i = Math.floor(t / 10); DRAW.name(PEN, PLACES[i], t - i * 10, '6 of 12 found'); },   // each: place number i, i x 10 seconds in note: (t) => { DRAW.note(PEN, 'Stop the car to open the map', t); },
};
window.MOCK = { async at(scene, t, which = scene === 'night' ? 'night' : 'day') {
  if (S.light !== which) light(which); await Promise.all([fonts(), land.decode()]);
  if (film.readyState < 2 && !(film.error && film.src.startsWith('http'))) await new Promise((r) => { film.addEventListener('loadeddata', r, { once: true }); film.addEventListener('error', r, { once: true }); });
  if (!film.error) { const to = scene === 'menu' ? 0.02 : Math.min(t + 0.02, film.duration - 0.05); if (Math.abs(film.currentTime - to) > 1e-3) { const done = new Promise((r) => film.addEventListener('seeked', r, { once: true })); film.currentTime = to; await done; } }
  clear(); film.style.visibility = film.error ? 'hidden' : 'visible'; await SCENES[scene](t); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); return `${scene} ${t}`; } };

PLACES.forEach((p, i) => { $('which').add(new Option(p.name, i)); });
$('day').onclick = () => { light('day'); drive(PLACE_OF.day); }; $('night').onclick = () => { light('night'); drive(PLACE_OF.night); };
$('find').onclick = () => drive(+$('which').value); $('open').onclick = toggle; $('shut').onclick = () => { S.menu = S.name = null; S.note = { text: 'Stop the car to open the map', from: now() }; };
$('key').onclick = () => { S.asks = true; $('key').textContent = 'Press the new key'; };
addEventListener('keydown', (e) => {
  if (S.asks) { e.preventDefault(); S.asks = false; if (e.key !== 'Escape') { S.key = e.key.toLowerCase(); S.keyName = e.key.length === 1 ? e.key.toUpperCase() : e.key; } $('key').textContent = `Menu key: ${S.keyName}`; return; }
  if (e.target.tagName === 'SELECT') return; const k = e.key.toLowerCase();
  if (k === S.key || (k === 'escape' && S.menu)) toggle(); else if (S.menu && (k === 'arrowright' || k === 'arrowdown')) pick(1); else if (S.menu && (k === 'arrowleft' || k === 'arrowup')) pick(-1); else if (S.menu && k === 'enter') go(); else return; e.preventDefault(); document.activeElement.blur();
});
light('day'); if (HOLD) $('bar').hidden = true; else { $('find').focus(); fonts().then(() => { frame(); drive(PLACE_OF.day); }); }
