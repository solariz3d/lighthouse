// install.cjs <land.bin>: a land baked to scratch, cut into the hub's own files as tools/hub-land.cjs cuts them
process.chdir('C:/consonance-scratch/c-d988'); const fs = require('fs'), path = require('path');
const { HALVES } = require('C:/consonance-scratch/c-d988/app/home/world/outside/landfile.js'), buf = fs.readFileSync(process.argv[2]), part = Math.ceil(buf.length / HALVES.length);
HALVES.forEach((n, k) => fs.writeFileSync(path.join('app/home/world/outside', n), buf.subarray(k * part, (k + 1) * part)));
console.log('laid in', HALVES.length, 'files,', buf.length, 'bytes');
