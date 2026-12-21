// E's red row for D752 gates2 (review3): a target quoted only in its last part (`~/"a b"`, `$HOME/"a b"`) is not refused for links in the
// folder above it. The second reading breaks at the quote and keeps the unquoted prefix (`~/`) as a target of its own; every Windows profile
// holds junctions. usage: DG_TREE=<tree with hooks/delete-gate.js and tools/scratch.js> node --test prefix-row.test.cjs
'use strict';
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), os = require('os'), path = require('path'), { spawnSync } = require('child_process');
const TREE = path.resolve(process.env.DG_TREE || '.');
function decide(root, home, tool, command) {
  const env = { ...process.env, CONSONANCE_DATA: path.join(root, 'data'), USERPROFILE: home, HOME: home }; delete env.CONSONANCE_DREAM;
  const r = spawnSync(process.execPath, [path.join(TREE, 'hooks', 'delete-gate.js')], { input: JSON.stringify({ tool_name: tool, tool_input: { command }, cwd: root }), encoding: 'utf8', env, timeout: 20000 });
  return /"permissionDecision"\s*:\s*"deny"/.test(r.stdout) ? 'deny' : 'allow';
}
test('a delete of one folder under home, quoted in its last part, is not refused for the home folder\'s junctions', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'e752pr-')), home = path.join(root, 'home'), keep = path.join(root, 'keep');
  fs.mkdirSync(path.join(home, 'a b', 'build'), { recursive: true }); fs.mkdirSync(keep);
  fs.symlinkSync(keep, path.join(home, 'Application Data'), 'junction');
  try {
    for (const [tool, c] of [['Bash', 'rm -rf ~/"a b"'], ['Bash', "rm -rf ~/'a b'"], ['Bash', 'rm -rf $HOME/"a b"'], ['PowerShell', 'Remove-Item -Recurse -Force ~/"a b"']]) {
      assert.strictEqual(decide(root, home, tool, c), 'allow', c);
    }
  } finally { fs.unlinkSync(path.join(home, 'Application Data')); fs.rmSync(root, { recursive: true, force: true }); }
});
test('the same delete is still refused when the quoted folder itself holds a junction', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'e752pr-')), home = path.join(root, 'home'), keep = path.join(root, 'keep');
  fs.mkdirSync(path.join(home, 'a b'), { recursive: true }); fs.mkdirSync(keep);
  fs.symlinkSync(keep, path.join(home, 'a b', 'reads'), 'junction');
  try {
    for (const [tool, c] of [['Bash', 'rm -rf ~/"a b"'], ['PowerShell', 'Remove-Item -Recurse -Force ~/"a b"']]) assert.strictEqual(decide(root, home, tool, c), 'deny', c);
  } finally { fs.unlinkSync(path.join(home, 'a b', 'reads')); fs.rmSync(root, { recursive: true, force: true }); }
});
