// hdr.js: pane C, L279 replay read. The replay copy through blackbox's own parser (C:/Users/zackn/blackbox/ui/acreplay.js): header, car 0's extract, and the run's shape.
const fs = require('fs'), R = require('C:/Users/zackn/blackbox/ui/acreplay.js');
const b = fs.readFileSync('run.acreplay'), rp = R.parseReplay(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength));
console.log(JSON.stringify({ track: rp.track, config: rp.trackConfig, numFrames: rp.numFrames, cars: rp.cars.map((c) => c.carId), keys: Object.keys(rp) }));
const ex = R.extractCar(rp, 0);
console.log(JSON.stringify({ N: ex.N, dt: ex.dt, keys: Object.keys(ex), wheelsOk: ex.wheelsOk.reduce((a, x) => a + (x ? 1 : 0), 0) }));
let km = 0, jumps = 0, vmax = 0; for (let i = 1; i < ex.N; i++) { const d = Math.hypot(ex.pos[i * 3] - ex.pos[i * 3 - 3], ex.pos[i * 3 + 1] - ex.pos[i * 3 - 2], ex.pos[i * 3 + 2] - ex.pos[i * 3 - 1]); if (d > 12) jumps++; else { km += d / 1000; vmax = Math.max(vmax, d / ex.dt * 3.6); } }
console.log(JSON.stringify({ km: +km.toFixed(3), jumps, vmaxKmh: +vmax.toFixed(1), speedChannelMax: Math.max(...Array.from(ex.speed).filter(Number.isFinite)) }));
