// first line of every browser run here. A copy of C:/consonance-scratch/a-l405-mirror-out/guard.cjs (seat B's, first): the driver's place on this machine, the card's heat, and the
// keeper's own programs. It refuses (exit 7) while one is open; with --watch it looks every 15 s and ends the run if one opens
const { execFileSync, spawnSync } = require('child_process'), HIS = ['acs.exe', 't180-track-builder.exe', 't-180 hub preview.exe'];
process.env.CONSONANCE_PUPPETEER = process.env.CONSONANCE_PUPPETEER || 'C:\\Users\\zackn\\Downloads\\always_returning_L\\node_modules\\puppeteer-core';
const open = () => { const t = spawnSync('tasklist', ['/NH', '/FO', 'CSV'], { encoding: 'utf8', windowsHide: true }).stdout.toLowerCase(); return HIS.find((n) => t.includes('"' + n + '"')); };
const heat = () => Number(execFileSync('nvidia-smi', ['--query-gpu=temperature.gpu', '--format=csv,noheader'], { encoding: 'utf8', windowsHide: true }).trim());
if (open()) { console.log('his ' + open() + ' is open: nothing started'); process.exit(7); }
for (let hot = heat() >= 80; hot;) { spawnSync('ping', ['-n', '6', '127.0.0.1'], { windowsHide: true }); hot = heat() >= 70; }
console.log('card ' + heat() + ' C');
if (process.argv.includes('--watch')) setInterval(() => { if (open()) { console.log('his program opened: ended'); process.exit(7); } }, 15000).unref();
