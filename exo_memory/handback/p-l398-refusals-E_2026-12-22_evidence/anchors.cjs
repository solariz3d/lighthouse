// which mutant rows of a runner no longer apply (anchor not found exactly once), without running any suite
const fs = require('fs'), path = require('path'), Module = require('module');
function rows(root, tool) {
  const file = path.join(root, 'consonance', 'tools', tool);
  const src = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n').replace(/\n(?:if \(require\.main === module\) )?main\(\);\s*(?:module\.exports = \{ MUTANTS \};\s*)?$/, '\nmodule.exports = { MUTANTS, HOME };\n');
  const m = new Module(file); m.filename = file; m.paths = Module._nodeModulePaths(path.dirname(file)); m._compile(src, file);
  const { MUTANTS, HOME } = m.exports, out = [];
  MUTANTS.forEach(([name, f, anchor], i) => {
    const dir = Array.isArray(HOME[f]) ? HOME[f][0] : HOME[f];
    const text = fs.readFileSync(path.join(root, dir, f), 'utf8').replace(/\r\n/g, '\n');
    const hits = text.split(anchor).length - 1;
    if (hits !== 1) out.push(`${i + 1} (${hits}x) ${name}`);
  });
  return { total: MUTANTS.length, bad: out };
}
for (const tool of ['tier-gate.mutants.js', 'lap-gate.mutants.js']) {
  const b = rows('C:/consonance-scratch/e-l398-base', tool), n = rows('C:/consonance-scratch/e-l398-refusals', tool);
  console.log(`${tool}: ${n.total} rows; not applying at base ${b.bad.length}, now ${n.bad.length}`);
  const nb = b.bad.map((x) => x.replace(/^\d+ /, ''));
  for (const x of n.bad) console.log(`   ${nb.includes(x.replace(/^\d+ /, '')) ? 'was stale' : 'BROKEN BY ME'}  ${x}`);
}
