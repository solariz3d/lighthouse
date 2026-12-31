# go2.sh <over> <tag> <versions...>: the 14 bends of the kind, two sums at once
o=$1; t=$2; shift 2; [ -f /c/Consonance/data/heavy-run.hold ] && { echo HOLD; exit 0; }
nice -n 10 node bend.js th 8307,6140,1781,3756,3215,400 $o ${ROADS:-01,11,12} $t.th.json "$@" & ( nice -n 10 node bend.js sa 7163,17504,18514,832 $o ${ROADS:-01,11,12} $t.sa.json "$@"; nice -n 10 node bend.js ce 9635,14946,20775,29644 $o ${ROADS:-01,11,12} $t.ce.json "$@" ) & wait; node bsum.js $t.th.json $t.sa.json $t.ce.json
