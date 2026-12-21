// Pipe one PreToolUse Read payload, shaped as Claude Code sends it, through reread-guard.js. Usage: node pipe.js <hook> <file> [offset limit]
const { spawnSync } = require('child_process');
const [hook, file, offset, limit] = process.argv.slice(2);
const sid = process.env.CONSONANCE_PANE;
const input = { file_path: file.replace(/\//g, '\\') };
if (offset) { input.offset = Number(offset); input.limit = Number(limit); }
const payload = { session_id: sid, transcript_path: `C:\\Users\\zackn\\.claude\\projects\\C--Consonance-instances-sibling-3d57124e\\${sid}.jsonl`,
  cwd: process.cwd(), permission_mode: 'bypassPermissions', hook_event_name: 'PreToolUse', tool_name: 'Read', tool_input: input, tool_use_id: 'toolu_probe' };
const r = spawnSync(process.execPath, [hook], { input: JSON.stringify(payload), encoding: 'utf8', env: { ...process.env, CONSONANCE_DATA: process.env.PROBE_DATA } });
console.log('IN  ' + JSON.stringify(payload));
console.log(`OUT exit=${r.status} stdout=${r.stdout || '(empty: the read passes)'} stderr=${r.stderr || '(empty)'}`);
