// D707 (P): the two Video rows that did not match raw: their schema row's conversion fields and the shown/raw ratio (no values printed)
'use strict';
(async () => {
  const tgt = (await (await fetch('http://127.0.0.1:9333/json')).json()).find((t) => t.type === 'page');
  const ws = new WebSocket(tgt.webSocketDebuggerUrl); await new Promise((r) => { ws.onopen = r; });
  ws.onmessage = (m) => { const d = JSON.parse(m.data); console.log(JSON.stringify(d.result.result.value)); ws.close(); };
  ws.send(JSON.stringify({ id: 1, method: 'Runtime.evaluate', params: { awaitPromise: true, returnByValue: true, expression: `(async () => {
    const read = await window.__TAURI__.core.invoke('settings_read');
    return window.T180HubSettingsSchema.rows.filter((r) => /^(Saturation|Skybox reflection)$/.test(r.label)).map((r) => {
      const c = document.querySelector('#hub-settings [aria-label="' + r.label + '"]'), raw = +read.files[r.file].values[r.section][r.key];
      const conv = Object.fromEntries(Object.entries(r).filter(([k]) => !/^(page|title|heading|label|src|file|section|key|read|def)$/.test(k)));
      return { label: r.label, conv, ratio: +(+c.value / raw).toFixed(4) };
    }); })()` } }));
})();
