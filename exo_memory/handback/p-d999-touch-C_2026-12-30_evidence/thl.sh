#!/bin/bash
cd /z/consonance/c-d999; R=C:/consonance-scratch/c-d994/driver; I=thunderhead_raceway__no_dogbowls; T=G:/SteamLibrary/steamapps/common/assettocorsa/content/tracks/thunderhead_raceway
h(){ n=$1; l=$2; shift 2; rm -rf ht_$n; cp -r Z:/consonance/e-d998/whole/t80o/cars/e_d998_t80o/data ht_$n; [ $l = - ] || { cp $l/way.csv ht_$n/t180_profile_$I.csv; cp $l/way.up.csv ht_$n/t180_up_$I.csv; cp $l/way.speeds.csv ht_$n/t180_speeds_$I.csv; }
node $R/real/hands_lap.js --car ht_$n --tree Z:/consonance/p-d987/builder --track $T --layout no_dogbowls --pace 0.8 --out hot_$n "$@" > hot_$n.txt 2>&1; echo "$n exit $? $(grep -hE 'ROUND|LEAVES' hot_$n.txt | tail -1 | cut -c1-120)"; }
h s th1 & h r3 th1 --rough 0.25 --seed 3 & h r7 th1 --rough 0.25 --seed 7 & h o7 - --rough 0.25 --seed 7 & wait
