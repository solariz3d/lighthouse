// For each hand-off tool call in a seat's transcript, list the first row the Rust rule
// (cut_at_handback::later_turn_began) would count as a later turn, and whether it comes
// before or after that turn's last assistant row. Mirrors the Rust rule as read at
// cut_at_handback.rs:235-252 (user, not sidechain, timestamp > hand-off, string or text block).
const fs = require('fs');
const [file, toolRe] = [process.argv[2], new RegExp(process.argv[3])];
const rows = fs.readFileSync(file, 'utf8').split('\n').filter(Boolean).map(l => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean);
const ms = r => Date.parse(r.timestamp || '');
const isPrompt = r => r.type === 'user' && r.isSidechain !== true && (typeof r.message?.content === 'string' || (Array.isArray(r.message?.content) && r.message.content.some(b => b.type === 'text')));
const head = r => { const c = r.message.content; const t = typeof c === 'string' ? c : c.filter(b => b.type === 'text').map(b => b.text).join(' | '); return t.replace(/\s+/g, ' ').slice(0, 110); };
let n = 0, sameTurn = 0;
rows.forEach((r, i) => {
  if (r.type !== 'assistant' || !Array.isArray(r.message?.content)) return;
  const tu = r.message.content.find(b => b.type === 'tool_use' && toolRe.test(b.name));
  if (!tu) return;
  n++;
  const at = ms(r);
  // the result row of this call: the marker is written while the tool runs, before it
  const resIdx = rows.findIndex((x, j) => j > i && x.type === 'user' && Array.isArray(x.message?.content) && x.message.content.some(b => b.type === 'tool_result' && b.tool_use_id === tu.id));
  const markAt = resIdx > 0 ? ms(rows[resIdx]) - 1 : at;
  const firstLater = rows.findIndex((x, j) => j > i && isPrompt(x) && ms(x) > markAt);
  // was there an assistant row after firstLater that is still the same turn? approximate: the row's flags
  const fl = firstLater > 0 ? rows[firstLater] : null;
  const flag = fl ? `meta=${!!fl.isMeta} compact=${!!fl.isCompactSummary} +${((ms(fl) - markAt) / 1000).toFixed(1)}s` : '';
  const lastAsstBefore = fl ? rows.slice(i, firstLater).filter(x => x.type === 'assistant').length : 0;
  const prev = fl ? rows[firstLater - 1] : null;
  const prevKind = prev ? `${prev.type}${prev.type === 'assistant' ? (prev.message?.content?.some(b => b.type === 'tool_use') ? ':tool_use' : ':text') : ''}` : '';
  if (fl && prev && prev.type === 'assistant' && prev.message?.content?.some(b => b.type === 'tool_use')) sameTurn++;
  console.log(`${r.timestamp} ${tu.name.replace('mcp__consonance__', '')} -> first later-turn row: ${fl ? `${flag} prev=${prevKind} "${head(fl)}"` : 'none'}`);
});
console.log(`hand-offs ${n} | first later-turn row lands mid-turn (right after a tool_use) ${sameTurn}`);
