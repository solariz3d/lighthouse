# Packet: L384 round 2, node guards (pane A, root): two guards whose pinned shape moved
LAP: L384 — round 2 (ledger L385), a standing red folded in at his word
TIER: check it — seen at once: yes; cheap to undo: yes

Written by the librarian seat. HIS 03:2x 12-16: "you dont need to always ask me to say yes to the obvious path ... not for the technical shit that you can figure out yourself. Such as just putting it into round 2". Base: origin/main c3ddc4a21. Rule: fix what the guard guards; a test changes only where it is shown wrong against the code it pins, and never loses its bar. Hand-back under exo_memory/handback/, then hand_on. The full cargo set runs once at Harmonia's landing, not here.

1. `every_chair_verb_authenticates` (consonance/src-tauri/tests/arch_test.rs:158): "5 chair verbs but 6 auth_chair calls". The sixth is `register_graph` (mcp.rs:1344 gates on `self.auth_chair`), a token-gated verb not named `chair_*`, so the declaration count (:170-176) misses it. Fix the count so every token-gated verb counts (register_graph included), verbs == auths still exact. Proving: `cargo test --test arch_test every_chair_verb_authenticates`.
2. consonance/ui/chain-indicator.test.js:456 "ADDRESS_TABLE still has exactly 2 rows" pins `assert_eq!(ADDRESS_TABLE.iter().filter(|r| r.verb == "call_chair").count(), 1` in main.rs; that assert is gone (main.rs:25699 counts only the librarian's call_chair row, :25935 the committee's). Put the exact one-holder assert back in main.rs's address-table tests. Proving: `node consonance/ui/chain-indicator.test.js`.
