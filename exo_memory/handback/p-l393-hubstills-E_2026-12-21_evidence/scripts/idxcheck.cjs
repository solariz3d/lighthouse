// opens the evidence index from file:// in headless Chrome, every non-file request aborted; counts decoded images
const puppeteer = require('C:/consonance-scratch/a-l318/node_modules/puppeteer-core');
(async () => { const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', args: ['--mute-audio', '--no-first-run'] });
  try { const p = await b.newPage(); let blocked = 0; await p.setRequestInterception(true);
    p.on('request', (r) => { if (r.url().startsWith('file:')) r.continue(); else { blocked++; r.abort(); } });
    await p.goto('file:///' + process.argv[2].replace(/\\/g, '/'), { waitUntil: 'load' }); await p.evaluate(() => { document.title = 'zz-headless-test'; });
    const r = await p.evaluate(async () => { const im = [...document.images]; for (const i of im) { i.loading = 'eager'; if (!i.complete) await new Promise((ok) => { i.onload = i.onerror = ok; }); }
      return { images: im.length, decoded: im.filter((i) => i.naturalWidth === 2400 && i.naturalHeight === 1350).length, links: [...document.querySelectorAll('a[href^="nocar/"]')].length }; });
    console.log(JSON.stringify({ ...r, blocked }));
  } finally { await b.close(); } })().catch((e) => { console.log('FAILED', e.message); process.exitCode = 1; });
