#!/bin/sh
# look.sh <out name> [stills.cjs args]: my worktree with A's roads and B's roof drafts copied over it, drawn by the stills bench
L=/c/consonance-scratch/o-d760-look; S=/c/consonance-scratch
[ -d $L ] || git -C /c/Users/nname/Downloads/t180-fresh worktree add --detach C:/consonance-scratch/o-d760-look o-d760-light >/dev/null
rm -rf $L/app/home/world; cp -r $S/o-d760-light/app/home/world $L/app/home/world
cp $S/a-d760-roads/app/home/world/hub/roads*.js $L/app/home/world/hub/; cp $S/b-d760-roof/app/home/world/hub/roof*.js $L/app/home/world/hub/
node $S/o-d760-light-ev/onelight.cjs $L/app/home/world || exit 1
o=$1; shift; mkdir -p /g/consonance-temp/d760/o-light
exec node $S/e-d760-eyes/stills.cjs C:/consonance-scratch/o-d760-look G:/consonance-temp/d760/o-light/$o "$@"
