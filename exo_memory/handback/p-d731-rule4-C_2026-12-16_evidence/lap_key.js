// node lap_key.js <board.jsonl> <tag> [regex]
// The lap's key rows: first and last mention, then rows mentioning <tag> whose text matches [regex]
// (default: injects, landing, all-clear, hand-backs). Time printed as ISO (ts is epoch ms).
'use strict';
const fs = require('fs');
const readline = require('readline');
const [file, tag, reArg] = process.argv.slice(2);
if (!file || !tag) { console.error('usage: lap_key.js <board.jsonl> <tag> [regex]'); process.exit(2); }
const re = new RegExp(reArg || 'chair injected|call_librarian|landed|LANDED|ALL-CLEAR|all-clear|hand-?back|FILED|filed|retired|packet', 'i');
const iso = (ms) => (Number.isFinite(ms) ? new Date(ms).toISOString() : '?');
const rl = readline.createInterface({ input: fs.createReadStream(file, 'utf8') });
let n = 0, bad = 0, first = null, last = null;
const byDay = {};
rl.on('line', (line) => {
  if (!line.includes(tag)) return;
  let r;
  try { r = JSON.parse(line); } catch (e) { bad++; return; }
  n++;
  const ms = Number(r.ts);
  if (!Number.isFinite(ms)) { bad++; return; }
  if (first === null || ms < first) first = ms;
  if (last === null || ms > last) last = ms;
  const d = iso(ms).slice(0, 10); byDay[d] = (byDay[d] || 0) + 1;
  const text = String(r.text || '').replace(/\s+/g, ' ');
  if (re.test(text)) console.log(iso(ms), '|', String(r.pane).slice(0, 8), '|', text.slice(0, 150));
});
rl.on('close', () => {
  console.log('ROWS', n, 'BAD', bad, 'FIRST', iso(first), 'LAST', iso(last));
  console.log('BYDAY', JSON.stringify(byDay));
});
