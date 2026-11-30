// mkcensus680.js (pane E, D680): makes the CENSUS copies of drag-frame.test.js and sculpt-frame.test.js in my census worktree (untracked files, never the branch):
// the same tests with (1) a read-only tap on the EDGE worker (app/preview/edgeworker.js) added to the page's PRE, keeping each edge job's post (dressed or not) and
// each answer's underside (UNDERSKIN_) triangles, and (2) one read of the probe and the tap just BEFORE each timed drag starts and just AFTER its frames are read,
// appended to $E680_CENSUS. Nothing inside the timed window changes. The census run is never scored; the timed runs are the unchanged files.
// usage: node mkcensus680.js <census tree>
'use strict';
const fs = require('fs'), path = require('path');
const T = process.argv[2]; if (!T) { console.error('usage: node mkcensus680.js <census tree>'); process.exit(2); }
const TAP = "window.__e680 = { posts: [], ans: [] }; const __W0 = window.Worker; window.Worker = class extends __W0 { constructor(u, o) { super(u, o); this.__u = String(u); this.addEventListener('message', (e) => { const m = e.data; if (!/edgeworker/.test(this.__u) || !m || !m.ok || !m.result || !Array.isArray(m.result.chunks)) return; let u = 0; for (const c of m.result.chunks) if (c.cls === 'UNDERSKIN_') u += c.indices.length / 3; window.__e680.ans.push({ u, ms: m.result.ms }); }); } postMessage(m, t) { if (/edgeworker/.test(this.__u) && m && m.doc) window.__e680.posts.push({ t: !!m.textures }); return super.postMessage(m, t); } };";
const CENSUS = "\nconst __census = async (when, what) => { if (!process.env.E680_CENSUS) return; const c = await ev(\"let v = null; document.dispatchEvent(new CustomEvent('t180-probe', { detail: { reply: (x) => { v = x; } } })); const a = window.__e680 || { posts: [], ans: [] }, last = a.ans[a.ans.length - 1], h = document.querySelector('.preview-hud'); return { edgeDrawn: v && v.stats ? v.stats.edge : null, triangles: v && v.stats ? v.stats.triangles : null, posts: a.posts.length, dressedPosts: a.posts.filter((p) => p.t).length, answers: a.ans.length, lastUnderside: last ? last.u : null, lastJobMs: last ? last.ms : null, buildingApron: !!(h && /building the apron/.test(h.textContent)) };\"); fs.appendFileSync(process.env.E680_CENSUS, JSON.stringify({ file: path.basename(__filename), when, ...what, ...c }) + '\\n'); };\n";
function make(src, dst, edits) {
  let s = fs.readFileSync(path.join(T, src), 'utf8');
  const NL = String.fromCharCode(10), eol = s.includes(String.fromCharCode(13, 10)) ? String.fromCharCode(13, 10) : NL;
  edits = edits.map(([x, y]) => [x.split(NL).join(eol), y.split(NL).join(eol)]);   // a CRLF file's anchors are CRLF
  for (const [a, b] of edits) { const n = s.split(a).length - 1; if (n !== 1) throw new Error(`${src}: anchor found ${n} times, not once: ${a.slice(0, 80)}`); s = s.replace(a, b); }
  fs.writeFileSync(path.join(T, dst), s); console.log(`wrote ${dst}`);
}
make('app/test/drag-frame.test.js', 'app/test/zz-e680-census-df.test.js', [
  ["(() => { document.title = 'zz-headless-test'; const raf", `(() => { document.title = 'zz-headless-test'; ${TAP} const raf`],
  ["async function drag(look, length, kind,", `${CENSUS}async function drag(look, length, kind,`],
  ["  await ev('window.__ft.frames.clear(); window.__ft.on = true; return true;');", "  await __census('before', { look, length, kind, typed: Object.keys(typed).length > 0, placed, setup: !!setup });\n  await ev('window.__ft.frames.clear(); window.__ft.on = true; return true;');"],
  ["  const frames = await ev('return [...window.__ft.frames.values()].map((f) => f.ms);');", "  const frames = await ev('return [...window.__ft.frames.values()].map((f) => f.ms);');\n  await __census('after', { look, length, kind, typed: Object.keys(typed).length > 0, placed, setup: !!setup });"],
]);
make('app/test/sculpt-frame.test.js', 'app/test/zz-e680-census-sf.test.js', [
  ["  document.title = 'zz-headless-test';\n  let left", `  document.title = 'zz-headless-test';\n  ${TAP}\n  let left`],
  ["async function sculptDrag(look, track, tool,", `${CENSUS}async function sculptDrag(look, track, tool,`],
  ["  await ev('window.__ft.frames.clear(); window.__ft.ev.length = 0; window.__ft.long.length = 0; window.__ft.on = true; return true;');\n  await mouse('mousePressed'", "  await __census('before', { look, track, tool, r });\n  await ev('window.__ft.frames.clear(); window.__ft.ev.length = 0; window.__ft.long.length = 0; window.__ft.on = true; return true;');\n  await mouse('mousePressed'"],
  ["  const lastX = x, lastY = y, box =", "  await __census('after', { look, track, tool, r });\n  const lastX = x, lastY = y, box ="],
]);
