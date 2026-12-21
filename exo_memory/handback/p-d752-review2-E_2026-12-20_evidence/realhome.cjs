// One harmless command through base and head with the REAL profile as home (decision only; CONSONANCE_DATA is a temp dir).
'use strict';
const fs = require('fs'), os = require('os'), path = require('path'), { spawnSync } = require('child_process');
const [baseTree, headTree, clean] = process.argv.slice(2);
const data = fs.mkdtempSync(path.join(os.tmpdir(), 'e752rh-'));
const command = process.argv[6] ? `Set-Location "${clean}"; Remove-Item -Recurse -Force ${process.argv[5]}` : `cd "${clean}" && rm -rf ${process.argv[5]}`;
for (const [n, t] of [['base', baseTree], ['head', headTree]]) {
  const env = { ...process.env, CONSONANCE_DATA: data }; delete env.CONSONANCE_DREAM;
  const t0 = Date.now();
  const r = spawnSync(process.execPath, [path.join(t, 'hooks', 'delete-gate.js')], { input: JSON.stringify({ tool_name: 'Bash', tool_input: { command }, cwd: path.dirname(clean), session_id: 'e752rh' }), encoding: 'utf8', env, timeout: 20000 });
  let reason = ''; try { reason = JSON.parse(r.stdout).hookSpecificOutput.permissionDecisionReason; } catch (_) {}
  console.log(`${n}: ${reason ? 'DENY' : 'allow'} in ${Date.now() - t0} ms | home=${os.homedir()} | ${JSON.stringify(command)}`);
  if (reason) console.log(reason.split('\n').slice(0, 8).map((l) => '    ' + l.slice(0, 160)).join('\n'));
}
console.log('clean/build intact:', fs.existsSync(path.join(clean, 'build', 'a.o')));
fs.rmSync(data, { recursive: true });
