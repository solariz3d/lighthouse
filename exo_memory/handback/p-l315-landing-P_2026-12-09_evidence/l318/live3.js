// D707 (P): read-only look at the open hub (DevTools, no input): what the Drive page shows, plus a screenshot
'use strict';
const fs = require('fs');
(async () => {
  const tgt = (await (await fetch('http://127.0.0.1:9333/json')).json()).find((t) => t.type === 'page');
  const ws = new WebSocket(tgt.webSocketDebuggerUrl); await new Promise((r) => { ws.onopen = r; });
  let id = 0; const pend = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); } };
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  const v = await send('Runtime.evaluate', { returnByValue: true, expression: `(() => { const q = (k) => (document.querySelector('[data-k="' + k + '"]') || {}).textContent;
    return { tab: document.body.dataset.tab, scanWords: document.getElementById('scan-words').textContent, rescanDisabled: document.getElementById('rescan').disabled,
      needleAnims: document.querySelector('#scan-tach .needle').getAnimations().map((a) => a.playState), car: q('car-name'), carMeta: q('car-meta'), track: q('track-name'),
      skinOptions: document.querySelector('[data-k="skin"]').options.length, carRows: document.querySelectorAll('[data-k="car-rows"] .menu-row').length,
      stats: [q('st-best'), q('st-track'), q('st-car'), q('st-trk')], statsWhy: q('st-why'), air: q('airTemp-v'), airTitle: document.querySelector('[data-k="airTemp"]').closest('.cell').title, road: q('roadTemp-v'),
      state: document.querySelector('[data-k="state"]').hidden ? null : q('ds-title') }; })()` });
  console.log(JSON.stringify(v.result.result.value));
  const s = await send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(__dirname + '/his-view-1404.png', Buffer.from(s.result.data, 'base64'));
  ws.close();
})();
