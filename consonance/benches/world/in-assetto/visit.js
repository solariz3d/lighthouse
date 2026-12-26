'use strict';
/* visit.js: one visit to the game, from "is anything open" to "every file is back". All of it is written down in the visit's own folder as it goes (state.json, visit.log),
 * so that another process (guard.js) or another day (put-back) can end what this one began. */
const fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const { keep, putBack, walk, writtenSince } = require('./keep.js');
const G = require('./game.js'), APP = require('./app.js');
const refuse = (m) => Object.assign(new Error('refused: ' + m), { refused: true });
const STATE = 'state.json', MARK = '.visit.json', ROOM = 5e9;

const readState = (dir) => { try { return JSON.parse(fs.readFileSync(path.join(dir, STATE), 'utf8')); } catch (e) { if (e.code === 'ENOENT') return null; throw e; } };
const setState = (dir, more) => { const s = { ...readState(dir), ...more }, f = path.join(dir, STATE); fs.writeFileSync(f + '.part', JSON.stringify(s, null, 1)); fs.renameSync(f + '.part', f); return s; };
const note = (dir, text, log) => { fs.appendFileSync(path.join(dir, 'visit.log'), new Date().toISOString() + ' ' + text + '\n'); if (log) log(text); };

/** what a run of the game may touch. His setups, replays and pictures are only looked at from outside, never read */
const placesOf = (game, docs) => [{ name: 'documents', dir: docs, light: ['setups', 'replay', 'screens', 'jump_practice'] },
  ...['apps', 'extension/config', 'extension/config-ext', 'extension/internal', 'extension/lua', 'system/cfg', 'cache'].map((d) => ({ name: 'game_' + d.replace(/\W/g, '_'), dir: path.join(game, d) }))];

/** a track folder is whole: what it lists is there, and the game can name it */
function trackOf(dir) {
  const name = path.basename(dir), models = path.join(dir, 'models.ini'); if (!/^t180b_[a-z0-9_]+$/.test(name)) throw refuse(name + ' is not a folder of the builder (t180b_...)');
  if (!fs.existsSync(models)) throw refuse(dir + ' has no models.ini'); const files = [...fs.readFileSync(models, 'utf8').matchAll(/^FILE=(.+?)\s*$/gm)].map((m) => m[1]);
  const lost = [...files, 'data/surfaces.ini', 'ui/ui_track.json'].filter((f) => !fs.existsSync(path.join(dir, f))); if (!files.length || lost.length) throw refuse(name + ' is not whole: ' + (lost.join(', ') || 'no models')); JSON.parse(fs.readFileSync(path.join(dir, 'ui/ui_track.json'), 'utf8'));
  return { name, files: walk(dir).files, bytes: walk(dir).files.reduce((n, f) => n + fs.statSync(path.join(dir, f)).size, 0) };
}
const ini = (sections) => sections.map(([name, kv]) => `[${name}]\r\n` + Object.entries(kv).map(([k, v]) => `${k}=${v}\r\n`).join('')).join('\r\n');
const off = (name) => [name, { ACTIVE: 0 }];
/** a practice alone, at noon, no ghost, no replay, no server */
const raceIni = ({ track, car, skin, weather }) => ini([['HEADER', { VERSION: 2 }], ['RACE', { MODEL: car, MODEL_CONFIG: '', SKIN: skin, TRACK: track, CONFIG_TRACK: '', AI_LEVEL: 90, CARS: 1, DRIFT_MODE: 0, RACE_LAPS: 0, FIXED_SETUP: 0, PENALTIES: 0, JUMP_START_PENALTY: 0 }], ['OPTIONS', { USE_MPH: 0 }],
  ...['REMOTE', 'REPLAY', 'BENCHMARK', 'RESTART'].map(off), ['GHOST_CAR', { RECORDING: 0, PLAYING: 0, SECONDS_ADVANTAGE: 0, LOAD: 0, FILE: '', ENABLED: 0 }], ['LIGHTING', { SUN_ANGLE: '-16.00', TIME_MULT: 1, CLOUD_SPEED: '0.200' }], ['GROOVE', { VIRTUAL_LAPS: 10, MAX_LAPS: 1, STARTING_LAPS: 1 }],
  ['TEMPERATURE', { AMBIENT: 22, ROAD: 30 }], ['WEATHER', { NAME: weather }], ['WIND', { SPEED_KMH_MIN: 0, SPEED_KMH_MAX: 0, DIRECTION_DEG: 0 }], ['DYNAMIC_TRACK', { SESSION_START: 100, RANDOMNESS: 0, LAP_GAIN: 1, SESSION_TRANSFER: 100 }], ['LAP_INVALIDATOR', { ALLOWED_TYRES_OUT: -1 }],
  ['CAR_0', { SETUP: '', SKIN: skin, MODEL: '-', MODEL_CONFIG: '', BALLAST: 0, RESTRICTOR: 0, DRIVER_NAME: 'Player', NATIONALITY: '' }], ['SESSION_0', { NAME: 'Practice', TYPE: 1, DURATION_MINUTES: 60, SPAWN_SET: 'PIT' }]]);
/** one value in a settings file, every other byte left; a missing one is added under its heading */
function setValue(text, section, key, value) {
  const eol = text.includes('\r\n') ? '\r\n' : '\n', lines = text.split(/\r?\n/), at = lines.findIndex((l) => l.trim().toUpperCase() === '[' + section + ']'); if (at < 0) return text.replace(/\s*$/, eol + eol) + '[' + section + ']' + eol + key + '=' + value + eol;
  let end = lines.findIndex((l, i) => i > at && /^\s*\[/.test(l)); if (end < 0) end = lines.length; const k = lines.findIndex((l, i) => i > at && i < end && l.split('=')[0].trim().toUpperCase() === key); if (k < 0) lines.splice(at + 1, 0, key + '=' + value); else lines[k] = key + '=' + value; return lines.join(eol);
}
function ownSettings(docs, race) {
  const cfg = path.join(docs, 'cfg'), edit = (f, ...set) => { const p = path.join(cfg, f); fs.writeFileSync(p, set.reduce((t, [s, k, v]) => setValue(t, s, k, v), fs.existsSync(p) ? fs.readFileSync(p, 'latin1') : ''), 'latin1'); };
  fs.writeFileSync(path.join(cfg, 'race.ini'), raceIni(race)); edit('audio.ini', ['LEVELS', 'MASTER', 0]); edit('replay.ini', ['AUTOSAVE', 'ENABLED', 0]);   // his replays: the game throws the oldest away when it saves one
}

/** close our game, put every file back, take the track out. Safe to call again */
async function finish(dir, { log } = {}) {
  const s = readState(dir), why = [], say = (t) => note(dir, t, log); if (s.phase === 'done') return { ok: true, why, ...s.end };
  let own = s.own; if (!own && s.launching) own = (await G.running()).filter((r) => r.parent === s.visitor && r.born >= s.launching - 2000).map(({ pid, born }) => ({ pid, born }))[0];
  if (own && !await G.close(own, { log: say })) return { ok: false, why: ['the game that was opened here could not be closed, so nothing was put back yet; close it, then put-back'] };
  const back = putBack(s.store); why.push(...back.failed, ...back.bad);
  const to = path.join(s.game, 'content', 'tracks', s.track); let took = 0;
  if (s.trackIn && !s.keepTrack && fs.existsSync(to)) {
    const mark = path.join(to, MARK); if (!fs.existsSync(mark) || JSON.parse(fs.readFileSync(mark, 'utf8')).visit !== dir) why.push(to + ' is not the folder this visit put there; left alone');
    else { for (const f of s.files) { const p = path.join(to, f); if (fs.existsSync(p)) { fs.unlinkSync(p); took++; } } for (const f of walk(to).files) if (f !== MARK) { const n = path.join(s.store, 'new', 'track', f); fs.mkdirSync(path.dirname(n), { recursive: true }); fs.copyFileSync(path.join(to, f), n); fs.unlinkSync(path.join(to, f)); }
      for (const d of walk(to).dirs.sort((a, b) => b.length - a.length)) fs.rmdirSync(path.join(to, d)); fs.unlinkSync(mark); fs.rmdirSync(to); }
  }
  const strays = (await writtenSince(s.game, s.begun, [...placesOf(s.game, s.docs).map((p) => p.dir), ...(s.keepTrack ? [to] : [])])).files; if (strays.length) say('written elsewhere in the game\'s folder during the visit, left as they are: ' + strays.join(', '));
  const end = { strays, restored: back.restored, moved: back.moved, files: back.files, read: back.read, took }; if (!why.length) setState(dir, { phase: 'done', end }); say(why.length ? 'NOT all back: ' + why.join('; ') : `put back: ${back.restored.length} files restored, ${back.moved.length} new ones moved into the visit's folder; all ${back.files} are as they were (${back.read} by their sums, the rest by size and time)`);
  return { ok: !why.length, why, ...end };
}

const jsonIn = (file) => { try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return null; } };   // not there yet, or half written: asked again
/** opens the game and waits: { how: 'whole' | 'hang' | 'closed' | 'stopped' | 'quick', load, tour } */
async function openAndWait(dir, game, app, { loadLimit, tourLimit, quick }, say) {
  const out = path.join(app, 'out'), t = Date.now(); setState(dir, { launching: t, own: null }); const g = await G.start(game); setState(dir, { own: g.own }); say('the game is open (' + (g.own ? g.own.pid : 'and already gone') + ')');
  const since = () => (Date.now() - t) / 1000; let load = null, told = 0;
  for (;;) {
    await G.sleep(200); if (load === null && fs.existsSync(path.join(out, 'started.json'))) { load = since(); say(`the first picture stood after ${load.toFixed(1)} s`); }
    const tour = jsonIn(path.join(out, 'done.json')); if (tour) { for (const w = Date.now(); !g.ended() && Date.now() - w < 15000;) await G.sleep(200); return { how: 'whole', load, tour }; }
    const gone = g.ended(); if (gone) return { how: load === null && since() < quick ? 'quick' : 'closed', code: gone.code, after: since(), load, tour: jsonIn(path.join(out, 'sofar.json')) };
    if (load === null && since() > loadLimit) return { how: 'hang', after: since(), load, tour: null }; if (load !== null && since() - load > tourLimit) return { how: 'stopped', after: since(), load, tour: jsonIn(path.join(out, 'sofar.json')) };
    if (since() - told > 30) { told = since(); say(`${Math.round(since())} s: ${load === null ? 'still loading' : 'on the tour'}`); }
  }
}
const LOGS = ['log.txt', 'errors.txt', 'custom_shaders_patch.log', 'py_log.txt'];

async function visit({ track: from, game, docs, stops, visits, open = true, keepTrack = false, car, skin, weather, far, settle, watch, loadLimit, tourLimit, quick = 40, tries = 3, steam = true, log = console.log, rows = G.readProcesses }) {
  const track = trackOf(from), to = path.join(game, 'content', 'tracks', track.name), pointer = path.join(visits, 'open.json'), app = path.join(game, 'apps', 'lua', APP.NAME);
  if (!fs.existsSync(path.join(game, G.EXE)) || !fs.existsSync(path.join(game, 'content', 'tracks'))) throw refuse(game + ' is not the game\'s folder'); if (!fs.existsSync(path.join(docs, 'cfg', 'race.ini'))) throw refuse(docs + ' holds no settings of the game');
  if (fs.existsSync(pointer)) throw refuse('an earlier visit has not put everything back (' + jsonIn(pointer)?.dir + '); run it with --put-back yes first');
  for (const p of [path.join(game, 'content', 'cars', car, 'skins', skin), path.join(game, 'content', 'weather', weather)]) if (!fs.existsSync(p)) throw refuse('the game has no ' + p); for (const p of [to, app]) if (fs.existsSync(p)) throw refuse(p + ' is there already; it is left alone');
  const clear = () => { const why = whyNotNow(rows, steam); if (why.length) throw refuse(why.join('; ')); }; clear(); const disk = fs.statfsSync(game); if (disk.bavail * disk.bsize < track.bytes + ROOM) throw refuse('too little room on the game\'s disk');
  const dir = path.join(visits, new Date().toISOString().replace(/[:.]/g, '-')), store = path.join(dir, 'kept'), say = (t) => note(dir, t, log); fs.mkdirSync(store, { recursive: true });
  const begun = Date.now(), kept = keep(placesOf(game, docs), store); say(`${kept.places.reduce((n, p) => n + Object.keys(p.files).length, 0)} files noted, with their sums and copies, in ${store}`);
  setState(dir, { phase: 'begun', begun, visitor: process.pid, store, game, docs, track: track.name, files: track.files, keepTrack }); fs.writeFileSync(pointer, JSON.stringify({ dir }));
  const guard = spawn(process.execPath, [path.join(__dirname, 'guard.js'), dir], { detached: true, stdio: 'ignore', windowsHide: true }); guard.unref();
  const result = { dir, track: track.name, bytes: track.bytes, other: null, runs: [] }; let failed = null;
  try {
    fs.mkdirSync(to); fs.writeFileSync(path.join(to, MARK), JSON.stringify({ visit: dir })); setState(dir, { trackIn: true }); for (const f of track.files) { fs.mkdirSync(path.dirname(path.join(to, f)), { recursive: true }); fs.copyFileSync(path.join(from, f), path.join(to, f)); } say(`the track is in the game (${(track.bytes / 1e9).toFixed(2)} GB)`);
    fs.mkdirSync(path.join(app, 'out'), { recursive: true }); fs.writeFileSync(path.join(app, 'manifest.ini'), APP.MANIFEST); fs.writeFileSync(path.join(app, APP.NAME + '.lua'), APP.script({ stops, settle, watch, far, limit: tourLimit - 20 }));
    ownSettings(docs, { track: track.name, car, skin, weather });
    if (open) for (let k = 1; k <= tries; k++) { clear(); const r = await openAndWait(dir, game, app, { loadLimit, tourLimit, quick }, say); result.runs.push(r); say('the visit: ' + r.how + (r.code !== undefined ? ' (the game ended with ' + r.code + ')' : '')); const s = readState(dir); if (!await G.close(s.own, { log: say })) throw new Error('the game that was opened here did not close'); if (r.how !== 'quick') break; if (k < tries) say('it ended by itself within seconds; once more'); }
    fs.cpSync(path.join(app, 'out'), path.join(dir, 'out'), { recursive: true }); fs.mkdirSync(path.join(dir, 'logs'), { recursive: true }); for (const f of LOGS) { const p = path.join(docs, 'logs', f); if (fs.existsSync(p)) fs.copyFileSync(p, path.join(dir, 'logs', f)); }
  } catch (e) { failed = e; say('stopped: ' + e.message); }
  result.back = await finish(dir, { log }); if (result.back.ok) fs.unlinkSync(pointer); if (failed) { failed.dir = dir; failed.back = result.back; throw failed; } return result;
}
const whyNotNow = (rows, steam) => G.whyNot(rows(), { steam });
/** ends what an earlier visit left */
async function endEarlier(visits, log) { const pointer = path.join(visits, 'open.json'), p = jsonIn(pointer); if (!p) { log('nothing is waiting to be put back'); return true; } const s = readState(p.dir); if (s && s.visitor !== process.pid && s.phase !== 'done') { try { process.kill(s.visitor, 0); throw refuse('that visit is still going (process ' + s.visitor + ')'); } catch (e) { if (e.refused) throw e; } } const end = await finish(p.dir, { log }); if (end.ok) fs.unlinkSync(pointer); return end.ok; }
module.exports = { visit, finish, endEarlier, readState, setState, note, trackOf, raceIni, setValue, placesOf, refuse };
