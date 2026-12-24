# bash look.sh <name> <lights> <eyes>: pictures of the dressing, when no hold stands and his apps are shut
export NO_COLOR=1 NODE_NO_WARNINGS=1 CONSONANCE_PUPPETEER=C:/consonance-scratch/.tools/node_modules/puppeteer-core
[ -e C:/Consonance/data/heavy-run.hold ] && { echo "a hold stands"; exit 3; }
tasklist | grep -iE "t180-track-builder|T-180 hub preview|acs.exe" && { echo "his app is open"; exit 3; }
node C:/consonance-scratch/main-day/pcwatch.cjs --once
cd C:/consonance-scratch/p-d799-dress && node C:/Users/nname/Desktop/lighthouse/consonance/benches/bench.js use map-stills --checkout C:/consonance-scratch/p-d799-dress --areas drift,drift_paddock --lights "$2" --seat P --out C:/consonance-scratch/p-d799-out/$1 --eyes "$3" 2>&1 | tail -25
