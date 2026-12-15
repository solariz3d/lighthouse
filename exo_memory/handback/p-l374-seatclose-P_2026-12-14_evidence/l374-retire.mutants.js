'use strict';
// L374 (pane P, D): retire::filed_after, the lap-close reading of lap.jsonl.
module.exports = { label: 'p-l374', repo: 'C:/consonance-scratch/p-l374', rel: 'consonance/src-tauri/src/retire.rs', score: { cmd: 'C:/Users/nname/.cargo/bin/cargo.exe', args: ['test', '--bin', 'consonance', '--', 'retire::', 'l374_seat_close_tests', 'l370_fixed_seat_retire_tests', 'harmonia'], cwd: 'consonance/src-tauri' },
  rows: [
    ['a filed row is read before it settles', 'if now_ms < filed_at.saturating_add(LAP_CLOSE_SETTLE_MS) {', 'if false && now_ms < filed_at.saturating_add(LAP_CLOSE_SETTLE_MS) {'],
    ['a later open lap does not hold the seat', 'if later_open {', 'if false && later_open {'],
    ['a filed or voided later lap still holds the seat', '*at > anchor && !closed.contains(l)', '*at > anchor'],
    ['an abandoned older lap holds the seat', '*at > anchor && !closed.contains(l)', '!closed.contains(l)'],
    ['a voided lap is not closed', 'is_filed(r) || r.get("stage").and_then(|v| v.as_str()) == Some("void") ||', 'is_filed(r) ||'],
    ['the anchor is the filing, not the filed lap\'s open', 'let anchor = first_open.get(lap.as_str()).copied().unwrap_or(filed_at);', 'let anchor = filed_at;'],
  ],
};
