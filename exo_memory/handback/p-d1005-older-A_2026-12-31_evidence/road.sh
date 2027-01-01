#!/bin/bash
# road.sh: grid Long from the game's folder (only read) to one row of the list of roads, into Z:/consonance/a-d1005/older/roads. Stops itself over 4 GB, on a hold, or when the game opens
S=C:/consonance-scratch; P=$S/d-to-l-1230/laptop-car-2-2026-12-30/laptop-car-2/from; G=G:/SteamLibrary/steamapps/common/assettocorsa; O=Z:/consonance/a-d1005/older/roads; mkdir -p $O
[ -f /c/Consonance/data/heavy-run.hold ] && { echo "a hold stands"; exit 1; }
nice -n 15 node $S/a-l420/driver/brain/place/road_row.js "Z:/consonance/a-d1005/older/track/TRACK_G" LAYOUT_G $O --one $S/l-one/driver/one --middle $S/b-l420/driver/brain/page/middle.js --tree $P/builder --can $P/t180_car.txt --car "$G/content/cars/ohyeah2389_t180_mach6" --setup $P/his_lap_1230.ini --plant Z:/consonance/b-d1005/car/k_1z_1.txt --name a_d905_grid_08 --line Z:/consonance/a-d1005/older/line_profile.csv --up Z:/consonance/a-d1005/older/line_up.csv > road.log 2>&1 & 
j=$!; most=0; while kill -0 $j 2>/dev/null; do sleep 4; m=$(tasklist //FI "IMAGENAME eq acs.exe" //NH | grep -c acs.exe); [ "$m" -gt 0 ] && { echo "the game opened"; kill $j; break; }; done; wait $j; echo "exit $?" >> road.log
