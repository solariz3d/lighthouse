// o_infographic.js (pane O; scratch): the edge-apron infographic for a public Discord post, as one HTML page with inline SVG, screenshotted
// by headless Chrome (the builder's shared launcher: headless, --mute-audio, never focused, title zz-headless-test) to a 1600 x 2000 PNG.
// The cross-section is drawn from section_1000.json: the builder's own export geometry at s 1000 of the track copy (o_section.js).
// The real-lap panel takes moments.json-style input when given (--moments <file> with rendered pictures), else it is left out and marked.
// Exits 3 without rendering if his game or builder runs.   usage: node o_infographic.js <tree> <section.json> <out.png> [--lap <lap.json>]
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const GAME = /^(acs\.exe|AssettoCorsa\.exe|Content Manager\.exe|ContentManager\.exe|dz-world\.exe|t180-track-builder\.exe)$/i;
const running = require('child_process').execFileSync('tasklist', ['/FO', 'CSV', '/NH'], { encoding: 'utf8' }).split(/\r?\n/).map((l) => (l.match(/^"([^"]+)"/) || [])[1]).filter((n) => n && GAME.test(n));
if (running.length) { console.error('stopped for his game: ' + running.join(', ')); process.exit(3); }
const [TREE, SEC, OUTPNG, ...rest] = process.argv.slice(2);
const sec = JSON.parse(fs.readFileSync(SEC, 'utf8'));
const li = rest.indexOf('--lap'), LAP = li >= 0 ? JSON.parse(fs.readFileSync(rest[li + 1], 'utf8')) : null;
const { chromePath, launchChrome } = require(path.join(path.resolve(TREE), 'app/test/soundrender.js'));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ACCENT = '#F2A93B', TXT = '#ECEDEF', DIM = '#A3A7AF', ROAD = '#D9DBDF', UNDER = '#3A3E47', BG = '#15171C', LINE = '#2A2E36';
const f1 = (x) => (Math.round(x * 10) / 10).toFixed(1), f2 = (x) => (Math.round(x * 100) / 100).toFixed(2);

// ── the section, true to the geometry ────────────────────────────────────────────────────────────────────────────────────────────────
const road = sec.points.road.slice().sort((a, b) => a[0] - b[0]);
const L = road[0], R = road[road.length - 1], OL = sec.leftApronOuter, OR = sec.rightApronOuter;
const under = sec.points.underside.slice().sort((a, b) => b[0] - a[0]);   // its points run as one curve from the right apron's tip down and back to the left's
const ang = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]);
const deg = (r) => (r * 180) / Math.PI;
// the road's last segment at each edge (the cup's rim surface a tyre leaves), and the break between it and the apron
const segL = ang(road[1], L), segR = ang(road[road.length - 2], R);   // directions pointing OUT over each edge
const apL = ang(L, OL), apR = ang(R, OR);
const wrap = (x) => { while (x > Math.PI) x -= 2 * Math.PI; while (x < -Math.PI) x += 2 * Math.PI; return x; };
const breakL = Math.abs(deg(wrap(apL - segL))), breakR = Math.abs(deg(wrap(apR - segR)));
const bank = sec.bankDeg;

function sectionSvg(W, H) {
  const xs = [...road, OL, OR, ...under].map((p) => p[0]), ys = [...road, OL, OR, ...under].map((p) => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), pad = 70;
  const k = Math.min((W - 2 * pad) / (x1 - x0), (H - 2 * pad) / (y1 - y0));
  const X = (x) => pad + (x - x0) * k + ((W - 2 * pad) - (x1 - x0) * k) / 2, Y = (y) => H - pad - (y - y0) * k - ((H - 2 * pad) - (y1 - y0) * k) / 2;
  const poly = (P) => P.map((p) => `${X(p[0]).toFixed(1)},${Y(p[1]).toFixed(1)}`).join(' ');
  const level = `<line x1="${X(x0) - 20}" y1="${Y(0)}" x2="${X(x1) + 20}" y2="${Y(0)}" stroke="${LINE}" stroke-width="2" stroke-dasharray="8 8"/>`;
  return { k, X, Y, svg: `
    ${level}
    <polygon points="${poly([...road, OR, ...under, OL])}" fill="${UNDER}" stroke="#4A4F5A" stroke-width="2"/>
    <polyline points="${poly(road)}" fill="none" stroke="${ROAD}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>
    <line x1="${X(L[0])}" y1="${Y(L[1])}" x2="${X(OL[0])}" y2="${Y(OL[1])}" stroke="${ACCENT}" stroke-width="9" stroke-linecap="round"/>
    <line x1="${X(R[0])}" y1="${Y(R[1])}" x2="${X(OR[0])}" y2="${Y(OR[1])}" stroke="${ACCENT}" stroke-width="9" stroke-linecap="round"/>` };
}
// an enlarged view of one edge: the road's last metres, the apron, the angle between them
function edgeInset(W, H, E, O, sideRoad, label, flip) {
  const pts = [...sideRoad, E, O], cx = (E[0] + O[0]) / 2, cy = (E[1] + O[1]) / 2, span = 5.2, k = Math.min(W, H) / span;
  const X = (x) => W / 2 + (x - cx) * k, Y = (y) => H / 2 - (y - cy) * k;
  const near = sideRoad.filter((p) => Math.hypot(p[0] - E[0], p[1] - E[1]) < 3.2);
  const seg = ang(near[near.length - 2] || near[0], E), ap = ang(E, O);
  // the extension of the road's last segment past the edge (dashed), and the arc from it to the apron
  const ext = [E[0] + Math.cos(seg) * 2.4, E[1] + Math.sin(seg) * 2.4], r = 1.15;
  const a0 = seg, a1 = ap, steps = 24, arc = []; for (let i = 0; i <= steps; i++) { const a = a0 + wrap(a1 - a0) * i / steps; arc.push([E[0] + Math.cos(a) * r, E[1] + Math.sin(a) * r]); }
  const mid = a0 + wrap(a1 - a0) / 2, lab = [E[0] + Math.cos(mid) * (r + 1.5), E[1] + Math.sin(mid) * (r + 1.5)];   // the label clear of both lines, on the arc's bisector
  const poly = (P) => P.map((p) => `${X(p[0]).toFixed(1)},${Y(p[1]).toFixed(1)}`).join(' ');
  const brk = Math.abs(deg(wrap(ap - seg))), shown = sec.breakDeg || brk;
  return { brk, svg: `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
    <line x1="${X(-1e3)}" y1="${Y(E[1])}" x2="${X(1e3)}" y2="${Y(E[1])}" stroke="${LINE}" stroke-width="2" stroke-dasharray="8 8"/>
    <polyline points="${poly(near)}" fill="none" stroke="${ROAD}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
    <line x1="${X(E[0])}" y1="${Y(E[1])}" x2="${X(ext[0])}" y2="${Y(ext[1])}" stroke="${DIM}" stroke-width="3" stroke-dasharray="10 8"/>
    <line x1="${X(E[0])}" y1="${Y(E[1])}" x2="${X(O[0])}" y2="${Y(O[1])}" stroke="${ACCENT}" stroke-width="12" stroke-linecap="round"/>
    <polyline points="${poly(arc)}" fill="none" stroke="${ACCENT}" stroke-width="3"/>
    <text x="${X(lab[0]) + (flip ? 26 : 0)}" y="${Y(lab[1]) + 12}" text-anchor="middle" font-size="34" font-weight="700" fill="${ACCENT}">${f1(shown)}°</text>
    <text x="${flip ? W - 18 : 18}" y="${H - 16}" text-anchor="${flip ? 'end' : 'start'}" font-size="27" font-weight="600" fill="${TXT}">${label}</text>
  </svg>` };
}

const sw = 900, sh = 400, S = sectionSvg(sw, sh);
const leftRoad = road.filter((p) => p[0] < L[0] + 4), rightRoad = road.filter((p) => p[0] > R[0] - 4);
const inL = edgeInset(500, 190, L, OL, leftRoad, 'High side, enlarged', false), inR = edgeInset(500, 190, R, OR, rightRoad, 'Low side, enlarged', true);
const labels = `
  <text x="${S.X(L[0]) - 10}" y="${S.Y(L[1]) - 34}" text-anchor="middle" font-size="28" font-weight="600" fill="${TXT}">high side</text>
  <text x="${S.X(R[0]) + 10}" y="${S.Y(OR[1]) + 52}" text-anchor="middle" font-size="28" font-weight="600" fill="${TXT}">low side</text>
  <text x="${sw - 20}" y="60" text-anchor="end" font-size="25" fill="${DIM}">road, 31 m across,</text><text x="${sw - 20}" y="90" text-anchor="end" font-size="25" fill="${DIM}">banked ${f1(Math.abs(bank))}°</text>
  <text x="${S.X((L[0] + R[0]) / 2) + 10}" y="${S.Y(Math.min(...under.map((p) => p[1]))) + 40}" text-anchor="middle" font-size="26" fill="${DIM}">underside, ${sec.apronOpts.undersideDepthM} m deep</text>
  <text x="${S.X(OR[0]) + 6}" y="${S.Y(0) - 12}" text-anchor="end" font-size="22" fill="${DIM}">level</text>`;

const lapPanel = LAP ? `
  <section class="p">
    <h2>From a real lap</h2>
    <p class="lead">${LAP.lead}</p>
    <div class="row">${LAP.moments.map((m) => `<figure><img src="${m.img}"><figcaption><b>${m.side}</b> · ${m.caption}</figcaption></figure>`).join('')}</div>
    <p class="note"><span class="dot a"></span>a wheel over the apron &nbsp; <span class="dot w"></span>a wheel on the road. Drawn from replay data: the car's four wheel centres from the replay, placed on the builder's own 3D view of the same track. These are not game screenshots.</p>
  </section>` : `<section class="p pending"><h2>From a real lap</h2><p class="lead">(this panel waits for the replay moments)</p></section>`;

const html = `<!doctype html><html><head><meta charset="utf-8"><title>zz-headless-test</title><style>
  html,body{margin:0;background:${BG};}
  body{width:1600px;font-family:Bahnschrift,'Segoe UI',sans-serif;color:${TXT};box-sizing:border-box;padding:56px 80px 0}
  h1{font-size:72px;line-height:1;margin:0 0 12px;font-weight:700;letter-spacing:-.01em}
  h1 span{color:${ACCENT}}
  .sub{font-size:33px;color:${TXT};margin:0 0 6px;max-width:1300px;line-height:1.3}
  .brand{font-size:24px;color:${DIM};margin:0 0 24px}
  .p{border-top:2px solid ${LINE};padding:20px 0 14px}
  h2{font-size:40px;margin:0 0 10px;font-weight:700}
  .lead{font-size:29px;line-height:1.38;margin:0 0 10px;max-width:1440px}
  .lead b{color:${ACCENT};font-weight:700}
  .second{font-size:27px;color:${DIM};margin:6px 0 0;max-width:1380px;line-height:1.35}
  .shape{display:flex;gap:40px;align-items:center}.insets{display:flex;flex-direction:column;gap:20px}
  .insets>div{background:#1B1E24;border-radius:10px}
  .cap{font-size:25px;color:${DIM};margin:14px 0 0;line-height:1.35}
  .cap b{color:${TXT}}
  .row{display:flex;gap:40px;margin-top:10px}
  figure{margin:0;flex:1}
  figure img{width:100%;height:300px;object-fit:cover;object-position:50% 50%;border-radius:10px;display:block}
  figcaption{font-size:24px;color:${DIM};margin-top:10px;line-height:1.35}
  figcaption b{color:${TXT}}
  .note{font-size:22px;color:${DIM};margin:14px 0 0;line-height:1.4}.dot{display:inline-block;width:16px;height:16px;border-radius:50%;vertical-align:-2px;margin-right:6px;border:3px solid #15171C}.dot.a{background:${ACCENT}}.dot.w{background:#fff}
  .tweak{display:flex;gap:56px;margin-top:6px}
  .tweak div{font-size:27px;line-height:1.3}
  .tweak b{display:block;font-size:38px;color:${TXT};font-weight:700}
  .tweak span{color:${DIM};font-size:24px}
  .pending{opacity:.5}
</style></head><body>
  <h1>The <span>edge apron</span></h1>
  <p class="sub">A shelf outside each open road edge, laid by the builder on every export.</p>
  <p class="brand">T-180 Track Builder</p>
  <section class="p">
    <h2>What it is for</h2>
    <p class="lead">A tyre that drops off the edge <b>lands on the apron</b> instead of falling under the road and clipping through it.</p>
    <p class="second">Second, it is a safety net: room for a driver who places a wheel right on the edge.</p>
  </section>
  <section class="p">
    <h2>How it is shaped</h2>
    <div class="shape"><svg width="${sw}" height="${sh}" viewBox="0 0 ${sw} ${sh}">${S.svg}${labels}</svg><div class="insets"><div>${inL.svg}</div><div>${inR.svg}</div></div></div>
    <p class="cap"><b>Same break, mirrored.</b> On a bank the high side's apron is a level shelf; the low side's falls away from the road's edge by the same angle. At ${f1(Math.abs(bank))}° of bank both breaks are ${f1(inL.brk)}° from the road's edge surface. The section is cut from a real track's export, to scale.</p>
  </section>
  ${lapPanel}
  <section class="p">
    <h2>What you can tweak <span style="font-size:28px;font-weight:400;color:${DIM}">· Track ▸ Edge apron, per track</span></h2>
    <div class="tweak">
      <div><b>Width</b>0 to 10 m<br><span>default 2 m · 0 turns it off</span></div>
      <div><b>Slope</b>0 to 30°<br><span>measured from level</span></div>
      <div><b>Underside depth</b>1.2 to 3 m<br><span>how deep the hull hangs</span></div>
    </div>
  </section>
</body></html>`;

(async () => {
  const pageDir = path.dirname(path.resolve(OUTPNG));
  const srv = http.createServer((q, s) => { const u = decodeURIComponent(q.url.split('?')[0]); if (u === '/info.html') { s.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); s.end(html); return; }
    const p = path.join(pageDir, path.basename(u)); fs.readFile(p, (e, b) => { if (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'content-type': p.endsWith('.png') ? 'image/png' : 'image/jpeg' }); s.end(b); }); });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const { ch, dir, tgt } = await launchChrome(chromePath(), ['--hide-scrollbars'], 't180info-');
  const ws = new WebSocket(tgt.webSocketDebuggerUrl); await new Promise((r) => { ws.onopen = r; });
  let id = 0; const pend = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); } };
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  try {
    await send('Page.enable'); await send('Runtime.enable');
    await send('Emulation.setDeviceMetricsOverride', { width: 1600, height: 2000, deviceScaleFactor: 1, mobile: false });
    await send('Page.navigate', { url: `http://127.0.0.1:${srv.address().port}/info.html` }); await sleep(1500);
    const h = await send('Runtime.evaluate', { expression: 'document.title + " " + document.body.scrollHeight', returnByValue: true });
    const r = await send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: 1600, height: 2000, scale: 1 } });
    fs.writeFileSync(OUTPNG, Buffer.from(r.result.data, 'base64'));
    console.log(JSON.stringify({ out: OUTPNG, page: h.result.result.value, bankDeg: bank, breakHigh: +inL.brk.toFixed(2), breakLow: +inR.brk.toFixed(2), breakFull: [+breakL.toFixed(2), +breakR.toFixed(2)], lap: !!LAP }));
  } finally { try { ws.close(); } catch (e) { /* */ } ch.kill(); srv.close(); await sleep(300); try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) { /* */ } }
})();
