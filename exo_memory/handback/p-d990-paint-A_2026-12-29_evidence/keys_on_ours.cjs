'use strict';
// node keys_on_ours.cjs <a map laid with --way script> : every key the settings (and the files of the track they take in) put on a paint that carried pieces wear, and which paints
const fs = require('node:fs'), path = require('node:path'), dir = process.argv[2], worn = new Set();
for (const f of fs.readdirSync(dir).filter((n) => n.endsWith('.kn5'))) { const fd = fs.openSync(path.join(dir, f), 'r'), size = fs.fstatSync(fd).size; let o = 6;
  const take = (n) => { const b = Buffer.alloc(n); let g = 0; while (g < n) { const r = fs.readSync(fd, b, g, n - g, o + g); if (!r) throw new Error(f); g += r; } o += n; return b; }, i32 = () => take(4).readInt32LE(0), str = () => take(i32()).toString('utf8');
  if (i32() > 5) i32(); for (let k = i32(); k > 0; k--) { i32(); str(); const n = i32(); o += n; } const mats = []; for (let k = i32(); k > 0; k--) { mats.push(str()); str(); o += 6; for (let p = i32(); p > 0; p--) { str(); o += 40; } for (let s = i32(); s > 0; s--) { str(); i32(); str(); } }
  const rest = take(size - o); fs.closeSync(fd); for (let at = 0; (at = rest.indexOf('CARRIES_', at, 'latin1')) >= 0;) { const n = rest.readInt32LE(at - 4); worn.add(mats[rest.readInt32LE(at + n + 154)]); at += n; } }
const by = new Map(), ext = path.join(dir, 'extension');
for (const f of fs.readdirSync(ext).filter((n) => n.endsWith('.ini'))) for (const s of fs.readFileSync(path.join(ext, f), 'latin1').split(/^(?=\s*\[)/m)) { const head = /^\s*\[(.+?)\]/.exec(s), m = /^\s*(materials|meshes)\s*=\s*([^;\r\n]+)/im.exec(s); if (!head || !m) continue;
  const rules = m[2].split(',').map((x) => new RegExp('^' + x.trim().replace(/[.*+^${}()|[\]\\]/g, '\\$&').replace(/\?/g, '.*') + '$', 'i')), hit = [...worn].filter((w) => rules.some((r) => r.test(w))); if (!hit.length) continue;
  for (const l of s.split(/\r?\n/)) { const k = /^\s*([A-Za-z_][\w.]*)\s*=\s*([^;]*)/.exec(l); if (!k || /^(materials|meshes)$/i.test(k[1])) continue; const key = `${head[1]} | ${k[1]}${/^(PROP|RESOURCE|VALUE)/.test(k[1]) ? '' : ' = ' + k[2].trim()}`; if (!by.has(key)) by.set(key, new Set()); hit.forEach((h) => by.get(key).add(`${h} (${f})`)); } }
console.log(`${worn.size} names of paints on carried pieces`); for (const [k, v] of by) console.log(`${k}: ${v.size} paints, ${[...v].slice(0, 3).join(', ')}`);
