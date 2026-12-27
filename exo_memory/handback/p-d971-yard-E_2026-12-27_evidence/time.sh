# time.sh: the yard before (6cb0dab9) and now, the machine alone. a: frames in pairs at two spots in the yard; b: one flight in to it, each tree once
cd C:/consonance-scratch/e-d971-out; export CONSONANCE_PUPPETEER=C:/consonance-scratch/.tools/node_modules/puppeteer-core
OLD=C:/consonance-scratch/r-d959-join; NEW=C:/consonance-scratch/e-d797-seams; B=C:/consonance-scratch/r-d927-land/consonance/benches/bench.js
[ "$(git -C $OLD rev-parse --short=8 HEAD)" = 6cb0dab9 ] && [ -z "$(git -C $OLD status --short -uno)" ] || { echo "the older tree has moved"; exit 1; }
echo "now: $(git -C $NEW rev-parse --short=8 HEAD) $(git -C $NEW status --short -uno | wc -l) files changed"
timeout 170 node $B use frame-times --seat E --checkouts $OLD,$NEW --beside checkout --eyes "yardgate: -3211.6,8,1614.8 to -3221.1,9.5,1643.3; yardstack: -3239.8,6.4,1678.3 to -3248.6,7.9,1681.5" --beside-places yardgate,yardstack --settle-seconds 30 --out C:/consonance-scratch/e-d971-out/timeA; echo "a rc $?"
timeout 185 node $B use frame-times --seat E --checkouts $OLD,$NEW --phases flight --flight-speed 60 --flight-path "-2924,64,822; -3128,34,1389; -3196,16,1567; -3212,12,1615" --out C:/consonance-scratch/e-d971-out/timeB; echo "b rc $?"
