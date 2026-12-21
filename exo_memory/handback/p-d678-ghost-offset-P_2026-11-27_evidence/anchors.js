// anchors.js <tree>: every mutation harness row whose file is trackmodel.js or coreshell.js: does its `from` appear exactly once in that file?
const fs = require('fs'), path = require('path'), T = process.argv[2];
const files = [...fs.readdirSync(path.join(T, 'app/test')).filter((f) => /mutation/.test(f)).map((f) => path.join(T, 'app/test', f)), ...fs.readdirSync(path.join(T, 'test')).filter((f) => /mutation/.test(f)).map((f) => path.join(T, 'test', f))];
const targets = { 'trackmodel.js': 'app/preview/trackmodel.js', 'coreshell.js': 'app/core/coreshell.js' };
const re = /file:\s*'([^']*)',\s*from:\s*('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"|`(?:[^`\\]|\\.)*`)/g;
let n = 0; const bad = [];
for (const f of files) {
  const t = fs.readFileSync(f, 'utf8'); let m;
  while ((m = re.exec(t))) {
    const k = Object.keys(targets).find((x) => m[1].endsWith(x)); if (!k) continue;
    let from; try { from = eval(m[2]); } catch (e) { bad.push(`${path.basename(f)}: unparsed ${m[2].slice(0, 60)}`); continue; }
    const c = fs.readFileSync(path.join(T, targets[k]), 'utf8').split(from).length - 1; n++;
    if (c !== 1) bad.push(`${path.basename(f)}: ${k} x${c}: ${from.slice(0, 80)}`);
  }
}
console.log('anchors on the two files:', n, '| not exactly once:', bad.length); bad.forEach((b) => console.log('  ' + b));
