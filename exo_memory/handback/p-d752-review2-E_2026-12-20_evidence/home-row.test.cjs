// E's red row for D752 gates2 (review2): a harmless delete after a QUOTED cd is not refused for links in the home folder.
// The second reading turns `cd "<dir>"` into a bare cd (home), so `*` / `.` resolve under home; every Windows profile holds junctions.
// usage: DG_TREE=<tree with hooks/delete-gate.js and tools/scratch.js> node --test home-row.test.cjs
'use strict';
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), os = require('os'), path = require('path'), { spawnSync } = require('child_process');
const TREE = path.resolve(process.env.DG_TREE || '.');
function world() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'e752hr-')), home = path.join(root, 'home'), keep = path.join(root, 'keep'), clean = path.join(root, 'clean');
  for (const d of [home, keep, path.join(clean, 'build')]) fs.mkdirSync(d, { recursive: true });
  fs.symlinkSync(keep, path.join(home, 'Application Data'), 'junction');
  return { root, home, clean: clean.replace(/\\/g, '/') };
}
function decide(w, tool, command) {
  const env = { ...process.env, CONSONANCE_DATA: path.join(w.root, 'data'), USERPROFILE: w.home, HOME: w.home }; delete env.CONSONANCE_DREAM;
  const r = spawnSync(process.execPath, [path.join(TREE, 'hooks', 'delete-gate.js')], { input: JSON.stringify({ tool_name: tool, tool_input: { command }, cwd: w.root }), encoding: 'utf8', env, timeout: 20000 });
  return /"permissionDecision"\s*:\s*"deny"/.test(r.stdout) ? 'deny' : 'allow';
}
test('a delete inside a clean folder reached by a quoted cd is not refused for the home folder\'s junctions', () => {
  const w = world();
  try {
    for (const [tool, c] of [['Bash', `cd "${w.clean}" && rm -rf *`], ['Bash', `cd "${w.clean}" && rm -rf .`], ['Bash', `cd '${w.clean}' && rm -rf ./*`], ['PowerShell', `Set-Location "${w.clean}"; Remove-Item -Recurse -Force *`]]) {
      assert.strictEqual(decide(w, tool, c), 'allow', c);
    }
  } finally { fs.unlinkSync(path.join(w.home, 'Application Data')); fs.rmSync(w.root, { recursive: true, force: true }); }
});
