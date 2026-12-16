# Packet: L384 round 2: the doubled resume and the pane's blank band, then one rebuild and one restart (2026-12-16, L)
LAP: L384 — round 2 (ledger L385): the resume double C's round 1 left BLOCKED, the blank band under the input, and a pane's raise to MAIN without the click; same lap, so one rebuild and one restart
TIER: check it — seen at once: yes; cheap to undo: yes

Written by the librarian seat. LAP.md's row says L384, the ledger says L385 (this seat's 01:0x correction: never name a lap before the ledger mints it). This is round 2 of the same lap, not a new lap: the lap's row already holds "no double on a resume (C)" and "rebuild and a full restart".

## His words
- 01:1x: "id like the UI to remain clean and the same size you know?"
- 02:4x, on holding tonight's restart for this: "yes i cann hold till it restarts, the me missing the chat when it goes away is only a minor cosmetic annoyance"
- 02:5x: "so fix it"

So round 1 lands and is pushed with NO rebuild or restart after it. Round 2 lands on top; then one rebuild and one full restart, announced to him first.

## Base
The pushed main after round 1's landing (Harmonia's ring gives the sha). Both build nodes branch from it: round 1 changed main.rs (P's spawn) and term.js (C's keptscreen). band-scout needs no base and can start at once.

## Nodes
### band-scout (pane A, root; read and try only, nothing in the repo; 30 min cap)
Brief: exo_memory/loop/brief_pane_band_2026-12-16-L.md, "Step 1". Cause (inferred from his two screenshots): in the classic renderer, Claude Code's live block at the bottom (spinner, tip, queued line, "esc to interrupt") is erased at turn end by cursor-up moves; the terminal does not scroll back down, so ~4 rows under the input stay blank.
1. Look up a Claude Code setting or env that keeps the classic input anchored (settings reference, changelog). If one exists, say it and stop.
2. Else, in scratch with xterm.js only, on a recorded pty stream of one Claude Code turn, try (a) a settle hook beside term.js:83 that scrolls the viewport by the trailing blank rows when scrollback exists, (b) a local shift that keeps Ink's relative cursor moves consistent. Name the one that keeps all three: input on the last content row after 5 turns; no yank while he has scrolled up mid-stream; Ink's next redraw not torn. Or say none does.
Hand-back: exo_memory/handback/p-l384-bandscout-A_2026-12-16.md, with the recorded stream's path in scratch.
Tests: none (no repo change).

### resume-field (pane P, root; Rust)
From C's round-1 hand-back (exo_memory/handback/p-l384-keptscreen-C_2026-12-16.md:25-31): every `pane-reopened` emit sends a bare id (main.rs:12123, :12228, :13515, :18688, line numbers at f3e4442ee; re-find on the base), though each spawn holds a `resume` bool just before it (:12116, :12221, :13504, :18682); `pty_reopen` returns `Result<(), String>` (:13363).
Do: the payload becomes `{ pane, resume }` at all four emits; `pty_reopen` returns the same bool. The automatic reopen's note "resuming the same session" (term.js, written at 'reopening') should be said only once the backend has decided (`reopen_resumes`): give the UI what it needs to say it at 'reopened'.
Proving row: a cargo test that each emit site sends `resume` matching the spawn's decision (fresh false, resume true).
Tests: the proving row and `cargo build` only. The full cargo set runs ONCE, at Harmonia's landing, not here too (HIS 02:5x: "i dont think the simple spacing fix needs to go through the whole extensive test suite"; one check per change). JS readers of `pane-reopened`: term.js only (C's node runs it).

### resume-field, item 2: a pane's raise to MAIN goes through without the click (same node P, same rebuild)
HIS 12-15 13:5x D: "It should be automatic"; 13:4x: "yes goes straight through" (librarian/2026-12-15.md:12-13; handoff_lighthouse_2026-12-15-D.md:36). HIS 02:5x 12-16 L: "lets build that for the restart, good thing i thought to mention it as i thought it was already built there on D". Not built on either machine: `pull_delivers_without_a_click` (main.rs:16593) passes only librarian→call_chair's row; its caller main.rs:22038; every other seat sits in gate pending for the Approve card (ui/term.js:143-151, gate_decide main.rs:16603).
Do: a committee pane's `raise_pull` whose resolved target is MAIN delivers without the click. Pane→pane pulls still wait (his narrowest reading; wider is his to ask). Keep the one-table rule the tests pin (main.rs:26409-26414: the destination comes from the address table, never a literal MAIN_SID): add or reuse a table row for it.
Proving rows: amend main.rs:26377 (today: every other seat to MAIN is refused) to: a committee pane to MAIN delivers; a committee pane to another pane waits; an unknown seat waits. Test messages in plain product voice: no quote or paraphrase of his words and no lap id in code, comments, test titles or the CHANGELOG (standing limit; this overrides the 12-15 note's "with his words").
Tests: those rows by filter + `cargo build`; the full cargo set runs once at the landing.

### intake-caps (pane B, root; Rust; added 03:1x at his word)
HIS 03:1x 12-16: "well what are the 2 failures fix those too before the restart". The two cargo reds every landing has called standing since 11-26 (handoff_lighthouse_2026-11-26-L.md:40, 147,663 B then):
- `intake_light_tests::light_the_librarian_intake_is_under_target_with_the_cards_and_the_room` (main.rs:11224): light 145,748 B against strict 141,832 B + 2,000 (Q's run, handback/p-l384-land-Q_2026-12-16.md:47). Needs ≥1,916 B off light.
- `intake_light_tests::light_the_librarian_worst_case_intake_is_under_145_000` (main.rs:11607): 151,459 B against 145,000 (:48). Needs ≥6,460 B off the worst case. That is over the 150,000 B CLAUDE.md cap (main.rs:9410), where the seat does not open.
What they guard: the librarian's FALLBACK intake, the one `librarian_intake()` (main.rs:11689) builds when the seat's core is absent (since L368 the live seat wakes on its ~10.7 KB core, :11691-11693). So the live seat is not over; the fallback is, and that is the path that must open when the core is missing.
What generates it: the fallback carries BOOT.md (45,226 B), LIBRARIAN.md (16,076 B) and every card whole, plus the notes window; the room grows, the caps stayed (LIGHT_NOTES_CAP 24,000 :10937, NEWEST_NOTE_RESERVE 8,000 :10943, NOTES_WITH_TAIL_CAP 28,000 :10950, PINNED_CAP 8,000 :10956).
Do: make both rows green by changing what the fallback carries, not the bars. The 145,000, the +2,000 and the 150,000 cap do not move (a bar raised to pass is a weakened test). BOOT.md is not trimmed for a test (the row at :11262 says so). The plain lever is the notes window in the light shelf: e.g. NOTES_WITH_TAIL_CAP and LIGHT_NOTES_CAP down by ~8 KB together (window plus tail is held by NOTES_WITH_TAIL_CAP, so lowering LIGHT_NOTES_CAP alone moves bytes into the tail and saves nothing in the worst case). Leave ≥2 KB of slack under each bar, so a week of room growth does not turn it red again; print each row's size before and after (the rows eprintln them). If the caps cannot do it without breaking another intake row, stop and say which.
Proving rows: the two rows themselves: `cargo test --bin consonance intake_light` and `cargo build`. The full cargo set runs once at Harmonia's landing.
Shares main.rs with P's node, at different lines (constants :10937-10956; P is at the pane-reopened emits and :16593); Harmonia merges both.

### The rest of the standing reds (added 03:2x, his word): three nodes, a packet each
HIS 03:2x: "you dont need to always ask me to say yes to the obvious path ... Such as just putting it into round 2". Each red Q's landing named (handback/p-l384-land-Q_2026-12-16.md §3) goes in:
- guards, pane A, root: exo_memory/loop/packet_l384r2_guards_A_2026-12-16.md
- unaddressed, pane O, after P's resume-field: exo_memory/loop/packet_l384r2_unaddressed_O_2026-12-16.md
- portable-paths, pane E, root: exo_memory/loop/packet_l384r2_portable_E_2026-12-16.md
Left out, with why: D's 12-14 list of 53 JS reds (handoff_lighthouse_2026-12-14-D.md:29) is wider than tonight's landing ran and would hold the restart for hours; its own lap after the restart.

### keptscreen-2 (pane C, sink; after both roots; term.js)
1. `onPaneReopened` takes `{ pane, resume }` (a bare id still works); a resume writes no kept block (Claude Code replays the session itself); a fresh start keeps round 1's one segment and one divider. Move the automatic reopen's kept-block write from 'reopening' to 'reopened' (C :31). ↻ uses `pty_reopen`'s bool.
2. The band, as the scout names it: method (a), "What C builds" steps 1-5 (exo_memory/handback/p-l384-bandscout-A_2026-12-16.md:15-26).
   **His standard (03:0x 12-16, verbatim): "it should never do that, and always remain how the panes should look with properly formated input box at the bottom, so we must figure that out".** So the bar is not "less band": on every seat (Main included), whenever he is not scrolled up, the input box sits on the pane's last rows, never above a blank band and never below the pane's edge. The trigger was Main's pane at 02:59 showing no input box at all while the seat sat idle (transcript turn end 08:58:22Z; classic renderer, instances/main/.claude/settings.local.json:14). Also handle a view left up in scrollback that he did not put there: on focus or a click into the pane, and at each turn end when `own` was true, the view returns to `baseY - p.band`. If the build finds a case it cannot hold, say which case and stop; do not ship a partial pin as done.
Proving rows in consonance/ui/pane-reopen.test.js: a resume leaves no kept block and no divider; a fresh start leaves one; the band rows the scout's method gives.
Tests: `node consonance/ui/pane-reopen.test.js` (C's round-1 varied run of the 14 term.js readers had 3 standing reds, hand-back :44-46; Harmonia runs those at the landing).

## After the sink
Harmonia lands: merge, the full cargo set once (for P's Rust; the band is JS and needs none of it) + the JS that reads term.js, credential scan, push through push-gate, ring the librarian. The librarian reads the landing, then announces the rebuild and full restart to him (his word for a full restart: 01:0x). After the restart, his look: scroll up in a pane after a ↻ (one kept segment), a resume (no double), and five turns (no band), each seat's input box at the pane's bottom, Main's included.
