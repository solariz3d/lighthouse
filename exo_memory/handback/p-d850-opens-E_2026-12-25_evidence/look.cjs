// look.cjs <checkout> <out>: the hub the moment it is first shown, and 4 s later; how many bays hold a car at each
const [root, out] = process.argv.slice(2), fs = require('fs'); fs.mkdirSync(out, { recursive: true });
const { openHub } = require('C:/consonance-scratch/e-d797-seams-rec/consonance/benches/lib/hubworld.js');
(async () => { const end = setTimeout(() => process.exit(9), 170000);
  const hub = await openHub({ root, port: 0, ac: 'G:/SteamLibrary/steamapps/common/assettocorsa', cars: 14, px: [2560, 1440], scale: 1, date: '2026-12-21T12:00:00', still: false, flags: [] });
  const say = () => hub.page.evaluate(() => { const s = window.__W.stats(); return { slots: s.slots, loaded: s.loaded, sharp: s.sharp, whole: window.__W.wholeMs, show: window.__W.show && window.__W.show.info().warm }; });
  for (const [n, wait] of [['shown', 0], ['later', 4000]]) { await new Promise((r) => setTimeout(r, wait)); const s = await say(); await hub.page.screenshot({ path: `${out}/${n}.jpg`, type: 'jpeg', quality: 88 }); console.log(n, JSON.stringify(s)); }
  console.log('errors', hub.errors.slice(0, 6).join(' | ').slice(0, 600)); await hub.close(); clearTimeout(end); process.exit(0); })().catch((e) => { console.error(String(e && e.stack || e).slice(0, 800)); process.exit(1); });
