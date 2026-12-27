#!/bin/bash
# final.sh: alone on the machine: the tip, first and after an install; if the shaders were kept, the base the same way, then the tip's plain second opening
cd C:/consonance-scratch/e-d854-out; LOST=desert bash open2.sh fin e-d812-whole | grep -E "^round|^==|exit|done|STOPPED"
node -e "const R=JSON.parse(require('fs').readFileSync('fin-e-d812-whole/record_1_first.json'));console.log('kept',JSON.stringify(R.kept),'by',Math.round(R.keptBy/1000),'s');process.exit(R.kept&&R.kept.built>100?0:1)" || { echo "STOPPED: the shaders were not kept"; exit 1; }
LOST=desert bash open2.sh fin e-d809-time | grep -E "^round|^==|exit|done|STOPPED"
LOST=nothing bash open2.sh finplain e-d812-whole | grep -E "^round|^==|exit|done|STOPPED"
