VERDICT: HOLD
BRIEF: held; nothing is pushed and nothing is installed. Two small reds are new against the base, and both need a word that is not the lander's.

**The seven branches are merged and the cue is wired. Two test files are red that were green or absent before. With the patch below both are green. One yes and I finish: patch, install, push.**

## The two reds
1. **`consonance/tools/file-size.test.js`, row 1.** `main.rs` 4030 lines, 29 over its 4001; `seats.rs` 5648, 10 over its 5638. From `c-l405-meter`, the mend of the app's bursts. checked: base 04d197e8b passes 4 of 4. The rule gives two ways: move the code out, or raise the number with its reason. On D773 I sent the same red back, for that choice is not the lander's. **I would raise both numbers:** 39 lines, all of them in the loops they mend.
2. **`consonance/hooks/bench-cue.test.js`, rows 3 and 6.** From `b-l405-rec`. The test is wrong, not the hook: it takes the temp folder to lie outside the scratch root, and `js-suite.js` gives every file a temp folder under `C:/consonance-scratch`, which the hook rightly counts as scratch. checked: alone 8 of 8; alone with TEMP under `C:/consonance-scratch` 6 of 8. B ran it alone, so B could not see it. **The mend is one line,** the machine's real temp folder by `CONSONANCE_OS_TMP`, as `push-gate.test.js:20` and `delete-gate.test.js:16` do.

checked: `js-suite.js --files-from two.txt` on dbdbb93fe with the patch, in a tree of its own → 2 green, 0 failed. Those are the only two files I ran with it.

```diff
diff --git a/consonance/hooks/bench-cue.test.js b/consonance/hooks/bench-cue.test.js
index d6ef67955..1a40159a0 100644
--- a/consonance/hooks/bench-cue.test.js
+++ b/consonance/hooks/bench-cue.test.js
@@ -12,8 +12,9 @@ const HOOK = path.join(__dirname, 'bench-cue.js');
 const REPO = path.resolve(__dirname, '..', '..');
 const SHOOT = '// the yard from named eyes, by day and by night, in one opening\nimport fs from "fs";\n';
 
+// The system's own temp folder: js-suite.js gives each file one under the scratch root, where nothing is outside it.
 function withWorld(fn) {
-  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'bench-cue-')), w = { base, root: path.join(base, 'scratch'), data: path.join(base, 'data') };
+  const base = fs.mkdtempSync(path.join(process.env.CONSONANCE_OS_TMP || os.tmpdir(), 'bench-cue-')), w = { base, root: path.join(base, 'scratch'), data: path.join(base, 'data') };
   fs.mkdirSync(w.root); fs.mkdirSync(w.data);
   try { return fn(w); } finally { fs.rmSync(base, { recursive: true, force: true }); }
 }
diff --git a/consonance/tools/file-size.test.js b/consonance/tools/file-size.test.js
index 2faf3e4d4..e50328b9a 100644
--- a/consonance/tools/file-size.test.js
+++ b/consonance/tools/file-size.test.js
@@ -16,10 +16,10 @@ const LIMITS = {
   'consonance/src-tauri/src/delivery.rs': [11316, 'its size when the numbers began, 2026-12-22'],
   'consonance/src-tauri/src/intake.rs': [9232, 'its size when the numbers began, 2026-12-22'],
   'consonance/src-tauri/src/mcp.rs': [7931, 'its size when the numbers began, 2026-12-22'],
-  'consonance/src-tauri/src/seats.rs': [5638, 'its size when the numbers began, 2026-12-22'],
+  'consonance/src-tauri/src/seats.rs': [5648, '10 more on 2026-12-24: the lap ledger is parsed again only when it has changed, in the watch that reads it'],
   'consonance/src-tauri/src/graph.rs': [4616, 'its size when the numbers began, 2026-12-22'],
   'consonance/src-tauri/src/cochlea.rs': [4061, 'its size when the numbers began, 2026-12-22'],
-  'consonance/src-tauri/src/main.rs': [4001, 'its size when the numbers began, 2026-12-22'],
+  'consonance/src-tauri/src/main.rs': [4030, '29 more on 2026-12-24: the bottom line counts on one thread and seldom, beside the thread that sends it'],
   'consonance/src-tauri/src/warm.rs': [3602, 'its size when the numbers began, 2026-12-22'],
   'consonance/src-tauri/src/base.rs': [3539, 'its size when the numbers began, 2026-12-22'],
   'consonance/src-tauri/src/record.rs': [3280, 'its size when the numbers began, 2026-12-22'],
```

## The tests, once, on dbdbb93fe
- Rust, the whole crate: 0 failed; the app's own binary 2,362 passed, 10 ignored. `CONSONANCE_PUPPETEER` set.
- JS: 99 files picked, 96 green, 3 red: the two above and `forget-rate`. checked: `forget-rate` is red on the base too, the same row, 13 of 14. Standing, not mended.

## Merged, in the packet's order, no conflict
On 04d197e8b: c-l405-meter aac59b1c7 → 86355f38a; c-l405-rec fccfabe61 → e475a4120; b-l405-rec 99b00e935 → b5e4f4ccc; a-l405-rec 68164b5bc → 8a40ddf7e; e-l405-rec 31013fe89 → ab060bf41; o-l405-rec 5449cddb3 → f3d747ad8; p-l405-rec 23f565b5c → 4b60a89b1. The cue's wiring: dbdbb93fe. Beyond the packet's list in it: a `WRITTEN_HERE` row in `state-manifest.test.js`, and `MAP.md` rows for the new files. Lighthouse has no CHANGELOG, so C's line for one has no place.

## The scan, on dbdbb93fe
- Credentials 0, controls 5 of 5. Emails 0, IP addresses 0.
- **The private project's name: 0,** by another way than on L, for its pattern and L's counter are not on D. I took every word in the three pre-scrub backup branches that main does not hold today: the push adds none of them. It adds two pairs of words from there, both ordinary. This finds the name only if a backup holds it and main does not.
- I read the code of the mend whole, and about a quarter of the records' text. The rest was searched, not read.

## What waits
The install of the cue and its first live line; the push; the read back. The mend of the bursts works only after the app's next start.

## If the answer is no
- To the numbers: `c-l405-meter` stays out and the rest lands, which leaves the bursts as they are.
- To the test's line: B mends it, and the cue stays out with its wiring.

Opened: the packet, `map_d_catchup_2026-12-24.md`, `p-l405-meter-C_2026-12-24.md`, `p-l405-benchcue-B_2026-12-24.md`, and `p-l405-landing-R_2026-12-24.md` ("Lighthouse", "What stayed out").
On disk: worktrees `C:/consonance-scratch/r-d765-catchup` (the landing) and `r-d765-base` (the patch's proof), logs in `r-d765-catchup-out`. Nothing of mine is running.
Wrong if: `file-size.test.js` is red on 04d197e8b, or `bench-cue.test.js` is red through `js-suite.js` with the patch on.

BASE: C:/Users/nname/Desktop/lighthouse 04d197e8b780591e7039bdee9bf6a67556641f94
SOURCES: exo_memory/loop/packet_catchup_landing_2026-12-24.md, consonance/tools/file-size.test.js, consonance/hooks/bench-cue.test.js
NEXT: Harmonia patches, installs and pushes when the librarian or the chair says yes to the two changes
