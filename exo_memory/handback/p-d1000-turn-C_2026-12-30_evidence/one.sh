#!/bin/bash
# bash one.sh <name> <way folder or -> <pace> <seed>
cd /z/consonance/c-d1000; R=C:/consonance-scratch/c-d994/driver; I=thunderhead_raceway__no_dogbowls; T=G:/SteamLibrary/steamapps/common/assettocorsa/content/tracks/thunderhead_raceway; n=m_$1_$4; l=$2
rm -rf ht_$n; cp -r Z:/consonance/e-d999/whole/t84/cars/e_d999_t84/data ht_$n; [ $l = - ] || { cp $l/way.csv ht_$n/t180_profile_$I.csv; cp $l/way.up.csv ht_$n/t180_up_$I.csv; cp $l/way.speeds.csv ht_$n/t180_speeds_$I.csv; }
node $R/real/hands_lap.js --car ht_$n --tree Z:/consonance/p-d987/builder --track $T --layout no_dogbowls --pace $3 --out hot_$n --rough 0.25 --seed $4 > hot_$n.txt 2>&1
echo "$1 seed $4 exit $? | $(grep -hE '^(NOT )?ROUND' hot_$n.txt | cut -c1-90) | lost: $(grep -oE 'LEAVES at row [0-9]+' hot_$n.txt | grep -oE '[0-9]+' | tr '\n' ' ')| edges under 1 m: $(grep -oE 'nearest wheel to an edge (-|0\.)[-0-9.]* m at row [0-9]+' hot_$n.txt | sed 's/nearest wheel to an edge //' | tr '\n' ';')"; rm -rf ht_$n
