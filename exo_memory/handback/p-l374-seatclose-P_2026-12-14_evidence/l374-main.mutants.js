'use strict';
// L374 (pane P, D): the reopen, the awake check, the resume window, the test-log guard and the exit waiter (main.rs).
module.exports = { label: 'p-l374', repo: 'C:/consonance-scratch/p-l374', rel: 'consonance/src-tauri/src/main.rs', score: { cmd: 'C:/Users/nname/.cargo/bin/cargo.exe', args: ['test', '--bin', 'consonance', '--', 'l374_seat_close_tests', 'l370_fixed_seat_retire_tests', 'a_crash_still_resumes', 'the_existing_waiter_reports_the_exit'], cwd: 'consonance/src-tauri' },
  rows: [
    ['a reopen always resumes', 'fn reopen_resumes(transcript: &Path) -> bool {\n    transcript.exists()', 'fn reopen_resumes(transcript: &Path) -> bool {\n    let _ = transcript;\n    true'],
    ['a dead child is awake', 'in_map && !matches!(gate, pane_exit::ExitGate::Refuse(_))', 'in_map'],
    ['the log guard is case-sensitive', ".trim_end_matches('/').to_lowercase();", ".trim_end_matches('/').to_string();"],
    ['an old child\'s exit is the pane\'s exit', 'Some(e) if !Arc::ptr_eq(e, mine) => false,', 'Some(e) if false && !Arc::ptr_eq(e, mine) => false,'],
    ['the resume window is a second', 'const RESUME_CONFIRM: Duration = Duration::from_millis(3000);', 'const RESUME_CONFIRM: Duration = Duration::from_millis(1000);'],
    ['the plog guard never returns', '.unwrap_or_default();\n        if !live.is_empty() && plog_skips(&data_dir(), Path::new(&live)) {\n            return;', '.unwrap_or_default();\n        if !live.is_empty() && plog_skips(&data_dir(), Path::new(&live)) {\n            let _ = 0;'],
    ['pty-exit is sent for any child', '        if current {\n            let _ = app.emit("pty-exit", &pane_id);\n        }', '        let _ = current;\n        let _ = app.emit("pty-exit", &pane_id);'],
  ],
};
