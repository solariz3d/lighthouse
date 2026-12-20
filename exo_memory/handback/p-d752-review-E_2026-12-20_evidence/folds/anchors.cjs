// Load a mutants file's MUTANTS without running it, and count each anchor in its target file (CRLF folded, as the harness reads).
const fs = require('fs'), path = require('path');
const [wt, rel] = process.argv.slice(2);
let src = fs.readFileSync(path.join(wt, rel), 'utf8').replace(/^main\(\);\s*$/m, '') + '\nmodule.exports = { MUTANTS, HERE, REPO, INSTALL: typeof INSTALL === "undefined" ? null : INSTALL };';
const tmp = path.join(wt, 'consonance', 'tools', '__e_anchor_probe.cjs');
fs.writeFileSync(tmp, src);
try {
  const { MUTANTS, HERE, REPO, INSTALL } = require(tmp);
  let bad = 0, gateRows = 0;
  MUTANTS.forEach(([name, file, anchor], i) => {
    const p = file === INSTALL ? path.join(REPO, file) : path.join(HERE, file);
    const n = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n').split(anchor).length - 1;
    if (file === 'sources-gate.js') gateRows++;
    if (n !== 1) { bad++; console.log(`row ${i + 1} ${name}: anchor found ${n} times in ${file}`); }
  });
  console.log(`${rel}: ${MUTANTS.length} rows, ${gateRows} on sources-gate.js, ${bad} not once`);
} finally { fs.rmSync(tmp); }
