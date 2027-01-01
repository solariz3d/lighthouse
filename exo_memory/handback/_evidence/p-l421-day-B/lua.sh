#!/bin/bash
# lua.sh <exe> <folder for versions> <run> <millions>: the day's recipe in small (4 places of 20 cars), on the laptop's own paths, for "the same weights or not"
[ -f /c/Consonance/data/heavy-run.hold ] && exit 9
C=C:/consonance-scratch/c-l421-out; mkdir -p "$2"
exec "$1" C:/consonance-scratch/a-l421-out/roads_k_1l.txt C:/consonance-scratch/c-l420/driver/brain/page/page.txt "$2" "$3" --from $C/versions/l2_him-4 --kept sakura_speedway --springs 1 --grip own --seed 1 --places 4 --cars 20 --batch 4 --threads 3 --millions "$4" --judge 0.02 --chance 1 --stick_chance 0.04 --lost 558 --flat 1 --to_flat 0.5 --calm 2 --pull 1 --floor 0.5 --fade 0.5 --teacher C:/consonance-scratch/b-l421-out/versions/both1-best --ways $C/ways_th_o.txt,$C/ways_g.txt --button ways --blind 8 --begins $C/begins_long.txt --begins_share 0.6 --slides 0.5 --swing 1 --spread 1 --again 0.5 --slower 0.5 --stand 0.03 --brake 600 --feed OWN --aside acs.exe
