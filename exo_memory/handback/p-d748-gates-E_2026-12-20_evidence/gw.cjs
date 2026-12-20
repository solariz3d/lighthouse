const fs = require('fs');
const dir = 'C:/Consonance/data/';
const G = 'graph' + '_D';
const all = fs.readFileSync(dir + 'graph-write' + '-gate.jsonl', 'utf8').split('\n');
const tools = {}; const whys = {}; let w = 0, n = 0; const rows = [];
all.forEach((l, i) => {
  if (!l) return; const o = JSON.parse(l); if (o.decision !== 'deny') return; n++;
  tools[o.tool] = (tools[o.tool] || 0) + 1; whys[o.why] = (whys[o.why] || 0) + 1;
  const c = String(o.target);
  const re = new RegExp('writeFileSync|sed -i|>\\s*\\S*' + G + '|\\bmv\\b|\\bcp\\b[^|]*' + G + '|\\brm\\b[^|]*' + G + '|tee [^|]*' + G);
  const wr = re.test(c);
  if (wr) w++;
  rows.push({ line: i + 1, t: o.t, seat: o.seat.slice(0, 8), lap: o.lap, wr, len: c.length, head: c.slice(0, 160).replace(/\n/g, ' ') });
});
console.log('denials', n, 'tools', JSON.stringify(tools), 'whys', JSON.stringify(whys), 'write-looking', w);
if (process.argv[2] === 'rows') for (const r of rows) console.log(r.line, r.t.slice(5, 16), r.seat, r.lap, r.wr ? 'W' : 'r', r.len, '|', r.head);
// recovery: next allow row by same seat after a deny
let gaps = [];
const parsed = all.filter(Boolean).map(JSON.parse);
parsed.forEach((o, i) => { if (o.decision !== 'deny') return; for (let j = i + 1; j < parsed.length; j++) { if (parsed[j].seat === o.seat) { gaps.push(parsed[j].decision); break; } } });
const gc = {}; gaps.forEach(g => gc[g] = (gc[g] || 0) + 1); console.log('same seat next gate row after a deny:', JSON.stringify(gc));
