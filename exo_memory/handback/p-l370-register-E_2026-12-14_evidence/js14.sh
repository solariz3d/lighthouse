F="consonance/tools/gen-consumer.test.js consonance/tools/install-manifest.test.js consonance/tools/install-only.test.js consonance/tools/landed-live.test.js consonance/tools/launch-hookcheck.test.js consonance/tools/portable-paths.test.js consonance/tools/universe-print.test.js consonance/hooks/dream-gate.test.js consonance/hooks/ferry-watch.test.js consonance/hooks/jev-flags.test.js consonance/hooks/reply-slot.test.js consonance/hooks/second-reader-note.test.js consonance/hooks/second-reader.test.js consonance/hooks/sources-gate.test.js consonance/hooks/graph-write-gate.test.js"
for t in e-l370 e-l370-base; do
  cd C:/consonance-scratch/$t || exit 9
  FF=""; for f in $F; do [ -f "$f" ] && FF="$FF $f"; done
  node consonance/tools/heavy-run.js --run --priority belownormal --cmd "e-l370 js14 $t (pane E)" -- node --test --test-reporter=tap $FF > C:/consonance-scratch/e-l370-out/js14-$t.tap 2>&1
  echo "$t exit $?" >> C:/consonance-scratch/e-l370-out/js14.times
done
