#!/bin/bash
# go.sh <mode> <label> [pics] [prof]: one trial through the line's short lane; not while his game is open
export CONSONANCE_PUPPETEER=C:/consonance-scratch/.tools/node_modules/puppeteer-core; cd /c/consonance-scratch/e-d955-out
[ -f /c/Consonance/data/heavy-run.hold ] && { echo HOLD; exit 9; }; tasklist //NH | grep -qiE "^(acs|acs_x86|AssettoCorsa)\.exe" && { echo "his game is open"; exit 8; }
node C:/consonance-scratch/a-d809-shade-rec/consonance/tools/heavy-run.js --run --short --priority belownormal --on C:/consonance-scratch/one-hidden-hub --cmd "E D955 the solar tower alone, $1, under 90 s" -- node trial.cjs "$@" 2>&1 | grep -v "waiting" | cut -c1-3000
