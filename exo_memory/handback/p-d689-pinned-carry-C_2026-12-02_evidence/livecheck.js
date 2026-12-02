// D689 live check: run the INSTALLED hook (~/.claude/shell/sessionstart-pinned.js) with the real ~/.consonance.json and the room checkout, the way
// Claude Code does (a SessionStart payload on stdin), with its ledger sent to a scratch folder so the real one gets no test rows.
// Run: node C:/consonance-scratch/c-d689/livecheck.js <scratch ledger folder>
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const data = process.argv[2];
if (!data) { console.error('give the scratch ledger folder'); process.exit(2); }
fs.mkdirSync(data, { recursive: true });
const hook = path.join(process.env.USERPROFILE, '.claude', 'shell', 'sessionstart-pinned.js');
const cfg = JSON.parse(fs.readFileSync(path.join(process.env.USERPROFILE, '.consonance.json'), 'utf8').replace(/^\uFEFF/, ''));
const inst = cfg.instances_dir;
const room = path.resolve(cfg.room_path, '..', '..');
const file = fs.readFileSync(path.join(room, 'exo_memory', 'pinned', 'librarian.md'));
console.log(`hook ${hook}\nroom ${room}\nexo_memory/pinned/librarian.md ${file.length} bytes`);

const cases = [['librarian', 'compact'], ['librarian', 'resume'], ['librarian', 'startup'], ['sibling-0845a868', 'compact']];
for (const [seat, source] of cases) {
  const payload = { hook_event_name: 'SessionStart', source, cwd: path.join(inst, seat), session_id: 'd689-live-check' };
  const t0 = Date.now();
  const r = spawnSync(process.execPath, [hook], { input: JSON.stringify(payload), encoding: 'utf8', windowsHide: true, timeout: 15000,
    env: { ...process.env, CONSONANCE_DATA: data } });
  const ms = Date.now() - t0;
  let line = `${seat.padEnd(18)} ${source.padEnd(8)} exit ${r.status} ${String(ms).padStart(4)} ms  stdout ${r.stdout.length} chars`;
  if (r.stdout) {
    const ctx = JSON.parse(r.stdout).hookSpecificOutput.additionalContext;
    line += `  | the file byte for byte in the context: ${Buffer.from(ctx, 'utf8').includes(file)} | first line: ${ctx.split('\n')[0]}`;
  }
  console.log(line);
}
console.log('ledger:\n' + fs.readFileSync(path.join(data, 'sessionstart-pinned.jsonl'), 'utf8').trim());
