#!/bin/bash
# again.sh <new name> <old drive folder> <harness tree>: the very same car and order in a new folder; only the paths of the order are the new folder's. Starts nothing.
set -e
O=C:/consonance-scratch/e-l420-out; D=$O/drive$1; F=$2; H=$3
[ -e $D ] && { echo "there already: $D"; exit 1; }
mkdir -p $D/runs $D/work; cp -rp $F/car $F/queue $D/; cp C:/consonance-scratch/lib-swarm2-1231/JOIN/drive7/work/hashes.json $D/work/
sed -i "s#$F/car/#$D/car/#g; s#$F/queue/#$D/queue/#g" $D/queue/*/order.json
diff -rq $F/car $D/car && echo "$1: car the same, every file"
diff $F/queue/*/order.json $D/queue/*/order.json || true
cat > $D.go.sh <<E
#!/bin/bash
[ -e $D/work/STOP ] && { echo "NOT STARTED: STOP is there"; exit 1; }
[ -e $D/work/queue.log ] && { echo "NOT STARTED: this drive has been started before"; exit 1; }
node $H/harness/tools/queue987.js $D/queue $D/runs $D/work --store C:/consonance-scratch/l416-game/store --until "\$(date -u -d '+8 minutes' +%Y-%m-%dT%H:%M:%SZ)" --heavy C:/Consonance/lighthouse/consonance/tools/heavy-run.js --once
E
