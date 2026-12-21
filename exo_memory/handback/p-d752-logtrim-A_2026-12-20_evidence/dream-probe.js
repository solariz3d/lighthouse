'use strict';
// Behavioural probe: does a given copy of log-trim.js trim a long cargo log without
// CONSONANCE_DREAM, and stay silent (no stdout, no trimlog written) with it?
// Usage: node dream-probe.js <path-to-log-trim.js> <label>
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const HOOK = path.resolve(process.argv[2]);
const LABEL = process.argv[3] || HOOK;
const PANE_ID = '11111111-2222-3333-4444-555555555555';

function world() {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'log-trim-probe-'));
  const root = path.join(base, 'scratch'), data = path.join(base, 'data');
  fs.mkdirSync(root); fs.mkdirSync(data);
  fs.writeFileSync(path.join(data, 'letters.json'), JSON.stringify({ [PANE_ID]: 'A' }));
  return { base, root, data };
}
function cargoLog(n) {
  const out = ['   Compiling consonance v0.1.0', '    Finished `test` profile target(s) in 41.20s', `running ${n} tests`];
  for (let i = 0; i < n; i++) out.push(`test graph::tests::row_${i} ... ok`);
  out.push('', `test result: ok. ${n} passed; 0 failed; 0 ignored; 0 measured; 0 filtered out; finished in 3.21s`, '');
  return out.join('\n');
}
const stdin = JSON.stringify({
  session_id: PANE_ID, hook_event_name: 'PostToolUse', tool_name: 'Bash', tool_use_id: 'toolu_probe',
  tool_input: { command: 'cargo test --lib graph', description: 'x' },
  tool_response: { stdout: cargoLog(2000), stderr: '', interrupted: false, isImage: false, noOutputExpected: false },
});

function run(dream) {
  const w = world();
  try {
    const env = { ...process.env, CONSONANCE_SCRATCH: w.root, CONSONANCE_DATA: w.data, CONSONANCE_PANE: PANE_ID };
    delete env.CONSONANCE_DREAM;
    if (dream) env.CONSONANCE_DREAM = '1';
    const r = spawnSync(process.execPath, [HOOK], { input: stdin, env, encoding: 'utf8', timeout: 20000 });
    const trimlog = path.join(w.root, 'trimlog');
    const logs = fs.existsSync(trimlog) ? fs.readdirSync(trimlog).length : 0;
    return { status: r.status, stdoutBytes: (r.stdout || '').length, trimlogFiles: logs };
  } finally { fs.rmSync(w.base, { recursive: true, force: true }); }
}

const ungated = run(false), gated = run(true);
const speaks = ungated.stdoutBytes > 0;
const silent = gated.stdoutBytes === 0 && gated.trimlogFiles === 0;
console.log(`${LABEL}: ungated ${JSON.stringify(ungated)} | dream ${JSON.stringify(gated)}`);
console.log(`${LABEL}: speaks ungated=${speaks}, silent in a dream=${silent} -> ${speaks && silent ? 'PASS' : 'FAIL'}`);
process.exit(speaks && silent ? 0 : 1);
