// The diagnostic copy of P's hook: one line added after the reader's spawn, writing the pool's labels and the reader's raw stdout to $E_DIAG.
const fs=require('fs');const s=fs.readFileSync('recall-0582e4e8f.js','utf8');
const at="  } catch (e) { r.status = `failed: ${e.code || e.message}`; r.ms = Date.now() - t0; return r; }\n";
if(s.split(at).length!==2)throw new Error('anchor not once');
fs.writeFileSync('recall-diag.js',s.replace(at,at+"  if (process.env.E_DIAG) require('fs').writeFileSync(process.env.E_DIAG, JSON.stringify({ pool: pool.map((c) => c.label), stdout: p && p.stdout, stderr: p && p.stderr }));\n"));
let r=fs.readFileSync('run742.js','utf8');
const rep=(a,b)=>{if(r.split(a).length!==2)throw new Error('not once: '+a);r=r.replace(a,b)};
rep("path.join(HERE, 'recall-0582e4e8f.js')","path.join(HERE, 'recall-diag.js')");
rep("['A']","['D']");
rep("for (const m of msgs) {","for (const m of msgs.filter((x) => ['P2', 'P3', 'P4', 'Q1'].includes(x.id))) {");
rep("if (mode !== 'B') {","fs.mkdirSync(path.join(HERE, 'diag'), { recursive: true });\n    if (mode !== 'B') {");
rep("env: { ...process.env, USERPROFILE: h }","env: { ...process.env, USERPROFILE: h, E_DIAG: path.join(HERE, 'diag', m.id + '.json') }");
rep("`result-${MODES.join('')}.json`","`result-diag.json`");
fs.writeFileSync('rundiag.js',"// D742 recall-control diagnostic (E): run742.js on the diag copy, P2 P3 P4 Q1 only, mode D (A's mtimes). Not a result: a second run.\n"+r);
