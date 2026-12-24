'use strict';
/* probe2.cjs (seat O, a one-off for the hitches): DOES THE PAGE'S LONG FRAME FALL ON THE CONSONANCE APP'S OWN BURST OF WORK?
 * The hub is opened and told to draw nothing, so a frame is the browser's bare beat. For some seconds, side by side and all stamped by the wall clock:
 *   the page's frame gaps; consonance.exe's and its web views' processor time, every ~20 ms (cpuwatch.ps1); and how late a 1 ms timer comes round in a
 *   node process at this run's own priority and in one at normal priority (jitter.cjs).
 * Then: each burst of the app's processor time, and the nearest long frame and late timer to it; and the other way round.
 *
 *   node probe2.cjs <checkout> <out folder> [seconds]
 * Headless, muted, titled zz-headless-test by hubworld.js. Stops, suspends or restarts nothing. Ends by itself inside 150 s. */
const fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const { openHub } = require('C:/Consonance/lighthouse/consonance/benches/lib/hubworld.js');
const root = path.resolve(process.argv[2] || ''), out = path.resolve(process.argv[3] || 'C:/consonance-scratch/o-l405-out/probe2'), SECS = Number(process.argv[4] || 30), HERE = __dirname;
const med = (a) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[s.length >> 1] : 0; };
const done = (p) => new Promise((r) => { p.on('exit', r); p.on('error', r); });

(async () => {
  fs.mkdirSync(out, { recursive: true });
  const timer = setTimeout(() => { console.error('OUT OF TIME'); process.exit(3); }, 150000);
  let hub = null;
  try {
    hub = await openHub({ root, cars: 14, carDraws: 30, px: [2560, 1440], scale: 1, still: false, log: (s) => console.log(s) });
    const { page } = hub; await page.evaluate(() => { window.__hand = true; });
    const csv = path.join(out, 'cpuwatch.csv'), jb = path.join(out, 'jitter_own.json'), jn = path.join(out, 'jitter_normal.json');
    for (const f of [csv, jb, jn]) fs.rmSync(f, { force: true });
    const watch = spawn('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', path.join(HERE, 'cpuwatch.ps1'), '-Seconds', String(SECS + 4), '-Out', csv], { stdio: 'ignore', windowsHide: true });
    await new Promise((r) => setTimeout(r, 2500));   // its one look at the process list is over before anything is timed
    const own = spawn(process.execPath, [path.join(HERE, 'jitter.cjs'), String(SECS), jb], { stdio: 'ignore', windowsHide: true }), nor = spawn(process.execPath, [path.join(HERE, 'jitter.cjs'), String(SECS), jn, 'normal'], { stdio: 'ignore', windowsHide: true });
    const frames = await page.evaluate((span) => new Promise((res) => { const g = [], o = performance.timeOrigin, t0 = performance.now(); let last = t0;
      const f = () => { const t = performance.now(); g.push([+(o + t).toFixed(1), +(t - last).toFixed(1)]); last = t; if (t - t0 < span) requestAnimationFrame(f); else res(g); }; requestAnimationFrame(f); }), SECS * 1000);
    await Promise.all([done(watch), done(own), done(nor)]); await page.evaluate(() => { window.__hand = false; });
    fs.writeFileSync(path.join(out, 'frames.json'), JSON.stringify(frames));

    // ---- read side by side ----
    const lines = fs.readFileSync(csv, 'utf8').replace(/^\uFEFF/, '').trim().split(/\r?\n/), head = lines.shift(), S = lines.map((l) => l.split(',').map(Number)).filter((r) => r.length === 3 && r.every(Number.isFinite));
    if (!S.length) throw new Error(`cpuwatch wrote nothing to read: ${head}`);
    // a burst: the app's processor time rose by BURST ms or more between two readings; its time is the later reading's
    const BURST = 100, bursts = [];   /* its time is counted in ticks of 15.6 ms, so a rise of one or two ticks says nothing */ for (let i = 1; i < S.length; i++) { const d = S[i][1] - S[i - 1][1]; if (d >= BURST) { const b = bursts[bursts.length - 1]; if (b && S[i][0] - b.to < 150) { b.to = S[i][0]; b.ms += d; } else bursts.push({ at: S[i - 1][0], to: S[i][0], ms: d, views: 0 }); } }
    for (const b of bursts) { const a = S.filter((r) => r[0] >= b.at - 60 && r[0] <= b.to + 200); b.views = a.length ? a[a.length - 1][2] - a[0][2] : 0; }
    const m = med(frames.map((r) => r[1])), longF = frames.filter((r) => r[1] > m + 8), t0 = frames[0][0], sec = (t) => ((t - t0) / 1000).toFixed(2);
    const J = (f) => JSON.parse(fs.readFileSync(f, 'utf8')), jOwn = J(jb), jNor = J(jn);
    const nearest = (list, t, at = (x) => x[0]) => { let best = null; for (const x of list) { const d = at(x) - t; if (best === null || Math.abs(d) < Math.abs(best.d)) best = { d, x }; } return best; };
    const within = (list, t, ms, at) => { const n = nearest(list, t, at); return n && Math.abs(n.d) <= ms ? n : null; };
    const spacing = bursts.slice(1).map((b, i) => b.at - bursts[i].at);
    const say = [];
    say.push(`${SECS} s with the hub drawing nothing. The page: ${frames.length} frames, median gap ${m.toFixed(1)} ms, ${longF.length} gaps over median + 8.`);
    say.push(`The app (${head.replace(/^.*\(/, '(')}): ${S.length} readings, median ${med(S.slice(1).map((r, i) => r[0] - S[i][0])).toFixed(0)} ms apart; ${bursts.length} bursts of ${BURST} ms or more of processor time, median spacing ${spacing.length ? (med(spacing) / 1000).toFixed(3) : '-'} s, median size ${med(bursts.map((b) => b.ms)).toFixed(0)} ms (its web views in the same moments: median ${med(bursts.map((b) => b.views)).toFixed(0)} ms).`);
    say.push(`Late timers (over 4 ms late): ${jOwn.late.length} in the node at this run's priority (${jOwn.priority}), ${jNor.late.length} in the node at normal priority (${jNor.priority}).`, '');
    say.push('EACH BURST OF THE APP, and what fell within 60 ms of it (ms after the burst began; a reading is ~20 ms wide)');
    say.push('| s | app ms | views ms | long frame | late timer, this priority | late timer, normal |', '| --- | --- | --- | --- | --- | --- |');
    let hitF = 0, hitO = 0, hitN = 0;
    for (const b of bursts) { const f = within(longF, b.at, 60), o = within(jOwn.late, b.at, 60), n = within(jNor.late, b.at, 60); if (f) hitF++; if (o) hitO++; if (n) hitN++;
      say.push(`| ${sec(b.at)} | ${b.ms.toFixed(0)} | ${b.views.toFixed(0)} | ${f ? `${f.x[1].toFixed(1)} ms at ${f.d >= 0 ? '+' : ''}${f.d.toFixed(0)}` : '-'} | ${o ? `${o.x[1]} ms at ${o.d >= 0 ? '+' : ''}${o.d.toFixed(0)}` : '-'} | ${n ? `${n.x[1]} ms at ${n.d >= 0 ? '+' : ''}${n.d.toFixed(0)}` : '-'} |`); }
    say.push('', `Of ${bursts.length} bursts: ${hitF} have a long frame within 60 ms, ${hitO} a late timer at this priority, ${hitN} a late timer at normal priority.`);
    const lone = longF.filter((r) => !within(bursts, r[0], 60, (b) => b.at));
    say.push(`Of ${longF.length} long frames: ${longF.length - lone.length} fall within 60 ms of a burst of the app, ${lone.length} do not${lone.length ? ` (at ${lone.slice(0, 20).map((r) => `${sec(r[0])}s ${r[1].toFixed(0)}ms`).join(', ')})` : ''}.`);
    const loneN = jNor.late.filter((r) => !within(bursts, r[0], 60, (b) => b.at));
    say.push(`Of ${jNor.late.length} late timers at normal priority: ${jNor.late.length - loneN.length} within 60 ms of a burst; the longest ${jNor.late.length ? Math.max(...jNor.late.map((r) => r[1])).toFixed(1) : '-'} ms late. At this run's priority: longest ${jOwn.late.length ? Math.max(...jOwn.late.map((r) => r[1])).toFixed(1) : '-'} ms late.`);
    const text = say.join('\n') + '\n'; fs.writeFileSync(path.join(out, 'probe2.md'), text); console.log(text);
  } catch (e) { console.error((e && e.stack) || String(e)); process.exitCode = 1; } finally { clearTimeout(timer); if (hub) await hub.close().catch((e) => console.error(`closing: ${e.message}`)); }
})();
