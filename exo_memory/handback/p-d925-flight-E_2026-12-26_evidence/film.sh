#!/bin/bash
# film.sh <name> <way> <light> <seconds> <acts>
[ -e /c/Consonance/data/heavy-run.hold ] && exit 7
export CONSONANCE_PUPPETEER=C:/consonance-scratch/.tools/node_modules/puppeteer-core
cd C:/consonance-scratch/e-d803-farcars
node C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js --run --priority belownormal --cmd "E D925 film $1" -- node C:/consonance-scratch/e-d925-out/go.cjs "$@" > C:/consonance-scratch/e-d925-out/$1.log 2>&1; echo "$1 exit $?"; tail -8 C:/consonance-scratch/e-d925-out/$1.log | cut -c1-300
