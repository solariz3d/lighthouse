// D743 recall-control diagnostic copy (E): P's 1bf782164 with one added line in buildPool writing lane A's and lane B's labels to $E_DIAG.
// The reader's raw answer is on the ledger row now (P's item 2), so no line for it. Not the score: a second, labelled run.
const fs=require('fs');const s=fs.readFileSync('recall-1bf782164.js','utf8');
const at="  if (!out.pool.length) out.reason = 'no passage held his words outside a quote of him';\n";
if(s.split(at).length!==2)throw new Error('anchor not once');
fs.writeFileSync('recall-diag.js',s.replace(at,"  if (process.env.E_DIAG) require('fs').writeFileSync(process.env.E_DIAG, JSON.stringify({ a: a.cands.map((c) => c.label), b: b.cands.map((c) => c.label), pool: out.pool.map((c) => c.label) }));\n"+at));
let r=fs.readFileSync('run743c.js','utf8');
const rep=(a,b)=>{if(r.split(a).length!==2)throw new Error('not once: '+a);r=r.replace(a,b)};
rep("path.join(HERE, 'recall-1bf782164.js')","path.join(HERE, 'recall-diag.js')");
rep("['A']","['D']");
rep("for (const m of msgs) {","for (const m of msgs.filter((x) => (process.env.E_IDS || 'P2,P3,P4,Q1').split(',').includes(x.id))) {");
rep("if (mode !== 'B') {","fs.mkdirSync(path.join(HERE, 'diag'), { recursive: true });\n    if (mode !== 'B') {");
rep("env: { ...process.env, USERPROFILE: h }","env: { ...process.env, USERPROFILE: h, E_DIAG: path.join(HERE, 'diag', m.id + '.json') }");
rep("`result-${MODES.join('')}.json`","`result-diag.json`");
fs.writeFileSync('rundiag.js',"// D743 recall-control diagnostic (E): run743c.js on the diag copy, the ids in $E_IDS (default P2 P3 P4 Q1), mode D (A's mtimes). Not a result: a second run.\n"+r);
