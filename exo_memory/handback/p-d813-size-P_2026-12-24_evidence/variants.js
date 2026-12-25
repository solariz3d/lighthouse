// the land written in other ways, each read back and let go again, two at a time: node p-d813-variants.cjs
const { spawn } = require('child_process'), fs = require('fs');
const OUT = 'C:/consonance-scratch/p-d813-out', CWD = 'C:/consonance-scratch/p-d769-small';
const todo = [['reach05', ['--reach', '0.5']], ['reach05_last8', ['--reach', '0.5', '--last', '8']], ['join0', ['--join', '0']], ['reach025_last8', ['--reach', '0.25', '--last', '8']]];
const run = (args) => new Promise((done) => { let o = ''; const c = spawn(process.execPath, ['--no-warnings', '--max-old-space-size=9000', 'tools/world-ac.cjs', ...args], { cwd: CWD, timeout: 150000 }); c.stdout.on('data', (d) => (o += d)); c.stderr.on('data', (d) => (o += d)); c.on('close', (k) => done({ k, o })); });
async function lane() {
  for (let v; (v = todo.shift());) { const [name, args] = v, dir = `${OUT}/v_${name}`, t0 = Date.now(), w = await run(['--land', '--out', dir, ...args]); let r = { k: 1, o: '' };
    if (!w.k) { fs.unlinkSync(`${dir}/ground.kn5`); r = await run(['--read', dir]); }
    fs.writeFileSync(`${OUT}/v_${name}.txt`, `${w.o}\n---- read ----\n${r.o}`); fs.rmSync(dir, { recursive: true, force: true });
    console.log(`== ${name} exit ${w.k} ${r.k}, ${((Date.now() - t0) / 1000).toFixed(0)} s\n${r.o.split('\n').filter((l) => /^(ALL|from|.*Error)/.test(l)).join('\n')}`); if (w.k || r.k) process.exitCode = 1; }
}
lane(); lane();
