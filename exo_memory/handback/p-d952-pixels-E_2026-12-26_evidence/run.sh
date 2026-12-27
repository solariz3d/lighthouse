#!/bin/bash
# run.sh <log name> <label> <short|slot> -- <both.cjs's arguments>: one hidden run through the line; ended when his game opens
export CONSONANCE_PUPPETEER=C:/consonance-scratch/.tools/node_modules/puppeteer-core; O=C:/consonance-scratch/e-d952-out; n=$1; what=$2; lane=$3; shift 4
game() { tasklist //NH | grep -qiE "^(acs|acs_x86|AssettoCorsa)\.exe"; }; w=; end() { [ -n "$w" ] && taskkill //F //T //PID $w > /dev/null 2>&1; }; trap 'end; exit 143' TERM INT HUP; trap end EXIT
while [ -e /c/Consonance/data/heavy-run.hold ] || game; do sleep 15; done
s=; [ $lane = short ] && s=--short
node C:/consonance-scratch/a-d809-shade-rec/consonance/tools/heavy-run.js --run $s --priority belownormal --on C:/consonance-scratch/one-hidden-hub --cmd "$what" -- node $O/both.cjs --out $O/$n "$@" > $O/$n.log 2>&1 &
p=$!; w=$(cat /proc/$p/winpid); while kill -0 $p 2>/dev/null; do if game; then echo "his game opened, my run ends"; end; break; fi; sleep 5; done; wait $p; r=$?; w=; echo "$n exit $r"; grep -v waiting $O/$n.log | cut -c1-1200; exit $r
