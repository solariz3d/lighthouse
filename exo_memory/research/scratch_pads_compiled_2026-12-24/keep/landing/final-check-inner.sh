#!/bin/sh
# Runs UNDER the heavy-run lock: final-check-inner.sh <tree> <full sha> <list of test files, one a line>. First the named test files once, rows as TAP;
# then the one look by day (the place before the hub's gate where the Ring is not put up, two eyes on the climbs, ten idle shots) with a frame row at three eyes
# in the same browser run. Its exit code: 0 both clean, 1 a red row, 2 the look not clean, 3 both.
S="C:/Users/zackn/AppData/Local/Temp/claude/s/174290222230/scratchpad"; O="C:/consonance-scratch/r-l405-out"; G="C:/consonance-scratch/p-l405-out/guarded.cjs"; W="$1"
[ -f "$3" ] || { echo "usage: final-check-inner.sh <tree> <full sha> <list>"; exit 9; }
cd "$W" || exit 9
[ "$(git rev-parse HEAD)" = "$2" ] || { echo "stop: the tree is not at $2"; exit 9; }
[ -z "$(git status --short)" ] || { echo "stop: the tree has uncommitted changes"; exit 9; }
echo "TESTS: begin $(date +%H:%M:%S) on $2, $(wc -l < "$3") files"
# the tests run beside the look's opening and pictures; the frame row is the look's last part, and the line below says when the tests ended
rm -f "$O/final-tests.rc"; ( node --test --test-concurrency=4 --test-reporter=tap --test-reporter-destination="$O/final-tests.tap" $(tr '\n' ' ' < "$3") < /dev/null; echo "$? $(date +%H:%M:%S)" > "$O/final-tests.rc" ) &
tp=$!
tasklist | grep -i -E '^(t180-track-builder|acs)\.exe' && { echo "LOOK: his builder or game runs: no look"; exit 8; }
echo "LOOK: begins $(date +%H:%M:%S); the lock then: $(node C:/Consonance/lighthouse/consonance/tools/heavy-run.js --status | grep -E 'slot [0-9]' | cut -c1-150 | tr '\n' ';')"
export CONSONANCE_PUPPETEER='C:\Users\zackn\Downloads\always_returning_L\node_modules\puppeteer-core'
node "$G" 9 "$O/final-look.out" node "$S/try2-stops.cjs" "$W" "$O/final-look" "$O/landing-eyes2.json" all 2026-06-21T10:30:00 300 40,46,52,58,63,66,69,72,75,77 4_drive_low,6_mountain_bend,7_west_climb 5 < /dev/null; lrc=$?
echo "LOOK: ended $(date +%H:%M:%S) rc=$lrc; the lock then: $(node C:/Consonance/lighthouse/consonance/tools/heavy-run.js --status | grep -E 'slot [0-9]' | cut -c1-150 | tr '\n' ';')"
wait $tp; trc=$(cut -d' ' -f1 "$O/final-tests.rc"); echo "TESTS: ended $(cut -d' ' -f2 "$O/final-tests.rc") rc=$trc"
echo "RESULT final check: tests rc=$trc, look rc=$lrc"
exit $(( (trc != 0) + 2 * (lrc != 0) ))
