'use strict';
// node second_look.cjs <today's map> <ours, lamps in the models> <ours, the rock too> <the folder of Echo's stops.json> <folder for the lists> : the second look: three openings, the same cameras, and the drive along the rim in all of them
const fs = require('fs'), path = require('path'), [today, lamps, rock, echo, out] = process.argv.slice(2); if (!out) throw new Error('five folders, see the head of this file');
const all = JSON.parse(fs.readFileSync(path.join(echo, 'stops.json'), 'utf8')), of = (n) => { const q = all.find((v) => v.name === n); if (!q) throw new Error('no stop ' + n); return q; };
const stops = [...['seat', 'hub', 'nuclear', 'canyon-a', 'far-off', 'hub-long', 'rim-drive'].map(of), { ...of('nuclear'), name: 'nuclear-low', clock: 15 }, of('hub-night')];
fs.mkdirSync(out, { recursive: true }); fs.writeFileSync(path.join(out, 'stops.json'), JSON.stringify(stops, null, 1));
const part = (name, track, title, more = {}) => ({ name, track: path.resolve(track).replace(/\\/g, '/'), stops: 'stops.json', hour: 12, date: '2026-12-21', settle: 4, watch: 3, 'load-limit': 100, title, ...more });
fs.writeFileSync(path.join(out, 'second_list.json'), JSON.stringify({ parts: [part('today', today, 'today'), part('lamps', lamps, 'ours, lamps in the models', { beside: 'today' }), part('rock', rock, 'ours, the rock farther out too', { beside: 'today' })] }, null, 1)); console.log(path.join(out, 'second_list.json'));
