'use strict';
/* follows.js: IS EVERY VERSION OF A THING MET BY THE NEXT ONE? Read off the written files' own distances. Pure.
 *   followed(files) -> { asked, last, holes: Map thing -> how many, twice: Map thing -> how many }
 * A thing: a mesh's name without its version and number (<thing>_<version>_<number>, as T-180's world is written). A piece and one that follows it, with one middle: the next must begin where this ends; sooner is
 * twice at once, later a hole. With other middles (a wider square) this has to stay till one of the next is there wherever one stands: its end is at least the next one's beginning and how far their middles lie apart.
 * Not asked: _kept pieces, which stand for two versions; what ends for good. A thing with no farther version at its spot counts as a hole although nothing is wrong, so hold the figures against an older map's. */
const NAME = /^(.*?)_(\d+)_\d+$/, OFF = 1.5, SPOT = 0.5, far = (a, b) => Math.hypot(a.at[0] - b.at[0], a.at[1] - b.at[1], a.at[2] - b.at[2]);
function followed(files) {
  const things = new Map(); for (const [f, r] of files) for (const m of r.meshes) { const q = m.drawn && NAME.exec(m.name); if (!q || /^LAND/.test(m.name)) continue; const key = `${q[1]} (${f.replace(/\.kn5$/i, '')})`; if (!things.has(key)) things.set(key, new Map()); const v = things.get(key); if (!v.has(+q[2])) v.set(+q[2], []); v.get(+q[2]).push(m); }
  const out = { asked: 0, last: 0, holes: new Map(), twice: new Map() }, add = (w, k) => w.set(k, (w.get(k) || 0) + 1);
  for (const [key, versions] of things) { const steps = [...versions.keys()].sort((a, b) => a - b); steps.forEach((s, i) => { const later = steps.slice(i + 1).flatMap((k) => versions.get(k)); for (const m of versions.get(s)) {
    if (m.to >= 15000 || !later.length) { out.last++; continue; } out.asked++; if (versions.get(s).some((c) => Math.abs(c.from - m.to) <= OFF && far(m, c) < SPOT)) continue;
    const same = later.filter((c) => far(m, c) < SPOT); if (same.length) { if (!same.some((c) => Math.abs(c.from - m.to) <= OFF)) add(same.some((c) => c.from < m.to) ? out.twice : out.holes, key); } else if (!later.some((c) => c.from + far(m, c) <= m.to + 2)) add(out.holes, key); } }); }
  return out;
}
const told = (r) => { const sum = (w) => [...w.values()].reduce((a, b) => a + b, 0), l = (w) => [...w].sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${n}`).join(', ') || 'none'; return [`versions: ${r.asked} pieces that another follows, ${r.last} that end for good; with nothing after them ${sum(r.holes)}, two at once at one middle ${sum(r.twice)}`, `  nothing after: ${l(r.holes)}`, `  two at once: ${l(r.twice)}`]; };
module.exports = { followed, told };
