#!/bin/bash
# bash lap.sh: whole laps outside the game with this branch's air on both jump tracks; the way in the hands' trial, smooth and rough
cd /z/consonance/c-d999; R=C:/consonance-scratch/c-d994/driver; W=Z:/consonance/e-d998/whole; A=G:/SteamLibrary/steamapps/common/assettocorsa/content/tracks
rl(){ rm -rf car_$1; cp -r $W/$1/cars/e_d998_$1 car_$1; cp $R/real/t180_air.lua $R/real/t180_feet.lua $R/jump/t180_jump.lua car_$1/data/; node $R/real/real_lap.js car_$1 --track $2 --log rl_$1.log > rl_$1.txt 2>&1; echo "real_lap $1 exit $? red $(grep -c ^RED rl_$1.txt)"; }
hl(){ rm -rf hc_$1; cp -r $W/c80p/cars/e_d998_c80p/data hc_$1; for x in "way.csv t180_profile" "way.up.csv t180_up" "way.speeds.csv t180_speeds"; do set -- $1 $x "$2" "$3" "$4"; cp ${P:-cw}/$2 hc_$1/$3_centrifuge.csv; done; }
hands(){ n=$1; shift; hl $n; node $R/real/hands_lap.js --car hc_$n --tree Z:/consonance/p-d987/builder --track $A/centrifuge --layout "" --pace 0.8 --out ho_$n "$@" > ho_$n.txt 2>&1; echo "hands $n exit $?"; }
rl t80o thunderhead_raceway__no_dogbowls & rl s60 sakura_speedway & hands s & hands r3 --rough 0.25 --seed 3 & hands r7 --rough 0.25 --seed 7 & wait
