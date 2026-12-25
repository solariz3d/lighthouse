'use strict';
/* standinbuilder.js: a tiny track builder with a world under its road, for the benches' short examples: one flat picture, one handle to drag, and a world that stands after half a second. */
const BUILDER = {
  'app/home/world/world.js': '',
  'app/index.html': `<!doctype html><title>x</title><div id="stage" style="position:absolute;inset:0"><div class="preview-hud">Free view</div></div><script src="/app/preview/index.js"></script><script>
let closeDirty = null, now = { history: { present: { pieces: [] } } }; const shell = { getState: () => now, adopt: (d) => { now = { history: { present: d } }; }, extend: () => { now.history.present.pieces.push({}); } };
closeDirty = () => !!shell.getState().dirty;</script>`,
  'app/preview/index.js': `(async () => { const win = window; let view0 = null, turned = 0, drawn = '';
const p = { setMode() {}, rig: { fov: 1, free: { lookFrom: (e, t) => { turned++; document.body.style.background = e[0] > 0 ? '#a40' : '#04a'; }, look: () => { turned++; } } }, view: () => ({}) };
const preview = { setWorld: (v) => { if (view0) view0.dispose(); view0 = v; } }; p.setWorld = preview.setWorld;
document.addEventListener('t180:handles-request', (e) => e.detail.reply([{ kind: 'length', x: 100, y: 100, dx: 1, dy: 0 }]));
const start = () => { return { preview: p, unmount() {} }; }; start();
const frame = () => { for (const t0 = performance.now(); performance.now() - t0 < 2;); if (view0 && drawn !== String(turned)) { drawn = String(turned); view0.draw(); } requestAnimationFrame(frame); }; requestAnimationFrame(frame);
if (!/world=1/.test(location.search)) return; const { openWorldView } = await import('/app/preview/worldview.js'); const view = await openWorldView();
preview.setWorld(view); })();`,
  'app/preview/worldview.js': `export async function openWorldView() { const t0 = performance.now(); let draws = 0, gone = null; const areas = { areas: { dam: { side: 'far' } }, failed: {} };
return { whole: new Promise((ok, no) => { gone = no; }), draw() { draws++; }, land: () => ({ at: () => 0 }), state: () => ({ settled: performance.now() - t0 > 500, draws, calls: 7, areas, stops: null }), dispose() { gone(new Error('the world was taken away')); } }; }`,
};
module.exports = { BUILDER };
