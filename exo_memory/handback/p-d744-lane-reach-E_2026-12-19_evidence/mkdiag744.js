// D744 lane-reach (E): the diagnostic copy of P's 1bf782164 (blob b1bf670e). Two added lines, nothing else changed:
//  1. buildPool writes lane A's and lane B's labels to $E_DIAG (mkdiag743c.js's line, verbatim).
//  2. recall() returns right after the pool is built when $E_NOREAD is set: the reader is not measured here, and lane B is
//     fixed before it runs, so its call is skipped (one model call per sample, the scout's, not two).
const fs=require('fs');const s=fs.readFileSync('recall-1bf782164.js','utf8');
const once=(t,a)=>{if(t.split(a).length!==2)throw new Error('anchor not once: '+a.slice(0,60));};
const at="  if (!out.pool.length) out.reason = 'no passage held his words outside a quote of him';\n";
const at2="  Object.assign(res, { n_terms: b.n_terms, n_files: b.n_files, n_candidates: b.pool.length });\n";
once(s,at);once(s,at2);
fs.writeFileSync('recall-diag.js',s
 .replace(at,"  if (process.env.E_DIAG) require('fs').writeFileSync(process.env.E_DIAG, JSON.stringify({ a: a.cands.map((c) => c.label), b: b.cands.map((c) => c.label), pool: out.pool.map((c) => c.label) }));\n"+at)
 .replace(at2,at2+"  if (process.env.E_NOREAD) { res.reason = 'diag: reader skipped'; return res; }\n"));
