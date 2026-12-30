export CONSONANCE_PUPPETEER=C:/consonance-scratch/.tools/node_modules/puppeteer-core NO_COLOR=1
cd /c/consonance-scratch/b-d988-rec; V=$(grep -o '"browser":"[^"]*"' "$APPDATA/com.solariz3d.t180-track-builder/shader-store.json" | cut -d'"' -f4)
one() { n=$1; f=$2; shift 2; tasklist | grep -qiE "^(acs|t180-track)" && { echo "his is open"; exit 5; }; mkdir -p Z:/consonance/b-d990/$n/data; echo "{\"browser\":\"$V\",\"large\":false,\"waiting\":false,\"misses\":0,\"faults\":$f}" > Z:/consonance/b-d990/$n/data/shader-store.json
 node consonance/benches/bench.js use built-app --out Z:/consonance/b-d990/$n --exe Z:/consonance/b-d990/old-hub.exe --openings 2 --flights 0 --places breakers --quiet 12 --most 290 "$@" >/dev/null 2>&1; echo "== $n"; grep -E "stands|the places:|kept|TIME|FAILED|ENDED" Z:/consonance/b-d990/$n/look.log | cut -c1-200; }
one m_inside 0
one m_apart 2 --args=--gpu-disk-cache-size-kb=131072
one m_twice 2 "--args=--gpu-disk-cache-size-kb=131072 --enable-features=AggressiveShaderCacheLimits"
