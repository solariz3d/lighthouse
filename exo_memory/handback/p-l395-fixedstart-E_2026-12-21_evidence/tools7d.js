// L395 fixedstart (E): tool_use names per builder seat since a cutoff, from every surviving transcript record. No model call.
//   node tools7d.js <since ISO>     prints JSON: per seat, per tool, {main, sub} counts, plus files read and the time span covered
const fs = require('fs'), path = require('path'), os = require('os');
const SEATS = { A: '3d57124e', B: '5bf9d657', C: '0845a868', E: '07b8a48f', O: '46981c3e', P: '617f22aa' };
const since = process.argv[2]; if (!since) { console.error('usage: tools7d.js <since ISO>'); process.exit(2); }
const roots = [path.join(os.homedir(), '.claude/projects'), path.join(os.homedir(), '.claude/consonance-attic')];
function walk(d, out) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p, out); else if (/\.jsonl|\.orphaned|\.record/.test(e.name)) out.push(p); } return out; }
const res = {};
for (const [L, h] of Object.entries(SEATS)) {
  const r = res[L] = { tools: {}, files: 0, rows: 0, first: null, last: null, dup: 0 };
  const seen = new Set();
  for (const root of roots) {
    const d = path.join(root, 'C--Consonance-instances-sibling-' + h); if (!fs.existsSync(d)) continue;
    for (const f of walk(d, [])) {
      r.files++; const sub = /subagents/.test(f);
      for (const l of fs.readFileSync(f, 'utf8').split('\n')) {
        if (!l || l.indexOf('tool_use') < 0) continue; let v; try { v = JSON.parse(l); } catch { continue; }
        if (v.type !== 'assistant' || !v.timestamp || v.timestamp < since) continue;
        for (const b of (v.message && v.message.content) || []) {
          if (b.type !== 'tool_use') continue;
          if (seen.has(b.id)) { r.dup++; continue; } seen.add(b.id);   // attic and live copies share ids
          let name = b.name; if (name === 'Agent' || name === 'Task') name += '(' + ((b.input && b.input.subagent_type) || 'general-purpose') + ')';
          if (name === 'Skill') name += '(' + ((b.input && b.input.skill) || '?') + ')';
          const t = r.tools[name] = r.tools[name] || { main: 0, sub: 0 }; t[sub ? 'sub' : 'main']++; r.rows++;
          if (!r.first || v.timestamp < r.first) r.first = v.timestamp; if (!r.last || v.timestamp > r.last) r.last = v.timestamp;
        }
      }
    }
  }
}
console.log(JSON.stringify(res, null, 1));
