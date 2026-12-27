'use strict';
/* anew.js: ONE CHANGED PLACE PUT INTO A WORLD THAT STANDS (standing.js), and places it was opened without. The rest of the world stays.
 *
 *   planOf(root, served, changed) -> { why } or { files, refresh, places, stops }     by the files alone: what has to be read again for these changes. why: it cannot be done, in words
 *   PATCHES            the lines the app's files get as they are served, so that a place can be taken out again. All of them have to have been found (IDS), or nothing is put in anew
 *   IN_PAGE            the page's own part, there before anything of the hub is: window.__anew
 *   versioned(text, file, versions) -> the text with every import of a file that was read again asking for its new version
 *
 * A module is read once by a page and never again under the same address, so what changed is asked for under a new one (?v=3), and so is every module that imports it, up to the places' own
 * index.js. Where that way up leads out of the places (the land, the roads, the hub read the file too), the world has to be opened anew: they would go on with the old one.
 * The rest of a place's own folder is read again with it: some places keep a running dice in a module, and would throw on where the first building of them stopped. */
const fs = require('fs');
const path = require('path').posix;

const AREAS = 'app/home/world/areas/', LOADER = AREAS + 'index.js', STOPS = AREAS + 'stops/index.js';
const isJs = (f) => /\.m?js$/.test(f);
// what a source names of its own neighbours: imports, and files it asks for by their address (a worker, a picture). hard: a loader's own imports, not the ones it makes when a place's turn comes
const NAMES = [/\bfrom\s*(['"])(\.{1,2}\/[^'"\n]+)\1/g, /\bimport\s*(['"])(\.{1,2}\/[^'"\n]+)\1/g], SOFT = [/\bimport\s*\(\s*(['"`])(\.{1,2}\/[^'"`\n]+)\1/g, /\bnew URL\(\s*(['"`])(\.{1,2}\/[^'"`\n]+)\1/g];
const found = (list, text, file) => list.flatMap((re) => [...text.matchAll(re)].map((m) => path.join(path.dirname(file), m[2].split('?')[0])));

function planOf(root, served, changed) {
  if (served.twice && served.twice.length) return { why: `${served.twice[0]} was given to the page in two versions` };
  const read = (f) => { try { return fs.readFileSync(path.join(root.replace(/\\/g, '/'), f), 'utf8'); } catch (e) { if (e.code === 'ENOENT') return null; throw e; } };
  const text = new Map(), up = new Map();
  for (const f of Object.keys(served.files)) { if (!isJs(f)) continue; const t = read(f); if (t === null) continue; text.set(f, t); const loads = f === LOADER || f === STOPS;
    for (const to of [...found(NAMES, t, f), ...(loads ? [] : found(SOFT, t, f))]) { if (!up.has(to)) up.set(to, new Set()); up.get(to).add(f); } }
  const files = new Set(), out = (f) => !f.startsWith(AREAS) || !f.slice(AREAS.length).includes('/') || f === STOPS;
  const walk = (f, first) => { if (files.has(f)) return ''; if (out(f)) return f === first ? `${first} belongs to no one place` : `${first} is read by ${f} too`; files.add(f); for (const g of up.get(f) || []) { const why = walk(g, first); if (why) return why; } return ''; };
  for (const { file, why } of changed) {
    if (why === 'was not there and is now') return { why: `${file} ${why}` };
    if (!file.startsWith(AREAS)) return { why: `${file} is not a place's own` };
    if (isJs(file)) { const no = walk(file, file); if (no) return { why: no }; continue; }
    const name = path.basename(file), who = [...text].filter(([, t]) => t.includes(name)).map(([f]) => f); if (!who.length) return { why: `nobody names ${file}, so it is not known who read it` };
    files.add(file); for (const f of who) { const no = walk(f, f); if (no) return { why: `${file}: ${no}` }; } }
  // whose index.js the way up came to; and all of the stops, where it came to a file their list loads
  const places = [...files].filter((f) => /^[^/]+\/index\.js$/.test(f.slice(AREAS.length))), folders = new Set([...files].map((f) => path.dirname(f))), stops = [...files].some((f) => f.startsWith(AREAS + 'stops/'));
  const refresh = new Set(stops ? [STOPS] : []);
  for (const d of folders) for (const f of text.keys()) if (path.dirname(f) === d && !files.has(f) && ![...(up.get(f) || [])].some(out)) refresh.add(f);
  return { files: [...files], refresh: [...refresh], places, stops };
}

const versioned = (text, file, versions) => { if (!isJs(file)) return text; let t = text;
  for (const re of [...NAMES, ...SOFT]) t = t.replace(re, (all, q, to) => { const v = versions.get(path.join(path.dirname(file), to)); return v ? all.replace(q + to + q, `${q}${to}?v=${v}${q}`) : all; }); return t; };

// ---- the app's files as they are served: a word to window.__anew where a place is built, hands things over to what all share, or clears the ground ----
const L = '/world/areas/index.js', D = '/world/outside/desert.js', K = '/world/kit/index.js', R = '/world/kit/worn.js';
const PATCHES = [
  { id: 'anew-build', file: L, from: 'const r = await mod.build(ctx, place, kit);', to: 'const r = await window.__anew.build(mod, ctx, place, kit, name);' },
  { id: 'anew-loader', file: L, from: '  return { done, areas, settled, near,', to: '  window.__anew.loader({ areas, failed, plan, modules, order, ctx, pending, make, finish });\n  return { done, areas, settled, near,' },
  { id: 'anew-feet', file: D, from: 'const clearUnder = async ({ place, r }) => { if', to: 'const clearUnder = async ({ place, r }) => { window.__anew.stands(place, r, openClearing); if' },
  { id: 'anew-cut', file: D, from: 'if (isUnder(j)) { t.im.setMatrixAt(j, o); hit = true; }', to: 'if (isUnder(j)) { window.__anew.cut(t.im, j, place); t.im.setMatrixAt(j, o); hit = true; }' },
  { id: 'anew-rows', file: D, from: 'read: () => bedRows.clear() }', to: 'read: () => {} }' },   // (kept: the small desert may be made a second time)
  { id: 'anew-kit', file: K, from: '  return { light, surface: (name, o) =>', to: '  window.__anew.kitDrops = (s) => { const i = shadows.indexOf(s); if (i >= 0) shadows.splice(i, 1); if (Number.isInteger(s.row)) { s.onRows(() => {}); window.__anew.rows.push(s.row); } s.dispose(); };\n  return { light, surface: (name, o) =>' },
  { id: 'anew-row', file: R, from: 'if (used === PLACES) return (S.row = null); const row = used++,', to: 'const spare = window.__anew.rows; if (!spare.length && used === PLACES) return (S.row = null); const row = spare.length ? spare.pop() : used++,' },
];
const IDS = PATCHES.map((p) => p.id);
/** Has this checkout every one of those lines, once? '' or which it lacks. */
const lacksLine = (root) => { for (const p of PATCHES) { let t = ''; try { t = fs.readFileSync(path.join(root.replace(/\\/g, '/'), 'app/home', p.file), 'utf8').replace(/\r\n/g, '\n'); } catch (e) { if (e.code !== 'ENOENT') throw e; } if (t.split(p.from).length !== 2) return `${p.file} has not the line "${p.from.trim()}" once`; } return ''; };

/* what a place is seen to do while it is built (of): its shadows in the kit's list; what it throws on the land (cast: it cannot be taken back, so it has to be the same again); which other places it asked
 * about (asks: a small copy of the desert is made anew when one of them is). cuts: the plants and stones under it, as they stood */
const inPage = () => {
  const of = new Map(), loaders = [], feet = new Map(), cuts = new Map(), from = new Map(); let clearing = null;
  const A = window.__anew = { rows: [], loaders, of, kitDrops: null,
    loader: (l) => { for (const n in l.modules) if (!from.has(n)) { const m = /import\(\s*['"]\.\/([^'"]+)['"]/.exec(String(l.modules[n])); from.set(n, m ? m[1] : 'stops/index.js'); } loaders.push(l); },
    build: async (mod, ctx, place, kit, name) => { const was = of.get(name), t = { shadows: [], cast: [], asks: new Set() }; of.set(name, t); let on = true;
      const ask = (k) => { if (on && typeof k === 'string') t.asks.add(k); }, others = new Proxy(ctx.others || {}, { get: (o, k) => { ask(k); return o[k]; }, has: (o, k) => { ask(k); return k in o; }, ownKeys: (o) => { ask('*'); return Reflect.ownKeys(o); } });
      const cast = ctx.cast && ((list) => { const says = JSON.stringify(list), k = t.cast.push(says) - 1; if (was && was.cast[k] === says) return; if (was) { t.moved = true; return; } ctx.cast(list); });
      const own = kit && { ...kit, shadow: (o) => { const s = kit.shadow(o); t.shadows.push(s); return s; } };
      try { const r = await mod.build({ ...ctx, others, cast }, place, own); if (was && was.cast.length !== t.cast.length) t.moved = true;
        if (r && typeof r.near === 'function') { const near = r.near; r.near = async (...a) => { on = true; try { return await near.apply(r, a); } finally { on = false; } }; }
        return r; } finally { on = false; } },
    stands: (place, r, open) => { clearing = open; if (r.footprints && r.footprints.length) feet.set(place, r.footprints); },
    cut: (im, j, place) => { let c = cuts.get(im); if (!c) cuts.set(im, c = new Map()); if (!c.has(j)) c.set(j, { place, m: im.instanceMatrix.array.slice(16 * j, 16 * j + 16) }); },
    // what stood under a place stands again, but where another place lies over it too
    grow: (place) => { feet.delete(place); for (const [im, c] of cuts) { const mine = [...c].filter(([, q]) => q.place === place); if (!mine.length) continue; const a = im.instanceMatrix.array; for (const [j, q] of mine) a.set(q.m, 16 * j);
        for (const [other, f] of feet) { const under = clearing()(other, f, a, im.count); if (under) for (const [j, q] of mine) if (q.place === place && under(j)) q.place = other; }
        for (const [j, q] of mine) if (q.place === place) c.delete(j); else a.fill(0, 16 * j, 16 * j + 16);
        im.instanceMatrix.needsUpdate = true; } },
    /* names: the places to put in, there already or not; or { files: [index.js under areas/], stops }: whatever stands of these. address(file) -> where its newest version is
     * -> { put, moved, failed: { name: why } } */
    put: async ({ names = [], files = [], stops = false, versions = {} }) => { const put = [], moved = [], failed = {}, want = new Set(names);
      const here = (l, n) => !!l.areas[n] || n in l.failed; for (const l of loaders) for (const n of l.order) if (here(l, n) && (files.includes(from.get(n)) || (stops && from.get(n) === 'stops/index.js'))) want.add(n);
      const one = async (l, n) => { while (l.pending.size) await Promise.all([...l.pending]); const rec = l.areas[n], file = from.get(n), v = versions[file];
        if (rec) { delete l.areas[n]; if (l.ctx.others) delete l.ctx.others[n]; rec.r.group.removeFromParent(); A.grow(rec.place); if (rec.r.dispose) rec.r.dispose(); for (const s of (of.get(n) || { shadows: [] }).shadows) A.kitDrops(s); }
        delete l.failed[n]; delete l.failed[n + ' (near)'];
        if (v) { const at = `${location.origin}/app/home/world/areas/${file}?v=${v}`; l.modules[n] = file === 'stops/index.js' ? async () => (await import(at)).MODULES[n]() : () => import(at); }
        try { const made = await l.make(n); if (made) await l.finish(made); put.push(n); if (of.get(n) && of.get(n).moved) moved.push(n); } catch (e) { l.failed[n] = String((e && e.message) || e); console.error(`the area "${n}" is left out: ${(e && e.stack) || e}`); failed[n] = l.failed[n]; } };
      for (const l of loaders) for (const n of l.order) if (want.has(n)) await one(l, n);
      // a place that was made out of others is made once more, after them
      for (const l of loaders) for (const n of l.order) { const t = of.get(n); if (!want.has(n) && l.areas[n] && t && (t.asks.has('*') || [...want].some((w) => t.asks.has(w)))) await one(l, n); }
      return { put, moved, failed }; },
    failed: () => Object.assign({}, ...loaders.map((l) => l.failed)),
    names: () => loaders.flatMap((l) => Object.keys(l.modules)) };
};
module.exports = { planOf, versioned, PATCHES, IDS, lacksLine, IN_PAGE: `(${inPage})();`, AREAS };
