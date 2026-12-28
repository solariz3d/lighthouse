'use strict';
// One short example for each variation the card lists, on small pictures made here: bench.js check runs this file. What is on a sheet is read back by Windows' own drawing.
const { test } = require('node:test'), assert = require('node:assert'), fs = require('fs'), os = require('os'), path = require('path'), zlib = require('zlib'), { spawnSync } = require('child_process');
const { run, rowsOf, cropOf } = require('./run.js'), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'side-by-side-'));
test.after(() => fs.rmSync(dir, { recursive: true, force: true }));
// a picture whose left half is one colour and whose right half another
function png(name, w, h, left, right) {
  const raw = Buffer.alloc(h * (3 * w + 1)); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) raw.set(x < w / 2 ? left : right, y * (3 * w + 1) + 1 + 3 * x);
  const chunk = (t, d) => { const n = Buffer.alloc(4), td = Buffer.concat([Buffer.from(t), d]), c = Buffer.alloc(4); n.writeUInt32BE(d.length); c.writeUInt32BE(zlib.crc32(td)); return Buffer.concat([n, td, c]); }, ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 2;
  const f = path.join(dir, name); fs.writeFileSync(f, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))])); return f;
}
const RED = [220, 20, 20], GREEN = [20, 200, 20], BLUE = [20, 20, 220], a = png('a.png', 200, 100, RED, GREEN), b = png('b.png', 100, 100, BLUE, BLUE);
let n = 0; async function sheet(set) { const out = path.join(dir, 'out' + ++n), said = [], exit = await run({ inputs: { width: '100', name: 'sheet.jpg', ...set }, station: dir, out, log: (l) => said.push(l) }), file = path.join(out, 'sheet.jpg');
  const at = (...spots) => spawnSync('powershell.exe', ['-NoProfile', '-Command', `Add-Type -AssemblyName System.Drawing; $b = New-Object System.Drawing.Bitmap '${file}'; "$($b.Width) $($b.Height)"; ${spots.map(([x, y]) => `$c = $b.GetPixel(${x}, ${y}); "$($c.R) $($c.G) $($c.B)"`).join('; ')}; $b.Dispose()`], { encoding: 'utf8', windowsHide: true }).stdout.trim().split(/\r?\n/).map((l) => l.split(' ').map(Number));
  return { exit, said: said.join('\n'), left: fs.readdirSync(out), at }; }
const near = (got, want) => got.every((v, i) => Math.abs(v - want[i]) < 40);

test('concept-beside-built: both pictures in one row, each as wide as asked and in its own shape, words under them', async () => {
  const r = await sheet({ rows: `${a}=the concept|${b}=built` }), [size, left, right, under] = r.at([25, 20], [156, 90], [50, 70]);
  assert.strictEqual(r.exit, 0, r.said); assert.strictEqual(size[0], 206); assert.ok(size[1] > 110, 'room for the words'); assert.ok(near(left, RED)); assert.ok(near(right, BLUE)); assert.ok(near(under, [24, 24, 26]), 'nothing under the lower one'); assert.deepStrictEqual(r.left, ['sheet.jpg']);
});
test('one-above-the-other: the second row stands under the first', async () => {
  const r = await sheet({ rows: `${b};${a}` }), [size, first, second] = r.at([50, 50], [75, 130]);
  assert.strictEqual(r.exit, 0, r.said); assert.deepStrictEqual(size, [100, 162]); assert.ok(near(first, BLUE)); assert.ok(near(second, GREEN));
});
test('a-part-enlarged: only the part asked for is drawn, as wide as a whole one', async () => {
  const r = await sheet({ rows: a, crop: '0.6,0.2,0.2,0.4' }), [size, mid, edge] = r.at([50, 50], [4, 4]);
  assert.strictEqual(r.exit, 0, r.said); assert.deepStrictEqual(size, [100, 106]); assert.ok(near(mid, GREEN) && near(edge, GREEN), 'no red in it');
});
test('one-shape: a wide and a square picture come out in the one shape asked for, cut and not squeezed', async () => {
  const r = await sheet({ rows: `${a}|${b}`, shape: '1:1' }), [size, left, right, low] = r.at([25, 50], [156, 50], [156, 95]);
  assert.strictEqual(r.exit, 0, r.said); assert.deepStrictEqual(size, [206, 106]); assert.ok(near(left, RED)); assert.ok(near(right, BLUE) && near(low, BLUE), 'both fill the square');
});
test('where-they-differ: a third picture is black where the two are alike and white where they are not, with the share of the dots', async () => {
  const c = png('c.png', 200, 100, RED, BLUE), r = await sheet({ rows: `${a}=before|${c}=after`, differ: 'yes' }), [size, same, other] = r.at([212 + 25, 25], [212 + 75, 25]);
  assert.strictEqual(r.exit, 0, r.said); assert.strictEqual(size[0], 312); assert.ok(near(same, [0, 0, 0])); assert.ok(near(other, [255, 255, 255])); assert.match(r.said, /a\.png and c\.png: mean 100\.00 of 255; over 10: 50\.0%, over 30: 50\.00%, over 60: 50\.000%/); assert.deepStrictEqual(r.left, ['sheet.jpg'], 'nothing of its own is left');
  await assert.rejects(sheet({ rows: `${a}|${b}`, differ: 'yes' }), /not of one size/); await assert.rejects(sheet({ rows: a, differ: 'yes' }), /two pictures to a row/);
});
test('what cannot be drawn is refused by name: no rows, a picture that is not there, a part outside the picture', async () => {
  assert.throws(() => rowsOf(' ; '), /rows/); assert.throws(() => cropOf('0.9,0,0.2,1'), /crop/); await assert.rejects(sheet({ rows: 'nowhere.png' }), /no such picture.*nowhere/);
});
