#!/bin/sh
# A's D727 review of hidden (C): pane-hidden.test.js on the fix, the base term.js, and two mutants; pane-reopen on the fix.
R=/c/consonance-scratch/a-d727/hidden
L=/c/Users/nname/Desktop/lighthouse
rm -rf "$R" && mkdir -p "$R" || exit 4
for v in fix base nonudge tobottom; do
  mkdir -p "$R/$v" && git -C "$L" archive 21a43424a consonance/ui | tar -x -C "$R/$v" || exit 5
done
git -C "$L" show 25eeb2af0:consonance/ui/term.js > "$R/base/consonance/ui/term.js" || exit 6
sed -i 's/^function cameIntoView(p) {$/function cameIntoView(p) { return;/' "$R/nonudge/consonance/ui/term.js"
sed -i 's/^function cameIntoView(p) {$/function cameIntoView(p) { p.term.scrollToBottom(); return;/' "$R/tobottom/consonance/ui/term.js"
echo "mutant lines: nonudge $(grep -c 'cameIntoView(p) { return;' "$R/nonudge/consonance/ui/term.js") tobottom $(grep -c 'scrollToBottom(); return;' "$R/tobottom/consonance/ui/term.js")"
echo "base has followWhenShown: $(grep -c followWhenShown "$R/base/consonance/ui/term.js")"
echo "test file is C's in base: $(cmp -s "$R/base/consonance/ui/pane-hidden.test.js" "$R/fix/consonance/ui/pane-hidden.test.js" && echo same)"
for v in fix base nonudge tobottom; do
  echo "===== pane-hidden.test.js on $v"
  node "$R/$v/consonance/ui/pane-hidden.test.js"; echo "exit $?"
done
echo "===== pane-reopen.test.js on fix"
node "$R/fix/consonance/ui/pane-reopen.test.js" | tail -3; echo "exit $?"
echo "msedge left: $(tasklist //FI 'IMAGENAME eq msedge.exe' 2>/dev/null | grep -c msedge)"
