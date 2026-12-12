// O L335 debug 2 (scratch): every NEW render pipeline key from the page's first moment (hooked before the world starts), its parts, whether its object is
// in the scene (a frame's draw) or detached (wear's compile), and each new physical-material fragment program's code, through the open and one glide.
// Under the heavy-run exclusive timing hold.  node dbg2.cjs -> out/dbg2_<stamp>.json
'use strict';
const fs = require('fs'), path = require('path');
require('C:/Consonance/lighthouse/consonance/tools/heavy-run.js').hold({ cmd: 'O L335 stall debug 2 (pipeline keys from the start): world renders on the one GPU', exclusive: true, timing: true });
const { idle, open } = require('./bench.cjs');
const PRE = () => {
  const L = window.DBG = [], CODES = window.DBGCODE = {};
  const t = setInterval(() => {
    const R = window.B && window.B.world && window.B.world._renderer, P = R && R._pipelines;
    if (!P) return; clearInterval(t);
    const k0 = P._getRenderCacheKey.bind(P);
    P._getRenderCacheKey = (ro, v, f) => {
      const k = k0(ro, v, f);
      if (!P.caches.has(k)) {
        let top = ro.object; while (top.parent) top = top.parent;
        const W = window.B.world.W;
        L.push({ at: +performance.now().toFixed(1), firstFrameDone: W.firstFrameMs !== undefined, inScene: !!top.isScene, mat: ro.material.type, matId: ro.material.id, vid: v.id, fid: f.id, flen: f.code.length, rk: R.backend.getRenderCacheKey(ro), lights: ro.lightsNode ? ro.lightsNode.getLights().length : null,
          maps: ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'aoMap', 'clearcoatMap'].filter((x) => ro.material[x]).map((x) => { const tx = ro.material[x]; return `${x}:${tx.isCompressedTexture ? 'C' : 'U'}${tx.format}/${tx.colorSpace}`; }).join(' ') });
        if (/Physical/.test(ro.material.type) && !CODES[f.id]) CODES[f.id] = f.code;
      }
      return k;
    };
  }, 1);
};
(async () => {
  await idle(); const o = await open(1707, 1040, 1.5, 'stall.html', 1.5, '', PRE);
  try {
    await o.page.evaluate(() => window.B.settle());
    const markAt = await o.page.evaluate(() => performance.now());
    const res = await o.page.evaluate(() => window.S.run({ moves: 1, after: 60, laps: 1 }));
    const L = await o.page.evaluate(() => window.DBG), C = await o.page.evaluate(() => window.DBGCODE);
    const long = res.frames.filter((f) => f.all > 50);
    const f = path.join(__dirname, 'out', `dbg2_${new Date().toISOString().replace(/[:.]/g, '-')}.json`);
    fs.writeFileSync(f, JSON.stringify({ markAt, long, keys: L, codes: C, errs: o.errs }, null, 1));
    console.log(`long frames ${JSON.stringify(long.map((x) => [x.at, x.all]))}`);
    for (const k of L) console.log(`${k.at < markAt ? 'open ' : 'GLIDE'} ${k.at} ff${k.firstFrameDone ? 1 : 0} ${k.inScene ? 'scene ' : 'detach'} ${k.mat} m${k.matId} v${k.vid} f${k.fid} flen ${k.flen} L${k.lights} | ${k.maps} | rk ${k.rk.slice(0, 60)}…${k.rk.slice(-40)}`);
    console.log(f, 'errs', o.errs.length);
  } finally { await o.close(); }
})().catch((e) => { console.error(e && e.stack || e); process.exit(2); });
