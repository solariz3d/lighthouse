// D737 E, second method: every file under each instance's project folder (.jsonl, .jsonl.orphaned, compaction .record), raw regex
// over tool_use blocks, deduplicated by tool_use id, so a call seen in a transcript and again in a compaction record counts once.
// Usage: node count_raw.js <projectsDir> <outTsv>
const fs = require('fs'), path = require('path'), readline = require('readline');
const [root, out] = process.argv.slice(2);
if (!root || !out) { console.error('usage: count_raw.js <projectsDir> <outTsv>'); process.exit(2); }
const RE = /"type":"tool_use","id":"(toolu_[A-Za-z0-9_]+)","name":"([^"]+)","input":\{(.{0,400})/g;
function walk(d, acc = []) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p, acc); else if (/\.jsonl(\.orphaned|\.record)?$/.test(e.name)) acc.push(p);
  }
  return acc;
}
(async () => {
  const rows = {}, seen = new Set(), kinds = {};
  for (const inst of fs.readdirSync(root).filter(n => n.startsWith('C--Consonance-instances-')).sort()) {
    const name = inst.replace('C--Consonance-instances-', '');
    for (const f of walk(path.join(root, inst))) {
      const kind = f.endsWith('.orphaned') ? 'orphaned' : f.endsWith('.record') ? 'record' : 'jsonl';
      kinds[name + ' ' + kind] = (kinds[name + ' ' + kind] || 0) + 1;
      const mdate = fs.statSync(f).mtime.toISOString().slice(0, 10);
      const rl = readline.createInterface({ input: fs.createReadStream(f), crlfDelay: Infinity });
      for await (const line of rl) {
        if (!line.includes('"tool_use"')) continue;
        const tsm = line.match(/"timestamp":"(\d{4}-\d\d-\d\d)/); const d = tsm ? tsm[1] : mdate;
        for (const m of line.matchAll(RE)) {
          const [, id, tool, inp] = m;
          if (seen.has(name + id)) continue; seen.add(name + id);
          let key = null;
          if (tool === 'Skill') key = 'Skill:' + ((inp.match(/"skill":"([^"]+)"/) || [])[1] || '?');
          else if (tool === 'Agent' || tool === 'Task') key = 'Agent:' + ((inp.match(/"subagent_type":"([^"]+)"/) || [])[1] || '(none: general-purpose)');
          else if (/^Artifact|^Workflow$|^mcp__plugin_|^mcp__claude_ai/.test(tool)) key = 'tool:' + tool;
          const keys = ['any-tool'].concat(key ? [key] : []);
          for (const k of keys) { const r = rows[name + '\t' + k] || (rows[name + '\t' + k] = { n: 0, last: '' }); r.n++; if (d > r.last) r.last = d; }
        }
      }
    }
  }
  const lines = Object.entries(rows).sort().map(([k, v]) => `${k}\t${v.n}\t${v.last}`);
  fs.writeFileSync(out, 'instance\tname\tcalls\tlast\n' + lines.join('\n') + '\n\n# files read\n' + Object.entries(kinds).map(([k, v]) => k + '\t' + v).join('\n') + '\n');
  console.log(lines.join('\n'));
})().catch(e => { console.error(e); process.exit(1); });
