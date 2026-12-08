// card706.js <rec dir> <profile csv> (pane P, D706): the scorecard's shared columns for one cell, read from one run's record.
// The same rules for every cell, both drivers (T = car16, the script_opponent route; M = the inp route), both tracks. Car 1 only,
// every A frame (the harness's every-frame line). No positions are printed: only rows of the track's profile (one a metre),
// distances and heights against its line, speeds, angles and times.
//
// The line and its rows: the profile the cell's track uses (TH: l302's, sha256 38b6d6f87e981a5d; L-S4: bbe7c148252b4aff). Each
//   frame gets the nearest profile row (3D, a window around the last one), then a fractional row and the horizontal distance to the
//   line by projection onto the segment either side. The driver's own published row (p205) is not used, so both drivers are read
//   against the same line by the same rule.
// A wheel is off the ground only when its loadK (lk0-lk3) is 0.001 or less (the harness's AIR_LOAD) AND its suspension is at full
//   droop (st0-st3 at 0.012 m or less, E's hopmap DROOP). loadK alone reads 0 on the road on M's car (v5u record, t 16.78-17.96:
//   st 0.10-0.19 m, slip ratios live), the harness's takeoff event's misfire (D702 §6). Both columns are in both routes' records.
// A jump is a run of the profile's own air rows (column 'air', 5 rows or more): the lip is the row before it, the landing's top the
//   row after it. Both drivers find their lips from that column (E's step 0, §2).
// The run starts at the harness's 'started' event. A pass starts at the first frame after it, or after a put-back, over 30 km/h
//   within 5 m of the line.
// OFF (the first off ends the "distance before first off"): the car more than 15 m from the line, or all four wheels unloaded for
//   more than 0.5 s outside a flight that crosses a profile jump. Its row is the first frame of that stretch.
// A put-back: the car moves more than 20 m between two frames under 0.25 s apart, more than 1.0 s after the start (the harness's own
//   MOVE_CAR1 placement happens at the start: its 'moved' event, v5u t 10.347, the same moment as 'started').
// Sections: whole 1000-row blocks of the profile (s0 = rows 0-999 ...), the same on every cell of a track.
'use strict';
const fs = require('fs'), path = require('path');
const [dir, profCsv] = process.argv.slice(2);
if (!dir || !profCsv) { console.error('usage: node card706.js <rec dir> <profile csv>'); process.exit(2); }

// ---- the profile
const PL = fs.readFileSync(profCsv, 'utf8').split(/\r?\n/).filter(Boolean);
const PH = PL[0].split(',');
const ci = k => { const j = PH.indexOf(k); if (j < 0) { console.error(`card706: profile has no ${k} column`); process.exit(2); } return j; };
const [jx, jy, jz, jv, ja] = ['x', 'y', 'z', 'speed_kmh', 'air'].map(ci);
const P = PL.slice(1).map(l => l.split(',').map(Number));
const NR = P.length;
if (NR < 100 || P.some(r => ![jx, jy, jz, jv, ja].every(j => isFinite(r[j])))) { console.error('card706: profile unreadable'); process.exit(2); }
const JUMPS = []; { let s = -1; for (let i = 0; i <= NR; i++) { const a = i < NR && P[i][ja] > 0; if (a && s < 0) s = i; if (!a && s >= 0) { if (i - s >= 5) JUMPS.push({ first: s, last: i - 1, lip: s - 1, top: i }); s = -1; } } }

const d2 = (i, x, y, z) => (P[i][jx] - x) ** 2 + (P[i][jy] - y) ** 2 + (P[i][jz] - z) ** 2;
function nearest(x, y, z, last) {
  let best = -1, bd = Infinity;
  if (last >= 0) for (let k = -30; k <= 60; k++) { const i = (last + k + NR) % NR, d = d2(i, x, y, z); if (d < bd) { bd = d; best = i; } }
  if (last < 0 || bd > 15 * 15) for (let i = 0; i < NR; i++) { const d = d2(i, x, y, z); if (d < bd) { bd = d; best = i; } }
  return best;
}
// fractional row and horizontal distance to the line, by projection on the segment before or after the nearest row
function onLine(r, x, z) {
  let out = { rowF: r, offH: Math.hypot(P[r][jx] - x, P[r][jz] - z) };
  for (const [a, b] of [[(r - 1 + NR) % NR, r], [r, (r + 1) % NR]]) {
    const ax = P[a][jx], az = P[a][jz], bx = P[b][jx] - ax, bz = P[b][jz] - az, L2 = bx * bx + bz * bz;
    if (!(L2 > 0)) continue;
    const u = ((x - ax) * bx + (z - az) * bz) / L2;
    if (u < 0 || u > 1) continue;
    const off = Math.hypot(x - (ax + u * bx), z - (az + u * bz));
    if (off <= out.offH) out = { rowF: a + u, offH: off };
  }
  return out;
}
const fwd = (a, b) => ((b - a) % NR + NR) % NR;
const wrap = a => { let v = ((a + 180) % 360 + 360) % 360 - 180; return v; };

// ---- the record
let cols = null; const F = [], EV = [];
const files = fs.readdirSync(dir).filter(f => /^rec_\d+\.tsv$/.test(f)).sort();
if (!files.length) { console.error('card706: no rec_*.tsv in ' + dir); process.exit(2); }
for (const f of files) for (const l of fs.readFileSync(path.join(dir, f), 'utf8').split(/\r?\n/)) {
  const a = l.split('\t');
  if (a[0] === 'H' && a[1] === 'cols_S') { cols = a[2].split(','); continue; }
  if (a[0] === 'E') { EV.push({ t: +a[1], car: a[2], kind: a[3], info: a[9] || '' }); continue; }
  if (a[0] !== 'A' || !cols || a[2] !== '1') continue;
  const o = {}; cols.forEach((c, i) => { o[c] = a[i + 1]; });
  F.push(o);
}
if (!cols) { console.error('card706: no cols_S header'); process.exit(2); }
const has = c => cols.includes(c);
const num = v => (v === undefined || v === 'na' || v === '') ? NaN : +v;
F.sort((p, q) => +p.t - +q.t);
const started = (EV.find(e => e.kind === 'started') || { t: 0 }).t;
const endEv = EV.find(e => e.kind === 'end');
const fr = [];
let last = -1;
for (const o of F) {
  const t = +o.t; if (t < started) continue;
  const x = +o.x, y = +o.y, z = +o.z;
  const r = nearest(x, y, z, last); last = r;
  const { rowF, offH } = onLine(r, x, z);
  const lk = [0, 1, 2, 3].map(k => num(o['lk' + k])), st = [0, 1, 2, 3].map(k => num(o['st' + k]));
  const on = [0, 1, 2, 3].map(k => lk[k] > 0.001 || st[k] > 0.012);
  fr.push({ t, x, y, z, r, rowF, offH, dyL: y - P[r][jy], kmh: +o.kmh, lk, on, loaded: on.filter(Boolean).length,
    coll: num(o.coll), hdg: +o.hdg, vdir: +o.vdir, roll: +o.roll,
    sr: [0, 1].map(k => num(o['sr' + k])), c12: num(o.c12) });
}
const N = fr.length;
if (!N) { console.error('card706: no car 1 A frames after the start'); process.exit(2); }

// put-backs
const putbacks = [];
for (let i = 1; i < N; i++) { const a = fr[i - 1], b = fr[i]; if (b.t > started + 1.0 && b.t - a.t < 0.25 && Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z) > 20) putbacks.push(i); }

// all-four-unloaded stretches, and which cross a profile jump
const air = []; { let s = -1; for (let i = 0; i <= N; i++) { const off4 = i < N && fr[i].loaded === 0; if (off4 && s < 0) s = i; if (!off4 && s >= 0) { air.push({ s, e: i - 1, dur: (i < N ? fr[i].t : fr[i - 1].t) - fr[s].t }); s = -1; } } }
const jumpOf = sp => JUMPS.find(j => { const r0 = fr[sp.s].r; return fwd(j.lip - 40, r0) <= 40 + (j.last - j.lip); });

// passes and the first off
const passStarts = []; { let want = true; const pb = new Set(putbacks); for (let i = 0; i < N; i++) { if (pb.has(i)) want = true; if (want && fr[i].kmh > 30 && fr[i].offH < 5) { passStarts.push(i); want = false; } } }
let firstOff = null;
if (passStarts.length) {
  const i0 = passStarts[0];
  for (let i = i0; i < N && !firstOff; i++) {
    if (putbacks.includes(i)) break;
    if (fr[i].offH > 15) { firstOff = { i, why: '15 m from the line' }; break; }
  }
  for (const sp of air) {
    if (sp.s < i0 || sp.dur <= 0.5 || jumpOf(sp)) continue;
    if (!firstOff || sp.s < firstOff.i) firstOff = { i: sp.s, why: `all four unloaded ${sp.dur.toFixed(2)} s` };
    break;
  }
  // a flight over a profile jump that ends more than 15 m from the line is caught by the first rule
}
const i0 = passStarts.length ? passStarts[0] : 0;
const iEnd = firstOff ? firstOff.i : N - 1;
let reach = 0, reachRow = fr[i0].r; for (let i = i0; i <= iEnd; i++) { const d = fwd(fr[i0].r, fr[i].r); if (d > reach && d < NR - 200) { reach = d; reachRow = fr[i].r; } }

// laps
const laps = EV.filter(e => e.car === '1' && e.kind === 'lap').map(e => { const m = /ms=(\d+)/.exec(e.info); return m ? +m[1] / 1000 : NaN; });
const stalls = EV.filter(e => e.car === '1' && e.kind === 'stall' && e.t > started + 2).length;
const colls = EV.filter(e => e.car === '1' && e.kind === 'collision' && e.t > started).length;

// worst slide and front lock, on the ground (2+ wheels loaded), over 50 km/h, first pass before the first off
let slide = { v: 0, row: -1 }, lockF = 0, lockN = 0;
const srOk = has('sr0') && has('sr1');
for (let i = i0; i <= iEnd; i++) {
  const f = fr[i]; if (f.loaded < 2 || f.kmh <= 50) continue;
  const b = Math.abs(wrap(f.vdir - f.hdg)); if (b > slide.v) slide = { v: b, row: f.r };
  if (srOk) { lockN++; if ((f.on[0] && f.sr[0] <= -0.30) || (f.on[1] && f.sr[1] <= -0.30)) lockF++; }
}

// per section: offH peak and km/h against the profile's, first pass before the first off, frames on the ground
const SEC = {};
for (let i = i0; i <= iEnd; i++) {
  const f = fr[i], s = Math.floor(f.r / 1000), S = SEC[s] || (SEC[s] = { off: 0, dv: [] });
  if (f.offH > S.off) S.off = f.offH;
  if (f.loaded >= 2) S.dv.push(f.kmh - P[f.r][jv]);
}
const med = a => { if (!a.length) return NaN; const s = [...a].sort((p, q) => p - q); return s[s.length >> 1]; };

// jump passes
const passes = [];
for (const sp of air) {
  const j = jumpOf(sp); if (!j || sp.dur < 0.1) continue;
  const before = sp.s > 0 ? fr[sp.s - 1] : fr[sp.s], td = sp.e + 1 < N ? fr[sp.e + 1] : null;
  const p = { jump: `${j.first}-${j.last}`, top: j.top, toKmh: before.kmh, toRow: before.r, flight: sp.dur };
  if (td) {
    p.tdRow = td.rowF; p.pastTop = td.rowF - j.top;
    p.landed = p.pastTop >= 0 ? 'on the landing' : 'short of the top (the face or the edge)';
    const tdT = td.t; let minK = td.kmh, maxRoll = 0, coll = 0;
    for (let k = sp.e + 1; k < N && fr[k].t <= tdT + 2.0; k++) { if (fr[k].t <= tdT + 1.0) minK = Math.min(minK, fr[k].kmh); maxRoll = Math.max(maxRoll, Math.abs(fr[k].roll)); if (fr[k].t <= tdT + 0.2 && fr[k].coll > 0) coll++; }
    p.tdKmh = td.kmh; p.lost = td.kmh - minK; p.maxRoll = maxRoll; p.collAtTd = coll; p.tumble = maxRoll > 90;
  }
  passes.push(p);
}

// ---- out
const f1 = v => isFinite(v) ? v.toFixed(1) : 'na', f2 = v => isFinite(v) ? v.toFixed(2) : 'na';
const out = [];
out.push(`# card706 (pane P, D706): ${path.basename(path.dirname(dir))}/${path.basename(dir)}; profile ${NR} rows, jumps (air rows) ${JUMPS.map(j => `${j.first}-${j.last}`).join(', ')}`);
out.push(`# record: ${cols.length} columns, ${N} car-1 A frames after the start (t ${f2(fr[0].t)}-${f2(fr[N - 1].t)}); slip ratios ${srOk ? 'recorded' : 'NOT recorded'}`);
out.push(`end\t${endEv ? `${endEv.info.replace('reason=', '')} at t ${f2(endEv.t)}` : `no end event; last frame t ${f2(fr[N - 1].t)}`}`);
out.push(`laps completed\t${laps.length}${laps.length ? ` (${laps.map(f2).join(', ')} s)` : ''}`);
out.push(`best lap s\t${laps.length ? f2(Math.min(...laps)) : 'na (no lap)'}`);
out.push(`lap 2 s\t${laps.length >= 2 ? f2(laps[1]) : 'na'}`);
out.push(`distance before first off, m\t${firstOff ? `${fwd(fr[i0].r, fr[firstOff.i].r)} (row ${fr[i0].r} -> row ${fr[firstOff.i].r}; ${firstOff.why}, ${f1(fr[firstOff.i].kmh)} km/h)` : `no off (reached ${reach} m)`}`);
out.push(`distance reached on the first pass, m\t${reach} (row ${reachRow})`);
out.push(`put-backs\t${putbacks.length}${putbacks.length ? ' (rows ' + putbacks.map(i => fr[i].r).join(', ') + ')' : ''}`);
out.push(`stalls after the start, collision events\t${stalls}, ${colls}`);
out.push(`worst slide |beta|, first pass\t${f1(slide.v)} deg at row ${slide.row}`);
out.push(`front lock frames (a loaded front, sr <= -0.30), first pass\t${srOk ? `${lockF} of ${lockN}` : 'na: no slip ratio in this record'}`);
out.push(`jump passes\t${passes.length}`);
for (const p of passes) out.push(`  jump ${p.jump}\ttake-off ${f1(p.toKmh)} km/h at row ${p.toRow}; flight ${f2(p.flight)} s; ` + (p.tdRow === undefined ? 'no touchdown in the record' :
  `first wheel loaded at row ${f1(p.tdRow)} = ${f1(p.pastTop)} m past the top (${p.landed}); km/h lost in 1.0 s ${f1(p.lost)}; max |roll| in 2.0 s ${f1(p.maxRoll)}${p.tumble ? ' TUMBLE' : ''}; collider frames in 0.2 s ${p.collAtTd}`));
const jr = JUMPS.filter(j => passes.every(p => p.jump !== `${j.first}-${j.last}`) && fwd(fr[i0].r, j.lip) <= reach);
out.push(`profile jumps passed with no flight read\t${jr.length ? jr.map(j => `${j.first}-${j.last}`).join(', ') : 'none'}`);
out.push(`profile jumps not reached on the first pass\t${JUMPS.filter(j => fwd(fr[i0].r, j.lip) > reach).map(j => `${j.first}-${j.last}`).join(', ') || 'none'}`);
out.push('section (1000 rows)\toffH peak m | median km/h against the profile (ground frames), first pass before the first off');
for (const s of Object.keys(SEC).map(Number).sort((a, b) => a - b)) out.push(`  s${s} rows ${s * 1000}-${Math.min(NR, s * 1000 + 1000) - 1}\t${f1(SEC[s].off)} | ${f1(med(SEC[s].dv))} (${SEC[s].dv.length} frames)`);
console.log(out.join('\n'));
