// paved roads of the desert: where one road's END lies on the middle of another (a T), its angle, and both names
const w = JSON.parse(require('fs').readFileSync('osm.json', 'utf8')).elements.filter((e) => e.geometry && !/_link/.test(e.tags.highway));
const key = (p) => p.lat.toFixed(6) + ',' + p.lon.toFixed(6), at = new Map();
w.forEach((e) => e.geometry.forEach((p, i) => { const k = key(p); if (!at.has(k)) at.set(k, []); at.get(k).push({ e, i }); }));
const dir = (e, i, s) => { const a = e.geometry[i], c = Math.cos(a.lat * Math.PI / 180); let j = i; while (e.geometry[j + s]) { j += s; const b = e.geometry[j], x = (b.lon - a.lon) * c * 111320, y = (b.lat - a.lat) * 111320; if (Math.hypot(x, y) > 25) return Math.atan2(y, x) * 180 / Math.PI; } return null; };
const out = [];
for (const [k, l] of at) { const refs = new Set(l.map((q) => q.e.tags.ref || q.e.tags.name || '?')); if (refs.size < 2) continue;
  const arms = l.flatMap(({ e, i }) => [1, -1].map((s) => ({ n: e.tags.ref || e.tags.name || '?', h: e.tags.highway, one: e.tags.oneway === 'yes', d: dir(e, i, s) }))).filter((a) => a.d !== null);
  if (arms.length < 3 || arms.length > 4) continue; out.push({ k, arms: arms.map((a) => `${a.n}/${a.h}${a.one ? '/1way' : ''}@${Math.round(a.d)}`).join('  ') }); }
console.log(out.length); out.forEach((o) => console.log(o.k, '|', o.arms));
