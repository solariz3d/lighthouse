#!/bin/bash
# the holds one after another, each asked for in a free moment, and a minute left between them for whoever waits
for w in "$@"; do bash C:/consonance-scratch/e-d982-out/when-free.sh $w 2>&1 | tee C:/consonance-scratch/e-d982-out/hold-$w.log | grep -vE "waiting on|over 25|late:"; sleep 60; done
