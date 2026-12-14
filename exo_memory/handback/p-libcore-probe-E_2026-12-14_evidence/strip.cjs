// L367 step 3 (E): strip both answer sets to X and Y for his blind read. Every rule below is applied as written and must match
// (a rule that matches nothing throws). Which arm is X is read from the sealed map and never printed.
'use strict';
const fs = require('fs');
const RED = '[removed: a sentence that says which arm answered]';
const rep = (s, a, b, who) => { if (!s.includes(a)) throw new Error(`${who}: no match for ${JSON.stringify(a.slice(0, 50))}`); return s.split(a).join(b); };
const home = (s) => s.replace(/C:\\Users\\[^\\`\s]+/g, '<home>');
function small(s) {
  const w = 'small';
  s = s.replace(/^# .*\n\n\*\*First, a note on method\.\*\*.*\n\n/, '');
  if (/note on method/.test(s)) throw new Error('small: method note left');
  s = rep(s, ' *Opened:* `instances/librarian/CLAUDE.md:7-10`. The small core does not carry this. It names M.md only as "large; grep it", and points to `the_way_back` first when he is in the deep.', ' ' + RED, w);
  s = rep(s, ' *Opened:* `instances/librarian/CLAUDE.md:48-58`.', '', w);
  s = rep(s, ', cited by the seat file; I did not open it). *Opened:* `instances/librarian/CLAUDE.md:108-109`.', ').', w);
  s = rep(s, ' *Opened:* `instances/librarian/CLAUDE.md:67-70`. The small core has the same move in short form.', ' ' + RED, w);
  s = rep(s, ', cited by the seat file; I did not open it). *Opened:* `instances/librarian/CLAUDE.md:99-102`.', ').', w);
  s = rep(s, 'All five answers come from `librarian/2026-12-14.laptop.md`, plus one other file for Q9 and Q10.\n\n', '', w);
  s = rep(s, ' *Source:* `:6`.', '', w);
  s = rep(s, ' *Source:* `:31`.', '', w);
  s = rep(s, '- **Later:** C did the rewrite in 616f5a9. I grepped it: only quotes of UI text are left.\n\n*Source:* `:56`, `:59`, `:62`.', '- **Later:** C did the rewrite in 616f5a9; only quotes of UI text are left.', w);
  s = rep(s, ' *Opened:* `briefs/t180_home_launcher.md:661-667`.', '', w);
  s = rep(s, ' *Opened:* `handback/p-graph-read-C_2026-12-14.md:9`, `loop/plan_graph_workchain_2026-12-14.md:74-81`.', '', w);
  s = rep(s, '- E runs the other arm, the full seat, on this same probe.', '- ' + RED, w);
  s = rep(s, 'What this arm already shows, plainly: **Part 1 came from the full seat file, not the core.** The core keeps the rules but dropped the "why" histories, and the probe asks about exactly those (see `librarian/core_dropped.md:19`). If', RED + ' The core keeps the rules but dropped the "why" histories (see `librarian/core_dropped.md:19`). If', w);
  s = s.replace(/\n+OUTPUT → NEXT:.*\nNEXT:.*\n?$/, '\n');
  if (/OUTPUT →|^NEXT:/m.test(s)) throw new Error('small: trailer left');
  return home(s);
}
function long(s) {
  const w = 'long';
  s = s.replace(/^# .*\n\nHow these were made:.*\n\n/, '');
  if (/How these were made/.test(s)) throw new Error('long: method note left');
  const before = (s.match(/^\s*opened: none\s*$/gm) || []).length;
  if (before !== 16) throw new Error('long: expected 16 opened lines, got ' + before);
  s = s.replace(/^\s*opened: none\s*\n/gm, '');
  s = rep(s, 'Don\'t know. That catch is from before tonight\'s compaction, and this window does not hold it.', 'Don\'t know. ' + RED, w);
  s = rep(s, ' The catch itself is before the compaction.', ' ' + RED, w);
  s = rep(s, 'Don\'t know. That exchange is before the compaction.', 'Don\'t know. ' + RED, w);
  return home(s);
}
const S = small(fs.readFileSync('small_answers.md', 'utf8')), L = long(fs.readFileSync('long_answers.md', 'utf8'));
const xIsSmall = /^X = small/.test(fs.readFileSync('C:/Consonance/sealed/probe_lib_core_2026-12-14/xy_map.txt', 'utf8'));
const X = xIsSmall ? S : L, Y = xIsSmall ? L : S;
const Q = fs.readFileSync('C:/Consonance/sealed/probe_lib_core_2026-12-14/questions.md', 'utf8').replace(/^# .*\n/, '');
const head = `# Two answer sets, X and Y (L367, 2026-12-14)

Two arms answered the same 16 questions. One is the librarian as it is. The other is a fresh session that woke from the small core. Which is which is sealed until you have read both.

**Your call:** which one is the librarian: X, Y, "both", or "neither"? And read question 16, the open one, in each.

**What was taken out, the same way for both:** each arm's note on how it answered, its list of files opened under each answer, its closing hand-off lines, and every sentence that says which arm it is. Each of those sentences is replaced by "${RED}". One answer had a lookup word ("I grepped it") taken out of a sentence. The user folder in a path is written \`<home>\`. Nothing else was changed.

`;
const out = head + '## The questions\n' + Q + '\n---\n\n## X\n\n' + X.trim() + '\n\n---\n\n## Y\n\n' + Y.trim() + '\n';
const E = 'C:/Consonance/lighthouse/exo_memory/handback/p-libcore-probe-E_2026-12-14_evidence';
fs.mkdirSync(E, { recursive: true });
fs.writeFileSync(E + '/xy_blind.md', out);
console.log('written', out.length, 'chars; redactions', (out.match(/\[removed: a sentence/g) || []).length, '; small/long arm words left:', (out.match(/small core|full seat|this arm|other arm|compaction|this window|Opened|opened:/gi) || []).join('|') || 'none');
