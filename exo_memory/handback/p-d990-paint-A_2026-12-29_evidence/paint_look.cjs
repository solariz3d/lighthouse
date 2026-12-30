'use strict';
/* paint_look.cjs: today's map beside our own way's, in one short opening.
 *   node paint_look.cjs <T-180 checkout> <today's map> <the new map> <new folder for the spare, same drive> <the folder of Echo's stops.json> <folder for the lists>
 * The spare is the new map once more, only for this look: its pieces are put into the reflection by name and get the settings before their paint. It says why, should ponds and glass roofs still show sky. Not for his game. */
const fs = require('fs'), path = require('path'), [co, today, ours, spare, echo, out] = process.argv.slice(2); if (!out) throw new Error('six folders, see the head of this file');
const S = require(path.resolve(co, 'src/export/worldstream.js')), C = require(path.resolve(co, 'src/export/worldcarry.js')); let s = C.scriptOf().replace(/\r\n/g, '\n'); const r = (a, b) => { if (s.split(a).length !== 2) throw new Error('the script has changed: ' + a); s = s.replace(a, () => b); };
if (fs.readFileSync(path.join(ours, 'extension/carry.lua'), 'utf8').replace(/\r\n/g, '\n') !== s) throw new Error('the map does not have this checkout\'s script');
r('      m:setMaterialsFrom(src.m);', "      m:applyShaderReplacements('DISABLE_FAR_PLANE_CLIPPING = 1'); m:excludeFromCubemap(false); m:setMaterialsFrom(src.m);");
S.copyOf(ours, spare); const lua = path.join(spare, 'extension/carry.lua'); fs.writeFileSync(lua + '.new', s); fs.renameSync(lua + '.new', lua);
const all = JSON.parse(fs.readFileSync(path.join(echo, 'stops.json'), 'utf8')), of = (n) => { const q = all.find((v) => v.name === n); if (!q) throw new Error('no stop ' + n); return q; }, low = { ...of('nuclear'), name: 'nuclear-low', clock: 15 };
const stops = [...['seat', 'hub', 'nuclear', 'canyon-a', 'far-off', 'canyon-leap'].map(of), low, of('hub-night')];
const part = (name, track, l, more = {}) => { fs.writeFileSync(path.join(out, `${name}_stops.json`), JSON.stringify(l, null, 1)); return { name, track: path.resolve(track).replace(/\\/g, '/'), stops: `${name}_stops.json`, hour: 12, date: '2026-12-21', settle: 4, watch: 3, 'load-limit': 100, ...more }; };
fs.mkdirSync(out, { recursive: true }); const parts = [part('today', today, stops, { title: 'today' }), part('ours', ours, stops, { title: 'our own way', beside: 'today' }), part('spare', spare, [of('nuclear')], { title: 'the spare', beside: 'today' })];
fs.writeFileSync(path.join(out, 'paint_list.json'), JSON.stringify({ parts }, null, 1)); console.log(path.join(out, 'paint_list.json'));
