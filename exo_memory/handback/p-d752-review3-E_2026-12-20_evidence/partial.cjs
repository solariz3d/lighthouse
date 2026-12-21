// E review3: a target quoted only in its LAST part. The second reading breaks at the quote and keeps the unquoted prefix as a target of its own.
// Real profile and real scratch root, decision only (temp CONSONANCE_DATA); every named target is a folder that does not exist.
'use strict';
const fs = require('fs'), os = require('os'), path = require('path'), { spawnSync } = require('child_process');
const [baseTree, fixTree] = process.argv.slice(2);
const data = fs.mkdtempSync(path.join(os.tmpdir(), 'e752pq-'));
const cmds = [['Bash', 'rm -rf C:/consonance-scratch/"zz e752 nothing here"'], ['Bash', "rm -rf C:/consonance-scratch/'zz e752 nothing'"], ['PowerShell', 'Remove-Item -Recurse -Force C:/consonance-scratch/"zz e752 nothing"'], ['Bash', 'rm -rf C:/consonance-scratch/zz-e752"nothing"']];
for (const [tool, command] of cmds) for (const [n, t] of [['base', baseTree], ['fix ', fixTree]]) {
  const env = { ...process.env, CONSONANCE_DATA: data }; delete env.CONSONANCE_DREAM;
  const t0 = Date.now();
  const r = spawnSync(process.execPath, [path.join(t, 'hooks', 'delete-gate.js')], { input: JSON.stringify({ tool_name: tool, tool_input: { command }, cwd: 'C:/consonance-scratch', session_id: 'e752pq' }), encoding: 'utf8', env, timeout: 20000 });
  let reason = ''; try { reason = JSON.parse(r.stdout).hookSpecificOutput.permissionDecisionReason; } catch (_) {}
  const rows = fs.existsSync(path.join(data, 'delete-gate.jsonl')) ? fs.readFileSync(path.join(data, 'delete-gate.jsonl'), 'utf8').trim().split('\n') : [];
  const last = rows.length ? JSON.parse(rows[rows.length - 1]) : {};
  console.log(`${n}: ${reason ? 'DENY' : 'allow'} in ${Date.now() - t0} ms · last ledger decision ${last.decision} · checked ${JSON.stringify((last.checked || []).map((c) => c.target + (c.unfinished ? ' (unfinished)' : '')))} | ${JSON.stringify(command)} [${tool}]`);
  if (reason) console.log(reason.split('\n').slice(0, 4).map((l) => '    ' + l.slice(0, 170)).join('\n'));
  fs.rmSync(path.join(data, 'delete-gate.jsonl'), { force: true });
}
fs.rmSync(data, { recursive: true });
