#!/bin/bash
# check4.sh <weights or ''> <out name> [net.lua] [seat tree]: the seat check on the four recordings, side by side
[ -f /c/Consonance/data/heavy-run.hold ] && exit 9
S=C:/consonance-scratch; B=${4:-$S/b-l420}; NET=${3:-$B/driver/brain/net/net.lua}; O=Z:/consonance/b-d1002/check/$2
export LUA51_DLL="C:/Program Files/obs-studio/bin/64bit/lua51.dll"; TH=thunderhead_raceway__no_dogbowls
one() { mkdir -p $O/$1; node $B/driver/brain/seat/seat_test.js $S/$2/car/cars/*/data $S/$2/runs/C-1-* ${ROADS:-$S/b-l420-out/road2} $3 $NET $O/$1 $W > $O/$1.txt 2>&1; echo "== $1: exit $?, $(grep -c '^ok' $O/$1.txt) ok, $(grep -c '^RED' $O/$1.txt) red"; grep -E '^RED|rror|REFUSED' $O/$1.txt | cut -c1-300; }
W=$1
one drive84 e-l420-out/drive84 $TH & one throw08 e-l420-out/drive2c $TH & one sak09 e-l418-out/drive3 sakura_speedway & one cen09 e-l418-out/drive4 centrifuge & wait
