S=C:/consonance-scratch; TR="C:/Program Files (x86)/Steam/steamapps/common/assettocorsa/content/tracks/thunderhead_raceway"; L=Z:/consonance/b-d1002/roads/line; ID=thunderhead_raceway__no_dogbowls
one() { mkdir -p roads/$1; WI=$2 EV=$3 ST=$4 node ref/one/road.js $S/d-to-l-1230/laptop-car-2-2026-12-30/laptop-car-2/from/builder "$TR" no_dogbowls $L/t180_profile_$ID.csv $L/t180_up_$ID.csv roads/$1 > roads/$1.log 2>&1; echo "$1 done $(date +%T)"; }
one w8 8 4 2 & one w5 5 4 2 & wait; one w5e2 5 2 1 & one w3e2 3 2 1 & wait
