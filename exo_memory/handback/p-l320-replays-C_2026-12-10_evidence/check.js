// L320 C scratch check (not committed with the code; a copy rides the hand-back's evidence): the REAL hub page (app/home/index.html, demo.js's
// placeholder replay folder, never the user's) in headless Chrome through the repo's launcher (--headless=new, --mute-audio), titled zz-headless-test.
// Media ▸ Replays: the list, Keep replay, Rename (a refused name, a taken name, a good one), Delete (Cancel, then Delete), Play, the empty folder, no CM.
// usage: node check.js <repo> <outdir>
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const REPO = path.resolve(process.argv[2]), OUT = path.resolve(process.argv[3]);
const { chromePath, launchChrome } = require(path.join(REPO, 'app/test/soundrender.js'));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.json': 'application/json' };
fs.mkdirSync(OUT, { recursive: true });

(async () => {
  const srv = http.createServer((q, s) => {
    const p = path.normalize(path.join(REPO, decodeURIComponent(q.url.split('?')[0])));
    if (!p.startsWith(REPO)) { s.writeHead(403); s.end(); return; }
    fs.readFile(p, (e, b) => { if (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream' }); s.end(b); });
  });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${srv.address().port}/app/home/index.html`;
  const { ch, dir, tgt } = await launchChrome(chromePath(), ['--hide-scrollbars', '--window-size=1400,860'], 't180replays-');
  const ws = new WebSocket(tgt.webSocketDebuggerUrl); await new Promise((r, j) => { ws.onopen = r; ws.onerror = () => j(new Error('socket')); });
  let id = 0; const pend = new Map(), logs = [];
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); }
    if (d.method === 'Runtime.exceptionThrown') logs.push('EXCEPTION ' + JSON.stringify(d.params.exceptionDetails.exception && d.params.exceptionDetails.exception.description || d.params.exceptionDetails.text).slice(0, 200));
    if (d.method === 'Runtime.consoleAPICalled' && (d.params.type === 'error' || d.params.type === 'warning')) logs.push(d.params.type + ' ' + d.params.args.map((a) => a.value || a.description).join(' ').slice(0, 200)); };
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async (expr) => { const d = await send('Runtime.evaluate', { expression: `(() => { ${expr} })()`, returnByValue: true }); if (!d.result || d.result.exceptionDetails) throw new Error(JSON.stringify(d.result).slice(0, 300)); return d.result.result.value; };
  await send('Runtime.enable'); await send('Page.enable');
  const shot = async (name) => { const d = await send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(OUT, name), Buffer.from(d.result.data, 'base64')); };
  const key = async (k, code, vk) => { await send('Input.dispatchKeyEvent', { type: 'keyDown', key: k, code, windowsVirtualKeyCode: vk }); await send('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code, windowsVirtualKeyCode: vk }); };
  async function open(q, w = 1400, h = 860) {
    logs.length = 0;
    await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
    await send('Page.navigate', { url: `${base}?${q}#media` });
    await sleep(150); await ev("document.title = 'zz-headless-test'; return true;");
    await sleep(500); await key('Escape', 'Escape', 27);   // past the intro
    await sleep(1300);
  }
  // the page as a person reads it: each group's rows, the buttons in each row, the note
  const page = () => ev(`const g = [...document.querySelectorAll('#hub-replays .rp-group')].map((s) => ({ lab: s.querySelector('.lab').textContent,
      rows: [...s.querySelectorAll('.rp-row')].map((r) => ({ name: r.querySelector('.rp-name .disp').textContent, buttons: [...r.querySelectorAll('button')].map((b) => b.textContent), input: !!r.querySelector('input') })) }));
    const n = document.querySelector('#hub-replays .rp-note');
    return { groups: g, count: document.querySelector('#hub-replays .rp-count').textContent, note: n ? { bad: n.classList.contains('bad'), text: n.textContent } : null,
      visible: document.querySelector('.page[data-tab="media"]').classList.contains('on'), next: document.querySelector('.rp-next').textContent };`);
  const press = (name, label) => ev(`const r = [...document.querySelectorAll('#hub-replays .rp-row')].find((x) => x.querySelector('.rp-name .disp').textContent === ${JSON.stringify(name)});
    if (!r) throw new Error('no row ' + ${JSON.stringify(name)}); const b = [...r.querySelectorAll('button')].find((x) => x.textContent === ${JSON.stringify(label)});
    if (!b) throw new Error('no button ' + ${JSON.stringify(label)}); if (b.disabled) return 'disabled'; b.click(); return 'pressed';`);
  const names = (p, i) => (p.groups[i] ? p.groups[i].rows.map((r) => r.name) : []);
  const rows = [];
  const row = (name, ok, got) => { rows.push(`${ok ? 'PASS' : 'FAIL'}  ${name}  ${JSON.stringify(got)}`); };

  // 1 the list: autosaves first, apart, each with Keep replay; the kept ones without it
  await open('demo=ok&world=0');
  const a = await page();
  row('list: Media is on, autosaves first (3) then your replays (3)', a.visible && a.groups.length === 2 && /^Autosaves · 3/.test(a.groups[0].lab) && /^Your replays · 3/.test(a.groups[1].lab), a.groups.map((g) => g.lab));
  row('list: Keep replay on every autosave and on no kept one', a.groups[0].rows.every((r) => r.buttons.includes('Keep replay')) && a.groups[1].rows.every((r) => !r.buttons.includes('Keep replay')), a.groups.map((g) => g.rows.map((r) => r.buttons.join('|'))));
  row('list: every row has Play, Rename, Delete, Show in Explorer', a.groups.every((g) => g.rows.every((r) => ['Play', 'Rename', 'Delete', 'Show in Explorer'].every((b) => r.buttons.includes(b)))), null);
  row('list: the count and the screenshots line', a.count === '6 replays' && /Screenshots: next/.test(a.next), { count: a.count, next: a.next });
  await shot('01_replays_1400x860.png');

  // 2 Keep replay: the autosave moves into your replays
  await press('Autosave 1', 'Keep replay'); await sleep(900);
  const b = await page();
  row('keep: Autosave 1 left the autosaves and is in your replays', !names(b, 0).includes('Autosave 1') && names(b, 1).includes('Autosave 1') && b.note && !b.note.bad && /is kept/.test(b.note.text), { auto: names(b, 0), kept: names(b, 1), note: b.note });
  await shot('02_after_keep_1400x860.png');

  // 3 Rename: a name with [ ] is refused in replays.rs's words; a taken name is refused; Escape closes; a good name is made
  await press('Best lap, L-S2', 'Rename'); await sleep(200);
  await ev("const i = document.querySelector('#hub-replays .rp-row.open input'); i.select(); return document.activeElement === i;");
  await send('Input.insertText', { text: 'Lap [2]' });
  await shot('03_rename_open_1400x860.png');
  await key('Enter', 'Enter', 13); await sleep(700);
  const c1 = await page();
  row('rename: "Lap [2]" refused, its words shown, the replay keeps its name', c1.note && c1.note.bad && /cannot hold/.test(c1.note.text) && names(c1, 1).includes('Best lap, L-S2'), c1.note);
  await press('Best lap, L-S2', 'Rename'); await sleep(200);
  await ev("document.querySelector('#hub-replays .rp-row.open input').select(); return true;");
  await send('Input.insertText', { text: 'Race vs 7 AI, TH' });
  await key('Enter', 'Enter', 13); await sleep(700);
  const c2 = await page();
  row('rename: a taken name is refused, nothing moved', c2.note && c2.note.bad && /already there/.test(c2.note.text) && names(c2, 1).includes('Best lap, L-S2'), c2.note);
  await press('Best lap, L-S2', 'Rename'); await sleep(200);
  await key('Escape', 'Escape', 27); await sleep(200);
  const c3 = await page();
  row('rename: Escape closes the field with nothing sent', c3.groups.every((g) => g.rows.every((r) => !r.input)) && names(c3, 1).includes('Best lap, L-S2'), null);
  await press('Best lap, L-S2', 'Rename'); await sleep(200);
  await ev("document.querySelector('#hub-replays .rp-row.open input').select(); return true;");
  await send('Input.insertText', { text: 'Best lap' });
  await key('Enter', 'Enter', 13); await sleep(700);
  const c4 = await page();
  row('rename: "Best lap" is made', names(c4, 1).includes('Best lap') && !names(c4, 1).includes('Best lap, L-S2') && c4.note && !c4.note.bad, { kept: names(c4, 1), note: c4.note });

  // 4 Delete asks first; Cancel keeps it; Delete sends it to the bin
  await press('Autosave 3', 'Delete'); await sleep(200);
  const d0 = await ev("const r = document.querySelector('#hub-replays .rp-row.open'); return r ? r.textContent : null;");
  row('delete: asks first', /Move it to the Recycle Bin\?/.test(d0 || ''), d0);
  await shot('04_delete_asks_1400x860.png');
  await press('Autosave 3', 'Cancel'); await sleep(200);
  const d1 = await page();
  row('delete: Cancel keeps it', names(d1, 0).includes('Autosave 3'), names(d1, 0));
  await press('Autosave 3', 'Delete'); await sleep(200);
  await press('Autosave 3', 'Delete'); await sleep(1100);
  const d2 = await page();
  row('delete: Delete takes it off the list and says where it went', !names(d2, 0).includes('Autosave 3') && d2.note && /Recycle Bin/.test(d2.note.text), { auto: names(d2, 0), note: d2.note });

  // 5 Play: CM is asked (the demo's CM is found); the page says so
  await press('Round 1', 'Play'); await sleep(600);
  const e1 = await page();
  row('play: CM is starting it', e1.note && !e1.note.bad && /Content Manager is starting “Round 1”/.test(e1.note.text), e1.note);
  await shot('05_after_play_1400x860.png');
  row('flow: no error or warning on the page', logs.length === 0, logs.slice());

  // 6 no CM: Play's refusal is shown in its words
  await open('demo=nocm&world=0');
  await press('Round 1', 'Play'); await sleep(600);
  const f1 = await page();
  row('no CM: Play says Content Manager was not found', f1.note && f1.note.bad && /Content Manager was not found/.test(f1.note.text), f1.note);

  // 7 an empty folder
  await open('demo=ok&world=0&replays=none');
  const g1 = await page();
  row('empty: says there are none, and where it looked', g1.groups.length === 0 && /^No replays in Documents\\Assetto Corsa\\replay\.$/.test(g1.count), g1.count);
  await shot('06_empty_1400x860.png');

  // 8 a narrow window
  await open('demo=ok&world=0', 900, 600);
  const h1 = await page();
  row('900x600: the list is drawn', h1.groups.length === 2, h1.groups.map((g) => g.lab));
  await shot('07_replays_900x600.png');

  fs.writeFileSync(path.join(OUT, 'check.txt'), rows.join('\n') + '\n');
  console.log(rows.join('\n'));
  console.log(`${rows.filter((r) => r.startsWith('PASS')).length}/${rows.length} PASS`);
  ws.close(); try { process.kill(ch.pid); } catch (e) { /* gone */ } srv.close();
  setTimeout(() => { try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) { /* the browser may hold it a moment */ } process.exit(0); }, 600);
})().catch((e) => { console.error(e); process.exit(1); });
