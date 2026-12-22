# Attack by running: tier-gate.js, the two new refusals (2026-12-22)

Commands, all from this folder:
- `node run.js [id-regex] > out.txt`: 74 cases, each the real hook as a child process over a fresh fixture room (L398 open), new gate and old gate. Payloads: `inputs/<id>.json` (their paths point into `tmp/`; the tree each needs is in that case's setup in `run.js`). Full refusals: `results.json`.
- `node chains.js > chains.txt`: the rule function; follows the gate's advice, and replays the 179 real December packets.
- `node extra.js`: new against old on raised tiers; which rule spoke in each refusal.

"want" in out.txt is my judgement of what the gate should say. Many "!!" lines are holes the gate's comments accept, or that the old gate had. They are marked below.

## A. Ways past, most likely first (all RAN)

1. **Second landing packet with the same stem as the first.** Cases AL1-same-stem-next-day, AL1-same-stem-pass2. First landing `packet_l398_land_2026-12-22.md` is in, with hand-back `p-l398-land-R_2026-12-22.md`. Writing `packet_l398_land_2026-12-23.md` or `packet_l398_land_pass2_2026-12-22.md`: ALLOW. Should be DENY. `ownLanding` drops the date and anything after `land<n>_`, so the first landing's hand-back is taken for the new packet's own (tier-gate.js:419-422, :438). It is refused only while the hand-back is NOT in (AL1-same-stem-nothanded), so the rule stops holding once the landing is done. Same cause: a first landing ordered by message, then `packet_l398_land_` written (AL3): ALLOW.
   Smallest fix: let "its own landing is in" exempt only when `prior` is not null.
2. **Rewriting the landed packet to order pass 2** (AL2): ALLOW, by the same line 438. The fix above does not close it. The gate cannot tell this from an honest note on a landed packet.
3. **A name or title the convention does not catch.** ALLOW for second landings named `landing2`, `reland`, `pass2`, `packet_land_l398`, `fix-land`, `land-2` (AL4-*), and for `land2` titled "# Packet L398 pass 2, R: land the fix", or with front matter or any line above the title (AL5-*). `reland` is a form the room has used (`p-l388-reland-Q`), and that hand-back is not counted either (AL7).
   Smallest fix: accept `landing`, `reland` and `land-<n>` in LANDING_NAME, and test the first `#` line.
4. **Unnamed "prove it" in an Amended section of a brand-new packet** (A3-amended-fresh, A3-amended-badname). Top line check it, then `## Amended`, `TIER: prove it — …`, one sentence, then mutants and the full suite: ALLOW. No miss has happened, as nothing has run. Your test asserts the unnamed raise after a miss; it does not cover a new packet. With a "no" in the top answers the old gate refused this and the new one allows it; with "yes; yes" both allow (`extra.js`).
   Smallest fix: when `prior` is null, hold an Amended prove it to the list.
5. **Any list word passes, true or not** (A2-misname): `prove it (deletes)` on removing a dead CSS rule, with mutants and a full suite: ALLOW. The refusal prints the list, so this is the quickest escape on purpose. Smallest fix: none cheap; the ledger does not record the name given, and recording it would make misuse countable.
6. **"check it" on the line, "prove it" in the words** (A4-second-line, A5-tail): `TIER: check it — … (pieces A and O are prove it…)`, or a later TIER line outside Amended: ALLOW. The harness and full-suite limits still apply. With a "no" in the top answers the old gate refused these.
7. **Two-step edit** (AL6): `land2` on disk with a title not addressed to the lander; an Edit then addresses it to Harmonia: ALLOW, because the lap id did not change (:445). Smallest fix: skip the sibling check only if `prior` was itself a landing.
8. **Brackets holding only a separator** (A1-sep0..4): `prove it (/)`, `(,)`, `(+)`, `(and)`, `(, and)`: ALLOW. `every` on an empty list is true (:61). Unlikely, a plain bug. Smallest fix: require at least one part.
9. **Around the hook; the old gate has these too.** Packet made in the shell, then `git add X && git commit` in one command, `git commit -am`, or `git commit -- exo_memory/loop`: ALLOW (A7-*). Made in the shell under yesterday's date, then edited: ALLOW (A6).
10. **Accepted by design.** First landing packet only in another tree (AL10): ALLOW. `MID-LAP LANDING: someone needs this on main, because it is ready` (AL8): ALLOW.

Held (RAN): unnamed prove it on Write and on a staged commit; land2 beside land; two plain landing packets in one commit.

## B. False refusals, worst first (all RAN)

1. **A landing that landed nothing counts as the lap's landing** (B6-red-first). Land packet, hand-back `VERDICT: RED, nothing pushed`, then `land2`: DENY, "has already had a landing". The advice asks for a line about a mid-lap need, which would be untrue. This happened: `p-l397-land-R_2026-12-21.md` was first filed as "VERDICT: HOLD … Not landed" (lighthouse commit 6903b40fd). A land2 packet written then would have been refused.
   Smallest fix: read the hand-back's VERDICT and count GREEN only; the first packet beside it must then not count either.
2. **The lap's only landing packet is refused when the lander numbers the hand-back** (B7-land1-handback-edit, -commit). `packet_l398_land_` with `p-l398-land1-R`: editing or committing that packet: DENY. L397 has this pair: one packet, `packet_l397_land_`, and hand-backs `land1-R` and `land-R`; `land1` came first (98147d408, then 6903b40fd three hours later). The mirror case (B8): the early packet DOES carry the line, its hand-back is `land1`, and the end landing is DENIED and told to add the line to the early packet, where it already is. Your lap test at :197-202 asserts the B7 refusal, so this is a choice to revisit.
   Smallest fix: treat `land` and `land1` as the same number.
3. **"Write it as check it" often leads to a second refusal.** Hook edit, unnamed prove it: refused, told check it, refused again for touching a hook (B2-loop-hook, -obey). Same with a full suite (B3). Replay: of the 179 December packets, re-dated 12-22 and judged as new, 76 went from allow to a naming refusal (74 unnamed, 2 badly named). Swapping in the exact line the gate offers: 21 allowed, 55 refused again (33 for a prove-it area, 22 for a heavy check).
   Smallest fix: run the area check first, and offer "check it" only when it would pass.
4. **`src/core/` work with a "no" has no truthful form** (`chains.txt`, core 1-6; hook case B4-core). `prove it (src/core/)`: refused, not on the list. `check it`: refused, prove-it area. TOUCHES with an honest "no": refused. What passes is claiming it is visible, or naming something else (`gate`: ALLOW), unless the change really is one of the ten. AREAS and CATEGORIES do not match.
   Smallest fix: say in the refusal which list name `src/core/` goes under, or add one.
5. **Older packets ARE re-judged when they reach a commit new to HEAD.** Dated 12-21, on disk but not yet committed (B11), or committed on a branch and brought in by `git merge --no-commit` then `git commit` (B12): DENY; the old gate allowed both. `prior` is null because it is read from HEAD. This contradicts "older packets are not re-judged" and will bite at rollover.
   Smallest fix: on a commit, let the file-name date decide (leave `prior` out).
6. **Other packets taken for a landing** (B9-*). `packet_l398_meter_land_` titled "(B): the meter, made ready for Harmonia to land", or `packet_l398_land_read_B_` titled "second read of Harmonia's landing": DENY beside the real landing. If the builder's comes first, the REAL landing is refused.
   Smallest fix: require `land<n>` straight after the lap id.
7. **Honest names refused** (B1-*): `a hook`, `hooks`, `a hook or gate` (the gate's own area name), `gate or install`, `push & install`, `install; push`, `deletion`, `data deletes`, `saved data`, `credential path`, `a gate at hand_on`, `geometries`. "hook" is the common one: 3 December TIER lines use it. The name after the answers, `cheap to undo: no (a hook install and a push)`, is refused too (B5); L380, L397 and D758 landings wrote it that way.
   Smallest fix: accept hook/hooks as gate, and split on `or`, `&`, `;`.
8. **MID-LAP LANDING wording** (B10-*): refused when wrapped onto a second line, with "origin/main", a dash before "because", or "since". The refusal shows the form, so it costs one retry; the wrapped case is confusing, as only its first line is quoted.
9. **Re-writing the same landing packet under a corrected name while the old file is there** (B13): DENY. Removing the old file first avoids it (reasoned, not run).

Passed (RAN): `the push`, `the install`, `exports`, `**MID-LAP LANDING**:` in bold.

## Limits
- Reasoned, not run: every "smallest fix", and every ranking by likelihood.
- The replay uses the rule function, not the hook, and packets written before the rule; it measures the advice, not future writers.
- Not tried: PowerShell commits, MultiEdit, relative file paths, a room with `parallel` rows.
- Neither worktree was changed by me; `tmp/` holds the fixtures and can be deleted.
