#!/bin/bash
# e-l362-defer: wait for P's train 43 install on the board, 300 s more, then 240 s with no hub, hold or lock; the two test files that load reflection.js;
# then one series on the defer tree: a warm-up launch (not counted), 3 x (the pick at 60 Hz, the open into the Reflection Point at 60 Hz), 3 x the open with
# 3 glides started at the lift (GLIDES=3: whether each car reached was warm when its glide began), then one pick and one open uncapped (his 165 Hz stand-in)
cd C:/consonance-scratch/e-l362-defer/ev
tag=${1:-defer}; tree=wt; prof=C:/consonance-scratch/e-l362-defer/prof-defer
node -e "
const fs=require('fs'),F='C:/Consonance/data/board.jsonl';const t0=Date.now();
const seen=()=>fs.readFileSync(F,'utf8').split('\n').some(l=>{try{const j=JSON.parse(l);const t=String(j.text||'');return !String(j.pane||'').startsWith('a2122153')&&!/^\s*(<pasted|<artifact|DELIVERED)/.test(t)&&/train 43\b[^\n]{0,40}INSTALLED/i.test(t);}catch(e){return false}});
(function w(){ if(seen()){console.log('train 43 installed seen '+new Date().toISOString());process.exit(0);} if(Date.now()-t0>8*3600e3){console.log('GAVE UP on train 43');process.exit(4);} setTimeout(w,20000); })();" || exit 4
[ -n "$NOWAIT" ] || sleep 300
hub() { tasklist //FI "IMAGENAME eq t180-track-builder.exe" //NH | grep -qi t180; }
busy() { ls C:/Consonance/data/heavy-run*.lock >/dev/null 2>&1 || [ -e C:/Consonance/data/heavy-run.hold ]; }
wait_quiet() { local end=$(( $(date +%s) + 21600 )) quiet=0
  while [ $(date +%s) -lt $end ]; do if hub || busy || tasklist //NH | grep -qi '^acs.exe'; then quiet=0; else quiet=$((quiet+10)); fi; [ $quiet -ge 240 ] && return 0; sleep 10; done; return 1; }
: "${AC_ROOT:?set AC_ROOT to the AC folder}"
wait_quiet || { echo "GAVE UP: never quiet for 240 s"; exit 4; }
echo "quiet from $(date -u +%H:%M:%S)"
(cd ../wt && node --test app/test/home-world-connect.test.js app/test/home-world-pick.test.js > ../ev/tests.out 2>&1); echo "tests exit $? $(grep -E '^# (pass|fail)' tests.out | tr '\n' ' ')"
run() { hub && { echo "STOP: his hub opened"; exit 5; }; bash runload.sh "$@"; }
run $tag-warm $tree $prof OPENWORLD=og
for r in 1 2 3; do run $tag-pick60-$r $tree $prof OPENWORLD=og; run $tag-open60-$r $tree $prof OPENWORLD=reflection; done
for r in 1 2 3; do run $tag-glide60-$r $tree $prof OPENWORLD=reflection GLIDES=3; done
run $tag-pickU $tree $prof OPENWORLD=og RATE=uncapped
run $tag-openU $tree $prof OPENWORLD=reflection RATE=uncapped
echo "series $tag done $(date -u +%H:%M:%S)"
