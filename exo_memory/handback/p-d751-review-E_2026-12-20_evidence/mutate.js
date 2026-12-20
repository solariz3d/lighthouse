// E's own mutants on C's lever 1 (D751 review). Usage: node mutate.js <name> <worktree>
const fs = require('fs'), path = require('path');
const [name, wt] = process.argv.slice(2);
const G = path.join(wt, 'consonance/src-tauri/src/graph.rs'), GG = path.join(wt, 'consonance/src-tauri/src/graph_gates.rs');
const M = {
  // base behaviour: no gate marks a red as form, and hand_on returns nothing
  base: [[GG, 'fn form(why: String) -> String {\n    format!("{FORM}{why}")\n}', 'fn form(why: String) -> String {\n    why\n}'],
         [G, '    let reds: Vec<&GateResult> = results.iter().filter(|r| !r.ok).collect();\n', '    let reds: Vec<&GateResult> = results.iter().filter(|r| !r.ok).collect();\n    if true { return None; }\n']],
  // the count is read under another key than it is written under: the bound never bites in the app
  e1: [[G, 'form_return(&lap, &p.from, &quick, form_returned(&fkey))', 'form_return(&lap, &p.from, &quick, form_returned(&key))']],
  // HOLD/RED read in upper case only
  e2: [[GG, 'w.eq_ignore_ascii_case("HOLD") || w.eq_ignore_ascii_case("RED")', 'w == "HOLD" || w == "RED"']],
  // two verdict lines are form even when one says HOLD
  e3: [[GG, '        many => Err(fix(format!(', '        many => Err(form(format!(']],
};
if (name === 'control') process.exit(0);
for (const [f, a, b] of M[name]) {
  const t = fs.readFileSync(f, 'utf8');
  const n = t.split(a).length - 1;
  if (n !== 1) { console.error(`mutant ${name}: ${a.slice(0, 60)} found ${n} times in ${f}`); process.exit(2); }
  fs.writeFileSync(f, t.replace(a, b));
}
console.log(`mutant ${name} planted`);
