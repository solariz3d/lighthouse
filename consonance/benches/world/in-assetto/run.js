'use strict';
/* in-assetto: a track folder is opened once in Assetto Corsa, looked at from the stops of a list, timed, and everything is put back. visit.js says how it goes. */
const fs = require('fs'), path = require('path'), os = require('os');
const scratch = require('../../../tools/scratch.js');
const { NAMED } = require('./game.js'), V = require('./visit.js'), { linesOf } = require('./sheet.js');
const number = (v, what, lo, hi) => { const x = Number(v); if (!(x >= lo && x <= hi)) throw V.refuse(`${what} is a number from ${lo} to ${hi}; got ${v}`); return x; };
const yes = (v, what) => { if (v !== 'yes' && v !== 'no') throw V.refuse(what + ' is yes or no'); return v === 'yes'; };
const programOf = (v) => { if (!NAMED.test(v)) throw V.refuse('program is a bare name that ends in .exe; got ' + v); return v; };
const point = (p) => Array.isArray(p) && p.length === 3 && p.every(Number.isFinite);

function stopsOf(file) {
  const list = JSON.parse(fs.readFileSync(file, 'utf8')), names = new Set(); if (!Array.isArray(list) || !list.length) throw V.refuse('the list of stops is empty');
  for (const s of list) { if (!/^[a-z0-9-]{1,40}$/.test(s.name || '') || names.has(s.name)) throw V.refuse('every stop has its own name, of small letters, digits and -: ' + s.name); names.add(s.name); if (s.eye && !(point(s.eye) && point(s.look))) throw V.refuse(s.name + ': eye and look are three numbers each'); if (s.car && !point(s.car)) throw V.refuse(s.name + ': car is three numbers'); }
  return list;
}
/** Steam's own note of where its games lie; else it must be said */
function findGame() {
  const roots = [process.env['ProgramFiles(x86)'], process.env.ProgramFiles].filter(Boolean).map((p) => path.join(p, 'Steam')); for (const r of [...roots]) { const f = path.join(r, 'steamapps', 'libraryfolders.vdf'); if (fs.existsSync(f)) for (const m of fs.readFileSync(f, 'utf8').matchAll(/"path"\s+"([^"]+)"/g)) roots.push(m[1].replace(/\\\\/g, '\\')); }
  const at = roots.map((r) => path.join(r, 'steamapps', 'common', 'assettocorsa')).find((d) => fs.existsSync(path.join(d, 'acs.exe'))); if (!at) throw V.refuse('the game was not found through Steam; say --game <its folder>'); return at;
}
async function run({ inputs: i, out, log }) {
  const visits = i.visits || path.join(scratch.scratchRoot(), 'in-assetto-visits'); fs.mkdirSync(visits, { recursive: true });   // not in the station: a reset would clear the copies of his files
  if (yes(i['put-back'], 'put-back')) return (await V.endEarlier(visits, log)) ? 0 : 1;
  if (!i.track || !i.stops) throw V.refuse('say --track <folder> and --stops <list>, or --put-back yes');
  const r = await V.visit({ track: path.resolve(i.track), stops: stopsOf(i.stops), game: i.game || findGame(), exe: programOf(i.program), docs: i.documents || path.join(os.homedir(), 'Documents', 'Assetto Corsa'), visits, open: yes(i.open, 'open'), keepTrack: yes(i['keep-track'], 'keep-track'), steam: yes(i.steam, 'steam'),
    car: i.car, skin: i.skin, weather: i.weather, far: number(i.far, 'far', 100, 100000), settle: number(i.settle, 'settle', 0, 60), watch: number(i.watch, 'watch', 0.1, 60), loadLimit: number(i['load-limit'], 'load-limit', 1, 1800), tourLimit: number(i['tour-limit'], 'tour-limit', 21, 1800), log });
  const logs = {}; for (const f of ['errors.txt', 'custom_shaders_patch.log', 'log.txt']) { const p = path.join(r.dir, 'logs', f); if (fs.existsSync(p)) logs[f] = fs.readFileSync(p, 'latin1'); }
  const text = linesOf(r, logs).join('\n'); log('\n' + text); fs.writeFileSync(path.join(out, 'visit.txt'), text + '\n'); fs.writeFileSync(path.join(out, 'visit.json'), JSON.stringify(r, null, 1)); fs.cpSync(path.join(r.dir, 'out'), path.join(out, 'pictures'), { recursive: true, force: true });
  log('kept by the visit: ' + r.dir); const last = r.runs[r.runs.length - 1]; return r.back.ok && !r.back.strays.length && (!last || last.how === 'whole') ? 0 : 1;
}
/** the station holds nothing of a visit; whether an earlier one is still open is asked by the visit itself */
const leftIn = () => [];
module.exports = { run, leftIn, stopsOf, findGame };
