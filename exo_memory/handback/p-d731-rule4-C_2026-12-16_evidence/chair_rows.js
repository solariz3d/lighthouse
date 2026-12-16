// node chair_rows.js <board.jsonl> <sinceISO> <untilISO>
// A second count of the chair's turns, from the board rather than the usage ledger:
//  - inbound: rows the app wrote INTO MAIN's pane (pane id starts 0c0c0c0a and text starts <pasted_content)
//  - replies: MAIN's own posted rows (pane id starts 0c0c0c0a, not pasted)
//  - injects: 'chair injected' rows (the chair's packets out)
//  - graph:   graph-edge / root delivery rows (the app's packets out)
'use strict';
const fs = require('fs');
const readline = require('readline');
const [file, sinceArg, untilArg] = process.argv.slice(2);
const since = Date.parse(sinceArg), until = Date.parse(untilArg);
if (!file || !Number.isFinite(since) || !Number.isFinite(until)) { console.error('usage: chair_rows.js <board> <since> <until>'); process.exit(2); }
const c = { inbound: 0, replies: 0, injects: 0, graph: 0, compacted: 0, bad: 0 };
const rl = readline.createInterface({ input: fs.createReadStream(file, 'utf8') });
rl.on('line', (line) => {
  let r;
  try { r = JSON.parse(line); } catch (e) { c.bad++; return; }
  const ms = Number(r.ts);
  if (!Number.isFinite(ms) || ms < since || ms >= until) return;
  const pane = String(r.pane || ''), text = String(r.text || '');
  if (pane.startsWith('0c0c0c0a')) {
    if (text.includes('Compacted') || text.includes('continued from a previous conversation')) c.compacted++;
    else if (text.startsWith('<pasted_content')) c.inbound++;
    else c.replies++;
  }
  if (pane === 'chair' && text.startsWith('chair injected')) c.injects++;
  if (pane === 'chair' && (text.startsWith('graph-edge') || text.startsWith('root delivery'))) c.graph++;
});
rl.on('close', () => console.log(sinceArg, '->', untilArg, JSON.stringify(c)));
