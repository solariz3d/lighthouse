#!/bin/bash
# at.sh <version>..: at.exe in the car of the pairs (k_1l) and in k_1m; names are looked for here, then at Charlie's
[ -f /c/Consonance/data/heavy-run.hold ] && exit 9; cd /c/consonance-scratch/b-l421-out/slide; V=(); for v in "$@"; do for h in versions C:/consonance-scratch/c-l421-out/versions C:/consonance-scratch/b-l421-out/versions; do [ -d $h/$v ] && { V+=($h/$v); break; }; done; done
for k in ${CARS:-k_1l k_1m}; do echo "== $k"; nice -n 15 exe/at.exe C:/consonance-scratch/a-l421-out/roads_$k.txt C:/consonance-scratch/b-l420/driver/brain/page/page.txt ways_th_o.txt "${V[@]}"; done
