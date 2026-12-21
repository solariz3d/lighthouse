# Hand-back L392, node soundrender: pane O, 2026-12-21 (L)

Packet: `exo_memory/loop/packet_l392_soundrender_2026-12-21.md` (shared part: `packet_l392_t180_bugs_2026-12-21.md`; map row 5 of `map_t180_bugs_2026-12-21-L.md`). Tier: check it.

**Verdict: GREEN.** Branch `o-l392-soundrender`, one commit `307f8d9` over base b7b8409, pushed.

## What was wrong (a correction of the packet's premise)
- The packet said to find "the one soundrender-using test that leaves the tree". **No test leaves it.** checked: each of the 28 soundrender-using test files run alone at b7b8409 (a detached base worktree, `sweep.sh`, BelowNormal) → `t180` test chromes left after each file: 0 for all 28 (`C:/consonance-scratch/o-l392-work/sweep/summary.txt`). One count, after sound-bands, showed 8 chromes on `t180wr-3ZP3tJ` (home-world-ringlight's prefix). My own ringlight run had ended 0 left earlier, and the tree was gone by the next count. inferred: another seat's run alive at that moment, not a leak.
- The leaked 8 chromes were preview-lod's OWN Chrome. checked: `handback/p-d724-land-R_2026-12-15.md:27`. The spawned pid 2736 had exited, and its child 17624, on the `t180lod-` profile, was the browser. The guard at `soundrender.js:128` compared only the spawned pid, so it refused the test's own browser (rows 1-4 hookFailed). The catch at `:133` killed only the spawned pid, which was already gone, so the real browser's tree of 8 kept running. So the leak is the effect of the refusal, not its cause.
- The hand-off is intermittent. checked: probe.js, 10 real launches at BelowNormal → spawned pid = browser pid 10 of 10. So a red at base had to be made on purpose (below).

## The fix (`app/test/soundrender.js`, 307f8d9)
- `profilePids(dir)` (Windows): the pids whose command line names the launch's own mkdtemp profile folder (one PowerShell CIM read; a failed read throws).
- Guard: if the browser pid ≠ the spawned pid, it is accepted only when it is on this launch's profile. Otherwise it is refused with the same message as before, so a port held by a Chrome on another profile is still refused.
- When it accepts a re-parented browser, `ch.kill()` (what all 28 callers call at teardown) also runs `killLaunch`, which does `taskkill /F /T` on every process on the profile.
- On a failed launch, the catch now calls `killLaunch(ch, dir)` instead of `ch.kill()`.
- Kept the same in the normal case (spawned = browser): no PowerShell call, and `ch.kill` is not wrapped.
- `CHANGELOG.md` (Fixed) and `MAP.md` (the Tests paragraph naming `launchChrome`/`killLaunch`) are in the same commit. No lap ids or room paths. checked: grep of the added lines → 0.
- `preview-lod-frame.test.js` is unchanged. Its own teardown calls `ch.kill()`, which the fix covers.

## Evidence (each under `heavy-run.js --run --exclusive --timing --priority belownormal`; headless, `--mute-audio`, title `zz-headless-test`)
The re-parent is made on purpose by a stand-in `C:/consonance-scratch/o-l392-work/relaunch.exe` (scratch only, built with Windows' own csc.exe from `relaunch.cs`). It starts the real chrome.exe with the same arguments and exits after 1.5 s, which is the same shape R saw. The counter is `count.js`: chrome.exe whose `--user-data-dir` is a `Temp\t180*` folder, so his own Chrome and other seats' benches are not counted.

The pair is one `node --test --test-concurrency=1` process with `app/test/chrome-mute.test.js` then `app/test/preview-lod-frame.test.js` (`pair.sh`). chrome-mute stands in as "that test", the launcher's own test, because no test leaves a tree.

| run | command | result | t180 chromes before → after |
|---|---|---|---|
| base b7b8409, stand-in | `CHROME_PATH=relaunch.exe bash pair.sh o-l392-base chrome-mute standin` | **rc=1, tests 7, pass 2, fail 5** (chrome-mute row 2 + preview-lod rows 1-4, each "answers for pid …, not the Chrome this test started … refusing to attach") | **0 → 26** (`t180mute-bhbPVA`, `t180lod-pZt8s1`) |
| HEAD 307f8d9, stand-in, clean start | `CHROME_PATH=relaunch.exe bash pair.sh o-l392-soundrender chrome-mute standin2` | **rc=0, tests 7, pass 7, fail 0** | **0 → 0** |
| base, real Chrome | `bash pair.sh o-l392-base chrome-mute real` | rc=0, 7/7 | no new |
| HEAD, real Chrome | `bash pair.sh o-l392-soundrender chrome-mute real` | rc=0, 7/7 | no new |
| HEAD, launcher tests, real Chrome | `node --test --test-concurrency=1 app/test/browser-cap.test.js app/test/chrome-mute.test.js` | rc=0, **9/9** | no new |

- Taps: `C:/consonance-scratch/o-l392-work/pair-*.tap`, `launcher-head.tap`; run log `all.out`.
- preview-lod figures at HEAD with the stand-in: row 1 p95 1.1 ms, row 2 1.2 ms, row 3 1,114,890 of 6,248,980 triangles, row 4 0.9-1.0 ms. Base with real Chrome reads the same (1.0 / 1.2 / same triangles / 0.9).
- Direct probe (`reparent.js`, prefix `o392probe-`). checked: base → "LAUNCH REFUSED … refusing to attach", and its tree was left (8 on `o392probe-GYkEul`). HEAD → attached, then `ch.kill()` → 0 chromes on its profile.

## My corrections
- I edited `soundrender.js` in the worktree while the first base sweep was running from that same worktree, so files after the edit would have loaded my code. I stopped it after 4 files (the first 3 had finished before the edit). I made a separate detached base worktree and re-ran the remaining files there. Results above are from base code only.
- My first probe of the stand-in (`for` loop over two worktrees) printed nothing for base: it had queued behind E's exclusive hold. I re-ran it inside the exclusive sequence (`all.out`).
- The base runs leaked 3 trees that I started (`t180mute-bhbPVA`, `t180lod-pZt8s1`, `o392probe-GYkEul`). I ended them by their profile pids (`taskkill /F /T`) and checked: count of chrome.exe naming `t180|o392probe` → 0. Both t180 profile folders were removed. That is why the HEAD stand-in pair was run a second time, from a clean 0.

## Left out, and why
- **Slot accounting when Chrome re-parents.** `launchChrome` frees its browser slot on the spawned process's `exit`. A re-parented launch therefore frees the slot while its browser still runs, so the machine can briefly hold N+1 browsers. This was not fixed: it would mean polling a pid the process didn't spawn, and it isn't this node's leak. Owner: whoever next touches the browser cap (`browser-cap.test.js` row 6).
- **No committed regression test for the re-parent.** It needs a re-parenting stand-in exe. My files are soundrender.js, preview-lod-frame.test.js, CHANGELOG and MAP, and a new test file and fixture binary are outside them. The stand-in's source is in scratch (`relaunch.cs`) if someone wants to add one.
- **Non-Windows.** `profilePids` returns null there, so a re-parented browser is still refused. Re-parenting was only ever seen on Windows.
- **Timing reds in the sweep: not mine, and not on these two files.** drag-frame row 8 (p95 8.9 ms) and release-frame row 1 (worst frame 11.9 ms) failed at base. They ran without an exclusive hold, while C's pipes bench and other seats' Chromes were running.

## Left running / on disk
- Nothing running. checked: `count.js` → 0. heavy-run holds released.
- Worktree `C:/consonance-scratch/o-l392-soundrender` (clean, on the pushed branch; Harmonia lands from origin). The base worktree has been removed.
- `C:/consonance-scratch/o-l392-work/` holds the scripts, taps, sweep logs and relaunch.exe/.cs (evidence; it stays in scratch).

checked: `git ls-remote origin refs/heads/o-l392-soundrender` → 307f8d9ef12a5d6964deb0534565a95f5e271c14 = `git rev-parse HEAD`. push-gate.jsonl last row 2026-12-21T07:40:21Z decision allow, dir o-l392-soundrender.

BASE: C:/consonance-scratch/o-l392-soundrender b7b840924b9f7909c135e9616292243ca826befe
NEXT: Harmonia land o-l392-soundrender (307f8d9) in the L392 train, and rerun the pair `node --test --test-concurrency=1 app/test/chrome-mute.test.js app/test/preview-lod-frame.test.js` (7/7) when the train reruns every node's named tests
