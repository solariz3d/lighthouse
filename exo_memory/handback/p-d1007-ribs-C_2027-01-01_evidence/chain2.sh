#!/bin/bash
# chain2.sh: one place in the line: the stretch mend seen, the deeper panels baked and asked, that land seen. Takes up where it stopped
D=Z:/consonance/c-d1007/ribs; R=C:/Users/nname/Desktop/lighthouse/consonance; W=C:/consonance-scratch/c-d988
if [ "$1" != run ]; then exec node $R/tools/heavy-run.js --run --priority belownormal --on C:/consonance-scratch/one-hidden-hub --reads $W --gb 5 --cmd "C D1007 ribs: the second and last bake of the land and two sets of noon pictures, one hidden hub, 10 min" -- "C:/Program Files/Git/bin/bash.exe" $D/chain2.sh run; fi
export CONSONANCE_PUPPETEER=C:/consonance-scratch/.tools/node_modules/puppeteer-core; cd $W || exit 1
open() { tasklist //NH | grep -qiE "^(acs|acs_x86)\.exe"; }
shoot() { [ "$(ls $D/$1 2>/dev/null | grep -c '^noon_')" = 20 ] && return 0; open && { echo "the game is open: no $1"; return 8; }; (cd C:/Users/nname/Desktop/lighthouse && node C:/consonance-scratch/a-d862-out/guard.cjs node $R/benches/bench.js use map-stills --checkout $W --eyes $D/eyes20.json --lights noon --areas near --stand yes --minutes 10 --out $D/$1 > $D/$1.log 2>&1); x=$?; echo "$(date +%T) $1 exit $x, $(ls $D/$1 2>/dev/null | grep -c '^noon_') pictures"; return $x; }
shoot strip || exit 1
grep -q 'OUTS' tools/land/faces.cjs || node $D/ed_deep.cjs || exit 1
[ -f $D/deep.bin ] || { LAND_THREADS=7 node --no-warnings tools/hub-land.cjs $D/deep.bin > $D/deep.log 2>&1; [ -f $D/deep.bin ] || { tail -15 $D/deep.log; exit 1; }; }; tail -2 $D/deep.log
node --no-warnings $D/install.cjs $D/deep.bin || exit 1
node --no-warnings tools/land/stands.cjs 8f322f8c > $D/deep.stands.txt 2>&1 & a=$!
node --no-warnings Z:/consonance/b-d1007/way.cjs $D/deep.bin > $D/deep.way.txt 2>&1 & b=$!
wait $a; echo "stands exit $?"; tail -5 $D/deep.stands.txt | cut -c1-250; wait $b; echo "way exit $?"; tail -3 $D/deep.way.txt | cut -c1-250
shoot deep || exit 1
echo all done
