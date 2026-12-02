# L274 hand-back, pane A (machine L, Opus 5.5): the builder CHANGELOG in its own plain voice

Packet: `exo_memory/loop/packet_t180_changelog_unquote_2026-12-02.md` (room bfc743c2), builder role 1 to 5. The chair's
dispatch was sent at 2026-12-02T06:18:22Z. Sources: the packet, read whole. The ruling his word gave is at
`briefs/lighthouse_the_room.md:590`; it is not copied here.

## 1. What was done (checked)

- **Branch `l274-changelog-plain`, commit `fd81ec2bdc2c3c6d99bee9b9acabaebde9389a49`**, on origin `main` 98ff3b0. It
  touches `CHANGELOG.md` only, 9 lines changed (+9 −9), and the CRLF endings are kept (`git diff --stat`: 18 lines).
  NOT pushed, and no release was touched.
- **The worktree is removed.** It was `C:\Users\zackn\Downloads\t180-wt-l274`; `git worktree list` no longer shows it.
  The branch lives in the builder checkout `C:\Users\zackn\Downloads\t180-track-builder`, local only.
- **The commit message carries none of his words.** It says what changed, names the seat, and ends with the two
  attribution lines.
- **The name check** (`namecheck.js` with `bare.txt`, 27 names) on the added lines: 0 hits.

## 2. How the file was read (checked, with one part delegated)

- **Lines 1 to 427 I read myself.** Lines 428 to 1361 went to three read-only readers (room-reader agents), 428–740,
  741–1050 and 1051–1361. Each was given the rule, not my picks, and asked for every candidate line and every quoted
  string. Each reported reading its whole range (313, 310 and 311 lines). I re-read every line they flagged as a
  possible word of his (565, 582, 586, 587, 692, 695, 711, 773, 913) before deciding.
- **Whole-file greps as a cross-check.**
  - `("`: 33 lines at 98ff3b0, 29 after the change. The four that went are :12, :16, :31 and :32; :32 held three.
  - Chat words and person words (tho, rlly, lol, kinda, ye, u, i think, he, his, him, the user's, the author, the
    keeper). Every hit that remains is generic or a symbol: "the user builds" (:1078, :1091, :1159), the author field
    of `ui_track.json` (:492, :518), "Apply stays the user's to press" (:558), and `u` as a variable (:686, :1099).

## 3. What came out, and the calls I made (checked against `app/` and `src/`; the calls are mine)

- **Class A, his words (6 places, on 6 lines).**
  - :12, :16, :31 and :32 lose their parenthesised quotes.
  - :13 loses a reported request, now stated as the reason.
  - :913 loses a quoted complaint; the sentence before it already says what happened.
  - :32's "the turns were … cluttered" is now "so a turn is less crowded", which keeps the why.
  - The :12 and :16 quotes are NOT app text, although `git grep` finds them in `app/` and `src/`: they sit in code
    comments that quote him (see 5).
- **Class B, him named as a person (5 places, on 3 lines).** These were not his words, so this is my call and C can
  reverse it.
  - :65 "the S he drew" became "a test S", and "his piece" became "that piece".
  - :229 "the user's Mach 6 lap" became "a Mach 6 lap", and "the hardest one the user drove" became "the hardest one on
    that lap".
  - :296 "at the author's judgment in the app" became "on a judgment made in the app".
- **Kept as app text (checked by `git grep`).**
  - "make it symmetrical" (:773) is the app's own guide text, `app/onboarding/guide.js:45`.
  - "bank 1 at m" (:17), the "Extra bank · …" label (:61), "no preview of this piece…" (:88), "AC_TIME_1 tilts…" (:141)
    and "Equation track" (:279) are each found in `app/`/`src/`.
  - "place the climb with Extend first" (:69) and "447 m still holds: from at least 553" (:71) are not in today's code.
    The first is the app's refusal, built from a template: `app/core/coreshell.js:435` reads "or place the ${which}
    with Extend first". The second is a refusal of 0.4.40 (`git log -S` finds it first in b977eeb, the 0.4.40
    release). So both are the app's, and kept.
- **Left, for C or the librarian to rule (inferred: not his words, but close to the line).**
  - :565 "A track maker who tried the builder suggested it." is a reported suggestion, from someone not named.
  - :582, :586, :587, :692, :695 and :711 are reasons in the changelog's own voice ("lining the last turn up … by hand
    was hard", "hours of TEST 1 were lost to one Close"). None is a quote.
  - :507 quotes an audio-description model ("bubbles underwater", "a glass ting"), not him.

## 4. The docs tests (checked)

- `git grep -l CHANGELOG -- test app/test` names two files:
  - `app/test/core-right-width-panel.test.js`: **8 of 8 pass**, run in the worktree (`node --test`, exit 0).
  - `test/on_github.js` is a helper module, not a test. It names CHANGELOG only in a comment, so it was not run.
- **Neither file reads `CHANGELOG.md`'s content.** Both mention it only in comments (:7; :89, :136). No test, script or
  `readFileSync` in the repo reads the file. So the docs tests cannot catch a wording change either way.

## 5. Found, outside this packet (checked count; not touched)

**His words are also in builder source comments.** Dated references to the user, often with his words quoted, are in:

- **159 files** (297 matches outside `CHANGELOG.md`), by
  `git grep -i -E '(the user|his word|the keeper)[^a-z]{0,4}(, )?20[0-9]{2}-[0-9]{2}-[0-9]{2}'` at 98ff3b0.
- Among them: `app/core/panel.js:223`, `src/core/document.js:34`, `app/preview/preview.js:142`,
  `app/preview/edgejob.js:2`, `src/export/edgelay.js:2` and `app/test/edge-preview.test.js:2`. These hold the same
  quotes that :12 and :16 carried.

The standing rule says his words enter no builder file, and the repo is public. This packet edits `CHANGELOG.md` only,
so I left them. **The regex counts dated references, not quotes; how many hold his words verbatim is not counted.**

## 6. Every changed line, old and new (from `git show 98ff3b0:CHANGELOG.md` and `fd81ec2:CHANGELOG.md`)

### :12
OLD:
- **The preview shows the edge apron and the underside, exactly as the export writes them.** The exported track had them and the preview did not ("the miss match between the in game export having the apron, and then it doesnt show in the preview in track builder"). They are built in the background, so the page never waits, and drawn within 800 m of the camera; the status line says "building the apron…" meanwhile.
NEW:
- **The preview shows the edge apron and the underside, exactly as the export writes them.** The exported track had them and the preview did not. They are built in the background, so the page never waits, and drawn within 800 m of the camera; the status line says "building the apron…" meanwhile.

### :13
OLD:
- **Track ▸ Edge apron has a Slope (0 to 30°) and an Underside depth (1.2 to 3 m) beside its Width.** Asked for as "it works tho just needs more room to tweak". The hull under the apron follows what you set. Each is one undo step and is saved with the track only when set, so a track that never sets them exports exactly as before. The slope is measured from the road's bank, not from the curve of a cupped road at its edge, so on a banked road 0° tilts with the bank and a level apron at the crest needs a slope about equal to the bank. The menu says when a setting no longer catches a wheel that drops off the edge: a flat apron is runoff, not a catch.
NEW:
- **Track ▸ Edge apron has a Slope (0 to 30°) and an Underside depth (1.2 to 3 m) beside its Width.** Width alone left too little to tune. The hull under the apron follows what you set. Each is one undo step and is saved with the track only when set, so a track that never sets them exports exactly as before. The slope is measured from the road's bank, not from the curve of a cupped road at its edge, so on a banked road 0° tilts with the bank and a level apron at the crest needs a slope about equal to the bank. The menu says when a setting no longer catches a wheel that drops off the edge: a flat apron is runoff, not a catch.

### :16
OLD:
- **A road's right side can have its own width.** "right width m", beside "width m", moves only the right side, so a road can widen on one side. Tracks made before open and save byte for byte ("old tracks stay the same, it allows for new tracks to have the individual sides of width").
NEW:
- **A road's right side can have its own width.** "right width m", beside "width m", moves only the right side, so a road can widen on one side. Tracks made before open and save byte for byte.

### :31
OLD:
- **The look is redrawn on one corner scale, with no coloured glow** ("the refactor looks good enough"). Focus is one ring, on every control.
NEW:
- **The look is redrawn on one corner scale, with no coloured glow.** Focus is one ring, on every control.

### :32
OLD:
- **Marks, handles and the small windows on the view wear each theme's colours** ("yes handle colors per theme"), and the windows blur what is behind them ("I like the blur i think..."). A piece's later changes are quieter: one dot at rest, the whole mark on hover (the turns were "way too cluttered").
NEW:
- **Marks, handles and the small windows on the view wear each theme's colours,** and the windows blur what is behind them. A piece's later changes are quieter, so a turn is less crowded: one dot at rest, the whole mark on hover.

### :65
OLD:
- **On a piece that already has an extra turn, the extra bank now starts before it.** With an extra turn and an extra bank on one piece, the extra bank could not catch up with the turn: both started at the middle of the piece, and the bank was only halfway through its change where the extra turn was already at its sharpest, 125 m behind the turn on a 1,000 m piece (measured on the S he drew). The extra bank's handle, and an extra bank row left without a from, now stand 12% of the piece before the extra turn's mark (380 m on his piece), so the bank is halfway 65 m after the turn instead of 125 m. Never earlier than the first bank's early ramp ends, nor than the 20 m change floor, and never later than the room it needs. A mark you slid or typed stays where it is. Without an extra turn nothing moves, and only a turn read as degrees (the default) leads the bank; a turn read as a rate keeps its marks. The bank still runs to the end of the piece, so this moves the lag rather than removing it. The order does not matter: an extra bank made before the extra turn, and left where its handle put it, moves to the same place when the extra turn is added, and back to the middle if the extra turn is removed.
NEW:
- **On a piece that already has an extra turn, the extra bank now starts before it.** With an extra turn and an extra bank on one piece, the extra bank could not catch up with the turn: both started at the middle of the piece, and the bank was only halfway through its change where the extra turn was already at its sharpest, 125 m behind the turn on a 1,000 m piece (measured on a test S). The extra bank's handle, and an extra bank row left without a from, now stand 12% of the piece before the extra turn's mark (380 m on that piece), so the bank is halfway 65 m after the turn instead of 125 m. Never earlier than the first bank's early ramp ends, nor than the 20 m change floor, and never later than the room it needs. A mark you slid or typed stays where it is. Without an extra turn nothing moves, and only a turn read as degrees (the default) leads the bank; a turn read as a rate keeps its marks. The bank still runs to the end of the piece, so this moves the lag rather than removing it. The order does not matter: an extra bank made before the extra turn, and left where its handle put it, moves to the same place when the extra turn is added, and back to the middle if the extra turn is removed.

### :229
OLD:
- **The track check warns where the car rides on its chassis, and where a wall swerves it.** Two new warnings, from what the user's Mach 6 lap of the CRAZY TEST measured. A load of 40 g or more on a line now reads "the car rides on its chassis here": the car's body reached the road at about 47 g, and the check's load runs about 7 g low at the hardest moments. It is a limit known to hold, not a fault: that lap held up to 63 g for about 7 s on a continuous soft road with no step and no gap. On a surface steeper than 60°, a climb change that asks a sideways swerve as hard as the hardest one the user drove (3.2 g, which recovered) while less than 1 g presses the car into the road is also a warning, and an estimate: at 1 g it flagged even a gentle climb change on a wall. The suspension stop (information only) moves from 20 g to 25 g, where that lap measured the suspension running out, and now says that from there a step or a gap in the road reaches the chassis. Nothing is refused or changed on export.
NEW:
- **The track check warns where the car rides on its chassis, and where a wall swerves it.** Two new warnings, from what a Mach 6 lap of the CRAZY TEST measured. A load of 40 g or more on a line now reads "the car rides on its chassis here": the car's body reached the road at about 47 g, and the check's load runs about 7 g low at the hardest moments. It is a limit known to hold, not a fault: that lap held up to 63 g for about 7 s on a continuous soft road with no step and no gap. On a surface steeper than 60°, a climb change that asks a sideways swerve as hard as the hardest one on that lap (3.2 g, which recovered) while less than 1 g presses the car into the road is also a warning, and an estimate: at 1 g it flagged even a gentle climb change on a wall. The suspension stop (information only) moves from 20 g to 25 g, where that lap measured the suspension running out, and now says that from there a step or a gap in the road reaches the chassis. Nothing is refused or changed on export.

### :296
OLD:
- **Reverted: the Aurora sky is back to its first look, the one it had up to 0.4.9, at the author's judgment in the app.** Two curtains, a green one and a higher, fainter violet one, hang round the sky and fold slowly, with fine rays, over a field of fine stars; the stars stay a pixel across at any screen size, as they were from 0.4.9. The redrawn sky of 0.4.24 (curtains from horizon to horizon, the 3D corona, the slow colour drift, and its GPU check with a flat fallback) and the three-curtain sky with a corona that came before it are both taken out. The 0.4.24 section below still says what that release shipped. Everything else in 0.4.24 stays: the export's CSP warning and the close button's hover on Aqua and Glass.
NEW:
- **Reverted: the Aurora sky is back to its first look, the one it had up to 0.4.9, on a judgment made in the app.** Two curtains, a green one and a higher, fainter violet one, hang round the sky and fold slowly, with fine rays, over a field of fine stars; the stars stay a pixel across at any screen size, as they were from 0.4.9. The redrawn sky of 0.4.24 (curtains from horizon to horizon, the 3D corona, the slow colour drift, and its GPU check with a flat fallback) and the three-curtain sky with a corona that came before it are both taken out. The 0.4.24 section below still says what that release shipped. Everything else in 0.4.24 stays: the export's CSP warning and the close button's hover on Aqua and Glass.

### :913
OLD:
- The preview on an empty track now draws and answers the wheel, keys and mouse at once, looking at where the first piece will start. Before, with nothing placed and no ghost, the view did not draw at all, and input given meanwhile was applied late, when the Extend ghost first appeared: the "lag until the first piece is put down".
NEW:
- The preview on an empty track now draws and answers the wheel, keys and mouse at once, looking at where the first piece will start. Before, with nothing placed and no ghost, the view did not draw at all, and input given meanwhile was applied late, when the Extend ghost first appeared.

