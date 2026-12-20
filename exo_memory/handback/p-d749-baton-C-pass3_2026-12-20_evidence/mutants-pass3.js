// D749 baton pass 3 (C): one mutation run over the lines fix (a) changed in mcp.rs chair_inject. Same harness as pass 2's
// mutants-wiring.js: one exact string swap per mutant; an anchor not found exactly once is NOT APPLIED and never counts; CAUGHT
// only when a named test FAILS (a build error is not a catch); the source is restored after each and checked byte-equal at the end.
// Run: node mutants-pass3.js <worktree> <cargo.exe> <out.txt>
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const [wt, cargo, outFile] = process.argv.slice(2);
if (!wt || !cargo || !outFile) { console.error('usage: node mutants-pass3.js <worktree> <cargo.exe> <out.txt>'); process.exit(2); }
const file = path.join(wt, 'consonance/src-tauri/src/mcp.rs');
const orig = fs.readFileSync(file, 'utf8');
if (orig.includes('\r\n')) { console.error('mcp.rs has CRLF; the anchors are LF'); process.exit(2); }
const HB = (v) => `return Ok(CallToolResult::success(vec![Content::text(hand_back_after_ring(&crate::data_dir().join("lap.jsonl"), ${v}, retaken, now_ms()))]));`;
const M = [
  ['X1 (E\'s) trailer refusal after a retake returns without a hand-back',
    HB('reply'),
    'return Ok(CallToolResult::success(vec![Content::text(reply)]));'],
  ['X2 seal refusal after a retake returns without a hand-back',
    HB('msg') + '\n            }\n            SealVerdict::Allow(Some(line))',
    'return Ok(CallToolResult::success(vec![Content::text(msg)]));\n            }\n            SealVerdict::Allow(Some(line))'],
  ['X3 debt-gate refusal after a retake returns without a hand-back',
    HB('msg') + '\n            }\n        }\n        // THE SEAL GATE',
    'return Ok(CallToolResult::success(vec![Content::text(msg)]));\n            }\n        }\n        // THE SEAL GATE'],
  ['X4 the retake\'s board line never posts',
    '        if let Some(text) = retake_line {\n',
    '        if let Some(text) = retake_line.filter(|_| false) {\n'],
  ['X5 a trailer refusal after a retake still posts the retake\'s line',
    '                self.trailer_audit(audit);\n                return',
    '                self.trailer_audit(audit);\n                if let Some(t) = &retake_line { self.trailer_audit(t.clone()); }\n                return'],
  ['X6 a refusal after a retake hands the lap to the chair, not back',
    HB('reply'),
    'return Ok(CallToolResult::success(vec![Content::text(hand_back_after_ring(&crate::data_dir().join("lap.jsonl"), reply, retaken.map(|(l, _)| (l, "chair".to_string())), now_ms()))]));'],
];
let applied = 0, caught = 0, notApplied = 0;
const out = [];
for (const [name, from, to] of M) {
  const n = orig.split(from).length - 1;
  if (n !== 1) { notApplied++; out.push(`${name}: NOT APPLIED (anchor found ${n} times)`); console.log(out[out.length - 1]); continue; }
  fs.writeFileSync(file, orig.replace(from, to));
  applied++;
  const r = spawnSync(cargo, ['test', '--bin', 'consonance', '--', 'mcp::', 'lap_holders::'], { cwd: path.join(wt, 'consonance/src-tauri'), encoding: 'utf8', windowsHide: true, maxBuffer: 64 << 20 });
  fs.writeFileSync(file, orig);
  const text = (r.stdout || '') + (r.stderr || '');
  const res = (text.match(/test result: .*/) || ['(no test result: build failed?)'])[0];
  const failed = text.split('\n').filter((l) => /^test .* FAILED\r?$/.test(l)).map((l) => l.replace(/^test /, '').replace(/ \.\.\. FAILED\r?$/, ''));
  const isCaught = r.status !== 0 && failed.length > 0;
  if (isCaught) caught++;
  out.push(`${name}: ${isCaught ? 'CAUGHT' : 'SURVIVED'} rc=${r.status} ${res.trim()} by [${failed.join(', ')}]`);
  console.log(out[out.length - 1]);
}
const back = fs.readFileSync(file, 'utf8') === orig;
out.push(`applied ${applied} / caught ${caught} / NOT APPLIED ${notApplied}; source restored byte-equal: ${back}`);
console.log(out[out.length - 1]);
fs.writeFileSync(outFile, out.join('\n') + '\n');
if (!back) process.exit(3);
