// D749 baton pass 2 (C): one mutation run over the chair_inject wiring in mcp.rs (the D749 lines and the two helpers). Each
// mutant is one exact string swap; a swap whose anchor is not found exactly once is NOT APPLIED and never counts. A mutant is
// CAUGHT only when a named test FAILS (a build error is not a catch). The source is restored after every mutant and checked
// byte-equal at the end. Run: node mutants-wiring.js <worktree> <cargo.exe> <out.txt>
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const [wt, cargo, outFile] = process.argv.slice(2);
if (!wt || !cargo || !outFile) { console.error('usage: node mutants-wiring.js <worktree> <cargo.exe> <out.txt>'); process.exit(2); }
const file = path.join(wt, 'consonance/src-tauri/src/mcp.rs');
const orig = fs.readFileSync(file, 'utf8');
if (orig.includes('\r\n')) { console.error('mcp.rs has CRLF; the anchors are LF'); process.exit(2); }
const M = [
  ['W1 the gate reads no open lap (always Deliver)',
    'match crate::lap_holders::chair_dispatch(crate::chain_state().open, &crate::chain_holders()',
    'match crate::lap_holders::chair_dispatch(false, &crate::chain_holders()'],
  ['W2 the retake row is never written',
    '    crate::graph::append_row(ledger, &crate::lap_holders::retake_row(lap, from, at)).map_err(',
    '    { let _ = (ledger, from, at); Ok::<(), String>(()) }.map_err('],
  ['W3 the retake writes the return row instead',
    '&crate::lap_holders::retake_row(lap, from, at)).map_err(',
    '&crate::lap_holders::return_row(lap, from.unwrap_or(""), at)).map_err('],
  ['W4 a failed retake write delivers anyway',
    '                    return Ok(CallToolResult::success(vec![Content::text(refusal)]));\n',
    '                    let _ = refusal;\n'],
  ['W5 the failed-write refusal names the wrong hand command',
    '--stage {lap} working --holder chair --by chair"',
    '--stage {lap} working --holder panes --by chair"'],
  ['W6 the retake is not remembered (no hand back)',
    '                retaken = from.map(|f| (l, f));\n',
    '                let _ = (l, from);\n'],
  ['W7 the Refuse arm delivers',
    '                if !self.auth_station_for("chair_inject", lap.as_ref().map(|(l, s)| (l.as_str(), *s))) {\n',
    '                if false && !self.auth_station_for("chair_inject", lap.as_ref().map(|(l, s)| (l.as_str(), *s))) {\n'],
  ['W8 no hand back after the ring',
    '        let out = hand_back_after_ring(&crate::data_dir().join("lap.jsonl"), out, retaken, now_ms());\n',
    '        let _ = &retaken;\n'],
  ['W9 the hand back leaves the lap with the chair',
    '&crate::lap_holders::return_row(&l, &from, at))',
    '&crate::lap_holders::return_row(&l, "chair", at))'],
  ['W10 a failed hand back is swallowed',
    '        Err(e) => format!("{out}\\n\\nWARNING: lap {l}',
    '        Err(_e) if true => out,\n        Err(e) => format!("{out}\\n\\nWARNING: lap {l}'],
  ['W11 the hand back writes a row with no retake',
    '    let Some((l, from)) = retaken else { return out };',
    '    let Some((l, from)) = retaken else { let _ = crate::graph::append_row(ledger, &serde_json::json!({})); return out };'],
  ['W12 an allowed dispatch is retaken',
    '            crate::lap_holders::ChairDispatch::Deliver => {}\n',
    '            crate::lap_holders::ChairDispatch::Deliver => { retaken = Some((String::new(), String::new())); }\n'],
  ['W13 the retake is not posted to the board',
    '                board_push(&self.board, BoardEntry {\n                    pane: "chair".to_string(),\n                    role: "committee".to_string(),\n                    text: format!("chair_inject -> {target}: lap {l} was held by',
    '                std::mem::drop(BoardEntry {\n                    pane: "chair".to_string(),\n                    role: "committee".to_string(),\n                    text: format!("chair_inject -> {target}: lap {l} was held by'],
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
