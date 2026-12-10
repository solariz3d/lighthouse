// D709 (P): read more of the SAME cold session's page clocks (no reload): every non-IPC resource by path (car ids never: ipc excluded), paint entries, the world's events
'use strict';
(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json')).json(), tgt = list.find((t) => t.type === 'page' && /home\/index\.html/.test(t.url));
  const ws = new WebSocket(tgt.webSocketDebuggerUrl); await new Promise((r) => { ws.onopen = r; });
  const d = await new Promise((r) => { ws.onmessage = (m) => r(JSON.parse(m.data)); ws.send(JSON.stringify({ id: 1, method: 'Runtime.evaluate', params: { returnByValue: true, expression: `(() => {
    const r2 = (x) => +(+x).toFixed(1);
    const res = performance.getEntriesByType('resource').filter((e) => !/ipc\\.localhost|^ipc:/.test(e.name)).map((e) => ({ f: e.name.replace(/^.*?\\/\\/[^/]+\\//, '').slice(0, 60), s: r2(e.startTime), e: r2(e.responseEnd), kb: Math.round((e.decodedBodySize || 0) / 1024) }));
    const big = res.filter((x) => x.e > 50 || x.kb > 200);
    return { n: res.length, big, last: res.reduce((a, x) => Math.max(a, x.e), 0), paint: performance.getEntriesByType('paint').map((p) => [p.name, r2(p.startTime)]), marks: performance.getEntriesByType('mark').map((m) => [m.name, r2(m.startTime)]) };
  })()` } })); });
  console.log(JSON.stringify(d.result.result.value)); ws.close();
})().catch((e) => { console.error(e.message); process.exit(1); });
