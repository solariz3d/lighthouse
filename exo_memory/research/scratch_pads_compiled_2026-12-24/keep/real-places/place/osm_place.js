// Measures the place around real circuits from OpenStreetMap outlines.
const fs = require('fs');
const dir = __dirname;
const C = { // south, west, north, east
  Bahrain: [26.022, 50.500, 26.042, 50.522], COTA: [30.124, -97.650, 30.142, -97.628],
  LagunaSeca: [36.580, -121.762, 36.592, -121.744], RoadAmerica: [43.790, -88.002, 43.807, -87.984],
  Barber: [33.526, -86.626, 33.539, -86.610], Suzuka: [34.838, 136.520, 34.852, 136.546],
  Silverstone: [52.062, -1.028, 52.082, -1.006], Portimao: [37.224, -8.638, 37.238, -8.622],
  Mugello: [43.988, 11.362, 44.000, 11.380], Losail: [25.480, 51.444, 25.498, 51.462],
  WillowSprings: [34.866, -118.272, 34.884, -118.252], Bathurst: [-33.446, 149.550, -33.436, 149.566],
  UtahMiller: [40.572, -112.386, 40.590, -112.362], Zandvoort: [52.384, 4.536, 52.394, 4.552],
};
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function get(name, b) {
  const f = `${dir}/${name}.json`;
  if (fs.existsSync(f)) return JSON.parse(fs.readFileSync(f));
  const bb = b.join(',');
  const q = `[out:json][timeout:60];(way[building](${bb});way[highway=raceway](${bb});way[tunnel][highway](${bb});way[bridge][highway](${bb});way[amenity=parking](${bb}););out tags geom;`;
  for (const host of ['https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter']) {
    try {
      const r = await fetch(host, { method: 'POST', body: 'data=' + encodeURIComponent(q), headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'site-plan-study/1.0' }, signal: AbortSignal.timeout(70000) });
      if (!r.ok) { console.log(name, host, r.status); await sleep(5000); continue; }
      const t = await r.text(); const j = JSON.parse(t); fs.writeFileSync(f, t); await sleep(2500); return j;
    } catch (e) { console.log(name, host, e.message); }
  }
  return null;
}
const segD = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy; let t = L ? ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L : 0; t = Math.max(0, Math.min(1, t)); return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); };
const area = P => Math.abs(P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2);
function box(P) { let best = null; for (let i = 0; i < P.length - 1; i++) { const a = Math.atan2(P[i + 1][1] - P[i][1], P[i + 1][0] - P[i][0]); const c = Math.cos(a), s = Math.sin(a); const u = P.map(p => p[0] * c + p[1] * s), v = P.map(p => -p[0] * s + p[1] * c); const w = Math.max(...u) - Math.min(...u), h = Math.max(...v) - Math.min(...v); if (!best || w * h < best[0] * best[1]) best = [w, h]; } return best.sort((a, b) => b - a); }
(async () => {
  for (const [name, b] of Object.entries(C)) {
    const j = await get(name, b); if (!j) { console.log('##', name, 'NO DATA'); continue; }
    const la = (b[0] + b[2]) / 2, k = 111320 * Math.cos(la * Math.PI / 180);
    const xy = w => w.geometry.map(g => [(g.lon - b[1]) * k, (g.lat - b[0]) * 111320]);
    const pit = w => /pit/i.test((w.tags.name || '') + (w.tags.service || '') + (w.tags.raceway || ''));
    const R = j.elements.filter(e => e.tags?.highway === 'raceway');
    const track = R.filter(w => !pit(w)).map(xy), pits = R.filter(pit).map(xy);
    const D = (P, L) => { let mn = 1e9, mx = 0; for (const p of P) { let d = 1e9; for (const l of L) for (let i = 0; i < l.length - 1; i++) d = Math.min(d, segD(p, l[i], l[i + 1])); mn = Math.min(mn, d); mx = Math.max(mx, d); } return [mn, mx]; };
    console.log('##', name, 'raceway ways', track.length, 'pit ways', pits.length);
    const rows = [];
    for (const w of j.elements.filter(e => e.tags?.building)) {
      const P = xy(w), A = area(P), B = box(P); if (A < 500) continue; const d = D(P, track); if (d[0] > 220) continue;
      const dp = pits.length ? D(P, pits) : [NaN, NaN];
      rows.push([d[0], `  ${(w.tags.name || '-').slice(0, 34).padEnd(34)} ${w.tags.building.slice(0, 12).padEnd(12)} ${B[0].toFixed(0)}x${B[1].toFixed(0)} m lv${w.tags['building:levels'] || '?'} h${w.tags.height || '?'} track ${d[0].toFixed(0)}..${d[1].toFixed(0)} pit ${dp[0].toFixed(0)}..${dp[1].toFixed(0)}`, A]);
    }
    rows.sort((a, c) => c[2] - a[2]).slice(0, 14).forEach(r => console.log(r[1]));
    const pk = j.elements.filter(e => e.tags?.amenity === 'parking'); console.log('  parking polygons', pk.length, 'total ha', (pk.reduce((s, w) => s + area(xy(w)), 0) / 1e4).toFixed(1));
    for (const w of j.elements.filter(e => e.tags?.highway && e.tags.highway !== 'raceway' && (e.tags.tunnel || e.tags.bridge))) { const P = xy(w); let L = 0; for (let i = 1; i < P.length; i++) L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (D(P, track)[0] < 25) console.log(`  ${w.tags.tunnel ? 'TUNNEL' : 'BRIDGE'} ${w.tags.highway} ${L.toFixed(0)} m ${w.tags.name || ''} maxheight ${w.tags.maxheight || '?'} width ${w.tags.width || '?'}`); }
  }
})();
