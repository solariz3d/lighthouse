'use strict';
// kindprobe.js <worktree>: what tauri.conf.json's two possible kinds do, on the real file and on single fields.
const path = require('path'), fs = require('fs');
const W = path.resolve(process.argv[2]); const G = require(path.join(W, 'consonance/tools/gen-consumer.js'));
const real = fs.readFileSync(path.join(W, 'consonance/src-tauri/tauri.conf.json'), 'utf8');
const a = G.transform(real, 'config'), c = G.transform(real, 'code');
console.log('the real tauri.conf.json: config and code give the same bytes: ' + (a.body === c.body) + ' (config identity ' + a.identity + '; code dangling ' + c.dangling + ', identity ' + c.identity + ', machine ' + c.machine + ')');
const fields = ['"frontendDist": "../ui/muscle_map.md"', '"publisher": "solariz3d"', '"copyright": "solariz3d 2026"', '"identifier": "com.solariz3d.consonance"'];
for (const f of fields) {
  const b = '{\n  ' + f + '\n}\n', x = G.transform(b, 'config').body, y = G.transform(b, 'code').body;
  console.log((x === y ? 'same ' : 'DIFF ') + f + '\n    config -> ' + x.replace(/\s+/g, ' ').trim() + '\n    code   -> ' + y.replace(/\s+/g, ' ').trim());
}
