#!/bin/bash
# pair.sh <name> <checkout> [<checkout> ...]: each checkout's SECOND opening traced for 6 s past the first picture, spans kept, inside one exclusive hold. About 2.5 minutes each. Run it through heavy-run --exclusive
R=C:/consonance-scratch; B=$R/e-d797-seams-rec/consonance/benches; export CONSONANCE_PUPPETEER=$R/.tools/node_modules/puppeteer-core
[ -n "$CONSONANCE_HEAVY_RUN_TOKEN" ] || { echo "no hold"; exit 1; }
name=$1; shift
for c in "$@"; do
  tasklist //NH //FO CSV | grep -qiE '"(acs|t180-track-builder|t-180 hub preview)\.exe"' && { echo "STOPPED: his hub or his game is open"; exit 1; }
  O=$R/e-d850-out/$name-$c; rm -f $O/trace.txt; mkdir -p $O; echo "== $c at $(git -C $R/$c rev-parse --short=8 HEAD), files changed since: $(git -C $R/$c status --short | wc -l), $(date +%H:%M:%S)"
  (cd $R/e-d797-seams-rec && node consonance/benches/bench.js use frame-times --seat E --out $O --checkouts $R/$c --trace yes --trace-opening second --trace-seconds 6 --trace-keep yes --cars-from G:/SteamLibrary/steamapps/common/assettocorsa --window 2560x1440 --clock 2026-12-21T12:00:00) > $O/run.log 2>&1; echo "exit $? (1 is usual: one car the bench may not read)"
  rm -f $O/trace_raw.json $O/*/trace_raw.json; T=$(ls $O/trace.txt $O/*/trace.txt 2>/dev/null | head -1); [ -n "$T" ] && grep -vE '^ +[0-9]+ +[0-9.]+ms' "$T" | cut -c1-330 | head -34 || tail -5 $O/run.log | cut -c1-300
done
echo "done $(date +%H:%M:%S)"
