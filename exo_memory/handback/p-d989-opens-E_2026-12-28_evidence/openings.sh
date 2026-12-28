# the built hub: the card taken away on purpose, no card at all, the old hub's six for the time its window shows, and twelve openings to the standing world
export CONSONANCE_PUPPETEER=C:/consonance-scratch/.tools/node_modules/puppeteer-core NO_COLOR=1
cd /c/consonance-scratch/e-d988-rec; one() { n=$1; e=$2; shift 2; node consonance/benches/bench.js use built-app --out Z:/consonance/e-d989/$n --exe Z:/consonance/e-d989/$e.exe --stores large "$@"; echo "$n exit $? $(date +%T)"; }
one lose new-hub --starts 1 --lose yes --wait 60 --most 100
one nocard new-hub --starts 1 --wait 45 --most 80 "--args=--disable-gpu --disable-software-rasterizer"
one old base-hub --starts 6 --until card --wait 20 --most 80
one dozen new-hub --starts 12 --wait 60 --most 280
