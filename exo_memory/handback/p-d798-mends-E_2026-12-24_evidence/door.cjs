'use strict';
// the drive views, main against mine: what differs in the whole picture and round the hub's door in its middle; and the door, large, side by side
const pp = require('C:/consonance-scratch/.tools/node_modules/puppeteer-core'), fs = require('fs'), D = 'C:/consonance-scratch/e-d798-out/eyes/';
const exe = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe'].find((f) => fs.existsSync(f));
const end = setTimeout(() => process.exit(3), 50000), uri = (f) => 'data:image/jpeg;base64,' + fs.readFileSync(f).toString('base64');
(async () => {
  const b = await pp.launch({ executablePath: exe, headless: true, args: ['--mute-audio'] });
  try { const p = await b.newPage(); await p.setContent('<title>zz-headless-test</title><canvas id=c width=1280 height=2000></canvas>'); await p.setViewport({ width: 1280, height: 2000 }); let row = 0;
    for (const l of ['noon', 'night']) for (const d of [160, 190, 220, 240, 290]) { const n = `${l}_d${d}.jpg`;
      const r = await p.evaluate(async (a, b, row) => { const im = async (s) => { const i = new Image(); i.src = s; await i.decode(); const c = new OffscreenCanvas(i.width, i.height), g = c.getContext('2d'); g.drawImage(i, 0, 0); return { i, d: g.getImageData(0, 0, i.width, i.height).data }; };
        const A = await im(a), B = await im(b), W = A.i.width, H = A.i.height, of = (x0, y0, x1, y1) => { let n = 0, big = 0, worst = 0; for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const o = 4 * (y * W + x), m = Math.max(Math.abs(A.d[o] - B.d[o]), Math.abs(A.d[o + 1] - B.d[o + 1]), Math.abs(A.d[o + 2] - B.d[o + 2])); if (m > 2) n++; if (m > 12) big++; if (m > worst) worst = m; } return { over2: n, over12: big, worst }; };
        const cx = W >> 1, cy = H >> 1, g = document.getElementById('c').getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(A.i, cx - 80, cy - 25, 160, 50, 0, row * 200, 630, 197); g.drawImage(B.i, cx - 80, cy - 25, 160, 50, 640, row * 200, 630, 197);
        return { size: W + 'x' + H, whole: of(0, 0, W, H), door: of(cx - 80, cy - 25, cx + 80, cy + 25) }; }, uri(D + 'before/' + n), uri(D + n), row++);
      console.log(n, JSON.stringify(r)); }
    await p.screenshot({ path: D + '../door.png' });
  } finally { clearTimeout(end); await b.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
