// draws of the plant, the power lines and the fences' mesh, before and after: node count-lines.cjs <out.json> <checkout> [<checkout> ...]
// A thing's draws are the frame's draws with it, less the frame's draws with it out of the camera's layer. Nothing is timed.
const fs = require('fs'), B = 'C:/Users/nname/Desktop/lighthouse/consonance/benches/world/frame-times/cost.js', { open, PLACES } = require(B);
const inputs = { window: '1600x900', cars: 14, 'car-draws': 1, scale: 1, clock: '2026-12-21T12:00:00', rate: 'uncapped' };
const end = setTimeout(() => { console.error('ended by itself at 6 minutes'); process.exit(3); }, 350000);
// beside the three of the bench: at the plant's fence, and over the substation (metres from the hub)
const AT = { hub: PLACES.hub.pose, outside: PLACES.outside.pose, map: PLACES.map.pose, plant: { pos: [2820.6, 7.9, 1107.2], at: [3573.4, 35, 1433], fov: 39.8 }, substation: { pos: [1130, 40, -900], at: [1261, 8, -985], fov: 45.7 } };
const count = () => (async () => {
  const S = window.__sheet, W = window.__W, first = await S.frame(), all = (await S.frame()).draws, under = (o, re) => { for (let p = o; p; p = p.parent) if (re.test(p.name || '')) return true; return false; };
  const without = async (pick) => { const parts = []; W.scene.traverse((o) => { if (o.isMesh || o.isLineSegments || o.isPoints || o.isSprite) if (pick(o)) parts.push([o, o.layers.mask]); }); for (const [o] of parts) o.layers.mask = 0; const d = (await S.frame()).draws; for (const [o, m] of parts) o.layers.mask = m; return { things: parts.length, draws: all - d }; };
  const LINES = /^(power-lines|area-lines)$/, chain = (o) => o.material && o.material.name === 'chain-link', plant = (o) => under(o, /^area-nuclear$/) && !under(o, LINES), lines = (o) => under(o, LINES);
  const out = { all, plantAndWhatItBuilds: await without((o) => under(o, /^area-nuclear$/)), plantProper: await without(plant), lines: await without(lines), chain: await without(chain), chainOfPlant: await without((o) => chain(o) && plant(o)), chainOfLines: await without((o) => chain(o) && lines(o)) };
  out.allAgain = (await S.frame()).draws; return out; })();
(async () => {
  const [out, ...roots] = process.argv.slice(2), res = {}; let bad = 0;
  for (const root of roots) { const { hub, page } = await open(root, inputs, []), r = res[root] = {};
    try { for (const [name, pose] of Object.entries(AT)) { const at = await page.evaluate((p, ms) => window.__sheet.go(p, ms), pose, 40000); r[name] = { settled: at.settled, ...(await page.evaluate(count)) }; const q = r[name]; console.log(root.split('/').pop(), name, 'settled', q.settled, 'all', q.all, q.allAgain, '| area-nuclear', q.plantAndWhatItBuilds.draws, '| plant proper', q.plantProper.draws, '| lines', q.lines.draws, '| chain-link', q.chain.draws, '(plant', q.chainOfPlant.draws + ', lines', q.chainOfLines.draws + ')'); }
      r.areas = await page.evaluate(() => window.__desert.areas.info()); r.errors = hub.errors.filter((e) => !/^warn/.test(e)); console.log('  in:', Object.keys(r.areas.areas).join(' '), '| left out:', JSON.stringify(r.areas.failed), '| errors:', JSON.stringify(r.errors)); if (r.errors.length || Object.keys(r.areas.failed).length) bad = 1;
    } finally { await hub.close(); } }
  fs.writeFileSync(out, JSON.stringify(res, null, 1)); clearTimeout(end); process.exit(bad);
})().catch((e) => { console.error(e); process.exit(2); });
