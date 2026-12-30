# the same two openings to the tenth place under several settings, one after another: three.sh <name:exe:faults:args> ...
cd /z/consonance/b-d990; V=$(grep -o '"browser":"[^"]*"' "$APPDATA/com.solariz3d.t180-track-builder/shader-store.json" | cut -d'"' -f4)
for q in "$@"; do IFS=: read -r n e f a <<< "$q"; [ -f /c/Consonance/data/heavy-run.hold ] && { echo "HOLD before $n"; exit 0; }; tasklist | grep -iE "^(acs|t180-track)" && { echo "his is open, before $n"; exit 5; }
 mkdir -p $n/data; echo "{\"browser\":\"$V\",\"large\":false,\"waiting\":false,\"misses\":0,\"faults\":$f}" > $n/data/shader-store.json
 bash run.sh $n $e --openings 2 --flights 0 --places protos --quiet 40 --enough 10 --waits yes --most 400 "--args=$a" > $n.txt 2>&1; echo "== $n"; grep -E "kept|stands|WAITS|TENTH|FAILED|ENDED|TIME UP|HOLD" $n/look.log | cut -c1-420; done
