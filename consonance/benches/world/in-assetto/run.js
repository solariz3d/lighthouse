'use strict';
/* in-assetto: a track folder is opened once in Assetto Corsa, looked at from the stops of a list, timed, and everything is put back; or a list of folders, one after the other (list.js). visit.js says how one goes. */
const fs = require('fs'), path = require('path'), os = require('os');
const scratch = require('../../../tools/scratch.js');
const { NAMED } = require('./game.js'), V = require('./visit.js'), { linesOf, tellingLines } = require('./sheet.js'), L = require('./list.js');
const number = (v, what, lo, hi) => { const x = Number(v); if (!(x >= lo && x <= hi)) throw V.refuse(`${what} is a number from ${lo} to ${hi}; got ${v}`); return x; };
const yes = (v, what) => { if (v !== 'yes' && v !== 'no') throw V.refuse(what + ' is yes or no'); return v === 'yes'; };
const programOf = (v) => { if (!NAMED.test(v)) throw V.refuse('program is a bare name that ends in .exe; got ' + v); return v; };
const point = (p) => Array.isArray(p) && p.length === 3 && p.every(Number.isFinite);

/** what is wrong with one step of a stop with acts, or null */
const ACTS = ['wait', 'key', 'put', 'fuel', 'read', 'picture', 'again', 'pass'], WITH = { put: ['nose'], read: ['nose', 'at'], pass: ['from', 'nose', 'speed', 'shots', 'within', 'ride', 'at', 'fov'] }, bare = (v) => typeof v === 'string' && /^[a-z0-9-]{1,40}$/.test(v), nose = (v) => Array.isArray(v) && v.length === 2 && v.every(Number.isFinite) && Math.abs(Math.hypot(...v) - 1) < 0.01;
function actWrong(a) {
  const is = a && typeof a === 'object' ? ACTS.filter((k) => a[k] !== undefined) : []; if (is.length !== 1) return 'a step is one of ' + ACTS.join(', ');
  const [k] = is, v = a[k], more = Object.keys(a).filter((q) => q !== k && !(WITH[k] || []).includes(q)); if (more.length) return 'not known beside ' + k + ': ' + more.join(', ');
  if (k === 'wait') return v > 0 && v <= 60 ? null : 'wait is seconds, 60 at most'; if (k === 'key') return typeof v === 'string' && /^[A-Za-z0-9]{1,20}$/.test(v) ? null : 'key is a name of the kit\'s ui.KeyIndex, as M, Left or Return';
  if (k === 'again') return typeof v === 'string' && /^extension\/[a-z0-9_/]+\.lua$/.test(v) ? null : 'again is a script of the track, as extension/places.lua'; if (k === 'fuel') return v > 0 && v <= 500 ? null : 'fuel is litres'; if (k === 'put') return point(v) && nose(a.nose) ? null : 'put is three numbers, with nose, the way it looks: x and z, one long';
  if (k === 'pass') { if (!bare(v) || !point(a.from) || !nose(a.nose)) return 'pass is a name, with from, three numbers, and nose, x and z, one long'; if (!(a.speed > 0 && a.speed <= 200) || !(Number.isInteger(a.shots) && a.shots > 0 && a.shots <= 40)) return 'a pass has a speed (metres a second, 200 at most) and shots (40 at most)'; if (a.ride) return point(a.ride) && point(a.at) && a.within === undefined ? null : 'ride and at are three numbers each: metres beside the car, above it, ahead of its middle'; return a.within > 0 && a.at === undefined ? null : 'a pass is seen from the stop\'s eye with within, metres, or goes along with ride and at'; }
  if (!bare(v)) return k + ' is a name of small letters, digits and -'; if (a.at !== undefined && !point(a.at)) return 'at is three numbers'; return a.nose === undefined || nose(a.nose) ? null : 'nose is x and z, one long';
}

function stopsOf(file) {
  const list = JSON.parse(fs.readFileSync(file, 'utf8')), names = new Set(); if (!Array.isArray(list) || !list.length) throw V.refuse('the list of stops is empty');
  for (const s of list) { if (!/^[a-z0-9-]{1,40}$/.test(s.name || '') || names.has(s.name)) throw V.refuse('every stop has its own name, of small letters, digits and -: ' + s.name); names.add(s.name); if (s.eye && !(point(s.eye) && point(s.look))) throw V.refuse(s.name + ': eye and look are three numbers each'); if (s.car && !point(s.car)) throw V.refuse(s.name + ': car is three numbers'); if (s.way && !(Array.isArray(s.way) && s.way.length > 1 && s.way.every(point) && s.speed > 0 && s.speed <= 150 && s.ahead > 0)) throw V.refuse(s.name + ': a way is two points or more, with speed (metres a second, 150 at most) and ahead (metres)'); if (s.clock !== undefined && !(s.clock >= 0 && s.clock < 24)) throw V.refuse(s.name + ': clock is an hour, 0 to 24'); if (s.groups && !(Array.isArray(s.groups) && s.groups.every((g) => g.name && Array.isArray(g.of) && g.of.length))) throw V.refuse(s.name + ': each group has a name and what it is made of'); }
  for (const s of list) { if (s.facing && !(point(s.facing) && s.car)) throw V.refuse(s.name + ': facing is three numbers, for a car that is put somewhere'); if (s.shadeless && !(Array.isArray(s.shadeless) && s.shadeless.every((f) => typeof f === 'string' && f))) throw V.refuse(s.name + ': shadeless is a list of mesh filters'); for (const g of s.groups || []) if (g.how !== undefined && !['hide', 'cubemap', 'secondary'].includes(g.how)) throw V.refuse(s.name + ': how is hide, cubemap or secondary; got ' + g.how); }
  for (const s of list) if (s.acts) { const pics = new Set(); if (!Array.isArray(s.acts) || !s.acts.length) throw V.refuse(s.name + ': acts is a list of steps'); if (s.way || s.car) throw V.refuse(s.name + ': a stop with acts has no way and no car; an act puts the car'); s.acts.forEach((a, i) => { const bad = actWrong(a); if (bad) throw V.refuse(`${s.name}, act ${i + 1}: ${bad}`); if (a.pass && !a.ride && !s.eye) throw V.refuse(`${s.name}, act ${i + 1}: a pass that is not ridden along with is seen from the stop's eye, and there is none`); if (a.picture) { if (pics.has(a.picture) || list.some((o) => o.name === s.name + '-' + a.picture)) throw V.refuse(`${s.name}: the picture ${a.picture} is there twice`); pics.add(a.picture); } }); }
  for (const s of list) if (s.set) { const ok = (x) => /^(extra_fx|graphics_adjustments|lighting_fx|reflections_fx|smart_shadows|weather_fx)$/.test(x.module || '') && /^[A-Z0-9_]{1,60}$/.test(x.section || '') && /^[A-Z0-9_]{1,60}$/.test(x.key || '') && /^[\w.,+-]{1,60}$/.test(String(x.value ?? '')); if (!Array.isArray(s.set) || !s.set.length || !s.set.every(ok)) throw V.refuse(s.name + ': set is a list of { module, section, key, value }, of the patch\'s graphics modules'); }
  { const b = list.findIndex((s) => s.bare); if (b >= 0 && list.slice(b + 1).some((s) => !s.bare)) throw V.refuse(list[b].name + ': bare is not given back, so nothing else comes after it'); }
  for (const s of list) { if (s.hour !== undefined && !['noon', 'night'].includes(s.hour)) throw V.refuse(s.name + ': hour is noon or night; without it the stop is for both'); if (s.again !== undefined && !(s.again > 0 && s.again <= 60)) throw V.refuse(s.name + ': again is seconds to a second picture, 60 at most'); if (list.some((o) => o.name === s.name + '-again')) throw V.refuse(s.name + '-again is the name of its second picture'); }
  return list;
}
/** the stops that belong to an hour: one that says noon is not gone to by night */
const atHour = (stops, hour) => { const now = hour > 7 && hour < 19 ? 'noon' : 'night', l = stops.filter((s) => !s.hour || s.hour === now); if (!l.length) throw V.refuse('no stop is for this hour'); return l; };
/** Steam's own note of where its games lie; else it must be said */
function findGame() {
  const roots = [process.env['ProgramFiles(x86)'], process.env.ProgramFiles].filter(Boolean).map((p) => path.join(p, 'Steam')); for (const r of [...roots]) { const f = path.join(r, 'steamapps', 'libraryfolders.vdf'); if (fs.existsSync(f)) for (const m of fs.readFileSync(f, 'utf8').matchAll(/"path"\s+"([^"]+)"/g)) roots.push(m[1].replace(/\\\\/g, '\\')); }
  const at = roots.map((r) => path.join(r, 'steamapps', 'common', 'assettocorsa')).find((d) => fs.existsSync(path.join(d, 'acs.exe'))); if (!at) throw V.refuse('the game was not found through Steam; say --game <its folder>'); return at;
}
/** a day of the year for the game's calendar, or none: then the game takes its own */
const dateOf = (v) => { if (!v) return null; if (!/^\d{4}-\d\d-\d\d$/.test(v) || !Number.isFinite(Date.parse(v + 'T00:00:00Z'))) throw V.refuse('date is written 2026-12-21; got ' + v); return v; };
/** the settings of one visit, looked through */
const specOf = (i) => ({ track: path.resolve(i.track), stops: atHour(stopsOf(i.stops), number(i.hour, 'hour', 0, 24)), hour: number(i.hour, 'hour', 0, 24), car: i.car, skin: i.skin, skinFrom: i['skin-from'] ? (V.skinOf(path.resolve(i['skin-from'])), path.resolve(i['skin-from'])) : null, weather: i.weather, wind: number(i.wind, 'wind', 0, 40), style: i.style ? (V.styleOf(path.resolve(i.style)), path.resolve(i.style)) : null, filter: i.filter || null, settings: i.settings ? (V.settingsOf(path.resolve(i.settings)), path.resolve(i.settings)) : null, date: dateOf(i.date), far: number(i.far, 'far', 100, 100000), settle: number(i.settle, 'settle', 0, 60), watch: number(i.watch, 'watch', 0.1, 60), loadLimit: number(i['load-limit'], 'load-limit', 1, 1800), tourLimit: number(i['tour-limit'], 'tour-limit', 21, 1800), twice: yes(i.twice, 'twice') });
async function run({ inputs: i, out, log }) {
  const visits = i.visits || path.join(scratch.scratchRoot(), 'in-assetto-visits'); fs.mkdirSync(visits, { recursive: true });   // not in the station: a reset would clear the copies of his files
  if (yes(i['put-back'], 'put-back')) return (await V.endEarlier(visits, log)) ? 0 : 1;
  if (i.list ? i.track || i.stops : !i.track || !i.stops) throw V.refuse('say --track <folder> and --stops <list>, or --list <list of folders>, or --put-back yes');
  if (!['yes', 'no', 'plan'].includes(i.open)) throw V.refuse('open is yes, no or plan');
  const limit = number(i['visit-limit'], 'visit-limit', 1, L.MOST_MIN) * 60, sheet = i.sheet + '.html'; if (!/^[a-z0-9-]+$/.test(i.sheet)) throw V.refuse('sheet is a bare name, of small letters, digits and -; got ' + i.sheet); let parts = null;
  if (i.list) { if (yes(i['keep-track'], 'keep-track')) throw V.refuse('keep-track is for one folder, not for a list'); parts = L.partsOf(i.list, (p) => specOf({ ...i, ...p })); log(L.planOf(parts, limit).join('\n')); if (i.open === 'plan') return parts.every((p) => p.spec) && L.totalOf(parts).most <= limit ? 0 : 1; }
  else if (i.open === 'plan') throw V.refuse('open plan is for a list');
  const place = { game: i.game || findGame(), exe: programOf(i.program), docs: i.documents || path.join(os.homedir(), 'Documents', 'Assetto Corsa'), visits, open: i.open === 'yes', keepTrack: yes(i['keep-track'], 'keep-track'), steam: yes(i.steam, 'steam'), tries: number(i.tries, 'tries', 1, 3), stopFile: i['stop-file'] ? path.resolve(i['stop-file']) : null, log };
  const one = async (spec, folder, more = {}) => {
    const r = await V.visit({ ...spec, ...place, ...more }), logs = {}; for (const f of ['errors.txt', 'custom_shaders_patch.log', 'log.txt']) { const p = path.join(r.dir, 'logs', f); if (fs.existsSync(p)) logs[f] = fs.readFileSync(p, 'latin1'); }
    const text = linesOf(r, logs).join('\n'); log('\n' + text); fs.writeFileSync(path.join(folder, 'visit.txt'), text + '\n'); fs.writeFileSync(path.join(folder, 'visit.json'), JSON.stringify(r, null, 1)); fs.cpSync(path.join(r.dir, 'out'), path.join(folder, 'pictures'), { recursive: true, force: true });
    log('kept by the visit: ' + r.dir); const last = r.runs[r.runs.length - 1]; return { r, ok: r.back.ok && !r.back.strays.length && (!last || last.how === 'whole'), telling: Object.entries(logs).flatMap(([f, t]) => tellingLines(t, r.track, 12).map((x) => f + ': ' + x)) };
  };
  if (!parts) return (await one(specOf(i), out)).ok ? 0 : 1;
  const end = await L.runList({ parts, limit, out, sheet, log, one }); log('\n' + parts.map((p) => p.name.padEnd(22) + ' ' + p.state + (p.why ? ': ' + p.why : '')).join('\n') + '\nthe sheet: ' + path.join(out, sheet)); return end.ok ? 0 : 1;
}
/** the station holds nothing of a visit; whether an earlier one is still open is asked by the visit itself */
const leftIn = () => [];
module.exports = { run, leftIn, stopsOf, atHour, findGame };
