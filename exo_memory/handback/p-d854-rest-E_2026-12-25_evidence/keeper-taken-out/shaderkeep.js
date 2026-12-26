// app/home/world/shaderkeep.js: THE SHADERS OF THE OPENING, KEPT FOR THE NEXT ONE, with no DOM.
//
// The browser keeps built shaders on the disk, by their text, from one opening to the next and from one version of the program to the next. But its store is small (6 MB) and the one used longest
// ago goes first: the places outside bring some nine hundred that push out all the hub's own, so every opening built those anew, for some five seconds. Here the hub's are written down as
// the page asks for them, and once every place stands they are built once more, a few at a time, so that they are the last in the store: the next opening finds them there.
// On a device of their own, for the page's own device hands back what it has and the store hears nothing of it; that device is put away after. Nothing is drawn with them.
//
//   const keep = writeShaders(device)      stands before the device's own calls from here on
//   keep.stop()                            no more is written down; the device has its own calls back
//   keep.again(open, { atOnce, alive })    open() -> a Promise of another device of the same card, asked for as the first was; atOnce: how many are built side by side; alive() false: no more is begun
//                                          -> a Promise of { built, failed }. What was written down is let go
const CALLS = ['createShaderModule', 'createBindGroupLayout', 'createPipelineLayout', 'createRenderPipeline', 'createRenderPipelineAsync'];

export function writeShaders(device) {
  if (!device || CALLS.some((k) => typeof device[k] !== 'function')) throw new Error('WORLD_SHADERKEEP: needs a GPUDevice');
  const own = {}, stood = {}, made = new Map(); let asked = [], on = true;   // made: each layout and module of the first device to { call, d }, what it was asked with
  // the page fills one descriptor again and again, so what is written down is a copy; what the device made stays itself
  const copy = (v) => { if (v === null || typeof v !== 'object' || made.has(v)) return v; if (ArrayBuffer.isView(v)) return v.slice(); if (Array.isArray(v)) return v.map(copy); if (typeof v[Symbol.iterator] === 'function') return [...v].map(copy); const o = {}; for (const k in v) if (v[k] !== undefined) o[k] = copy(v[k]); return o; };
  for (const k of CALLS) { own[k] = device[k]; const pipe = k.startsWith('createRenderPipeline');
    stood[k] = device[k] = function (d) { if (on && pipe) asked.push(copy(d)); const it = own[k].apply(device, arguments); if (on && !pipe) made.set(it, { call: k, d: copy(d) }); return it; }; }
  const stop = () => { if (!on) return; on = false; for (const k of CALLS) if (device[k] === stood[k]) device[k] = own[k]; };
  const again = async (open, { atOnce = 2, alive = () => true } = {}) => { stop(); const list = asked; asked = []; const out = { built: 0, failed: 0 }; if (!list.length || !alive()) { made.clear(); return out; }
    const other = await open(), theirs = new Map();
    // a descriptor of the first device as the other's: each layout and module it names is made there once
    const there = (v) => { if (v === null || typeof v !== 'object' || ArrayBuffer.isView(v)) return v; if (made.has(v)) { if (!theirs.has(v)) { const { call, d } = made.get(v); theirs.set(v, other[call](there(d))); } return theirs.get(v); } if (Array.isArray(v)) return v.map(there); const o = {}; for (const k in v) o[k] = there(v[k]); return o; };
    const one = async () => { while (list.length && alive()) { try { await other.createRenderPipelineAsync(there(list.shift())); out.built++; } catch (e) { out.failed++; } } };
    try { await Promise.all(Array.from({ length: Math.max(1, atOnce) }, one)); } finally { made.clear(); list.length = 0; other.destroy(); }
    return out; };
  return { stop, again, count: () => asked.length };
}
