# on his screens. $1: name, the rest: bench settings
n=$1; shift; tasklist | grep -iE "^(acs|t180-track)" && { echo "his is open: nothing done"; exit 5; }
[ -f /c/Consonance/data/heavy-run.hold ] && { echo HOLD; exit 0; }
export CONSONANCE_PUPPETEER=C:/consonance-scratch/.tools/node_modules/puppeteer-core NO_COLOR=1; cd /c/consonance-scratch/b-d988-rec
node C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js --run --exclusive --on C:/consonance-scratch/one-hidden-hub --cmd "HUB D990: a test window moves on his screen, 2 min at most" -- node consonance/benches/bench.js use built-app --out Z:/consonance/b-d990/$n --exe Z:/consonance/b-d990/new-hub6.exe --screen his "$@" >/dev/null 2>&1
echo "== $n"; grep -v "^$\|^Message\|^Reason" Z:/consonance/b-d990/$n/look.log | cut -c1-330
