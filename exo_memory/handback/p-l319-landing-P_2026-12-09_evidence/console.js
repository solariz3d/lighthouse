// read-only: replay my hub's console (Console.enable replays the buffer); car ids masked to their hub index
(async () => {
  const tgt = (await (await fetch('http://127.0.0.1:9333/json')).json()).find((t) => t.type === 'page' && /home\/index\.html/.test(t.url));
  const ws = new WebSocket(tgt.webSocketDebuggerUrl); await new Promise((r) => { ws.onopen = r; });
  let id = 0; const pend = new Map(), msgs = []; ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.method === 'Console.messageAdded') msgs.push(d.params.message); if (pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); } };
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  const ids = (await send('Runtime.evaluate', { returnByValue: true, expression: `document.querySelector('t180-world').home.state.cars.map((c) => c.id)` })).result.result.value;
  await send('Console.enable'); await new Promise((r) => setTimeout(r, 1500));
  const mask = (s) => ids.reduce((t, c, i) => t.split(c).join(`car#${i}`), s);
  for (const m of msgs) if (m.level === 'error' || m.level === 'warning') console.log(m.level, mask(m.text).slice(0, 300));
  console.log(`messages ${msgs.length}, cars ${ids.length}`); ws.close();
})();
