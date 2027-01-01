#!/bin/bash
# chain.sh: one place in the line for all of it; takes up where it stopped. 1 the light committed, 2 the streaks laid and seen, 3 wider panels baked, 4 what stands asked, 5 that land seen
D=Z:/consonance/c-d1007/ribs; R=C:/Users/nname/Desktop/lighthouse/consonance; W=C:/consonance-scratch/c-d988
if [ "$1" != run ]; then exec node $R/tools/heavy-run.js --run --priority belownormal --on C:/consonance-scratch/one-hidden-hub --reads $W --gb 5 --cmd "C D1007 ribs: one bake of the land and two sets of noon pictures, one hidden hub, 12 min" -- "C:/Program Files/Git/bin/bash.exe" $D/chain.sh run; fi
export CONSONANCE_PUPPETEER=C:/consonance-scratch/.tools/node_modules/puppeteer-core; cd $W || exit 1
open() { tasklist //NH | grep -qiE "^(acs|acs_x86)\.exe"; }
shoot() { [ "$(ls $D/$1 2>/dev/null | grep -c '^noon_')" = 20 ] && return 0; open && { echo "the game is open: no $1"; return 8; }; (cd C:/Users/nname/Desktop/lighthouse && node C:/consonance-scratch/a-d862-out/guard.cjs node $R/benches/bench.js use map-stills --checkout $W --eyes $D/eyes20.json --lights noon --areas near --stand yes --minutes 10 --out $D/$1 > $D/$1.log 2>&1); x=$?; echo "$(date +%T) $1 exit $x, $(ls $D/$1 2>/dev/null | grep -c '^noon_') pictures"; return $x; }
if ! git diff --quiet -- app/home/world/outside/land.js; then git commit -q -F $D/msg_light.txt -- app/home/world/outside/land.js || exit 1; fi; echo "light: $(git log --oneline -1 -- app/home/world/outside/land.js)"
grep -q 'lessThan(188)' app/home/world/outside/landskin.js || node $D/ed_streaks.cjs || exit 1
shoot mend || exit 1
grep -q 'WIDTHS' tools/land/faces.cjs || node $D/ed_panels.cjs || exit 1
[ -f $D/wide.bin ] || { LAND_THREADS=7 node --no-warnings tools/hub-land.cjs $D/wide.bin > $D/wide.log 2>&1; [ -f $D/wide.bin ] || { tail -15 $D/wide.log; exit 1; }; }; tail -2 $D/wide.log
node --no-warnings $D/install.cjs $D/wide.bin || exit 1
node --no-warnings tools/land/stands.cjs 8f322f8c > $D/wide.stands.txt 2>&1 & a=$!
node --no-warnings Z:/consonance/b-d1007/way.cjs $D/wide.bin > $D/wide.way.txt 2>&1 & b=$!
wait $a; echo "stands exit $?"; tail -5 $D/wide.stands.txt | cut -c1-250; wait $b; echo "way exit $?"; tail -4 $D/wide.way.txt | cut -c1-250
shoot wide || exit 1
echo all done
