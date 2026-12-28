'use strict';
/* opponents-lap: DOES A DRIVER GET ROUND A TRACK OF OUR BUILDER? Sums only: the driver's rule it is given (`rule`), over the road and the driving line the checkout's exporter writes. One process a track. */
const fs = require('fs');
const path = require('path');
const os = require('os');
const { spawn } = require('child_process');
const T = require('../../lib/tree.js');
const numbers = (text, what, ok) => { const l = String(text).split(',').map((s) => (s.trim() === '' ? NaN : Number(s))); if (!l.every((v) => Number.isFinite(v) && ok(v))) throw T.refuse(`${what}: "${text}" does not read`); return l; };
const WHO = (k) => (k <= -1 ? 'weakest' : k >= 1 ? 'strongest' : k === 0 ? 'middle' : `driver ${k}`);

/** places within 60 m of each other are one, told by its worst: "at 1690 m by 2.1 m (3 laps)" */
function placesOf(rows, get, big) {
  const l = rows.flatMap((r, k) => get(r).map((q) => ({ at: q.at, big: q[big], lap: k }))).sort((a, b) => a.at - b.at), out = [];
  for (const q of l) { const h = out[out.length - 1]; if (h && q.at - h.to < 60) { h.to = q.at; h.laps.add(q.lap); if (q.big > h.big) h.big = q.big; } else out.push({ at: q.at, to: q.at, big: q.big, laps: new Set([q.lap]) }); }
  return out.sort((a, b) => b.laps.size - a.laps.size || b.big - a.big);
}
const telling = (l, how) => l.slice(0, 4).map((q) => `${how} at ${q.at}${q.to > q.at + 5 ? '-' + q.to : ''} m by ${q.big.toFixed(1)} m (${q.laps.size})`).join('; ') + (l.length > 4 ? `; and ${l.length - 4} places more` : '');

async function run({ inputs, out, log }) {
  const checkout = path.resolve(inputs.checkout); if (!fs.existsSync(path.join(checkout, 'src/export/ailine.js'))) throw T.refuse(checkout + ' holds no exporter of a driving line (src/export/ailine.js)');
  const rule = path.resolve(inputs.rule || path.join(__dirname, 'steady.js')); let made; try { made = require(rule).make; } catch (e) { throw T.refuse(`the driver's rule ${rule} does not load: ${String(e.message).split('\n')[0]}`); } if (typeof made !== 'function') throw T.refuse(`the driver's rule ${rule} has no make(line, { skill, luck }): lap.js has its form`);
  const files = String(inputs.tracks).split(',').map((s) => s.trim()).filter(Boolean).flatMap((f) => { if (!fs.existsSync(f)) throw T.refuse('there is no track at ' + f); return fs.statSync(f).isDirectory() ? fs.readdirSync(f).filter((n) => /\.(t180track|core2\.json)$/.test(n)).sort().map((n) => path.join(f, n)) : [f]; }).map((f) => path.resolve(f));
  if (!files.length) throw T.refuse('no track file (.t180track, .core2.json) in ' + inputs.tracks);
  const whole = (v) => Number.isInteger(v) && v > 0, set = { skill: numbers(inputs.skill || '-1,0,1', 'skill', (v) => v >= -1 && v <= 1), luck: numbers(inputs.luck || '1,2,3', 'luck', () => true), hold: numbers(inputs.hold || '16', 'hold', (v) => v >= 0), starts: numbers(inputs.starts || '2', 'starts', whole)[0] }, cars = inputs.cars ? numbers(inputs.cars, 'cars', whole)[0] : 0, together = numbers(inputs.together || '4', 'together', whole)[0];
  const lines = [], say = (l) => { lines.push(l); log(l); }, all = new Array(files.length), wait = files.map((f, k) => k), folder = inputs.export === 'yes' ? path.join(out, 'tracks') : ''; if (folder) fs.mkdirSync(folder, { recursive: true });
  const one = (k) => new Promise((yes) => { const answer = path.join(out, `answer_${k}.json`); let said = ''; const c = spawn(process.execPath, [path.join(__dirname, 'track.js'), JSON.stringify({ checkout, file: files[k], folder, set, cars, rule, answer })], { windowsHide: true, stdio: ['ignore', 'ignore', 'pipe'] }); try { os.setPriority(c.pid, os.constants.priority.PRIORITY_BELOW_NORMAL); } catch { /* it has already ended */ }
    c.stderr.on('data', (d) => { said += d; }); c.on('error', (e) => yes({ broke: String(e) })); c.on('close', (code) => { if (!fs.existsSync(answer)) return yes({ broke: `ended without an answer (exit ${code}): ${said.slice(-800)}` }); const r = JSON.parse(fs.readFileSync(answer, 'utf8')); fs.rmSync(answer); yes(r); }); });
  await Promise.all(Array.from({ length: Math.min(together, files.length) }, async () => { while (wait.length) { const k = wait.shift(); all[k] = await one(k); } }));
  say(`driver: ${inputs.rule ? rule : 'steady.js, a careful one that is nobody\'s'}`); say(`opponents-lap: ${set.luck.length * set.starts} laps a driver (${set.luck.length} seeds, begun at ${set.starts} places); a lap holds when it stays on the road all round. Sums, not the game.`);
  let broke = 0;
  files.forEach((f, k) => { const r = all[k]; say(''); const name = path.basename(f).replace(/\.(t180track|core2\.json)$/, '');
    if (r.broke) { broke++; say(`${name}: BROKE: ${r.broke}`); return; } if (r.why) { say(`${name}: not judged: ${r.why}`); return; }
    say(`${name}: ${Math.round(r.length)} m, ${r.wide.map((w) => w.toFixed(0)).join(' to ')} m wide, leans ${r.steep.toFixed(0)} degrees at most${r.cut ? `; on ${(100 * r.cut).toFixed(0)} % of it the edge is steeper than can be judged and counts as the edge` : ''}${r.refused ? `; THE EXPORTER REFUSES IT: ${r.refused}` : r.dir ? `; written: ${r.dir}` : ''}`);
    for (const h of set.hold) for (const s of set.skill) { const l = r.rows.filter((q) => q.hold === h && q.skill === s), good = l.filter((q) => q.round), t = good.map((q) => q.time), v = l.map((q) => q.top * 3.6), off = placesOf(l, (q) => q.off, 'over'), fly = placesOf(l, (q) => q.flights, 'high');
      say(`  ${WHO(s).padEnd(10)}${set.hold.length > 1 ? `pressed ${h}`.padEnd(12) : ''} ${good.length} of ${l.length} hold${good.length ? `, ${Math.min(...t).toFixed(1)}${t.length > 1 ? ` to ${Math.max(...t).toFixed(1)}` : ''} s` : ''}, up to ${Math.round(Math.max(...v))} km/h${off.length ? '; ' + telling(off, 'off') : ''}${fly.length ? '; ' + telling(fly, 'in the air') : ''}${l.some((q) => q.stood) ? '; one stood still' : ''}`); } });
  fs.writeFileSync(path.join(out, 'table.txt'), lines.join('\n') + '\n'); fs.writeFileSync(path.join(out, 'laps.json'), JSON.stringify(files.map((file, k) => ({ file, ...all[k] })), null, 1) + '\n');
  return broke ? 1 : 0;
}
function leftIn() { return []; }
module.exports = { run, leftIn, placesOf };
