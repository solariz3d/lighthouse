// run_tests.cjs (scratch): node --test on the files listed in run_tests.txt, in the cwd (the Q4 worktree), concurrency 4 as
// npm test; TAP to run_tests.tap beside this script.
'use strict';
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const list = fs.readFileSync(path.join(__dirname, 'run_tests.txt'), 'utf8').split('\n').filter(Boolean);
const r = spawnSync(process.execPath, ['--test', '--test-concurrency=4', '--test-reporter=tap', '--test-reporter-destination=' + path.join(__dirname, 'run_tests.tap'), ...list], { stdio: 'inherit' });
process.exit(r.status === null ? 1 : r.status);
