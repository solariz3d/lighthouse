#!/bin/bash
# hold.sh <which>: one hold's rows, six minutes at most, ended by itself
B=C:/consonance-scratch/e-d797-seams-rec/consonance/benches/world/frame-times/close.js; T=C:/consonance-scratch/lib-24h-now; O=C:/consonance-scratch/e-d982-out/rows
NEW=G:/SteamLibrary/steamapps/common/assettocorsa; OLD=Z:/ac_backup_2026-12-24
export CONSONANCE_PUPPETEER=C:/consonance-scratch/.tools/node_modules/puppeteer-core NO_COLOR=1; unset FORCE_COLOR
case "$(git -C $T rev-parse HEAD)" in c87932cc*) ;; *) echo "ANOTHER TREE"; exit 2;; esac
tasklist | grep -iE '^(acs|t180-track-builder)\.exe' && { echo "his game or his builder is open: not run"; exit 3; }
C="node $B --hub $T --out $O"; date +%T
case $1 in
 rehearse) $C --name rehearse --rehearse yes --cars-from $NEW --settle 5 --most 60 --seconds 1.2 --fly no ;;
 rehearse-old) $C --name rehearse-old --rehearse yes --cars-from $OLD --settle 5 --most 110 --seconds 1.2 --fly no --beside C:/consonance-scratch/e-d982-out/load.txt ;;
 one) $C --name new --cars-from $NEW --settle 190 --most 345 --seconds 4 --fly no --parts whole,glass,mirror,others,this,whole ;;
 two) $C --name new-every --cars-from $NEW --settle 150 --most 345 --seconds 4 --fly no --views near --sweep yes ;;
 three) $C --name old --cars-from $OLD --settle 150 --most 345 --seconds 4 --fly no --views near --sweep yes ;;
 four) $C --name noprotos --cars-from $NEW --protos no --settle 80 --most 118 --seconds 4 --fly no --views near; $C --name small --cars-from $NEW --window 1280x720 --settle 80 --most 118 --seconds 4 --fly no --views near; $C --name clock --cars-from $NEW --clock 2026-12-27T17:02:00Z --settle 80 --most 118 --seconds 4 --fly no --views near ;;
 five) $C --name load --cars-from $NEW --settle 120 --most 345 --seconds 4 --fly no --views near --beside C:/consonance-scratch/e-d982-out/load.txt ;;
 old-short) $C --name rehearse-old --rehearse yes --cars-from $OLD --settle 190 --most 300 --seconds 1 --fly no --views near --beside C:/consonance-scratch/e-d982-out/load.txt ;;
esac; echo "$1 rc $? $(date +%T)"
