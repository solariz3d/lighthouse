# ground.sh: the world's ground file alone, then its pits read back out of it. Ends itself when the game opens or after 15 minutes
set -o pipefail; cd /c/consonance-scratch/e-d797-seams; O=/c/consonance-scratch/e-d984-out; mkdir -p $O/ground; S=$(date +%s)
node --max-old-space-size=6000 tools/world-ac.cjs --world --only ground --again --out C:/consonance-scratch/e-d984-out/ground > $O/ground.txt 2>&1 & P=$!
while kill -0 $P 2>/dev/null; do if tasklist | grep -qi "^acs.exe" || [ $(( $(date +%s)-S )) -gt 900 ]; then kill $P; echo "ENDED EARLY" | tee -a $O/ground.txt; exit 3; fi; sleep 3; done; wait $P; R=$?; echo "written: exit $R, $(( $(date +%s)-S )) s"; [ $R = 0 ] || { grep -i error $O/ground.txt | cut -c1-3000; exit $R; }
node tools/world-ac.cjs --pits C:/consonance-scratch/e-d984-out/ground > $O/back.txt 2>&1; R=$?; echo "read back: exit $R"; head -c 6000 $O/back.txt; exit $R
