// limit.js <src dir>: puts the tests' child-process waits behind `.limited()`; every site is counted, or nothing is written.
const fs = require('fs'), path = require('path');
const dir = process.argv[2];
const USE = 'use crate::test_scratch::Limited as _;';
// [file, text that marks the line, how many lines carry it, the call to bound]
const sites = [
  ['graph.rs', 'let o = std::process::Command::new("git").args(args).current_dir(repo).output().unwrap();', 1, '.output()'],
  ['graph.rs', 'let ok = std::process::Command::new("cmd").args(["/C", "mklink", "/J"])', 1, '.output()'],
  ['graph.rs', '            .output()', 1, '.output()'],
  ['graph_gates.rs', 'let o = std::process::Command::new("git").args(args).current_dir(env!("CARGO_MANIFEST_DIR")).output().unwrap();', 1, '.output()'],
  ['graph_gates.rs', '"commit.gpgsign=false"]).args(a).current_dir(&repo).output().unwrap();', 1, '.output()'],
  ['graph_register.rs', 'let st = std::process::Command::new("git").args(["init", "-q"]).current_dir(&repo).status().unwrap();', 1, '.status()'],
  ['graph_register.rs', 'let o = std::process::Command::new("git").args(["hash-object", "--no-filters", rel]).current_dir(repo).output().unwrap();', 1, '.output()'],
  ['graph_register.rs', '.current_dir(env!("CARGO_MANIFEST_DIR")).output().unwrap();', 1, '.output()'],
  ['main.rs', 'let o = Command::new("git").arg("-C").arg(cwd).args(args).creation_flags(NO_WINDOW).output().expect("git");', 2, '.output()'],
  ['main.rs', 'let child = Command::new("cmd").args(["/C", "set", name.as_str()]).creation_flags(NO_WINDOW).output().expect("cmd");', 1, '.output()'],
  ['main.rs', '.creation_flags(NO_WINDOW).output().expect("git show");', 1, '.output()'],
  ['main.rs', '.creation_flags(NO_WINDOW).output().expect("node runs");', 1, '.output()'],
  ['mcp.rs', 'let o = Command::new("git").arg("-C").arg(dir).args(args).output().expect("git on PATH");', 2, '.output()'],
  ['mcp.rs', 'let o = Command::new("git").args(["clone", "--quiet"]).arg(&fx.origin).arg(&other).output().unwrap();', 1, '.output()'],
  ['mcp.rs', 'let o = Command::new("git").args(["clone", "--quiet"]).arg(origin).arg(dir).output().expect("git on PATH");', 1, '.output()'],
  ['mcp.rs', 'let o = Command::new("cmd").arg("/c").arg("mklink").arg("/J").arg(back(&link)).arg(back(&outside)).output().expect("cmd");', 1, '.output()'],
  ['mcp.rs', '"commit.gpgsign=false"]).args(args).output().expect("git");', 1, '.output()'],
  ['mcp.rs', '.output().expect("node on PATH");', 1, '.output()'],
];
const byFile = {};
for (const s of sites) (byFile[s[0]] = byFile[s[0]] || []).push(s);
const out = {};
for (const [file, list] of Object.entries(byFile)) {
  const p = path.join(dir, file);
  const text = fs.readFileSync(p, 'utf8');
  if (text.includes('\r\n')) throw new Error(file + ': CRLF, this script expects LF');
  const lines = text.split('\n');
  const touched = [];
  for (const [, mark, want, call] of list) {
    const hits = lines.map((l, i) => [l, i]).filter(([l]) => l.includes(mark) && !l.includes('.limited()'));
    if (hits.length !== want) throw new Error(`${file}: ${hits.length} line(s) carry <${mark}>, expected ${want}`);
    for (const [l, i] of hits) {
      if (l.split(call).length !== 2) throw new Error(`${file}:${i + 1}: the call ${call} is not there exactly once`);
      lines[i] = l.replace(call, '.limited()' + call);
      touched.push(i);
    }
  }
  // the trait, once in each test module that now uses it: after the module's opening line
  const mods = new Set();
  for (const i of touched) {
    let j = i;
    while (j >= 0 && !/^\s*(pub\s+)?mod \w+ \{\s*$/.test(lines[j])) j--;
    if (j < 0) throw new Error(`${file}:${i + 1}: no enclosing module, so this is not test code`);
    let k = j; while (k > 0 && lines[k - 1].trim().startsWith('//')) k--;
    if (!/#\[cfg\(test\)\]/.test(lines[k - 1] || '')) throw new Error(`${file}:${i + 1}: module at ${j + 1} is not marked #[cfg(test)]`);
    mods.add(j);
  }
  const order = [...mods].sort((a, b) => b - a);
  for (const j of order) {
    const indent = lines[j].match(/^\s*/)[0] + '    ';
    lines.splice(j + 1, 0, indent + USE);
  }
  out[p] = lines.join('\n');
  console.log(`${file}: ${touched.length} wait(s) bounded in ${mods.size} test module(s): ${order.reverse().map(j => lines[j + (order.indexOf(j))] ).length}`);
  console.log('   modules: ' + [...mods].sort((a, b) => a - b).map(j => text.split('\n')[j].trim()).join(' | '));
}
for (const [p, t] of Object.entries(out)) fs.writeFileSync(p, t);
