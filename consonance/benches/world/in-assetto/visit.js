'use strict';
/* visit.js: one visit to the game, from "is anything open" to "every file is back". All of it is written down in the visit's own folder as it goes (state.json, visit.log),
 * so that another process (guard.js) or another day (put-back) can end what this one began. */
const fs = require('fs'), os = require('os'), path = require('path'), { spawn } = require('child_process');
const { patiently, keep, putBack, letGo, walk, writtenSince } = require('./keep.js');
const G = require('./game.js'), APP = require('./app.js'), { memoryOf } = require('./memory.js'), { loadOf, between } = require('./load.js');
const refuse = (m) => Object.assign(new Error('refused: ' + m), { refused: true });
/** nothing may be opened at all now, whatever the folder: the next one of a list is not tried either */
const refuseAll = (m) => Object.assign(refuse(m), { all: true });
const STATE = 'state.json', MARK = '.visit.json', ROOM = 5e9;

const readState = (dir) => { try { return JSON.parse(fs.readFileSync(path.join(dir, STATE), 'utf8')); } catch (e) { if (e.code === 'ENOENT') return null; throw e; } };
const setState = (dir, more) => { const s = { ...readState(dir), ...more }, f = path.join(dir, STATE); patiently(() => { fs.writeFileSync(f + '.part', JSON.stringify(s, null, 1)); fs.renameSync(f + '.part', f); }); return s; };
const note = (dir, text, log) => { fs.appendFileSync(path.join(dir, 'visit.log'), new Date().toISOString() + ' ' + text + '\n'); if (log) log(text); };

/** what a run of the game may touch. His setups, replays and pictures are only looked at from outside, never read */
const placesOf = (game, docs) => [{ name: 'documents', dir: docs, light: ['setups', 'replay', 'screens', 'jump_practice'] },
  ...['apps', 'extension/config', 'extension/config-ext', 'extension/internal', 'extension/lua', 'extension/weather', 'system/cfg', 'cache'].map((d) => ({ name: 'game_' + d.replace(/\W/g, '_'), dir: path.join(game, d), whole: d === 'cache' || d === 'extension/config' }))];

/** a track folder is whole: what it lists is there, and the game can name it */
function trackOf(dir) {
  const name = path.basename(dir), models = path.join(dir, 'models.ini'); if (!/^t180b_[a-z0-9_]+$/.test(name)) throw refuse(name + ' is not a folder of the builder (t180b_...)');
  if (!fs.existsSync(models)) throw refuse(dir + ' has no models.ini'); const files = [...fs.readFileSync(models, 'utf8').matchAll(/^FILE=(.+?)\s*$/gm)].map((m) => m[1]);
  const lost = [...files, 'data/surfaces.ini', 'ui/ui_track.json'].filter((f) => !fs.existsSync(path.join(dir, f))); if (!files.length || lost.length) throw refuse(name + ' is not whole: ' + (lost.join(', ') || 'no models')); JSON.parse(fs.readFileSync(path.join(dir, 'ui/ui_track.json'), 'utf8'));
  return { name, files: walk(dir).files, bytes: walk(dir).files.reduce((n, f) => n + fs.statSync(path.join(dir, f)).size, 0) };
}
const ini = (sections) => sections.map(([name, kv]) => `[${name}]\r\n` + Object.entries(kv).map(([k, v]) => `${k}=${v}\r\n`).join('')).join('\r\n');
const off = (name) => [name, { ACTIVE: 0 }];
/** the hour as the game writes it: 0 at one o'clock in the afternoon, 16 an hour. Past 8 and 18 o'clock only the patch's weather follows, so the app asks the game what hour it has */
const sunAngle = (hour) => ((hour - 13) * 16).toFixed(2);
/** a practice alone, no ghost, no replay, no server */
const raceIni = ({ track, car, skin, weather, hour = 12, date = null, wind = 0 }) => ini([['HEADER', { VERSION: 2 }], ['RACE', { MODEL: car, MODEL_CONFIG: '', SKIN: skin, TRACK: track, CONFIG_TRACK: '', AI_LEVEL: 90, CARS: 1, DRIFT_MODE: 0, RACE_LAPS: 0, FIXED_SETUP: 0, PENALTIES: 0, JUMP_START_PENALTY: 0 }], ['OPTIONS', { USE_MPH: 0 }],
  ...['REMOTE', 'REPLAY', 'BENCHMARK', 'RESTART'].map(off), ['GHOST_CAR', { RECORDING: 0, PLAYING: 0, SECONDS_ADVANTAGE: 0, LOAD: 0, FILE: '', ENABLED: 0 }], ['LIGHTING', { SUN_ANGLE: sunAngle(hour), TIME_MULT: 1, CLOUD_SPEED: '0.200', ...(date ? { __CM_DATE: Date.parse(date + 'T00:00:00Z') / 1000 } : {}) }], ['GROOVE', { VIRTUAL_LAPS: 10, MAX_LAPS: 1, STARTING_LAPS: 1 }],
  ['TEMPERATURE', { AMBIENT: 22, ROAD: 30 }], ['WEATHER', { NAME: weather }], ['WIND', { SPEED_KMH_MIN: wind, SPEED_KMH_MAX: wind, DIRECTION_DEG: 0 }], ['DYNAMIC_TRACK', { SESSION_START: 100, RANDOMNESS: 0, LAP_GAIN: 1, SESSION_TRANSFER: 100 }], ['LAP_INVALIDATOR', { ALLOWED_TYRES_OUT: -1 }],
  ['CAR_0', { SETUP: '', SKIN: skin, MODEL: '-', MODEL_CONFIG: '', BALLAST: 0, RESTRICTOR: 0, DRIVER_NAME: 'Player', NATIONALITY: '' }], ['SESSION_0', { NAME: 'Practice', TYPE: 1, DURATION_MINUTES: 60, SPAWN_SET: 'PIT' }]]);
/** a weather style: a folder with the patch's two files in it, under a name of the builder's, so that it can lie over none of his */
function styleOf(dir) { const name = path.basename(dir), lost = ['weather.lua', 'manifest.ini'].filter((f) => !fs.existsSync(path.join(dir, f))); if (!/^t180b_[a-z0-9_]+$/.test(name)) throw refuse(name + ' is not a style of the builder (t180b_...)'); if (lost.length) throw refuse('the style ' + name + ' is not whole: ' + lost.join(', ')); return { name, files: walk(dir).files }; }
/** a skin that is lent to a car for the visit: a folder as the game wants it, under a name that can lead nowhere else */
function skinOf(dir) { const name = path.basename(dir), lost = ['ui_skin.json'].filter((f) => !fs.existsSync(path.join(dir, f))); if (!/^[a-z0-9_]{1,60}$/.test(name)) throw refuse(name + ' is not the name of a skin (small letters, digits and _)'); if (lost.length) throw refuse(dir + ' is no skin: ' + lost.join(', ') + ' is not there'); return { name, files: walk(dir).files }; }
/** a folder of ours, laid into the game under its mark; state.json has its place first, so that whoever ends the visit finds it */
function layIn(dir, key, to, from, files) { setState(dir, { [key]: { to, files } }); fs.mkdirSync(to); fs.writeFileSync(path.join(to, MARK), JSON.stringify({ visit: dir })); for (const f of files) { fs.mkdirSync(path.dirname(path.join(to, f)), { recursive: true }); fs.copyFileSync(path.join(from, f), path.join(to, f)); } }
/** takes such a folder out again: the files laid there go, what the game wrote beside them is moved into the visit's folder. Returns how many went, or says in `why` that it is not ours */
function takeOut(dir, store, name, to, files, why) {
  const mark = path.join(to, MARK); let took = 0; if (!fs.existsSync(mark) || JSON.parse(fs.readFileSync(mark, 'utf8')).visit !== dir) { why.push(to + ' is not the folder this visit put there; left alone'); return took; }
  for (const f of files) { const p = path.join(to, f); if (fs.existsSync(p)) { fs.unlinkSync(p); took++; } } for (const f of walk(to).files) if (f !== MARK) { const n = path.join(store, 'new', name, f); fs.mkdirSync(path.dirname(n), { recursive: true }); fs.copyFileSync(path.join(to, f), n); fs.unlinkSync(path.join(to, f)); }
  for (const d of walk(to).dirs.sort((a, b) => b.length - a.length)) fs.rmdirSync(path.join(to, d)); fs.unlinkSync(mark); fs.rmdirSync(to); return took;
}
/** one value in a settings file, every other byte left; a missing one is added under its heading */
function setValue(text, section, key, value) {
  const eol = text.includes('\r\n') ? '\r\n' : '\n', lines = text.split(/\r?\n/), at = lines.findIndex((l) => l.trim().toUpperCase() === '[' + section + ']'); if (at < 0) return text.replace(/\s*$/, eol + eol) + '[' + section + ']' + eol + key + '=' + value + eol;
  let end = lines.findIndex((l, i) => i > at && /^\s*\[/.test(l)); if (end < 0) end = lines.length; const k = lines.findIndex((l, i) => i > at && i < end && l.split('=')[0].trim().toUpperCase() === key); if (k < 0) lines.splice(at + 1, 0, key + '=' + value); else lines[k] = key + '=' + value; return lines.join(eol);
}
/** a graphics profile for the visit: { set: [{ file, section, key, value }] }, or one of a file with profiles, as <file>#<id>, the one it stands on first. Only settings that lie in what is kept, one plain value each */
const GRAPHICS = /^(video\.ini|extension\/(extra_fx|graphics_adjustments|lighting_fx|reflections_fx|smart_shadows|weather_fx)\.ini)$/, plain = (s) => /^[A-Z0-9_]{1,60}$/.test(s.section || '') && /^[A-Z0-9_]{1,60}$/.test(s.key || '') && /^[\w.,+ -]{1,60}$/.test(String(s.value ?? ''));
function settingsOf(name) {
  const [file, id] = name.split('#'), all = JSON.parse(fs.readFileSync(file, 'utf8')), of = (i, seen = []) => { const p = (all.profiles || []).find((x) => x.id === i); if (!p || seen.includes(i)) throw refuse(file + ' has no profile ' + i + ' that can be worn'); return [...(p.with ? of(p.with, [...seen, i]) : []), ...p.set]; };
  const set = (id ? of(id) : all.set || []).map((s) => ({ ...s, file: String(s.file).replace(/^cfg\//, '').replace(/^(?!video\.ini$|extension\/)/, 'extension/') })), bad = set.find((s) => !GRAPHICS.test(s.file) || !plain(s)); if (!set.length) throw refuse(name + ' sets nothing'); if (bad) throw refuse(name + ': not a graphics setting: ' + [bad.file, bad.section, bad.key, bad.value].join(' ')); return set;
}
function ownSettings(docs, race) {
  const cfg = path.join(docs, 'cfg'), edit = (f, ...set) => { const p = path.join(cfg, f); fs.writeFileSync(p, set.reduce((t, [s, k, v]) => setValue(t, s, k, v), fs.existsSync(p) ? fs.readFileSync(p, 'latin1') : ''), 'latin1'); };
  fs.writeFileSync(path.join(cfg, 'race.ini'), raceIni(race)); edit('audio.ini', ['LEVELS', 'MASTER', 0]); edit('replay.ini', ['AUTOSAVE', 'ENABLED', 0]); if (race.style) edit('extension/weather_fx.ini', ['BASIC', 'IMPLEMENTATION', race.style]); if (race.filter) edit('video.ini', ['POST_PROCESS', 'FILTER', race.filter]); for (const s of race.settings || []) edit(s.file, [s.section, s.key, s.value]);   // his replays: the game throws the oldest away when it saves one
}

/** close our game, put every file back, take the track out. Safe to call again */
async function finish(dir, { log } = {}) {
  const s = readState(dir), why = [], say = (t) => note(dir, t, log); if (s.phase === 'done') return { ok: true, why, ...s.end };
  let own = s.own; if (!own && s.launching) own = (await G.running(s.exe)).filter((r) => r.parent === s.visitor && r.born >= s.launching - 2000).map(({ pid, born }) => ({ pid, born }))[0];
  if (own && !await G.close(own, { exe: s.exe, log: say })) return { ok: false, why: ['the game that was opened here could not be closed, so nothing was put back yet; close it, then put-back'] };
  const back = putBack(s.store); why.push(...back.failed, ...back.bad);
  const to = path.join(s.game, 'content', 'tracks', s.track); let took = 0;
  if (s.trackIn && !s.keepTrack && fs.existsSync(to)) took += takeOut(dir, s.store, 'track', to, s.files, why);
  if (s.skinIn && fs.existsSync(s.skinIn.to)) took += takeOut(dir, s.store, 'skin', s.skinIn.to, s.skinIn.files, why);
  const strays = (await writtenSince(s.game, s.begun, [...placesOf(s.game, s.docs).map((p) => p.dir), ...(s.keepTrack ? [to] : [])])).files; if (strays.length) say('written elsewhere in the game\'s folder during the visit, left as they are: ' + strays.join(', '));
  const end = { strays, restored: back.restored, moved: back.moved, files: back.files, read: back.read, took }; if (!why.length) { letGo(s.store); setState(dir, { phase: 'done', end }); } say(why.length ? 'NOT all back: ' + why.join('; ') : `put back: ${back.restored.length} files restored, ${back.moved.length} new ones moved into the visit's folder; all ${back.files} are as they were (${back.read} by their sums, the rest by size and time)`);
  return { ok: !why.length, why, ...end };
}

const jsonIn = (file) => { try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return null; } };   // not there yet, or half written: asked again
/** a tour that was broken off with a clean end was closed by the person at the screen; a crash leaves another code, or a log without its last line */
const closedByHand = (code, docs, since) => { const p = path.join(docs, 'logs', 'log.txt'); return code === 0 && fs.existsSync(p) && fs.statSync(p).mtimeMs >= since && /CLEAN EXIT/.test(fs.readFileSync(p, 'latin1')); };
/** opens the game and waits: { how: 'whole' | 'hang' | 'closed' | 'byhand' | 'stopped' | 'late' | 'quick' | 'off' | 'full', load, tour, memory } */
async function openAndWait(dir, game, app, { exe, docs, loadLimit, tourLimit, quick, deadline, stopFile, leastFree = 0 }, say) {
  const out = path.join(app, 'out'), t = Date.now(); setState(dir, { launching: t, own: null }); const g = await G.start(game, exe); setState(dir, { own: g.own }); say('the game is open (' + (g.own ? g.own.pid : 'and already gone') + ')');
  const since = () => (Date.now() - t) / 1000, memory = memoryOf(g.own && g.own.pid, say), work = loadOf(g.own && g.own.pid, say), sofar = path.join(out, 'sofar.json'); let load = null, told = 0, asked = 0, stop = 0;
  // what the processor and the card did meanwhile, laid to each stop, and to each second of a way
  const laid = (tour, l) => { for (const s of tour?.stops || []) { if (s.from) s.load = between(l.rows, s.from, s.to); if (s.way) s.way.load = s.way.seconds.map((_, i) => between(l.rows, s.from + i - 0.5, s.from + i + 1.5)); for (const b of s.bare || []) b.load = between(l.rows, b.from, b.to); } };
  const end = async (r) => { const m = await memory.end(), l = await work.end(); laid(r.tour, l); return { ...r, memory: m, load_: l }; };
  for (;;) {
    await G.sleep(200); if (load === null && fs.existsSync(path.join(out, 'started.json'))) { load = since(); say(`the first picture stood after ${load.toFixed(1)} s`); }
    // the memory is asked for while it loads, and then only when a stop is over: never while frames are timed
    if (load === null) { if (since() - asked > 3) { asked = since(); memory.ask('load'); } } else { const now = fs.existsSync(sofar) ? fs.statSync(sofar).mtimeMs : 0; if (now !== stop) { stop = now; memory.ask('tour', jsonIn(sofar)?.stops?.slice(-1)[0]?.name); } }
    const tour = jsonIn(path.join(out, 'done.json')); if (tour) { for (const w = Date.now(); !g.ended() && Date.now() - w < 15000;) await G.sleep(200); return end({ how: 'whole', load, tour }); }
    const gone = g.ended(); if (gone) { const last = jsonIn(path.join(out, 'done.json')); if (last) return end({ how: 'whole', load, tour: last }); return end({ how: load === null && since() < quick ? 'quick' : load !== null && closedByHand(gone.code, docs, t) ? 'byhand' : 'closed', code: gone.code, after: since(), load, tour: jsonIn(sofar) }); }
    if (stopFile && fs.existsSync(stopFile)) return end({ how: 'off', after: since(), load, tour: jsonIn(sofar) });   // somebody said no: it is closed and put back like any other
    const free = os.freemem() / 1e9, promise = memory.last()?.promise ?? Infinity; if (free < leastFree || promise < leastFree) { say(`the machine had ${free.toFixed(1)} GB left and Windows could promise ${promise.toFixed(1)} more: the game is closed`); return end({ how: 'full', after: since(), load, tour: jsonIn(sofar) }); }
    if (Date.now() > deadline) return end({ how: 'late', after: since(), load, tour: jsonIn(sofar) });
    if (load === null && since() > loadLimit) return end({ how: 'hang', after: since(), load, tour: null }); if (load !== null && since() - load > tourLimit) return end({ how: 'stopped', after: since(), load, tour: jsonIn(sofar) });
    if (since() - told > 30) { told = since(); say(`${Math.round(since())} s: ${load === null ? 'still loading' : 'on the tour'}`); }
  }
}
const LOGS = ['log.txt', 'errors.txt', 'custom_shaders_patch.log', 'py_log.txt'];

async function visit({ track: from, game, exe = G.EXE, docs, stops, visits, open = true, keepTrack = false, car, skin: itsSkin, skinFrom = null, weather, hour = 12, date = null, wind = 0, style: styleFrom = null, filter = null, settings = null, far, settle, watch, loadLimit, tourLimit, quick = 40, tries = 3, stopFile = null, leastFree = 0, twice = false, deadline = Infinity, steam = true, log = console.log, rows = G.readProcesses }) {
  const lent = skinFrom ? skinOf(skinFrom) : null, skin = lent ? lent.name : itsSkin, skins = path.join(game, 'content', 'cars', car, 'skins'), style = styleFrom ? styleOf(styleFrom) : null, styleTo = style && path.join(game, 'extension', 'weather', style.name), track = trackOf(from), to = path.join(game, 'content', 'tracks', track.name), pointer = path.join(visits, 'open.json'), app = path.join(game, 'apps', 'lua', APP.NAME);
  if (!fs.existsSync(path.join(game, exe)) || !fs.existsSync(path.join(game, 'content', 'tracks'))) throw refuse(game + ' is not the game\'s folder'); if (!fs.existsSync(path.join(docs, 'cfg', 'race.ini'))) throw refuse(docs + ' holds no settings of the game');
  if (fs.existsSync(pointer)) throw refuseAll('an earlier visit has not put everything back (' + jsonIn(pointer)?.dir + '); run it with --put-back yes first');
  if (filter !== null && !/^[\w &.-]+$/.test(filter)) throw refuse(filter + ' is no name of a picture filter');
  for (const p of [...(filter ? [path.join(game, 'system', 'cfg', 'ppfilters', filter + '.ini')] : []), lent ? skins : path.join(skins, skin), path.join(game, 'content', 'weather', weather)]) if (!fs.existsSync(p)) throw refuse('the game has no ' + p); for (const p of [to, app, ...(style ? [styleTo] : []), ...(lent ? [path.join(skins, skin)] : [])]) if (fs.existsSync(p)) throw refuse(p + ' is there already; it is left alone');
  const clear = () => { const why = G.whyNot(rows(), { steam, exe }); if (stopFile && fs.existsSync(stopFile)) why.push('it was called off (' + stopFile + ')'); if (why.length) throw refuseAll(why.join('; ')); }; clear(); const disk = fs.statfsSync(game); if (disk.bavail * disk.bsize < track.bytes + ROOM) throw refuse('too little room on the game\'s disk');
  const dir = path.join(visits, new Date().toISOString().replace(/[:.]/g, '-')), store = path.join(dir, 'kept'), say = (t) => note(dir, t, log); fs.mkdirSync(store, { recursive: true });
  const begun = Date.now(), kept = keep(placesOf(game, docs), store); say(`${kept.places.reduce((n, p) => n + Object.keys(p.files).length, 0)} files noted, with their sums and copies, in ${store}`);
  setState(dir, { phase: 'begun', begun, visitor: process.pid, store, game, exe, docs, track: track.name, files: track.files, keepTrack }); fs.writeFileSync(pointer, JSON.stringify({ dir }));
  const guard = spawn(process.execPath, [path.join(__dirname, 'guard.js'), dir], { detached: true, stdio: 'ignore', windowsHide: true }); guard.unref();
  const race = { track: track.name, car, skin, weather, hour, date, wind, style: style && style.name, filter, settings: settings && settingsOf(settings) }, result = { dir, track: track.name, bytes: track.bytes, hour, date, style: style ? style.name : null, filter, settings, runs: [] }; let failed = null;
  try {
    fs.mkdirSync(to); fs.writeFileSync(path.join(to, MARK), JSON.stringify({ visit: dir })); setState(dir, { trackIn: true }); for (const f of track.files) { fs.mkdirSync(path.dirname(path.join(to, f)), { recursive: true }); fs.copyFileSync(path.join(from, f), path.join(to, f)); } say(`the track is in the game (${(track.bytes / 1e9).toFixed(2)} GB)`);
    if (lent) { layIn(dir, 'skinIn', path.join(skins, skin), skinFrom, lent.files); say('the skin ' + skin + ' is lent to the car'); }
    if (style) { for (const f of style.files) { fs.mkdirSync(path.dirname(path.join(styleTo, f)), { recursive: true }); fs.copyFileSync(path.join(styleFrom, f), path.join(styleTo, f)); } say('the weather style ' + style.name + ' is in the game'); }
    fs.mkdirSync(path.join(app, 'out'), { recursive: true }); fs.writeFileSync(path.join(app, 'manifest.ini'), APP.MANIFEST); const tell = (list) => fs.writeFileSync(path.join(app, APP.NAME + '.lua'), APP.script({ stops: list, settle, watch, far, hour, limit: tourLimit - 20 }));
    ownSettings(docs, race); if (race.settings) say('for this visit alone ' + race.settings.length + ' graphics settings are worn (' + settings + ')');
    const go = async () => { for (let k = 1; k <= tries; k++) { clear(); const r = await openAndWait(dir, game, app, { exe, docs, loadLimit, tourLimit, quick, deadline, stopFile, leastFree }, say); result.runs.push(r); say('the visit: ' + r.how + (r.code !== undefined ? ' (the game ended with ' + r.code + ')' : '')); const s = readState(dir); if (!await G.close(s.own, { exe, log: say })) throw new Error('the game that was opened here did not close'); if (r.how !== 'quick') break; if (k < tries) say('it ended by itself within seconds; once more'); } };
    // twice: what the patch lays by at a track's first opening, and only uses from the second on, is there for the one that is timed. All files are put back after both
    if (twice) { tell(stops.slice(0, 1)); if (open) { say('the first of two openings: one stop, so that the patch lays by what it will load from'); await go(); result.first = result.runs[result.runs.length - 1]; if (result.first.how === 'whole') { const made = placesOf(game, docs).filter((p) => p.name.startsWith('game_')).flatMap((p) => walk(p.dir).files.filter((f) => !kept.places.find((k) => k.name === p.name).files[f]).map((f) => path.relative(game, path.join(p.dir, f)).replace(/\\/g, '/'))).filter((f) => !f.startsWith('apps/lua/' + APP.NAME)); say(`the second opening found ${made.slice(0, 8).join(', ') || 'nothing new in the game\'s folder'}${made.length > 8 ? ` and ${made.length - 8} more` : ''}`); for (const f of walk(path.join(app, 'out')).files) fs.unlinkSync(path.join(app, 'out', f)); tell(stops); ownSettings(docs, race); await go(); } } } else { tell(stops); if (open) await go(); }
    fs.cpSync(path.join(app, 'out'), path.join(dir, 'out'), { recursive: true }); fs.mkdirSync(path.join(dir, 'logs'), { recursive: true }); for (const f of LOGS) { const p = path.join(docs, 'logs', f); if (fs.existsSync(p) && fs.statSync(p).mtimeMs >= begun) fs.copyFileSync(p, path.join(dir, 'logs', f)); }   // an older one tells of his last drive, not of this
  } catch (e) { failed = e; say('stopped: ' + e.message); }
  result.back = await finish(dir, { log }); if (result.back.ok) fs.unlinkSync(pointer); if (failed) { failed.dir = dir; failed.back = result.back; throw failed; } return result;
}
/** ends what an earlier visit left */
async function endEarlier(visits, log) { const pointer = path.join(visits, 'open.json'), p = jsonIn(pointer); if (!p) { log('nothing is waiting to be put back'); return true; } const s = readState(p.dir); if (s && s.visitor !== process.pid && s.phase !== 'done') { try { process.kill(s.visitor, 0); throw refuse('that visit is still going (process ' + s.visitor + ')'); } catch (e) { if (e.refused) throw e; } } const end = await finish(p.dir, { log }); if (end.ok) fs.unlinkSync(pointer); return end.ok; }
module.exports = { settingsOf, styleOf, skinOf,visit, finish, endEarlier, readState, setState, note, trackOf, raceIni, ownSettings, sunAngle, setValue, placesOf, refuse };
