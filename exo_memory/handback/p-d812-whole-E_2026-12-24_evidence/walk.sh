# walk.sh <name> <steps file>: the app's pages from the hub's entry, steps done, through the page bench and the lock
[ -f C:/Consonance/data/heavy-run.hold ] && { echo HOLD; exit 1; }
node C:/consonance-scratch/main-day/pcwatch.cjs --once
export CONSONANCE_PUPPETEER=C:/consonance-scratch/.tools/node_modules/puppeteer-core
cd C:/consonance-scratch/e-d812-whole-rec
timeout 360 node C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js --run --priority belownormal --cmd "D812 whole: $1" -- "$(cygpath -w "$(which node)")" C:/consonance-scratch/e-d812-whole-rec/consonance/benches/bench.js use app-page --checkout C:/consonance-scratch/e-d812-whole --page "app/home/index.html?demo=ok&world=never" --saves yes --sizes 1600x900 --out C:/consonance-scratch/e-d812-out/$1 --steps "$(tr '\n' ' ' < C:/consonance-scratch/e-d812-out/$2)" 2>&1 | grep -v 'status of 404' | sed 's/^1600x900: //'
