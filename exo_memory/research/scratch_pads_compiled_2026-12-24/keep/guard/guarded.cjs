// node guarded.cjs <minutes> <log> <program> <args...>: runs it unless one of the keeper's programs is open or the card is hot; ends it when one opens or the time is up
const { spawn, execFileSync } = require('child_process'), fs = require('fs');
const [min, log, prog, ...args] = process.argv.slice(2);
const his = () => /t180-track-builder\.exe|acs\.exe/i.test(execFileSync('tasklist', ['/FO', 'CSV', '/NH'], { encoding: 'utf8' }));
const heat = () => Number(execFileSync('nvidia-smi', ['--query-gpu=temperature.gpu', '--format=csv,noheader'], { encoding: 'utf8' }));
if (his()) { console.log('GUARD: his program is open, nothing run'); process.exit(3); }
if (heat() >= 80) { console.log('GUARD: the card is hot, nothing run'); process.exit(4); }
const out = fs.openSync(log, 'w'), t0 = Date.now(), p = spawn(prog, args, { stdio: ['ignore', out, out], env: process.env });
const end = (why) => { console.log('GUARD: ended, ' + why); try { execFileSync('taskkill', ['/PID', String(p.pid), '/T', '/F']); } catch (e) { console.log(String(e.message).slice(0, 200)); } };
let top = 0, over = false;
const tick = setInterval(() => { if (over) return; const h = heat(); top = Math.max(top, h); if (his()) { over = true; end('his program opened'); } else if (Date.now() - t0 > Number(min) * 60000) { over = true; end('time up'); } }, 4000);
p.on('exit', (code) => { clearInterval(tick); console.log(`exit ${code}, ${((Date.now() - t0) / 1000).toFixed(0)} s, card at most ${top} C`); process.exit(code || 0); });
