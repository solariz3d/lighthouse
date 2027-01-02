#!/bin/bash
# the cost of a frame, before and after, turn about, by night with every lamp lit: the hub's view, and at a proto in the hall; then at the stage
J=Z:/consonance/c-d1016/join; A=C:/consonance-scratch/c-d988; B=C:/consonance-scratch/c-d1016-before; G=G:/SteamLibrary/steamapps/common/assettocorsa; F=C:/Users/nname/Desktop/lighthouse/consonance/benches/world/frame-times/close.js
t() { EXTRA="--exclusive --timing" PRIO= bash $J/one.sh cost_$1 node $3 --hub $2 --out $J/cost --name $1 --cars-from $G --views "hub view" --clock 2026-12-21T22:00:00 --seconds 4 --most 200 || exit 1; }
t before1 $B $F; t after1 $A $F; t after2 $A $J/close_last.js; t before2 $B $F
