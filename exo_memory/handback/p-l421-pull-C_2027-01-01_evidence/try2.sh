#!/bin/bash
# try2.sh <millions> <name:options> <name:options>: one pair, then judged; waits out a shortage of memory and goes on where it was
export NO_COLOR=1; cd /c/consonance-scratch/c-l421-out; M=$1; shift; ok=1
free(){ node -e "process.stdout.write(String(Math.floor(require('os').freemem()/2**30)))"; }
for k in 1 2 3 4 5; do node runs.js $M 4 8 "$@" && ok=0 && break; grep -q memory STOP 2>/dev/null || exit 1; for w in $(seq 60); do [ "$(free)" -ge 15 ] && break; sleep 2; done; rm -f STOP; done
[ $ok = 0 ] && bash judge.sh $(for r in "$@"; do echo ${r%%:*}-end; done)
