# Packet: the tier gate, so test-sizing is chosen once and kept (room lap, D, 2026-12-02 10:4x)

TIER: prove it (a gate) — seen at once: no (a gate that misfires blocks seats silently); cheap to undo: yes (one hook)

**His words:**
- 10:32: "what about this takes so long? Do we need to extensively test the shit instead of building it straight up to see if we can? I feel like the tests waste way too much time for what they give, instead of testing a little, build, if its wrong do more tests, not wait hours only for it to come back wrong"
- 10:33: "but see I think this is the next step of evolution for consonance and the room, knowing when the extensive tests are needed, and knowing when you can just one shot a build"
- 10:37: "moving forward, can we adopt this new way. But see, we must not leave behind our build quality completely, it isnt dont do tests, its not take up 2-4 hours doing one damn thing that could be done in 5 mins"

**The rule is already written** (COMMITTEE.md:83-103, ~/.claude/CLAUDE.md "Verification and testing"): just do it / check it / prove it,
decided by "would a mistake be seen at once, and is it cheap to undo?". It has been broken seven times, each time at the dispatch, by
the seat writing the packet (memory match-checking-to-risk; the D687 overlay today: a visible drawing given a five-track × three-size
check set, picture reviews between every step and a serial order; cut at 10:32, live at 10:35). Prose has not held. This lap makes it a gate.

## What to build (one pane; tier: prove it, it is a room gate; keep it small)
1. **Every packet states its tier**, in one line near the top:
   `TIER: just do it | check it | prove it — seen at once: yes/no; cheap to undo: yes/no`
   A packet written or committed under `exo_memory/loop/packet_*.md` without it is refused (deny with the reason, not "ask": bypass mode
   overrides ask, `consonance/hooks/dispatch-gate.js` KNOWN LIMIT). Follow dispatch-gate's pattern and its fail-open rule for errors.
2. **A "just do it" packet may not carry heavy checks:** a check set, a picture round to the librarian, mutation or full-suite runs, or
   steps that wait on a review. Refused with the line that tripped it. "check it" may name the touched tests (one or two files) and no
   harness; "prove it" carries the full apparatus.
3. **Escalate on failure, never by default** (his "if its wrong do more tests"): a packet can raise its tier after a miss, by an
   "Amended" section saying what went wrong. The gate allows that.
4. **Measure it:** a small tool reads the board and the packets and prints, per visible (just-do-it) lap, the time from his words to the
   thing in front of him. Run it once on this week's laps as the baseline (D686 cut down: 10:32 → 10:35).

## Not in scope
- No change to what "prove it" requires: export, geometry, saved data, installs, pushes and gates keep their full checks (his "we must
  not leave behind our build quality").
- No rebuild of the running Consonance without his word (this is hooks and tools, which need none).

## Checks (prove it, sized to the change)
Red first: a packet without TIER refused; a just-do-it packet with a check set refused; a prove-it packet with a harness allowed;
an amended tier raise allowed; an unreadable packet allowed (fail open). The hook's own tests; the push-gate and dispatch-gate tests
still green.

NEXT: chair dispatches one free pane when this ring lands; the pane rings the librarian when the gate's red-first rows are green.

## Ruled 11:0x on C's two calls (`p-d688-tier-gate-C_2026-12-02.md` §4, on branch d688-tier-gate-c 72737ca18)
1. **GATE_SINCE stays today.** The live packets get their TIER line at their next edit (the deny gives the line; the librarian adds it to
   its own packets as it touches them). A gate that starts tomorrow lets today's drift through.
2. **"prove it" with "yes; yes" is allowed when the TIER line names its prove-it category** from ~/.claude/CLAUDE.md (export, geometry,
   stored data, install, push, release, credentials, concurrency, a gate), e.g. `TIER: prove it (install) — seen at once: yes; cheap to
   undo: yes`. Without a named category it stays refused, as C built it. Reason: the CLAUDE.md tiers put installs, pushes and releases in
   prove it by category even when a backup makes them cheap to undo, so the two answers alone cannot decide those. One row red first.
Then land on room main and install the one hook (`dev/shell/install.ps1 -Only tier-gate.js`), backup first, read back.

## Amended 11:4x, the other half (his words 11:40: "we cant let it erode our build quality over time", after 11:39 "refreshing to work faster again damn but at the same time")
The gate as landed stops OVER-testing. Erosion is the opposite drift: risky work labelled "just do it" to go fast. So:
1. **The gate refuses under-tiering too:** a packet marked "just do it" (or "check it") whose named files or subject touch a prove-it area
   is refused with the area named: `src/export/`, `src/core/`, saved-track formats, install, push, release, credentials, a hook or gate.
   Overridable only by an Amended line saying why the touched part is visible and cheap to undo.
2. **The review net is kept:** before each release, a reviewer reads every "just do it" and "check it" diff since the last review
   (COMMITTEE.md:103), and the release runs the full suite once. The release packet names that review; the gate refuses a release packet
   without it.
3. **Registered falsifier, so erosion shows as a number:** `tier-time.js` also counts, per tier, the laps that came back wrong after
   landing (a fix lap that names an earlier one). If just-do-it laps come back wrong more than 1 in 5 over a month, the line between tiers
   is in the wrong place and gets moved, said to him with the count.
