// proxy757.js <chain-status.js> <data dir> — B's D757 read, read only. How many QUEUED rings chain-status would report as
// waiting if its launch proxy (<data>/stick-waiter.lock `at`) froze at an earlier launch, against the live proxy.
// The earlier launches are the "SYNC AT LAUNCH" rows of persist.log (one per launch while the mode was on). Prints counts only.
'use strict';
const fs = require('fs');
const path = require('path');
const [csPath, data] = process.argv.slice(2);
const cs = require(path.resolve(csPath));
const board = path.join(data, 'board.jsonl');
const t = cs.tail(board, cs.BOARD_TAIL_BYTES);
const rows = [];
for (const raw of t.lines) { const p = cs.parseBoardLine(raw); if (p) for (const e of p.rows) rows.push(e); }
const lock = JSON.parse(fs.readFileSync(path.join(data, 'stick-waiter.lock'), 'utf8'));
const live = Date.parse(lock.at);
const launches = fs.readFileSync(path.join(data, 'persist.log'), 'latin1').split('\n')
  .filter((l) => / SYNC AT LAUNCH (RESUME|STANDALONE|ADOPT|MIGRATE|READ)/.test(l)).map((l) => +l.split(' ')[0] * 1000);
const now = Date.now();
const firstTs = rows.reduce((m, e) => (e.ts && e.ts < m ? e.ts : m), Infinity);
const n = (at) => cs.queuedWaiting(rows, now, { launchedAt: at }).reduce((s, x) => s + x.waiting, 0);
process.stdout.write(`board tail rows ${rows.length}, from ${new Date(firstTs).toISOString()}\n`);
process.stdout.write(`live proxy ${lock.at}: ${n(live)} queued ring(s) reported as waiting\n`);
for (const at of launches.slice(-6, -1)) process.stdout.write(`proxy frozen at the launch of ${new Date(at).toISOString()}: ${n(at)} reported\n`);
process.stdout.write(`no proxy (lock absent): ${n(0)} reported\n`);
