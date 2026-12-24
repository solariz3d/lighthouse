// node map.mjs <a T-180 checkout> <out.png> <half metres> <px> [cx cz] [bare|faint] : the land from above, shaded, with every road on it. Run it in this folder: its lines lie beside it, the land and the built roads
// come from the checkout. bare: no drift course; faint: the drift course thin, a sheet for him to draw on. The bowl: node map.mjs <checkout> bowl.png 500 1500 -3900 1850 faint. All roads: node map.mjs <checkout> whole.png 6350 1700 0 -750
import fs from 'node:fs'; import zlib from 'node:zlib'; import { pathToFileURL } from 'node:url';
const [repo, out, half, px, cx = 0, cz = 0] = process.argv.slice(2, 8).map((v, i) => (i < 2 ? v : Number(v))), how = process.argv[8];
const at = (p) => import(pathToFileURL(repo + '/app/home/world/' + p).href);
const L = await at('outside/land.js'), NET = await at('outside/network.js'), P = await at('areas/plan.js');
const raw = zlib.gunzipSync(Buffer.concat((fs.existsSync(repo + "/app/home/world/outside/land.bin") ? ["land"] : ["land_1", "land_2"]).map((n) => fs.readFileSync(repo + "/app/home/world/outside/" + n + ".bin")))), land = L.parseLand(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length));
const m = 2 * half / px, img = new Uint8Array(px * px * 3), Hh = new Float32Array(px * px);
// north (+z) up, west (+x) left
const X = (i) => cx + half - (i + 0.5) * m, Z = (j) => cz + half - (j + 0.5) * m;
for (let j = 0; j < px; j++) for (let i = 0; i < px; i++) { const tri = (d) => { const q = d % 700; return q < 350 ? q : 700 - q; }, f = (v) => (v > 7670 ? 7670 - tri(v - 7670) : v < -7670 ? -7670 + tri(-7670 - v) : v); Hh[j * px + i] = land.at(f(X(i)), f(Z(j))); }
const J = JSON.parse(fs.readFileSync('his_lines.json'));
for (let j = 0; j < px; j++) for (let i = 0; i < px; i++) { const k = j * px + i, h = Hh[k], gx = (Hh[j * px + Math.max(0, i - 1)] - Hh[j * px + Math.min(px - 1, i + 1)]) / (2 * m), gz = (Hh[Math.max(0, j - 1) * px + i] - Hh[Math.min(px - 1, j + 1) * px + i]) / (2 * m);
  const l = Math.hypot(gx, 1, gz), s = Math.max(0, (0.5 * -gx * -1 + 0.62 + 0.5 * -gz) / l) , t = Math.min(1, Math.max(0, h / 330)), c = [mix(196, 226, t), mix(150, 196, t), mix(112, 168, t)]; const sh = 0.35 + 0.95 * s; for (let a = 0; a < 3; a++) img[3 * k + a] = Math.min(255, c[a] * sh);
  const e = Math.floor(h / 10), e2 = Math.floor(Hh[j * px + Math.min(px - 1, i + 1)] / 10), e3 = Math.floor(Hh[Math.min(px - 1, j + 1) * px + i] / 10); if (h < 60 && (e !== e2 || e !== e3)) for (let a = 0; a < 3; a++) img[3 * k + a] *= 0.82; }
function mix(a, b, t) { return a + (b - a) * t; }
const dot = (x, z, r, c) => { const i0 = (cx + half - x) / m - 0.5, j0 = (cz + half - z) / m - 0.5; for (let j = Math.ceil(j0 - r); j <= j0 + r; j++) for (let i = Math.ceil(i0 - r); i <= i0 + r; i++) if (i >= 0 && j >= 0 && i < px && j < px && Math.hypot(i - i0, j - j0) <= r) img.set(c, 3 * (j * px + i)); };
const line = (p, r, c) => { for (let k = 1; k < p.length; k++) { const a = p[k - 1], b = p[k], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / m)); for (let q = 0; q <= n; q++) dot(mix(a[0], b[0], q / n), mix(a[1], b[1], q / n), r, c); } };

const W = JSON.parse(fs.readFileSync("new.json")), Q = JSON.parse(fs.readFileSync("full_lines.json")); { const R = NET.RIVER.p.map((q) => [q[0], q[2]]), ix = (p) => R.reduce((b, q, i) => (Math.hypot(q[0] - p[0], q[1] - p[1]) < Math.hypot(R[b][0] - p[0], R[b][1] - p[1]) ? i : b), 0), a = ix(Q.river[0]), b = ix(Q.river.at(-1)); line(NET.curve([...R.slice(0, a).filter((_, i) => i % 6 === 0), ...Q.river, ...R.slice(b + 3).filter((_, i) => i % 6 === 0)], 12), 3, [40, 130, 200]); }
const sm = (r) => (r.c ? NET.even(NET.curve(r.p, 8), 8, 3) : r.p), tot = {}; for (const r of J.roads) { const p = sm(r), q = NET.runs(p); tot[r.k] = (tot[r.k] || 0) + q[q.length - 1]; line(p, Math.max(r.k === 'main' ? 2.3 : 1.05, (r.k === 'main' ? 6.5 : 3.6) / m), [205, 25, 30]); } console.log('new', JSON.stringify(tot));
for (const R of NET.ROADS) if (R.name !== 'rim road' && !/mountain|touge|canyon road/i.test(R.name)) line(R.p, Math.max(R.kind === 'dirt' ? 1.1 : 2, R.w / 2 / m), R.kind === 'dirt' ? [120, 60, 20] : [25, 25, 30]); const COL = { ring: [205, 25, 30], west: [250, 130, 0], east: [250, 130, 0], big: [120, 30, 190] }; W.big = NET.curve(Q.loop, 10); for (const [n, p] of Object.entries(W)) line(p, Math.max(3, 7 / m), COL[n]);
line(NET.curve(Q.wall, 10), 4, [255, 160, 0]); { const M = JSON.parse(fs.readFileSync("mountain_line.json")); for (const k of ["main", "on"]) line(M[k], k === "main" ? 2.6 : 4.6, [235, 20, 25]); } { const E = JSON.parse(fs.readFileSync("east_built.json")), e = NET.curve(Q.east, 8); line([E.p.at(-1), ...e.slice(E.cut)], 3.6, [225, 20, 25]); line(E.p, 2.3, [235, 20, 25]); } for (const p of [Q.west, Q.airfield, Q.fork, Q.spur]) line(NET.curve(p, 8), 3.6, [225, 20, 25]); for (const p of Q.joins) line(p, 3.6, [225, 20, 25]); for (const p of Q.small) line(p, 1.6, [205, 25, 30]); line(Q.circuit, 3.2, [20, 20, 24]);



{ const N = JSON.parse(fs.readFileSync("his58_lines.json")); for (const p of Object.values(N)) line(NET.curve(p, 8), Math.max(3.4, 9 / m), [240, 20, 25]); }
{ const D = JSON.parse(fs.readFileSync("drift_lines2.json")); const C = D.course, c = { inner: [150, 70, 200], school: [0, 150, 160], short: [240, 170, 0], wall: [30, 90, 230], main: [22, 22, 26] }; const big = m < 1.5, faint = how === "faint"; if (how === "bare") for (const n of Object.keys(C)) C[n] = []; if (faint) for (const n of Object.keys(C)) line(C[n], 1.2, [120, 84, 58]); else { if (big) for (const n of ["inner", "school", "short", "wall", "main"]) line(C[n], 9.5 / m, [245, 240, 230]); for (const n of ["inner", "school", "short", "wall", "main"]) line(C[n], big ? 7.5 / m : 2.6, big ? c[n] : [20, 20, 24]); } for (const p of Object.values(D.roads)) line(p, Math.max(3.4, 5 / m), [240, 20, 25]); }
// grid every 1000 m

const rows = Buffer.alloc(px * (px * 3 + 1)); for (let j = 0; j < px; j++) Buffer.from(img.buffer, j * px * 3, px * 3).copy(rows, j * (px * 3 + 1) + 1);
const T = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; }), crc = (b) => { let c = ~0; for (const v of b) c = T[(c ^ v) & 255] ^ (c >>> 8); return ~c >>> 0; };
const chunk = (t, d) => { const b = Buffer.alloc(12 + d.length); b.writeUInt32BE(d.length); b.write(t, 4, 'latin1'); d.copy(b, 8); b.writeUInt32BE(crc(b.subarray(4, 8 + d.length)), 8 + d.length); return b; };
const hd = Buffer.alloc(13); hd.writeUInt32BE(px, 0); hd.writeUInt32BE(px, 4); hd[8] = 8; hd[9] = 2;
fs.writeFileSync(out, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', hd), chunk('IDAT', zlib.deflateSync(rows, { level: 6 })), chunk('IEND', Buffer.alloc(0))]));
