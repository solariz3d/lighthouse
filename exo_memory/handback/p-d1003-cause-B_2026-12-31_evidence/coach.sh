#!/bin/bash
# coach.sh <name:folder> .. : the coach round Thunderhead, Centrifuge and Eagleton, 4 cars each, on the new ground: whole laps, where it falls. two at a time
[ -f /c/Consonance/data/heavy-run.hold ] && exit 1; cd /z/consonance/b-d1003; O=/z/consonance/b-d1002/carfile/trial; export O
one(){ n=${1%%:*}; d=${1#*:}; r=$2; m=1; id=$r; case $r in th) m=0.82;; esac; f=coach/${r}_$n.txt; if [ $r = eag ]; then { head -1 $O/cen_b30.txt; echo "eagleton__eagleton|Z:/consonance/a-d1002/ground/road|$d/${n}_1.txt|C:/consonance-scratch/a-l420-out/roads/roads_for_desktop/eagleton__eagleton/data|1"; } > $f; else sed "s#[^|]*/carfile/files/[^|]*#$d/${n}_$m.txt#; s#a-d1002/road|#a-d1002/ground/road|#" $O/${r}_b30.txt > $f; fi
 echo "$n $r: $(timeout 150 nice -n 15 target/release/ask.exe Z:/consonance/b-d1003/$f alone 4 --springs 1 --threads 1 2>&1 | grep -E 'lost|near|coach:|rror' | tr -s ' ' | cut -c1-150 | head -4 | tr '\n' ';')"; }; export -f one
for r in th cen eag; do for c in "$@"; do echo "$c $r"; done; done | xargs -P 2 -L 1 bash -c 'one $0 $1' | sort
