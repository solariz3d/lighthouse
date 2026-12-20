#!/bin/bash
# D751 slots (O): the same two halves ONE AFTER ANOTHER (today's landing order), same tree, same target dir.
EV=C:/consonance-scratch/o-d751-slots-ev/serial; mkdir -p "$EV"; rm -f "$EV"/*.rc
. C:/consonance-scratch/o-d751-slots-ev/common.sh
T0=$(date +%s); echo "start $(date +%H:%M:%S)"
js; cargo
finish
