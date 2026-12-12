// E L355 (scratch): the ONE live run, only after the chair's go. His laptop, his AC and CM, the hub built from e-l355-cmbehind.
//   node live.cjs <exe>
// 1. gate: no acs.exe, the hub not running; 2. back up Documents\Assetto Corsa\cfg, out and replay\temp (sha256 each, checked);
// 3. the recorder (rec.ps1: window log + screen frames); 4. the hub exe with WebView2's debugging port, Ctrl+G (DRIVE) once its page is up;
// 5. acs.exe that appears after the GO is ours: once its window has been up 25 s it is closed by WM_CLOSE to that window (no other acs.exe
// is ever touched; one AC session); 6. 15 s for CM's results window; 7. the hub closed by WM_CLOSE (its exit restore runs); 8. the
// recorder stopped; 9. cfg, out and replay\temp checked against the backup and every changed or missing file copied back (new files
// left and listed). Every step one line in live/live.log.
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto'), { execSync, spawn } = require('child_process');
const puppeteer = require('C:/consonance-scratch/a-l318/node_modules/puppeteer-core');
const EXE = process.argv[2]; if (!EXE || !fs.existsSync(EXE)) throw new Error('give the hub exe');
const HERE = __dirname, OUT = path.join(HERE, 'live'), BK = path.join(HERE, 'backup'); fs.mkdirSync(OUT, { recursive: true });
const DOCS = path.join(execSync('powershell -NoProfile -Command "[Environment]::GetFolderPath(\'MyDocuments\')"', { encoding: 'utf8' }).trim(), 'Assetto Corsa');
const SUBS = ['cfg', 'out', path.join('replay', 'temp')];
const LOG = path.join(OUT, 'live.log');
const log = (s) => { const l = `${new Date().toISOString().slice(11, 23)}Z ${s}`; fs.appendFileSync(LOG, l + '\n'); console.log(l); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const pids = (image) => execSync(`tasklist /FI "IMAGENAME eq ${image}" /NH /FO CSV`, { encoding: 'utf8' }).split(/\r?\n/).filter((l) => l.startsWith('"')).map((l) => +l.split('","')[1]);
const sha = (f) => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const walk = (d, base = d) => !fs.existsSync(d) ? [] : fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name), base) : [path.relative(base, path.join(d, e.name))]);
const ps = (script) => execSync(`powershell -NoProfile -ExecutionPolicy Bypass -Command "${script.replace(/"/g, '\\"')}"`, { encoding: 'utf8' }).trim();
const USER32 = `Add-Type -Name U -Namespace E -MemberDefinition '[DllImport(\\"user32.dll\\")] public static extern bool PostMessage(IntPtr h, uint m, IntPtr w, IntPtr l); [DllImport(\\"user32.dll\\", CharSet=CharSet.Unicode)] public static extern IntPtr FindWindow(string c, string t); [DllImport(\\"user32.dll\\")] public static extern uint GetWindowThreadProcessId(IntPtr h, out uint p); [DllImport(\\"user32.dll\\")] public static extern bool IsWindowVisible(IntPtr h);';`;
const acsWindow = (pid) => { const r = ps(`${USER32} $h = [E.U]::FindWindow('acsW', $null); if ($h -ne [IntPtr]::Zero) { $p = 0; [void][E.U]::GetWindowThreadProcessId($h, [ref]$p); \\"$h $p $([E.U]::IsWindowVisible($h))\\" }`); if (!r) return null; const [h, p, v] = r.split(' '); return +p === pid ? { h, visible: v === 'True' } : null; };

(async () => {
  log(`start: exe ${path.basename(EXE)}, docs ...\\${path.basename(path.dirname(DOCS))}\\Assetto Corsa`);
  // 1. gate
  if (pids('acs.exe').length) throw new Error('acs.exe is running: not ours, nothing is done');
  if (pids(path.basename(EXE)).length) throw new Error('the hub is running: close it first');
  log(`gate clear: acs 0, hub 0, Content Manager processes ${pids('Content Manager.exe').length}`);
  // 2. back up
  const manifest = {};
  for (const s of SUBS) for (const rel of walk(path.join(DOCS, s))) {
    const src = path.join(DOCS, s, rel), dst = path.join(BK, s, rel); fs.mkdirSync(path.dirname(dst), { recursive: true }); fs.copyFileSync(src, dst);
    const a = sha(src), b = sha(dst); if (a !== b) throw new Error(`backup mismatch ${s}\\${rel}`); manifest[path.join(s, rel)] = a;
  }
  fs.writeFileSync(path.join(BK, 'manifest.json'), JSON.stringify(manifest, null, 1));
  log(`backup: ${Object.keys(manifest).length} files of cfg, out and replay\\temp, 0 mismatches`);
  // 3. recorder
  try { fs.unlinkSync(path.join(OUT, 'stop')); } catch (e) {}
  const rec = spawn('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', path.join(HERE, 'rec.ps1'), '-Out', OUT, '-Secs', '240'], { stdio: 'ignore', detached: true });
  await sleep(2500); log('recorder started');
  // 4. the hub, DRIVE
  const env = { ...process.env, WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS: '--remote-debugging-port=9339' };
  const hub = spawn(EXE, [], { env, stdio: 'ignore', detached: true }); log(`hub started pid ${hub.pid}`);
  let browser = null; for (let i = 0; i < 60 && !browser; i++) { await sleep(1000); try { browser = await puppeteer.connect({ browserURL: 'http://127.0.0.1:9339', defaultViewport: null }); } catch (e) {} }
  if (!browser) throw new Error('no debugging connection to the hub');
  let page = null; for (let i = 0; i < 30 && !page; i++) { page = (await browser.pages()).find((p) => /app\/home\/index\.html/.test(p.url())) || null; if (!page) await sleep(1000); }
  if (!page) throw new Error('the hub page was not found');
  await page.waitForFunction(() => document.body.dataset.tab === 'drive' && document.querySelector('.page[data-tab="drive"]'), { timeout: 60000 });
  await sleep(15000);   // the intro covers the whole load (CHANGELOG): let it finish before DRIVE
  log('hub page up; pressing DRIVE (Ctrl+G)');
  await page.bringToFront(); await page.keyboard.down('Control'); await page.keyboard.press('g'); await page.keyboard.up('Control');
  const tGo = Date.now(); log('DRIVE pressed');
  // 5. our acs.exe
  let acs = null; while (!acs && Date.now() - tGo < 90000) { await sleep(250); acs = pids('acs.exe')[0] || null; }
  if (!acs) { log('no acs.exe within 90 s'); } else {
    log(`acs.exe up after ${((Date.now() - tGo) / 1000).toFixed(1)} s: pid ${acs}`);
    let w = null; while (!(w && w.visible) && Date.now() - tGo < 120000) { await sleep(250); w = acsWindow(acs); }
    if (w && w.visible) { log(`acs window visible after ${((Date.now() - tGo) / 1000).toFixed(1)} s`); await sleep(25000);
      const again = acsWindow(acs); if (again) { ps(`${USER32} [void][E.U]::PostMessage([IntPtr]${again.h}, 0x0010, [IntPtr]::Zero, [IntPtr]::Zero)`); log(`WM_CLOSE to acs window of pid ${acs}`); } }
    const t = Date.now(); while (pids('acs.exe').includes(acs) && Date.now() - t < 60000) await sleep(500);
    log(pids('acs.exe').includes(acs) ? `acs pid ${acs} still running after 60 s: LEFT for him` : 'acs gone');
  }
  // 6-8
  await sleep(15000); log('closing the hub by its window');
  try { await browser.disconnect(); } catch (e) {}
  try { ps(`(Get-Process -Id ${hub.pid}).CloseMainWindow() | Out-Null`); } catch (e) { log(`hub close: ${e.message}`); }
  const th = Date.now(); while (pids(path.basename(EXE)).length && Date.now() - th < 20000) await sleep(500);
  log(`hub processes left: ${pids(path.basename(EXE)).length}`);
  await sleep(3000); fs.writeFileSync(path.join(OUT, 'stop'), ''); await sleep(1500); log('recorder stopped');
  // 9. restore
  let back = 0, same = 0; const news = [];
  for (const [rel, h] of Object.entries(manifest)) { const f = path.join(DOCS, rel); if (fs.existsSync(f) && sha(f) === h) { same++; continue; } fs.mkdirSync(path.dirname(f), { recursive: true }); fs.copyFileSync(path.join(BK, rel), f); back++; log(`restored ${rel}`); }
  for (const s of SUBS) for (const rel of walk(path.join(DOCS, s))) if (!manifest[path.join(s, rel)]) news.push(path.join(s, rel));
  log(`restore: ${same} unchanged, ${back} copied back; new files left: ${news.length ? news.join(', ') : 'none'}`);
  log(`end: acs ${pids('acs.exe').length}, Content Manager ${pids('Content Manager.exe').length}, hub ${pids(path.basename(EXE)).length}`);
})().catch((e) => { log(`FAILED: ${e && e.message}`); try { fs.writeFileSync(path.join(OUT, 'stop'), ''); } catch (x) {} process.exit(1); });
