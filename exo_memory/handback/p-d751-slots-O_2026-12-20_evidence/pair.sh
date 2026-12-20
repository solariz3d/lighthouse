#!/bin/bash
# D751 slots (O): the full check's two halves SIDE BY SIDE under ONE heavy-run lock.
EV=C:/consonance-scratch/o-d751-slots-ev/pair; mkdir -p "$EV"; rm -f "$EV"/*.rc
. C:/consonance-scratch/o-d751-slots-ev/common.sh
T0=$(date +%s); echo "start $(date +%H:%M:%S)"
js & cargo & wait
finish
