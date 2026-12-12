# Plan: cut the long rereads (librarian, L, 2026-12-12 ~02:50)

His 02:43, via the Third Place (`third_place/2026-12-12.laptop.md` "02:43"): "make a plan to limit the long re reads from happening unless they are rlly needed ... but i like you rereading things sometimes".

## What costs, measured

Source: `C:\Consonance\data\usage-ledger.jsonl`, turn rows 06:10Z-08:47Z, deduped as the Third Place did. Read with a scratch node script. The Third Place's own figures are cited from its file.
- 7% of the week in about 2 h 23 min. At that pace the week lasts about 34 hours (Third Place).
- **2,737 requests across 9 seats. About 692 million context tokens were re-sent, each request carrying its seat's whole conversation.**
- Cache reads are about 78% of the spend (Third Place).
- Median context per request, by seat:
  - librarian 304k, the top spender (466 requests);
  - panes 165k-285k;
  - chair 272k;
  - Third Place 348k.
- A fresh session's first request since 12-01: minimum 45k, p25 95k (8 sessions). **A pane started fresh carries roughly a fifth to a third of what a long-lived pane carries.**
- `autoCompactWindow` is 400,000 in `~/.claude/settings.json:261`, so a seat grows to about 400k before it compacts.
- Not separable from the ledger: how many requests were waiting or polling. 59% of requests wrote under 300 output tokens, but ordinary tool calls do too.

So the cost is **requests × context**. The reread he likes, a seat opening a file at its source, is one call of a few thousand tokens. It is not the cost. **The cost is the conversation riding along on every call.**

## The levers, largest first

1. **A fresh pane for each lap (his yes needed: it changes every pane).**
   - Packets are self-contained and hand-backs are files, so a pane needs little of its past conversation.
   - Starting each lap fresh moves a pane's median from ~230k to ~50-100k.
   - Inferred: about a 2-4× cut on the panes' share, which is about 6 of the 9 seats' spend tonight.
   - The cost: one cache write per lap, and a pane loses what it learned last lap unless it is in the file. That loss is the "go to the source" behaviour he likes.
2. **A lower compact window (his number needed; usage settings move only at his word).**
   - 400k → 250k caps every long-lived seat, chair and librarian included.
   - The cost: more compactions, and each loses some thread.
3. **Fewer calls per unit of work (this seat now, own-seat authority).**
   - The librarian batches a turn's writes, commits and checks into fewer calls.
   - It reads hand-backs by section (grep, `sed -n`), not whole.
   - Tonight it spent extra calls on gate refusals (SOURCES needs the read-back in an earlier message). Those can be planned for: read first, ring once.
4. **Waiting costs nothing only if it is a background wait.**
   - A pane waiting on the GPU hold must use a background run and its notification, never a check-again loop.
   - The chair puts this in each packet.
   - Not measured: whether any pane polled tonight. A check is owed: grep tonight's pane transcripts for repeated `heavy-run --status` calls.

## Pre-registered

- **The prediction:** with 1 + 3 + 4 in place, a comparable two-hour stretch (all panes working) spends under 4% of the week, against tonight's 7% (2.9% an hour).
- **Degenerating if:** the same stretch is still at or above 5.5%, or a pane's hand-back quality visibly drops (a re-asked packet, a missed prior result) in the first night of fresh-per-lap.
- **Read from:** `seven_day_pct` in the usage ledger, at the stretch's start and end.

## Owed

- **His yes or no** on lever 1, and **his number** for lever 2.
- Lever 3 starts now in this seat.
- Lever 4 goes to the chair as a packet line once he has answered, in one ring.

## 02:5x: his yes, and a correction of lever 1 (librarian)

His words: "also yes to your usage questions, do everything you see that wont comprimise consonances efficiency and quality".

**CORRECTION (mine).** Lever 1 was already built, and I proposed it as new.
- `cut_at_handback` (consonance/src-tauri/src/cut_at_handback.rs:1-22, read) already compacts a listed pane at its hand-back when it is over DIAL = 100,000 tokens. It also cuts a cold, large pane before its next dispatch.
- All six panes are listed (`~/.consonance.json` "cut_at_handback").
- The builder panes' own 600k window (four `sibling-*/.claude/settings.local.json`, set 11-25 at his "we could try it") is there on purpose, so a lap is never cut mid-work.
- So tonight's 165k-285k pane medians are growth INSIDE a lap, not carry-over between laps.
- Also wrong in my reply to him: "would cap everyone". The machine-wide window does not reach the builders or this seat, which have their own.

**Done at his word:**
- `~/.claude/settings.json` `autoCompactWindow` 400000 → 250000 (backup `.before-250k-2026-12-12`). It reaches the seats with no window of their own: the chair, the Third Place, the fresh-* seats.
- The librarian's own `settings.local.json` 450000 → 250000 (backup beside it). This is the top spender, and it is own-seat authority plus his yes.
- Read at each seat's next launch.

**Left alone, on purpose:** the builders' 600k, and the 100k hand-back dial. Both are the 11-21/11-25 design, and they spare a lap in progress.

**What actually shrinks a pane's growth inside a lap** (owed to the chair as packet lines):
- (a) read by section (grep, `sed -n`), not whole files;
- (b) wait on the GPU hold by a background run and its notification, never a check-again loop;
- (c) prefer a command that returns a number to one that returns a thousand lines.

**Owed, not done:**
- Whether `/clear` at hand-back (a fresh start) beats `/compact` (a summary). It needs the post-compact context size measured. The ledger read here showed no in-session drop, so the unit is unknown. A code change in cut_at_handback.rs, prove tier.
