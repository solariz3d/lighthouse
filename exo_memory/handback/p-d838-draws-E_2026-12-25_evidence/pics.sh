#!/bin/bash
# pics.sh <before|after> <noon|night>: the hub and four eyes, photographed, and the draws of each by pass. No timing is taken from it.
export CONSONANCE_PUPPETEER=C:/consonance-scratch/.tools/node_modules/puppeteer-core
[ "$1" = before ] && H=C:/consonance-scratch/e-d809-time || H=C:/consonance-scratch/e-d801-dishes
[ "$2" = night ] && M="--clock 2026-12-21T22:00:00 --bare yes" || M="--clock 2026-12-21T12:00:00"
exec node C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js --run --priority belownormal --cmd "E D838 pictures $1 $2" -- node C:/consonance-scratch/e-d797-seams-rec/consonance/benches/world/frame-times/tour.js --hub $H --out C:/consonance-scratch/e-d838-out/$1-$2 --name $1 $M --cars-from G:/SteamLibrary/steamapps/common/assettocorsa --places hub --eyes "car3: -42.62,0.89,1.70 to -32.60,0.68,0.75; car10: 42.35,4.89,1.70 to 32.39,3.74,0.75; flat: -24.31,11.75,1.65 to -21.81,-24.23,0.5; high: -25.21,12.18,5 to -21.81,-24.23,0.5" --lines none --list yes --stand yes
