'use strict';
/* built-app: the BUILT program opened on a desktop nobody sees, more than once on one browser folder: its flights, the longest steps as named places come in, and which places never come. */
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process'), { refuse } = require('../../lib/tree.js');
function optionsOf(inputs, out, env = process.env) {
  const exe = path.resolve(String(inputs.exe)), num = (k, least) => { const v = Number(inputs[k]); if (!Number.isFinite(v) || v < least) throw refuse(`${k} is a number of ${least} or more`); return v; };
  if (!/\.exe$/i.test(exe) || !fs.existsSync(exe)) throw refuse(exe + ' is no built program');
  const puppeteer = env.CONSONANCE_PUPPETEER; if (!puppeteer) throw refuse('CONSONANCE_PUPPETEER names the folder of puppeteer-core');
  const stores = String(inputs.stores).split(',').map((x) => x.trim()); if (!stores.every((x) => /^(large|small)$/.test(x))) throw refuse('stores is large, small or both, joined by a comma'); if (!/^(card|world)$/.test(String(inputs.until))) throw refuse('until is card or world'); if (!/^(hidden|his)$/.test(String(inputs.screen || 'hidden'))) throw refuse('screen is hidden or his');
  return { exe, out, puppeteer, openings: num('openings', 1), flights: num('flights', 0), quiet: num('quiet', 1), most: num('most', 60), starts: num('starts', 0), stores, until: String(inputs.until), wait: num('wait', 5), args: String(inputs.args || ''), waits: String(inputs.waits || 'no') === 'yes', enough: Number(inputs.enough || 0), lose: String(inputs.lose || 'no'), moves: num('moves', 0), gap: num('gap', 100), backs: num('backs', 1), calm: num('calm', 0), fall: String(inputs.fall || 'no') === 'yes', stand: String(inputs.stand || ''), screen: String(inputs.screen || 'hidden'), places: String(inputs.places).split(',').map((s) => s.trim()).filter(Boolean) };
}
async function run({ inputs, out, log }) {
  const o = optionsOf(inputs, path.resolve(out)); if (fs.existsSync(path.join(o.out, 'web'))) throw refuse('the results folder holds a browser folder already: a first opening would not be one');
  fs.mkdirSync(path.join(o.out, 'data'), { recursive: true }); const f = path.join(o.out, 'options.json'); fs.writeFileSync(f, JSON.stringify(o));
  // on his own screens only where it was asked for in so many words
  const r = o.moves && o.screen === 'his' ? spawnSync(process.execPath, [path.join(__dirname, 'moves.js'), f], { encoding: 'utf8', windowsHide: true, timeout: o.most * 1000 }) : spawnSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', path.join(__dirname, 'hidden.ps1'), String(o.most), `"${process.execPath}" "${path.join(__dirname, o.moves ? 'moves.js' : o.starts ? 'starts.js' : 'inner.js')}" "${f}"`], { encoding: 'utf8', windowsHide: true });
  const l = path.join(o.out, 'look.log'); (log || console.log)((fs.existsSync(l) ? fs.readFileSync(l, 'utf8') : 'nothing was written') + (r.stderr || '')); return r.status === null ? 1 : r.status;
}
module.exports = { run, optionsOf };
