// D737 E: per seat, how often each tool a cut would remove was ever called (tool_use blocks by name), across every transcript,
// subagent, .record and .orphaned file under ~/.claude/projects. Prints instance, tool, calls, last date. Numbers only.
//   node count_cut_tools.js <projects dir> <out.tsv>
const fs = require('fs'), path = require('path');
const [DIR, OUT] = process.argv.slice(2);
if (!DIR || !OUT) { console.error('usage: count_cut_tools.js <projects dir> <out.tsv>'); process.exit(2); }
const WATCH = /^(Workflow|Skill|ScheduleWakeup|ReportFindings|ListAgents|SendMessage|Cron\w+|NotebookEdit|WebSearch|WebFetch|PushNotification|RemoteTrigger|SavePlugin|EnterWorktree|ExitWorktree|Monitor|TaskStop|McpTaskCheck|ToolSearch|Agent|Task|Artifact\w*)$/;
const rows = {};
const walk = (d, out) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p, out); else if (/\.(jsonl|record|orphaned)$|\.jsonl\./.test(e.name)) out.push(p); } return out; };
for (const inst of fs.readdirSync(DIR)) {
  const m = inst.match(/^C--Consonance-instances-(.+)$/); if (!m) continue;
  for (const f of walk(path.join(DIR, inst), [])) {
    let text; try { text = fs.readFileSync(f, 'utf8'); } catch (e) { console.error('unreadable ' + f + ': ' + e.code); continue; }
    for (const l of text.split('\n')) {
      if (!l.includes('"tool_use"')) continue;
      let v; try { v = JSON.parse(l); } catch { continue; }
      const c = v.message && Array.isArray(v.message.content) ? v.message.content : [];
      for (const b of c) if (b && b.type === 'tool_use' && WATCH.test(b.name)) {
        const k = m[1] + '\t' + b.name; const day = String(v.timestamp || '').slice(0, 10);
        rows[k] = rows[k] || { n: 0, last: '' }; rows[k].n++; if (day > rows[k].last) rows[k].last = day;
      }
    }
  }
}
const lines = Object.entries(rows).sort().map(([k, r]) => `${k}\t${r.n}\t${r.last}`);
fs.writeFileSync(OUT, 'instance\ttool\tcalls\tlast\n' + lines.join('\n') + '\n');
console.log(lines.join('\n'));
