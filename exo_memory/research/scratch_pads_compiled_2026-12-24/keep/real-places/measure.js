// Measures race circuits from open centreline data. node measure.js lines | elev | table
const fs = require('fs'), path = require('path');
const D = path.join(__dirname, 'data'), OUT = path.join(__dirname, 'out');
fs.mkdirSync(OUT, { recursive: true });
const mode = process.argv[2];
const hyp = Math.hypot;
const proj = (ll, o) => ll.map(([lo, la]) => [(lo - o[0]) * 111320 * Math.cos(o[1] * Math.PI / 180), (la - o[1]) * 110950]);
const len = p => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + hyp(b[0] - a[0], b[1] - a[1]); }, 0);

// closed Catmull-Rom (centripetal) then even resample
function resample(p, step, extra) {
  const n = p.length, dense = [];
  for (let i = 0; i < n; i++) {
    const P = [p[(i - 1 + n) % n], p[i], p[(i + 1) % n], p[(i + 2) % n]];
    const t = [0]; for (let k = 1; k < 4; k++) t[k] = t[k - 1] + Math.max(1e-3, Math.sqrt(hyp(P[k][0] - P[k - 1][0], P[k][1] - P[k - 1][1])));
    const L = hyp(P[2][0] - P[1][0], P[2][1] - P[1][1]), m = Math.max(1, Math.ceil(L));
    for (let j = 0; j < m; j++) {
      const u = t[1] + (t[2] - t[1]) * j / m, mix = (a, b, ta, tb) => a.map((v, d) => v * (tb - u) / (tb - ta) + b[d] * (u - ta) / (tb - ta));
      const A1 = mix(P[0], P[1], t[0], t[1]), A2 = mix(P[1], P[2], t[1], t[2]), A3 = mix(P[2], P[3], t[2], t[3]);
      const B1 = mix(A1, A2, t[0], t[2]), B2 = mix(A2, A3, t[1], t[3]);
      const c = mix(B1, B2, t[1], t[2]);
      if (extra) { const w = extra[i], x = extra[(i + 1) % n]; c.push(w + (x - w) * j / m); }
      dense.push(c);
    }
  }
  const T = len(dense), N = Math.round(T / step), ds = T / N, out = []; let acc = 0, k = 0;
  for (let i = 0; i < dense.length && k < N; i++) {
    const a = dense[i], b = dense[(i + 1) % dense.length], l = hyp(b[0] - a[0], b[1] - a[1]);
    while (k < N && k * ds <= acc + l) { const f = l ? (k * ds - acc) / l : 0; out.push(a.map((v, d) => v + (b[d] - v) * f)); k++; }
    acc += l;
  }
  return { p: out, ds, T };
}
const gauss = (a, s) => { const n = a.length, r = Math.ceil(3 * s); return a.map((_, i) => { let q = 0, w = 0; for (let j = -r; j <= r; j++) { const g = Math.exp(-j * j / (2 * s * s)); q += g * a[(i + j + n * 9) % n]; w += g; } return q / w; }); };

function loadAll() {
  const T = {};
  for (const f of fs.readdirSync(D + '/tum/tracks')) {
    const r = fs.readFileSync(D + '/tum/tracks/' + f, 'utf8').trim().split('\n').slice(1).map(l => l.split(',').map(Number));
    T['tum:' + f.replace('.csv', '')] = { src: 'TUM', p: r.map(x => [x[0], x[1]]), w: r.map(x => x[2] + x[3]) };
  }
  for (const f of fs.readdirSync(D + '/f1/circuits')) {
    const g = JSON.parse(fs.readFileSync(D + '/f1/circuits/' + f)).features[0]; let c = g.geometry.coordinates.map(x => [x[0], x[1]]);
    const a = c[0], b = c[c.length - 1]; if (hyp(a[0] - b[0], a[1] - b[1]) < 1e-5) c.pop();
    T['f1:' + g.properties.Name] = { src: 'F1geo', ll: c, p: proj(c, c[0]), official: g.properties.length };
  }
  const osm = ['all','r3'].flatMap(f => JSON.parse(fs.readFileSync(D + '/osm/' + f + '.json')).elements), bat = JSON.parse(fs.readFileSync(D + '/osm/b5.json')).elements;
  const S = [['Laguna Seca', 36.5841, -121.7534, 3602], ['Bathurst', -33.448, 149.555, 6213, 1], ['Brands Hatch OSM', 51.3568, .2605, 3916], ['Road Atlanta', 34.147, -83.815, 4088],
  ['Watkins Glen OSM', 42.337, -76.927, 5430], ['VIR Full', 36.56, -79.206, 5263], ['Barber', 33.532, -86.619, 3830], ['Road America', 43.798, -87.995, 6515], ['Sonoma', 38.161, -122.455, 4060],
  ['Phillip Island', -38.502, 145.233, 4445], ['Nordschleife', 50.356, 6.966, 20832], ['Willow Springs', 34.873, -118.264, 4023], ['Mosport', 44.054, -78.676, 3957], ['Brno', 49.203, 16.444, 5403], ['Charade 1989', 45.747, 3.039, 3975]];
  for (const [nm, la, lo, L, b] of S) {
    const ways = (b ? bat : osm).filter(w => w.geometry && Math.abs(w.bounds.minlat - la) < .09 && Math.abs(w.bounds.minlon - lo) < .12)
      .filter(w => !/pit ?(lane|exit|entry|road)|kart|rally|boxen|drag|lane|gocart|Boardwalk|Place|Street|Brock Av|\d(st|nd|rd|th) |Drive|Havannah|Sprint|Müllen|Schumacher|Kurzan|Horse Thief|Streets of|Speedway|Balcony|Walt/i.test(w.tags?.name || '') && w.tags.highway !== 'footway' && w.tags.highway !== 'service');
    const r = loop(ways, L, [lo, la]);
    if (!r) { console.log('NO LOOP', nm, ways.length); continue; }
    T['osm:' + nm] = { src: 'OSM', ll: r.ll, p: proj(r.ll, [lo, la]), official: L };
  }
  return T;
}
// find the directed closed loop whose length is nearest the official one
function loop(ways, L, o) {
  const key = g => g.lat.toFixed(7) + ',' + g.lon.toFixed(7), cnt = {};
  for (const w of ways) { w.geometry.forEach((g, i) => { cnt[key(g)] = (cnt[key(g)] || 0) + (i && i < w.geometry.length - 1 ? 1 : 2); }); }
  const adj = {}, add = s => { const l = proj(s.map(g => [g.lon, g.lat]), o); let d = 0; for (let i = 1; i < l.length; i++) d += hyp(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]); (adj[key(s[0])] ||= []).push({ s, d, to: key(s[s.length - 1]) }); };
  for (const w of ways) {
    let g = w.geometry; const ow = w.tags.oneway; if (ow === '-1') g = g.slice().reverse();
    let st = 0; for (let i = 1; i < g.length; i++) if (i === g.length - 1 || cnt[key(g[i])] > 1) { const s = g.slice(st, i + 1); add(s); if (ow !== 'yes' && ow !== '-1') add(s.slice().reverse()); st = i; }
  }
  let best = null, steps = 0;
  for (const start of Object.keys(adj)) {
    let budget = 60000; const seen = new Set([start]), path = [];
    const go = (k, d) => {
      if (budget-- < 0 || d > L * 1.06) return;
      for (const e of adj[k] || []) {
        if (e.to === start && (path.length > 1 || e.d > 1500)) { const T = d + e.d, er = Math.abs(T - L); if (!best || er < best.er) best = { er, T, segs: [...path, e] }; continue; }
        if (seen.has(e.to)) continue; seen.add(e.to); path.push(e); go(e.to, d + e.d); path.pop(); seen.delete(e.to);
      }
    }; go(start, 0); if (best && best.er < L * .006) break; if (++steps > 400) break;
  }
  if (!best || best.er > L * .06) return null;
  const ll = []; for (const e of best.segs) e.s.slice(0, -1).forEach(g => ll.push([g.lon, g.lat])); return { ll };
}

const T = loadAll(), safe = n => n.replace(/[^\w]+/g, '_');
if (mode === 'lines') for (const [n, t] of Object.entries(T)) console.log(n, t.p.length, len(t.p).toFixed(0), t.official || '');

if (mode === 'elev') (async () => {
  let req = 0;
  for (const [n, t] of Object.entries(T)) {
    if (!t.ll) continue; const f = D + '/elev_' + safe(n) + '.json'; if (fs.existsSync(f)) continue;
    const o = t.ll[0], r = resample(t.p, /Willow|Laguna|Atlanta|VIR|Road_?.?America|Sonoma|Barber/.test(n) ? 20 : /Nordsch/.test(n) ? 25 : 50), org = t.src === 'OSM' ? null : o;
    // back to lat/lon using the same origin used by proj
    const O = org || originOf(n), pts = r.p.map(q => [O[0] + q[0] / (111320 * Math.cos(O[1] * Math.PI / 180)), O[1] + q[1] / 110950]);
    const la = pts[0][1], lo = pts[0][0], ds = lo < -60 && la > 25 && !/Mosport|Gilles/.test(n) ? 'ned10m' : lo > -12 && lo < 35 && la > 36 && !/Monaco/.test(n) ? 'eudem25m' : 'srtm30m';
    const z = [];
    for (let i = 0; i < pts.length; i += 100) {
      const body = pts.slice(i, i + 100).map(q => q[1].toFixed(6) + ',' + q[0].toFixed(6)).join('|');
      const x = await fetch('https://api.opentopodata.org/v1/' + ds, { method: 'POST', headers: { 'Content-Type': 'application/json', 'User-Agent': 'generic-client' }, body: JSON.stringify({ locations: body }) });
      const j = await x.json(); if (!j.results) { console.log(n, x.status, j.error); break; } j.results.forEach(q => z.push(q.elevation)); req++;
      await new Promise(s => setTimeout(s, 1100));
    }
    if (z.length === pts.length && z.every(v => v !== null)) fs.writeFileSync(f, JSON.stringify({ ds, step: r.ds, z })); else console.log('gap', n, z.length, pts.length);
  }
  console.log('requests', req);
})();
function originOf(n) { return { 'Laguna Seca': [-121.7534, 36.5841], 'Bathurst': [149.555, -33.448], 'Brands Hatch OSM': [.2605, 51.3568], 'Road Atlanta': [-83.815, 34.147], 'Watkins Glen OSM': [-76.927, 42.337], 'VIR Full': [-79.206, 36.56], 'Barber': [-86.619, 33.532], 'Road America': [-87.995, 43.798], 'Sonoma': [-122.455, 38.161], 'Phillip Island': [145.233, -38.502], 'Nordschleife': [6.966, 50.356], 'Willow Springs': [-118.264, 34.873], 'Mosport': [-78.676, 44.054], 'Brno': [16.444, 49.203], 'Charade 1989': [3.039, 45.747] }[n.slice(4)]; }

if (mode === 'table') {
  const rows = [], corners = {};
  for (const [n, t] of Object.entries(T)) {
    const r = resample(t.p, 5, t.w), N = r.p.length, ds = r.ds;
    // light smoothing of position (sigma 7.5 m), then curvature from heading over 10 m
    const X = gauss(r.p.map(q => q[0]), 1.5), Y = gauss(r.p.map(q => q[1]), 1.5), W = t.w ? r.p.map(q => q[2]) : null;
    const h = X.map((_, i) => Math.atan2(Y[(i + 1) % N] - Y[i], X[(i + 1) % N] - X[i]));
    const k = gauss(h.map((a, i) => { let d = a - h[(i - 1 + N) % N]; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d / ds; }), 1);
    // corners: same-sign runs with radius < 400 m that turn 12 deg or more; same-way gaps under 25 m are one corner
    const s = k.map(v => Math.abs(v) > 1 / 400 ? Math.sign(v) : 0); let st = s.findIndex((v, i) => v === 0 && s[(i + 1) % N] !== 0) + 1;
    let runs = []; for (let i = 0; i < N;) { const a = s[(st + i) % N]; let j = i; while (j < N && s[(st + j) % N] === a) j++; if (a) runs.push({ a: st + i, b: st + j - 1, d: a }); i = j; }
    const m = []; for (const q of runs) { const l = m[m.length - 1]; if (l && l.d === q.d && (q.a - l.b) * ds < 25) l.b = q.b; else m.push(q); }
    const C = m.map(q => { let ang = 0, kmax = 0, at = 0, w = []; for (let i = q.a; i <= q.b; i++) { const v = k[i % N]; ang += v * ds; if (Math.abs(v) > kmax) { kmax = Math.abs(v); at = i; } if (W) w.push(W[i % N]); }
      const L = (q.b - q.a + 1) * ds; return { a: q.a, b: q.b, d: q.d > 0 ? 'L' : 'R', ang: Math.abs(ang) * 57.2958, R: 1 / kmax, Rm: L / Math.abs(ang), L, apex: (at - q.a) / (q.b - q.a + 1), w: W ? W[at % N] : null }; }).filter(c => c.ang >= 12);
    C.forEach((c, i) => { const p = C[(i - 1 + C.length) % C.length]; c.before = (((c.a - p.b) % N + N) % N) * ds; c.x = X[(c.a) % N]; });
    const big = C.reduce((a, c) => c.before > a.before ? c : a, C[0]);
    // longest run into a real braking corner (min radius under 60 m)
    const slow = C.filter(c => c.R < 60).sort((a, b) => b.before - a.before)[0];
    const inC = new Set(); C.forEach(c => { for (let i = c.a; i <= c.b; i++) inC.add(i % N); });
    let area = 0; for (let i = 0; i < N; i++) area += X[i] * Y[(i + 1) % N] - X[(i + 1) % N] * Y[i];
    let box = null; for (let a = 0; a < 180; a += 2) { const c = Math.cos(a / 57.2958), z = Math.sin(a / 57.2958); let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9; for (let i = 0; i < N; i++) { const u = X[i] * c + Y[i] * z, v = -X[i] * z + Y[i] * c; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); } const A = (u1 - u0) * (v1 - v0); if (!box || A < box.A) box = { A, l: Math.max(u1 - u0, v1 - v0), s: Math.min(u1 - u0, v1 - v0) }; }
    const pct = f => 100 * k.filter(f).length / N, R = v => 1 / Math.abs(v);
    let el = {}; const f = D + '/elev_' + safe(n) + '.json';
    if (fs.existsSync(f)) { const e = JSON.parse(fs.readFileSync(f)), z = gauss(e.z, 1), q = Math.round(200 / e.step); let up = 0, dn = 0, cl = 0; z.forEach((v, i) => { const g = (z[(i + q) % z.length] - v) / (q * e.step) * 100; up = Math.max(up, g); dn = Math.min(dn, g); cl += Math.max(0, z[(i + 1) % z.length] - v); }); el = { rng: Math.max(...z) - Math.min(...z), up, dn, cl, ds: e.ds }; }
    const cw = C.filter(c => c.w).map(c => c.w), sw = W ? W.filter((_, i) => !inC.has(i)) : [], med = a => a.length ? a.slice().sort((x, y) => x - y)[a.length >> 1] : null;
    rows.push({ n, src: t.src, L: r.T, off: t.official, nC: C.length, l: C.filter(c => c.d === 'L').length, r: C.filter(c => c.d === 'R').length, hair: C.filter(c => c.R < 25).length, slow: C.filter(c => c.R >= 25 && c.R < 60).length, med: C.filter(c => c.R >= 60 && c.R < 130).length, fast: C.filter(c => c.R >= 130).length, big: big.before, slowRun: slow?.before, slowR: slow?.R, slowA: slow?.ang, straight: 100 - 100 * inC.size / N, p60: pct(v => R(v) < 60), p150: pct(v => R(v) >= 60 && R(v) < 150), p400: pct(v => R(v) >= 150 && R(v) < 400), ws: med(sw), wc: med(cw), wmin: W ? Math.min(...W) : null, wmax: W ? Math.max(...W) : null, bl: box.l, bs: box.s, ccw: area > 0, turn: C.reduce((a, c) => a + c.ang, 0), ...el });
    corners[n] = C.map((c, i) => ({ i: i + 1, at: Math.round((c.a % N) * ds), d: c.d, ang: Math.round(c.ang), Rmin: Math.round(c.R), Rmean: Math.round(c.Rm), len: Math.round(c.L), apex: +c.apex.toFixed(2), before: Math.round(c.before), w: c.w && +c.w.toFixed(1) }));
  }
  fs.writeFileSync(OUT + '/rows.json', JSON.stringify(rows)); fs.writeFileSync(OUT + '/corners.json', JSON.stringify(corners));
  const f = (v, d = 0) => v == null ? '-' : v.toFixed(d);
  const md = ['| circuit | src | length m (official) | corners L+R | hairpin <25 / slow 25-60 / medium 60-130 / fast 130-400 | longest run m | longest run into R<60 (R, angle) | straight % | R<60 / 60-150 / 150-400 % of lap | width straight / corner / min-max | box m | way round as drawn | height range | steepest 200 m up / down % | total climb |', '|' + '---|'.repeat(15)];
  for (const x of rows) md.push(`| ${x.n} | ${x.src} | ${f(x.L)} (${x.off || '-'}) | ${x.nC} (${x.l}+${x.r}) | ${x.hair}/${x.slow}/${x.med}/${x.fast} | ${f(x.big)} | ${f(x.slowRun)} (${f(x.slowR)}, ${f(x.slowA)}°) | ${f(x.straight)} | ${f(x.p60)}/${f(x.p150)}/${f(x.p400)} | ${x.ws ? f(x.ws, 1) + ' / ' + f(x.wc, 1) + ' / ' + f(x.wmin, 1) + '-' + f(x.wmax, 1) : '-'} | ${f(x.bl)}x${f(x.bs)} | ${x.ccw ? 'anti' : 'clock'} | ${f(x.rng)} | ${f(x.up, 1)} / ${f(x.dn, 1)} | ${f(x.cl)} |`);
  fs.writeFileSync(OUT + '/table.md', md.join('\n')); console.log(md.join('\n'));
  const q = (key, set) => { const a = set.map(x => x[key]).filter(v => v != null).sort((x, y) => x - y); return key + ' ' + [.1, .25, .5, .75, .9].map(p => a[Math.floor(p * (a.length - 1))].toFixed(1)).join(' '); };
  console.log('\npercentiles 10 25 50 75 90'); for (const key of ['L', 'nC', 'hair', 'slow', 'med', 'fast', 'big', 'slowRun', 'straight', 'p60', 'p150', 'p400', 'ws', 'wc', 'bl', 'bs', 'rng', 'up', 'dn', 'cl', 'turn']) console.log(q(key, rows));
}
