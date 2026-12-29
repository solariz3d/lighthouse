#!/bin/bash
# our own way's map laid again from the join as it stands, then packed as the installed one is
set -euo pipefail
cd C:/consonance-scratch/e-d988
[ "$(git merge-base --is-ancestor 3ab648c2 HEAD && echo yes)" = yes ] || { echo "the tip is not merged"; exit 3; }
[ ! -e G:/t180-land-trial/t180b_new_swift ] || { echo "a folder is there already"; exit 3; }
node --max-old-space-size=6000 tools/world-stream.cjs G:/t180-land-trial/t180b_new --way script --out G:/t180-land-trial/t180b_new_swift | tail -2
node tools/world-make.cjs --pack G:/t180-land-trial/t180b_new_swift | tail -2
