#!/bin/bash
# kept profile (trace.cjs PROFILE=), presentation held at 60 Hz, same config as hz60-* (SKIPCYCLE, settled), on builder main 354fda8b2 (../main60).
# profile A: launch 1 cold, launches 2-4 kept; profile B: launch 1 cold, launches 2-3 kept. After each launch, the profile's shader-cache folders: files and bytes.
cd C:/consonance-scratch/e-l361-switch/ev
cache() { for d in $(cd "$1" && find . -maxdepth 3 -type d \( -iname '*shadercache*' -o -iname '*dawn*' -o -iname 'GPUCache' \) | sort); do echo "  cache $d files $(find "$1/$d" -type f | wc -l) bytes $(du -sb "$1/$d" | cut -f1)"; done; }
for P in A:4 B:3; do p=${P%%:*}; n=${P##*:}; prof=C:/consonance-scratch/e-l361-switch/kp$p
  for k in $(seq 1 $n); do PROFILE=$prof HZ=60 SKIPCYCLE=1 node trace.cjs ../main60 kp$p-$k.json > kp$p-$k.out 2>&1; echo "profile $p launch $k exit $?"; cache $prof; done; done
