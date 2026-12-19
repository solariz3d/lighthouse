// D739 redrow (A): mutants over call_librarian's digest Refuse arm. Each mutant is one exact, unique replacement in mcp.rs;
// the rows run are d476_review_c_tests; the file is restored byte-equal after each, and checked at the end.
const fs = require('fs');
const { spawnSync } = require('child_process');
const crypto = require('crypto');
const SRC = 'C:/consonance-scratch/a-d739-redrow/consonance/src-tauri/src/mcp.rs';
const CWD = 'C:/consonance-scratch/a-d739-redrow/consonance/src-tauri';
const OUT = 'C:/consonance-scratch/a-d739-redrow-evidence/mutant-out';
const CARGO = 'C:/Users/nname/.cargo/bin/cargo.exe';
fs.mkdirSync(OUT, { recursive: true });
const orig = fs.readFileSync(SRC, 'utf8');
const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');
const origSha = sha(orig);

const ARM = 'DigestVerdict::Refuse(msg) => {\n                if third_place {\n';
const RET = '                    return Ok(CallToolResult::success(vec![Content::text(format!("{msg}\\n\\n{THIRD_PLACE_NOT_ECHOED}"))]));\n';
const FIXED = '                    self.digest_audit(THIRD_PLACE_DIGEST_REFUSED.to_string());\n' + RET;
const OTHER_PUSH = '                board_push(&self.board, BoardEntry {\n                    pane: "chair".to_string(),\n                    role: "committee".to_string(),\n                    text: refused_digest_row(&who, &text),\n                    ts: now_ms(),\n                    ts_source: crate::TsSource::Push,\n                });\n';

const mutants = [
  ['M1 the Third Place branch falls through (no return)', FIXED, '                    self.digest_audit(THIRD_PLACE_DIGEST_REFUSED.to_string());\n'],
  ['M2 the Third Place branch never taken', ARM, 'DigestVerdict::Refuse(msg) => {\n                if false && third_place {\n'],
  ['M3 the branch posts the ring (refused_digest_row) in place of the fixed line', FIXED, '                    self.digest_audit(refused_digest_row(&who, &text));\n' + RET],
  ['M4 the fixed line dropped', FIXED, RET],
  ['M5 every seat takes the Third Place branch', ARM, 'DigestVerdict::Refuse(msg) => {\n                if true || third_place {\n'],
  ['M6 another seat\'s attempt no longer kept on the board', OTHER_PUSH, ''],
];

const results = [];
try {
  for (const [name, from, to] of mutants) {
    const n = orig.split(from).length - 1;
    if (n !== 1) { results.push(`${name}: ANCHOR FOUND ${n} TIMES, not run`); continue; }
    fs.writeFileSync(SRC, orig.replace(from, to));
    const r = spawnSync(CARGO, ['test', '--bin', 'consonance', 'd476_review_c_tests'], { cwd: CWD, encoding: 'utf8', maxBuffer: 1 << 28 });
    const log = (r.stdout || '') + (r.stderr || '');
    const tag = name.split(' ')[0];
    fs.writeFileSync(`${OUT}/${tag}.out`, log);
    const summary = (log.match(/test result: .*/) || ['(no test result line: compile error?)'])[0];
    const failed = (log.match(/^test .* FAILED$/gm) || []).map((l) => l.replace(/^test mcp::d476_review_c_tests::/, '').replace(/ \.\.\. FAILED$/, ''));
    const caught = r.status !== 0 && /test result: FAILED/.test(log);
    results.push(`${name}: ${caught ? 'CAUGHT' : (/error\[/.test(log) ? 'COMPILE ERROR' : 'SURVIVED')} (exit ${r.status}) ${summary} by ${failed.join(', ') || '-'}`);
    fs.writeFileSync(SRC, orig);
  }
} finally {
  fs.writeFileSync(SRC, orig);
}
const back = sha(fs.readFileSync(SRC, 'utf8'));
results.push(`restored: ${back === origSha ? 'byte-equal' : 'DIFFERS'} sha256 ${back}`);
console.log(results.join('\n'));
