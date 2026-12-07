'use strict';
// split18.js (pane B, D706): cut a car's data/script_opponent.lua into airtest's parts, at build_script.js's seams:
//   header + the original's lines 1-316 + driver + update (40_update.lua.diff over the original's 317-349) + the original's 350-354.
// Writes 00_header.lua and 20_driver.lua, copies t180_profile.lua, t180_airpitch.lua and t180_leastline.lua, and refuses unless the parts reassemble
// byte-equal to the input. L's split_parts.js is not on D; this is written from build_script.js's assembly, not copied.
//   node split18.js <car data dir> <original script_opponent.lua> <40_update.lua.diff> <out parts dir>
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const [dataDir, origPath, diffPath, outDir] = process.argv.slice(2);
if (!dataDir || !origPath || !diffPath || !outDir) { console.error('usage: node split18.js <car data dir> <original> <update diff> <out dir>'); process.exit(2); }
if (fs.existsSync(outDir)) { console.error('REFUSED: out dir exists: ' + outDir); process.exit(1); }
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
const crlf = (s) => s.replace(/\r\n/g, '\n').replace(/\n/g, '\r\n');
const srcBuf = fs.readFileSync(path.join(dataDir, 'script_opponent.lua'));
const src = srcBuf.toString('utf8');
if (crlf(src) !== src) { console.error('REFUSED: the car script is not all CRLF'); process.exit(1); }
const orig = crlf(fs.readFileSync(origPath, 'utf8')).split('\r\n');
if (orig.length !== 355 || orig[354] !== '') { console.error('REFUSED: the original is not 354 CRLF lines'); process.exit(1); }
function applyUnified(base, diffText) {
  const out = []; let at = 0; const d = diffText.replace(/\r\n/g, '\n').split('\n');
  let k = 0; while (k < d.length && !d[k].startsWith('@@')) k++;
  while (k < d.length && d[k].startsWith('@@')) {
    const m = /^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/.exec(d[k]); if (!m) throw new Error('bad hunk header: ' + d[k]);
    const start = +m[1] - (m[2] === '0' ? 0 : 1);
    while (at < start) out.push(base[at++]);
    for (k++; k < d.length && !d[k].startsWith('@@'); k++) {
      const l = d[k], op = l[0], t = l.slice(1);
      if (l === '' && k === d.length - 1) break;
      if (l.startsWith('\\')) continue;
      if (op === ' ' || op === '-') { if (base[at] !== t) throw new Error(`the update diff does not match the original at its line ${at + 1}`); at++; if (op === ' ') out.push(t); }
      else if (op === '+') out.push(t);
      else throw new Error('bad diff line: ' + l);
    }
  }
  while (at < base.length) out.push(base[at++]);
  return out;
}
const upd = applyUnified(orig.slice(316, 349), fs.readFileSync(diffPath, 'utf8'));
const L = src.split('\r\n');   // the last element is '' (the file ends with CRLF)
if (L[L.length - 1] !== '') { console.error('REFUSED: the car script does not end with CRLF'); process.exit(1); }
// the header ends where the original's lines 1-316 begin, once
const first = orig.slice(0, 316), starts = [];
for (let h = 0; h + 316 <= L.length; h++) if (L[h] === first[0] && first.every((x, j) => L[h + j] === x)) starts.push(h);
if (starts.length !== 1) { console.error(`REFUSED: the original's lines 1-316 found ${starts.length} times`); process.exit(1); }
const h = starts[0], tail = orig.slice(349, 354), n = L.length - 1;   // n lines
if (!tail.every((x, j) => L[n - 5 + j] === x)) { console.error("REFUSED: the script does not end with the original's 350-354"); process.exit(1); }
const u0 = n - 5 - upd.length;
if (!upd.every((x, j) => L[u0 + j] === x)) { console.error('REFUSED: the update part is not where the assembly puts it'); process.exit(1); }
const header = L.slice(0, h).join('\r\n') + (h ? '\r\n' : ''), driver = L.slice(h + 316, u0).join('\r\n') + '\r\n';
const again = header + first.join('\r\n') + '\r\n' + driver + upd.join('\r\n') + '\r\n' + tail.join('\r\n') + '\r\n';
if (sha(Buffer.from(again, 'utf8')) !== sha(srcBuf)) { console.error('REFUSED: the parts do not reassemble to the input'); process.exit(1); }
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, '00_header.lua'), header);
fs.writeFileSync(path.join(outDir, '20_driver.lua'), driver);
for (const f of ['t180_profile.lua', 't180_airpitch.lua', 't180_leastline.lua']) if (fs.existsSync(path.join(dataDir, f))) fs.copyFileSync(path.join(dataDir, f), path.join(outDir, f));
console.log(`parts of ${sha(srcBuf).slice(0, 16)}: header ${h} lines, driver ${u0 - h - 316} lines, update ${upd.length}; reassembles byte-equal; written to ${outDir}`);
