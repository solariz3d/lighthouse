#!/bin/bash
# all.sh: the timing of four sides, each on top of the one before, then main again, then the turntables' looks and the hidden cars off and on by turns in one opening.
# Each side opens in a browser that has kept nothing, so side 3 is also the proof that the hub opens from cold with look 3 worn from the start: <side>.jpg shows it, and a hub that
# does not open, or says an error as it does, ends the queue.
# Each run holds the machine alone and ends itself. The first that is refused or cut (his hub or his game opened) ends the queue: no figure is kept from it, exit 1.
R=C:/consonance-scratch; cd $R/e-d838-out/time2; L=C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js; B=$R/e-d797-seams-rec/consonance/benches/world/frame-times; A=G:/SteamLibrary/steamapps/common/assettocorsa
stop() { echo "STOPPED: $1"; exit 1; }
quiet() { tasklist //NH //FO CSV | grep -qiE '"(acs|t180-track-builder|t-180 hub preview)\.exe"' && stop "his hub or his game is open"; }
quiet; node $L --status > .status; [ $(grep -cE 'slot [12]: free' .status) = 2 ] && grep -q 'HOLD: none' .status || { cat .status; stop "something of ours still runs"; }
while read d sha; do [ "$(git -C $R/$d rev-parse --short=8 HEAD)" = $sha ] && [ -z "$(git -C $R/$d status --porcelain)" ] || stop "$d is not clean on $sha"; done <<< "e-d809-time 1e42c2bf
e-d801-dishes 47cc0542
e-d812-whole e754f92c
e-d803-farcars 47d59631"
mkdir -p old; mv -f s[1-5]-*.json s[1-5]-*.log s[1-5]-*.jpg tries-run* looks* solar.log solar-* others.log old/ 2>/dev/null
run() { quiet; for i in $(seq 12); do tasklist //NH //FO CSV | grep -qi robocopy || break; [ $i = 12 ] && stop "Robocopy has run for two minutes"; sleep 10; done
  n=$1; shift; node $L --run --exclusive --timing --priority belownormal --cmd "E D838 timing $n" -- node one.cjs $n -- "$@" --out $R/e-d838-out/time2 --name $n --cars-from $A; c=$?; echo "$n exit $c, $(date +%H:%M:%S)"; [ $c = 1 ] && [ -s $n.json ] && ! grep -E "^ *(FAULT|error|a car)|Error:" $n.log | grep -vE "not a file of the cars|status of 403" | grep -q . && { echo "  ($n: only the one car the bench may not read)"; c=0; }; [ $c = 0 ] || { mv -f $n.json $n.log old/ 2>/dev/null; stop "at $n (exit $c)"; }; }
side() { run $1 $B/shots.js --hub $R/$2 --only "skimming the roof;the reactors behind the hub" --seconds 4 --plant 0 --list yes --picture yes; }
(cd $R/e-d803-farcars && node $L --run --priority belownormal --cmd "E D838 two small tests" -- node --no-warnings --test app/test/hub-draws.test.js app/test/hub-hidden.test.js) > tests.log 2>&1 || stop "a test is red: tests.log"   # some 15 s
side s1-main e-d809-time; side s2-draws e-d801-dishes; side s3-look3 e-d812-whole; side s4-hidden e-d803-farcars; side s5-main-again e-d809-time
node tab.cjs > tab.txt   # what stands so far is kept, whatever is cut after it
run looks $B/tour.js --hub $R/e-d803-farcars --places hub --lines none --tries $R/e-d838-out/time2/tries.json
node tab.cjs > tab.txt
run solar $B/tour.js --hub $R/e-d803-farcars --places hub --eyes "tower-shot: -1410,-3215,120 to -562,-1391,40" --lines none --tries $R/e-d838-out/time2/solar.json
node tab.cjs | tee tab.txt
