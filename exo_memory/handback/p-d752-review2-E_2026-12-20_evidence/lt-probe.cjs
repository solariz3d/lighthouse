// E's log-trim probe, varied from A's: the installed layout (hooks/log-trim.js beside tools/scratch.js, as install.ps1 copies them),
// a long PASSING `node --test` TAP log (not cargo), and three values of CONSONANCE_DREAM: unset, empty string, '1' (dream_cycle.ps1's).
// usage: node lt-probe.cjs <tree> <label>
'use strict';
const fs = require('fs'), os = require('os'), path = require('path'), { spawnSync } = require('child_process');
const [tree, label] = process.argv.slice(2);
const PANE = '99999999-8888-7777-6666-555555555555';
function tap(n) { const o = ['TAP version 13']; for (let i = 1; i <= n; i++) o.push(`ok ${i} - row ${i} keeps its shape`, '  ---', `  duration_ms: ${i % 7}.5`, '  ...'); o.push(`1..${n}`, `# tests ${n}`, `# suites 0`, `# pass ${n}`, '# fail 0', '# cancelled 0', '# skipped 0', '# todo 0', '# duration_ms 812'); return o.join('\n'); }
const stdin = JSON.stringify({ session_id: PANE, hook_event_name: 'PostToolUse', tool_name: 'PowerShell', tool_use_id: 'toolu_e752', tool_input: { command: 'node --test --test-reporter=tap consonance/hooks/x.test.js' }, tool_response: { stdout: tap(600), stderr: '', interrupted: false, isImage: false } });
for (const [name, val] of [['unset', undefined], ['empty', ''], ['dream=1', '1']]) {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'e752lt-')), scr = path.join(base, 'scratch'), data = path.join(base, 'data');
  fs.mkdirSync(scr); fs.mkdirSync(data); fs.writeFileSync(path.join(data, 'letters.json'), JSON.stringify({ [PANE]: 'E' }));
  const env = { ...process.env, CONSONANCE_SCRATCH: scr, CONSONANCE_DATA: data, CONSONANCE_PANE: PANE }; delete env.CONSONANCE_DREAM; if (val !== undefined) env.CONSONANCE_DREAM = val;
  const r = spawnSync(process.execPath, [path.join(tree, 'hooks', 'log-trim.js')], { input: stdin, env, encoding: 'utf8', timeout: 20000 });
  const logs = fs.existsSync(path.join(scr, 'trimlog')) ? fs.readdirSync(path.join(scr, 'trimlog')).length : 0;
  let trimmed = false; try { trimmed = /^\[log-trim\]/.test(JSON.parse(r.stdout).hookSpecificOutput.updatedToolOutput.stdout); } catch (_) {}
  console.log(`${label.padEnd(5)} ${name.padEnd(8)} exit=${r.status} stdoutBytes=${(r.stdout || '').length} trimmed=${trimmed} trimlogs=${logs}${r.stderr ? ' stderr=' + JSON.stringify(r.stderr.slice(0, 120)) : ''}`);
  fs.rmSync(base, { recursive: true, force: true });
}
