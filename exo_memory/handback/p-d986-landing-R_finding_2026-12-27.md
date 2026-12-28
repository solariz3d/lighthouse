# ROOM. D986 landing (R): joined, one new red found, one word needed before the push
VERDICT: HOLD
BRIEF: held
1. **The red:** `dev/shell/install-holds.test.js`, row I7: it expects 14 library rows in `dev/shell/install.ps1` and finds 15. Green on the base 0947d561b, red on the join 6bd048aee. From `b-d986-guard`, code ce6d262a0: `box-shapes.js` got its row (By `delete-gate.js`), and the count was not raised.
2. **Not a fault of the guard:** the row is meant. The same number was raised five times before, each time by the piece that added a row (last ebff1751a, piece.js).
3. **The question:** may I raise 14 to 15 in the landing, in a commit of its own? The mend is `C:/consonance-scratch/r-d986-out/count15.patch` (one number, one comment; the check of each row's By is untouched). I would say yes. Else Bravo does it and I join it.
4. **Nothing installed, nothing pushed.** The janitor's rehearsal has not run.

## Checked
- checked: the patch on 6bd048aee in a spare checkout, `node --test dev/shell/install-holds.test.js` -> 9 of 9.
- checked: the named script tests on 6bd048aee, 174 files: 170 green, 4 red. Rust: 589 of the named rows and 13 of `arch_test` green.
- checked: the other three reds are red on 0947d561b too. `consumer-relabel` (27 lines for 25) and `forget-rate` fail in the same way. `portable-paths` grew from 22 to 33 sites: 10 in test files, and one in `consonance/tools/box-shapes.cases.js` which it calls FATAL-USER. Bravo's to put in the baseline or mend; the file was red before.
- running: the bench tests, 57 files, no result yet. They give way to the game.
- The join stands at 7c663190d in `C:/consonance-scratch/r-d986-land`, with the shared main 5c8574f1c in it; since the tested sha only one record file differs.

Wrong if: a second row besides `box-shapes.js` came into the installer's list with D986.
