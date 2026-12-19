// D737 E: count Skill / Agent subagent_type / Artifact / plugin-tool / slash-command uses per instance, all transcripts kept.
// Usage: node count_tools.js <projectsDir> <outJson>
const fs = require('fs'), path = require('path'), readline = require('readline');
const [root, out] = process.argv.slice(2);
if (!root || !out) { console.error('usage: count_tools.js <projectsDir> <outJson>'); process.exit(2); }
function walk(d, acc = []) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p, acc); else if (e.name.endsWith('.jsonl')) acc.push(p);
  }
  return acc;
}
function bump(m, k, ts) { const r = m[k] || (m[k] = { calls: 0, last: '' }); r.calls++; if (ts && ts > r.last) r.last = ts; }
(async () => {
  const result = {};
  for (const inst of fs.readdirSync(root).filter(n => n.startsWith('C--Consonance-instances-')).sort()) {
    const files = walk(path.join(root, inst));
    const R = result[inst] = { files: files.length, sessions: {}, first: '', last: '', tools: {}, named: {}, badLines: 0 };
    for (const f of files) {
      const sid = path.basename(f, '.jsonl');
      const sub = f.includes(path.sep + 'subagents' + path.sep);
      const rl = readline.createInterface({ input: fs.createReadStream(f), crlfDelay: Infinity });
      for await (const line of rl) {
        const hasTool = line.includes('"tool_use"'), hasCmd = line.includes('<command-name>');
        const tsm = line.match(/"timestamp":"([^"]+)"/); const ts = tsm ? tsm[1] : '';
        if (ts) { if (!R.first || ts < R.first) R.first = ts; if (ts > R.last) R.last = ts; }
        if (!hasTool && !hasCmd) continue;
        let o; try { o = JSON.parse(line); } catch { R.badLines++; continue; }
        if (o.sessionId && !sub) R.sessions[o.sessionId] = 1;
        const c = o.message && o.message.content;
        if (o.type === 'assistant' && Array.isArray(c)) {
          for (const b of c) {
            if (b.type !== 'tool_use') continue;
            bump(R.tools, b.name + (sub ? ' (in subagent)' : ''), ts);
            const i = b.input || {};
            if (b.name === 'Skill') bump(R.named, 'Skill:' + i.skill, ts);
            if (b.name === 'Agent' || b.name === 'Task') bump(R.named, 'Agent:' + (i.subagent_type || '(none: general-purpose)'), ts);
            if (/^Artifact/.test(b.name)) bump(R.named, 'Artifact-tool:' + b.name, ts);
            if (/^mcp__plugin_|^mcp__claude_ai_/.test(b.name)) bump(R.named, 'plugin-tool:' + b.name, ts);
          }
        }
        if (o.type === 'user' && hasCmd) {
          // typed by a person only: a string body or text blocks, never a tool_result that echoes the tag
          const s = typeof c === 'string' ? c : Array.isArray(c) ? c.filter(b => b.type === 'text').map(b => b.text).join('\n') : '';
          for (const m of s.matchAll(/<command-name>\/?([^<]+)<\/command-name>/g)) bump(R.named, 'slash:' + m[1], ts);
        }
      }
    }
    R.sessions = Object.keys(R.sessions);
    process.stderr.write(`${inst}: ${files.length} files\n`);
  }
  fs.writeFileSync(out, JSON.stringify(result, null, 1));
  console.log('wrote ' + out);
})().catch(e => { console.error(e); process.exit(1); });
