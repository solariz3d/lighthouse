# film.sh <checkout> <out> <shots>
R=C:/consonance-scratch; export CONSONANCE_PUPPETEER=$R/.tools/node_modules/puppeteer-core; cd $R/e-d877-out/$1; O=$R/e-d877-out/$2; mkdir -p $O
node C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js --run --priority belownormal --cmd "E D877 $2" -- timeout 580 node $R/a-d862-out/guard.cjs node $R/b-d799-hall-rec/consonance/benches/bench.js use film --checkout $R/e-d877-out/$1 --light noon --scale 1 --seat E --idle "$3" --changes yes --fine yes --size 1280x720 --out $O > $O.log 2>&1; echo "film exit $?" >> $O.log; tail -14 $O.log
