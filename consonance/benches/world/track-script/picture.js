'use strict';
/* picture.js: WHAT A SCRIPT DREW, AS A PICTURE. The recorded calls are painted again on canvases in a hidden browser, and the script's own fullscreenPass shader lays them over a picture. The shader is
 * read as GLSL after a few words are changed, so only plain HLSL goes through; what does not is an error, not a blank.
 *   widthsOf(base)      -> (font, text) => how wide it is at size 1, from the TTF file under base; -1 where there is none
 *   picturesOf(...)     -> [lines for a person], picture_<seconds>.png written into out */
const fs = require('fs'), path = require('path');
const { launch } = require('../../lib/hubworld.js'), { refuse } = require('../../lib/tree.js');

const fileOf = (base, font) => { const f = String(font).replace(/;.*$/, '').replace(/^[^:/\\]+:(?=.*\.ttf$)/i, ''); const p = base && /\.ttf$/i.test(f) ? path.join(base, f) : null; return p && fs.existsSync(p) ? p : null; };
function readWidths(file) {
  const b = fs.readFileSync(file), t = {}; for (let i = 0; i < b.readUInt16BE(4); i++) t[b.toString('latin1', 12 + 16 * i, 16 + 16 * i)] = b.readUInt32BE(20 + 16 * i);
  const upm = b.readUInt16BE(t.head + 18), many = b.readUInt16BE(t.hhea + 34); let c = null; for (let i = 0; i < b.readUInt16BE(t.cmap + 2); i++) { const o = t.cmap + b.readUInt32BE(t.cmap + 8 + 8 * i); if (b.readUInt16BE(o) === 4) c = o; } if (c === null) throw refuse(`${file}: no letter table of the usual kind`);
  const n = b.readUInt16BE(c + 6) / 2, end = c + 14, start = end + 2 * n + 2, delta = start + 2 * n, range = delta + 2 * n;
  const glyph = (u) => { for (let i = 0; i < n; i++) if (u <= b.readUInt16BE(end + 2 * i)) { const s = b.readUInt16BE(start + 2 * i); if (u < s) return 0; const r = b.readUInt16BE(range + 2 * i), d = b.readUInt16BE(delta + 2 * i); if (!r) return (u + d) & 0xffff; const g = b.readUInt16BE(range + 2 * i + r + 2 * (u - s)); return g ? (g + d) & 0xffff : 0; } return 0; };
  const seen = new Map(); return (s) => { let w = 0; for (const ch of s) { if (!seen.has(ch)) seen.set(ch, b.readUInt16BE(t.hmtx + 4 * Math.min(glyph(ch.codePointAt(0)), many - 1)) / upm); w += seen.get(ch); } return w; };
}
const FILES = new Map();
const widthsOf = (base) => (font, text) => { const f = fileOf(base, font); if (!f) return -1; if (!FILES.has(f)) FILES.set(f, readWidths(f)); return FILES.get(f)(text); };

/** in the page: paint the canvases, lay them over `behind` by the shader. -> the calls that were left out */
async function paint({ canvases, passes, shader, size, behind, images, fonts }) {
  document.title = 'zz-headless-test'; document.body.style.cssText = 'margin:0;background:#667'; const missed = new Set(), load = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('a picture did not load')); i.src = src; }), bytes = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  const names = {}; let k = 0; for (const [n, d] of Object.entries(fonts)) { names[n] = 'f' + k++; const f = new FontFace(names[n], bytes(d)); await f.load(); document.fonts.add(f); }
  const make = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h }), screen = make(...size), g = screen.getContext('2d'); document.body.replaceChildren(screen); if (behind) { const i = await load(behind), s = Math.max(size[0] / i.width, size[1] / i.height); g.drawImage(i, (size[0] - i.width * s) / 2, (size[1] - i.height * s) / 2, i.width * s, i.height * s); } else { g.fillStyle = '#667'; g.fillRect(0, 0, ...size); }
  const glOf = (c) => { const l = c.getContext('webgl2', { premultipliedAlpha: true, preserveDrawingBuffer: true }); if (!l) throw new Error('no WebGL here'); return l; };
  const program = (l, frag) => { const p = l.createProgram(); for (const [kind, s] of [[l.VERTEX_SHADER, '#version 300 es\nout vec2 vTex; void main() { vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2)); vTex = vec2(p.x, 1.0 - p.y); gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0); }'], [l.FRAGMENT_SHADER, frag]]) { const o = l.createShader(kind); l.shaderSource(o, s); l.compileShader(o); if (!l.getShaderParameter(o, l.COMPILE_STATUS)) throw new Error('the shader: ' + l.getShaderInfoLog(o)); l.attachShader(p, o); } l.linkProgram(p); l.useProgram(p); return p; };
  const pics = {}; for (const [n, im] of Object.entries(images)) { if (!im.bc7) { pics[n] = await load(im.url); continue; } const c = make(im.w, im.h), l = glOf(c), x = l.getExtension('EXT_texture_compression_bptc'); if (!x) throw new Error('this browser does not open BC7'); program(l, '#version 300 es\nprecision highp float; in vec2 vTex; uniform sampler2D t; out vec4 o; void main() { o = texture(t, vTex); }');
    l.bindTexture(l.TEXTURE_2D, l.createTexture()); l.compressedTexImage2D(l.TEXTURE_2D, 0, x.COMPRESSED_RGBA_BPTC_UNORM_EXT, im.w, im.h, 0, bytes(im.bc7)); l.texParameteri(l.TEXTURE_2D, l.TEXTURE_MIN_FILTER, l.LINEAR); l.viewport(0, 0, im.w, im.h); l.drawArrays(l.TRIANGLES, 0, 3); pics[n] = c; }
  const css = (c) => `rgba(${c[0] * 255},${c[1] * 255},${c[2] * 255},${c[3] ?? 1})`, made = {};
  for (const [name, { w, h, calls }] of Object.entries(canvases)) { const c = made[name] = make(w, h), p = c.getContext('2d'), stack = []; let way = [], tint = [];
    const poly = (l, col) => { p.fillStyle = css(col); p.beginPath(); l.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); p.fill(); };
    for (const [n, a] of calls) { if (n === 'clear') { p.clearRect(0, 0, w, h); if (a[0]) { p.fillStyle = css(a[0]); p.fillRect(0, 0, w, h); } } else if (n === 'ui.drawQuadFilled') poly(a.slice(0, 4), a[4]); else if (n === 'ui.drawTriangleFilled') poly(a.slice(0, 3), a[3]); else if (n === 'ui.drawRectFilled') poly([a[0], [a[1][0], a[0][1]], a[1], [a[0][0], a[1][1]]], a[2]);
      else if (n === 'ui.pathLineTo') way.push(a[0]); else if (n === 'ui.pathStroke') { p.strokeStyle = css(a[0]); p.lineWidth = a[2] || 1; p.lineJoin = 'round'; p.beginPath(); way.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); if (a[1]) p.closePath(); p.stroke(); way = []; }
      else if (n === 'ui.pushClipRect') { p.save(); p.beginPath(); p.rect(a[0][0], a[0][1], a[1][0] - a[0][0], a[1][1] - a[0][1]); p.clip(); } else if (n === 'ui.popClipRect') p.restore(); else if (n === 'ui.pushDWriteFont') stack.push(a[0]); else if (n === 'ui.popDWriteFont') stack.pop();
      else if (n === 'ui.dwriteDrawText') { p.font = `${a[1]}px ${names[stack.at(-1)] || 'Segoe UI'}`; p.fillStyle = css(a[3] || [1, 1, 1, 1]); p.fillText(a[0], a[2][0], a[2][1] + a[1]); }
      else if (n === 'ui.drawImage') { p.globalAlpha = (a[3] || [1, 1, 1, 1])[3]; p.drawImage(pics[a[0]], a[1][0], a[1][1], a[2][0] - a[1][0], a[2][1] - a[1][1]); p.globalAlpha = 1; }
      else if (n === 'ui.drawRectFilledMultiColor') { tint = a; const across = JSON.stringify(a[2]) !== JSON.stringify(a[3]) , f = across ? p.createLinearGradient(a[0][0], 0, a[1][0], 0) : p.createLinearGradient(0, a[0][1], 0, a[1][1]); f.addColorStop(0, css(a[2])); f.addColorStop(1, css(across ? a[3] : a[5])); p.fillStyle = f; p.fillRect(a[0][0], a[0][1], a[1][0] - a[0][0], a[1][1] - a[0][1]); }
      else missed.add(n); } }
  const wide = size[0] / passes.length; for (const [i, q] of passes.entries()) {
    const c = make(wide, size[1]), l = glOf(c), T = Object.keys(q.textures), V = Object.entries(q.values), typ = (v) => (Array.isArray(v) ? 'vec' + v.length : 'float');
    const body = shader.replace(/\bfloat([234])\b/g, 'vec$1').replace(/\blerp\b/g, 'mix').replace(/\bfrac\b/g, 'fract').replace(/(\w+)\.SampleLevel\(\s*sam\w+\s*,/g, 'textureLod($1,').replace(/vec4 main\(PS_IN pin\)/, 'vec4 whole(Pin pin)');
    const p = program(l, `#version 300 es\nprecision highp float;\n#define saturate(x) clamp(x, 0.0, 1.0)\nstruct Pin { vec2 Tex; }; in vec2 vTex; out vec4 o;\n${T.map((t) => `uniform sampler2D ${t};`).join('')}\n${V.map(([n, v]) => `uniform ${typ(v)} ${n};`).join('')}\n${body}\nvoid main() { Pin pin; pin.Tex = vTex; o = whole(pin); }`);
    for (const [n, v] of V) { const at = l.getUniformLocation(p, n), a = [v].flat(); if (at) l[`uniform${a.length}f`](at, ...a); }
    T.forEach((t, n) => { l.activeTexture(l.TEXTURE0 + n); l.bindTexture(l.TEXTURE_2D, l.createTexture()); l.texImage2D(l.TEXTURE_2D, 0, l.RGBA, l.RGBA, l.UNSIGNED_BYTE, made[q.textures[t]] || make(1, 1)); for (const k of [l.TEXTURE_WRAP_S, l.TEXTURE_WRAP_T]) l.texParameteri(l.TEXTURE_2D, k, l.CLAMP_TO_EDGE); l.texParameteri(l.TEXTURE_2D, l.TEXTURE_MIN_FILTER, l.LINEAR); l.uniform1i(l.getUniformLocation(p, t), n); });
    l.viewport(0, 0, wide, size[1]); l.drawArrays(l.TRIANGLES, 0, 3); g.drawImage(c, i * wide, 0); }
  return [...missed];
}

async function picturesOf({ r, times, base, behind, view, screen, out }) {
  const faces = view === 'triple' ? 3 : view === 'headset' ? 2 : 1, size = view === 'headset' ? [2000, 1100] : screen, url = (f) => `data:image/${/\.png$/i.test(f) ? 'png' : 'jpeg'};base64,${fs.readFileSync(f).toString('base64')}`, said = [], sizes = Object.fromEntries((r.canvases || []).map((c) => [c.name, c]));
  if (behind && !fs.existsSync(behind)) throw refuse(`behind: ${behind} is not there`); const browser = await launch(size); try { const page = await browser.newPage(); await page.setViewport({ width: size[0], height: size[1], deviceScaleFactor: 1 });
    for (const t of times) { const canvases = {}, images = {}, fonts = {}; let passes = [];
      for (const x of r.rows) { if (x.t > t + 1e-6) break; if (x.what !== 'draw') continue; const a = x.on || x.name === 'render.fullscreenPass' ? JSON.parse(x.args) : null;
        if (x.on) { if (x.name === 'clear') canvases[x.on] = { ...sizes[x.on], calls: [] }; const c = canvases[x.on] || (canvases[x.on] = { ...sizes[x.on], calls: [] }); c.calls.push([x.name, a]); } else if (x.name === 'render.fullscreenPass') { if (passes.length && passes[0].t !== x.t) passes = []; passes.push({ t: x.t, ...a[0] }); } }
      if (passes.length && t - passes[0].t > 0.11) passes = [];   // nothing was laid over the picture at that time
      for (const c of Object.values(canvases)) for (const [n, a] of c.calls) { if (n === 'ui.pushDWriteFont' && !fonts[a[0]]) { const f = fileOf(base, a[0]); if (f) fonts[a[0]] = fs.readFileSync(f).toString('base64'); }
        if (n === 'ui.drawImage' && !images[a[0]]) { const f = path.join(base, a[0]); if (!fs.existsSync(f)) throw refuse(`the script draws ${a[0]}, which is not beside it`); if (/\.dds$/i.test(f)) { const b = fs.readFileSync(f), w = b.readUInt32LE(16), h = b.readUInt32LE(12); if (b.toString('latin1', 84, 88) !== 'DX10' || b.readUInt32LE(128) !== 98) throw refuse(`${a[0]}: only BC7 is opened here`); images[a[0]] = { w, h, bc7: b.subarray(148, 148 + w * h).toString('base64') }; } else images[a[0]] = { url: url(f) }; } }
      const missed = await page.evaluate(paint, { canvases, passes, shader: r.shader, size, behind: behind ? url(path.resolve(behind)) : null, images, fonts }), file = `picture_${String(t).replace('.', '_')}.png`; fs.writeFileSync(path.join(out, file), await page.screenshot({ type: 'png' }));
      said.push(`${file}: ${passes.length ? `${passes.length} of ${faces} laid over it` : 'nothing was drawn then'}${missed.length ? '; LEFT OUT, not known here: ' + missed.join(', ') : ''}`); } } finally { await browser.close(); }
  return said;
}
module.exports = { widthsOf, picturesOf };
