// B, D740 private2-review: cut points_into_private out of the OLD and NEW mcp.rs by text, and write a probe that asks, for each
// spelling, (1) does Windows open the private fixture file through it, (2) does OLD refuse it, (3) does NEW refuse it.
// A lie = opens && !new. A new false positive = !opens-as-private && new && !old (only meaningful for prose rows).
const fs = require('fs');
function cut(src, name) {
  const i = src.indexOf('pub fn points_into_private(text: &str) -> bool {');
  if (i < 0) throw new Error('fn not found in ' + name);
  let depth = 0, j = src.indexOf('{', i);
  for (; j < src.length; j++) { if (src[j] === '{') depth++; else if (src[j] === '}') { depth--; if (depth === 0) break; } }
  return src.slice(i, j + 1).replace('pub fn points_into_private', 'fn ' + name);
}
const oldF = cut(fs.readFileSync('mcp.old.rs', 'utf8'), 'old_rule');
const newF = cut(fs.readFileSync('mcp.new.rs', 'utf8'), 'new_rule');
const main = `
use std::io::BufRead;
fn main() {
    let stdin = std::io::stdin();
    for line in stdin.lock().lines() {
        let line = line.unwrap();
        let (kind, rest) = line.split_once('\\t').unwrap();
        let (label, spelling) = rest.split_once('\\t').unwrap();
        let opens = if kind == "path" {
            match std::fs::read_to_string(spelling) { Ok(s) => if s.contains("PRIVATE-FIXTURE") { "PRIVATE" } else { "other" }, Err(_) => "no" }
        } else { "-" };
        let o = old_rule(spelling); let n = new_rule(spelling);
        let flag = if opens == "PRIVATE" && !n { "LIE" } else if kind == "prose" && n && !o { "NEW-FP" } else if kind == "prose" && n { "old-fp" } else { "" };
        println!("{flag:7}\\t{label}\\topens={opens}\\told={o}\\tnew={n}\\t{spelling:?}");
    }
}
`;
fs.writeFileSync('probe.rs', oldF + '\n' + newF + '\n' + main);
console.log('wrote probe.rs', oldF.length, newF.length);
