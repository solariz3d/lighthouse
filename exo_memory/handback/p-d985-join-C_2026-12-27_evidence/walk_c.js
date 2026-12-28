// walk_c.js: a track saved in the builder, found again on Content's Tracks, and opened from there in the builder
'use strict';
module.exports = async ({ ev, shot, until, click, sleep, check, log }) => {
  const B = "const f = document.querySelector('iframe'); const d = f && f.contentDocument;";
  await click('[data-tab=build]'); await until(`${B} return !!(d && d.querySelector('#save') && d.querySelector('#name') && d.querySelector('#save').onclick)`, 'the builder', 60); await sleep(2500);
  await ev(`${B} d.querySelector('#name').value = 'easy wide oval'; d.querySelector('#save').click(); return 1`); await sleep(2500); const names = await ev("return await window.__TAURI__.core.invoke('list_tracks')"); check('a track is saved in the builder', names.some((n) => /easy wide oval/.test(n)), names); await shot('20_builder');
  await ev(`${B} const b = [...d.querySelectorAll('button, a')].find((e) => /HUB/.test(e.textContent)); b.click(); return 1`); await until("const f = document.querySelector('iframe'); return !f || f.hidden || !f.offsetParent || !f.contentDocument || !f.contentDocument.querySelector('#save')", 'the hub again', 30); await sleep(2500);
  await click('[data-tab=content]'); await sleep(900); await click('.ct-parts [data-part=tracks]'); await until("return !!document.querySelector('.ct-row[data-id=t180b_easy_wide_oval]')", 'our track'); await click('.ct-row[data-id=t180b_easy_wide_oval]'); await until("return !!document.querySelector('.ct-build')", 'Open in Track Builder', 20); await sleep(700); await shot('21_track');
  await click('.ct-build'); await until(`${B} return !!(d && d.querySelector('#name') && d.querySelector('#name').value === 'easy wide oval')`, 'the builder with that track', 60); await sleep(2500); check('it opens in the builder with its name', true); log('the address: ' + await ev("return document.querySelector('iframe').contentWindow.location.search")); await shot('22_opened');
};
