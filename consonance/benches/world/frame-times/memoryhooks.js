'use strict';
/* memoryhooks.js: the ledger the page keeps for memory.js. It is put in before the page's own scripts and writes down, as they are made:
 *   on the card    every buffer and picture: its bytes, the file that made it, and the page's own array it was filled from
 *   in the page    every array of MIN bytes or more, every file read, every picture decoded, every canvas: its bytes and the file that made it
 * It holds nothing alive: every entry is a weak reference, so after a collection what is still there is what somebody keeps.
 *
 *   hooks(G, min)   G is the window (or a stand-in with the same names). Leaves G.__mem = { read() }
 *   read()  ->  { made: { <call>: how many times }, card: [{ kind, what, who, bytes, kept }], page: [{ kind, who, bytes, onCard }] }
 *           kept: bytes of the page's array this was filled from, still held; onCard: this array was sent to the card, so it is a second copy
 * No require in here: the whole function is sent to the page as text. */
function hooks(G, min = 16384) {
  const made = {}, card = [], page = [], ofBuffer = new WeakMap(), ofCard = new WeakMap(), mapped = new WeakMap();
  const BLOCK = { 'bc1': 8, 'bc4': 8, 'bc2': 16, 'bc3': 16, 'bc5': 16, 'bc6h': 16, 'bc7': 16 };
  const TEXEL = { r8: 1, rg8: 2, rgba8: 4, bgra8: 4, r16: 2, rg16: 4, rgba16: 8, r32: 4, rg32: 8, rgba32: 16, rgb10a2: 4, rg11b10ufloat: 4, rgb9e5ufloat: 4, depth16unorm: 2, depth24plus: 4, 'depth24plus-stencil8': 4, depth32float: 4, 'depth32float-stencil8': 8, stencil8: 1 };

  // the files on the way to here, the nearest first, without three's own and this one
  const who = () => { const was = Error.stackTraceLimit; Error.stackTraceLimit = 40; const s = new Error().stack || ''; Error.stackTraceLimit = was;
    const out = [], seen = new Set();
    for (const l of s.split('\n').slice(1)) { const m = /(?:app\/home\/)?([^\s()/]+(?:\/[^\s()/]+)*\.m?js)(?:\?[^:]*)?:(\d+):\d+\)?$/.exec(l.replace(/https?:\/\/[^/]+\//, '').replace(/^.*app\/home\//, '')); if (!m) continue;
      const f = m[1].replace(/^world\//, ''); if (/vendor\/|three\.(webgpu|core|tsl)|puppeteer|__page|memoryhooks\.js/.test(l) || seen.has(f)) continue; seen.add(f); out.push(out.length ? f : f + ':' + m[2]); if (out.length === 4) break; }
    return out.join(' < ') || 'three or the browser'; };

  // ---- in the page ----
  function note(buffer, kind, by) {
    if (!buffer || !(buffer.byteLength >= min) || mapped.has(buffer)) return null;
    let r = ofBuffer.get(buffer); if (!r) { r = { ref: new G.WeakRef(buffer), kind, who: by || who(), onCard: false }; ofBuffer.set(buffer, r); page.push(r); }
    return r;
  }
  for (const n of ['ArrayBuffer', 'Float32Array', 'Float64Array', 'Uint8Array', 'Uint8ClampedArray', 'Uint16Array', 'Uint32Array', 'Int8Array', 'Int16Array', 'Int32Array']) {
    const T = G[n]; if (!T) continue;
    const P = new Proxy(T, { construct(t, a, nt) { const o = Reflect.construct(t, a, nt); if (o.byteLength >= min) note(o.buffer || o, 'array'); return o; } });
    G[n] = P; Object.defineProperty(T.prototype, 'constructor', { value: P, writable: true, configurable: true });
  }
  const wrap = (proto, name, f) => { if (!proto || typeof proto[name] !== 'function') return; const was = proto[name]; proto[name] = function (...a) { return f.call(this, was, a); }; };
  if (G.Response) wrap(G.Response.prototype, 'arrayBuffer', function (was, a) { const url = String(this.url || '').replace(/^https?:\/\/[^/]+\//, '').replace(/^app\/home\/world\//, ''), by = who(); return was.apply(this, a).then((b) => { note(b, 'file', `${url} < ${by}`); return b; }); });
  if (G.MessageEvent) { const d = Object.getOwnPropertyDescriptor(G.MessageEvent.prototype, 'data'), seen = new WeakSet();
    const walk = (x, deep) => { if (!x || typeof x !== 'object') return; if (x instanceof T0) return void note(x, 'from a worker'); if (ArrayBuffer.isView(x)) return void note(x.buffer, 'from a worker'); if (deep > 0) for (const v of Object.values(x)) walk(v, deep - 1); };
    const T0 = G.ArrayBuffer; if (d && d.get) Object.defineProperty(G.MessageEvent.prototype, 'data', { ...d, get() { const v = d.get.call(this); if (!seen.has(this)) { seen.add(this); walk(v, 6); } return v; } }); }
  const flat = (o, kind, by) => { if (o) page.push({ ref: new G.WeakRef(o), kind, who: by, onCard: false, size: (x) => (x.width || 0) * (x.height || 0) * 4 }); return o; };
  if (typeof G.createImageBitmap === 'function') { const was = G.createImageBitmap; G.createImageBitmap = function (...a) { const by = who(); return was.apply(G, a).then((b) => flat(b, 'decoded picture', by)); }; }
  if (G.document) { const was = G.document.createElement; G.document.createElement = function (t, ...a) { const e = was.call(this, t, ...a); return String(t).toLowerCase() === 'canvas' ? flat(e, 'canvas', who()) : e; }; }

  // ---- on the card ----
  const size = (s) => (Array.isArray(s) || (s && s[Symbol.iterator]) ? [...s] : [s.width, s.height, s.depthOrArrayLayers]).map((x) => x || 1).concat(1, 1).slice(0, 3);
  function textureBytes(d) {
    const [w, h, layers] = size(d.size), f = d.format, bc = /^(bc\d+h?)-/.exec(f), per = bc ? BLOCK[bc[1]] : TEXEL[f] || TEXEL[f.replace(/(unorm|snorm|uint|sint|float).*$/, '')]; let sum = 0; if (!per) throw new Error('memory: no size known for ' + f);
    for (let k = 0; k < (d.mipLevelCount || 1); k++) { const a = Math.max(1, w >> k), b = Math.max(1, h >> k); sum += (bc ? Math.ceil(a / 4) * Math.ceil(b / 4) : a * b) * per * (d.dimension === '3d' ? Math.max(1, layers >> k) : layers); }
    return sum * (d.sampleCount || 1);
  }
  const enter = (o, kind, what, bytes) => { const r = { ref: new G.WeakRef(o), kind, what, bytes, who: who(), src: null, dead: false }; ofCard.set(o, r); card.push(r); return o; };
  const from = (r, view) => { if (!r || !view) return; const b = view.buffer || view, p = note(b, 'array', 'not seen being made; sent by ' + r.who); if (p) { p.onCard = true; r.src = p.ref; r.from = p.who; } };
  if (G.GPUDevice) {
    // no size is known for these, but the card's process grows with them: how many were made
    for (const n of ['createShaderModule', 'createRenderPipeline', 'createRenderPipelineAsync', 'createComputePipeline', 'createBindGroup']) wrap(G.GPUDevice.prototype, n, function (was, a) { made[n] = (made[n] || 0) + 1; return was.apply(this, a); });
    wrap(G.GPUDevice.prototype, 'createBuffer', function (was, a) { return enter(was.apply(this, a), 'buffer', a[0].label || '', a[0].size); });
    wrap(G.GPUDevice.prototype, 'createTexture', function (was, a) { const d = a[0], [w, h, n] = size(d.size); return enter(was.apply(this, a), (d.usage & 16) && !/^bc/.test(d.format) && !(d.mipLevelCount > 1) ? 'target' : 'picture', `${w}x${h}${n > 1 ? 'x' + n : ''} ${d.format}${d.sampleCount > 1 ? ' x' + d.sampleCount + ' samples' : ''}${d.label ? ' ' + d.label : ''}`, textureBytes(d)); });
    const end = function (was, a) { const r = ofCard.get(this); if (r) r.dead = true; return was.apply(this, a); };
    wrap(G.GPUBuffer.prototype, 'destroy', end); wrap(G.GPUTexture.prototype, 'destroy', end);
    wrap(G.GPUBuffer.prototype, 'getMappedRange', function (was, a) { const b = was.apply(this, a); mapped.set(b, ofCard.get(this)); return b; });
    wrap(G.GPUQueue.prototype, 'writeBuffer', function (was, a) { const r = ofCard.get(a[0]); if (r && !r.src) from(r, a[2]); return was.apply(this, a); });
    wrap(G.GPUQueue.prototype, 'writeTexture', function (was, a) { const r = ofCard.get(a[0].texture); if (r && !r.src) from(r, a[1]); return was.apply(this, a); });
    // three fills a new buffer through its mapped range, with set(): the one place its source can be seen
    wrap(Object.getPrototypeOf(G.Float32Array.prototype), 'set', function (was, a) { const r = mapped.get(this.buffer); if (r && !r.src) from(r, a[0]); return was.apply(this, a); });
  }

  const read = () => {
    const live = (r) => r.ref.deref(), sizeOf = (r) => { const o = live(r); return o ? (r.size ? r.size(o) : o.byteLength) : 0; };
    return { made: { ...made }, card: card.filter((r) => !r.dead && live(r)).map((r) => { const s = r.src && r.src.deref(); return { kind: r.kind, what: r.what, who: r.from ? `${r.from} (sent by ${r.who})` : r.who, bytes: r.bytes, kept: s ? s.byteLength : 0 }; }),
      page: page.map((r) => ({ kind: r.kind, who: r.who, bytes: sizeOf(r), onCard: r.onCard })).filter((r) => r.bytes > 0) };
  };
  G.__mem = { read };
}

/** Rows with the same words made one: [{ ..., bytes, n }], the biggest first. */
function sum(rows, key) {
  const by = new Map(); for (const r of rows) { const k = key(r), x = by.get(k) || { k, bytes: 0, n: 0, kept: 0, onCard: 0 }; x.bytes += r.bytes; x.n++; x.kept += r.kept || 0; if (r.onCard) x.onCard += r.bytes; by.set(k, x); }
  return [...by.values()].sort((a, b) => b.bytes - a.bytes);
}
module.exports = { hooks, sum };
