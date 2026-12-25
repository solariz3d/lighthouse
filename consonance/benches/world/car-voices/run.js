'use strict';
/* car-voices: hear the hub's cars away from the hub. Each car of a game folder is read, unpacked and played by the checkout's own files (app/home/world/sound/), in a headless,
 * muted browser on a clock of its own, so nothing is heard and a run takes no longer than the sums. Out come the sounds, figures for each, how alike any two are, and a page. */
const fs = require('fs'), http = require('http'), path = require('path');
const { launch } = require('../../lib/hubworld.js'), T = require('../../lib/tree.js');
const SOUND = 'app/home/world/sound', RATE = 48000, TYPES = { '.js': 'text/javascript', '.html': 'text/html' };

// ---- in the page: one car of one checkout, as the hub makes it, on a clock that does not wait ----
const inPage = async ({ n, co, take, stand, car, says, seconds, revs, off, seed }) => {
  const S = `/co/${co}/home/world/sound/`, { makeEngine, buffersOf } = await import(S + 'engine.js');
  const t0 = performance.now(), worker = new Worker(S + 'bank-worker.js', { type: 'module' });
  const texts = says ? await Promise.all(['coords', 'words'].map(async (w) => { const r = await fetch(`/text?car=${car}&which=${w}`); return r.ok ? r.text() : null; })) : [null, null];
  const v = await new Promise((res, rej) => { worker.onerror = (e) => rej(new Error('the worker failed: ' + e.message)); worker.onmessage = async ({ data: d }) => {
    if (d.ask) { const r = await fetch(`/bank?car=${car}&from=${d.from}&len=${d.len}`), bytes = new Uint8Array(await r.arrayBuffer()); worker.postMessage({ id: d.id, ask: d.ask, total: Number(r.headers.get('x-total')), bytes }); return; }
    if (d.ok) res(d.voice); else rej(new Error(d.message)); }; worker.postMessage({ id: 1, says: { coords: texts[0], words: texts[1] } }); }).finally(() => worker.terminate());
  const read = performance.now() - t0, ctx = new OfflineAudioContext(take ? 2 : 1, Math.round(seconds * 48000), 48000); let s = seed; const random = () => (s = (s * 16807) % 2147483647) / 2147483647;
  // in the hall: the checkout's own room for sound, the car in a bay of a hub of 14 and the listener on foot, 5 m behind it or across the ring from it, facing it
  let hall = null; if (take) {
    const [{ makeSoundscape }, { placeAt }, { hubSizes }, { makeThunder }] = await Promise.all([import(S + 'sources.js'), import(S + 'places.js'), import(`/co/${co}/home/world/hub/sizes.js`), take === 'thunder' ? import(S + 'thunder.js') : {}, ctx.audioWorklet.addModule(S + 'echo.js')]);
    const Z = hubSizes(14), a = Z.bays[0], out = [Math.cos(a), 0, Math.sin(a)], on = (r, y) => [out[0] * r, y, out[2] * r], at = on(Z.rr, 0.55), me = stand === 'across' ? on(-(Z.rr - 6), 1.7) : on(Z.rr + 5, 1.7), side = stand === 'across' ? 1 : -1;
    const echo = new AudioWorkletNode(ctx, 'hub-echo', { numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [2] }), scape = makeSoundscape(ctx, Z, { placeAt, echo }), T = take === 'thunder' ? makeThunder(ctx, scape, Z) : null;
    hall = { t: T && T.car({ at, forward: out }), join: (from) => { scape.add({ at, forward: out, out: from, reach: 5, ...(take === 'before' ? { share: 0.5 } : {}) }); if (hall.t) hall.t.join(from); scape.listen({ at: me, forward: out.map((c) => c * side) }, 0); if (T) T.hear(me, 0); } }; }
  const e = makeEngine(ctx, v, { buffers: await buffersOf(ctx, v.pcm), random, ...(hall && hall.t ? { thunder: hall.t.asks } : {}) }), trace = e.trace(); if (hall) { hall.join(e.out); await new Promise((r) => setTimeout(r, 200)); } else e.out.connect(ctx.destination);   // (the echo is told the place by a message, which must reach it before the sums begin)
  e.start(0.1); for (const [at, amount, hold] of revs) e.rev(amount, hold, at); if (off) e.off(off); e.pump(seconds);
  const made = await ctx.startRendering(), wide = made.numberOfChannels, x = new Float32Array(made.length * wide); for (let c = 0; c < wide; c++) { const y = made.getChannelData(c); for (let i = 0; i < y.length; i++) x[i * wide + c] = y[i]; }
  const runs = trace.find((r) => r[4] === 'running'), b = new Int16Array(x.length); let top = 0, bad = 0; for (let i = 0; i < x.length; i++) { if (!Number.isFinite(x[i])) bad++; top = Math.max(top, Math.abs(x[i])); b[i] = Math.max(-32768, Math.min(32767, Math.round(x[i] * 32767))); }
  await fetch(`/put?car=${car}&n=${n}&seed=${seed}`, { method: 'POST', body: b.buffer });
  return { ms: Math.round(read), runs: runs ? runs[0] : null, top, bad, plan: v.plan, range: v.range, pops: v.pops, told: v.told, trace: trace.filter((_, i) => i % 4 === 0).map((r) => [r[0], r[1], r[2], r[3], r[4], r[5]].map((q) => (typeof q === 'number' ? +q.toFixed(3) : q))) };
};

// ---- figures ----
const db = (v) => 20 * Math.log10(v + 1e-9), rms = (x, a, b) => { let s = 0; const i0 = Math.max(0, Math.round(a * RATE)), i1 = Math.min(x.length, Math.round(b * RATE)); for (let i = i0; i < i1; i++) s += x[i] * x[i]; return db(Math.sqrt(s / Math.max(1, i1 - i0))); };
/** Loudness in bands an ear tells apart, dB, a row every 50 ms: what two starts are held against each other by. */
function look(x, from, to) {
  const N = 4096, hop = Math.round(RATE * 0.05), edges = Array.from({ length: 19 }, (_, k) => 50 * 2 ** (k * 0.42)), out = [];
  for (let at = Math.round(from * RATE); at + N <= Math.min(x.length, to * RATE); at += hop) { const re = new Float64Array(N), im = new Float64Array(N); for (let i = 0; i < N; i++) re[i] = x[at + i] * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / N)); fft(re, im);
    out.push(edges.slice(0, -1).map((lo, k) => { let s = 0; for (let b = Math.max(1, Math.round(lo * N / RATE)); b < Math.max(Math.round(lo * N / RATE) + 1, edges[k + 1] * N / RATE); b++) s += re[b] ** 2 + im[b] ** 2; return Math.max(-70, 10 * Math.log10(s / N / N * 16 + 1e-12)); })); }
  return out;
}
function fft(re, im) { const n = re.length; for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
  for (let l = 2; l <= n; l <<= 1) { const w = -2 * Math.PI / l; for (let i = 0; i < n; i += l) for (let k = 0; k < l / 2; k++) { const c = Math.cos(w * k), s = Math.sin(w * k), a = i + k, b = a + l / 2, x = re[b] * c - im[b] * s, y = re[b] * s + im[b] * c; re[b] = re[a] - x; im[b] = im[a] - y; re[a] += x; im[a] += y; } } }
/** How far apart two looks are: the mean step between them, dB, over every band and every 50 ms. */
const apart = (a, b) => { let s = 0, n = 0; const quiet = a[0].map(() => -70); for (let i = 0; i < Math.max(a.length, b.length); i++) (a[i] || quiet).forEach((v, k) => { s += Math.abs(v - (b[i] || quiet)[k]); n++; }); return s / n; };
/** Clicks: a bend of the wave far over the bends beside it. from: where to begin, for a knock at a start is one too. */
function clicks(x, from, to) { const N = 256, bend = (k) => { let m = 0; for (let i = 1; i < N; i++) { const j = k * N + i; m = Math.max(m, Math.abs(x[j + 1] - 2 * x[j] + x[j - 1])); } return m; }; let n = 0;
  for (let k = Math.max(8, Math.ceil(from * RATE / N)); k < Math.min(x.length / N - 8, to * RATE / N); k++) { const m = bend(k); if (m > 0.02 && m > 2.5 * Math.max(...[-6, -5, -4, -3, 3, 4, 5, 6].map((d) => bend(k + d)))) n++; } return n; }
const TAKES = { before: 'As now', right: 'Hall right', thunder: 'Thunder' }, STANDS = { beside: 'beside it', across: 'across the hub' };
const mono = (pcm, wide) => { const x = new Float32Array(pcm.length / wide); for (let i = 0; i < x.length; i++) { for (let c = 0; c < wide; c++) x[i] += pcm[i * wide + c]; x[i] /= 32767 * wide; } return x; };
const wav = (x, wide = 1) => { const h = Buffer.alloc(44), d = Buffer.from(x.buffer, x.byteOffset, x.byteLength); h.write('RIFF', 0); h.writeUInt32LE(36 + d.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(wide, 22); h.writeUInt32LE(RATE, 24); h.writeUInt32LE(RATE * 2 * wide, 28); h.writeUInt16LE(2 * wide, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(d.length, 40); return Buffer.concat([h, d]); };

// ---- the cars: read only ----
const uiOf = (dir) => { try { return JSON.parse(fs.readFileSync(path.join(dir, 'ui/ui_car.json'), 'utf8').replace(/^\uFEFF/, '').replace(/[\u0000-\u001f]+/g, ' ')); } catch (e) { if (e.code === 'ENOENT' || e instanceof SyntaxError) return {}; throw e; } };
function carsIn(game, want, not) { const at = path.join(game, 'content/cars'); if (!fs.existsSync(at)) throw T.refuse(`no content/cars in ${game}`); return fs.readdirSync(at).filter((c) => want.test(c) && !(not && not.test(c)) && fs.existsSync(path.join(at, c, 'sfx', c + '.bank'))).map((id) => ({ id, dir: path.join(at, id) })); }

const pageOf = (rows, heading, note) => `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>The cars start</title><style>
:root{color-scheme:light dark;--bg:light-dark(#f3efe8,#17150f);--ink:light-dark(#241f17,#ece5d6);--dim:light-dark(#6d6353,#a39880);--line:light-dark(#d8cfbf,#37322a);--on:light-dark(#b4471b,#ff9a5c)}
body{margin:0;background:var(--bg);color:var(--ink);font:17px/1.45 system-ui,sans-serif}main{max-width:980px;margin:0 auto;padding:36px 20px 80px}h1{font-size:30px;margin:0 0 6px}p{margin:0 0 18px;color:var(--dim);max-width:64ch}
.eyes{display:flex;gap:12px;align-items:center;flex-wrap:wrap;padding:16px 0 22px;border-bottom:1px solid var(--line)}.row{display:grid;grid-template-columns:minmax(200px,1fr) auto;gap:6px 18px;align-items:center;padding:14px 0;border-bottom:1px solid var(--line)}
.row b{font-size:19px}.row small{display:block;color:var(--dim);font-size:14px}.b{display:flex;gap:8px;flex-wrap:wrap}button{font:inherit;color:inherit;background:none;border:1px solid var(--line);border-radius:8px;padding:9px 16px;min-height:44px;cursor:pointer}button.main{border-color:var(--ink)}button:hover{border-color:var(--on)}button:focus-visible{outline:2px solid var(--on);outline-offset:2px}button.on{background:var(--on);border-color:var(--on);color:#1b0d04}
@media(max-width:640px){.row{grid-template-columns:1fr}}</style><main><h1>${heading}</h1><p>${note}</p>
<div class="eyes"><button class="main" id="blind">Eyes shut: play me one</button><button id="who" hidden>Whose was it?</button><span id="name" aria-live="polite"></span></div>
${rows.map((r) => `<div class="row"><div><b>${r.name}</b><small>${r.line}</small></div><div class="b">${r.clips.map((c) => `<button${c.main ? ' class="main"' : ''} data-f="${c.file}">${c.label}</button>`).join('')}</div></div>`).join('\n')}</main><script>
const A=new Audio();let was=null;const stop=()=>{A.pause();if(was)was.classList.remove('on');was=null};const play=(f,b)=>{const same=was===b;stop();if(same)return;A.src=f;A.play();was=b;b.classList.add('on')};A.onended=stop;
document.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>play(b.dataset.f,b));const all=[...document.querySelectorAll('.row')].map(r=>({n:r.querySelector('b').textContent,f:r.querySelector('.main').dataset.f}));let one=null;const N=document.getElementById('name'),W=document.getElementById('who'),B=document.getElementById('blind');
B.onclick=()=>{let k;do{k=all[Math.floor(Math.random()*all.length)]}while(all.length>1&&k===one);one=k;N.textContent='';W.hidden=false;was=null;play(k.f,B)};W.onclick=()=>{N.textContent=one.n};</script></html>`;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

async function run({ inputs, out, log }) {
  const roots = T.list(inputs.checkouts).map((r) => path.resolve(r)), names = T.list(inputs.labels || ''), game = path.resolve(inputs.game), seconds = Number(inputs.seconds), off = Number(inputs.off) || 0, says = inputs.files !== 'no', numbered = inputs.names === 'no';
  if (!roots.length) throw T.refuse('which checkouts? give one, or before,after'); for (const r of roots) if (!fs.existsSync(path.join(r, SOUND, 'engine.js'))) throw T.refuse(`${r} has no ${SOUND}/engine.js`); if (!(seconds >= 6 && seconds <= 60)) throw T.refuse(`seconds: 6 to 60, not ${inputs.seconds}`); if (!/^[\w-]+$/.test(inputs.page)) throw T.refuse('page: one plain word, with no ending');
  const revs = T.list(inputs.revs || '').map((r) => r.split(':').map(Number)); if (revs.some((r) => r.length !== 3 || !r.every(Number.isFinite))) throw T.refuse('revs: at:how far down:how long, with commas, as 7:0.45:0.35,9:1:0.9');
  const takes = T.list(inputs.hall || ''), stands = T.list(inputs.stand || 'beside'); for (const t of takes) if (!Object.hasOwn(TAKES, t)) throw T.refuse(`hall: ${Object.keys(TAKES).join(', ')}, not ${t}`); for (const s of stands) if (!Object.hasOwn(STANDS, s)) throw T.refuse(`stand: ${Object.keys(STANDS).join(', ')}, not ${s}`);
  if (takes.length) for (const r of roots) for (const f of ['sources.js', 'places.js', 'echo.js', ...(takes.includes('thunder') ? ['thunder.js'] : [])]) if (!fs.existsSync(path.join(r, SOUND, f))) throw T.refuse(`${r} has no ${SOUND}/${f}, which the hall needs`);
  const inside = path.resolve(out); if (roots.some((r) => inside.startsWith(r + path.sep)) || inside.startsWith(game + path.sep)) throw T.refuse('the sounds are other people\'s: give an out folder outside every checkout and the game');
  const cars = carsIn(game, new RegExp(inputs.cars || '.'), inputs.not ? new RegExp(inputs.not) : null); if (!cars.length) throw T.refuse(`no car in ${game} with a bank matches ${inputs.cars}`);
  if (!process.env.CONSONANCE_HEAVY_RUN_TOKEN) T.beHeavy([{ cargo: true, node: [] }], 'car voices ' + path.basename(roots[0]));
  const nameOf = (co) => names[co] || (roots.length > 1 ? path.basename(roots[co]) : 'start');
  // one row of the page is a car, one sound of it a cast: a checkout, and in the hall how the hall is and where one stands
  const casts = [...roots.keys()].flatMap((co) => (takes.length ? stands.flatMap((stand) => takes.map((take) => ({ co, take, stand, label: `${roots.length > 1 ? nameOf(co) + ', ' : ''}${TAKES[take]}, ${STANDS[stand]}` }))) : [{ co, take: null, stand: null, label: nameOf(co) }])), wideOf = (n) => (casts[n].take ? 2 : 1);
  const label = (n) => casts[n].label, got = new Map(), one = new Map(cars.map((c) => [c.id, c]));
  const server = http.createServer((q, s) => { const u = new URL(q.url, 'http://x'), car = one.get(u.searchParams.get('car')), no = () => { s.statusCode = 404; s.end(); };
    if (u.pathname === '/') { s.setHeader('content-type', 'text/html'); return s.end('<!doctype html><title>zz-headless-test</title><link rel="icon" href="data:,">'); }
    if (u.pathname === '/put') { const parts = []; q.on('data', (d) => parts.push(d)); q.on('end', () => { const b = Buffer.concat(parts); got.set(`${u.searchParams.get('n')} ${car.id} ${u.searchParams.get('seed')}`, new Int16Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length))); s.end('ok'); }); return undefined; }
    if (u.pathname === '/bank' && car) { const fd = fs.openSync(path.join(car.dir, 'sfx', car.id + '.bank'), 'r'); try { const total = fs.fstatSync(fd).size, from = Number(u.searchParams.get('from')), b = Buffer.alloc(Math.max(0, Math.min(Number(u.searchParams.get('len')), total - from))); fs.readSync(fd, b, 0, b.length, from); s.setHeader('x-total', total); return s.end(b); } finally { fs.closeSync(fd); } }
    if (u.pathname === '/text' && car) { const f = path.join(car.dir, u.searchParams.get('which') === 'coords' ? 'extension/car_coordinates.lua' : 'ui/ui_car.json'); return fs.existsSync(f) ? s.end(fs.readFileSync(f)) : no(); }
    const m = /^\/co\/(\d+)\/(.+)$/.exec(u.pathname); if (!m || !roots[m[1]]) return no(); const base = path.join(roots[m[1]], 'app'), f = path.join(base, path.normalize(decodeURIComponent(m[2]))); if (!f.startsWith(base + path.sep) || !fs.existsSync(f)) return no();
    s.setHeader('content-type', TYPES[path.extname(f)] || 'application/octet-stream'); return s.end(fs.readFileSync(f)); });
  // what a car's start was told from, in a few words; a checkout that does not say it leaves the line empty
  const lineOf = (p) => { const f = p.from || {}, told = { sample: 'heard in its recordings', words: 'in its own words', file: 'by its own file', guess: 'a guess' }, heavy = p.weight < 0.3 ? 'light and quick' : p.weight > 0.65 ? 'heavy' : 'middling heavy';
    return { turbine: `${p.jets === 2 ? 'Two turbines' : 'A turbine'}, no piston engine (${told[f.kind]})`, pulse: `Pulse engine, ${p.chambers} chambers (${told[f.chambers]})`, radial: `Radial, ${p.rows} rows (${told[f.rows]}), heavy`, piston: `${2 * p.beats} cylinders (${told[f.beats]}), ${heavy}` }[p.kind] || ''; };
  await new Promise((r) => server.listen(0, '127.0.0.1', r)); let browser = null; const rows = [], faults = [];
  try {
    browser = await launch([800, 600]); const page = await browser.newPage(); page.on('pageerror', (e) => faults.push(e.message)); await page.goto(`http://localhost:${server.address().port}/`);
    const jobs = cars.flatMap((car, k) => casts.map((c, n) => ({ k: k * casts.length + n, car, n }))), todo = [...jobs], last = casts.length - 1;   // so many at once in one browser: each has a clock and a worker of its own
    const hand = async () => { for (let j; (j = todo.shift());) { const { co, take, stand } = casts[j.n], ask = { n: j.n, co, take, stand, car: j.car.id, says, seconds, revs, off, seed: 5 };
      try { const r = await page.evaluate(inPage, ask); if (j.n === last && j.car === cars[0]) { await page.evaluate(inPage, { ...ask, seed: 77 }); r.floor = true; } rows[j.k] = { id: j.car.id, n: j.n, ...r }; } catch (e) { rows[j.k] = { id: j.car.id, n: j.n, why: e.message.split('\n')[0] }; } } };
    await Promise.all(Array.from({ length: Math.max(1, Math.min(8, Number(inputs['at-once']) || 1)) }, hand));
  } finally { if (browser) await browser.close(); server.close(); }
  const title = (id) => (numbered ? `car ${cars.findIndex((c) => c.id === id) + 1}` : String(uiOf(one.get(id).dir).name || id).trim()), wide = Math.max(...cars.map((c) => title(c.id).length)), all = [];
  for (const r of rows) { const who = `${title(r.id).padEnd(wide)} ${label(r.n).padEnd(8)}`; if (r.why) { log(`${who} SILENT: ${r.why}`); faults.push(`${r.id}: ${r.why}`); continue; }
    const pcm = got.get(`${r.n} ${r.id} 5`), ch = wideOf(r.n), x = mono(pcm, ch), run = r.runs || seconds, end = Math.min(seconds, run + 2.6), idle = [Math.max(run + 2, (revs[0] ? revs[0][0] : off || seconds) - 4), (revs[0] ? revs[0][0] : off || seconds) - 0.1]; r.look = look(x, 0.1, Math.min(seconds, 7)); r.x = x;
    if (r.floor) { const again = got.get(`${r.n} ${r.id} 77`); r.floor = apart(r.look, look(mono(again, ch), 0.1, Math.min(seconds, 7))); }
    const f = { runs: r.runs, start: rms(x, 0.1, run), knock: rms(x, run, run + 0.25), idle: rms(x, ...idle), peak: r.top, clicks: clicks(x, idle[0], idle[1]), notNumbers: r.bad, ms: r.ms }; r.f = f; if (r.bad || r.runs === null) faults.push(`${r.id}: ${r.bad ? 'not numbers in it' : 'it never runs'}`);
    const safe = `${label(r.n).replace(/\W+/g, '-')}_${numbered ? 'car-' + (cars.findIndex((c) => c.id === r.id) + 1) : r.id}`; r.files = {};
    for (const [what, a, b] of [['start', 0, end], ['idle', ...idle], ['whole', 0, seconds]]) { if (what === 'whole' && !revs.length && !off) continue; const cut = pcm.slice(Math.round(a * RATE) * ch, Math.round(b * RATE) * ch), fade = RATE * 0.05; for (let i = 0; i < fade * ch && what !== 'whole'; i++) { const k = Math.floor(i / ch) / fade; cut[cut.length - 1 - i] *= k; if (what === 'idle') cut[i] *= k; } r.files[what] = `${safe}_${what}.wav`; fs.writeFileSync(path.join(out, r.files[what]), wav(cut, ch)); }
    log(`${who} ${String(r.plan.kind || '-').padEnd(8)} runs at ${run.toFixed(2)} s | start ${f.start.toFixed(0)} dB, catch ${f.knock.toFixed(0)}, idle ${f.idle.toFixed(0)}, peak ${f.peak.toFixed(2)} | clicks ${f.clicks} | read in ${f.ms} ms`); all.push({ id: r.id, checkout: roots[casts[r.n].co], ...(casts[r.n].take ? { hall: casts[r.n].take, stand: casts[r.n].stand } : {}), ...f, plan: r.plan, range: r.range, pops: r.pops, told: r.told, trace: r.trace }); }
  const floor = (rows.find((r) => r.floor > 0) || {}).floor || 0; log(`one car against itself, its idle wandering another way: ${floor.toFixed(1)} dB apart. The starts, 0.1 to 7 s, two by two:`); const pairs = [];
  for (const n of casts.keys()) { const mine = rows.filter((r) => r.n === n && r.look), p = []; for (let i = 0; i < mine.length; i++) for (let j = i + 1; j < mine.length; j++) p.push([apart(mine[i].look, mine[j].look), title(mine[i].id), title(mine[j].id)]); p.sort((a, b) => a[0] - b[0]); pairs.push({ checkout: roots[casts[n].co], cast: label(n), pairs: p });
    if (p.length) log(`  ${label(n)}: nearest ${p.slice(0, 6).map(([d, a, b]) => `${a} and ${b} ${d.toFixed(1)}`).join('; ')} | furthest ${p.slice(-3).map(([d, a, b]) => `${a} and ${b} ${d.toFixed(1)}`).join('; ')}`); }
  fs.writeFileSync(path.join(out, 'voices.json'), JSON.stringify({ floor, cars: all, pairs }, null, 1)); const last = casts.length - 1;
  fs.writeFileSync(path.join(out, `${inputs.page}.html`), pageOf(cars.map((c) => { const mine = rows.filter((r) => r.id === c.id && r.files), now = mine.find((r) => r.n === last); return { name: esc(title(c.id)), line: esc(now ? lineOf(now.plan) : 'no sound'), clips: takes.length ? mine.map((r) => ({ label: label(r.n), file: r.files.whole || r.files.start, main: r === now })) : [...(now ? [{ label: roots.length > 1 ? `${label(last)} start` : 'Start', file: now.files.start, main: true }, { label: 'Idle', file: now.files.idle }] : []), ...mine.filter((r) => r !== now).map((r) => ({ label: `${label(r.n)} start`, file: r.files.start })), ...(now && now.files.whole ? [{ label: 'All of it', file: now.files.whole }] : [])] }; }).filter((r) => r.clips.length), takes.length ? 'Each car in the hall' : 'Each car starts like itself', esc(inputs.note || (takes.length ? 'Headphones, and one volume for all of them: they are as loud against each other as in the hub.' : '') || 'Press a start, then the same car\'s idle.')));
  for (const f of [...new Set(faults)]) log('FAULT ' + f); log(`the page, the sounds and voices.json are in ${out}. They hold the cars' own sounds: this machine only`); return faults.length ? 1 : 0;
}
module.exports = { run, look, apart, clicks, wav, leftIn: () => [] };
