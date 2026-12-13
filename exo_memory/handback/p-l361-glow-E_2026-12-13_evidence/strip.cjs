// e-l361-glow, scratch: one strip of every bench car, before over after, from tb.cjs's tiles (no hub; a page of pictures, headless)
// Usage: node strip.cjs <beforeTag> <afterTag> <view> -> shots/strip_<view>_<before>_<after>.png   (view: quarter_boost, behind_idle, ...)
const fs = require('fs'), path = require('path'), puppeteer = require('C:/consonance-scratch/a-d707/world/node_modules/puppeteer-core');
const [B, A, V] = process.argv.slice(2), S = path.join(__dirname, 'shots'), n = 8, W = 300;
const cell = (tag, i) => { const f = path.join(S, `${tag}_sheet_c${String(i).padStart(2, '0')}_${V}.png`); return fs.existsSync(f) ? `<img src="file:///${f.replace(/\\/g, '/')}">` : '<i>none</i>'; };
const row = (tag, label) => `<div class="r"><b>${label}</b>${Array.from({ length: n }, (_, i) => `<figure>${cell(tag, i)}<figcaption>slot ${i}</figcaption></figure>`).join('')}</div>`;
const html = `<html><body style="margin:0;background:#111;color:#ddd;font:13px system-ui"><style>.r{display:grid;grid-template-columns:60px repeat(${n},${W}px);gap:3px;padding:3px}figure{margin:0;height:190px;background:#000;display:flex;flex-direction:column}img{flex:1;min-height:0;object-fit:contain}figcaption{text-align:center;font-size:11px}</style>${row(B, 'before')}${row(A, 'after')}</body></html>`;
const hf = path.join(__dirname, 'strip.html'); fs.writeFileSync(hf, html);
(async () => { const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', args: ['--allow-file-access-from-files'] });
  const p = await b.newPage(); await p.setViewport({ width: 60 + n * (W + 3) + 10, height: 2 * 196 + 8 }); await p.goto('file:///' + hf.replace(/\\/g, '/'), { waitUntil: 'load' });
  const out = path.join(S, `strip_${V}_${B}_${A}.png`); fs.writeFileSync(out, await p.screenshot({ fullPage: true })); await b.close(); console.log(out); })();
