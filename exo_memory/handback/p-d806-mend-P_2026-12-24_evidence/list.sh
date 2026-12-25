cd C:/consonance-scratch/p-d806-mend-rec || exit 9
export CONSONANCE_PUPPETEER=C:/consonance-scratch/.tools/node_modules/puppeteer-core
node C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js --run --priority belownormal --cmd "draws counted, p-d806-mend (no timing)" -- node C:/consonance-scratch/e-d799-top-rec/consonance/benches/world/frame-times/tour.js --hub C:/consonance-scratch/p-d806-mend --out C:/consonance-scratch/p-d806-out/list --cars-from G:/SteamLibrary/steamapps/common/assettocorsa --name mend --places gate,hub,drive --lines "" --list yes
echo "exit $?"
