#!/bin/bash
# two.sh <name:folder> .. : the two questions, for a car file folder/name_0.82.txt, _1.txt. HIS: put down all along the kept-out lap, his presses, 1 s: lost by how far the nose was out.
# LOSE / HOLD: 64 cars put down as the real one was, the version at the wheel, 3.5 s: lost. Two at a time
[ -f /c/Consonance/data/heavy-run.hold ] && { echo "a hold stands"; exit 1; }
cd /z/consonance/b-d1004; export X=../b-d1003/exe3 P=Z:/consonance/b-d1003/tree3/driver/brain/page/page.txt V2=Z:/consonance/c-d1002/versions2 V3=Z:/consonance/c-d1003/versions E2=Z:/consonance/e-d1002/drives/e_d902 E3=Z:/consonance/e-d1003/drives/e_d903 TH=thunderhead_raceway__no_dogbowls
one(){ n=${1%%:*}; d=${1#*:}; R=exam/roads_$n.txt; go(){ l=$1; v=$2; t=$(( $(grep -vE "^(figures|#)" $R | grep -n "^$3|" | head -1 | cut -d: -f1) - 1 )); r=$4; s=$5; shift 5; nice -n 15 $X/lost.exe $R $P $v $t $r.tsv $s "$@" 2>&1 | grep -E "^row [0-9]|panicked|Error" | sed "s/^/$l | /" | cut -c1-170; }
 case $2 in
 his) nice -n 15 exe/hislap2.exe $R Z:/consonance/c-d1002/hislap/tab/2026-12-30_044329_thunderhead_raceway.tab C:/consonance-scratch/lib-s125/his_1230/2026-12-30_044329_thunderhead_raceway.tsv 18.8 119 exam/lap_$n.tsv > exam/$n.hislog 2>&1; (cd ../b-d1002/carfile; node lap_look.js Z:/consonance/b-d1004/exam/lap_$n.tsv) | tail -n +2 > exam/$n.his;;
 a) { go "LOSE T_spin-1 th3120" $V3/T_spin-1 $TH ${E3}_tspin 3.5 2960 3000 3040 3070 3095; go "LOSE S_hard-1 th3090" $V2/S_hard-1 $TH ${E2}_hard 3.5 2960 3000 3040 3070; } > exam/$n.a;;
 b) { go "LOSE P_cheaper-3 th4732" $V3/P_cheaper-3 $TH ${E3}_pchth 3.5 4600 4660 4700 4720 4740; go "LOSE S_hard-1 cen9850" $V2/S_hard-1 centrifuge ${E2}_hardcen 3.5 9700 9780 9830 9850; } > exam/$n.b;;
 c) { go "HOLD U_far-1 th3120" $V3/U_far-1 $TH ${E3}_ufar 3.5 2960 3000 3040 3070 3095; go "HOLD U_far-1 th4732" $V3/U_far-1 $TH ${E3}_ufar 3.5 4600 4660 4700 4720 4740; go "HOLD P_cheaper-3 th3120" $V3/P_cheaper-3 $TH ${E3}_pchth 3.5 3000 3040 3070 3095; go "HOLD W_hard-1 cen9850" $V2/W_hard-1 centrifuge ${E2}_widecen 3.5 9780 9830 9850; } > exam/$n.c;;
 esac; }
export -f one
for c in "$@"; do n=${c%%:*}; d=${c#*:}; sed -E "s#\|[^|]*/t_9_([0-9.]+)\.txt#|$d/${n}_\1.txt#" ../b-d1003/exam/roads_spin_t_9.txt > exam/roads_$n.txt; for k in his a b c; do echo "$c $k"; done; done | xargs -P ${J:-3} -L 1 bash -c 'one $0 $1'
for c in "$@"; do n=${c%%:*}; echo "== $n"; cut -c1-120 exam/$n.his; cat exam/$n.[abc] | awk -F' \\| ' '/panicked|Error/{print; next}{match($0,/lost [0-9]+/); v=substr($0,RSTART+5,RLENGTH-5); if(!($1 in a))o[++c]=$1; a[$1]=a[$1]" "v} END{for(i=1;i<=c;i++)printf "  %-26s%s\n",o[i],a[o[i]]}'; done
