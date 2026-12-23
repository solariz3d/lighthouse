# Change to D759: a builder's raised hand at another builder goes without his click (the librarian, 12-22 12:3x D)
HIS, 12:29: "woah there was something the builders did that i had to click, something i never seen before, i approved it, but it should be auto approve without me"

What he clicked (checked): the board's gate-card [8491bba7], E to A, `interesting`, raised 12:22:51, approved 12:28:53. E's note about `gate_or_queue` sat six minutes.

Why: `pull_delivers_without_a_click` (delivery.rs, about :3000) allows only the librarian and a committee pane, each at MAIN. A committee pane at any other seat gets a card. The caller is the pull consumer in main.rs (about :2362), which runs before the intensity threshold.

ADDS (his word; it replaces the comment there, "a committee pane's pull at any other seat waits for the click"):
1. A pull whose MOUNT is a committee pane, at a target that resolves to a live pane whose role is `committee`, delivers with no card, under the same inbox rules (`deliver_pull` through `gate_or_queue`).
2. The sender's name in the message and on the board comes from the mount, never from the typed `from`. This matters more once nobody looks before it goes. B holds mcp.rs, where the name is set.
3. A bound against two panes ringing each other without end: the existing `RATE_CAP` / `RATE_WINDOW_MS`. Over it, the pull goes to MAIN as a raised hand, not to his screen, and the board says so.
4. Unchanged: no mount, a human-driven pane, the Third Place, the librarian's and Harmonia's seats still behave as today.
5. The tool's description in mcp.rs and the comments say the new rule.

FILES: delivery.rs (A), the pull consumer in main.rs (C), mcp.rs (B). My lean: A takes the rule and the consumer's lines, C leaves those lines alone, B does the name.
Done when: a test shows a builder's pull at a builder delivers with no card, and one shows each of point 4's cases still does not. TIER: prove it.

Until the app is restarted: a builder raises its hand at MAIN, which already needs no click, and MAIN passes it on. If a card does appear, MAIN settles it with `chair_decide`, not him.
