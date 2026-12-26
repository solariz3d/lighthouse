#!/bin/bash
# open.sh <name> <checkout folder> ...: first and second opening of each, until every place stands; the frames from the picture on. Run it through heavy-run --exclusive
R=C:/consonance-scratch; export CONSONANCE_PUPPETEER=$R/.tools/node_modules/puppeteer-core; [ -n "$CONSONANCE_HEAVY_RUN_TOKEN" ] || { echo "no hold"; exit 1; }
name=$1; shift; for c in "$@"; do
  tasklist //NH //FO CSV | grep -qiE '"(acs|t180-track-builder|t-180 hub preview)\.exe"' && { echo "STOPPED: his hub or his game is open"; exit 1; }
  O=$R/e-d854-out/$name-$c; mkdir -p $O; echo "== $c at $(git -C $R/$c rev-parse --short=8 HEAD), files changed since: $(git -C $R/$c status --short | wc -l), $(date +%H:%M:%S)"
  (cd $R/e-d797-seams-rec && node consonance/benches/bench.js use frame-times --seat E --out $O --checkouts $R/$c --opening yes --opening-until areas --opening-lost ${LOST:-nothing} --opening-browser "${BROWSER:-}" --opening-keep yes --cars-from G:/SteamLibrary/steamapps/common/assettocorsa --window 2560x1440 --clock 2026-12-21T12:00:00) > $O/run.log 2>&1; echo "exit $? (1 is usual: one car the bench may not read)"
  grep -vE '^ +[0-9]+ +[0-9.]+ +[0-9.]+ +[0-9.]+ +[0-9.]+$' $O/run.log | cut -c1-330 | head -60
done; echo "done $(date +%H:%M:%S)"
