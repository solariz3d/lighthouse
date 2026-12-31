#!/bin/bash
# bash ways.sh : Centrifuge's clear way from the laid way (w) and from the line before it (o), both at once
cd /z/consonance/c-d999; T=G:/SteamLibrary/steamapps/common/assettocorsa/content/tracks/centrifuge; B=Z:/consonance/p-d987/builder; C=Z:/consonance/e-d998/whole/c80p/cars/e_d998_c80p/data; I=centrifuge
go(){ node C:/consonance-scratch/c-d994/driver/lines/way.js $B $T "" $2 $3 Z:/consonance/c-d999/$1 --can Z:/consonance/a-d997/can/t180_car.txt --car $C --beside Z:/consonance/e-d996/whole/cf7/read/pits.dummies.json --keep 5.5 --rounds ${R:-3} --clear > $1.txt 2>&1; e=$?; echo "$1 exit $e"; return $e; }
O=Z:/consonance/e-d996/whole/cf7/line
go cw $C/t180_profile_$I.csv $C/t180_up_$I.csv & a=$!
go co $O/t180_profile_$I.csv $O/t180_up_$I.csv & b=$!
wait $a; x=$?; wait $b; y=$?; exit $((x+y))
