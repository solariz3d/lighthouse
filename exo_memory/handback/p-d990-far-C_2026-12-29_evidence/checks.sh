#!/usr/bin/env bash
# the written map beside today's, in parts that do not need each other, side by side
unset FORCE_COLOR; export NO_COLOR=1 FORCE_COLOR=0; D=Z:/consonance/c-d990; N=$D/map/t180b_world_look; O=Z:/consonance/b-d989/map/t180b_world_look; C=$D/checks; mkdir -p $C; cd C:/consonance-scratch/c-d988-rec || exit 1
R=consonance/tools/heavy-run.js; node $R --status >/dev/null || exit 9
part() { local n=$1; shift; local t0=$SECONDS; timeout 540 "$@" > $C/$n.txt 2>&1; echo "$n rc $? after $((SECONDS-t0)) s"; }
B="node --no-warnings --max-old-space-size=9000 consonance/benches/bench.js use"; EYES="seat: 330,2,0; hub: 60,14,120; nuclear: 3300,60,1200; canyon-a: -2760,237,4248; far-off: -2760,1000,4248; ring: 145,20,0; over the hub: 0,300,0"
case $1 in
 weigh) part weigh_new $B world/kn5-weight --seat Cw1 --out $C/w1 --kn5 $N --needs 100,300 --eyes "$EYES" --by sight --follows yes & part weigh_old $B world/kn5-weight --seat Cw2 --out $C/w2 --kn5 $O --needs 100,300 --eyes "$EYES" --by sight --follows yes &
   (cd $N && find . -type f -print0 | sort -z | xargs -0 -P 4 -n 4 sha256sum | sort -k2 > $D/map/t180b_world_look.sha256; echo "sums $(wc -l < $D/map/t180b_world_look.sha256)") & wait;;
 look) # today as the game draws it now (16 times the written distance), and the new map as its script will have it (1.5)
   P="--checkout C:/consonance-scratch/c-d988 --stops $D/try/places.json --size 2560x1440"
   part pic_new $B world/kn5-picture --seat Cn --out $C/pic_new --kn5 $N $P --reach 1.5 & part pic_old $B world/kn5-picture --seat Co --out $C/pic_old --kn5 $O $P --reach 16 & wait
   part differ node $D/try/differ.js $C/pic_old $C/pic_new; cat $C/differ.txt;;
 gone) part gone $B world/gone-or-new --seat Cg --out $C/gone --old $O --new $N --cell 1 --jobs 4 --rows 60 --least 5; tail -12 $C/gone.txt;;
esac
