'use strict';
/* run.js: pictures of a kn5 from any camera, worked out here by the sums of the game's plain shaders (draw.js). What it leaves out: shadows, haze, mirrors, the Shaders Patch and all its settings but these: how a picture runs, light that is added, what glows and what is dimmed by night, and that water has the sky in it.
 * So it says whether the file is right, not how the game will look. */
const fs = require('fs'), path = require('path'), { refuse } = require('../../lib/tree.js'), { openKn5, draw, toldBy } = require('./draw.js');
const three = (t, what) => { const v = String(t).split(',').map(Number); if (v.length !== 3 || !v.every(Number.isFinite)) throw refuse(what + ' is x,y,z, got ' + JSON.stringify(t)); return v; };
function eyesOf({ stops, eye, only }) {
  if (!stops === !eye) throw refuse('say where from: stops, or eye');
  if (eye) return eye.split(';').filter((s) => s.trim()).map((s, i) => { const m = /^\s*(?:([\w-]+)\s*:)?\s*(\S+)\s+to\s+(\S+)\s*$/.exec(s); if (!m) throw refuse('eye is x,y,z to x,y,z, got ' + JSON.stringify(s)); return { name: m[1] || 'eye' + (i + 1), eye: three(m[2], 'eye'), look: three(m[3], 'what it looks at') }; });
  const want = only && only.split(','), list = JSON.parse(fs.readFileSync(stops, 'utf8')).filter((s) => s.eye && s.look && (!want || want.includes(s.name))); if (!list.length) throw refuse('no camera with an eye and a look in ' + stops); return list;
}
/** the noon the hub's desert hands to the game, for its two factors as src/export/look/rules.js has them (ambient 0.5, diffuse 0.35) */
function noonAir() { const sun = [3.4, 3.06, 2.652], S = [0.42, 0.48, 0.58], F = [0.45, 0.25, 0.145].map((g, i) => g * (sun[i] * 0.3675 * 0.26 + S[i])), lit = (k) => (k * 40 / 9) ** 2.2, A = S.map((v, i) => Math.min(v, (v + F[i]) * 2 / 3)); return { sun: sun.map((v) => v / lit(0.35)), round: A.map((v) => v / lit(0.5)), over: S.map((v, i) => (v - A[i]) / lit(0.5)), glow: 0.13, hor: [0.55, 0.65, 0.8], zen: [0.13, 0.27, 0.62] }; }
/** the files of a track folder, or the one; and the soft dark that belongs to them */
function filesOf(kn5, dark) {
  const whole = fs.statSync(kn5).isDirectory(), dir = whole ? kn5 : path.dirname(kn5), files = whole ? [...fs.readFileSync(path.join(kn5, 'models.ini'), 'utf8').matchAll(/^FILE=(.+?)\s*$/gm)].map((m) => path.join(kn5, m[1])) : [kn5]; if (!files.length) throw refuse(kn5 + ' names no model');
  if (dark === 'no') return { files, patch: null }; if (dark !== 'yes') { if (!fs.existsSync(path.join(dir, dark))) throw refuse('no ' + dark + ' in ' + dir); return { files, patch: path.join(dir, dark) }; }
  const patch = ['models.vao-patch', path.basename(files[0]).replace(/\.kn5$/i, '') + '.vao-patch'].map((f) => path.join(dir, f)).find((f) => fs.existsSync(f)); return { files, patch: patch || null };
}
/** a settings file with the files of its own folder that it takes in ([INCLUDE: name.ini]); what lies in the game's own folders is not read */
function withIncludes(file, seen = new Set()) { if (seen.has(file)) return ''; seen.add(file); return fs.readFileSync(file, 'utf8').replace(/^\[INCLUDE:\s*([^\]/\\]+\.ini)\s*\]/gm, (l, n) => { const f = path.join(path.dirname(file), n); return fs.existsSync(f) ? withIncludes(f, seen) : l; }); }
/** a picture in BC7 blocks, which the checkout's plain reader does not know: its first copy no wider than most, or its smallest */
function packedDds(bytes, most, readScan, fine) { const b = Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength), wide = Math.max(b.readUInt32LE(12), b.readUInt32LE(16)), n = Math.max(1, b.readUInt32LE(28)); let k = 0; while (k < n - 1 && wide >> k > most) k++; if (!fine || b.toString('latin1', 84, 88) !== 'DX10' || b.readUInt32LE(128) !== 98) return readScan(b, k);
  let o = 148, w = b.readUInt32LE(16), h = b.readUInt32LE(12); for (let i = 0; i < k; i++) { o += 16 * Math.ceil(w / 4) * Math.ceil(h / 4); w = Math.max(1, w >> 1); h = Math.max(1, h >> 1); } const rgba = new Uint8Array(4 * w * h), T = new Uint8Array(64);
  for (let y = 0; y < h; y += 4) for (let x = 0; x < w; x += 4, o += 16) { fine.unpack(b, o, T); for (let j = 0; j < 4 && y + j < h; j++) for (let i = 0; i < 4 && x + i < w; i++) rgba.set(T.subarray(4 * (4 * j + i), 4 * (4 * j + i) + 4), 4 * ((y + j) * w + x + i)); } return { width: w, height: h, rgba }; }
/** as the game finds it: a picture of that name in the mesh's own file, else the one another file of the folder brings, the first in models.ini's order */
const pictureOf = (all, k, name) => { const own = k.levels(name); if (own) return own; for (const q of all) { const l = q !== k && q.levels(name); if (l) return l; } return null; };
async function run({ inputs, out, log }) {
  const from = (f) => require(path.join(path.resolve(inputs.checkout), f)), blocks = fs.existsSync(path.join(path.resolve(inputs.checkout), 'src/export/bc7.js')) ? from('src/export/bc7.js') : null, { decodeDds: plain } = from('src/lookmatch/dds.js'), decodeDds = (bytes, most) => plain(bytes, most) || packedDds(bytes, most, from('src/export/worldskin.js').readScan, blocks), { encodePng } = from('src/export/trackfiles.js'), eyes = eyesOf(inputs), { files, patch } = filesOf(path.resolve(inputs.kn5), inputs.dark || 'yes'), size = /^(\d+)x(\d+)$/.exec(inputs.size || '960x540'); if (!size) throw refuse('size is like 960x540');
  let noise = null; if (inputs.shifts) { noise = decodeDds(fs.readFileSync(inputs.shifts), 4096); if (!noise) throw refuse(inputs.shifts + ' is no picture this reader knows'); }
  const W = +size[1], H = +size[2], sun = three(inputs.sun || '0,0.37,-0.93', 'sun'), part = inputs.part && new RegExp('^' + inputs.part.split('*').map((s) => s.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('.*') + '$');
  const all = files.map((f) => openKn5(f, decodeDds)), S = { meshes: [], materials: [], levels: null }, homes = []; for (const k of all) { const n = S.materials.length; for (const m of k.materials) { homes.push(k); S.materials.push({ ...m, maps: Object.fromEntries(Object.entries(m.maps).map(([a, b]) => [a, { k, b }])) }); } for (const m of k.meshes) S.meshes.push({ ...m, material: m.material + n }); } S.levels = ({ k, b }) => pictureOf(all, k, b);
  if (part && !S.meshes.some((m) => part.test(m.name))) throw refuse('no mesh is called ' + inputs.part);
  let open = null; if (patch) { const { readVao } = from('src/export/look/vao.js'); open = new Map(readVao(fs.readFileSync(patch)).map((e) => [e.name, e.bytes])); }
  const home = fs.statSync(path.resolve(inputs.kn5)).isDirectory() ? path.resolve(inputs.kn5) : path.dirname(path.resolve(inputs.kn5)), settings = path.join(home, 'extension', 'ext_config.ini'), told = fs.existsSync(settings) ? toldBy(withIncludes(settings)) : new Map(), time = Number(inputs.time || 0), night = inputs.night === 'yes'; if (!Number.isFinite(time)) throw refuse('time is seconds, got ' + inputs.time);
  fs.mkdirSync(out, { recursive: true }); const lines = [files.map((f) => path.basename(f)).join(', ') + (patch ? '; soft dark from ' + path.basename(patch) : '; no soft dark')];
  for (const e of eyes) { const r = draw(S, { eye: e.eye, look: e.look, fov: e.fov || 56, width: W, height: H, sun, open, only: part || null, time, night, told, air: inputs.air === 'yes' ? noonAir() : inputs.air && inputs.air !== 'no' ? inputs.air : null, noise }), rgba = Buffer.alloc(W * H * 4, 255); for (let i = 0; i < W * H; i++) for (let c = 0; c < 3; c++) rgba[4 * i + c] = r.rgb[3 * i + c]; fs.writeFileSync(path.join(out, e.name + '.png'), encodePng(W, H, rgba));
    lines.push(e.name + ': ' + ([...r.seen].sort((a, b) => b[1] - a[1]).map(([k, n]) => k + ' ' + (100 * n / W / H).toFixed(1) + '%').join(', ') || 'NOTHING OF IT IN VIEW')); }
  log(lines.join('\n')); fs.writeFileSync(path.join(out, 'picture.txt'), lines.join('\n') + '\n'); return 0;
}
module.exports = { withIncludes, run, eyesOf, filesOf, leftIn: () => [] };
