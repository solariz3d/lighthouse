# trial.sh <th|sakura> <name> <feet file or ''> [more lap_trial options]: the whole car outside the game: smooth, and six rough roads beside it
E=C:/consonance-scratch/e-l418; P=C:/consonance-scratch/d-to-l-1230/laptop-car-2-2026-12-30/laptop-car-2; K="C:/Program Files (x86)/Steam/steamapps/common/assettocorsa/content/tracks"; O=C:/consonance-scratch/c-l418-out/tr
t=$1; o=$2; f=$3; shift 3; X=(); case $t in th) C=$E-out/drive5/car/cars/$(ls $E-out/drive5/car/cars | head -1); T="$K/thunderhead_raceway"; Y=no_dogbowls;; sakura) C=$E-out/drive6/car/cars/$(ls $E-out/drive6/car/cars | head -1); T="$K/sakura_speedway"; Y=;; esac
F=(--set "{\"THROW\":1}"); [ -n "$f" ] && F+=(--feet $f); L=$E/driver/real/lap_trial.js; A=(--car $C/data --tree $P/from/builder --track "$T" --layout "$Y" --land $O/land "${F[@]}" "$@")
mkdir -p $O; node $L "${A[@]}" --out $O/${t}_$o > $O/${t}_$o.txt 2>&1 & node $L "${A[@]}" --roads 6 --out $O/${t}_${o}_r > $O/${t}_${o}_r.txt 2>&1 & wait
{ grep -E "ROUND" $O/${t}_$o.txt | cut -c1-260; tail -1 $O/${t}_${o}_r.txt | cut -c1-420; node C:/consonance-scratch/c-l418-out/foot5.cjs $O/${t}_$o/rows.json "$t $o"; } > $O/${t}_$o.sum; cat $O/${t}_$o.sum
