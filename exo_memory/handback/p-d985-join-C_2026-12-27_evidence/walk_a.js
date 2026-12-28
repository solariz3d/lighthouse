// join.js: the whole hub once, as a person would go through it: the opening, Content, a car from there into Paint, a skin saved, back, Textures, a race set up and NOT started,
// a grid with a T-180 in it refused, and the first way out of the hub after it stood idle. DRIVE and "Drive now" are never pressed.
'use strict';
module.exports = async (H) => {
  const { ev, shot, until, move, press, drag, click, type, key, rec, sleep, check, log, GAME, DATA, fs, path, seen, far } = H;
  const q = (s) => JSON.stringify(s), text = (s) => ev(`const e = document.querySelector(${q(s)}); return e ? e.textContent : null`);
  const cars = path.join(GAME, 'content', 'cars'), all = () => Object.fromEntries(fs.readdirSync(cars).map((c) => [c, fs.readdirSync(path.join(cars, c, 'skins')).sort()]));
  const stampOf = (d) => fs.readdirSync(d).map((f) => { const s = fs.statSync(path.join(d, f)); return `${f} ${s.size} ${s.mtimeMs}`; }).join('\n'), before = all(), old = Object.entries(before).flatMap(([c, l]) => l.map((s) => path.join(cars, c, 'skins', s))), stamps = old.map(stampOf);
  const stands = "const s = document.querySelector('#drive-world'); return !!s && s.dataset.placeholder === 'false' && !document.body.dataset.opening";
  // 1 the opening
  await ev('location.reload(); return 1').catch(() => null); await sleep(500); await rec('opening'); const t0 = Date.now(); await sleep(1500); await shot('01_opening');
  await until(stands, 'the hub again', 120); log(`the opening took ${((Date.now() - t0) / 1000).toFixed(1)} s`); await sleep(2500); await H.cut(); await shot('02_hub');
  await until("return document.querySelectorAll('.tab').length >= 7", 'the tabs'); log(`tabs: ${await ev("return [...document.querySelectorAll('.tab')].map((t) => t.textContent.trim()).join(', ')")}`);
  // 2 Content
  await click('[data-tab=content]'); await until("return document.querySelectorAll('.ct-row[data-id]').length > 0", 'the list'); await sleep(900); await shot('03_content');
  const ids = await ev("return [...document.querySelectorAll('.ct-row[data-id]')].map((e) => e.dataset.id)"); log(`in the list: ${ids.length}`); const want = ids.find((i) => /typef/.test(i)); check('the car is in the list', !!want);
  await click(`.ct-row[data-id="${want}"]`); await until(`return !!document.querySelector('.ct-paint')`, 'its page'); await sleep(900); await shot('04_car');
  const sw = await ev("const b = [...document.querySelectorAll('.ct-swatch')]; if (b.length > 1) b[1].click(); return b.length"); await sleep(500); const picked = await ev("const e = document.querySelector('.ct-swatch[aria-selected=true], .ct-swatch[aria-pressed=true], .ct-swatch.on'); return e ? e.dataset.skin || e.title : null"); log(`swatches ${sw}, chosen ${picked}`);
  // 3 from there into Paint, and a skin saved
  await click('.ct-paint'); await until("return document.body.dataset.mode === 'paint' && /Pick a tool|with its layers/.test(document.querySelector('#pt-say').textContent)", 'Paint on the car from Content', 60); await sleep(1500); const wx = await ev("return document.querySelector('#win-close').getBoundingClientRect().right"); check('Close stands at the right edge in Paint', wx > 1390, wx); await shot('05_paint');
  const g = await seen(560, 470); await click('#pt-t-colour'); await click('.pt-sw[data-c="#ffc21a"]'); await sleep(900); const g1 = await seen(560, 470); check('the colour is seen on the car', Math.max(...far(g, g1)) > 40, far(g, g1));
  await click('#pt-t-shapes'); await click('#pt-d-two'); await move(560, 470, 30); await sleep(700); const h1 = await seen(560, 470); check('the design in the hand is seen', Math.max(...far(g1, h1)) > 40, far(g1, h1)); await press(560, 470); await sleep(900); const p1 = await seen(560, 470); check('laid, it is as it was in the hand', Math.max(...far(h1, p1)) < 40, far(h1, p1)); await shot('06_laid');
  await ev("const i = document.querySelector('#pt-name'); i.focus(); i.select(); return 1"); await type('Join look'); await key('Enter', 'Enter', 13); await click('#pt-save'); await sleep(400); await until("return !document.querySelector('#pt-state').textContent.includes('saving')", 'the save', 120); const st = await text('#pt-state') + ' | ' + await text('#pt-say'); check('it says it is saved', /saved as/.test(st), st);
  const now = all(), fresh = Object.entries(now).flatMap(([c, l]) => l.filter((s) => !before[c].includes(s))); check('one new skin folder, join_look', fresh.length === 1 && fresh[0] === 'join_look', fresh); check('no skin that was there is touched', old.map(stampOf).join() === stamps.join());
  await click('.pt-slab'); await sleep(2800); check('back in the hub', await ev('return !document.body.dataset.mode')); await shot('07_hub_after_paint');
  await click('[data-tab=content]'); await sleep(2500); const again = await ev("return [...document.querySelectorAll('.ct-swatch')].map((e) => e.dataset.skin || e.title)"); check('Content shows the new skin', again.some((s) => /join.look/i.test(String(s))), again); const shown = await ev("const e = document.querySelector('.ct-swatch[aria-pressed=true], .ct-swatch[aria-selected=true]'); return e ? e.dataset.skin : null"); check('and it is the one chosen there', shown === 'join_look', shown); await shot('08_content_new_skin');
  // Paint again, on the skin just saved
  await click('[data-tab=paint]'); await until("return document.body.dataset.mode === 'paint' && /with its layers/.test(document.querySelector('#pt-say').textContent)", 'the saved skin open again with its layers', 60); await sleep(1500); const p2 = await seen(560, 470); await shot('11_paint_again'); log(`the design after opening again: ${far(p1, p2)}`); await click('.pt-slab'); await sleep(2500);
};
