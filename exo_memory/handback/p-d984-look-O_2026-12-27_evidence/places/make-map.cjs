// mocks/places/make-map.cjs: THE MAP FROM ABOVE, out of the hub's own land and roads, for the menu of places.
//   node mocks/places/make-map.cjs        writes map_land.png (north up, west left; the square the land's tiles cover) and map_roads.js beside this file
// The picture is the ground alone, light and shade in the hub's ink. The roads are lines, drawn by the page itself, so they stay thin and sharp at any size and can grow.
'use strict';
const fs = require('fs'), path = require('path'), zlib = require('zlib'), { pathToFileURL } = require('url');
const APP = path.join(__dirname, '..', '..', 'app'), OUT = __dirname, N = 2048, MOST = 7;   // N: points along a side. MOST: metres a road's line may stray from the road
const from = (f) => import(pathToFileURL(path.join(APP, 'home', 'world', ...f.split('/'))).href);

function png(w, h, rgb) {
  const T = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  const part = (name, data) => { const b = Buffer.concat([Buffer.from(name, 'latin1'), data]), o = Buffer.alloc(b.length + 8); o.writeUInt32BE(data.length, 0); b.copy(o, 4); let c = 0xffffffff; for (const v of b) c = T[(c ^ v) & 255] ^ (c >>> 8); o.writeUInt32BE((c ^ 0xffffffff) >>> 0, b.length + 4); return o; };
  const head = Buffer.alloc(13); head.writeUInt32BE(w, 0); head.writeUInt32BE(h, 4); head[8] = 8; head[9] = 2;
  const rows = Buffer.alloc(h * (w * 3 + 1)); for (let y = 0; y < h; y++) rgb.copy(rows, y * (w * 3 + 1) + 1, y * w * 3, (y + 1) * w * 3);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), part('IHDR', head), part('IDAT', zlib.deflateSync(rows, { level: 9 })), part('IEND', Buffer.alloc(0))]);
}
// a line with only the points it needs: no dropped point lies further than `most` from it
function thin(p, most) {
  const keep = new Uint8Array(p.length); keep[0] = keep[p.length - 1] = 1; const todo = [[0, p.length - 1]];
  while (todo.length) { const [a, b] = todo.pop(), [x, z] = p[a], dx = p[b][0] - x, dz = p[b][1] - z, l = Math.hypot(dx, dz); let far = most, at = -1;
    for (let i = a + 1; i < b; i++) { const u = l ? Math.max(0, Math.min(1, ((p[i][0] - x) * dx + (p[i][1] - z) * dz) / l / l)) : 0, d = Math.hypot(p[i][0] - x - u * dx, p[i][1] - z - u * dz); if (d > far) { far = d; at = i; } }
    if (at > 0) { keep[at] = 1; todo.push([a, at], [at, b]); } }
  return p.filter((_, i) => keep[i]).map((q) => [Math.round(q[0]), Math.round(q[1])]);
}

(async () => {
  const { HALF } = await from('outside/land.js'), NET = await from('outside/network.js'), { layCircuit } = await from('outside/circuit_line.js'), { layRoad } = await from('outside/roadline.js'), { WAYS } = await from('outside/drift_line.js');
  const land = require(path.join(APP, 'test', 'landfile.js')).openedLand([]), m = 2 * HALF / N, H = new Float32Array(N * N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) H[j * N + i] = land.at(HALF - (i + 0.5) * m, HALF - (j + 0.5) * m);
  // light from the north-west, as maps have it, and the height itself: low ground is the hub's ink, high ground its raised blue
  const rgb = Buffer.alloc(N * N * 3), INK = [15, 18, 34], HIGH = [40, 48, 88], L = [-0.55, 0.62, -0.56], mix = (a, b, t) => a + (b - a) * t;
  const get = (i, j) => H[Math.max(0, Math.min(N - 1, j)) * N + Math.max(0, Math.min(N - 1, i))];
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const h = get(i, j), sx = (get(i + 1, j) - get(i - 1, j)) / (2 * m), sz = (get(i, j + 1) - get(i, j - 1)) / (2 * m), l = Math.hypot(sx, 1, sz);
    const light = Math.max(0, (-sx * L[0] + L[1] - sz * L[2]) / l) / L[1], up = Math.pow(Math.max(0, Math.min(1, (h + 6) / 420)), 0.6), k = mix(0.45, 1, up) * mix(0.35, 1, Math.min(1.7, light));
    const edge = Math.min(1, Math.min(i, j, N - 1 - i, N - 1 - j) * m / 900), soft = edge * edge * (3 - 2 * edge);   // the picture's own edge goes over into the screen's ink
    for (let c = 0; c < 3; c++) rgb[(j * N + i) * 3 + c] = Math.max(0, Math.min(255, Math.round(mix(INK[c], INK[c] * 0.6 + mix(INK[c] * 0.9, HIGH[c], up) * k, soft))));
  }
  fs.writeFileSync(path.join(OUT, 'map_land.png'), png(N, N, rgb));
  const rows = NET.ROADS.filter((R) => !/, the round$|, its round$/.test(R.name)).map((R) => ({ name: R.name, kind: R.kind === 'dirt' ? 'dirt' : R.w >= 9.5 ? 'main' : 'road', p: thin(R.p, MOST) }));
  const Q = layCircuit(layRoad); rows.push({ name: 'the racing circuit', kind: 'track', p: thin([...Q.p, Q.p[0]].map((q) => [q[0], q[1]]), 4) });
  for (const W of WAYS) if (W.name === 'the lap') rows.push({ name: 'the drift circuit', kind: 'track', p: thin([...W.p, W.p[0]], 4) });
  const wet = [NET.RIVER.p.map((q) => [Math.round(q[0]), Math.round(q[2] ?? q[1])])];
  fs.writeFileSync(path.join(OUT, 'map_roads.js'), `// written by make-map.cjs from the hub's roads: metres, west +x, north +z. Not by hand\nvar MAP = { HALF: ${HALF}, ROADS: [\n${rows.map((r) => '  ' + JSON.stringify(r)).join(',\n')},\n], RIVER: ${JSON.stringify(thin(wet[0], MOST))} };\n`);
  console.log(`${rows.length} roads, ${rows.reduce((s, r) => s + r.p.length, 0)} points; picture ${N} x ${N}, ${fs.statSync(path.join(OUT, 'map_land.png')).size} bytes`);
})();
