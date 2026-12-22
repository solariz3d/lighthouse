// E d729: board-room proof run. Phase 1: the mutant (the room's throttle reset disabled), phase 2: the fix. Boards counted around both.
const fs = require('fs'), cp = require('child_process'), path = require('path'), os = require('os');
const HOME = 'C:/consonance-scratch/e-d729', WT = HOME + '/wt/consonance/src-tauri', SRC = WT + '/src/mcp.rs';
const BOARDS = ['C:/Consonance/data/board.jsonl', path.join(os.homedir(), '.consonance', 'board.jsonl')];
const SIGS = ['NEXT: Harmonia lands it', '"text":"register_graph: L370 ok"', 'visit_third_place REFUSED', 'zz-board-room-probe', 'register_graph REFUSED'];
const log = [];
const say = (s) => { log.push(s); fs.writeFileSync(HOME + '/run.summary', log.join('\n') + '\n'); };
function counts(tag) {
  for (const b of BOARDS) {
    const t = fs.existsSync(b) ? fs.readFileSync(b, 'utf8') : '';
    say(`${tag} ${b}: lines=${t.split('\n').length - 1} ` + SIGS.map((s) => `[${s}]=${t.split(s).length - 1}`).join(' '));
  }
}
function cargo(label) {
  const env = { ...process.env, CARGO_TARGET_DIR: HOME + '/target', CONSONANCE_SCRATCH: HOME + '/tmp' };
  const t0 = Date.now();
  const r = cp.spawnSync(path.join(os.homedir(), '.cargo/bin/cargo.exe'), ['test', '--bin', 'consonance', 'mcp::'], { cwd: WT, env, encoding: 'utf8', maxBuffer: 1 << 28 });
  fs.writeFileSync(`${HOME}/${label}.out`, (r.stdout || '') + '\n--- stderr ---\n' + (r.stderr || ''));
  const res = ((r.stdout || '').match(/^test result:.*$/gm) || []).join(' | ');
  const failed = ((r.stdout || '').match(/^test .* FAILED$/gm) || []).join(' ; ');
  say(`${label}: exit=${r.status} ${(Date.now() - t0) / 1000}s ${res} FAILED: ${failed || 'none'}`);
}
if (!fs.existsSync(HOME + '/target')) {
  const r = cp.spawnSync('robocopy', ['C:\\consonance-scratch\\.build\\E', 'C:\\consonance-scratch\\e-d729\\target', '/E', '/NFL', '/NDL', '/NJH', '/NP', '/MT:4'], { encoding: 'utf8' });
  say(`seed target from .build/E: robocopy exit=${r.status}`);
}
fs.mkdirSync(HOME + '/tmp', { recursive: true });
counts('before');
const fixed = fs.readFileSync(SRC, 'utf8');
const line = '            m.retain(|verb, _| !verbs.contains(verb));';
if (fixed.split(line).length !== 2) { say('mutation site not found once: stop'); process.exit(2); }
try {
  fs.writeFileSync(SRC, fixed.replace(line, '            let _ = (&m, &verbs); // MUTANT: the room does not open the refusal windows'));
  cargo('mutant');
} finally {
  fs.writeFileSync(SRC, fixed);
  say('restored mcp.rs: ' + (fs.readFileSync(SRC, 'utf8') === fixed));
}
cargo('fixed');
counts('after');
say('left in CONSONANCE_SCRATCH: ' + JSON.stringify(fs.readdirSync(HOME + '/tmp')));
