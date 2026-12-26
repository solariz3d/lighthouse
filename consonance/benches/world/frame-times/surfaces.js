'use strict';
/* surfaces.js: which of the hub's surfaces the card's time goes to. It writes a list for tour.js --tries:
 *   node surfaces.js <list.json>
 *   node tour.js --hub <checkout> --places hub --lines none --tries <list.json> ...
 * What a row "saves" is what its part costs. The first two rows are for getting ready; "nothing changed" is the control, and "nothing drawn at all" what the passes cost by themselves.
 * The samples cannot be changed while the page runs (the reflections keep asking for the old depth): open it twice, --served "/world/world.js::samples: theme.samples || 0=>samples: 0". */
// Flat paint: the same shape in the same place, cut as before, one colour and no sums. See-through things and the depth-only copies keep their own paint.
const GROUPS = { floor: 'hub-floor', 'ramp and loop': 'hub-roads', 'shell and ribs': 'hub-shell', roof: 'hub-roof', plants: 'hub-garden|hub-green|wild-', turntables: 'bays' };
const def = `if (!window.__flat) { const F = window.__flat = { ready: null, sw: [], mats: new Map(), count: {} };
  F.ready = Promise.all([import('/app/vendor/three/build/three.webgpu.js'), import('/app/vendor/three/build/three.tsl.js')]).then(([THREE, TSL]) => { F.THREE = THREE; F.TSL = TSL; }).catch((e) => { F.wrong = String(e); });
  F.path = (o) => { let s = ''; for (let p = o; p; p = p.parent) if (p.name) s += ' ' + p.name; return s; };
  F.group = (o) => { if (o.userData.mat !== undefined || /car-far/.test(o.name)) return 'cars'; const s = F.path(o); for (const [k, re] of Object.entries(${JSON.stringify(GROUPS)})) if (new RegExp(re).test(s)) return k; return /desert/.test(s) ? 'land' : 'rest'; };
  F.of = (m) => { if (F.mats.has(m)) return F.mats.get(m); const { THREE, TSL } = F; let f = null;
    if (!m.transparent && m.colorWrite !== false && m.name !== 'depth first') { f = new THREE.MeshBasicNodeMaterial({ side: m.side }); f.name = 'flat'; f.fog = f.lights = false; f.setupEnvironment = () => null; const g = TSL.vec3(0.18);
      for (const k of ['positionNode', 'vertexNode', 'opacityNode', 'maskNode', 'alphaTest', 'alphaToCoverage', 'depthTest', 'depthWrite', 'polygonOffset', 'polygonOffsetFactor', 'polygonOffsetUnits']) if (m[k] !== undefined && m[k] !== null) f[k] = m[k];
      if (Object.prototype.hasOwnProperty.call(m, 'setupPosition')) f.setupPosition = m.setupPosition; f.colorNode = m.alphaToCoverage && !m.opacityNode && m.colorNode ? TSL.vec4(g, m.colorNode.a) : g; }
    F.mats.set(m, f); return f; };
  F.paint = (want) => { for (const [o, m] of F.sw) o.material = m; F.sw = []; if (!want) return; if (!F.THREE) throw new Error('three is not here yet: ' + F.wrong); let n = 0;
    W.scene.traverse((o) => { if (!o.isMesh || Array.isArray(o.material) || !o.material) return; const g = F.group(o); if (!(want === 'all' ? g !== 'rest' : want === 'everything' || g === want)) return; const f = F.of(o.material); if (!f) return; F.sw.push([o, o.material]); o.material = f; n++; });
    if (!n) throw new Error('nothing is of the kind ' + want); F.count[want] = n; };
  F.px = (k) => R.setPixelRatio(k); F.was = R.getPixelRatio(); } const F = window.__flat; `;
const row = (label, on, off) => ({ label, on: def + on, off: def + off }), flat = (g) => row(g + ', flat', `F.paint('${g}')`, "F.paint('')");
const warm = [row('nothing changed, getting ready', '', ''), { ...flat('everything'), label: 'warming up, no figure' }];
const list = [row('nothing changed', '', ''), row('pixels at 0.7 each way', 'F.px(F.was * 0.7)', 'F.px(F.was)'), row('pixels at 0.5 each way', 'F.px(F.was * 0.5)', 'F.px(F.was)'),
  flat('floor'), flat('ramp and loop'), flat('shell and ribs'), flat('roof'), flat('land'), flat('plants'), flat('cars'), flat('turntables'), { ...flat('all'), label: 'all of these together, flat' }, { ...flat('everything'), label: 'everything, flat' }, row('everything flat, and half the pixels each way', "F.paint('everything'); F.px(F.was * 0.5)", "F.paint(''); F.px(F.was)"), row('nothing drawn at all', "T.off('.')", "T.off('')")];
require('fs').writeFileSync(require('path').resolve(process.argv[2] || 'surfaces.json'), JSON.stringify([...warm, ...list, ...list]));
console.log(warm.length + 2 * list.length, 'rows,', Math.round((warm.length + 2 * list.length) * 7), 's');
