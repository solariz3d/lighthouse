// laps311.js (pane B, L311): car 1's laps in an L record, by arm, and whether the engine's rpm follows the engaged gear. Prints times,
// counts and ratios only: no position, no gear ratio, no limiter, no mass. Usage: node laps311.js <rec dir> <car data dir> <csp log>
// A lap is a spline wrap (from over 0.9 to under 0.1) of car 1. The arm of each pass comes from the car's own "(arms) car 1 pass N arm X"
// log lines, in order. "follow" is the rpm over the engaged gear's rpm at that speed (his ratio and final, the tyre radius, and the
// gearing's k from the car's start line); 1.00 is an engine that follows the engaged gear. c21's engine is set from 6th, so on c21 its
// follow in gear g is the 6th/g ratio, and only in 6th is it 1.00.
'use strict';
const fs = require('fs'), path = require('path');
const [recDir, dataDir, cspLog] = process.argv.slice(2);
if (!cspLog) { console.error('usage: node laps311.js <rec dir> <car data dir> <csp log>'); process.exit(2); }
const sec = (t, want) => { let s = null; const v = {}; for (const l of t.split(/\r?\n/)) { const h = l.match(/^\s*\[([^\]]+)\]/); if (h) { s = h[1]; continue; } const m = l.replace(/;.*$/, '').match(/^\s*([A-Z0-9_]+)\s*=\s*(-?[\d.]+)/); if (m && s === want) v[m[1]] = +m[2]; } return v; };
const rd = (n) => fs.readFileSync(path.join(dataDir, n), 'utf8');
const G = sec(rd('drivetrain.ini'), 'GEARS'), E = sec(rd('engine.ini'), 'ENGINE_DATA'), T = sec(rd('tyres.ini'), 'REAR');
const log = fs.readFileSync(cspLog, 'latin1');
const km = log.match(/\(k ([\d.]+)\)/); if (!km) throw new Error('no gearing k in the CSP log');
const K = +km[1];
// the record's gear column: 0 neutral, 1 first ... 6 sixth (as E's harness reads car.gear; p-d706-car21-B section 12.10 (2))
const ratioOf = (g) => (g >= 1 && g <= 6 ? Math.abs(G['GEAR_' + g]) : null);
const rpmAt = (g, kmh) => (kmh / 3.6) / T.RADIUS * ratioOf(g) * G.FINAL * K * 60 / (2 * Math.PI);
const arms = [...log.matchAll(/\(arms\) car 1 pass (\d+) arm ([\w-]+)/g)].map((m) => ({ pass: +m[1], arm: m[2] }));
const tows = (log.match(/tow/gi) || []).length;
const files = fs.readdirSync(recDir).filter((f) => /^rec_\d+\.tsv$/.test(f)).sort();
let cols = null; const S = [], Ev = [];
for (const f of files) for (const line of fs.readFileSync(path.join(recDir, f), 'utf8').split('\n')) {
  const a = line.split('\t');
  if (a[0] === 'H' && a[1] === 'cols_S') cols = a[2].split(',');
  else if (a[0] === 'S' && a[2] === '1') S.push(a);
  else if (a[0] === 'E' && a[2] === '1') Ev.push(a);
}
const ix = (n) => { const i = cols.indexOf(n); if (i < 0) throw new Error('no column ' + n); return i + 1; };
const [Ti, SP, KMH, GR, RPM, WOUT] = ['t', 'spline', 'kmh', 'gear', 'rpm', 'wout'].map(ix);
// passes: a lap event or a reset (a stall_end after the start) changes the pass (the car's own (arms) lines, in order)
const cuts = Ev.filter((e) => e[3] === 'lap' || (e[3] === 'stall_end' && +e[1] > 20)).map((e) => ({ t: +e[1], kind: e[3], info: e[e.length - 1] }));
const wraps = []; let jj = 0;
for (const c of cuts) { while (jj < S.length && +S[jj][Ti] < c.t) jj++; wraps.push(jj); }
const q = (xs, p) => { if (!xs.length) return NaN; const s = [...xs].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(p * s.length))]; };
console.log(`car 1: ${S.length} S rows, t ${S[0][Ti]} to ${S[S.length - 1][Ti]} s; pass cuts ${cuts.map((c) => c.t.toFixed(1) + ' ' + c.kind + (c.kind === 'lap' ? ' ' + c.info : '')).join(', ')}; arm lines ${arms.length} (${arms.map((a) => a.pass + ':' + a.arm).join(' ')}); stuck lines ${(log.match(/stuck \(/g) || []).length}`);
const evKinds = (t0, t1) => { const c = {}; for (const e of Ev) { const t = +e[1]; if (t >= t0 && t < t1) c[e[3]] = (c[e[3]] || 0) + 1; } return c; };
for (let L = 0; L <= wraps.length; L++) {
  const j0 = L === 0 ? 0 : wraps[L - 1], j1 = L < wraps.length ? wraps[L] : S.length;
  const rows = S.slice(j0, j1); if (!rows.length) continue;
  const t0 = +rows[0][Ti], t1 = +S[Math.min(j1, S.length - 1)][Ti];
  const arm = arms[L] ? arms[L].arm : '?';
  const byG = {}; let over = 0, woutMax = 0;
  for (const a of rows) {
    const g = +a[GR], kmh = +a[KMH], rpm = +a[RPM];
    woutMax = Math.max(woutMax, +a[WOUT] || 0);
    if (rpm > E.LIMITER) over++;
    const b = byG[g] || (byG[g] = { n: 0, f: [] }); b.n++;
    if (ratioOf(g) && kmh > 30) b.f.push(rpm / rpmAt(g, kmh));
  }
  const gears = Object.keys(byG).map(Number).sort((a, b) => a - b).map((g) => {
    const b = byG[g]; const f = b.f.length ? ` follow ${q(b.f, 0.5).toFixed(2)} [${q(b.f, 0.25).toFixed(2)}-${q(b.f, 0.75).toFixed(2)}]` : '';
    return `g${g} ${(100 * b.n / rows.length).toFixed(0)}%${f}`;
  }).join('; ');
  const ev = evKinds(t0, t1);
  const kind = `pass ${L + 1} (${L === 0 ? 'from the pit' : cuts[L - 1].kind === 'lap' ? 'from the line' : 'from a reset'} to ${L < cuts.length ? (cuts[L].kind === 'lap' ? 'the line' : 'a reset') : 'the end of the session'})`;
  console.log(`${kind}: arm ${arm}; ${(t1 - t0).toFixed(3)} s; over the limiter ${(100 * over / rows.length).toFixed(1)}% of steps; wheels out max ${woutMax}; events ${JSON.stringify(ev)}; ${gears}`);
}
