#!/bin/bash
# shoot.sh <area> <out name> <views> <clock,clock> [cols] : stills through the queue, then one sheet
until node C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js --status >/dev/null 2>&1; do sleep 10; done
A=$1; O=G:/consonance-temp/d760/rock/$2; V=$3; K=$4; cd C:/consonance-scratch/c-d760-rock-ev
ONLY=$A node look.cjs C:/consonance-scratch/c-d760-rock $O $V --clock $K --scale ${SCALE:-0.8} 2>&1 | grep -vE "powerPref|iridesc" | tail -16
P=(); for k in ${K//,/ }; do for v in ${V//,/ }; do P+=($O/${k}_$v.png); done; done; bash sheet.sh $O/sheet.jpg ${5:-2} 960 ${P[@]}
