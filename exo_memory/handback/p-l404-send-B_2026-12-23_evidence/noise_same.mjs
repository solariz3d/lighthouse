import fs from 'fs'; const load = (root) => { const s = fs.readFileSync(root + '/app/home/world/areas/solarfarm/glass.js', 'utf8').replace(/\r\n/g, '\n'), a = s.search(/(async )?function noisePicture/), b = s.indexOf('\n}\n', a) + 3; return new Function('return ' + s.slice(a, b))(); };
const THREE = { DataTexture: class { constructor(d) { this.d = d; } } }; let rests = 0, t = performance.now();
const old = load('C:/consonance-scratch/b-l404-base')(THREE).d, ms = performance.now() - t; const now = (await load('C:/consonance-scratch/b-l404-send')(THREE, async () => { rests++; })).d;
let bad = 0; for (let i = 0; i < old.length; i++) if (old[i] !== now[i]) bad++; console.log({ bytes: old.length, bad, oldMs: +ms.toFixed(1), rests, spread: new Set(now).size });
