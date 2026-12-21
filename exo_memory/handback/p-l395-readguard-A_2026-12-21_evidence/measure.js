// What log-trim would cut on one real builder transcript: every successful Bash/PowerShell result, under each cap.
// Usage: node measure.js <log-trim.js> <transcript.jsonl> <evidence dir>
const fs = require('fs'), path = require('path');
const [hookPath, transcript, ev] = process.argv.slice(2);
process.env.CONSONANCE_SCRATCH = path.join(ev, 'scratch'); process.env.CONSONANCE_DATA = path.join(ev, 'data');
const lt = require(path.resolve(hookPath));
const env = { CONSONANCE_PANE: process.env.CONSONANCE_PANE };
const uses = new Map(); const results = [];
for (const line of fs.readFileSync(transcript, 'utf8').split('\n')) {
  if (!line) continue; let e; try { e = JSON.parse(line); } catch (_) { continue; }
  const c = e.message && Array.isArray(e.message.content) ? e.message.content : [];
  for (const b of c) {
    if (b.type === 'tool_use' && (b.name === 'Bash' || b.name === 'PowerShell')) uses.set(b.id, b);
    if (b.type === 'tool_result' && uses.has(b.tool_use_id) && !b.is_error && e.toolUseResult && typeof e.toolUseResult.stdout === 'string') {
      const u = uses.get(b.tool_use_id); uses.delete(b.tool_use_id);
      results.push({ id: b.tool_use_id, tool: u.name, command: u.input.command, tr: e.toolUseResult });
    }
  }
}
const size = (tr) => tr.stdout.length + (typeof tr.stderr === 'string' ? tr.stderr.length : 0);
const caps = { 'lines 150 (default)': { lines: 150 }, 'tokens 2000 (proposed)': { tokens: 2000 } };
const total = results.reduce((s, r) => s + size(r.tr), 0);
console.log(`transcript: ${transcript}`);
console.log(`successful shell results: ${results.length}, ${total} chars (~${Math.round(total / lt.CHARS_PER_TOKEN)} est. tokens)`);
for (const [name, cap] of Object.entries(caps)) {
  let n = 0, before = 0, after = 0; const top = [];
  for (const r of results) {
    const p = { hook_event_name: 'PostToolUse', tool_name: r.tool, tool_use_id: r.id, tool_input: { command: r.command }, tool_response: r.tr };
    const shown = lt.decide(p, env, cap);
    if (!shown) continue;
    n++; const b = size(r.tr), a = size(shown); before += b; after += a; top.push([b - a, r.command.slice(0, 70).replace(/\s+/g, ' ')]);
  }
  top.sort((x, y) => y[0] - x[0]);
  console.log(`\n${name}: trims ${n} of ${results.length} results; ${before} -> ${after} chars, cut ${before - after} (~${Math.round((before - after) / lt.CHARS_PER_TOKEN)} est. tokens, ${(100 * (before - after) / total).toFixed(1)}% of all shell output)`);
  for (const [cut, cmd] of top.slice(0, 5)) console.log(`  -${cut} chars  ${cmd}`);
}
