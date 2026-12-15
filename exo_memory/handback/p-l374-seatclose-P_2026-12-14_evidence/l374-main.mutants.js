'use strict';
// L374 (pane P): the reopen, the awake check, the resume window, the test-log guard and the exit waiter (main.rs).
// Re-pointed at L378 (pane P, L): `repo` is the checkout this file sits in, and cargo is the one on PATH, so it runs on either
// machine. Rows 1, 4 and 7 now mutate main's 72ee3427e code (reopen_resumes(pane, cwd), replaced_child_from, the waiter's
// exit_of_replaced_child guard), which replaced this branch's own versions at the rebase; their tests are in retire_wiring_tests.
//   node consonance/tools/mutant-harness.js exo_memory/handback/p-l374-seatclose-P_2026-12-14_evidence/l374-main.mutants.js [--audit]
const path = require('path');
module.exports = { label: 'p-l374-main', repo: path.resolve(__dirname, '..', '..', '..'), rel: 'consonance/src-tauri/src/main.rs', score: { cmd: 'cargo', args: ['test', '--bin', 'consonance', '--', 'l374_seat_close_tests', 'l370_fixed_seat_retire_tests', 'retire_wiring_tests', 'a_crash_still_resumes', 'the_existing_waiter_reports_the_exit'], cwd: 'consonance/src-tauri' },
  rows: [
    ['a reopen always resumes', 'fn reopen_resumes(pane: &str, cwd: &str) -> bool {\n    pane_jsonl(pane, cwd).exists()', 'fn reopen_resumes(pane: &str, cwd: &str) -> bool {\n    let _ = (pane, cwd);\n    true'],
    ['a dead child is awake', 'in_map && !matches!(gate, pane_exit::ExitGate::Refuse(_))', 'in_map'],
    ['the log guard is case-sensitive', ".trim_end_matches('/').to_lowercase();", ".trim_end_matches('/').to_string();"],
    ['an old child\'s exit is the pane\'s exit', 'restarting || matches!(held, Some(h) if h != pid)', 'restarting || false && matches!(held, Some(h) if h != pid)'],
    ['the resume window is a second', 'const RESUME_CONFIRM: Duration = Duration::from_millis(3000);', 'const RESUME_CONFIRM: Duration = Duration::from_millis(1000);'],
    ['the plog guard never returns', '.unwrap_or_default();\n        if !live.is_empty() && plog_skips(&data_dir(), Path::new(&live)) {\n            return;', '.unwrap_or_default();\n        if !live.is_empty() && plog_skips(&data_dir(), Path::new(&live)) {\n            let _ = 0;'],
    ['pty-exit is sent for any child', '        if !exit_of_replaced_child(&app, &pane_id, pid) {\n            if let Some(map)', '        if true || !exit_of_replaced_child(&app, &pane_id, pid) {\n            if let Some(map)'],
  ],
};
