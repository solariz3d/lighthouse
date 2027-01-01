#!/bin/bash
# land.sh <car> .. : 64 practice cars a line, the version at the wheel, 3.5 s: put down as the real one touched after the gap (row:m/s into the road), and the whole jump from the road before the lip (6 s). Three at a time
[ -f /c/Consonance/data/heavy-run.hold ] && exit 1; cd /z/consonance/b-d1005; mkdir -p exam
export X=C:/consonance-scratch/b-d1005-target/release/examples P=C:/consonance-scratch/b-l420/driver/brain/page/page.txt V3=Z:/consonance/c-d1003/versions V4=Z:/consonance/c-d1004/versions E3=Z:/consonance/e-d1003/drives/e_d903
one(){ c=$1; k=$2; prog=$3; v=$4; t=$5; d=$6; s=$7; shift 7; R=roads_$c.txt; n=$(( $(grep -vE "^(figures|#)" $R | grep -n "^$t" | head -1 | cut -d: -f1) - 1 )); nice -n 15 $X/$prog.exe $R $P $v $n ${E3}_$d.tsv $s "$@" 2>&1 | grep -E "^row|panicked|Error" | sed "s/^/$c $k $d | /" | cut -c1-230 > exam/$c.$k.$d; }; export -f one
for c in "$@"; do cat <<L
$c touch landing $V4/L_rule-1 thunder lrule1 3.5 5374.6:2.6
$c touch landing $V4/K_more-1 thunder kmore1 3.5 5378.2:7.7
$c touch landing $V4/K_more-1 thunder kmore1g 3.5 5382.1:4.8
$c touch landing $V4/M_more-2 thunder mmore2 3.5 5382:5.8
$c touch landing $V3/U_far-1 thunder ufar 3.5 5381.1:8.3
$c touch landing $V3/U_far-1 thunder ufarb 3.5 5384.9:6.5
$c touch landing $V3/U_far-1 sakura ufarsak 3.5 18164.2:12.9
$c touch landing $V3/U_far-1 sakura ufarsakb 3.5 18165.4:12.5
$c jump lost $V4/L_rule-1 thunder lrule1 6 5060 5100 5130 5160
$c jump lost $V4/K_more-1 thunder kmore1 6 5060 5100 5130 5160
$c jump lost $V4/M_more-2 thunder mmore2 6 5060 5100 5130 5160
$c jump lost $V3/U_far-1 thunder ufar 6 5060 5100 5130 5160
$c jump lost $V3/U_far-1 sakura ufarsak 5 17900 17940 17970
L
done | xargs -P 3 -L 1 bash -c 'one "$@"' _
