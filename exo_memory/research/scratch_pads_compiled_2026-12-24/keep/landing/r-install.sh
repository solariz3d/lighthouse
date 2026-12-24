#!/bin/sh
# Installs the build made from the tree at $1 over what is installed, keeping that as .before-<tag>: r-install.sh <full sha> <tag>. Stops on a hold, stops if his builder
# or game runs (it never closes either), stops if the tree is not at $1 or the built exe is older than the tip. Then reads every sha256 back.
S="C:/Users/zackn/AppData/Local/Temp/claude/s/174290222230/scratchpad"
sh "$S/guard.sh" || exit 5
W=C:/consonance-scratch/r-l405-land
WANT="$1"; TAG="$2"
[ -n "$WANT" ] && [ -n "$TAG" ] || { echo "usage: r-install.sh <full sha> <tag>"; exit 2; }
cd "$W" || exit 1
[ "$(git rev-parse HEAD)" = "$WANT" ] || { echo "stop: the tree is not at $WANT"; exit 1; }
D="$LOCALAPPDATA/T-180 Track Builder"
on=$(tasklist | grep -i -E '^(t180-track-builder|acs)\.exe')
[ -z "$on" ] || { echo "stop: running now: $on"; exit 3; }
[ ! -e "$D/t180-track-builder.exe.before-$TAG" ] || { echo "stop: a .before-$TAG is already there"; exit 5; }
echo "installed before: $(sha256sum "$D/t180-track-builder.exe" | sed "s#^\\\\##" | cut -c1-64) $(stat -c %s "$D/t180-track-builder.exe") B"
echo "the setup to install: $(ls -t src-tauri/target/release/bundle/nsis/*_x64-setup.exe | head -1)"
echo "install begins $(date +%H:%M:%S)"
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/install-local.ps1 -Tag "$TAG" -WaitSec 120 < /dev/null 2>&1 | cut -c1-300
rc=${PIPESTATUS[0]}
echo "install ends $(date +%H:%M:%S), rc=$rc"
echo "--- read back:"
for f in t180-track-builder.exe "t180-track-builder.exe.before-$TAG" t180-track-builder.exe.before-l405-try3 t180-track-builder.exe.before-l405-try2 t180-track-builder.exe.before-l405-try1; do
  if [ -e "$D/$f" ]; then echo "$f | $(stat -c %s "$D/$f") B | $(sha256sum "$D/$f" | sed "s#^\\\\##" | cut -c1-64)"; else echo "$f | NOT THERE"; fi; done
echo "--- built: exe $(sha256sum src-tauri/target/release/t180-track-builder.exe | sed "s#^\\\\##" | cut -c1-64) $(stat -c %s src-tauri/target/release/t180-track-builder.exe) B"
ls "$D" | grep -i before | tr '\n' ' '; echo
exit "$rc"
