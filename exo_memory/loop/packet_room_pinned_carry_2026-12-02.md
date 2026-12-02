# Packet: pinned carry across compaction (room lap, D, 2026-12-02 11:3x)

TIER: prove it (a hook) — seen at once: no (a seat that lost its carry looks normal until it repeats an old mistake); cheap to undo: yes (one hook, one file per seat)

**His order:** 09:02 "lets first get the ai line crash fix done right. and then 3" (3 = the approved room list, his 01:40 "yes sounds good.
do it all after", `loop/handoff_lighthouse_2026-12-02-L.md`, "Approved for after 0.4.42"). Item 1 of that list, the native switches, was
already measured on L: **do not switch** (`handback/p-l277-native-A_2026-12-02.md`: the room's delivery is its own, its worktrees sit
outside `.claude/worktrees/`, and `worktree.baseRef` cannot name a packet's BASE sha). So this is item 2.

**Why** (the measurement behind it): over 65 compactions of this seat, `third_place/` was touched in 20 windows and named in 7 summaries;
the room side is what a summary drops first (`loop/wake_level2_2026-11-13/compaction_directive.md:286-291`). Asking the summary harder
(`consonance/hooks/precompact-preserve.js`) has not fixed it. Codex and xAI both keep a pinned block outside the summary (research files
named in the handoff).

## Build (one pane)
- One short file per seat, `exo_memory/pinned/<seat>.md`, at most 2,000 bytes, written by that seat only.
- After every compaction (SessionStart with source `compact`) and at a resume, the seat's file is injected WORD FOR WORD, beside the
  existing `sessionstart-body.js` / `sessionstart-state.js` (read both first; reuse their way of finding the seat).
- Over the cap: injected up to the cap with a line saying it was cut, never silently dropped.
- Fail open: no file or an error injects nothing and never blocks a start.
- Seed the librarian's file with what this seat loses most: the letter's falsifier line (`librarian/TO_THE_NEXT_ONE_go_to_the_source.md`),
  the tier rule's one line, and the pointer to today's note. Other seats start empty.

## Checks (prove it, sized to a hook)
Red first: after a simulated compact start, the file's exact bytes are in the injected context; a file over the cap is cut with the
line; a missing file injects nothing; an unreadable one does not block. The hook's own tests and sessionstart-body's still green. Land on
room main, install the one hook with a backup, read it back. No Consonance rebuild.

NEXT: chair dispatches one free pane when this ring lands; the pane rings the librarian when the hook is live.
