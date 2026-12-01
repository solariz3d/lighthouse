// cut683.js (pane B, D683 read, item 3): what he would see across the road's edge, from the EXPORTED mesh. A fixture (not his) exported through the branch's own shell
// and exporter at several apron settings; every mesh of the kn5 cut by the plane across the road at one station (normal = the path's tangent there), drawn side by
// side as an SVG (lateral metres from the centreline, height metres from the road), and the thickness under the apron's outer lip measured off the cut:
//   lip = the outermost point of the apron's top (1ROAD_APRON_), below it the lowest skin point (UNDERSKIN_) at the same lateral place.
//   node cut683.js <tree> <fixture.t180track> <s metres> <out.svg> <out.json>
'use strict';
const fs = require('fs'), path = require('path'), os = require('os');
try { os.setPriority(0, os.constants.priority.PRIORITY_BELOW_NORMAL); } catch (e) { /* */ }
const [T, F, S, OSVG, OJ] = process.argv.slice(2), R = (p) => require(path.join(T, p));
const D = R('src/core/document.js'), { createCoreShell } = R('app/core/coreshell.js'), { makeExporter } = R('app/export/export.js'), { resolveDoc } = R('app/core/overlapjob.js');
const P = R('src/geom/path.js'), { readScene } = R('src/lookmatch/kn5scene.js');
const SETS = [['default (2 m, 25°, 1.5 m)', null], ["A's U1 (0.86 m, 0°, 1.2 m)", [0.86, 0, 1.2]], ['2 m, 0°, 1.2 m', [2, 0, 1.2]], ['his: flat, deeper (2 m, 0°, 3 m)', [2, 0, 3]], ['the far end: 2 m, 30°, 1.5 m', [2, 30, 1.5]]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const yAt0 = (gs, x, f) => { let y = null; for (const g of gs) { const [a, b] = [g[1], g[2]]; const lo = Math.min(a[0], b[0]) - 1e-6, hi = Math.max(a[0], b[0]) + 1e-6; if (x < lo || x > hi) continue; const yy = Math.abs(b[0] - a[0]) < 1e-9 ? f(a[1], b[1]) : a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); y = y == null ? yy : f(y, yy); } return y; };
const cls = (name) => { const m = /^(\d?[A-Z]+_?[A-Z]*_?)/.exec(name); return m ? m[1] : name.slice(0, 6); };
(async () => {
  const ex = await makeExporter(async (rel) => fs.readFileSync(path.join(T, rel), 'utf8'));
  const base = D.parse(fs.readFileSync(F, 'utf8')), r = resolveDoc(base);
  const path0 = P.buildPath(r.segments, { start: r.start, closed: r.closed }), smp = path0.samples.reduce((b, x) => (Math.abs(x.s - Number(S)) < Math.abs(b.s - Number(S)) ? x : b));
  // CUT_WORLD=1: the cut drawn on world axes (across = the road's lateral with its vertical part removed, up = world up) instead of the road's own frame (L, U)
  const WORLD = process.env.CUT_WORLD === '1', Lh = (() => { const v = [smp.L[0], 0, smp.L[2]], n = Math.hypot(v[0], v[2]); return [v[0] / n, 0, v[2] / n]; })();
  const AX = WORLD ? [Lh, [0, 1, 0]] : [smp.L, smp.U];
  const out = { station: smp.s, roll: smp.roll, grade: smp.grade, world: WORLD, leftIsHigh: smp.L[1] > 0, Ly: smp.L[1], sets: [] };
  for (const [label, v] of SETS) {
    const doc = v ? D.setUndersideDepth(D.setEdgeApronSlope(D.setEdgeApron(base, v[0]), v[1]), v[2]) : base;
    const sh = await createCoreShell({ autosaveMs: 0, exporter: ex }); sh.adopt(doc);
    let res; try { res = sh.buildExport(doc.closed ? {} : { test: true }); } catch (e) { out.sets.push({ label, refused: `${e.code || e.name}: ${String(e.message).slice(0, 120)}` }); continue; }
    const kn = res.folders.flatMap((fo) => fo.files).find((x) => /\.kn5$/i.test(x.path));
    const sc = readScene(Buffer.from(kn.bytes.buffer ? new Uint8Array(kn.bytes.buffer, kn.bytes.byteOffset, kn.bytes.byteLength) : kn.bytes));
    // the kn5's frame against the path's: try x as is and x mirrored, keep the one whose road vertices sit at the station
    const near = (fx) => { let best = Infinity; for (const m of sc.meshes) { if (!/ROAD/.test(m.name)) continue; for (let i = 0; i < m.pos.length; i += 3) { const d = Math.hypot(fx * m.pos[i] - smp.pos[0], m.pos[i + 1] - smp.pos[1], m.pos[i + 2] - smp.pos[2]); if (d < best) best = d; } } return best; };
    const fx = near(1) <= near(-1) ? 1 : -1;
    const segs = [];
    for (const m of sc.meshes) {
      const c = cls(m.name), V = (i) => [fx * m.pos[i * 3], m.pos[i * 3 + 1], m.pos[i * 3 + 2]];
      for (let t = 0; t < m.idx.length; t += 3) {
        const p = [V(m.idx[t]), V(m.idx[t + 1]), V(m.idx[t + 2])], d = p.map((q) => dot(sub(q, smp.pos), smp.T));
        if ((d[0] > 0 && d[1] > 0 && d[2] > 0) || (d[0] < 0 && d[1] < 0 && d[2] < 0)) continue;
        const pts = [];
        for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) if ((d[a] <= 0) !== (d[b] <= 0)) { const k = d[a] / (d[a] - d[b]), q = [0, 1, 2].map((j) => p[a][j] + k * (p[b][j] - p[a][j])), w = sub(q, smp.pos); pts.push([dot(w, AX[0]), dot(w, AX[1])]); }
        if (pts.length === 2 && Math.hypot(pts[0][0] - pts[1][0], pts[0][1] - pts[1][1]) < 40) segs.push([c, pts[0], pts[1]]);
      }
    }
    // keep one side (the side with the larger lateral spread is the same either way: take the left, L > 0)
    const side = segs.filter((g) => g[1][0] > 0 && g[2][0] > 0);
    const apron = side.filter((g) => g[0].startsWith('1ROAD_APRON')), skin = side.filter((g) => g[0].startsWith('UNDERSKIN'));
    const lipX = apron.length ? Math.max(...apron.flatMap((g) => [g[1][0], g[2][0]])) : null;
    const yAt = (gs, x, f) => { let y = null; for (const g of gs) { const [a, b] = [g[1], g[2]]; const lo = Math.min(a[0], b[0]) - 1e-6, hi = Math.max(a[0], b[0]) + 1e-6; if (x < lo || x > hi) continue; const yy = Math.abs(b[0] - a[0]) < 1e-9 ? f(a[1], b[1]) : a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); y = y == null ? yy : f(y, yy); } return y; };
    const xs = lipX == null ? null : lipX - 0.01;
    const lipTop = xs == null ? null : yAt(apron, xs, Math.max), lipBottom = xs == null ? null : yAt(skin, xs, Math.min);
    const classes = {}; for (const g of side) classes[g[0]] = (classes[g[0]] || 0) + 1;
    out.sets.push({ label, fields: { w: doc.edgeApronM, slope: doc.edgeApronSlopeDeg, depth: doc.undersideDepthM }, mirror: fx, nearRoadM: Math.min(near(1), near(-1)), classes, lipX, lipTop, lipBottom, thickAtLip: lipTop != null && lipBottom != null ? lipTop - lipBottom : null, segs: side });
  }
  // the profile across: at each lateral place from 3 m inside the road's edge to the lip, the top (highest point of any mesh) and the skin's lowest point, height from the road's top at the edge
  for (const st of out.sets) { if (st.refused) continue; const ap = st.segs.filter((g) => g[0].startsWith('1ROAD_APRON')), sk = st.segs.filter((g) => g[0].startsWith('UNDERSKIN'));
    const edgeX = Math.min(...ap.flatMap((g) => [g[1][0], g[2][0]])), y0 = yAt0(st.segs, edgeX - 0.01, Math.max); st.edgeX = edgeX; st.roadTop = y0; st.profile = [];
    for (const dx of [-3, -2, -1, -0.5, -0.01, 0.01, 0.25, 0.5, 0.75, 1, 1.5, 1.99]) { const x = edgeX + dx; if (x > st.lipX) continue; const top = yAt0(st.segs, x, Math.max), bot = yAt0(sk, x, Math.min); st.profile.push([dx, top == null ? null : +(top - y0).toFixed(3), bot == null ? null : +(bot - y0).toFixed(3), top != null && bot != null ? +(top - bot).toFixed(3) : null]); } }
  fs.writeFileSync(OJ, JSON.stringify(out.sets.map((x) => ({ ...x, segs: undefined })).concat([{ station: out.station, roll: out.roll, world: out.world, leftIsHigh: out.leftIsHigh, Ly: out.Ly }]), null, 1));
  // the picture: four panels, 1 m = 60 px, from 2 m inside the road edge to past the apron, the same scale in each
  const COL = { '1ROAD_APRON': '#c98a2b', UNDERSKIN: '#3f6fb5', APRONSIDE: '#7a4fa3', '1ROAD': '#444', ROAD: '#444' };
  const colour = (c) => { for (const k of Object.keys(COL)) if (c.startsWith(k)) return COL[k]; return '#999'; };
  // the same scale in each panel: 1 m = PX px, from 3 m inside the road's edge to 2.6 m outside it, from 0.6 m above the road's top at the edge to 4 m below
  const PX = 80, PW = Math.round(5.6 * PX), PH = Math.round(4.6 * PX) + 40, Y0 = 34 + 0.6 * PX;
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${PW * 2 + 30}" height="${PH * Math.ceil(SETS.length / 2) + 50}" font-family="sans-serif" font-size="13"><rect width="100%" height="100%" fill="#fff"/>`;
  svg += `<text x="10" y="20" font-size="14">D683 item 3: a cut across the road's left edge at s ${Math.round(out.station)} m of ${process.env.CUT_WHAT || 'a bowl fixture (a cupped road, no roll)'}, from the kn5 the branch (0dfbee3) exports. 1 m = ${PX} px.</text>`;
  out.sets.forEach((st, k) => {
    const ox = 10 + (k % 2) * (PW + 10), oy = 32 + Math.floor(k / 2) * (PH + 10);
    svg += `<defs><clipPath id="c${k}"><rect width="${PW}" height="${PH}"/></clipPath></defs><g transform="translate(${ox},${oy})"><rect width="${PW}" height="${PH}" fill="#fafafa" stroke="#ccc"/><text x="8" y="18" font-weight="bold">${st.label}</text>`;
    if (st.refused) { svg += `<text x="8" y="40">refused: ${st.refused.replace(/[<&>]/g, '')}</text></g>`; return; }
    const edgeX = st.edgeX, y0 = st.roadTop;
    const mx = (x) => (x - (edgeX - 3)) * PX, my = (y) => Y0 - (y - y0) * PX;
    svg += `<g clip-path="url(#c${k})"><line x1="0" x2="${PW}" y1="${my(y0)}" y2="${my(y0)}" stroke="#ddd" stroke-dasharray="4 4"/><line x1="${mx(edgeX)}" x2="${mx(edgeX)}" y1="24" y2="${PH - 24}" stroke="#ddd" stroke-dasharray="4 4"/>`;
    for (const g of st.segs) { const a = [mx(g[1][0]), my(g[1][1])], b = [mx(g[2][0]), my(g[2][1])]; if (Math.max(a[0], b[0]) < -50 || Math.min(a[0], b[0]) > PW + 50) continue; svg += `<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="${colour(g[0])}" stroke-width="2.5"/>`; }
    const atEdge = st.profile.find((p) => p[0] === -0.01);
    if (atEdge && atEdge[3] != null) { const x = mx(edgeX) - 10; svg += `<line x1="${x}" x2="${x}" y1="${my(y0 + atEdge[1])}" y2="${my(y0 + atEdge[2])}" stroke="#c00" stroke-width="1.5"/><text x="${x - 6}" y="${(my(y0 + atEdge[1]) + my(y0 + atEdge[2])) / 2 + 4}" fill="#c00" text-anchor="end">${atEdge[3].toFixed(2)} m under the road's edge</text>`; }
    svg += `<text x="${mx(edgeX) + 4}" y="${PH - 30}" fill="#888">road's edge</text></g>`;
    svg += `<text x="8" y="${PH - 10}" fill="#555">road grey, apron orange, underside skin blue; the skin closes onto the apron's outer lip in every panel</text></g>`;
  });
  svg += '</svg>';
  fs.writeFileSync(OSVG, svg);
  for (const st of out.sets) console.log(JSON.stringify({ label: st.label, refused: st.refused, fields: st.fields, mirror: st.mirror, nearRoadM: st.nearRoadM && +st.nearRoadM.toFixed(3), classes: st.classes, lipX: st.lipX && +st.lipX.toFixed(3), lipTop: st.lipTop && +st.lipTop.toFixed(3), lipBottom: st.lipBottom && +st.lipBottom.toFixed(3), thickAtLip: st.thickAtLip && +st.thickAtLip.toFixed(3), edgeX: st.edgeX && +st.edgeX.toFixed(3), profile_dx_top_skin_thick: st.profile }));
})().catch((e) => { console.error(e); process.exit(1); });
