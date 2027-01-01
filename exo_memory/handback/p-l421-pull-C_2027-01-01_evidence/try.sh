#!/bin/bash
# the short try: 3 million decisions each from H_calm5-end, two at a time, 4 threads each; the flat pull whole from the start, the pull to the copy standing still at its size.
# Stopped for memory it waits until 15 GB are free and goes on from where it was, five times at most
cd /c/consonance-scratch/c-l421-out
T=teacher,Z:/consonance/b-d1005/him/versions/him2-best,ways,C:/consonance-scratch/c-l421-out/ways_test.txt
free(){ node -p "Math.floor(require('os').freemem()/2**30)"; }
pair(){ for k in 1 2 3 4 5; do node runs.js 3 4 8 "$@" && return 0; grep -q memory STOP 2>/dev/null || return 1; for w in $(seq 60); do [ "$(free)" -ge 15 ] && break; sleep 2; done; rm -f STOP; done; return 1; }
pair q_none q_1:$T,pull,1,floor,1 || exit 1
pair q_03:$T,pull,0.3,floor,0.3 q_3:$T,pull,3,floor,3 || exit 1
