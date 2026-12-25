'use strict';
// node watch.js <from ms> <minutes>: ends on the first board row that starts with one of tonight's marks, or a graph red, or at the time's end. It reads the board file only.
const fs = require('fs');
const F = 'C:/Consonance/data/board.jsonl', from = Number(process.argv[2]), end = Date.now() + Number(process.argv[3]) * 60000;
const MARK = /^\s*(TRACE L406|LIMITS L406|STARTS L406|NETWORK L406|LINE L406)\b|hand_on [A-Z]: [^\n]{0,80}(steady|limits|trace|flat|west|east|north|down|first|second|whole|bake|drive)[^\n]{0,60}green|^hand_on [^\n]{0,160}\bRED\b|^chain [^\n]{0,200}\bRED\b/;
let at = Math.max(0, fs.statSync(F).size - 200000), rest = '';
const seen = [];
function look() {
  const size = fs.statSync(F).size;
  if (size > at) { const b = Buffer.alloc(size - at), fd = fs.openSync(F, 'r'); fs.readSync(fd, b, 0, b.length, at); fs.closeSync(fd); at = size; rest += b.toString('utf8'); }
  const lines = rest.split('\n'); rest = lines.pop();
  for (const l of lines) { let r; try { r = JSON.parse(l); } catch { continue; } if (!(r.ts > from) || /^0c0c0c0/.test(String(r.pane)) || /^The summarized conversation|^<artifact/.test(String(r.text))) continue; if (MARK.test(String(r.text || ''))) seen.push(`${new Date(r.ts - 21600000).toISOString().slice(11, 19)} ${String(r.pane).slice(0, 8)} ${String(r.text).slice(0, 700)}`); }
  if (seen.length) { console.log(seen.join('\n---\n')); process.exit(0); }
  if (Date.now() > end) { console.log('nothing marked by the end of the time'); process.exit(0); }
}
look(); setInterval(look, 5000);
