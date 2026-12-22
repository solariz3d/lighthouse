# The 156 rows, grouped again by purpose

Counts by the lists' own words: `awk` over column 4 of the three `folders.tsv` files (B 52, C 55, E 49).

| purpose | rows | list words joined | what the room needs |
|---|---|---|---|
| change code on a branch and test it | 65 | B "build a change on its own branch" 14; C "change the app's Rust code" 15 and "change a hook, tool or page script" 9; E "change the code and run its tests" 27 | `git worktree add`: one command. The repeated work is inside the job, below |
| write a page on a branch | 33 | B "write a finding" 10; C "write up a review" 15 and "measure or check something" 8 | a full checkout for a few text files (B's rows 51, 52). A smaller checkout would do; not a bench |
| where Rust builds go | 19 | B "build and run the app's own tests" | not a purpose but a place, and solved: the app gives each seat `.build/<letter>` |
| **run tests on versions that are not mine to edit** | 19 | E and B "check somebody's branch" 9; C "try somebody else's branch" 3; E "run an older commit" 3; E "join several branches" 2; B "merge and land" 2 | **bench: compare-versions** |
| change rules or notes and check their size | 11 | E 6, C 5 | `touched-tests.js` already picks those tests |
| sort what is on disk | 4 | E | three scripts for one question in one evening: a likely third bench |
| build the release and install it | 3 | B | has its own script and its own rules |
| time a run; feed a tool real compiler output | 2 | E 1, B 1 | one each: a one-off until it comes back |

**Two purposes that were really one:** "check somebody's branch", "run an older commit" and "join branches and test" all ask on which version a test fails.
**One that is really two:** a review's folder that holds only the page, and the folder where the reviewer runs things.
**One no list could show as a folder:** breaking code to see whether tests notice. It happens inside other jobs. 24 of the 156 rows name it
(`grep -c -i -E "mutant|mutation|fault|broken|broke |breaking the code|spliced|lies" rows.txt`, a word count, so about), and
`p-d762-benchread-O` counted at least 75 scripts for it. **Bench: break-code.**
The two landing rows (B25, B26) are counted under compare-versions for their trial merge only; the landing itself is not on a bench.
