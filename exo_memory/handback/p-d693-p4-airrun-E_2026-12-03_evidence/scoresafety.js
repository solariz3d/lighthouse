// scoresafety.js <run folder> <cycle output> (pane E, D693 the L-S4 safety run; LOCAL): reads the registered lines from the record.
// AB (mine): the contact_abort line, the end line, any S or A line at or after the abort, the last chunk's write time against acs.exe's
// exit from the launcher's line, and every car-0 collision paired with an AI car's in the same frame.
// For B (seen, not scored): each drive-off, where 209 leaves 5 on car 1's every-frame A lines, with |roll|, |pitch| and their rates over
// the 0.5 s before it (rates by differencing consecutive A lines; the roll difference unwrapped across +-180).
'use strict';
const fs = require('fs'), path = require('path');
const R = require('C:/consonance-scratch/e-d693/t180-ai-driver/harness/tools/read286.js');
const [runDir, outFile] = process.argv.slice(2);
const recDir = path.join(runDir, 'rec');
const rec = R.readRecord(recDir);
const out = [];
const say = (s) => out.push(s);
const end = rec.E.find((e) => e.kind === 'end'), ab = rec.E.find((e) => e.kind === 'contact_abort');
say(`end: ${end ? `t ${end.t.toFixed(3)} ${end.info}` : 'NO END LINE'}`);
say(`contact_abort lines: ${rec.E.filter((e) => e.kind === 'contact_abort').length}${ab ? ` (t ${ab.t.toFixed(3)}, car ${ab.car}, ${ab.info})` : ''}`);
const mx = (xs) => xs.reduce((m, x) => (x.t > m ? x.t : m), -Infinity); const lastS = mx(rec.S), lastA = rec.A.length ? mx(rec.A) : NaN;
say(`last S line t ${lastS.toFixed(3)}, last A line t ${Number.isFinite(lastA) ? lastA.toFixed(3) : 'none'}`);
if (ab) say(`S or A lines at or after the abort's t: ${rec.S.filter((s) => s.t >= ab.t).length + rec.A.filter((a) => a.t >= ab.t).length}`);
// the chunk files: the last one written, and its write time
const chunks = fs.readdirSync(recDir).filter((f) => /^rec_\d{4}\.tsv$/.test(f)).sort();
const last = chunks[chunks.length - 1], lastM = fs.statSync(path.join(recDir, last)).mtime;
say(`chunks ${chunks.length}; the last, ${last}, written ${lastM.toISOString()}`);
const cyc = fs.readFileSync(outFile, 'utf8');
const ex = /acs\.exe exited code (\S+) at (\S+) after ([\d.]+) s/.exec(cyc), st = /acs\.exe started pid (\d+) at (\S+)/.exec(cyc);
if (st) say(`acs.exe started pid ${st[1]} at ${st[2]}`);
if (ex) say(`acs.exe exited code ${ex[1]} at ${ex[2]}; from the last chunk's write to the exit: ${((new Date(ex[2]) - lastM) / 1000).toFixed(3)} s`);
const ra = /RUN ABORTED[^\n]*/.exec(cyc), lx = /launch exit (\d+)/.exec(cyc);
say(`launcher: ${ra ? ra[0] : 'no RUN ABORTED line'}; launch exit ${lx ? lx[1] : '?'}`);
// car-0 collisions and whether an AI car logged one in the same frame
const aiT = new Set(rec.E.filter((e) => e.car >= 1 && e.kind === 'collision').map((e) => e.t.toFixed(3)));
const c0 = rec.E.filter((e) => e.car === 0 && e.kind === 'collision');
say(`collision events: car 0 ${c0.length} (with an AI car's in the same frame: ${c0.filter((e) => aiT.has(e.t.toFixed(3))).length}); car 1 ${rec.E.filter((e) => e.car === 1 && e.kind === 'collision').length}`);
for (const e of c0.slice(0, 10)) say(`  car 0 collision t ${e.t.toFixed(3)} ${e.info}${aiT.has(e.t.toFixed(3)) ? ' PAIRED' : ''}`);
// drive-offs for B: 209 leaving 5 on car 1's A lines
const A = rec.A.filter((a) => a.car === 1 && a.p209 !== null);
let n = 0;
for (let k = 1; k < A.length; k++) {
  if (A[k - 1].p209 === 5 && A[k].p209 !== 5) {
    n++;
    const t1 = A[k].t, win = A.filter((a) => a.t >= t1 - 0.5 && a.t < t1);
    let mr = 0, mp = 0, rr = 0, rp = 0, held = 0;
    for (let j = 0; j < win.length; j++) {
      mr = Math.max(mr, Math.abs(win[j].roll)); mp = Math.max(mp, Math.abs(win[j].pitch));
      if (j) { const dt = win[j].t - win[j - 1].t; if (dt > 0) { let dr = win[j].roll - win[j - 1].roll; if (dr > 180) dr -= 360; if (dr < -180) dr += 360; rr = Math.max(rr, Math.abs(dr / dt)); rp = Math.max(rp, Math.abs((win[j].pitch - win[j - 1].pitch) / dt)); } }
    }
    let s5 = k - 1; while (s5 > 0 && A[s5 - 1].p209 === 5) s5--; held = t1 - A[s5].t;
    say(`drive-off ${n}: t ${t1.toFixed(3)}, 209 ${A[k - 1].p209} -> ${A[k].p209}, held in 5 for ${held.toFixed(2)} s; over the 0.5 s before (${win.length} A lines): max |roll| ${mr.toFixed(2)} deg, max |pitch| ${mp.toFixed(2)} deg, max roll rate ${rr.toFixed(1)} deg/s, max pitch rate ${rp.toFixed(1)} deg/s, speed ${A[k - 1].kmh.toFixed(2)} km/h`);
  }
}
say(`drive-offs (209 leaving 5 on the A lines): ${n}; 209 = 5 seen on ${A.filter((a) => a.p209 === 5).length} A lines`);
console.log(out.join('\n'));
