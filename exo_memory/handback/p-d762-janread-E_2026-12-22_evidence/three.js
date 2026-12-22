'use strict';
// The live plan, the plan with use as of 21:13Z (A's helper) and the audit, side by side. Reads only; writes to the folder named.
const fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const out = process.argv[2], root = path.resolve(__dirname, '../../..');
const env = { ...process.env, };   // set CONSONANCE_WORKTREES_DIRS to the four owned folders first
const jobs = { live: [path.join(root, 'consonance/tools/janitor.js'), '--json'], asof: [path.join(__dirname, '../p-d762-janitor-A_2026-12-22_evidence/plan-asof.js')], audit: [path.join(__dirname, 'audit.js')] };
for (const [k, a] of Object.entries(jobs)) { const t = Date.now(); spawn(process.execPath, a, { env, cwd: root, stdio: ['ignore', fs.openSync(path.join(out, k + '.json'), 'w'), fs.openSync(path.join(out, k + '.err'), 'w')] }).on('exit', (c) => console.log(k, 'exit', c, Math.round((Date.now() - t) / 1000) + ' s')); }
