#!/bin/bash
# falls.sh <car> .. : 64 practice cars put down as the real one was, the version at the wheel: the knock at Centrifuge 1,500, the heavy banks, and the falls and holds of D1004 -> falls/<car>.<what>; three at a time
[ -f /c/Consonance/data/heavy-run.hold ] && exit 1; cd /z/consonance/b-d1005; mkdir -p falls
export X=C:/consonance-scratch/b-d1005-target/release/examples P=C:/consonance-scratch/b-l420/driver/brain/page/page.txt V3=Z:/consonance/c-d1003/versions V4=Z:/consonance/c-d1004/versions E3=Z:/consonance/e-d1003/drives/e_d903
one(){ c=$1; g=$2; v=$3; t=$4; d=$5; s=$6; shift 6; R=roads_$c.txt; n=$(( $(grep -vE "^(figures|#)" $R | grep -n "^$t" | head -1 | cut -d: -f1) - 1 )); nice -n 15 $X/knock.exe $R $P $v $n ${E3}_$d.tsv $s "$@" 2>&1 | grep -E "^row|after|panicked|Error" > falls/$c.$d.$1; }; export -f one
for c in "$@"; do cat <<L
$c held $V3/P_cheaper-3 centrifuge pchcen 2.5 1395
$c held $V3/P_cheaper-3 centrifuge pchcenb 2.5 1395
$c held $V3/P_cheaper-3 centrifuge pchceng 2.5 1395
$c LOST $V3/P_cheaper-3 centrifuge pchcenh 2.5 1395
$c held $V3/U_far-1 centrifuge ufarcen 2.5 1395
$c LOST $V3/U_far-1 centrifuge ufarcenb 2.5 1395
$c held $V4/L_free-3 centrifuge lfree3c 2.5 1440
$c held $V4/L_free-3 centrifuge lfree3cg 2.5 1440
$c LOST $V4/L_free-3 centrifuge lfree3ch 2.5 1440
$c LOST $V4/L_free-4 centrifuge lfree4c 2.5 1440
$c LOST $V4/M_more-2 thunder mmore2 3.5 8580 8640 8680 8710
$c held $V4/K_more-1 thunder kmore1 3.5 8580 8640 8680 8710
$c held $V3/U_far-1 thunder ufar 3.5 8580 8640 8680 8710
$c LOST $V4/L_free-2 thunder lfree2 3.5 400 440 470 500
$c held $V4/K_more-1 thunder kmore1 3.5 445 470 500
$c LOST $V3/P_cheaper-3 thunder pchth 3.5 4600 4660 4700 4720 4740
$c held $V3/U_far-1 thunder ufar 3.5 4600 4660 4700 4720 4740
L
done | xargs -P ${J:-3} -L 1 bash -c 'one "$@"' _
