// world.js (L318, pane A, scratch): the hub's world layer prototype. Full window, no controls of its own; a mode's UI goes over it.
// One T-180 car (converted by kn5scene.cjs from the builder's own readers) centred on a turntable, in one of the builder's void looks:
// the look's sky (the builder's own sky GLSL, app/preview/sky/<style>.js, rendered once into an equirect environment), its fog-coloured
// ground with its grid colour, and a platform ringed in its accent.
// Two renderers of one scene: RASTER (three.js WebGPURenderer, PBR + environment + area lights) while anything moves, and PATH TRACED
// (three-gpu-pathtracer 0.0.30, WebGPUPathTracer, progressive) once still. URL: ?car=&skin=&look=&mode=raster|trace
// window.W is the measuring surface for the headless driver (drive.cjs); the page itself draws nothing but the world.
import * as THREE from 'three/webgpu';
import { RectAreaLightTexturesLib } from 'three/addons/lights/RectAreaLightTexturesLib.js';
import { WebGPUPathTracer } from 'three-gpu-pathtracer/webgpu';

const Q = new URLSearchParams(location.search);
const CAR = Q.get('car') || 'ma_t180_typee', SKIN = Q.get('skin') || 'mantani', LOOK = Q.get('look') || 'sigil';
const lin = (c) => c.map((x) => Math.pow(x, 2.2));
const W = (window.W = { log: [], ready: null });
const say = (s) => { W.log.push(s); console.log(s); };

// ---- the sky: the builder's skyPattern into an equirect, in a WebGL2 context of its own (GLSL ES 1.00, as the builder runs it) ----
function skyEquirect(look, w = 4096, h = 2048) {
  const data = new Float32Array(w * h * 4);
  if (!look.glsl) { const c = lin(look.sky); for (let i = 0; i < w * h; i++) data.set([c[0], c[1], c[2], 1], i * 4); }
  else {
    const cv = new OffscreenCanvas(w, h), gl = cv.getContext('webgl2', { antialias: false, preserveDrawingBuffer: true });
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
    const VS = 'attribute vec2 aPos; varying vec2 vUv; void main(){ vUv = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }';
    // the builder's sky pass (app/preview/renderer.js skyFS) with the view ray replaced by the equirect direction three.js samples with
    const FS = `precision highp float; varying vec2 vUv; uniform vec3 uSky; uniform vec3 uSkyA; uniform vec3 uSkyB; uniform vec3 uSkyC; uniform float uTime; uniform float uPx;
vec3 vRay;   // the builder's varying (the view ray); here the equirect direction, unit length, set before skyPattern runs
${look.glsl}
void main(){ float phi = (vUv.x - 0.5) * 6.2831853, th = (vUv.y - 0.5) * 3.1415927; vec3 d = vec3(cos(th) * cos(phi), sin(th), cos(th) * sin(phi)); vRay = d;
 gl_FragColor = vec4(clamp(skyPattern(normalize(d), uTime), 0.0, 1.0), 1.0); }`;
    const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); gl.useProgram(p);
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(p, 'aPos'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    const u = (n) => gl.getUniformLocation(p, n);
    gl.uniform3fv(u('uSky'), look.sky); gl.uniform3fv(u('uSkyA'), look.skyA); gl.uniform3fv(u('uSkyB'), look.skyB); gl.uniform3fv(u('uSkyC'), look.skyC);
    gl.uniform1f(u('uTime'), 0); gl.uniform1f(u('uPx'), 6.2831853 / w);
    gl.viewport(0, 0, w, h); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    const px = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
    for (let i = 0; i < px.length; i += 4) { data[i] = Math.pow(px[i] / 255, 2.2); data[i + 1] = Math.pow(px[i + 1] / 255, 2.2); data[i + 2] = Math.pow(px[i + 2] / 255, 2.2); data[i + 3] = 1; }
  }
  const t = new THREE.DataTexture(data, w, h, THREE.RGBAFormat, THREE.FloatType);
  t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.LinearSRGBColorSpace; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearFilter; t.needsUpdate = true;
  return t;
}

// ---- the ground: the look's fog colour, the builder's grid colour as 1 m lines (the builder draws its grid at y = 0) ----
function groundTexture(look) {
  const n = 512, cv = new OffscreenCanvas(n, n), g = cv.getContext('2d');
  const css = (c) => `rgb(${c.map((x) => Math.round(x * 255)).join(',')})`;
  g.fillStyle = css(look.fog); g.fillRect(0, 0, n, n);
  g.strokeStyle = css(look.grid); g.globalAlpha = 0.55; g.lineWidth = 3;
  for (let k = 0; k <= 8; k++) { const x = (k * n) / 8; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, n); g.stroke(); g.beginPath(); g.moveTo(0, x); g.lineTo(n, x); g.stroke(); }
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

// ---- AC material -> PBR. The inputs are the builder's aclook numbers (scene.json .ac) and the kn5's props; the mapping is MINE (stated,
// not measured against AC): roughness from ksSpecularEXP (Blinn exponent -> sqrt(2 / (exp + 2))), a reflective shader with fresnelMaxLevel >= 1 is
// metal, the MultiMap car paint gets a clear coat, alpha-blended materials stay alpha-blended.
function pbrFor(m, tex) {
  const exp = m.ac.specularExp || 1, rough = Math.min(1, Math.max(0.04, Math.sqrt(2 / (exp + 2))));
  const p = { color: 0xffffff, roughness: rough, metalness: 0, side: THREE.FrontSide };
  const map = m.samplers.txDiffuse && tex(m.samplers.txDiffuse, true); if (map) p.map = map;
  const nrm = m.samplers.txNormal && !/7F7FFF/i.test(m.samplers.txNormal) && tex(m.samplers.txNormal, false); if (nrm) p.normalMap = nrm;
  const fres = m.props.fresnelMaxLevel ? m.props.fresnelMaxLevel.a : 0;
  if (/MultiMap/.test(m.shader)) Object.assign(p, { roughness: 0.38, clearcoat: 1, clearcoatRoughness: 0.04 });
  else if (/Reflection/.test(m.shader) && fres >= 1) Object.assign(p, { metalness: m.ac.specular >= 0.9 ? 1 : 0.85, roughness: Math.min(rough, 0.3) });
  if (m.shader === 'ksTyres') p.roughness = 0.88;
  if (m.name === 'mirror') Object.assign(p, { metalness: 1, roughness: 0.02, map: null });
  if (m.alphaBlend) Object.assign(p, { transparent: true, depthWrite: false, roughness: 0.05 });
  if (m.alphaTested) Object.assign(p, { alphaTest: 0.5 });
  return new THREE.MeshPhysicalMaterial(p);
}

async function loadCar(base) {
  const scene = await (await fetch(base + 'scene.json')).json(), bin = await (await fetch(base + 'scene.bin')).arrayBuffer();
  const cache = new Map(), loader = new THREE.TextureLoader();
  const pending = [];
  const tex = (name, srgb) => {
    const key = name + srgb; if (cache.has(key)) return cache.get(key);
    const e = scene.textures[name]; if (!e) return null;
    const t = loader.load(base + e.file); t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.flipY = false; t.anisotropy = 8;
    pending.push(new Promise((r) => { const img = new Image(); img.onload = r; img.onerror = r; img.src = base + e.file; }));
    cache.set(key, t); return t;
  };
  const mats = scene.materials.map((m) => pbrFor(m, tex));
  const g = new THREE.Group();
  for (const m of scene.meshes) {
    if (!m.visible) continue;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(bin, m.pos, m.nv * 3), 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(bin, m.nrm, m.nv * 3), 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(bin, m.uv, m.nv * 2), 2));
    geo.setIndex(new THREE.BufferAttribute(new Uint32Array(new Uint16Array(bin, m.idx, m.ni)), 1));   // one index type for the BVH
    geo.computeTangents?.();
    const mesh = new THREE.Mesh(geo, mats[m.material]); mesh.name = m.name; mesh.castShadow = true; mesh.receiveShadow = true; g.add(mesh);
  }
  await Promise.all(pending);
  const { lo, hi } = scene.bounds;
  g.position.set(-(lo[0] + hi[0]) / 2, -lo[1], -(lo[2] + hi[2]) / 2);   // centred on the turntable, wheels on its top
  return { group: g, size: [hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]], meta: scene };
}

async function main() {
  const looks = await (await fetch('./out/themes.json')).json(), look = looks[LOOK];
  if (!look) throw new Error('no look ' + LOOK);
  const canvas = document.createElement('canvas'); document.body.appendChild(canvas);
  const renderer = new THREE.WebGPURenderer({ canvas, antialias: true, trackTimestamp: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(1); renderer.setSize(innerWidth, innerHeight, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  await renderer.init();
  THREE.RectAreaLightNode.setLTC(RectAreaLightTexturesLib.init());
  const backend = renderer.backend, dev = backend.isWebGPUBackend ? backend.device : null, ai = dev && dev.adapterInfo;
  W.backend = backend.isWebGPUBackend ? 'WebGPU' : 'WebGL2 fallback';
  W.adapter = ai ? { vendor: ai.vendor, architecture: ai.architecture, device: ai.device, description: ai.description } : null;
  W.timestamp = !!(dev && dev.features.has('timestamp-query'));

  const scene = new THREE.Scene();
  const t0 = performance.now(); const env = skyEquirect(look); W.skyMs = performance.now() - t0;
  scene.background = env; scene.environment = env; scene.environmentIntensity = 0.6; scene.backgroundIntensity = 1;

  // the ground and the turntable
  const gt = groundTexture(look); gt.repeat.set(22.5, 22.5);
  const fc = new OffscreenCanvas(256, 256), fg = fc.getContext('2d'), rg = fg.createRadialGradient(128, 128, 0, 128, 128, 128);
  rg.addColorStop(0, '#fff'); rg.addColorStop(0.22, '#fff'); rg.addColorStop(1, '#000'); fg.fillStyle = rg; fg.fillRect(0, 0, 256, 256);
  const fade = new THREE.CanvasTexture(fc);
  const ground = new THREE.Mesh(new THREE.CircleGeometry(90, 128).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: gt, alphaMap: fade, transparent: true, depthWrite: true, roughness: 0.85, metalness: 0 }));
  ground.receiveShadow = true; scene.add(ground);
  const turn = new THREE.Group(); scene.add(turn);
  const H = 0.16, R = 3.6;
  const deck = new THREE.Mesh(new THREE.CylinderGeometry(R, R + 0.05, H, 160), new THREE.MeshPhysicalMaterial({ color: new THREE.Color().setRGB(...lin(look.fog)).multiplyScalar(0.35), roughness: 0.32, metalness: 0.2, clearcoat: 0.6, clearcoatRoughness: 0.1 }));
  deck.position.y = H / 2; deck.receiveShadow = true; deck.castShadow = true; turn.add(deck);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(R + 0.03, 0.022, 12, 240).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x000000, emissive: new THREE.Color().setRGB(...lin(look.accent)), emissiveIntensity: 3 }));
  rim.position.y = H; turn.add(rim);

  const car = await loadCar(`./out/${CAR}/${SKIN}/`); car.group.position.y += H; turn.add(car.group);
  W.car = { name: CAR, skin: SKIN, size: car.size, meshes: car.group.children.length, tris: car.group.children.reduce((s, m) => s + m.geometry.index.count / 3, 0) };

  // showroom light: an overhead soft box, two long side strips, a soft key from above-front for the contact shadow
  const box = new THREE.RectAreaLight(0xfff4e8, 4.0, 6, 3); box.position.set(0, 5.5, 0); box.lookAt(0, 0, 0); scene.add(box);
  const s1 = new THREE.RectAreaLight(0xe8f0ff, 2.5, 0.5, 7); s1.position.set(-6, 2.2, 0); s1.lookAt(0, 0.8, 0); scene.add(s1);
  const s2 = s1.clone(); s2.position.set(6, 2.2, 0); s2.lookAt(0, 0.8, 0); scene.add(s2);
  const key = new THREE.DirectionalLight(0xffffff, 1.2); key.position.set(3, 9, 4); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 25 }); key.shadow.radius = 6; scene.add(key);

  const camera = new THREE.PerspectiveCamera(30, innerWidth / innerHeight, 0.1, 600);
  const L = Math.max(car.size[0], car.size[2]);
  camera.position.set(L * 1.05, 1.7, L * 1.45); camera.lookAt(0, 0.75, 0);
  scene.fog = null;   // the path tracer has no screen fog; the ground fades into the sky by distance and the horizon

  W.renderer = renderer; W.scene = scene; W.camera = camera; W.turn = turn;
  let tracer = null;
  W.raster = () => renderer.render(scene, camera);
  W.done = () => backend.device ? backend.device.queue.onSubmittedWorkDone() : Promise.resolve();
  W.tracer = async () => {
    if (tracer) return tracer;
    tracer = new WebGPUPathTracer(renderer);
    tracer.renderDelay = 0; tracer.fadeDuration = 0; tracer.minSamples = 0; tracer.dynamicLowRes = false; tracer.maxBounces = 6;
    const t = performance.now(); await tracer.setScene(scene, camera); W.setSceneMs = performance.now() - t;
    return tracer;
  };
  W.resize = (w, h) => { renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); if (tracer) tracer.updateCamera(); };
  renderer.render(scene, camera); await W.done();
  say(`ready: ${W.backend} ${JSON.stringify(W.adapter)} timestamp=${W.timestamp} sky ${W.skyMs.toFixed(0)} ms, car ${W.car.tris} tris`);
}
W.ready = main().then(() => true, (e) => { say('FAILED: ' + (e && e.stack || e)); throw e; });
