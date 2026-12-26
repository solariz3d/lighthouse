# see.sh <name> <args...>
[ -e /c/Consonance/data/heavy-run.hold ] && { echo HOLD; exit; }
R=C:/consonance-scratch; export CONSONANCE_PUPPETEER=$R/.tools/node_modules/puppeteer-core CONSONANCE_HEAVY_WAIT_MS=5400000; O=$R/e-d885-out; n=$1; shift
cd $R/e-d797-seams-rec && node C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js --run --priority belownormal --cmd "E D885 $n" -- node $R/a-d862-out/guard.cjs node ${BENCH:-consonance/benches/world/frame-times/shotsees.js} --hub $R/e-d812-whole --out $O --name $n --cars-from G:/SteamLibrary/steamapps/common/assettocorsa "$@" > $O/$n.log 2>&1; echo "exit $?" >> $O/$n.log; tail -60 $O/$n.log | cut -c1-600
