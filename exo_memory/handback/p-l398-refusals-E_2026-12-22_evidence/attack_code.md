# Read of tier-gate.js (E's two refusals): ways past, and false refusals

Judged: worktree C:/consonance-scratch/e-l398-refusals, base bb6badbb8 plus its uncommitted diff.
CONFIRMED = I called the exported pure functions (or `packetsInCommit`, read-only) with `node -e`. REASONED = read only.
"new" = `prior: null`, name dated 2026-12-22, unless said. No whole-hook run. Paths are `consonance/hooks/tier-gate.js:<line>`.
Bugs in the new code are marked NEW; holes that were there before and also let the new rules be passed are marked OLD.

## A. Ways past, ranked

A1. NEW, CONFIRMED. tier-gate.js:438 (with :420). A second landing that reuses the first one's land number.
  Input: `packet_l400_land_2026-12-22.md` and `p-l400-land-R_2026-12-22.md` exist; write a new `packet_l400_land_2026-12-23.md`, no line.
  Answers: allow, "its own landing is in". Should: deny. The own-hand-back pattern drops the date, so the first landing's hand-back
  reads as the new packet's own. The next day's landing gets this name naturally. (Without the hand-back it is denied by the sibling.)
  Smallest fix: skip this allow when an unnamed sibling packet of the same lap has the same own-pattern.

A2. NEW, CONFIRMED. tier-gate.js:61. A category made only of separators.
  Input: `TIER: prove it (,) — ...`; also `(/)`, `(+)`, `(and)`. Answers: allow, prove it. Should: deny, nothing is named.
  `split().filter(Boolean)` is empty and `[].every()` is true. Fix: require at least one part.

A3. NEW, CONFIRMED. tier-gate.js:224-231. The Amended TIER line is never checked for a name.
  Input: a NEW packet with `TIER: check it` on top and, in the same write, `## Amended` / one sentence / `TIER: prove it — ...`, or
  `prove it (removing code)`. Answers: allow, prove it, full suite and mutants included. A raise after a miss is an old rule and :202
  advertises it, so unnamed may be meant; but nothing requires a miss, and a WRONG name passes too.
  Fix, if not meant: refuse a non-null category that fails namesCategory; refuse an unnamed raise when prior is null.

A4. NEW, CONFIRMED. tier-gate.js:445. An edit to a packet of the same lap skips the sibling check.
  (a) Write `packet_l400_land2_...` titled "# draft", then Edit the title to Harmonia. (b) Write it with a good MID-LAP LANDING line, then
  Edit the line out. Both answer allow while no landing hand-back is in. Should: deny. The first commit still catches both (prior is
  null at HEAD), unless the earlier form was committed first.
  Fix: treat as already admitted only if the prior was itself a landing packet and had no good line.

A5. NEW, CONFIRMED. tier-gate.js:392, :398. The landing is recognised by name and first line only.
  `packet_l400_landing2_`, `packet_l400_land-2_`, `packet_l400_reland_`, or a first line without "Harmonia"/"the lander" (also a
  front-matter or comment first line): allow, "not a landing packet". An earlier landing missed this way is not counted as a sibling
  either. Mostly the stated limit ("where it cannot know"), but `p-l388-reland-Q_2026-12-16.md` shows "reland" is a name in use.

A6. OLD, CONFIRMED in part. The commit path, tier-gate.js:496-517. Matters for a packet made by a shell, which Write never saw.
  - `git add <packet> && git commit -m x`: `packetsInCommit` returns [] (the add has not run when the hook does). The commonest form.
  - `git --no-pager commit`, `git.exe commit`, `git -c user.name="A B" commit`: the regex at :502 does not match.
  - REASONED: `git commit -a` (tracked, unstaged); a folder as the pathspec; a bare `packet_x.md` after `cd exo_memory/loop`
    (:509 filters before it resolves); a path after a `;` or `&&` inside a quoted message (:498).
  - REASONED: one staged DELETION of any packet makes `git show :<path>` throw (:514), so every packet in that commit is allowed (:597).

A7. OLD, CONFIRMED. tier-gate.js:186, :178. A name with an early date skips the whole tier rule, even when new.
  `packet_x_2026-12-01.md`, or honestly `packet_x_after_2026-11-30_2026-12-22.md` (the FIRST date is read): allow. This makes the
  comment at :54 ("a new packet is judged whatever date its name carries") untrue. Fix: `&& prior !== null` at :186.

A8. OLD/NEW, small.
  - CONFIRMED :188. A name dated 12-02 to 12-21 with an empty file already there (prior "") is judged by the old rule.
  - CONFIRMED :194. A fenced `TIER: check it` example above the real `TIER: prove it` line is the one read.
  - REASONED :485. An Edit that creates a file (missing file) gives null text: allow-unread, all rules.
  - REASONED :611. When lap-open.js cannot load, the landing rule is off too; the note printed names only the LAP gate.
  - By design: `prove it (gate)` on work that touches no gate is allowed; nothing compares the name with the body.

## B. False refusals and changed answers, ranked

B1. NEW, CONFIRMED (decide), REASONED (commit). tier-gate.js:188 and :431. An older packet not yet committed.
  Input: `packet_x_2026-12-21.md`, written on 12-21 as `TIER: prove it — seen at once: no; ...`, first committed on or after 12-22.
  At HEAD it is absent, so prior is null (:512) and it is judged as new: deny. Same for a `git mv` of an old packet, and for an old
  land2 packet. Breaks "older packets are not re-judged". Over the 178 packets dated 12-02 to 12-21, 125 pass with a prior and
  76 of those 125 are refused with prior null. The room checkout on L has none uncommitted now; branches and D were not checked.
  Fix: in the commit path, judge by the name's date alone (leave prior undefined for these two rules).

B2. NEW, CONFIRMED. tier-gate.js:436, :446. A landing that did not land counts as the lap's landing.
  Only the hand-back's FILE NAME is read. A red or HOLD hand-back (nothing merged) makes the retry's packet refused, "has already had a
  landing". Real case: `p-l397-land-R_2026-12-21.md` began as a HOLD ("nothing was merged into main and nothing was pushed"). A sibling
  packet that was written and never run counts the same way (:445). The line it asks for (who needs what early) does not describe a
  retry. Fix: say in the refusal that a retry may name itself on that line, or read the hand-back's VERDICT.

B3. NEW, CONFIRMED. tier-gate.js:202 against :239-243. The advice loops for src/core/ work.
  `prove it (src/core/)`, body "remove dead code in src/core/old.js", seen at once: no -> refused, "Write it as check it". As check it
  -> refused, "touches a prove-it area: src/core/. Raise it to prove it, naming (one of ...)". No list name is true for it. The other
  way out, TOUCHES, refuses an honest "seen at once: no, ..." (NOT_A_REASON, :100). So the author must write an untrue name or reason.
  Removing an export button (title word "export") also bounces from check it, though there `export` is at least on the list.
  Fix: let `core` be named, or accept a TOUCHES line saying "removes code only".

B4. NEW, CONFIRMED. tier-gate.js:438, :419-422. The hand-back's number must match the packet's exactly.
  `packet_l400_land_...` with hand-back `p-l400-land1-R` (or land1 with `land-R`): the lap's FIRST landing packet is refused, on commit
  and on any later edit. L397 really had one landing packet and both `p-l397-land-R` and `p-l397-land1-R`.
  Also :449's last advice then fails: with the MID-LAP line added to L397's packet, a land2 is still refused, by `p-l397-land1-r`.
  Fix: treat an absent number and 1 as the same (this widens A1, so fix A1 with it).

B5. NEW, CONFIRMED. tier-gate.js:58-61. Honest names refused.
  `hook`, `a hook or gate` (the gate's own area name, :95), `install, push, or release`, `gate; install`, `gate & push`, `stored-data`,
  `data deletes`, `src/export/`. `export (svg)` gets "not in the form". The room wrote `(hooks)` twice and `(a hook)` once in December.
  The first advice given is "write it as check it", wrong for all of these. Fix: accept hook(s), split on `or`, `;`, `&`.

B6. NEW, CONFIRMED. tier-gate.js:395. Honest MID-LAP LANDING lines refused.
  "... on origin/main, because ...", "... on main now, because ...", "... on main; because ...", and a line wrapped before "on main".
  The refusal shows the form, so one retry fixes it.

B7. NEW, CONFIRMED. A protection the old rule gave is gone: tier-gate.js:204 with AREAS :85-96.
  A "no" used to force prove it. Now `check it — seen at once: no` is allowed for "change the geometry of the roof", "delete the stored
  data of old tracks", "fix the concurrency of the writer": AREAS has no row for geometry, deletes, concurrency or stored data in
  general. Allowing check it with a "no" is asked for; that it is silent on four of the ten list names is the side effect.
  Fix: refuse check it with a "no" when the title carries one of those words.

B8. Texts. CONFIRMED: :449 cites `consonance/GATES.md, "The packet gate"`; no such section exists in the worktree. Header lines :14-17
  still state the old rule ("a no in either answer is prove it").

## Sound
- Old path: HEAD's `decide` and the new one, on all 343 packets in the worktree with their text as prior: 0 answers changed (CONFIRMED).
- One old-path loosening: `prove it (deletes)` with yes/yes on an old packet was refused, now allowed (CONFIRMED now, REASONED before).
- Amended for old packets (:230), review net, heavy checks: logic unchanged by the diff (REASONED). decideLap and decideSplit untouched.
- Under-tiering: the test is unchanged, only the advice text (REASONED).
- Undated packets are judged as new even when they exist; the room has none (CONFIRMED).
- A good MID-LAP LANDING line passes, the bare placeholder is refused, a plain land2 is refused, and a first landing committed after a
  named second is allowed (CONFIRMED).
- lapLine: a null lap makes decideLanding allow, but decideLap has already refused that packet (REASONED).
