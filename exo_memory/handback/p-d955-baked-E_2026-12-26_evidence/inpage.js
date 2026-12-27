// what the page carries before the hub opens: the tape of one place (window.__B), the gate its making waits at, and the clock
(() => {
  const B = window.__B = { mode: window.__MODE, live: false, vals: new Map(), n: {}, used: 0 }, M = window.__M = { marks: [], comp: [], gaps: [] };
  const key = (name) => name + '#' + (B.n[name] = (B.n[name] ?? -1) + 1);
  B.next = (name) => { if (!B.live || B.mode !== 'new') return null; const k = key(name), v = B.vals.get(k); if (!v) throw new Error('the file has no ' + k); B.used++; return v; };
  B.put = (name, v) => { if (!B.live || B.mode !== 'write') return v; B.vals.set(key(name), v); return v; };
  B.named = (name) => { const v = B.vals.get(name); if (!v) throw new Error('the file has no ' + name); B.used++; return v; };
  // one run of bytes behind a head of JSON; read back, every array is a view into that one run
  B.pack = () => { const list = []; let at = 0; const say = (v) => { if (ArrayBuffer.isView(v)) { const r = { $: [v.constructor.name, at, v.length] }; list.push([v, at]); at += Math.ceil(v.byteLength / 8) * 8; return r; } if (Array.isArray(v)) return v.map(say); if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, q]) => [k, say(q)])); return v; };
    const head = new TextEncoder().encode(JSON.stringify([...B.vals].map(([k, v]) => [k, say(v)]))), run = new Uint8Array(at); for (const [v, a] of list) run.set(new Uint8Array(v.buffer, v.byteOffset, v.byteLength), a); return { head, run }; };
  B.unpack = (head, run) => { const K = { Float32Array, Float64Array, Uint32Array, Uint16Array, Uint8Array, Int8Array, Int16Array, Int32Array }, hear = (v) => { if (!v || typeof v !== 'object') return v; if (v.$) return new K[v.$[0]](run.buffer, run.byteOffset + v.$[1], v.$[2]); if (Array.isArray(v)) return v.map(hear); for (const k in v) v[k] = hear(v[k]); return v; }; for (const [k, v] of JSON.parse(new TextDecoder().decode(head))) B.vals.set(k, hear(v)); };
  const W = '/app/home/world/', FILES = ['tower.glb', 'heliostat.glb', 'tank.glb', 'hall.glb', 'cooling.glb', 'steam.glb', 'yard.glb', 'smalls.glb', 'cooling.json'].map((f) => W + 'assets/solartower/' + f), LAND = [1, 2, 3, 4].map((i) => W + `outside/land_${i}.bin`);
  const word = async () => { const { keyOf } = await import(W + 'kept/key.js'), at = (u) => new URL(u, location.href).href, data = await Promise.all([...FILES, ...LAND].map(async (u) => [u, new Uint8Array(await (await fetch(u)).arrayBuffer())])); return keyOf({ code: [at(W + 'areas/solartower/index.js'), at(W + 'outside/land.js'), at(W + 'outside/ground.js')], data }); };
  B.store = async () => { const { openStore } = await import(W + 'kept/store.js'), { head, run } = B.pack(), to = await openStore().write('baked-solartower', await word()); const ok = to && await to.add(head) && await to.add(run) && await to.done(); return { ok: !!ok, head: head.length, run: run.length, values: B.vals.size }; };
  B.load = async () => { const t0 = performance.now(), k = await word(), t1 = performance.now(), { openStore } = await import(W + 'kept/store.js'), f = await openStore().read('baked-solartower', k, false); if (!f) throw new Error('nothing kept for this build'); const [h, r] = await Promise.all([f.part(0), f.part(1)]), t2 = performance.now(); B.unpack(h, r); return { key: t1 - t0, read: t2 - t1, open: performance.now() - t2, bytes: h.length + r.length }; };
  // a part of a .glb as plain arrays, and back
  B.partOut = (shapes) => Object.fromEntries(Object.entries(shapes).map(([n, p]) => [n, { name: p.name, tris: p.tris, box: [p.box.min.toArray(), p.box.max.toArray()], prims: p.prims.map(({ geometry: g, surface }) => { for (const a of Object.values(g.attributes)) if (a.isInterleavedBufferAttribute) throw new Error('woven'); return { surface, a: Object.entries(g.attributes).map(([k, a]) => [k, a.itemSize, a.normalized, a.array]), ix: g.index ? g.index.array : null, bb: [g.boundingBox.min.toArray(), g.boundingBox.max.toArray()], bs: [g.boundingSphere.center.toArray(), g.boundingSphere.radius] }; }) }]));
  const V = (T, a) => new T.Vector3(...a);
  B.partIn = (T, o) => Object.fromEntries(Object.entries(o).map(([n, p]) => [n, { name: p.name, tris: p.tris, box: new T.Box3(V(T, p.box[0]), V(T, p.box[1])), prims: p.prims.map((q) => { const g = new T.BufferGeometry(); for (const [k, s, norm, a] of q.a) g.setAttribute(k, new T.BufferAttribute(a, s, norm)); if (q.ix) g.setIndex(new T.BufferAttribute(q.ix, 1)); g.boundingBox = new T.Box3(V(T, q.bb[0]), V(T, q.bb[1])); g.boundingSphere = new T.Sphere(V(T, q.bs[0]), q.bs[1]); return { geometry: g, surface: q.surface }; }) }]));
  B.balls = (g) => ({ bb: [g.boundingBox.min.toArray(), g.boundingBox.max.toArray()], bs: [g.boundingSphere.center.toArray(), g.boundingSphere.radius] });
  B.ballsOn = (T, g, v) => { g.boundingBox = new T.Box3(V(T, v.bb[0]), V(T, v.bb[1])); g.boundingSphere = new T.Sphere(V(T, v.bs[0]), v.bs[1]); };

  const mark = (n) => M.marks.push([n, performance.now()]); let running = false;
  window.__order = ['solartower'];
  window.__gate = async (kit) => { const rd = kit.ready; kit.ready = async () => { mark('ready>'); await rd(); mark('ready<'); }; window.__atGate = true; await new Promise((r) => { window.__go = r; });
    running = true; let was = performance.now(); const look = () => { const t = performance.now(); M.gaps.push([was, t - was]); was = t; if (running) requestAnimationFrame(look); }; requestAnimationFrame(look);
    mark('start'); B.live = true; if (B.mode === 'new') { M.load = await B.load(); mark('file'); } };
  window.__timed = (compile) => async (o) => { const c = [o.name || o.type, performance.now()]; M.comp.push(c); try { return await compile(o); } finally { c.push(performance.now()); } };
  window.__stood = () => { mark('stands'); B.live = false; setTimeout(() => { running = false; window.__done = true; }, 1000); };
})();
