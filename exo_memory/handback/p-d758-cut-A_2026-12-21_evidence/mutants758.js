// The mutant strings for mut758.js. R2 and R6 are B's (mut4.js:21-24, :37-40), copied verbatim. S* are on what the
// seat spawns keep after 4a; L* on the close after 4b; J* on ui/leave.js (run by leave.test.js).
'use strict';
const LEAVE_JS = 'consonance/ui/leave.js';
const LEAVE_TEST = 'consonance/ui/leave.test.js';
module.exports = [
  // ── the control: the same filter on the unmutated tree; it must PASS, or every "killed" below is unread ──
  { id: 'C0', name: 'control: no mutation (the filter must be green)',
    from: 'fn spawn_claude_pane(app: AppHandle, pane_id: String, cwd: String, resume: bool, skip_perms: bool) -> Result<PtySession, String> {\n',
    to: 'fn spawn_claude_pane(app: AppHandle, pane_id: String, cwd: String, resume: bool, skip_perms: bool) -> Result<PtySession, String> {\n' },
  { id: 'C1', name: 'control: no mutation in leave.js (leave.test.js must be green)', file: LEAVE_JS, js: LEAVE_TEST,
    from: "    if (p.phase === 'result' || p.phase === 'publishing') return result(p);\n",
    to: "    if (p.phase === 'result' || p.phase === 'publishing') return result(p);\n" },
  // ── piece 3: B's two survivors ──
  { id: 'R2', name: 'the stamp is written in place, not temp-then-rename',
    from: '    sync_launch::write_json_atomic(&data.join(LAUNCH_STAMP_FILE), &serde_json::json!({ "at": at, "pid": pid }))\n',
    to: '    std::fs::write(data.join(LAUNCH_STAMP_FILE), serde_json::to_string_pretty(&serde_json::json!({ "at": at, "pid": pid })).unwrap()).map_err(|e| e.to_string()) // MUTANT-R2\n' },
  { id: 'R6', name: 'the launch starts the waiter BEFORE its verdict (outside the row\'s region), name split',
    from: '            launch_stamp_at_launch();\n            // L052: FILL',
    to: '            launch_stamp_at_launch();\n            if let Some(w) = repo_root().map(|r| r.join("dev").join(concat!("stick-", "waiter", ".js"))) { let _ = std::process::Command::new("node").arg(&w).spawn(); } // MUTANT-R6\n            // L052: FILL' },
  // ── 4a: what the seat spawns keep ──
  { id: 'S1', name: 'spawn_main no longer writes the seat its CLAUDE.md',
    from: '    // the room is refreshed into CLAUDE.md each launch; --resume continues the same conversation\n    let _ = fs::write(PathBuf::from(&cwd).join("CLAUDE.md"), intake);\n',
    to: '    let _ = intake; // MUTANT-S1\n' },
  { id: 'S2', name: 'the librarian never resumes its transcript',
    from: '    retire_on_spawn(LIBRARIAN_SID, &cwd); // L368 piece 2, as in spawn_third_place\n    let resume = transcript.exists();\n',
    to: '    retire_on_spawn(LIBRARIAN_SID, &cwd); // L368 piece 2, as in spawn_third_place\n    let resume = false; // MUTANT-S2\n' },
  { id: 'S3', name: 'the third place no longer reads its retire marker',
    from: '    retire_on_spawn(THIRD_PLACE_SID, &cwd);\n    let resume = transcript.exists();\n',
    to: '    // MUTANT-S3\n    let resume = transcript.exists();\n' },
  { id: 'S4', name: 'the spawn funnel withholds every seat again, in a new form (no SEATS_WITHHELD)',
    from: 'fn spawn_claude_pane(app: AppHandle, pane_id: String, cwd: String, resume: bool, skip_perms: bool) -> Result<PtySession, String> {\n',
    to: 'fn spawn_claude_pane(app: AppHandle, pane_id: String, cwd: String, resume: bool, skip_perms: bool) -> Result<PtySession, String> {\n    if !pane_id.is_empty() { return Err("MUTANT-S4 withheld".into()); }\n' },
  { id: 'S5', name: 'the third place no longer writes its CLAUDE.md',
    from: '    let _ = fs::write(PathBuf::from(&cwd).join("CLAUDE.md"), intake);\n    // L368 piece 2: a retired seat wakes fresh on its fixed id',
    to: '    let _ = intake; // MUTANT-S5\n    // L368 piece 2: a retired seat wakes fresh on its fixed id' },
  // ── 4b: the close ──
  { id: 'L1', name: 'the shutdown join exits a close it did not start',
    from: '                exit_after.set(false);\n', to: '                exit_after.set(true); // MUTANT-L1\n' },
  { id: 'L2', name: 'the shutdown join is cut at the shutdown\'s own bound',
    from: '                let bound = LeaveBounds::NORMAL.worst_case();\n', to: '                let bound = LeaveBounds::SHUTDOWN.worst_case(); // MUTANT-L2\n' },
  { id: 'L3', name: 'the worst case drops the publish term',
    from: '            + self.publish.unwrap_or(Duration::ZERO)\n', to: '            + Duration::ZERO // MUTANT-L3\n' },
  { id: 'L4', name: 'the worst case drops the seat wait',
    from: '            + SEAT_TEARDOWN_POLL * self.seat_polls\n', to: '            // MUTANT-L4\n' },
  { id: 'L5', name: 'a second close request says nothing',
    from: '            let _ = app.emit("leave", serde_json::json!({ "phase": "busy" }));\n', to: '            // MUTANT-L5\n' },
  { id: 'L6', name: 'the unattended shutdown Leave would publish',
    from: 'publish: None, label: "shutdown" };', to: 'publish: Some(LEAVE_PUBLISH_TIMEOUT), label: "shutdown" }; // MUTANT-L6' },
  { id: 'L7', name: 'a second close request starts a second Leave',
    from: '            let _ = app.emit("leave", serde_json::json!({ "phase": "busy" }));\n',
    to: '            let app = app.clone(); std::thread::spawn(move || leave_run(&app, LeaveBounds::NORMAL)); // MUTANT-L7\n' },
  // ── 4b: ui/leave.js ──
  { id: 'J1', name: 'the stick\'s save screen comes back on "saving"', file: LEAVE_JS, js: LEAVE_TEST,
    from: "    if (p.phase === 'result' || p.phase === 'publishing') return result(p);\n",
    to: "    if (p.phase === 'saving') { root.hidden = false; body.innerHTML = '<h2>Saving to the stick</h2><p id=\"leave-note\"></p>'; return; } // MUTANT-J1\n    if (p.phase === 'result' || p.phase === 'publishing') return result(p);\n" },
  { id: 'J2', name: 'a result offers a Close button again', file: LEAVE_JS, js: LEAVE_TEST,
    from: '      ${publishing}${publishHtml(p.publish)}\n',
    to: '      ${publishing}${publishHtml(p.publish)}<button id="leave-close">Close Consonance</button>\n' },
  { id: 'J3', name: 'a second close says nothing in the panel', file: LEAVE_JS, js: LEAVE_TEST,
    from: "    if (p.phase === 'busy') return note('Consonance is already closing: the seats are ending.');\n", to: '    // MUTANT-J3\n' },
];
