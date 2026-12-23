// find.js (seat O, scratch): which objects of the hub's scene ever move, found in flight with the clock run through a day. Page only: no file changed.
//   node find.js <checkout>
'use strict';
const { openHub } = require('C:/Consonance/lighthouse/consonance/benches/lib/hubworld.js'), fs = require('fs'), path = require('path');
const root = path.resolve(process.argv[2]);
(async () => {
  setTimeout(() => { console.log('ended by its own clock at 5 minutes'); process.exit(2); }, 300000).unref();
  const hub = await openHub({ root, cars: 14, px: [1280, 720], date: '2026-12-21T12:00:00', still: false });
  try {
    const out = await hub.page.evaluate(async () => {
      const W = window.__W, D = window.__desert || {}; await Promise.all([W.sharpDone, W.looksWarm]); if (D.areas && D.areas.settled) await Promise.race([D.areas.settled(), new Promise((r) => setTimeout(r, 90000))]);
      const S = W.scene, cam = W.camera, raf = () => new Promise((r) => requestAnimationFrame(() => r()));
      let pose = null; const look = (p) => { cam.position.set(...p.pos); cam.lookAt(...p.at); };
      const one = async () => { await raf(); W.tick(1 / 60); if (pose) look(pose); W.render(); };
      const pathOf = (o) => { const p = []; for (let q = o; q && q !== S; q = q.parent) p.unshift(q.name || (q.type + '[' + (q.parent ? q.parent.children.indexOf(q) : 0) + ']')); return p.join(' > '); };
      const first = new Map(), moved = new Map();
      const mark = (why) => S.traverse((o) => { if (moved.has(o)) return; const e = o.matrixWorld.elements, f = first.get(o); if (!f) { first.set(o, e.slice()); return; } for (let q = 0; q < 16; q++) if (e[q] !== f[q]) { moved.set(o, why); break; } }); mark('first seen'); const l = [...first.keys()];
      window.dispatchEvent(new Event('pointermove'));
      for (let k = 0; k < 30; k++) await one(); mark('standing at the hub');
      const areas = []; S.traverse((o) => { if (/^area-/.test(o.name || '')) areas.push(o); });
      const mids = D.areas.info().areas; for (const g of areas) { const p = g.position; for (const [d, h] of [[900, 200], [300, 60], [60, 10], [8, 3]]) { pose = { pos: [p.x + d, p.y + h, p.z + d * 0.6], at: [p.x, p.y + 4, p.z] }; for (let k = 0; k < 12; k++) await one(); mark('flying at ' + g.name); if (d === 60) { await Promise.race([D.areas.settled(), new Promise((r) => setTimeout(r, 6000))]); for (let k = 0; k < 6; k++) await one(); mark('first seen'); } } }
      pose = { pos: [-234.9, 120, -348.2], at: [350, 0, 606.2] }; for (let k = 0; k < 10; k++) await one(); mark('over the map');
      pose = { pos: [-95.9, 2.6, 99.3], at: [0, 13, 0] }; for (let k = 0; k < 10; k++) await one(); mark('outside the hub');
      for (let h = 0; h < 24; h += 2) { W.solar.clock(new Date(2026, 11, 21, h, 30)); for (let k = 0; k < 4; k++) await one(); mark('the clock at ' + h + ' h'); }
      W.solar.clock(null);
      const by = {}; for (const c of S.children) { let k = 0; c.traverse(() => k++); by[c.name || c.type] = (by[c.name || c.type] || 0) + k; }
      const desert = S.children.find((c) => { let has = false; c.traverse((o) => { if (/^area-/.test(o.name || '')) has = true; }); return has; }), under = {};
      if (desert) for (const c of desert.children) { let k = 0; c.traverse(() => k++); const n = c.name || c.type; under[n] = (under[n] || 0) + k; }
      const stirs = new Set(); for (const o of moved.keys()) for (let p = o; p; p = p.parent) stirs.add(p);
      const l2 = [...first.keys()]; const tops = l2.filter((o) => o !== S && !stirs.has(o) && (o.parent === S || stirs.has(o.parent))); let n = 0; for (const t of tops) t.traverse(() => n++);
      let now = 0; S.traverse(() => now++);
      return { all: l.length, now, movedN: moved.size, moved: [...moved].map(([o, why]) => ({ path: pathOf(o), type: o.type, why, kids: o.children.length })), tops: tops.length, under: n, scene: Object.entries(by).sort((a, b) => b[1] - a[1]), desert: desert ? desert.name || desert.type : null, desertKids: Object.entries(under).sort((a, b) => b[1] - a[1]).slice(0, 40),
        info: D.areas && D.areas.info ? D.areas.info().areas : null };
    });
    fs.writeFileSync(path.join(__dirname, 'find.json'), JSON.stringify(out, null, 1));
    console.log(`objects ${out.all} (now ${out.now}); moved ${out.movedN}; still tops ${out.tops} holding ${out.under}`);
    console.log('scene:', out.scene.map(([n, k]) => `${n} ${k}`).join(' | '));
    console.log('desert', out.desert, ':', out.desertKids.map(([n, k]) => `${n} ${k}`).join(' | '));
    const seen = {}; for (const m of out.moved) { const k = m.path.replace(/\d+/g, '#'); (seen[k] = seen[k] || { n: 0, why: m.why, type: m.type }).n++; }
    for (const [k, v] of Object.entries(seen)) console.log(`MOVED x${v.n} [${v.type}] ${k}  (first: ${v.why})`);
    if (hub.errors.length) console.log('page said', hub.errors.filter((e) => !/^warn/.test(e)).slice(0, 4).join(' | '));
  } finally { await hub.close(); }
})().catch((e) => { console.log('FAILED', (e.stack || String(e)).slice(0, 900)); process.exit(1); });
