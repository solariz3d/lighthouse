'use strict';
/* two.cjs: does the program still open when the browser's folder is in use with OTHER switches?
 *   node two.cjs <folder>   A opens with the switches; B, a second window, opens without them (another set) beside it; then both close, and C opens without them at once.
 * Only own processes are closed, by number. */
const { spawn, spawnSync } = require('child_process'), fs = require('fs'), path = require('path');
const EXE = 'C:/consonance-scratch/e-d856-out/target/release/t180-track-builder.exe', BIG = '--gpu-disk-cache-size-kb=131072 --in-process-gpu', sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const folder = path.resolve(process.argv[2]), data = path.join(folder, 'data'), web = path.join(folder, 'browser'); fs.mkdirSync(data, { recursive: true }); fs.mkdirSync(web, { recursive: true });
const busy = () => spawnSync('tasklist', ['/FO', 'CSV', '/NH'], { encoding: 'utf8' }).stdout.split('\n').filter((l) => /^"(t180-track-builder|acs(_pro)?)\.exe"/i.test(l)).map((l) => Number(l.split('","')[1]));
const mine = []; const start = (sw) => { const p = spawn(EXE, [], { env: { ...process.env, T180_TEST_APP_DATA: data, WEBVIEW2_USER_DATA_FOLDER: web, WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS: ('--mute-audio ' + sw).trim() }, stdio: ['ignore', 'pipe', 'pipe'] }); p.said = ''; p.stderr.on('data', (d) => { p.said += d; }); mine.push(p); return p; };
const pages = (pid) => Number((spawnSync('powershell', ['-NoProfile', '-Command', `@(Get-CimInstance Win32_Process -Filter "Name='msedgewebview2.exe'" | Where-Object { $_.CommandLine -like '*${path.basename(folder)}*' -and $_.CommandLine -like '*--type=renderer*' }).Count`], { encoding: 'utf8' }).stdout || '0').trim());
const title = (pid) => (spawnSync('powershell', ['-NoProfile', '-Command', `$p = Get-Process -Id ${pid} -ErrorAction SilentlyContinue; if ($p) { "$($p.MainWindowTitle)|$($p.Responding)" } else { 'gone' }`], { encoding: 'utf8' }).stdout || '').trim();
const shut = (p) => { if (p.exitCode === null) spawnSync('powershell', ['-NoProfile', '-Command', `[void](Get-Process -Id ${p.pid}).CloseMainWindow()`]); };
const say = (n, p) => console.log(n, JSON.stringify({ exit: p.exitCode, title: p.exitCode === null ? title(p.pid) : null, pages: pages(), said: p.said.slice(0, 500) }));
(async () => {
  if (busy().length) { console.log('not started: a program or the game is open'); process.exit(3); }
  process.on('exit', () => { for (const p of mine) if (p.exitCode === null) spawnSync('taskkill', ['/PID', String(p.pid), '/T', '/F'], { stdio: 'ignore' }); });
  setTimeout(() => process.exit(4), 120000).unref(); setInterval(() => { if (busy().some((id) => !mine.some((p) => p.pid === id))) { console.log('stopped: another program opened'); process.exit(3); } }, 2500).unref();
  const A = start(BIG); await sleep(12000); say('A, with the switches', A);
  const B = start(''); await sleep(12000); say('B, beside it, without them', B);
  shut(B); shut(A); for (let i = 0; i < 80 && (A.exitCode === null || B.exitCode === null); i++) await sleep(50);
  const C = start(''); await sleep(12000); say('C, without them, as soon as both had closed', C); shut(C); await sleep(2500);
  process.exit(0);
})();
