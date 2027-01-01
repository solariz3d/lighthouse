#!/bin/bash
# pairs.sh <tag> <n pairs> <first,second> ... : pairs from the grid in practice, two at a time, low priority; answers in two/out/<tag>_<first>_<second>.txt
cd Z:/consonance/a-d1003; export R1=9386 D1=-0.9 R2=9380 D2=-6.4   # the grid as the game had it at 16:24
tag=$1; export N=$2; shift 2
while tasklist | grep -qi "^acs\.exe"; do sleep 3; done   # practice stands still while a game is open
export BESIDE_LUA=C:/consonance-scratch/a-l420/driver/real/t180_beside.lua SETS=$SETS ROOM=Z:/consonance/a-d1003/two/t180_room_thunderhead_raceway__no_dogbowls.csv; P=C:/consonance-scratch/c-l420/driver/brain/page/page.txt
i=0; for p in "$@"; do o=two/out/${tag}_${p/,/_}; PAIR=$p OUT=$o.way nice -n 19 timeout 100 exe/pair/pair.exe two/roads_fast.txt $P > $o.txt 2>&1 & i=$((i+1)); [ $((i%2)) = 0 ] && wait; done; wait
for p in "$@"; do o=two/out/${tag}_${p/,/_}.txt; echo "## $p"; cut -c1-150 $o; done
