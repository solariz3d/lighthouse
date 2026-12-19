// D740 private2 (A): build a standalone probe that runs the OLD (f221986f9) and NEW (worktree) points_into_private over every .md
// under the given folders, and prints each file where the two verdicts differ. Both functions are cut from the sources by text,
// never retyped. Usage: node fp-sweep.js <out-dir> <dir>...
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const [out, ...dirs] = process.argv.slice(2);
const cut = (src) => {
  const at = src.indexOf('pub fn points_into_private(text: &str) -> bool {');
  if (at < 0) throw new Error('function not found');
  const end = src.indexOf('\n}\n', at);
  return src.slice(at, end + 2);
};
const oldSrc = execFileSync('git', ['-C', 'C:/consonance-scratch/a-d740-private2', 'show', 'f221986f9:consonance/src-tauri/src/mcp.rs'], { encoding: 'utf8', maxBuffer: 1 << 28 });
const newSrc = fs.readFileSync('C:/consonance-scratch/a-d740-private2/consonance/src-tauri/src/mcp.rs', 'utf8');
const oldFn = cut(oldSrc).replace('points_into_private', 'old_fn');
const newFn = cut(newSrc).replace('points_into_private', 'new_fn');
const main = `
${oldFn}
${newFn}
fn walk(d: &std::path::Path, out: &mut Vec<std::path::PathBuf>) {
    if let Ok(rd) = std::fs::read_dir(d) { for e in rd.flatten() { let p = e.path();
        if p.is_dir() { walk(&p, out) } else if p.extension().map_or(false, |x| x == "md" || x == "json") { out.push(p) } } }
}
fn main() {
    let (mut n, mut old_yes, mut new_yes, mut differ) = (0, 0, 0, 0);
    for d in std::env::args().skip(1) {
        let mut files = Vec::new(); walk(std::path::Path::new(&d), &mut files);
        for f in files {
            let Ok(b) = std::fs::read(&f) else { continue };
            let t = String::from_utf8_lossy(&b);
            n += 1;
            let (o, w) = (old_fn(&t), new_fn(&t));
            if o { old_yes += 1 } if w { new_yes += 1 }
            if o != w { differ += 1; println!("DIFFER old={o} new={w} {}", f.display()); }
        }
    }
    println!("files {n} old_private {old_yes} new_private {new_yes} differ {differ}");
}
`;
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'sweep.rs'), main);
execFileSync('C:/Users/nname/.cargo/bin/rustc.exe', ['--edition', '2021', '-O', '-o', path.join(out, 'sweep.exe'), path.join(out, 'sweep.rs')], { stdio: 'inherit' });
const r = execFileSync(path.join(out, 'sweep.exe'), dirs, { encoding: 'utf8', maxBuffer: 1 << 28 });
process.stdout.write(r);
