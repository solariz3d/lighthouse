#!/bin/bash
# packs the new map, then our own way's, as the installed one is packed; stops at a fault
set -euo pipefail
cd C:/consonance-scratch/e-d988
for w in t180b_new t180b_new_script; do node tools/world-make.cjs --pack G:/t180-land-trial/$w | tail -3; done
