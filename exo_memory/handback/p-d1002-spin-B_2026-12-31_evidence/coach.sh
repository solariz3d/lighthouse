#!/bin/bash
# coach.sh <names> : the coach once round Thunderhead and Centrifuge in each car file here: where it falls, how often. two at a time
cd /z/consonance/b-d1002/spin; O=/z/consonance/b-d1002/carfile/trial; S=Z:/consonance/b-d1002/spin
one(){ n=$1; r=$2; m=0.82; [ $r = cen ] && m=1; sed "s#[^|]*/carfile/files/[^|]*#$S/files/${n}_$m.txt#" $O/${r}_b30.txt > trial/${r}_$n.txt; echo "$n $r: $(nice -n 15 target/release/ask.exe $S/trial/${r}_$n.txt alone ${N:-4} --springs 1 --threads 1 2>&1 | grep -E 'lost|near|coach:' | sed 's/thunderhead_raceway__no_dogbowls//' | tr -s ' ' | cut -c1-130 | head -${H:-4} | tr '\n' ';')"; }; export -f one; export O S
for n in "$@"; do echo $n th; echo $n cen; done | xargs -P 2 -L 1 bash -c 'one $0 $1' | sort
