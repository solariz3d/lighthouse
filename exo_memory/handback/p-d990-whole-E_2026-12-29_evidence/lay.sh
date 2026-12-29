#!/bin/bash
# Charlie's map onto the trial drive, its sums held to Charlie's own, then the two twins side by side. Stops at the first fault.
set -euo pipefail
export MSYS_NO_PATHCONV=1
SRC=Z:/consonance/c-d990/map; G=G:/t180-land-trial; CO=C:/consonance-scratch/e-d988
[ ! -e "$G/t180b_new" ] && [ ! -e "$G/t180b_new_patch" ] && [ ! -e "$G/t180b_new_script" ] || { echo "a folder is there already"; exit 3; }
cp -r "$SRC/t180b_world_look" "$G/t180b_new"
cd "$G/t180b_new"
xargs -d '\n' -P 4 -n 8 sh -c 'printf "%s\n" "$@" | sha256sum -c --quiet -' _ < <(tr -d '\r' < "$SRC/t180b_world_look.sha256")
echo "SUMS OK: $(wc -l < "$SRC/t180b_world_look.sha256") listed, $(find . -type f | wc -l) files here"
cd "$CO"
node --max-old-space-size=6000 tools/world-stream.cjs "$G/t180b_new" --out "$G/t180b_new_patch" > "$1/twin_patch.txt" 2>&1 & a=$!
node --max-old-space-size=6000 tools/world-stream.cjs "$G/t180b_new" --way script --out "$G/t180b_new_script" > "$1/twin_script.txt" 2>&1 & b=$!
ra=0; rb=0; wait $a || ra=$?; wait $b || rb=$?
echo "patch twin exit $ra"; tail -4 "$1/twin_patch.txt"; echo "script twin exit $rb"; tail -4 "$1/twin_script.txt"
exit $((ra + rb))
