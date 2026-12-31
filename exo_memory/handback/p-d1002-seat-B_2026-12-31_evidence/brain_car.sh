#!/bin/bash
# brain_car.sh <weights.txt> <name: b_d902_t3, a letter, _d, a number that does not begin with 1, _what> [track id] [more for build.js]
# On the desktop: the real car with that brain in it, its order, and the launcher. Starts nothing, writes only under Z:/consonance/b-d1002/car/<name>.
# ROADS=<folder of middle.js's roads> for other roads than the night's; PIT=<csv> for a track without a pit line in l416-base; NET=, TREE= for another reader or seat
set -e
[ $# -ge 2 ] || { sed -n 2,4p "$0"; exit 1; }
W=$(cygpath -m "$(realpath "$1")"); N=$2; ID=${3:-thunderhead_raceway__no_dogbowls}; shift; shift; shift || true
S=C:/consonance-scratch; B=${TREE:-$S/b-l420}; O=Z:/consonance/b-d1002; D=$O/car/$N; P=$S/d-to-l-1230/laptop-car-2-2026-12-30/laptop-car-2
NET=${NET:-$B/driver/brain/net/net.lua}; ROADS=${ROADS:-$S/b-l420-out/road2}; PIT=${PIT:-$S/l416-base/lines/t180_pit_$ID.csv}
no() { echo "NOT BUILT: $1"; exit 1; }
[ -f /c/Consonance/data/heavy-run.hold ] && no "a timing holds the machine"
[ -e "$D" ] && no "$D is there already; give another name"
[ -f "$W" ] || no "no weights at $W"; [ -f "$PIT" ] || no "no pit line $PIT; name one with PIT=<csv>"
mkdir -p "$D/queue" "$D/runs"
node $B/driver/real/build.js $P/from/ohyeah2389_t180_mach6 $D/car/cars --name $N --setup $P/from/his_lap_1230.ini --stab -3 --file $P/from/t180_car.txt --brain "$W" --net $NET --road $ROADS/t180_one_${ID}_road.txt "$@"
node $B/driver/real/real_order.js $D/car/cars/$N --pit $PIT --out $D/queue/C-1-$N
grep -q MOVE_CAR "$D/queue/C-1-$N/order.json" && { echo "NOT READY: the order moves the car at the green"; exit 1; }
LIMIT=$(node -e "process.stdout.write(String(JSON.parse(require('fs').readFileSync('$D/queue/C-1-$N/order.json','utf8')).limit_s))")
[[ $LIMIT =~ ^[0-9]{2,4}$ ]] || { echo "NOT READY: the order's time limit reads '$LIMIT'"; exit 1; }
# one work folder for all cars: a run that was cut off is seen by the next start, whichever car that is, and nothing starts before his folders are as they were
cat > "$D/go.sh" <<G
#!/bin/bash
# one drive of $N; ends by itself; his folders listed before and compared after. The four below are set only by the try on copies
WORK=\${WORK:-$O/work}; RUNS=\${RUNS:-$D/runs}; STORE=\${STORE:-$O/store}; HEAVY=\${HEAVY:-C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js}
no() { echo "NOT STARTED: \$1"; exit 1; }
[ -e /c/Consonance/data/heavy-run.hold ] && no "a hold stands"
tasklist | grep -iE '^(acs|AssettoCorsa|Content Manager|acmanager)' && no "the game or its manager is open"
[ -e \$WORK/STOP ] && no "\$WORK/STOP is there"
[ -e \$RUNS/C-1-$N ] && no "this drive has been started before: build the car again under another name"
mkdir -p \$WORK
node $B/harness/tools/queue987.js $D/queue \$RUNS \$WORK --store \$STORE --until "\$(date -u -d "+$((LIMIT + 600)) seconds" +%Y-%m-%dT%H:%M:%SZ)" --heavy \$HEAVY --once
G
echo "ready: bash $D/go.sh"
