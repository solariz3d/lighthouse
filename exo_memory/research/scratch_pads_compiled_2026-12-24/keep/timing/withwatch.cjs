'use strict';
/* withwatch.cjs (seat O, a one-off for the hitches): a lap (lap.cjs) with the Consonance app's processor time read beside it (cpuwatch.ps1), and then the two
 * laid side by side: each burst of the app, and the frame gap round it.
 *   node withwatch.cjs <run name> <checkout> [seconds the reader runs, default 150]
 * The reader's one look at the process list is over before the lap begins. Stops nothing but what it started. */
const fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const [name, root, secs = '150'] = process.argv.slice(2), HERE = __dirname, dir = path.join(HERE, name), csv = path.join(HERE, `${name}.cpuwatch.csv`);
const med = (a) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[s.length >> 1] : 0; };
const done = (p) => new Promise((r) => { p.on('exit', (c) => r(c)); p.on('error', () => r(1)); });
(async () => {
  const stop = path.join(HERE, `${name}.cpuwatch.stop`); fs.rmSync(csv, { force: true }); fs.rmSync(stop, { force: true });
  const watch = spawn('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', path.join(HERE, 'cpuwatch.ps1'), '-Seconds', secs, '-Out', csv, '-Stop', stop], { stdio: 'ignore', windowsHide: true }), over = done(watch);
  await new Promise((r) => setTimeout(r, 3000));
  const code = await done(spawn(process.execPath, [path.join(HERE, 'lap.cjs'), '--root', root, '--name', name], { stdio: 'inherit', windowsHide: true }));
  fs.writeFileSync(stop, ''); await Promise.race([over, new Promise((r) => setTimeout(r, 8000))]); fs.rmSync(stop, { force: true });   // told to end: it writes what it read
  if (watch.exitCode === null) watch.kill();
  const said = [];
  try {
    const j = JSON.parse(fs.readFileSync(path.join(dir, 'lap.json'), 'utf8')), ix = Object.fromEntries(j.frameFields.map((k, i) => [k, i]));
    if (!fs.existsSync(csv)) throw new Error(`the reader wrote nothing (it runs ${secs} s and the lap ended first: give it fewer seconds)`);
    const L = fs.readFileSync(csv, 'utf8').replace(/^\uFEFF/, '').trim().split(/\r?\n/), head = L.shift(), S = L.map((l) => l.split(',').map(Number)).filter((r) => r.length === 3 && r.every(Number.isFinite));
    const F = j.raw.frames.filter((r) => r[ix.drawn]).map((r) => [j.origin + r[ix.at], r[ix.gap], r[ix.lap], r[ix.render]]);
    const bursts = []; for (let i = 1; i < S.length; i++) { const d = S[i][1] - S[i - 1][1]; if (d >= 100) bursts.push({ from: S[i - 1][0], to: S[i][0], ms: d }); }
    const worst = (a, b) => { let w = null; for (const r of F) if (r[0] >= a && r[0] <= b && (!w || r[1] > w[1])) w = r; return w; };
    said.push('', '## The Consonance app beside the laps', '', `consonance.exe ${head.replace(/^[^(]*/, '')}: ${bursts.length} bursts of 100 ms or more of processor time between two readings, median ${(med(bursts.slice(1).map((b, i) => b.from - bursts[i].from)) / 1000).toFixed(3)} s apart, median ${med(bursts.map((b) => b.ms)).toFixed(0)} ms each.`, '');
    said.push('| lap | bursts on it | with a frame 8 ms over its neighbours within 20 ms before to 60 ms after | median of the longest gap round a burst | the same in windows away from any burst | frames 8 ms over their neighbours | of them round a burst |', '| --- | --- | --- | --- | --- | --- | --- |');
    for (let lap = 1; lap <= j.laps; lap++) { const f = F.filter((r) => r[2] === lap); if (!f.length) continue; const a = f[0][0], b = f[f.length - 1][0], on = bursts.filter((x) => x.from > a + 100 && x.to < b - 100);
      const near = (t) => med(f.filter((r) => Math.abs(r[0] - t) < 150).map((r) => r[1])), spike = (r) => r[1] - near(r[0]) > 8;
      const round = on.map((x) => worst(x.from - 20, x.to + 60)).filter(Boolean), hit = round.filter(spike).length;
      const away = []; for (let k = 0; k < 400; k++) { const t = a + 200 + (b - a - 400) * k / 400; if (bursts.some((x) => t + 100 >= x.from - 20 && t <= x.to + 60)) continue; const w = worst(t, t + 100); if (w) away.push(w[1]); }
      const spikes = f.filter(spike), by = spikes.filter((r) => on.some((x) => r[0] >= x.from - 20 && r[0] <= x.to + 60));
      said.push(`| ${lap} | ${on.length} | ${hit} | ${med(round.map((r) => r[1])).toFixed(1)} | ${med(away).toFixed(1)} | ${spikes.length} | ${by.length} |`); }
    said.push('', 'Milliseconds. A reading of the app is about 16 ms wide, and its processor time is counted in ticks of 15.6 ms.');
  } catch (e) { said.push('', `The app beside the laps: not read (${e.message}).`); }
  const text = said.join('\n') + '\n'; try { fs.appendFileSync(path.join(dir, 'table.md'), text); } catch (e) { console.error(e.message); } console.log(text); process.exit(code === null ? 1 : code);
})();
