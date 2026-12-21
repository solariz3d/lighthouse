// L395 fixedstart (E): do D737's byte rates predict a measured change in a seat's start? Two starts from start.jsonl, by file prefix.
//   node backcheck.js <start.jsonl> <seat> <older file prefix> <newer file prefix>
const fs = require('fs');
const [f, seat, a, b] = process.argv.slice(2); if (!b) { console.error('usage: backcheck.js <start.jsonl> <seat> <older> <newer>'); process.exit(2); }
const rows = fs.readFileSync(f, 'utf8').trim().split('\n').map(JSON.parse).filter((o) => o.seat === seat);
const pick = (p) => { const o = rows.find((r) => r.file.includes(p)); if (!o) { console.error('no row for ' + p); process.exit(1); } return o; };
const R = { schema: 2.51, list: 2.95, prose: 4.23 }, LISTS = ['deferred_tools_delta', 'agent_listing_delta', 'mcp_instructions_delta', 'skill_listing'];
const parts = (o) => { const p = { system: o.system, tools: Object.values(o.tools).reduce((x, y) => x + y, 0), lists: 0, prose: o.user };
  for (const [k, v] of Object.entries(o.att)) LISTS.includes(k) ? (p.lists += v) : (p.prose += v); return p; };
const [x, y] = [pick(a), pick(b)], [px, py] = [parts(x), parts(y)];
const pred = (py.system - px.system) / R.prose + (py.tools - px.tools) / R.schema + (py.lists - px.lists) / R.list + (py.prose - px.prose) / R.prose;
console.log(JSON.stringify({ older: { file: x.file, t: x.t, total: x.total, bytes: px }, newer: { file: y.file, t: y.t, total: y.total, bytes: py },
  measured: y.total - x.total, predicted: Math.round(pred), miss: Math.round(pred - (y.total - x.total)) }, null, 1));
