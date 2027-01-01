#!/bin/bash
cd C:/consonance-scratch/a-l421-out; S=C:/consonance-scratch; P=$S/d-to-l-1230/laptop-car-2-2026-12-30/laptop-car-2/from; ID=G_ID
export GROUND="Z:/consonance/a-d1005/older/roads/road|$ID" NODE_OPTIONS="--require C:/consonance-scratch/a-l421-out/groundhook.cjs"
L=${1:-r2}; O=${2:-car}; rm -rf "$O"; nice -n 15 node $S/a-l420/driver/real/track_car.js stand/TRACK_G LAYOUT_G $O --tree $P/builder --can $P/t180_car.txt --car $P/ohyeah2389_t180_mach6 --setup $P/his_lap_1230.ini --name a_d421_G_08 --stab -3 --throw 0.8 --line $L/line/t180_profile_$ID.csv --up $L/line/t180_up_$ID.csv
