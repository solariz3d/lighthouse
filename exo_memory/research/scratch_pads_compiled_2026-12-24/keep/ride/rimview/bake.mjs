// the whole land, coarse, and the two rim roads, for the page about what lies outside: node bake.mjs
import fs from 'node:fs'; import zlib from 'node:zlib'; import { pathToFileURL } from 'node:url';
const L = await import(pathToFileURL('C:/consonance-scratch/b-l405-rim/app/home/world/outside/land.js').href), raw = zlib.gunzipSync(fs.readFileSync('../rimland.bin')), land = L.parseLand(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length));
const d = 20, n = 7640 * 2 / d + 1, u = new Uint16Array(n * n); for (let b = 0; b < n; b++) for (let a = 0; a < n; a++) u[b * n + a] = Math.max(0, Math.round((land.at(-7640 + a * d, -7640 + b * d) + 60) * 80));
const c = JSON.parse(fs.readFileSync('../his_climbs.json')), xz = (q) => [q[0] ?? q.x, q[1] ?? q.z];
// places on top beside the roads from which the outside is seen best: high ground with the longest open sight outward
const spots = {}; for (const [k, sx] of [['west', 1], ['east', -1]]) { let best = [-1]; for (const q of c[k]) { const [x, z] = xz(q); for (let a = -260; a <= 260; a += 40) for (let b = -260; b <= 260; b += 40) { const X = x + a, Z = z + b, y = land.at(X, Z); if (y < 230) continue;
  let open = 0; for (let w = -6; w <= 6; w++) { const t = (sx > 0 ? 0 : Math.PI) + w * 0.12, cx = Math.cos(t), cz = Math.sin(t); let lo = -9; for (let r = 30; r < 1500; r += 30) lo = Math.max(lo, (land.at(X + cx * r, Z + cz * r) - y - 1.6) / r); if (lo < -0.05) open += 1 + Math.min(1, -lo); }
  const s = open + y / 400; if (s > best[0]) best = [s, X, y, Z]; } } spots[k] = best.slice(1).map((v) => +v.toFixed(1)); console.log(k, best.map((v) => v.toFixed(1)).join(' ')); }
fs.writeFileSync('data.json', JSON.stringify({ G: { x0: -7640, z0: -7640, d, w: n, h: n, b: Buffer.from(u.buffer).toString('base64') }, spots }));
