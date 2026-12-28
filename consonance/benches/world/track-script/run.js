'use strict';
/* track-script: A TRACK'S OWN SCRIPT (or a server's), RUN WITHOUT THE GAME. A car is driven along a line; time, fuel, what was kept, the rights and what happens on the way are settings. Every call is
 * recorded, and what the game would refuse is a fault: the names come from the game's own reference (reference.js), the game's part is played by game.lua. Lua itself is wasmoon, found in the scratch folder. */
const fs = require('fs');
const path = require('path');
const T = require('../../lib/tree.js');
const scratch = require('../../../tools/scratch.js');
const { readReference, rightsOf, tooNew } = require('./reference.js'), { widthsOf, picturesOf } = require('./picture.js');
const SESSIONS = ['undefined', 'practice', 'qualify', 'race', 'hotlap', 'timeattack', 'drift', 'drag'], WHAT = ['pause', 'replay', 'menu', 'session', 'press', 'key', 'mouse', 'click', 'leave', 'put'], MOST = 200000;

function findLua(env = process.env) {
  const root = scratch.scratchRoot(), at = env.CONSONANCE_WASMOON ? [env.CONSONANCE_WASMOON] : fs.existsSync(root) ? fs.readdirSync(root).map((d) => path.join(root, d, 'node_modules', 'wasmoon')) : [];
  const hit = at.find((p) => fs.existsSync(path.join(p, 'package.json'))); if (!hit) throw T.refuse('wasmoon (Lua, MIT) was not found under ' + root + '. Put it there: npm install --prefix ' + path.join(root, 'lua') + ' wasmoon@1.16.0');
  return require(hit);
}
function gameFolder() { try { return require('../in-assetto/run.js').findGame(); } catch (e) { throw T.refuse(`the game's reference was not found (${String(e.message).split('\n')[0]}); say --reference <its lib.lua>`); } }
const lua = (v) => (v === undefined || v === null ? 'nil' : typeof v === 'string' ? '"' + [...Buffer.from(v)].map((b) => (b < 32 || b > 126 || b === 34 || b === 92 ? '\\' + String(b).padStart(3, '0') : String.fromCharCode(b))).join('') + '"' : typeof v !== 'object' ? String(v) : Array.isArray(v) ? '{' + v.map(lua).join(',') + '}' : '{' + Object.entries(v).map(([k, x]) => `[${lua(k)}]=${lua(x)}`).join(',') + '}');
const nums = (s, n, what) => { const l = s.split(',').map((x) => (x.trim() === '' ? NaN : Number(x))); if (l.length !== n || !l.every(Number.isFinite)) throw T.refuse(`${what}: "${s.trim()}" is not ${n} numbers with commas between`); return l; };

/** "x,y,z,kmh; x,y,z,kmh; wait 3 | the way after it was moved" -> [[{ at, kmh } | { wait }]] */
function wayOf(text) { return String(text).split('|').map((w) => w.split(';').map((s) => s.trim()).filter(Boolean).map((s) => { const m = /^wait\s+([\d.]+)$/.exec(s); if (m) return { wait: Number(m[1]) }; const [x, y, z, kmh] = nums(s, 4, 'drive'); if (kmh < 0) throw T.refuse('drive: a speed under nought'); return { at: [x, y, z], kmh }; })); }
/** "3 pause; 5 pause off; 9 press shop/menu; 12 session race" -> [{ t, what, value, number, x, y }] */
function eventsOf(text) {
  return String(text || '').split(';').map((s) => s.trim()).filter(Boolean).map((s) => {
    const m = /^([\d.]+)\s+(\w+)(?:\s+(.+))?$/.exec(s); if (!m || !WHAT.includes(m[2])) throw T.refuse(`events: "${s}" is not <seconds> <${WHAT.join(' | ')}> <what>`);
    const e = { t: Number(m[1]), what: m[2], value: m[3] || '' };
    if (e.what === 'session') { e.number = SESSIONS.indexOf(e.value); if (e.number < 0) throw T.refuse('events: a session is one of ' + SESSIONS.join(', ')); }
    if (e.what === 'key' || e.what === 'leave') [e.number] = nums(e.value, 1, 'events'); if (e.what === 'put') [e.car, e.x, e.y, e.z] = nums(e.value, 4, 'events'); if (e.what === 'mouse' || e.what === 'click') [e.x, e.y] = nums(e.value, 2, 'events'); if (e.what === 'press' && !e.value) throw T.refuse('events: press which button?');
    return e; }).sort((a, b) => a.t - b.t);
}
/** the car along its way, evenly slowing or gaining between two points */
function driver(ways) {
  let way = ways[0] || [], next = 0, at = null, look = [0, 1], v = 0, rest = 0; const later = ways.slice(1);
  if (way[0] && way[0].at) { at = way[0].at.slice(); v = way[0].kmh / 3.6; next = 1; const b = way.find((p, i) => i && p.at); if (b) { const d = Math.hypot(b.at[0] - at[0], b.at[2] - at[2]) || 1; look = [(b.at[0] - at[0]) / d, (b.at[2] - at[2]) / d]; } }
  return {
    start: at ? at.slice() : [0, 0, 0],
    moved(p) { at = p; v = 0; rest = 0; way = later.shift() || []; next = 0; this.held = !way.length; },
    held: !way.length,
    step(dt) {
      if (this.held) return null;
      let left = dt; while (left > 1e-9) { const p = way[next]; if (!p) { v = 0; break; } if (p.wait !== undefined) { v = 0; const t = Math.min(left, p.wait - rest); rest += t; left -= t; if (rest >= p.wait - 1e-9) { rest = 0; next++; } continue; }
        const dx = p.at[0] - at[0], dy = p.at[1] - at[1], dz = p.at[2] - at[2], far = Math.hypot(dx, dy, dz), end = p.kmh / 3.6; if (far < 1e-6) { v = end; next++; continue; }
        const flat = Math.hypot(dx, dz); if (flat > 1e-6) look = [dx / flat, dz / flat]; const pace = Math.max(.5, v), a = (end * end - v * v) / (2 * far), go = Math.min(pace * left + a * left * left / 2, far); if (!(go > 0) || go >= far) { left -= far / Math.max(.5, (pace + Math.max(end, .5)) / 2); at = p.at.slice(); v = end; next++; } else { at = [at[0] + dx * go / far, at[1] + dy * go / far, at[2] + dz * go / far]; v = Math.max(0, v + a * left); left = 0; } }
      return { at, look, kmh: v * 3.6 }; } };
}

const READ = new Map(), known = (text) => { if (!READ.has(text)) READ.set(text, readReference(text)); return READ.get(text); };   // sixteen thousand lines, the same for every scene

/** One playing. files: { name: text }, main: the script's name. -> { rows, faults, gaps, kept, fuel, frames, seconds, unseen } */
async function play({ files, main, reference, kind = 'track', rights = { yes: true, why: '' }, way = [[]], events = [], standing = [], seconds = 10, fps = 60, fuel = 30, fuelMost = 60, kept = {}, session = 'practice', online = false, tail = true, wide = 2560, high = 1440, view = 'flat', base = null }) {
  const R = known(reference), rows = [], faults = new Map(), gaps = new Map(), store = { ...kept }; let t = 0, frame = 0, dropped = 0, shader = '';
  const count = (m, k, more) => { const h = m.get(k); if (h) h.n++; else m.set(k, { n: 1, t, more }); };
  const asked = new Set([main]); for (const n of asked) for (const m of (files[n] || '').matchAll(/\brequire\s*\(?\s*['"]([^'"]+)['"]/g)) if (files[m[1] + '.lua']) asked.add(m[1] + '.lua');   // only what the script takes in, not its neighbours
  for (const n of asked) for (const w of tooNew(files[n])) count(faults, `${n}, ${w}: the game's Lua does not read it`);
  const above = {}; for (const k of [...Object.keys(R.calls), ...Object.keys(R.values)]) { const p = k.split(':')[0].split('.'); for (let i = 1; i < p.length; i++) above[p.slice(0, i).join('.')] = true; }
  const d = driver(way), engine = new (findLua().LuaFactory)(); for (const [n, s] of Object.entries(files)) await engine.mountFile('/script/' + n, s);
  const L = await engine.createEngine();
  try {
    L.global.set('js_note', (what, name, more, canvas) => { if (what === 'fault') return count(faults, name, more); if (what === 'gap') return count(gaps, name); if (rows.length >= MOST) { dropped++; return undefined; } rows.push({ t: Number(t.toFixed(3)), what, name, args: more, ...(canvas && { on: canvas }) }); return undefined; });
    L.global.set('js_wide', widthsOf(base)); L.global.set('js_there', (p) => { const f = String(p).replace(/^\/script\//, ''); return f in files || !!base && fs.existsSync(path.resolve(base, f)); }); L.global.set('js_shader', (s) => { shader = s; }); L.global.set('js_kept', () => '{' + Object.entries(store).map(([k, v]) => `[${lua(k)}]=${v && typeof v === 'object' ? v.lua : lua(v)}`).join(',') + '}'); L.global.set('js_keep', (k, v, made) => { store[k] = made ? { lua: v } : v; }); L.global.set('js_moved', (x, y, z) => d.moved([x, y, z]));
    const classes = {}; for (const [n, f] of Object.entries(R.classes)) if (/^ac\.State(Car|Sim|UI)$/.test(n)) { classes[n] = {}; for (const [k, q] of Object.entries(f)) classes[n][k] = q.type; }
    const said = { kind, calls: R.calls, values: R.values, classes, above, script: R.script, sessions: SESSIONS, rights: rights.yes, why: rights.why, view, tail, online, standing: standing.map((s) => s), wide, high, fuel, fuelMost, x: d.start[0], y: d.start[1], z: d.start[2], ground: d.start[1] };
    await L.doString('SAID = ' + lua(said)); await L.doString(fs.readFileSync(path.join(__dirname, 'game.lua'), 'utf8'));
    const dt = 1 / fps, all = Math.round(seconds * fps), todo = [{ t: 0, what: 'session', value: session, number: SESSIONS.indexOf(session) }, ...events]; let alive = true; const guard = async (f) => { try { await f(); return true; } catch (e) { count(faults, 'the script stopped: ' + String(e.message || e).split('\n')[0].replace(/^\[string "[^"]*"\]/, 'game')); return false; } };
    alive = await guard(async () => { await L.doString(`START(${lua(main)})`); await L.doString('BEGIN()'); });
    const FRAME = L.global.get('FRAME');
    for (; alive && frame < all; frame++) { t = frame * dt; const s = d.step(dt), now = []; while (todo.length && todo[0].t <= t + 1e-9) now.push(todo.shift()); alive = await guard(() => FRAME(dt, ...(s ? [s.at[0], s.at[1], s.at[2], s.look[0], s.look[1], s.kmh] : [false, false, false, false, false, false]), now.length ? lua(now) : '')); }
    return { rows, dropped, shader, faults: [...faults].map(([what, h]) => ({ what, ...h })), gaps: [...gaps].map(([what, h]) => ({ what, ...h })), kept: store, fuel: Number(L.global.get('FUEL')()), stands: JSON.parse(L.global.get('STANDS')()), frames: frame, seconds: t, canvases: JSON.parse(L.global.get('SIZES')()), unseen: String(L.global.get('LEFT')()), sources: R };
  } finally { L.global.close(); }
}

/** the words on the screen at each laying of a canvas over it: a canvas keeps what was painted since it was cleared, and words may be painted letter by letter. -> [{ t, whole, spelled }] */
const flat = (s) => s.replace(/\s+/g, '').toLowerCase();
function wordsShown(r) {
  const on = new Map(), out = []; for (const x of r.rows) { if (x.what !== 'draw') continue; if (x.on) { if (x.name === 'clear') on.set(x.on, []); else if (/^ui\.(dwrite|draw)\w*Text/.test(x.name)) { if (!on.has(x.on)) on.set(x.on, []); on.get(x.on).push(String(JSON.parse(x.args)[0])); on.get(x.on).told = null; } continue; }
    for (const [c, l] of on) if (l.length && x.args.includes(`"${c}"`)) { if (!l.told) l.told = { whole: l.join('\n'), spelled: flat(l.join('')) }; out.push({ t: x.t, ...l.told }); } }
  return out;
}

/** What a scene expects, held against one playing -> [what is wrong]. moved, kept, fills, faults: how many; row: { name, n }; drawn: { words: in how many separate stretches they were on the screen }; apart: [a, b] never at once; gone: { words: from when on they are not drawn };
 *  stands: [x, z]; looks: [x, z]; fuel: [least, most]; dark: { value, at }: the drawing's own number just before the car is moved */
function wrongIn(r, e) {
  const bad = [], is = (what, got, want) => { if (got !== want) bad.push(`${what}: ${got}, not ${want}`); }, near = (a, b, d) => a.every((v, k) => Math.abs(v - b[k]) <= d), of = (n) => r.rows.filter((x) => x.name === n), shown = wordsShown(r), at = (w) => [...r.rows.filter((x) => x.what === 'draw' && !x.on && x.args.includes(w)).map((x) => x.t), ...shown.filter((x) => x.whole.includes(w) || x.spelled.includes(flat(w))).map((x) => x.t)].sort((a, b) => a - b);
  const stretches = (l) => l.reduce((n, t, k) => n + (k === 0 || t - l[k - 1] > .5 ? 1 : 0), 0); is('faults', r.faults.length ? r.faults.map((f) => f.what).join(' / ') : 0, e.faults || 0); if (e.moved !== undefined) is('moved', of('moved').length, e.moved); if (e.kept !== undefined) is('kept', of('kept').length, e.kept); if (e.fills !== undefined) is('fills', stretches(of('fuel').map((x) => x.t)), e.fills);
  for (const [n, k] of Object.entries(e.rows || {})) is(n, of(n).length, k); for (const [w, k] of Object.entries(e.drawn || {})) is(`"${w}" drawn`, stretches(at(w)), k); for (const [w, t] of Object.entries(e.gone || {})) { const late = at(w).filter((x) => x > t); if (late.length) bad.push(`"${w}" is still there at ${late[0]} s, not gone by ${t}`); } if (e.apart) { const b = new Set(at(e.apart[1])); if (at(e.apart[0]).some((t) => b.has(t))) bad.push(`"${e.apart.join('" and "')}" at once`); }
  if (e.stands && !near([r.stands[0], r.stands[2]], e.stands, 1)) bad.push(`stands at ${r.stands.slice(0, 3)}`); if (e.looks && !near(r.stands.slice(3), e.looks, .02)) bad.push(`looks ${r.stands.slice(3)}`); if (e.fuel && !(r.fuel >= e.fuel[0] && r.fuel <= e.fuel[1])) bad.push(`${r.fuel} litres`);
  if (e.dark) { const k = r.rows.findIndex((x) => x.name === 'moved'), before = r.rows.slice(0, Math.max(0, k)).reverse().find((x) => x.args.includes(`"${e.dark.value}":`)), v = before ? Number(new RegExp(`"${e.dark.value}":([\\d.]+)`).exec(before.args)[1]) : NaN; if (!(v >= e.dark.at)) bad.push(`${e.dark.value} was ${v} when the car was moved`); const last = r.rows.filter((x) => x.args.includes(`"${e.dark.value}":`)).pop(); if (last && r.seconds - last.t < .1 && Number(new RegExp(`"${e.dark.value}":([\\d.]+)`).exec(last.args)[1]) > 0) bad.push('it is still dark at the end'); }
  return bad;
}

/** what a person reads: the things that happened, the drawing by stretches, the faults, what the bench does not know */
function tellingOf(r) {
  const out = [], s = (t) => t.toFixed(2).padStart(7) + ' s  '; let fuel = null; const flush = () => { if (fuel) out.push(s(fuel.t) + `fuel      ${fuel.from} to ${fuel.to} litres in ${(fuel.end - fuel.t).toFixed(1)} s, ${fuel.where}`); fuel = null; };
  const draws = []; for (const x of r.rows) { if (x.what === 'draw') { const l = draws[draws.length - 1]; if (l && x.t - l.end <= .1) { l.end = x.t; l.n++; l.names.add(x.name); } else draws.push({ t: x.t, end: x.t, n: 1, names: new Set([x.name]) }); continue; }
    if (x.what === 'fuel') { const [l, where] = JSON.parse(x.args); if (fuel && fuel.where === where && x.t - fuel.end <= 1) { fuel.end = x.t; fuel.to = l; } else { flush(); fuel = { t: x.t, end: x.t, from: l, to: l, where }; } continue; } flush(); out.push(s(x.t) + x.name.padEnd(9) + ' ' + x.args); }
  flush(); out.push('', 'drawn:'); for (const l of draws) out.push(s(l.t) + `to ${l.end.toFixed(2)} s, ${l.n} calls: ${[...l.names].slice(0, 12).join(', ')}`); if (!draws.length) out.push('  nothing'); if (r.unseen) out.push('  painted and never put on the screen: ' + r.unseen);
  out.push('', r.faults.length ? 'FAULTS:' : 'no fault'); for (const f of r.faults) out.push(s(f.t) + f.what + (f.n > 1 ? ` (${f.n} times)` : ''));
  if (r.gaps.length) { out.push('', 'in the reference, and only noted by the bench (it gives nothing or a nought back):'); for (const g of r.gaps) out.push('  ' + g.what + (g.n > 1 ? `, ${g.n} times` : '')); }
  if (r.dropped) out.push('', `${r.dropped} calls were not written down, past ${MOST}`); out.push('', `${r.frames} frames, ${r.seconds.toFixed(1)} s; ${r.fuel.toFixed(1)} litres at the end`); return out;
}

async function run({ inputs, out, log }) {
  if (inputs.scenes) return runScenes({ inputs, out, log }); const { r, lines } = await one(inputs);
  fs.writeFileSync(path.join(out, 'told.txt'), lines.join('\n') + '\n'); fs.writeFileSync(path.join(out, 'calls.jsonl'), r.rows.map((x) => JSON.stringify(x)).join('\n') + '\n'); fs.writeFileSync(path.join(out, 'kept.json'), JSON.stringify(r.kept, null, 1) + '\n');
  if (inputs.pictures) for (const l of await picturesOf({ r, times: nums(inputs.pictures, inputs.pictures.split(',').length, 'pictures'), base: path.dirname(path.resolve(inputs.script)), behind: inputs.behind, view: inputs.view, screen: inputs.screen.split('x').map(Number), out })) lines.push(l);
  for (const l of lines) log(l); return r.faults.length ? 1 : 0;
}
async function runScenes({ inputs, out, log }) {
  const list = JSON.parse(fs.readFileSync(path.resolve(inputs.scenes), 'utf8')).scenes, breaks = inputs.breaks ? JSON.parse(fs.readFileSync(path.resolve(inputs.breaks), 'utf8')) : null, lines = [], say = (s) => { lines.push(s); log(s); };
  const go = async (change, stop) => { const red = []; for (const s of list) { const { r } = await one({ ...inputs, ...s.set }, change), wrong = wrongIn(r, s.expect); if (wrong.length) { red.push({ name: s.name, wrong }); if (stop) break; } } return red; };
  const red = await go(null, false); for (const s of list) { const w = red.find((x) => x.name === s.name); say(`${w ? 'RED  ' : 'green'} ${s.name}${w ? ': ' + w.wrong.join('; ') : ''}`); } let bad = red.length > 0;
  if (breaks && !bad) for (const b of breaks) { const hit = await go(b, true); const dead = hit.length && /the script stopped: .*(expected|unexpected symbol|malformed)/.test(hit[0].wrong.join()); if (!hit.length || dead) bad = true; say(`${dead ? 'NO BREAK, the script does not load' : hit.length ? 'caught' : 'NOT SEEN'}  ${b.what}${hit.length ? ', by: ' + hit[0].name : ''}`); }
  fs.writeFileSync(path.join(out, 'scenes.txt'), lines.join('\n') + '\n'); return bad ? 1 : 0;
}
async function one(i, change = null) {
  const main = path.resolve(i.script), dir = path.dirname(main); if (!fs.existsSync(main)) throw T.refuse(main + ' is not there');
  const files = {}; for (const n of fs.readdirSync(dir)) if (/\.lua$/i.test(n)) files[n] = fs.readFileSync(path.join(dir, n), 'utf8');
  if (change) { const n = path.basename(main), at = files[n].split(change.from).length - 1; if (at !== 1) throw T.refuse(`"${change.what}": its words stand in the script ${at} times, not once`); files[n] = files[n].replace(change.from, () => change.to); }
  const number = (k, lo, hi) => { const v = Number(i[k]); if (!(v >= lo && v <= hi)) throw T.refuse(`${k} is a number from ${lo} to ${hi}`); return v; };
  const ref = i.reference ? path.resolve(i.reference) : path.join(gameFolder(), 'extension/internal/lua-sdk', i.kind === 'online' ? 'ac_online_script' : 'ac_track_script', 'lib.lua');
  const rights = i.rights === 'yes' || i.rights === 'no' ? { yes: i.rights === 'yes', why: 'the bench was told so' } : rightsOf(fs.readFileSync(path.resolve(i.rights), 'utf8')), session = i.session; if (!SESSIONS.includes(session)) throw T.refuse('session is one of ' + SESSIONS.join(', '));
  const [wide, high] = i.screen.split('x').map(Number); if (!(wide > 0 && high > 0)) throw T.refuse('screen is written 2560x1440');
  const r = await play({ files, main: path.basename(main), reference: fs.readFileSync(ref, 'utf8'), kind: i.kind, rights, way: wayOf(i.drive), events: eventsOf(i.events), standing: String(i.cars).split(';').filter((s) => s.trim()).map((s) => nums(s, 3, 'cars')), seconds: number('seconds', .1, 3600), fps: number('fps', 5, 400), fuel: number('fuel', 0, 1000), fuelMost: number('tank', 1, 1000), kept: !i.kept ? {} : typeof i.kept === 'object' ? i.kept : JSON.parse(fs.readFileSync(path.resolve(i.kept), 'utf8')), session, online: i.online === 'yes', tail: i.facing === 'tail', wide, high, view: i.view || 'flat', base: dir });
  const lines = [`${path.basename(main)}, ${i.kind}; rights: ${rights.yes ? 'yes' : 'NO, ' + rights.why}; ${session}${i.online === 'yes' ? ', online' : ''}; setCarPosition is told the way of the ${i.facing}`, '', ...tellingOf(r)];
  return { r, lines };
}
const leftIn = () => [];   // the script and the game are only read, the station is not written
module.exports = { run, leftIn, play, wrongIn, wayOf, eventsOf, driver, tellingOf, wordsShown };
