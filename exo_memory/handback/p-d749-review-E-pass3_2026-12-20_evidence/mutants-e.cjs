// E's varied check on C's fix (a): two mutants C did not plant. One exact swap each; NOT APPLIED unless the anchor is found once;
// CAUGHT only when a named test fails; source restored and checked byte-equal.
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const [wt, cargo, outFile] = process.argv.slice(2);
const file = path.join(wt, 'consonance/src-tauri/src/mcp.rs');
const orig = fs.readFileSync(file, 'utf8');
const HB = (v, r) => `Content::text(hand_back_after_ring(&crate::data_dir().join("lap.jsonl"), ${v}, ${r}, now_ms()))`;
const M = [
  ['E1 the debt-gate refusal hands back with None (the call kept, the lap dropped)',
    HB('msg', 'retaken') + ']));\n            }\n        }\n        // THE SEAL GATE',
    HB('msg', 'None') + ']));\n            }\n        }\n        // THE SEAL GATE'],
  ['E2 the seal refusal hands back with None (the call kept, the lap dropped)',
    HB('msg', 'retaken') + ']));\n            }\n            SealVerdict::Allow(Some(line))',
    HB('msg', 'None') + ']));\n            }\n            SealVerdict::Allow(Some(line))'],
];
let applied = 0, caught = 0, na = 0; const out = [];
for (const [name, from, to] of M) {
  const n = orig.split(from).length - 1;
  if (n !== 1) { na++; out.push(`${name}: NOT APPLIED (anchor found ${n} times)`); continue; }
  fs.writeFileSync(file, orig.replace(from, to)); applied++;
  const r = spawnSync(cargo, ['test', '--bin', 'consonance', '--', 'mcp::', 'lap_holders::'], { cwd: path.join(wt, 'consonance/src-tauri'), encoding: 'utf8', windowsHide: true, maxBuffer: 64 << 20 });
  fs.writeFileSync(file, orig);
  const text = (r.stdout || '') + (r.stderr || '');
  const res = (text.match(/test result: .*/) || ['(no test result: build failed?)'])[0];
  const failed = text.split('\n').filter((l) => /^test .* FAILED\r?$/.test(l)).map((l) => l.replace(/^test /, '').replace(/ \.\.\. FAILED\r?$/, ''));
  const c = r.status !== 0 && failed.length > 0; if (c) caught++;
  out.push(`${name}: ${c ? 'CAUGHT' : 'SURVIVED'} rc=${r.status} ${res.trim()} by [${failed.join(', ')}]`);
  console.log(out[out.length - 1]);
}
const back = fs.readFileSync(file, 'utf8') === orig;
out.push(`applied ${applied} / caught ${caught} / NOT APPLIED ${na}; source restored byte-equal: ${back}`);
console.log(out[out.length - 1]); fs.writeFileSync(outFile, out.join('\n') + '\n'); if (!back) process.exit(3);
