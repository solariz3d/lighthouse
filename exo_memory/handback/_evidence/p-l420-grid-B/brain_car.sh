#!/bin/bash
# brain_car.sh <weights.txt> <name, as e_d420_l1end> [track id] [more for build.js]: the real car with that brain in it, its order for the queue, and the launcher. Starts nothing.
# It writes b-l420-out/car/<name>/ : car/cars/<name>, queue/C-1-<name>/order.json, go.sh
set -e
W=$(realpath "$1"); N=$2; ID=${3:-thunderhead_raceway__no_dogbowls}; shift; shift; shift || true
S=C:/consonance-scratch; B=$S/b-l420; O=$S/b-l420-out; D=$O/car/$N; P=$S/d-to-l-1230/laptop-car-2-2026-12-30/laptop-car-2; NET=${NET:-$S/c-l420/driver/brain/net/net.lua}
PIT=${PIT:-$S/l416-base/lines/t180_pit_$ID.csv}
[ -f /c/Consonance/data/heavy-run.hold ] && { echo "NOT BUILT: a timing holds the machine"; exit 1; }
[ -e "$D" ] && { echo "NOT BUILT: $D is there already; give another name"; exit 1; }
[ -f "$W" ] || { echo "NOT BUILT: no weights at $W"; exit 1; }; [ -f "$PIT" ] || { echo "NOT BUILT: no pit line $PIT; name one with PIT=<csv>"; exit 1; }
mkdir -p "$D/queue" "$D/runs" "$D/work"
node $B/driver/real/build.js $P/from/ohyeah2389_t180_mach6 $D/car/cars --name $N --setup $P/from/his_lap_1230.ini --stab -3 --file $P/from/t180_car.txt --brain "$(cygpath -m "$W")" --net $NET --road $O/road2/t180_one_${ID}_road.txt "$@"
node $B/driver/real/real_order.js $D/car/cars/$N --pit $PIT --out $D/queue/C-1-$N
# it starts from its own place on the grid: an order that moves it is refused (a move at the green also knocks the box out of first, for 5 s)
grep -q MOVE_CAR "$D/queue/C-1-$N/order.json" && { echo "NOT READY: the order moves the car at the green"; exit 1; }
cat > "$D/go.sh" <<G
#!/bin/bash
# one drive of $N; ends by itself; his folders listed before and compared after
[ -e /c/Consonance/data/heavy-run.hold ] && { echo "NOT STARTED: hold"; exit 1; }
tasklist | grep -iE '^(acs|AssettoCorsa|Content Manager|acmanager)' && { echo "NOT STARTED: the game or its manager is open"; exit 1; }
[ -e $D/work/STOP ] && { echo "NOT STARTED: $D/work/STOP is there"; exit 1; }
[ -e $D/work/queue.log ] && { echo "NOT STARTED: this drive has been started before"; exit 1; }
node $S/e-l420/harness/tools/queue987.js $D/queue $D/runs $D/work --store $S/l416-game/store --until "\$(date -u -d '+8 minutes' +%Y-%m-%dT%H:%M:%SZ)" --heavy C:/Consonance/lighthouse/consonance/tools/heavy-run.js --once
G
echo "ready: bash $D/go.sh"
