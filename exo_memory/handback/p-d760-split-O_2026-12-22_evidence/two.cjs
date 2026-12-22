// node two.cjs <root> <out> [root out ...] : snaps one after another
const { spawnSync } = require('child_process'); const a = process.argv.slice(2);
for (let i = 0; i < a.length; i += 2) spawnSync(process.execPath, [__dirname + '/snap.cjs', a[i], a[i + 1]], { stdio: 'inherit' });
