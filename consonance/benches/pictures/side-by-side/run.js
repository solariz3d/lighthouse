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
/** differ: after the first two pictures of every row comes one of where they differ, with its figures under it. -> the files made, to be taken away */
function addDiffer(rows, out, log) {
  if (rows.some((r) => r.length !== 2)) throw refuse('differ: two pictures to a row, before and after');
  const asks = rows.map((r, i) => ({ a: r[0].file, b: r[1].file, to: path.join(out, `differ-${process.pid}-${i}.png`) })), ask = path.join(out, `differ-${process.pid}.ask.json`), script = path.join(out, `differ-${process.pid}.ps1`), made = [ask, script, ...asks.map((q) => q.to)]; fs.writeFileSync(ask, JSON.stringify(asks)); fs.writeFileSync(script, require('./differ.js'));
  const r = spawnSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', script, ask], { encoding: 'utf8', windowsHide: true, timeout: 110000 }); if (r.error || r.status !== 0) { for (const f of made) fs.rmSync(f, { force: true }); throw r.error || refuse((r.stderr || r.stdout).trim().slice(0, 600)); }
  r.stdout.trim().split(/\r?\n/).forEach((t, i) => { log(`${path.basename(rows[i][0].file)} and ${path.basename(rows[i][1].file)}: ${t}`); rows[i].push({ file: asks[i].to, words: `where they differ: ${t}` }); }); return made;
}
async function run({ inputs, station, out, log }) {
  const rows = rowsOf(inputs.rows).map((r) => r.map((p) => ({ ...p, file: path.resolve(p.file) }))), crop = cropOf(inputs.crop), width = Number(inputs.width), shape = shapeOf(inputs.shape), differ = String(inputs.differ || 'no'); if (differ !== 'yes' && differ !== 'no') throw refuse('differ: yes or no');
  if (!Number.isInteger(width) || width < 50 || width > 8000) throw refuse('width: 50 to 8000 dots');
  for (const p of rows.flat()) if (!fs.existsSync(p.file)) throw refuse('no such picture: ' + p.file);
  const name = path.basename(String(inputs.name)), to = path.join(out, name), ask = path.join(out, name + '.ask.json');
  fs.mkdirSync(out, { recursive: true }); const made = differ === 'yes' ? addDiffer(rows, out, log) : []; fs.writeFileSync(ask, JSON.stringify({ rows, crop, shape, width, to }));
  try { const r = spawnSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', path.join(__dirname, 'draw.ps1'), ask], { encoding: 'utf8', windowsHide: true, timeout: 60000 });
    if (r.error) throw r.error; if (r.status !== 0) { log('not drawn: ' + (r.stderr || r.stdout).trim().slice(0, 600)); return 1; }
    log(`${to}: ${r.stdout.trim()} dots, ${rows.length} row${rows.length > 1 ? 's' : ''}, ${rows.flat().length} pictures`); return 0; } finally { for (const f of [ask, ...made]) fs.rmSync(f, { force: true }); }
}
module.exports = { run, rowsOf, cropOf, shapeOf, leftIn: () => [] };
