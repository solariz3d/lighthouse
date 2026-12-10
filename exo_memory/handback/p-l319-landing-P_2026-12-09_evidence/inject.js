// DIAGNOSTIC on my own hub only (pid in live.pid): add the bench's one rule for the element, then re-read the world and one arrow glide; nothing is saved
(async () => {
  const tgt = (await (await fetch('http://127.0.0.1:9333/json')).json()).find((t) => t.type === 'page' && /home\/index\.html/.test(t.url));
  const ws = new WebSocket(tgt.webSocketDebuggerUrl); await new Promise((r) => { ws.onopen = r; });
  let id = 0; const pend = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); } };
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async (x) => (await send('Runtime.evaluate', { expression: `(async () => { ${x} })()`, awaitPromise: true, returnByValue: true })).result.result.value;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  console.log(JSON.stringify(await ev(`const s = document.createElement('style'); s.id = 'p-diag'; s.textContent = '#drive-world > t180-world { display: block; width: 100%; height: 100%; }'; document.head.append(s);
    await new Promise((r) => setTimeout(r, 1500)); const e = document.querySelector('t180-world'), c = e.querySelector('canvas'); return { w: e.clientWidth, h: e.clientHeight, canvas: [c.width, c.height], moving: e.W.moving(), chosen: e.W.chosen() };`)));
  await sleep(1500);
  let s = await send('Page.captureScreenshot', { format: 'png' }); require('fs').writeFileSync(__dirname + '/w-4-diag-open.png', Buffer.from(s.result.data, 'base64'));
  for (const t of ['rawKeyDown', 'keyUp']) await send('Input.dispatchKeyEvent', { type: t, key: 'ArrowRight', code: 'ArrowRight', windowsVirtualKeyCode: 39, nativeVirtualKeyCode: 39 });
  const t0 = Date.now(); let m; for (let i = 0; i < 80; i++) { await sleep(50); m = await ev(`const e = document.querySelector('t180-world'); return { moving: e.W.moving(), chosen: e.W.chosen() };`); if (!m.moving) break; }
  console.log(JSON.stringify({ afterRight: m, settledMs: Date.now() - t0 }));
  s = await send('Page.captureScreenshot', { format: 'png' }); require('fs').writeFileSync(__dirname + '/w-5-diag-right.png', Buffer.from(s.result.data, 'base64'));
  ws.close();
})();
