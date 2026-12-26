#!/bin/bash
[ -e /c/Consonance/data/heavy-run.hold ] && exit 7
export CONSONANCE_PUPPETEER=C:/consonance-scratch/.tools/node_modules/puppeteer-core
cd C:/consonance-scratch/e-d803-farcars
node C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js --run --priority belownormal --cmd "E D925 the panel" -- node C:/consonance-scratch/e-d797-seams-rec/consonance/benches/bench.js use app-page --checkout C:/consonance-scratch/e-d803-farcars --page "app/home/index.html?demo=ok" --game G:/SteamLibrary/steamapps/common/assettocorsa --cars "t180|proto" --sizes 1400x860 --out C:/consonance-scratch/e-d925-out/panel --steps "$1" > C:/consonance-scratch/e-d925-out/panel.log 2>&1; echo "panel exit $?"; tail -14 C:/consonance-scratch/e-d925-out/panel.log | cut -c1-300
