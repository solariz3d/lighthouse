'use strict';
/* frame.js: FRAMING IDLE SHOTS while the hub stays open. A camera is moved a little, looked at, and moved again, twenty times; opening the hub for each look takes a minute
 * and gigabytes. Here it is opened once and waits for a word: ask.txt in the out folder, first line the shots (as `idle` takes them), second line, if there is one, the moments (0,0.5,1), third the
 * light (noon, low, dusk, night), fourth the chosen car's number. The checkout's shot table is read anew each time, so an edit is seen at once; the code that places the cameras is the page's, as it was
 * opened. For each ask one sheet, sheet_<n>.jpg, a row a shot and a column a moment, and done_<n>.txt when it is there. `end` closes it; so do `minutes` with no word. The cars stand as they
 * stood when the picture was taken: the turn of a car during a shot is seen in the film only. */
const fs = require('fs');
const path = require('path');
const T = require('../../lib/tree.js');

// the held camera takes a shot's moment too, and a shot that rides its table is given the nose it had at the cut
const MOMENT = { id: 'frame-moment', file: '/world/idlecam.js', from: 'pose = poseOf(s, 0, cx, mm);', to: 'const u = F.u || 0; if (s.ride && cx.car) cx.car = { ...cx.car, nose: cx.car.nose + (window.T180IdlePlace.SPIN || 0) * u * s.dur }; pose = poseOf(s, u, cx, mm);' };
const MOVES = [0, 0.5, 1];
/** the word in ask.txt -> { idle, moments, light, car } or { end: true } */
function askOf(text, lights) {
  const [idle = '', moments = '', light = '', car = ''] = String(text).split(/\r?\n/).map((l) => l.trim()); if (idle === 'end') return { end: true };
  if (!idle) throw T.refuse('ask.txt: its first line says which shots');
  const us = moments ? moments.split(',').map(Number) : MOVES; if (!us.every((u) => u >= 0 && u <= 1)) throw T.refuse(`ask.txt: ${moments} are not moments from 0 to 1`);
  if (light && !lights[light]) throw T.refuse(`ask.txt: ${light} is no light (${Object.keys(lights).join(', ')})`); if (car && !/^\d+$/.test(car)) throw T.refuse(`ask.txt: ${car} is not a car's number`);
  return { idle, moments: us, light: light || 'noon', car: car ? Number(car) : null };
}
async function runFrame({ out, log, hub, root, shotsOf, settle, sheet, lights, minutes }) {
  if (!hub.applied().includes(MOMENT.id)) throw T.refuse('this checkout\'s cameras cannot be held at a moment of a shot');
  const file = path.join(root, 'app/home/world/idleshots.js'), word = path.join(out, 'ask.txt'), { page } = hub; let n = 0, last = Date.now(), light = '';
  log('ready: write ' + word);
  while (Date.now() - last < minutes * 60000) {
    if (!fs.existsSync(word)) { await new Promise((r) => setTimeout(r, 300)); continue; }
    await new Promise((r) => setTimeout(r, 100)); const text = fs.readFileSync(word, 'utf8'); fs.unlinkSync(word); last = Date.now(); n++; const said = [];
    try { const a = askOf(text, lights); if (a.end) { log('ended by its word'); return []; }
      delete require.cache[require.resolve(file)]; const S = require(file).SHOTS, shots = shotsOf(a.idle, S), rows = [], pics = path.join(out, 'pics_' + n); fs.mkdirSync(pics, { recursive: true });
      await page.evaluate((all) => { const L = window.T180IdleShots.SHOTS; L.splice(0, L.length, ...all); }, S);
      if (a.light !== light) { light = a.light; await page.evaluate((d) => window.__W.solar.clock(new Date(d)), lights[light]); }
      if (a.car !== null) { await page.evaluate((i) => window.__W.go(i), a.car); await new Promise((r) => setTimeout(r, 2500)); }
      const cdp = await page.createCDPSession();
      for (const s of shots) { const row = []; for (const u of a.moments) { await page.evaluate((f) => { window.__still = f; }, { k: S.indexOf(s), u }); const late = await settle(page); if (late) said.push(`${s.name}: ${late}`);
        const from = await page.evaluate(() => window.__still.drawn || 0); await page.waitForFunction((k) => window.__still.drawn >= k, { timeout: 60000, polling: 30 }, from + 12);
        const p = path.join(pics, `${s.name.replace(/[^a-z0-9]+/gi, '-')}_${u}.jpg`); fs.writeFileSync(p, Buffer.from((await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 90 })).data, 'base64')); row.push(p); }
        rows.push([`${s.name} · ${s.lens}${s.lensTo ? ' to ' + s.lensTo : ''} mm`, row]); }
      await cdp.detach(); await sheet(hub.browser, path.join(out, `sheet_${n}.jpg`), `${light}, ask ${n}`, a.moments.map((u) => String(u)), rows, 640);
    } catch (e) { said.push('FAULT ' + e.message); }
    fs.writeFileSync(path.join(out, `done_${n}.txt`), [...said, ...new Set(hub.errors.splice(0).filter((e) => !/^warn/.test(e)))].join('\n') + '\n'); log(`ask ${n}: ${((Date.now() - last) / 1000).toFixed(0)} s ${said.join('; ')}`); last = Date.now();
  }
  log(`ended: no word for ${minutes} minutes`); return [];
}
module.exports = { MOMENT, askOf, runFrame };
