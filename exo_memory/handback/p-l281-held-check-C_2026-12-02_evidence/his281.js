// his281.js <tree> <tracksDir>: pane C, L281. READ ONLY, on copies. For every road piece of his tracks whose bank goes back past its two ends by more than 5° (an extra
// bank turned back, as his p2's), 33c54aa's own premise read on the built road: adapter.js bankPlan for [the piece before, this piece] against the document's phi, the most
// the built bank leaves it anywhere on the piece (degrees; 33c54aa lays a change when this stays within 0.5° over [mark - 250, end]), and the document's steepest roll.
// Tracks are numbered as sorted; no names are written.
'use strict';
const fs = require('fs'), path = require('path');
const T = path.resolve(process.argv[2]), DIR = process.argv[3];
const D = require(path.join(T, 'src/core/document.js')), A = require(path.join(T, 'src/core/adapter.js'));
const deg = (r) => (r * 180) / Math.PI;
fs.readdirSync(DIR).filter((f) => f.endsWith('.t180track')).sort().forEach((f, n) => {
  let d; try { d = D.parse(fs.readFileSync(path.join(DIR, f), 'utf8')); } catch (e) { console.log(JSON.stringify({ tree: path.basename(T), track: n + 1, unparsed: e.code })); return; }
  d.pieces.forEach((P, i) => {
    if (P.type !== 'road') return;
    const v = (s) => D.channelValue(P, 'phi', s), a = v(0), b = v(P.length); let lo = Infinity, hi = -Infinity, rate = 0, prev = null;
    for (let s = 0; s <= P.length + 1e-9; s += 0.5) { const x = v(Math.min(s, P.length)); lo = Math.min(lo, x); hi = Math.max(hi, x); if (prev !== null) rate = Math.max(rate, Math.abs(x - prev) / 0.5); prev = x; }
    if (!(deg(hi - lo) > Math.abs(deg(b - a)) + 5)) return;
    const before = i > 0 ? d.pieces[i - 1] : null, mini = { closed: false, start: d.start, pieces: before && before.type === 'road' ? [before, P] : [P] };
    const fn = A.bankPlan(mini)[mini.pieces.length - 1].fn; let off = 0;
    if (fn) for (let s = 0; s <= P.length + 1e-9; s += 0.5) off = Math.max(off, Math.abs(fn(Math.min(s, P.length)) - v(Math.min(s, P.length))));
    console.log(JSON.stringify({ tree: path.basename(T), track: n + 1, piece: i, L: P.length, from: +deg(a).toFixed(2), to: +deg(b).toFixed(2), lo: +deg(lo).toFixed(2), hi: +deg(hi).toFixed(2), docRollMaxDegPerM: +deg(rate).toFixed(3), builtReshaped: !!fn, builtOffMaxDeg: +deg(off).toFixed(4) }));
  });
});
