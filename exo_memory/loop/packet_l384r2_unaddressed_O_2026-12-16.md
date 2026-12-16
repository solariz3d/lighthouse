# Packet: L384 round 2, node unaddressed (pane O): the empty-target patch its test pins
LAP: L384 — round 2 (ledger L385), a standing red folded in at his word
TIER: check it — seen at once: yes; cheap to undo: yes

Written by the librarian seat. HIS 03:2x 12-16: "you dont need to always ask me to say yes to the obvious path ... not for the technical shit that you can figure out yourself. Such as just putting it into round 2". Base: origin/main c3ddc4a21. Rule: fix what the guard guards; a test changes only where it is shown wrong against the code it pins, and never loses its bar. Hand-back under exo_memory/handback/, then hand_on. The full cargo set runs once at Harmonia's landing, not here.

Branch from P's resume-field tip once P hands on (P's item 2 touches raise_pull), not from c3ddc4a21.
consonance/tools/targetless-pull.test.js rows 4-7 (written at c064a8d30, 09-08) pin a patch that is not in the code: `pub const UNADDRESSED: &str` beside `PullRequest` in mcp.rs; `raise_pull` stops `target.unwrap_or_default()`; `raise_from_forming` (main.rs) names its pull with `mcp::UNADDRESSED`, not `String::new()`; no live PullRequest with a bare empty target (the test finds main.rs:12480). Build it so all 7 rows pass, and make every reader of an empty target (`git grep -n 'target.is_empty()\|target == ""' consonance/src-tauri/src`) treat UNADDRESSED the same.
Proving: `node --test consonance/tools/targetless-pull.test.js` + `cargo build`.
