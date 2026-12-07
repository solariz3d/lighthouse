// thsetup.js (pane C, D706, the chair's 15:11:41Z wing row): which of his TH setups for G#200 was in force on his 4 TH laps, read only.
// Setup files are named only by their index in the sorted list of his TH setups folder (s00..). Never a file name, never a value.
//   node thsetup.js
'use strict';
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const DOC = path.join(require('os').homedir(), 'Documents', 'Assetto Corsa');
const j = require('./whichcar.local.json'), car = path.basename(path.dirname(j.rows['G#200'])), TH = j.th;
const ls = (d) => { try { return fs.readdirSync(d).sort(); } catch { return []; } };
const sdir0 = path.join(DOC, 'setups'), cdir = ls(sdir0).find((n) => n.toLowerCase() === car.toLowerCase());
if (!cdir) throw new Error('no setups folder for G#200');
const tdir = ls(path.join(sdir0, cdir)).find((n) => n.toLowerCase() === TH); if (!tdir) throw new Error('no TH folder');
const TD = path.join(sdir0, cdir, tdir), files = ls(TD);

// the WING_1 VALUE of a setup .ini, or throw (fail loud, never NaN)
const wing = (p) => { const s = fs.readFileSync(p, 'utf8').split(/^\[/m).find((b) => b.startsWith('WING_1]'));
  if (!s) return null; const m = s.match(/^VALUE=([-\d.]+)/m); if (!m) throw new Error('WING_1 without VALUE in a setup');
  const v = Number(m[1]); if (!Number.isFinite(v)) throw new Error('unreadable WING_1'); return v; };
const pinOf = (p) => { const s = fs.readFileSync(p, 'utf8').split(/^\[/m).find((b) => b.startsWith('WING_1]'));
  const g = (k) => { const m = s.match(new RegExp('^' + k + '=([-\\d.]+)', 'm')); if (!m) throw new Error('no ' + k); const v = Number(m[1]); if (!Number.isFinite(v)) throw new Error('bad ' + k); return v; };
  return { min: g('MIN'), max: g('MAX'), step: g('STEP') }; };
const copy = pinOf('C:/consonance-scratch/e-d706/car19f-p70/b_d691_t180_ai/data/setup.ini');
const c11 = pinOf(path.join(__dirname, 'car11x', ls(path.join(__dirname, 'car11x'))[0], 'b_d691_t180_ai', 'data', 'setup.ini'));
const g200 = pinOf(path.join(__dirname, 'g200_data', 'setup.ini'));
if (copy.min !== copy.max || c11.min !== c11.max) throw new Error('a copy is not pinned');

// his lap times from the replay ids (ddmmyy-hhmmss, local)
const LAPS = ['220826-131336', '240826-103654', '240826-104551', '270826-042552'].map((id) =>
  new Date(2000 + +id.slice(4, 6), +id.slice(2, 4) - 1, +id.slice(0, 2), +id.slice(7, 9), +id.slice(9, 11), +id.slice(11, 13)));

console.log('## his TH setups folder for G#200: %d files', files.length);
const rows = files.map((n, i) => { const p = path.join(TD, n), st = fs.statSync(p), ext = path.extname(n).toLowerCase();
  let w = null; if (ext === '.ini') w = wing(p);
  const rel = w === null ? (ext === '.ini' ? 'no WING_1' : '-') : `${(w - copy.min) / g200.step >= 0 ? '+' : ''}${(w - copy.min) / g200.step} clicks from the copy's pin, ${(w - c11.min) / g200.step} from car11's`;
  return { i, n, base: path.basename(n, path.extname(n)), ext, mtime: st.mtime, birth: st.birthtime, w, rel }; });
for (const r of rows) {
  const before = LAPS.filter((t) => +r.mtime <= +t).length;
  console.log(`  s${String(r.i).padStart(2, '0')} ${r.ext.padEnd(5)} modified ${r.mtime.toISOString().slice(0, 16)}Z created ${r.birth.toISOString().slice(0, 16)}Z; modified before ${before} of the 4 laps; WING_1: ${r.rel}`);
}

// where could the setup in force be recorded? search each setup's base name (utf8 and utf16le), case-insensitive
const names = rows.map((r) => r.base.toLowerCase()).filter((b, k, a) => b.length >= 3 && a.indexOf(b) === k);
const find = (buf) => { const a = buf.toString('latin1').toLowerCase(), u = buf.toString('utf16le').toLowerCase();
  return rows.filter((r) => r.base.length >= 3 && (a.includes(r.base.toLowerCase()) || u.includes(r.base.toLowerCase()))).map((r) => 's' + String(r.i).padStart(2, '0')); };
console.log('\n## the 4 TH lap replays: does any name a setup? (also the word "setup" and "WING_1")');
const RD = path.join(DOC, 'replay'), reps = ls(RD);
for (const id of ['220826-131336', '240826-103654', '240826-104551', '270826-042552']) {
  const n = reps.find((x) => x.endsWith('_' + id + '.acreplay')); if (!n) { console.log('  ' + id + ': not found'); continue; }
  const b = fs.readFileSync(path.join(RD, n)), t = b.toString('latin1').toLowerCase();
  console.log(`  ${id}: ${(b.length / 1e6).toFixed(1)} MB; setup names: ${find(b).join(' ') || 'none'}; "setup" x${t.split('setup').length - 1}; "wing_1" x${t.split('wing_1').length - 1}`);
}
const scan = (label, ps) => { let any = 0; for (const p of ps) { let b; try { b = fs.readFileSync(p); } catch { continue; }
  for (const f of [(x) => x, zlib.inflateRawSync, zlib.inflateSync]) { try { const x = f(b); const hit = find(x); if (hit.length) { any++; console.log(`  ${label} file (mtime ${fs.statSync(p).mtime.toISOString().slice(0, 10)}): names ${hit.join(' ')}`); } break; } catch { } } }
  console.log(`  ${label}: ${ps.length} files read, ${any} name a setup`); };
const walk = (d, depth) => ls(d).flatMap((n) => { const p = path.join(d, n); let s; try { s = fs.statSync(p); } catch { return []; }
  return s.isDirectory() ? (depth < 4 ? walk(p, depth + 1) : []) : (s.size < 8e6 ? [p] : []); });
console.log('\n## other places that could record the setup loaded');
scan('Documents/Assetto Corsa/cfg', walk(path.join(DOC, 'cfg'), 0));
scan('Documents/Assetto Corsa/logs', walk(path.join(DOC, 'logs'), 0));
scan('Documents/Assetto Corsa/out', walk(path.join(DOC, 'out'), 0));
const CM = path.join(process.env.LOCALAPPDATA, 'AcTools Content Manager');
scan('Content Manager (Presets, Progress, Values.data)', [...walk(path.join(CM, 'Presets'), 0), ...walk(path.join(CM, 'Progress'), 0), path.join(CM, 'Values.data')]);
console.log('\n## the generic setups folder for G#200:', ls(path.join(sdir0, cdir)).filter((n) => n.toLowerCase() === 'generic').length ? ls(path.join(sdir0, cdir, ls(path.join(sdir0, cdir)).find((n) => n.toLowerCase() === 'generic'))).length + ' files' : 'none');
console.log('## other track folders for G#200:', ls(path.join(sdir0, cdir)).length - 1);
console.log('\n## the pins: the copy and car11 differ by %d clicks; the copy inside G#200 range %s', (c11.min - copy.min) / g200.step, copy.min >= g200.min && copy.max <= g200.max);
