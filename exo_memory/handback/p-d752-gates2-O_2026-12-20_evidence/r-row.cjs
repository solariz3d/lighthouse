// R's land2 row (p-d752-land2-R_2026-12-20.md:27) through the base and the fixed hook, on a tree whose wt3 holds a junction. usage: node r-row.cjs <baseHooks> <oHooks>
const fs = require('fs'), os = require('os'), path = require('path'), { spawnSync } = require('child_process');
const [b, o] = process.argv.slice(2), root = fs.mkdtempSync(path.join(os.tmpdir(), 'o752r-')), keep = path.join(root, 'keep');
fs.mkdirSync(path.join(root, 'wt3')); fs.mkdirSync(keep); fs.writeFileSync(path.join(keep, 'k.txt'), 'x'); fs.symlinkSync(keep, path.join(root, 'wt3', 'link'), 'junction');
const v = (dir, command) => /"permissionDecision":"deny"/.test(spawnSync(process.execPath, [path.join(dir, 'delete-gate.js')], { input: JSON.stringify({ tool_name: 'PowerShell', tool_input: { command }, cwd: root, session_id: 'o752r' }), encoding: 'utf8', env: { ...process.env, CONSONANCE_DATA: root + '-d', CONSONANCE_DREAM: '' } }).stdout) ? 'DENY' : 'allow';
const c = "powershell -NoProfile -Command 'Remove-Item -Recurse -Force wt3'";
console.log(`base=${v(b, c)} O=${v(o, c)} | ${c}`); console.log('keep intact:', fs.readFileSync(path.join(keep, 'k.txt'), 'utf8') === 'x');
fs.unlinkSync(path.join(root, 'wt3', 'link')); fs.rmSync(root, { recursive: true }); fs.rmSync(root + '-d', { recursive: true, force: true });
