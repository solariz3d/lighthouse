// Cross-check: the names main.rs's seat_launch_floor_tests pin against E's proposed_settings.json.
// usage: node crosscheck.js <main.rs> <proposed_settings.json>
const fs = require('fs');
const [mainrs, proposed] = process.argv.slice(2);
const src = fs.readFileSync(mainrs, 'utf8');
const mod = src.slice(src.indexOf('mod seat_launch_floor_tests'));
const arr = name => {
  const m = mod.match(new RegExp('const ' + name + ': \\[&str; (\\d+)\\] = \\[([\\s\\S]*?)\\];'));
  if (!m) throw new Error('no ' + name);
  const names = [...m[2].matchAll(/"([^"]+)"/g)].map(x => x[1]);
  if (names.length !== Number(m[1])) throw new Error(name + ' count ' + names.length + ' vs ' + m[1]);
  return names;
};
const bundled = arr('BUNDLED_UNUSED'), synced = arr('ARTIFACT_AND_SYNCED');
const p = JSON.parse(fs.readFileSync(proposed, 'utf8'));
const same = (a, b) => JSON.stringify([...a].sort()) === JSON.stringify([...b].sort());
const keysOf = o => Object.keys(o.skillOverrides);
const out = {
  panes_skills: same(keysOf(p.panes), [...bundled, ...synced]),
  MAIN_skills: same(keysOf(p.MAIN), [...bundled, ...synced]),
  Harmonia_skills: same(keysOf(p.Harmonia), [...bundled, ...synced]),
  LIB_skills: same(keysOf(p.LIB), bundled),
  all_values_user_invocable_only: ['panes', 'MAIN', 'Harmonia', 'LIB'].every(s => Object.values(p[s].skillOverrides).every(v => v === 'user-invocable-only')),
  panes_deny: JSON.stringify(p.panes.permissions.deny),
  LIB_deny: JSON.stringify(p.LIB.permissions.deny),
  LIB_other: JSON.stringify({ f: p.LIB.skillListingBudgetFraction, sync: p.LIB.syncClaudeAiSkills }),
  MAIN_keys: Object.keys(p.MAIN).join(','), Harmonia_keys: Object.keys(p.Harmonia).join(','), ThirdPlace: p.ThirdPlace,
};
console.log(JSON.stringify(out, null, 1));
