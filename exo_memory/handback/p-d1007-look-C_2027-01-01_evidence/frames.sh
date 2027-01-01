#!/bin/bash
# frames.sh: before, now, now, before at one rim view and one canyon view; the machine alone
H=C:/Users/nname/Desktop/lighthouse/consonance; O=Z:/consonance/c-d1007/look/frames
if [ "$1" != run ]; then exec node $H/tools/heavy-run.js --run --exclusive --timing --on C:/consonance-scratch/one-hidden-hub --priority belownormal --cmd "C D1007 look: frame time at a rim and a canyon view, before and now, four openings, hidden and muted, 20 min at most" -- "C:/Program Files/Git/bin/bash.exe" Z:/consonance/c-d1007/look/frames.sh run; fi
tasklist //NH | grep -qiE "^(acs|acs_x86|t180-track-builder)\.exe" && { echo "his game or hub is open"; exit 8; }
export CONSONANCE_PUPPETEER=C:/consonance-scratch/.tools/node_modules/puppeteer-core NO_COLOR=1; unset FORCE_COLOR; r=0; mkdir -p $O
for x in "A1 r-d990-land" "B1 c-d988" "B2 c-d988" "A2 r-d990-land"; do set -- $x; [ -s $O/$1.json ] && continue; node $H/benches/world/frame-times/places.js --hub C:/consonance-scratch/$2 --out $O --name $1 --eyes Z:/consonance/c-d1007/look/eyes_time.json --again canyon --seconds 4 2>&1 | tail -5 || r=1; done
node $H/benches/world/frame-times/places.js --table $O; exit $r
