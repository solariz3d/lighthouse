#!/bin/bash
# [TRACK=sakura] lay.sh <n> <name> <throw part> [track_car options, as --set k=v]: builds a thrown car for Thunderhead (or Sakura), nothing set for the track, from the branch e-l418 and lays one drive. Starts nothing,
# and writes no .ready: that is written by hand, with what is expected, after the car has been looked at.
set -e
test ! -e /c/Consonance/data/heavy-run.hold || { echo HOLD; exit 1; }
n=$1; name=$2; part=$3; shift 3
O=C:/consonance-scratch/e-l420-out; D=$O/drive$n; B=C:/consonance-scratch/e-l420
[ -e "$D" ] && { echo "there already: $D"; exit 1; }
[ -z "$(git -C $B status --porcelain -- driver harness)" ] || { echo "the branch has uncommitted changes"; exit 1; }
P=C:/consonance-scratch/d-to-l-1230/laptop-car-2-2026-12-30/laptop-car-2; K="C:/Program Files (x86)/Steam/steamapps/common/assettocorsa/content/tracks"; S=C:/consonance-scratch/d-to-l-1230
case ${TRACK:-th} in
  th) F=$P/from/thunderhead; T="$K/thunderhead_raceway"; Y=no_dogbowls; LI=$F/t180_profile_thunderhead_raceway__no_dogbowls.csv; UP=$F/t180_up_thunderhead_raceway__no_dogbowls.csv; PIT=$S/made-on-L/t84q/line;;
  sakura) F=$S/laptop-car-2026-12-30; T="$K/sakura_speedway"; Y=; LI=$F/from/sakura/way.csv; UP=$F/from/sakura/way.up.csv; PIT=$F/built/s62/line;;
  *) echo "which track: $TRACK"; exit 1;;
esac
mkdir -p $D/queue $D/runs $D/work
node --max-old-space-size=2800 $B/driver/real/track_car.js "$T" "$Y" $D/car --tree $P/from/builder --can $P/from/t180_car.txt --car $P/from/ohyeah2389_t180_mach6 --name e_d420_$name --setup $P/from/his_lap_1230.ini --stab -3 --throw $part --line $LI --up $UP --set THROW=1 "$@" > $D/build.txt 2>&1 || { tail -5 $D/build.txt; exit 1; }
cp $PIT/t180_pit_*.csv $D/car/line/
cp C:/consonance-scratch/lib-swarm2-1231/JOIN/drive7/work/hashes.json $D/work/
node $B/driver/real/real_order.js $D/car/cars/e_d420_$name --out $D/queue/C-1-$name >> $D/build.txt 2>&1 || { tail -5 $D/build.txt; exit 1; }
git -C $B log --oneline -1 > $D/commit.txt; MIN=$(sed -n "s/.*, \([0-9]*\) at the very most.*/\1/p" $D/build.txt); [ -n "$MIN" ] || { echo "no word on how long it holds the machine"; exit 1; }
sed "s#e-l418-out/drive0/#e-l420-out/drive$n/#g; s@^# drive 0:.*@# drive $n: $name, one lap; ends by itself; his folders listed before and compared after@" C:/consonance-scratch/e-l418-out/drive0.go.sh | sed "s@C:/consonance-scratch/e-l418/@C:/consonance-scratch/e-l420/@g; s/+8 minutes/+$MIN minutes/" > $O/drive$n.go.sh
echo "laid: $D from $(cat $D/commit.txt)"; grep -i thrown $D/build.txt | tail -2
echo "start: bash $O/drive$n.go.sh | stop file: $D/work/STOP | read: bash $O/drive.read.sh $D/runs/C-1-$name $D/car/line"
