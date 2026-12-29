# the one timing visit: everything under one hold. visit.sh
[ -f /c/Consonance/data/heavy-run.hold ] && [ -z "$CONSONANCE_HEAVY_RUN_TOKEN$HEAVY_RUN_TOKEN" ] && echo "(a hold stands: this run's own)"
export CONSONANCE_PUPPETEER=C:/consonance-scratch/.tools/node_modules/puppeteer-core NO_COLOR=1; cd /c/consonance-scratch/b-d988-rec; D=Z:/consonance/b-d990
V=$(grep -o '"browser":"[^"]*"' "$APPDATA/com.solariz3d.t180-track-builder/shader-store.json" | cut -d'"' -f4)
one() { n=$1; e=$2; shift 2; tasklist | grep -iE "^(acs|t180-track)" && { echo "his is open, before $n"; exit 5; }; mkdir -p $D/$n/data; echo "{\"browser\":\"$V\",\"large\":false,\"waiting\":false,\"misses\":0,\"faults\":0}" > $D/$n/data/shader-store.json
 node consonance/benches/bench.js use built-app --out $D/$n --exe $D/$e.exe "$@" > $D/$n.txt 2>&1; echo "== $n"; grep -vE "OUT |WAITS [a-z_]+:" $D/$n/look.log | cut -c1-520; }
O="--openings 2 --flights 0 --places protos --quiet 40 --enough 10 --waits yes --most 300"




one v_new new-hub6 $O "--args=--in-process-gpu --disable-skia-graphite"
one v_apart new-hub6 $O
