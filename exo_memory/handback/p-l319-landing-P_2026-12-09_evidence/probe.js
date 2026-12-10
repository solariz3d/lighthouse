// read-only DOM probe of my hub (pid in live.pid): the world slot, the element, its canvas
(async () => {
  const tgt = (await (await fetch('http://127.0.0.1:9333/json')).json()).find((t) => t.type === 'page' && /home\/index\.html/.test(t.url));
  const ws = new WebSocket(tgt.webSocketDebuggerUrl); await new Promise((r) => { ws.onopen = r; });
  let id = 0; const pend = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); } };
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  const v = await send('Runtime.evaluate', { returnByValue: true, expression: `(() => { const s = document.getElementById('drive-world'), e = document.querySelector('t180-world'), cs = (x) => { const c = getComputedStyle(x); return { display: c.display, position: c.position, w: x.clientWidth, h: x.clientHeight, rect: [...Object.values(x.getBoundingClientRect().toJSON())].map(Math.round), vis: c.visibility, z: c.zIndex }; };
    const cv = e && (e.querySelector('canvas') || (e.shadowRoot && e.shadowRoot.querySelector('canvas')));
    return { slotPlaceholder: s.dataset.placeholder, slot: cs(s), el: e && cs(e), elParentIsSlot: e && e.parentElement === s, shadow: !!(e && e.shadowRoot), canvas: cv && { ...cs(cv), attrW: cv.width, attrH: cv.height }, elStyleAttr: e && e.getAttribute('style'), sheetsNamingWorld: [...document.styleSheets].flatMap((sh) => { try { return [...sh.cssRules].map((r) => r.cssText).filter((t) => /t180-world/.test(t)); } catch (x) { return []; } }) }; })()` });
  console.log(JSON.stringify(v.result.result.value, null, 1)); ws.close();
})();
