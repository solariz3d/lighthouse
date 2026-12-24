// node top.mjs <repo> <out.png> <half metres> <px> [cx cz] : the land from above, shaded, with the roads on it
// From the librarian's map tools of 2026-12-24 (rough, made for one world). It reads only: nothing in the builder is changed; it writes only the output file named on its command line.
import fs from 'node:fs'; import zlib from 'node:zlib'; import { pathToFileURL } from 'node:url';
const ROOT = process.env.T180_BUILDER; if (!ROOT || process.argv.length < 8) { console.error("usage: T180_BUILDER=<builder> [LANDBIN=<land.bin>] node full.mjs <out.png> <half metres> <px> <his_lines.json> <draft.json> <full_lines.json> [cx cz]"); process.exit(1); }
const repo = ROOT, [out, half, px, hisF, draftF, linesF] = process.argv.slice(2).map((v, i) => (i === 1 || i === 2 ? Number(v) : v)), [cx = 0, cz = 0] = process.argv.slice(8).map(Number);
const at = (p) => import(pathToFileURL(repo + '/app/home/world/' + p).href);
const L = await at('outside/land.js'), NET = await at('outside/network.js'), P = await at('areas/plan.js');
const raw = zlib.gunzipSync(fs.readFileSync(process.env.LANDBIN || repo + '/app/home/world/outside/land.bin')), land = L.parseLand(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length));
const m = 2 * half / px, img = new Uint8Array(px * px * 3), Hh = new Float32Array(px * px);
// north (+z) up, west (+x) left
const X = (i) => cx + half - (i + 0.5) * m, Z = (j) => cz + half - (j + 0.5) * m;
for (let j = 0; j < px; j++) for (let i = 0; i < px; i++) { const tri = (d) => { const q = d % 700; return q < 350 ? q : 700 - q; }, f = (v) => (v > 7670 ? 7670 - tri(v - 7670) : v < -7670 ? -7670 + tri(-7670 - v) : v); Hh[j * px + i] = land.at(f(X(i)), f(Z(j))); }
const J = JSON.parse(fs.readFileSync(hisF));
for (let j = 0; j < px; j++) for (let i = 0; i < px; i++) { const k = j * px + i, h = Hh[k], gx = (Hh[j * px + Math.max(0, i - 1)] - Hh[j * px + Math.min(px - 1, i + 1)]) / (2 * m), gz = (Hh[Math.max(0, j - 1) * px + i] - Hh[Math.min(px - 1, j + 1) * px + i]) / (2 * m);
  const l = Math.hypot(gx, 1, gz), s = Math.max(0, (0.5 * -gx * -1 + 0.62 + 0.5 * -gz) / l) , t = Math.min(1, Math.max(0, h / 330)), c = [mix(196, 226, t), mix(150, 196, t), mix(112, 168, t)]; const sh = 0.35 + 0.95 * s; for (let a = 0; a < 3; a++) img[3 * k + a] = Math.min(255, c[a] * sh);
  const e = Math.floor(h / 10), e2 = Math.floor(Hh[j * px + Math.min(px - 1, i + 1)] / 10), e3 = Math.floor(Hh[Math.min(px - 1, j + 1) * px + i] / 10); if (h < 60 && (e !== e2 || e !== e3)) for (let a = 0; a < 3; a++) img[3 * k + a] *= 0.82; }
function mix(a, b, t) { return a + (b - a) * t; }
const dot = (x, z, r, c) => { const i0 = (cx + half - x) / m - 0.5, j0 = (cz + half - z) / m - 0.5; for (let j = Math.ceil(j0 - r); j <= j0 + r; j++) for (let i = Math.ceil(i0 - r); i <= i0 + r; i++) if (i >= 0 && j >= 0 && i < px && j < px && Math.hypot(i - i0, j - j0) <= r) img.set(c, 3 * (j * px + i)); };
const line = (p, r, c) => { for (let k = 1; k < p.length; k++) { const a = p[k - 1], b = p[k], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / m)); for (let q = 0; q <= n; q++) dot(mix(a[0], b[0], q / n), mix(a[1], b[1], q / n), r, c); } };

const W = JSON.parse(fs.readFileSync(draftF)), Q = JSON.parse(fs.readFileSync(linesF)); { const R = NET.RIVER.p.map((q) => [q[0], q[2]]), ix = (p) => R.reduce((b, q, i) => (Math.hypot(q[0] - p[0], q[1] - p[1]) < Math.hypot(R[b][0] - p[0], R[b][1] - p[1]) ? i : b), 0), a = ix(Q.river[0]), b = ix(Q.river.at(-1)); line(NET.curve([...R.slice(0, a).filter((_, i) => i % 6 === 0), ...Q.river, ...R.slice(b + 3).filter((_, i) => i % 6 === 0)], 12), 3, [40, 130, 200]); }
const sm = (r) => (r.c ? NET.even(NET.curve(r.p, 8), 8, 3) : r.p), tot = {}; for (const r of J.roads) { const p = sm(r), q = NET.runs(p); tot[r.k] = (tot[r.k] || 0) + q[q.length - 1]; line(p, Math.max(r.k === 'main' ? 2.3 : 1.05, (r.k === 'main' ? 6.5 : 3.6) / m), [205, 25, 30]); } console.log('new', JSON.stringify(tot));
for (const R of NET.ROADS) if (R.name !== 'rim road') line(R.p, Math.max(R.kind === 'dirt' ? 1.1 : 2, R.w / 2 / m), R.kind === 'dirt' ? [120, 60, 20] : [25, 25, 30]); const COL = { ring: [205, 25, 30], west: [250, 130, 0], east: [250, 130, 0], big: [120, 30, 190] }; W.big = NET.curve(Q.loop, 10); for (const [n, p] of Object.entries(W)) line(p, Math.max(3, 7 / m), COL[n]);
line(NET.curve(Q.wall, 10), 4, [255, 160, 0]); for (const p of [Q.east, Q.west, Q.airfield, Q.fork, Q.spur]) line(NET.curve(p, 8), 3.6, [225, 20, 25]); for (const p of Q.joins) line(p, 3.6, [225, 20, 25]); for (const p of Q.small) line(p, 1.6, [205, 25, 30]); line(Q.circuit, 3.2, [20, 20, 24]);



// grid every 1000 m

const rows = Buffer.alloc(px * (px * 3 + 1)); for (let j = 0; j < px; j++) Buffer.from(img.buffer, j * px * 3, px * 3).copy(rows, j * (px * 3 + 1) + 1);
const T = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; }), crc = (b) => { let c = ~0; for (const v of b) c = T[(c ^ v) & 255] ^ (c >>> 8); return ~c >>> 0; };
const chunk = (t, d) => { const b = Buffer.alloc(12 + d.length); b.writeUInt32BE(d.length); b.write(t, 4, 'latin1'); d.copy(b, 8); b.writeUInt32BE(crc(b.subarray(4, 8 + d.length)), 8 + d.length); return b; };
const hd = Buffer.alloc(13); hd.writeUInt32BE(px, 0); hd.writeUInt32BE(px, 4); hd[8] = 8; hd[9] = 2;
fs.writeFileSync(out, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', hd), chunk('IDAT', zlib.deflateSync(rows, { level: 6 })), chunk('IEND', Buffer.alloc(0))]));
