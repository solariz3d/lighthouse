# oo.sh <name> <more settings of on-off>
[ -e /c/Consonance/data/heavy-run.hold ] && { echo HOLD; exit; }
R=C:/consonance-scratch; N=$1; shift; export CONSONANCE_PUPPETEER=$R/.tools/node_modules/puppeteer-core
node C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js --run --priority belownormal --cmd "E D897 on-off $N" -- node $R/a-d862-out/guard.cjs node $R/e-d797-seams-rec/consonance/benches/world/on-off/run.js --root $R/e-d812-whole --out $R/e-d897-out/$N --ac G:/SteamLibrary/steamapps/common/assettocorsa "$@" > $R/e-d897-out/$N.log 2>&1; echo "exit $?" >> $R/e-d897-out/$N.log; grep -v "^heavy-run: waiting" $R/e-d897-out/$N.log | tail -20 | cut -c1-900
