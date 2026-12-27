# stills.sh <checkout> <out> <eyes> [lights]
R=C:/consonance-scratch; export CONSONANCE_PUPPETEER=$R/.tools/node_modules/puppeteer-core; O=$R/e-d877-out/$2; mkdir -p $O
node C:/Users/nname/Desktop/lighthouse/consonance/benches/bench.js use map-stills --checkout $R/e-d877-out/$1 --before $R/e-d877-out/base --eyes "$3" --lights ${4:-noon} --areas farms --out $O > $O.log 2>&1; echo "exit $?" >> $O.log; tail -6 $O.log
