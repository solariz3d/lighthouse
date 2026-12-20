// usage: node recover.cjs <ledger.jsonl> <projects dir> <out.json>
// For each deny row of the graph-write ledger, find the full command in its session's transcript (the Bash/PowerShell tool_use
// whose command starts with the row's 160-char target). Writes [{t, session, tool, full|null}] to <out.json>.
'use strict';
const fs = require('fs');
const path = require('path');
const [ledger, projects, out] = process.argv.slice(2);
const rows = fs.readFileSync(ledger, 'utf8').split(/\r?\n/).filter(Boolean).map((l) => JSON.parse(l)).filter((r) => r.decision === 'deny');
const dirs = fs.readdirSync(projects).map((d) => path.join(projects, d));
const cache = new Map();
function commandsOf(session) {
  if (cache.has(session)) return cache.get(session);
  const cmds = [];
  for (const d of dirs) {
    const f = path.join(d, session + '.jsonl');
    if (!fs.existsSync(f)) continue;
    for (const line of fs.readFileSync(f, 'utf8').split(/\r?\n/)) {
      if (!line.includes('tool_use')) continue;
      let j; try { j = JSON.parse(line); } catch (_) { continue; }
      const content = j && j.message && Array.isArray(j.message.content) ? j.message.content : [];
      for (const c of content) if (c && c.type === 'tool_use' && c.input && typeof c.input.command === 'string') cmds.push({ tool: c.name, cmd: c.input.command });
    }
  }
  cache.set(session, cmds);
  return cmds;
}
const res = rows.map((r) => {
  const hit = r.target ? commandsOf(r.session || '').find((c) => c.tool === r.tool && c.cmd.startsWith(r.target)) : null;
  return { t: r.t, session: r.session, tool: r.tool, why: r.why, full: hit ? hit.cmd : null };
});
fs.writeFileSync(out, JSON.stringify(res, null, 1));
console.log(`deny rows ${rows.length}, recovered ${res.filter((x) => x.full).length}, not found ${res.filter((x) => !x.full).length}`);
