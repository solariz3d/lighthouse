// node main_buckets.js <usage-ledger.jsonl> <sinceISO> <untilISO> <bucketMin>
// MAIN's requests (seat 0c0c0c0a, kind turn) in the window, in buckets of <bucketMin> minutes.
'use strict';
const fs = require('fs');
const readline = require('readline');
const [file, sinceArg, untilArg, bArg] = process.argv.slice(2);
const since = Date.parse(sinceArg), until = Date.parse(untilArg), b = Number(bArg) * 60000;
if (!file || !Number.isFinite(since) || !Number.isFinite(until) || !Number.isFinite(b) || b <= 0) {
  console.error('usage: main_buckets.js <ledger> <since> <until> <bucketMin>'); process.exit(2);
}
const buckets = {}; let n = 0, bad = 0;
const rl = readline.createInterface({ input: fs.createReadStream(file, 'utf8') });
rl.on('line', (line) => {
  let r;
  try { r = JSON.parse(line); } catch (e) { bad++; return; }
  if (r.kind !== 'turn' || String(r.seat) !== '0c0c0c0a') return;
  const t = Date.parse(r.t || r.ts || '');
  if (!Number.isFinite(t) || t < since || t >= until) return;
  const k = new Date(since + Math.floor((t - since) / b) * b).toISOString().slice(11, 16);
  buckets[k] = (buckets[k] || 0) + 1; n++;
});
rl.on('close', () => console.log('MAIN', n, 'bad', bad, JSON.stringify(buckets)));
