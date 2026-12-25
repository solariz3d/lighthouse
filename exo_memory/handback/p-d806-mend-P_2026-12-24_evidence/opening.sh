export CONSONANCE_PUPPETEER=C:/consonance-scratch/.tools/node_modules/puppeteer-core
cd C:/consonance-scratch/$1 || exit 9
node C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js --run --priority belownormal --cmd "opening followed, $1" -- node C:/consonance-scratch/p-d806-out/opening.cjs C:/consonance-scratch/$1 $1
