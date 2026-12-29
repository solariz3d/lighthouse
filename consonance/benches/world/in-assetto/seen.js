'use strict';
/* seen.js: what is missing in a picture of the game, told by laying it beside a second one of the same place. It reads the pictures a visit left, after the game is closed.
 *   look(tour, dir)            every stop with a leap: each picture of its row beside the stop's own last one; every way with seen: each picture beside the one taken standing at the same place
 *   beside(part, other, out)   the pictures two folders of a list took at stops of the same name
 * share: how much of the picture is other, 0 to 1. The pictures are made small first (Windows does it: no program of ours has to be able to read JPG), one is brought to the other's brightness, for the
 * game's own exposure goes on moving after a leap, and then they are compared in squares of a eightieth of the width. So a missing thing smaller than such a square is NOT found, nor one that looks like what is behind it: the far version of
 * the walls was missing in the game (29 December) and gave 0.00 %, and at four times the fineness still less than two good pictures differ by. The pictures are there to be looked at. */
const fs = require('fs'), os = require('os'), path = require('path'), { spawn } = require('child_process');
const W = 160, H = 100, CELL = 2, OTHER = 18, LEAST = 0.0025, RESTLESS = 0.05;
const SMALL = `$ErrorActionPreference='Stop'; Add-Type -AssemblyName System.Drawing; $out=[IO.File]::Create($env:SEEN_OUT); $r=New-Object Drawing.Rectangle 0,0,${W},${H}
while(($f=[Console]::In.ReadLine()) -ne $null){ $b=New-Object byte[] ${W * H * 3}; $ok=0
 try { $i=[Drawing.Image]::FromFile($f); $s=New-Object Drawing.Bitmap ${W},${H},([Drawing.Imaging.PixelFormat]::Format24bppRgb); $g=[Drawing.Graphics]::FromImage($s); $g.InterpolationMode='HighQualityBilinear'; $g.PixelOffsetMode='HighQuality'; $g.DrawImage($i,$r); $g.Dispose(); $i.Dispose()
  $d=$s.LockBits($r,'ReadOnly','Format24bppRgb'); for($y=0;$y -lt ${H};$y++){ [Runtime.InteropServices.Marshal]::Copy([IntPtr]($d.Scan0.ToInt64()+$y*$d.Stride),$b,$y*${W * 3},${W * 3}) }; $s.UnlockBits($d); $s.Dispose(); $ok=1 } catch {}
 $out.WriteByte($ok); $out.Write($b,0,$b.Length) }
$out.Close()`;
/** the pictures, small, by their file: a Map; one that cannot be read is null in it. Fails when Windows' own reader does */
async function small(files) {
  const list = [...new Set(files)], got = new Map(), one = W * H * 3 + 1; if (!list.length) return got;
  const to = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'in-assetto-seen-')), 'small.bin');
  try {
    await new Promise((ok, no) => { const p = spawn('powershell', ['-NoProfile', '-NonInteractive', '-Command', SMALL], { windowsHide: true, stdio: ['pipe', 'ignore', 'pipe'], env: { ...process.env, SEEN_OUT: to } }); let err = ''; p.stderr.on('data', (d) => { err += d; }); p.stdin.on('error', () => {}); p.on('error', no); p.on('close', (c) => (c === 0 ? ok() : no(new Error(err.trim().split('\n')[0] || 'it ended with ' + c)))); p.stdin.end(list.join('\n') + '\n'); });
    const all = fs.readFileSync(to); if (all.length !== one * list.length) throw new Error(`${all.length / one} of ${list.length} pictures came back`); list.forEach((f, i) => got.set(f, all[i * one] ? all.subarray(i * one + 1, (i + 1) * one) : null)); return got;
  } finally { fs.rmSync(path.dirname(to), { recursive: true, force: true }); }
}
const middle = (l) => { const s = [...l].sort((a, b) => a - b); return s.length ? s[s.length >> 1] : null; };
/** how much of picture a is other than in b */
function shareOf(a, b) {
  const gain = [0, 1, 2].map((c) => { const l = []; for (let i = c; i < a.length; i += 3) if (a[i] > 12 && b[i] > 12 && a[i] < 250 && b[i] < 250) l.push(b[i] / a[i]); return l.length < W ? 1 : Math.min(2, Math.max(0.5, middle(l))); }); let other = 0, all = 0;
  for (let y = 0; y < H; y += CELL) for (let x = 0; x < W; x += CELL) { let most = 0; for (let c = 0; c < 3; c++) { let d = 0; for (let v = 0; v < CELL; v++) for (let u = 0; u < CELL; u++) { const i = ((y + v) * W + x + u) * 3 + c; d += Math.min(255, a[i] * gain[c]) - b[i]; } most = Math.max(most, Math.abs(d) / CELL / CELL); } all++; if (most > OTHER) other++; }
  return other / all;
}
/** a leap, by its row: worst, the picture most is missing in; stood, the first from which on all are as the end; before, the last that was not. rest: what goes on changing in the picture by itself */
function leapOf(row) {
  const l = row.filter((o) => o.share !== undefined); if (l.length < 4) return { why: 'too few pictures could be compared' }; const rest = middle(l.slice(-3).map((o) => o.share)), limit = Math.max(LEAST, 1.5 * rest), last = l.findLastIndex((o) => o.share > limit), worst = l.reduce((a, o) => (o.share > a.share ? o : a));
  return { rest, limit, worst: worst.name, share: worst.share, at: worst.after, before: last < 0 ? null : l[last].after, stood: rest > RESTLESS || last >= l.length - 2 ? null : l[last + 1].after, first: l[0].after };
}
/** a way, by its pairs: what always differs a little (rest), and the ones where clearly more does, the worst first */
function wayOf(row) { const l = row.filter((o) => o.share !== undefined); if (!l.length) return { why: 'no pair could be compared' }; const rest = middle(l.map((o) => o.share)), limit = Math.max(0.01, 2 * rest), by = [...l].sort((a, b) => b.share - a.share); return { rest, limit, pairs: l.length, asked: row.length, worst: by[0].name, still: by[0].still, share: by[0].share, at: by[0].at, over: by.filter((o) => o.share > limit).map((o) => o.name) }; }
async function look(tour, dir, log = () => {}) {
  const at = (name) => path.join(dir, name + '.jpg'), leaps = (tour?.stops || []).filter((s) => s.leap), ways = (tour?.stops || []).filter((s) => s.seen); if (!leaps.length && !ways.length) return;
  const files = [...leaps.flatMap((s) => [s.name, ...s.leap.row.filter((o) => o.picture === 'taken').map((o) => o.name)]), ...ways.flatMap((s) => s.seen.row.filter((o) => o.stood === 'taken').flatMap((o) => [o.name, o.still]))].map(at); let got = null;
  try { got = await small(files.filter((f) => fs.existsSync(f))); } catch (e) { for (const s of leaps) s.leap.told = { why: 'the pictures could not be read: ' + e.message }; for (const s of ways) s.seen.told = { why: 'the pictures could not be read: ' + e.message }; log('THE PICTURES WERE NOT COMPARED: ' + e.message); return; }
  for (const s of leaps) { const end = got.get(at(s.name)); for (const o of s.leap.row) { const a = got.get(at(o.name)); if (a && end) o.share = shareOf(a, end); } s.leap.told = end ? leapOf(s.leap.row) : { why: 'the picture the stop took at its end is not there' }; }
  for (const s of ways) { for (const o of s.seen.row) { const a = got.get(at(o.name)), b = o.still && got.get(at(o.still)); if (a && b) o.share = shareOf(a, b); } s.seen.told = wayOf(s.seen.row); }
}
/** { stop: share } of the stops both parts have a picture of, or { why } */
async function beside(part, other, out, log = () => {}) {
  const of = (p) => (p.run?.tour?.stops || []).filter((s) => s.picture === 'taken' && !s.way).map((s) => s.name), names = of(part).filter((n) => of(other).includes(n)), at = (p, n) => path.join(out, p.name, 'pictures', n + '.jpg');
  try { const got = await small(names.flatMap((n) => [at(part, n), at(other, n)]).filter((f) => fs.existsSync(f))), stops = {}; for (const n of names) { const a = got.get(at(part, n)), b = got.get(at(other, n)); if (a && b) stops[n] = shareOf(a, b); } return { from: other.name, stops }; } catch (e) { log('THE PICTURES WERE NOT COMPARED: ' + e.message); return { from: other.name, stops: {}, why: e.message }; }
}
const pc = (v) => { const p = v * 100; return p > 0 && p < 0.1 ? 'under 0.1 %' : p.toFixed(p < 10 ? 1 : 0) + ' %'; }, s2 = (v) => v.toFixed(2) + ' s';
/** a leap in one sentence */
function leapWords(l) {
  const t = l.told, far = `after a leap of ${l.metres < 950 ? Math.round(l.metres) + ' m' : (l.metres / 1000).toFixed(1) + ' km'} `; if (!t || t.why) return far + 'NOTHING CAN BE SAID: ' + (t ? t.why : 'the pictures were not compared');
  if (t.rest > RESTLESS) return `${far}the picture NEVER CAME TO REST: at the end ${pc(t.rest)} of it still changed from one to the next; the worst ${s2(t.at)} after it, ${pc(t.share)}`;
  if (t.before === null) return `${far}nothing was seen missing, from ${s2(t.first)} after it on`; if (t.stood === null) return `${far}it was STILL CHANGING when the watching ended; the worst ${s2(t.at)} after it, ${pc(t.share)} of the picture`;
  return `${far}all stood by ${s2(t.stood)} (${s2(t.before)}: not yet); the worst ${s2(t.at)} after it, ${pc(t.share)} of the picture not as at the end`;
}
/** a photographed way in one sentence */
function seenWords(w) {
  const t = w.told, how = `${Math.round(w.metres)} m at ${Math.round(w.speed * 3.6)} km/h, a picture every ${w.step} m beside one taken standing there: `; if (!t || t.why) return how + 'NOTHING CAN BE SAID: ' + (t ? t.why : 'they were not compared'); const lost = t.asked - t.pairs;
  return how + (t.over.length ? `at ${t.over.length} of ${t.pairs} places clearly more was other, the worst ${Math.round(t.at)} m along, ${pc(t.share)} of the picture` : `nothing stood out at ${t.pairs} places; the most ${pc(t.share)} of the picture, ${Math.round(t.at)} m along`) + `; ${pc(t.rest)} is other in the middle one` + (lost ? `; ${lost} MORE COULD NOT BE COMPARED` : '');
}
module.exports = { look, beside, small, shareOf, leapOf, wayOf, leapWords, seenWords, pc };
