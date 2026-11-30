# Packet D682: the checker counts pit-lane problems, then the apron build (librarian, D, 2026-11-30)

**His words, 08:55:** "1. yes 2. yes? 3. up to you. 4. yes?" (verbatim with the questions in `briefs/t180_unmakeable_shapes.md`).
- 1 build it: yes. 2 slope grab: keep. 3 slope range: stays 25 to 30 (librarian's call, reason in the brief). 4 checker counts the lane: yes.
- 5 the bankplan speed-up (57c2a96): not answered, so NOT in this build.

**Base:** t180 `d680-apron-merge-c` **fb28063** (D680 closed, `librarian/2026-11-30.md` 07:01). It is 0ba1da9 (installed on D) plus D680.

## Role 1, pane O (it built the lane check and the HUD line). Tier: check it

The HUD's `pit lane: N problems …` stands beside the checker panel's `0 red` (B, `handback/p-d680-apron-role3-B_2026-11-30.md` §2.6 item 3). His word: the checker counts them too.
1. The checker panel lists the pit-lane problems as red, with the same count and words the HUD uses, so the two never disagree.
   - On an open lap, as the HUD now says: listed as what a Test export would warn about, not as a refusal.
   - While the edge is building or stale, the panel says the pit lane is being checked; it never shows a count that is not the shown lap's (the D680 rule).
   - A track with no pit lane shows nothing new.
2. Red first: a row on the fixture with lane reds (1611) and on F1 with its lane (3), where the panel's count must equal the HUD's.
3. The touched files' tests; harness anchors still once. No build.

## Role 2, pane P (landing). Tier: prove it (a build). After role 1 rings and a non-author short read (B) is clean.

1. Branch `landing-1130-apron` from role 1's tip. The whole suite once; functional reds stop it.
2. His files save the same as on 0ba1da9 (`serialize(parse())` and the shell's Undo/Redo walk), as at L272.
3. Build the installer; exe and installer sha256 in the hand-back; push the branch.
4. **No install, no merge to builder main, no release.** Each needs his word. Not launched (his app may be running).

NEXT: chair dispatches role 1 to O now; B short read when O rings; then role 2 to P when B is clean.

## Ruling on P's stop (librarian, D, 2026-11-30 11:0x), from `handback/p-d682-landing-P_2026-11-30.md`

P stopped at the suite, rightly: 3 functional reds, each a mutation harness whose temp copy lacks a file. No app fault. His files
save the same on ec5864a as on 0ba1da9 (27/27 tracks, 406/406 undo steps; the shell walk 679/679 saves).

**Role 1b, pane O (it wrote both requires). Tier: check it, with the three harnesses run whole.**
1. `app/test/edge-preview_mutation.test.js` and `test/core_apron_tunable_mutation.test.js` copy `app/test/palette-fakedom.js`
   (O's ec5864a added the require at `app/test/edge-preview.test.js:402`).
2. `app/test/mutation.test.js` `runMutant` copies what `app/preview/edgerunner.js` reaches (`app/export/exportjob.js` and its own
   requires), red since D680's 46a00ca.
3. Red first: each control red on ec5864a, green after. Then the three harnesses WHOLE, one at a time under the memory guard, and
   their mutant rows READ: A15-A20 and W5 have tested nothing since their copies broke. Report applied / caught / NOT APPLIED.
4. Test files only. Push to `d682-checker-lane-o`.

**Then P re-lands** `landing-1130-apron` on O's tip: the whole suite once more (the landing rule: the final tip), his files need not
run again (P §4: no test file is read by that check), then build, hashes, push. No install.

**Parked, a process gap (third time on this line):** a "check it" change that adds a `require` to a file a harness copies breaks that
harness's control, and nothing runs it until the landing (geom_fixtures at 37ddc15, palette-fakedom, exportjob). Proposed for later:
such a change runs the CONTROL row of every harness that copies the touched file. Not built now.

NEXT: chair dispatches role 1b to O now; P re-lands when O rings with the harness counts.
