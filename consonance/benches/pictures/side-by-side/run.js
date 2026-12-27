'use strict';
/* side-by-side: pictures from disk in one sheet, rows below one another, words under each picture. Windows' own drawing does it (draw.ps1), so no browser
 * and no heavy-run slot is needed. The pictures it reads are only read. */
const fs = require('fs'), path = require('path');
const { spawnSync } = require('child_process');
const { refuse } = require('../../lib/tree.js');

/** "a.jpg=words|b.jpg;c.jpg" -> [[{ file, words }, ...], ...] */
function rowsOf(s) {
  const rows = String(s).split(';').map((r) => r.trim()).filter(Boolean).map((r) => r.split('|').map((p) => { const i = p.indexOf('='); return { file: (i < 0 ? p : p.slice(0, i)).trim(), words: i < 0 ? '' : p.slice(i + 1).trim() }; }));
  if (!rows.length || rows.some((r) => r.some((p) => !p.file))) throw refuse('rows: <file>=<words>|<file>=<words>, with ; between the rows');
  return rows;
}
/** "x,y,w,h" in shares of a picture's size -> [x, y, w, h], all of it when nothing is given */
function cropOf(s) {
  if (s === undefined || s === '') return [0, 0, 1, 1];
  const c = String(s).split(',').map(Number); if (c.length !== 4 || !c.every(Number.isFinite) || c[0] < 0 || c[1] < 0 || !(c[2] > 0) || !(c[3] > 0) || c[0] + c[2] > 1 + 1e-9 || c[1] + c[3] > 1 + 1e-9) throw refuse('crop: x,y,w,h in shares from 0 to 1, inside the picture');
  return c;
}
/** "16:9" -> 1.777..., nothing -> 0: every picture keeps its own */
function shapeOf(s) {
  if (s === undefined || s === '') return 0;
  const m = /^(\d+(?:\.\d+)?):(\d+(?:\.\d+)?)$/.exec(String(s).trim()), k = m ? m[1] / m[2] : 0; if (!(k >= 0.1 && k <= 10)) throw refuse('shape: wide:high, as 16:9'); return k;
}
async function run({ inputs, station, out, log }) {
  const rows = rowsOf(inputs.rows).map((r) => r.map((p) => ({ ...p, file: path.resolve(p.file) }))), crop = cropOf(inputs.crop), width = Number(inputs.width), shape = shapeOf(inputs.shape);
  if (!Number.isInteger(width) || width < 50 || width > 8000) throw refuse('width: 50 to 8000 dots');
  for (const p of rows.flat()) if (!fs.existsSync(p.file)) throw refuse('no such picture: ' + p.file);
  const name = path.basename(String(inputs.name)), to = path.join(out, name), ask = path.join(out, name + '.ask.json');
  fs.mkdirSync(out, { recursive: true }); fs.writeFileSync(ask, JSON.stringify({ rows, crop, shape, width, to }));
  try { const r = spawnSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', path.join(__dirname, 'draw.ps1'), ask], { encoding: 'utf8', windowsHide: true, timeout: 60000 });
    if (r.error) throw r.error; if (r.status !== 0) { log('not drawn: ' + (r.stderr || r.stdout).trim().slice(0, 600)); return 1; }
    log(`${to}: ${r.stdout.trim()} dots, ${rows.length} row${rows.length > 1 ? 's' : ''}, ${rows.flat().length} pictures`); return 0; } finally { fs.rmSync(ask, { force: true }); }
}
module.exports = { run, rowsOf, cropOf, shapeOf, leftIn: () => [] };
