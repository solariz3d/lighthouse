// render683.js (pane B, D683 read): an SVG to a PNG through the builder's own headless Chrome helpers (app/test/soundrender.js: launchChrome, connect), titled
// zz-headless-test, profile prefix t180b680- (so the leftovers count sees it), killed and its profile removed at the end.
//   node render683.js <tree> <in.svg> <out.png> <width> <height>
'use strict';
const fs = require('fs'), path = require('path');
const [T, IN, OUTP, W, H] = process.argv.slice(2);
const { chromePath, launchChrome, connect } = require(path.join(T, 'app/test/soundrender.js'));
(async () => {
  const CH = chromePath(); if (!CH) throw new Error('no Chrome');
  const { ch, dir, tgt } = await launchChrome(CH, [`--window-size=${W},${H}`, '--mute-audio'], 't180b680-');
  let ws;
  try {
    const c = await connect(tgt.webSocketDebuggerUrl, () => {}); ws = c.ws; const send = c.send;
    await send('Page.enable');
    await send('Emulation.setDeviceMetricsOverride', { width: Number(W), height: Number(H), deviceScaleFactor: 1, mobile: false });
    const html = `<!doctype html><meta charset="utf-8"><title>zz-headless-test</title><body style="margin:0">${fs.readFileSync(IN, 'utf8')}</body>`;
    await send('Page.navigate', { url: 'data:text/html;base64,' + Buffer.from(html).toString('base64') });
    await new Promise((r) => setTimeout(r, 1500));
    const shot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(OUTP, Buffer.from(shot.result.data, "base64")); console.log('wrote', OUTP, fs.statSync(OUTP).size);
  } finally {
    try { ws && ws.close(); } catch (e) { /* */ }
    try { ch.kill(); } catch (e) { /* */ }
    await new Promise((r) => setTimeout(r, 1500));
    try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) { console.log('profile left', dir); }
  }
})().catch((e) => { console.error(e); process.exit(1); });
