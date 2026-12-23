// E d729 controls: C1 the room leaves DIRS unset (rows must land on the default board, here a fake USERPROFILE); C2 one test drops its room (the pin must name it).
const fs = require('fs'), cp = require('child_process'), path = require('path');
const HOME = 'C:/consonance-scratch/e-d729', WT = HOME + '/wt/consonance/src-tauri', SRC = WT + '/src/mcp.rs', FAKE = HOME + '/fakehome';
const log = [];
const say = (s) => { log.push(s); fs.writeFileSync(HOME + '/ctl.summary', log.join('\n') + '\n'); };
const fb = () => { const f = FAKE + '/.consonance/board.jsonl'; return fs.existsSync(f) ? fs.readFileSync(f, 'utf8').split('\n').length - 1 : 0; };
function cargo(label) {
  const env = { ...process.env, CARGO_TARGET_DIR: HOME + '/target', CONSONANCE_SCRATCH: HOME + '/tmp', USERPROFILE: FAKE,
    CARGO_HOME: 'C:/Users/nname/.cargo', RUSTUP_HOME: 'C:/Users/nname/.rustup' };
  const r = cp.spawnSync('C:/Users/nname/.cargo/bin/cargo.exe', ['test', '--bin', 'consonance', 'mcp::'], { cwd: WT, env, encoding: 'utf8', maxBuffer: 1 << 28 });
  fs.writeFileSync(`${HOME}/${label}.out`, (r.stdout || '') + '\n--- stderr ---\n' + (r.stderr || ''));
  const res = ((r.stdout || '').match(/^test result:.*$/gm) || []).join(' | ');
  const failed = ((r.stdout || '').match(/^test .* FAILED$/gm) || []).join(' ; ');
  say(`${label}: exit=${r.status} ${res} FAILED: ${failed || 'none'}`);
}
fs.mkdirSync(FAKE, { recursive: true });
const fixed = fs.readFileSync(SRC, 'utf8');
const muts = [
  ['c1-room-off', '        *crate::DIRS.lock().unwrap_or_else(|e| e.into_inner()) = Some(crate::Dirs {', '        let _ = Some::<crate::Dirs>(crate::Dirs {'],
  ['c2-pin', '    fn visit_third_place_refuses_work_and_posts_no_words() {\n        let _room = BoardRoom::take();\n', '    fn visit_third_place_refuses_work_and_posts_no_words() {\n'],
];
try {
  for (const [label, a, b] of muts) {
    if (fixed.split(a).length !== 2) { say(label + ': site not found once, skipped'); continue; }
    const before = fb();
    fs.writeFileSync(SRC, fixed.replace(a, b));
    cargo(label);
    say(`${label}: fake default board lines ${before} -> ${fb()}`);
  }
} finally {
  fs.writeFileSync(SRC, fixed);
  say('restored mcp.rs: ' + (fs.readFileSync(SRC, 'utf8') === fixed));
}
say('left in CONSONANCE_SCRATCH: ' + JSON.stringify(fs.readdirSync(HOME + '/tmp')));
