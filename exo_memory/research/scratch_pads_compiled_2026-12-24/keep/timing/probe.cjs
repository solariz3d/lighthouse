'use strict';
/* probe.cjs (seat O, a one-off for the hitches): the hub open and NOBODY WALKING. The gaps between the page's frames for some seconds with the hub drawing
 * (once under the browser's own sampling profiler, once without) and with the hub drawing nothing; then, from the profile, which functions hold the
 * time in the page's long turns that they do not hold in its usual ones.
 *
 *   node probe.cjs <checkout> <out folder>
 * Headless, muted, titled zz-headless-test by hubworld.js. Ends by itself inside 150 s. */
const fs = require('fs'), path = require('path');
const { openHub } = require('C:/Consonance/lighthouse/consonance/benches/lib/hubworld.js');
const root = path.resolve(process.argv[2] || ''), out = path.resolve(process.argv[3] || 'C:/consonance-scratch/o-l405-out/probe');
const med = (a) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[s.length >> 1] : 0; };

// the long gaps of a list of [t, gap]: those 8 ms over the median, with the time since the one before
function longs(g, name) {
  const m = med(g.map((r) => r[1])), l = g.filter((r) => r[1] > m + 8); let p = null;
  const rows = l.map((r) => { const d = p === null ? 0 : r[0] - p; p = r[0]; return `${(r[0] / 1000).toFixed(2)}s ${r[1].toFixed(1)} ms (+${(d / 1000).toFixed(2)})`; });
  return `${name}: ${g.length} frames in ${(g[g.length - 1][0] / 1000).toFixed(1)} s, median gap ${m.toFixed(1)} ms, ${l.length} gaps over median + 8\n  ${rows.join('\n  ')}`;
}

// from a CPU profile: the page's turns (runs of samples that are not idle), and what the long ones hold over the usual ones
function turns(profile) {
  const byId = new Map(profile.nodes.map((n) => [n.id, n])), parent = new Map(); for (const n of profile.nodes) for (const c of n.children || []) parent.set(c, n.id);
  const nameOf = (n) => { const f = n.callFrame; return `${f.functionName || '(anonymous)'} ${f.url ? f.url.split('/').slice(-2).join('/') + ':' + (f.lineNumber + 1) : ''}`.trim(); };
  const idle = (n) => n.callFrame.functionName === '(idle)';
  const runs = []; let cur = null, t = profile.startTime;
  profile.samples.forEach((id, i) => { const dt = profile.timeDeltas[i]; t += dt; const n = byId.get(id);
    if (idle(n)) { cur = null; return; }
    if (!cur) { cur = { at: t, us: 0, self: new Map() }; runs.push(cur); }
    cur.us += dt; const k = nameOf(n); cur.self.set(k, (cur.self.get(k) || 0) + dt); });
  const big = runs.filter((r) => r.us > 2000), m = med(big.map((r) => r.us)), long = big.filter((r) => r.us > m + 8000), usual = big.filter((r) => r.us <= m + 3000);
  const sum = (list) => { const s = new Map(); for (const r of list) for (const [k, v] of r.self) s.set(k, (s.get(k) || 0) + v); return s; };
  const L = sum(long), U = sum(usual), rows = [...L].map(([k, v]) => [k, v / long.length / 1000, (U.get(k) || 0) / Math.max(1, usual.length) / 1000]).map(([k, a, b]) => [k, a, b, a - b]).sort((x, y) => y[3] - x[3]);
  let p = null; const when = long.map((r) => { const s = (r.at - profile.startTime) / 1e6, d = p === null ? 0 : s - p; p = s; return `${s.toFixed(2)}s ${(r.us / 1000).toFixed(1)} ms (+${d.toFixed(2)})`; });
  return [`turns over 2 ms: ${big.length}, median ${(m / 1000).toFixed(1)} ms; long ones (median + 8 ms): ${long.length}`, `  ${when.join('\n  ')}`,
    'what a long turn holds, ms each: in a long one | in a usual one | the difference', ...rows.slice(0, 22).map(([k, a, b, d]) => `  ${a.toFixed(2).padStart(7)} | ${b.toFixed(2).padStart(6)} | ${d.toFixed(2).padStart(6)}  ${k}`)].join('\n');
}

(async () => {
  fs.mkdirSync(out, { recursive: true });
  const timer = setTimeout(() => { console.error('OUT OF TIME'); process.exit(3); }, 150000);
  let hub = null;
  try {
    hub = await openHub({ root, cars: 14, carDraws: 30, px: [2560, 1440], scale: 1, still: false, log: (s) => console.log(s) });
    const { page } = hub;
    const gaps = (ms) => page.evaluate((span) => new Promise((res) => { const g = [], t0 = performance.now(); let last = t0;
      const f = () => { const t = performance.now(); g.push([+(t - t0).toFixed(1), +(t - last).toFixed(1)]); last = t; if (t - t0 < span) requestAnimationFrame(f); else res(g); }; requestAnimationFrame(f); }), ms);
    const cdp = await page.createCDPSession(); await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 250 }); await cdp.send('Profiler.start');
    const profiled = await gaps(13000); const { profile } = await cdp.send('Profiler.stop'); await cdp.send('Profiler.disable');
    fs.writeFileSync(path.join(out, 'drawing.cpuprofile'), JSON.stringify(profile));
    const drawing = await gaps(9000);
    await page.evaluate(() => { window.__hand = true; }); const bare = await gaps(9000); await page.evaluate(() => { window.__hand = false; });
    fs.writeFileSync(path.join(out, 'gaps.json'), JSON.stringify({ profiled, drawing, bare }));
    const said = [longs(profiled, 'the hub drawing, profiler on'), longs(drawing, 'the hub drawing, profiler off'), longs(bare, 'the hub drawing nothing'), '', 'FROM THE PROFILE', turns(profile)].join('\n');
    fs.writeFileSync(path.join(out, 'probe.txt'), said + '\n'); console.log(said);
  } catch (e) { console.error((e && e.stack) || String(e)); process.exitCode = 1; } finally { clearTimeout(timer); if (hub) await hub.close().catch((e) => console.error(`closing: ${e.message}`)); }
})();
