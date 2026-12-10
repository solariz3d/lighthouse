// put the hub's chosen car back to the one it opened on at my first start (hub index 0), through the hub's own selectCar; read back
(async () => {
  const tgt = (await (await fetch('http://127.0.0.1:9333/json')).json()).find((t) => t.type === 'page' && /home\/index\.html/.test(t.url));
  const ws = new WebSocket(tgt.webSocketDebuggerUrl); await new Promise((r) => { ws.onopen = r; });
  let id = 0; const pend = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); } };
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  const v = await send('Runtime.evaluate', { awaitPromise: true, returnByValue: true, expression: `(async () => { const e = document.querySelector('t180-world'), h = e.home; h.selectCar(h.state.cars[0].id);
    for (let i = 0; i < 60 && e.W.moving(); i++) await new Promise((r) => setTimeout(r, 50)); await new Promise((r) => setTimeout(r, 1500));
    return { chosen: e.W.chosen(), panelIs0: h.state.choice.car === h.state.cars[0].id, skinIsFirst: h.state.choice.skin === (h.state.cars[0].skins[0] || {}).id }; })()` });
  console.log(JSON.stringify(v.result.result.value)); ws.close();
})();
