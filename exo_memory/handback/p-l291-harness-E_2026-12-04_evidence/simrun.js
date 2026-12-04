// simrun.js <AC copy> <Documents copy>: stands in for what AC does to his files during a run, ON THE COPIES ONLY (refuses any other
// root): rewrites one settings file, deletes a second, re-times a third (as AC did to 7 of his app settings in D693 P4 run 1), adds a
// settings file and a cache file, and appends to the Documents copy's log and adds a replay temp. Prints what it touched.
const fs = require('fs'), path = require('path');
const [ac, doc] = process.argv.slice(2).map((p) => path.resolve(p));
for (const r of [ac, doc]) if (!r.split(path.sep).join('/').toLowerCase().startsWith('c:/consonance-scratch/e-n23/dry/')) { console.error('REFUSED: not a copy under e-n23/dry: ' + r); process.exit(2); }
const list = fs.readFileSync('C:/consonance-scratch/e-n23/settings.list', 'utf8').split('\n').filter(Boolean).sort();
const pick = (re) => list.find((r) => re.test(r));
const a = pick(/^cfg\//) || list[0], b = pick(/^apps\//) || list[1], c = pick(/^system\/cfg\//) || list[2];
fs.appendFileSync(path.join(ac, a), '\n; written by the simulated run\n'); console.log('rewrote ' + a);
fs.unlinkSync(path.join(ac, b)); console.log('deleted ' + b);
const t = new Date(); fs.utimesSync(path.join(ac, c), t, t); console.log('re-timed ' + c);
fs.writeFileSync(path.join(ac, 'cfg/e_n23_sim_added.ini'), '[SIM]\nA=1\n', { flag: 'wx' }); console.log('added cfg/e_n23_sim_added.ini');
fs.writeFileSync(path.join(ac, 'cache/e_n23_sim_added.bin'), 'x', { flag: 'wx' }); console.log('added cache/e_n23_sim_added.bin');
const log = path.join(doc, 'logs/log.txt'); if (fs.existsSync(log)) { fs.appendFileSync(log, 'simulated run\n'); console.log('appended Documents logs/log.txt'); }
fs.mkdirSync(path.join(doc, 'replay/temp'), { recursive: true }); fs.writeFileSync(path.join(doc, 'replay/temp/e_n23_sim.acreplay'), 'R', { flag: 'wx' }); console.log('added Documents replay/temp/e_n23_sim.acreplay');
