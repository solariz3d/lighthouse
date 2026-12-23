# nohub.sh <command...>: runs it only if none of his programs is open now; exit 75 when one is
tasklist //NH //FO CSV > /tmp/o-d765-tl.$$ || { echo "the list of programs could not be read"; exit 75; }
if grep -iqE '"(t180-track-builder|t-180 hub preview|acs|assettocorsa)\.exe"' /tmp/o-d765-tl.$$; then rm -f /tmp/o-d765-tl.$$; echo "his hub or game is open: not run"; exit 75; fi
rm -f /tmp/o-d765-tl.$$; "$@"
