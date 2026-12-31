#!/bin/bash
# the hands' trial of one car:  bash one.sh <short> <seed or 0 for a smooth road> [parts 8]
[ -f /c/Consonance/data/heavy-run.hold ] && exit 9
cd /z/consonance/e-d1001/whole; TR=G:/SteamLibrary/steamapps/common/assettocorsa/content/tracks; Y=
case $1 in t*) T=thunderhead_raceway Y=no_dogbowls;; c*) T=centrifuge;; s*) T=sakura_speedway;; esac
K=${3:-8}; P=0.$(echo $1 | tr -dc 0-9 | cut -c1-2); o=$1/hands_k$K; [ "$2" != 0 ] && { o=$1/hands_k${K}_r$2; R="--rough 0.25 --seed $2"; }
NODE_OPTIONS=--max-old-space-size=2000 node ${W:-C:/consonance-scratch/e-d994}/driver/real/hands_lap.js --car $1/cars/e_d999j_$1/data --tree Z:/consonance/p-d987/builder --track $TR/$T --layout "$Y" --pace $P --out $o --parts $K $R > $o.txt 2>&1; echo "$1 seed $2: $(tail -1 $o.txt | cut -c1-160) | $(grep -c LEAVES $o.txt) leaves $(grep -oE 'edge -?[0-9.]+ m at row [0-9]+' $o.txt | sort -k2 -n | head -1)"
