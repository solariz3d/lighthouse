// home.js: the room as one ring. Each seat stands on it, a working seat lights its own part, the baton is the bright point, and a
// click on a seat shows what it is on and takes a line straight to it. The web is Signal Audio's own field (its noise, its ridge,
// its march), at rest. Everything shown is read from the app: nothing here is kept, and only Enter in the box sends anything.
// One function scope, so no name here can collide with the other scripts'.
(() => {
const root = document.getElementById('home');
if (!root) return;
const NOISE = `
vec3 mod289v3(vec3 x){return x-floor(x*(1./289.))*289.;}
vec4 mod289v4(vec4 x){return x-floor(x*(1./289.))*289.;}
vec4 permute(vec4 x){return mod289v4(((x*34.)+1.)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1./6.,1./3.);const vec4 D=vec4(0.,.5,1.,2.);
  vec3 i=floor(v+dot(v,C.yyy));vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);vec3 l=1.-g;
  vec3 i1=min(g,l.zxy);vec3 i2=max(g,l.zxy);
  vec3 x1=x0-i1+C.xxx;vec3 x2=x0-i2+C.yyy;vec3 x3=x0-D.yyy;
  i=mod289v3(i);
  vec4 p=permute(permute(permute(
    i.z+vec4(0.,i1.z,i2.z,1.))+i.y+vec4(0.,i1.y,i2.y,1.))+i.x+vec4(0.,i1.x,i2.x,1.));
  float n_=.142857142857;vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.*floor(p*ns.z*ns.z);
  vec4 x_=floor(j*ns.z);vec4 y_=floor(j-7.*x_);
  vec4 x=x_*ns.x+ns.yyyy;vec4 y=y_*ns.x+ns.yyyy;
  vec4 h=1.-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.+1.;vec4 s1=floor(b1)*2.+1.;
  vec4 sh=-step(h,vec4(0.));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);vec3 p1=vec3(a0.zw,h.y);
  vec3 p2=vec3(a1.xy,h.z);vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.);
  m=m*m;return 42.*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}`;
const VS = `attribute vec2 aPos;varying vec2 vUv;void main(){vUv=aPos*.5+.5;gl_Position=vec4(aPos,0.,1.);}`;
const FS = `precision highp float;
${NOISE}
uniform float uTime, uHold, uBaton, uPulse, uEnergy, uKick, uWebOn;
uniform vec3 uWavePos, uAudio;
uniform vec2 uWork[9];                     // each seat's angle and how hard it is working, 0 to 1
uniform vec3 uCam, uC1, uC2, uC3, uC4;
uniform vec2 uRes;
uniform float uAside;                      // how far the picture stands to the left, while the side is open
varying vec2 vUv;
const float R = 2.4, RT = 0.90;
float ang(float a, float b){ float d = a - b; return atan(sin(d), cos(d)); }
// ---- Signal Audio's traveller, at rest. This is its ridgedFBM: two octaves of 1 - |f(p)|, each scaled by a
// band of the music, squared. In Signal, loud bass makes the web swell. Here the ring is DRAWN WITH THAT:
// inside the torus the bands are turned up, as if the music were loud only there. Same field, same threads.
const float Z = 2.6;                       // how much finer the web is than the ring
float web(vec3 pz, float t, float band0, float band1, float dist){
  float n = 0.6 * (1.0 - abs(snoise(pz * 0.4 + vec3(0., 0., t)))) * band0;
  float w2 = 1.0 - smoothstep(26.0, 46.0, dist);
  if (w2 > 0.0) n += 0.3 * (1.0 - abs(snoise(pz * 0.8 + vec3(0., 0., t + 1.7)))) * band1 * w2;
  return n * n * 0.25;
}
// what travels: a shell from where the baton last landed, a steady leak of rings from where it is now, a kick from the sound
float carried(vec3 p, vec3 batonPos){
  float db = length(p - batonPos);
  float s1 = exp(-pow((length(p - uWavePos) - uPulse * 3.4) / 0.9, 2.0)) * exp(-uPulse * 0.2);
  float s2 = exp(-pow((db - uKick * 5.5) / 0.6, 2.0)) * exp(-uKick * 0.9);
  float ride = pow(max(0.0, sin(db * 1.15 - uTime * 2.4)), 6.0) * exp(-db * 0.085);
  return 3.4 * s1 + 2.6 * s2 + 2.4 * ride;
}
void main(){
  vec2 st = (vUv - 0.5) * 2.0; st.x *= uRes.x / uRes.y; st.x += uAside;
  vec3 ro = uCam;
  vec3 fw = normalize(vec3(0.5, -0.25, 0.0) - ro);
  vec3 rt = normalize(cross(fw, vec3(0., 1., 0.)));
  vec3 up = cross(rt, fw);
  vec3 rd = normalize(fw * 1.6 + rt * st.x + up * st.y);
  vec3 batonPos = vec3(cos(uBaton), 0.0, sin(uBaton)) * R;
  vec3 col = vec3(0.0); float acc = 0.0;
  float t = uTime * 0.02;                  // the web rests: it drifts, it does not travel
  float stepZ = 0.30, dist = 0.0;          // Signal's march, in the web's own units
  for (int i = 0; i < 140; i++) {
    dist += stepZ;
    if (dist > 70.0) break;
    vec3 p = ro + rd * (dist / Z);
    float dTube = length(vec2(length(p.xz) - R, p.y));
    float m = smoothstep(RT * 1.5, RT * 0.45, dTube);                  // 1 on the ring's core, fading out past the tube
    float bd = length(p - batonPos);
    col += uC4 * exp(-bd * bd * 26.0) * (stepZ / Z) * 9.0 * (1.0 - acc);        // the baton
    float energy = 0.0, near = 0.0;
    if (m > 0.002) {
      float here = atan(p.z, p.x);
      near = 0.35 * exp(-pow(ang(here, uHold) / 0.45, 2.0));
      for (int k = 0; k < 9; k++) near = max(near, uWork[k].y * exp(-pow(ang(here, uWork[k].x) / 0.34, 2.0)));
      // the ring's web is in flux: patches of it swell and thin, while the ring itself never goes out
      float life = mix(0.45, 1.0, smoothstep(-0.45, 0.35, snoise(p * 0.42 + vec3(2.0, uTime * 0.10, -uTime * 0.07))));
      energy = m * max(life * (0.6 + 0.4 * near), near);
    }
    float d = web(p * Z, t, mix(0.80, 1.02, clamp(0.3 * uAudio.x, 0.0, 1.0)), mix(0.80, 1.0, clamp(0.25 * uAudio.y, 0.0, 1.0)), dist);
    // On the ring MORE OF THE SAME RIDGES is shown: the cut is lowered, so each thread thickens where it already is
    // and fainter ones beside it come into view. Nothing moves or bends; the field's shape is Signal's everywhere.
    float cut = mix(0.100, 0.046, clamp(energy * 1.25, 0.0, 1.0));
    if (d < cut) { stepZ = min(stepZ * 1.025, 0.62); continue; }       // empty: stride on, as Signal does
    // from this far back the web has to be seen THROUGH, so it is kept to its ridges: thin, and not foggy
    d = smoothstep(cut, cut + 0.09, d) * 0.85;
    float e = carried(p, batonPos);
    float m1 = snoise(p * Z * 0.3 + vec3(1., 0., 3.0)) * 0.5 + 0.5;
    float m2 = snoise(p * Z * 0.25 + vec3(-2., 0., 5.0)) * 0.5 + 0.5;
    vec3 soul = uC1 * m1 + uC2 * (1.0 - m1) * m2 + uC3 * (1.0 - m1) * (1.0 - m2);
    float trail = exp(-pow(ang(atan(p.z, p.x), uBaton) / 0.18, 2.0)) * m;
    vec3 fc = soul + uC4 * (trail * 1.0 + e * 0.30);
    // the same threads, lit: strongly on the ring, most where the baton is, and wherever the leak is passing
    float bright = 1.0 + 9.0 * energy * (0.5 + 0.9 * near * uEnergy) + 1.3 * e + 0.6 * uAudio.x + 0.4 * uAudio.z;
    float alpha = min(d * stepZ * 0.16, 1.0 - acc);
    col += fc * (0.3 + d) * alpha * exp(-dist * 0.016) * bright * 2.4;
    acc += alpha;
    if (acc > 0.95) break;
    stepZ = min(stepZ * 1.015, 0.62);
  }
  col = vec3(1.0) - exp(-col * 0.6);                                   // Signal's tone map and colour lift
  float lum = dot(col, vec3(0.299, 0.587, 0.114));
  col = mix(vec3(lum), col, 1.55);
  col += uC2 * 0.03 * max(0.0, 0.15 - acc) * 1.5;
  col *= smoothstep(1.1, 0.45, length(vUv - 0.5) * 1.4);
  gl_FragColor = vec4(col, 1.0);
}`;
const R = 2.4, D2R = Math.PI / 180;
// round the ring the way the baton goes: librarian, chair, builders, Harmonia, librarian
const SEATS = {
  lib:   { name: 'Librarian', sub: 'maps and verifies', role: 'Maps the work against the room, then verifies each landing.', to: 'the chair', a: 90, tab: 'librarian' },
  chair: { name: 'Chair', sub: 'routes the work', role: 'Routes the work to the builders. Never lands it.', to: 'the builders', a: 0, tab: 'main' },
  P: { a: -40 }, E: { a: -63 }, C: { a: -81 }, B: { a: -99 }, A: { a: -117 }, O: { a: -140 },
  harm:  { name: 'Harmonia', sub: 'lands it', role: 'Joins the builders\' pieces, tests them once and lands them.', to: 'the librarian', a: 180, tab: 'harmonia' },
  third: { name: 'Third Place', sub: 'the between', role: 'Off the loop. Its one way out is a ring to the librarian.', to: 'the librarian', tab: 'thirdplace' },
};
for (const k of 'ABCEOP') Object.assign(SEATS[k], { name: k, full: 'Pane ' + k, role: 'Builds its own piece, then hands it on.', to: 'Harmonia', tab: 'terminal', small: true });
const ROLE = { main: 'chair', librarian: 'lib', harmonia: 'harm', third_place: 'third' };
const HOLDER = { chair: 'chair', librarian: 'lib', harmonia: 'harm' };
const AFTER = { lib: 'Chair', chair: 'the builders', harm: 'Librarian' };
const ON_RING = Object.keys(SEATS).filter((k) => SEATS[k].a !== undefined);

const at = (id) => document.getElementById(id);
const cv = at('homeweb'), box = at('homeseats'), side = at('homeside'), say = at('homesay');
for (const k in SEATS) {
  const s = SEATS[k], b = document.createElement('button');
  b.className = 'hseat' + (s.small ? ' small' : '');
  b.innerHTML = (s.small ? '<span class="hobj"></span><span class="hdot"></span><span class="hnm"></span>' : '<span class="hdot"></span><span class="hnm"></span><span class="hsub"></span>');
  b.querySelector('.hnm').textContent = s.name;
  if (s.sub) b.querySelector('.hsub').textContent = s.sub;
  b.onclick = () => openSide(k);
  box.appendChild(b);
  Object.assign(s, { el: b, work: 0, heat: 0, last: 0 });
}

// ---- who is who: a pane is a seat by its role, or a builder by its letter
function seatOf(id) {
  const p = panes.get(id);
  if (!p) return null;
  if (ROLE[p.role]) return ROLE[p.role];
  const l = paneLetters[id];
  return l && SEATS[l] && SEATS[l].small ? l : null;
}
function paneOf(k) {
  for (const [id, p] of panes) if (seatOf(id) === k && !p.el.classList.contains('dead')) return id;
  return null;
}
const clean = (t) => String(t || '').replace(/[*`#]/g, '').trim();

// ---- what the room is doing
let room = { seats: {}, baton: {} }, failed = '', said = {}, picked = null;
const WORKS_FOR = 6000;   // a pane redraws its clock about once a second while it works; this long without a byte is a pause
const working = (s, now) => s.last && now - s.last < WORKS_FOR;
async function readRoom() {
  try { room = await inv('home_state'); failed = ''; } catch (e) { failed = String(e); }
  const b = room.baton || {}, to = HOLDER[b.to] || (SEATS[b.to] ? b.to : null);
  if (to && to !== holder) { const first = !holder; holder = to; passTo(SEATS[to].a * D2R, first); }
  words();
}
function words() {
  const now = Date.now();
  for (const k in SEATS) {
    const s = SEATS[k], job = (room.seats || {})[k], on = working(s, now), up = !!paneOf(k);
    s.el.classList.toggle('hold', on); s.el.classList.toggle('dim', !up); s.el.classList.toggle('baton', k === holder);
    if (s.small) s.el.querySelector('.hobj').textContent = job && !job.done ? job.objective : '';
  }
  const names = ON_RING.filter((k) => working(SEATS[k], now)).map((k) => SEATS[k].full || SEATS[k].name);
  at('homehead').textContent = failed ? 'The room could not be read' : !names.length ? 'All quiet'
    : names.length === 1 ? names[0] + ' is working' : names.length > 3 ? names.length + ' seats working' : names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1] + ' are working';
  at('homehead').title = failed;
  at('homenext').textContent = holder ? (SEATS[holder].small ? 'Harmonia' : AFTER[holder]) : '';
  at('homenextrow').hidden = !holder;
  if (picked) fillSide();
}

// ---- the side: what one seat is on, its last words, and a line straight to it
function openSide(k) {
  picked = picked === k ? null : k;
  for (const j in SEATS) SEATS[j].el.classList.toggle('sel', j === picked);
  side.hidden = !picked;
  if (picked) { at('homesent').textContent = ''; say.value = ''; fillSide(); }
}
function fillSide() {
  const s = SEATS[picked], job = (room.seats || {})[picked], id = paneOf(picked), turn = id && lastTurn.get(id);
  at('homename').textContent = s.full || s.name;
  at('homerole').textContent = s.role;
  at('homejobrow').hidden = !job;
  if (job) { at('homejoblab').textContent = job.done ? 'Just finished' : 'Working on'; at('homejob').textContent = job.objective; }
  at('homestate').textContent = !id ? 'Not open.' : working(s, Date.now()) ? 'Working now.' : 'Waiting.';
  const t = said[id] || (turn && turn.role === 'assistant' ? turn.text : '');
  at('homesaidrow').hidden = !t;
  if (at('homesaid').textContent !== clean(t)) at('homesaid').textContent = clean(t);
  at('hometo').textContent = s.to;
  say.disabled = !id; at('homeopen').disabled = !id;
}
at('homex').onclick = () => openSide(picked);
at('homeopen').onclick = () => {
  const id = paneOf(picked), tab = document.querySelector('.tabs button[data-tab="' + SEATS[picked].tab + '"]');
  if (!id || !tab) return;
  tab.click();
  const p = panes.get(id);
  setTimeout(() => { p.el.scrollIntoView({ block: 'nearest' }); p.term.focus(); }, 60);
};
say.addEventListener('keydown', async (e) => {
  e.stopPropagation();
  const text = say.value.trim(), id = paneOf(picked);
  if (e.key === 'Escape') { openSide(picked); return; }
  if (e.key !== 'Enter' || e.isComposing || !text || !id) return;
  const to = picked, name = SEATS[to].full || SEATS[to].name;
  say.disabled = true; at('homesent').textContent = 'Sending…';
  let out;
  try { out = await injectAndSend(id, text); } catch (err) { out = { outcome: 'failed', why: String(err) }; }
  const bad = out.outcome === 'failed' ? 'Not sent: ' + out.why : notSentWords(id, out);
  if (picked !== to) { setStatus(bad || 'sent to ' + name); return; }
  say.disabled = false;
  if (!bad) say.value = '';   // words that did not go in stay in the box
  at('homesent').textContent = bad || 'Sent to ' + name + '.';
  say.focus();
});

// ---- the app's own events: output is a seat at work, a turn is what it said, the Listen tab's sound is the music
let snd = [0, 0, 0], sndAt = 0;
const ev = window.__TAURI__.event.listen;
ev('pty-output', (e) => { const k = seatOf(e.payload.pane); if (k) { const s = SEATS[k]; s.last = Date.now(); s.heat = Math.min(1, s.heat + 0.12); } });
ev('turn', (e) => { const { pane, role, text } = e.payload; if (role === 'assistant' && clean(text)) said[pane] = text; });
ev('spectrum', (e) => {
  const b = e.payload && (e.payload.bands || e.payload.spectrum || e.payload.field);
  if (!Array.isArray(b) || b.length < 6) return;
  const n = b.length, avg = (x, y) => { let t = 0; for (let i = x; i < y; i++) t += Number(b[i]) || 0; return Math.min(1, t / Math.max(1, y - x)); };
  const v = [avg(0, n / 6 | 0), avg(n / 6 | 0, n / 2 | 0), avg(n / 2 | 0, n)];
  snd = snd.map((x, i) => x + (v[i] - x) * 0.35); sndAt = Date.now();
});

// ---- the web
let gl, U, holder = null, batonA = -90 * D2R, fromA = batonA, toA = batonA, moveT0 = -9, pulseT0 = -99, wavePos = [0, 0, -R], clock = 0, lastMs = 0, drawing = false, landing = false, aside = 0;
function passTo(a, still) {
  let d = ((a - batonA) % (2 * Math.PI) + 3 * Math.PI) % (2 * Math.PI) - Math.PI;   // the short way round
  if (Math.abs(Math.abs(d) - Math.PI) < 1e-6) d = -Math.PI;                          // straight across: the way the baton goes
  fromA = still ? a : batonA; toA = still ? a : batonA + d; moveT0 = clock; landing = !still;
  if (still) batonA = a;
}
function start() {
  gl = cv.getContext('webgl', { antialias: false });
  if (!gl) { at('homehead').title = 'this machine gave no drawing surface'; return false; }
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error('home web: ' + gl.getShaderInfoLog(s)); return s; };
  const prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog); gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'aPos'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  U = {}; for (const n of ['uTime', 'uHold', 'uBaton', 'uPulse', 'uEnergy', 'uKick', 'uWavePos', 'uAudio', 'uCam', 'uC1', 'uC2', 'uC3', 'uC4', 'uRes', 'uWork', 'uAside']) U[n] = gl.getUniformLocation(prog, n);
  return true;
}
cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); gl = null; });
const shown = () => root.classList.contains('active') && !document.hidden;
function frame(ms) {
  if (!shown()) { drawing = false; return; }   // another tab, or the window put away: nothing is drawn at all
  requestAnimationFrame(frame);
  if (!document.hasFocus() && ms - lastMs < 48) return;   // another window has the keys: twenty a second is enough to see it live
  const dt = Math.min((ms - lastMs) / 1000, 0.1); lastMs = ms; clock += dt;
  if (!gl && !start()) return;
  const W = root.clientWidth, H = root.clientHeight, w = Math.max(1, Math.floor(W * 0.75)), h = Math.max(1, Math.floor(H * 0.75));
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); }
  let k = Math.min((clock - moveT0) / 1.3, 1); k = k * k * (3 - 2 * k);
  batonA = fromA + (toA - fromA) * k;
  if (k >= 1 && landing) { landing = false; pulseT0 = clock; wavePos = [Math.cos(toA) * R, 0, Math.sin(toA) * R]; }
  const now = Date.now(), work = new Float32Array(18);
  ON_RING.forEach((id, i) => {
    const s = SEATS[id]; s.heat *= Math.exp(-dt * 0.7);
    const goal = working(s, now) ? 0.55 + 0.45 * s.heat : 0;
    s.work += (goal - s.work) * (1 - Math.exp(-dt * 1.6));
    work[i * 2] = s.a * D2R; work[i * 2 + 1] = s.work;
  });
  if (now - sndAt > 400) snd = snd.map((x) => x * Math.exp(-dt * 3));
  const t = clock, az = -90 * D2R + Math.sin(t * 0.07) * 0.16, el = 0.56, dist = Math.max(6.5, 6.5 * 1.5 / (W / H));   // a narrow window stands further back, so no name leaves it
  const cam = [Math.cos(az) * Math.cos(el) * dist + 0.5, Math.sin(el) * dist, Math.sin(az) * Math.cos(el) * dist];
  gl.uniform1f(U.uTime, t); gl.uniform1f(U.uHold, batonA); gl.uniform1f(U.uBaton, batonA); gl.uniform1f(U.uPulse, Math.max(t - pulseT0, 0)); gl.uniform1f(U.uEnergy, 1); gl.uniform1f(U.uKick, 99);
  aside += ((side.hidden ? 0 : Math.min(side.offsetWidth / 2 + 10, W * 0.2)) - aside) * (1 - Math.exp(-dt * 5));
  gl.uniform1f(U.uAside, 2 * aside / H);
  gl.uniform3fv(U.uWavePos, wavePos); gl.uniform3fv(U.uAudio, snd); gl.uniform3fv(U.uCam, cam); gl.uniform2f(U.uRes, w, h); gl.uniform2fv(U.uWork, work);
  gl.uniform3f(U.uC1, 0.21, 0.78, 1); gl.uniform3f(U.uC2, 0.49, 0.36, 1); gl.uniform3f(U.uC3, 1, 0.44, 0.85); gl.uniform3f(U.uC4, 1, 0.88, 0.74);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  place(cam, W, H);
}
// the names hang on the same camera as the web
function place(cam, W, H) {
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const nrm = (a) => { const l = Math.hypot(...a); return a.map((x) => x / l); }, crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const fw = nrm(sub([0.5, -0.25, 0], cam)), rt = nrm(crs(fw, [0, 1, 0])), up = crs(rt, fw);
  for (const k in SEATS) {
    const s = SEATS[k], o = s.small ? 1.42 : 1.5;
    const p = s.a === undefined ? [0, 0, 0] : [Math.cos(s.a * D2R) * R * o, s.small ? -0.1 : 0.35, Math.sin(s.a * D2R) * R * o];
    const v = sub(p, cam), z = dot(v, fw);
    s.el.style.left = (1.6 * dot(v, rt) / z / (W / H) * 0.5 + 0.5) * W - aside + 'px';
    s.el.style.top = (0.5 - 1.6 * dot(v, up) / z * 0.5) * H + 'px';
  }
}
function wake() { if (!shown()) return; readRoom(); if (!drawing) { drawing = true; requestAnimationFrame((ms) => { lastMs = ms; frame(ms); }); } }
document.querySelector('.tabs button[data-tab="home"]').addEventListener('click', () => setTimeout(wake, 0));
document.addEventListener('visibilitychange', wake);
setInterval(() => { if (shown()) readRoom(); }, 2500);
setInterval(() => { if (shown()) words(); }, 1000);
wake();
})();
