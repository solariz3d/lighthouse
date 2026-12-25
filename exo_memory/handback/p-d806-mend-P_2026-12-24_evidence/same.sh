cd C:/consonance-scratch/p-d806-mend-rec || exit 9
export CONSONANCE_PUPPETEER=C:/consonance-scratch/.tools/node_modules/puppeteer-core
node C:/consonance-scratch/main-day/pcwatch.cjs --once
node C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js --run --priority belownormal --cmd "map stills same, p-d806-mend" -- node consonance/benches/bench.js use world/map-stills --checkout C:/consonance-scratch/p-d806-mend --same C:/consonance-scratch/p-d799-land --eyes C:/consonance-scratch/p-d806-out/eyes.json --lights noon,night --out C:/consonance-scratch/p-d806-out/same2 --seat P
echo "exit $?"
