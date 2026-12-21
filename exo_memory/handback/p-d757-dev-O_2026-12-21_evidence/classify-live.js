// read-only: classify the live data dir against the manifest at <worktree>, print the stick/app-started verdicts and the unplaced count
const path = require('path'); const fs = require('fs');
const S = require(path.join(process.argv[2], 'consonance/tools/state-sync.js'));
const m = S.loadManifest(); if (m.errors.length) { console.log('manifest errors', m.errors); process.exit(1); }
const c = S.classify(process.argv[3], m);
const names = ['stick-waiter.lock', 'stick-waiter.status.log', 'app-started.json'];
console.log('walked', c.walked, 'unplaced', c.unplaced.length, 'violations', c.violations.length);
console.log('unplaced stick/app:', c.unplaced.filter((p) => /stick|app-started/.test(p)));
