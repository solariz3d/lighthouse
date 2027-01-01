#!/bin/bash
# the long practice: bash long.sh [millions]. First the copy of him and the coach side by side, then nobody copied; one difference, who is copied. 8 threads a run, 8 places, 3.2 GB each.
# Short of memory it waits and goes on where it was. Every fifth is kept as versions/long_<who>-1 .. -4, then -end; judged at the end (judge/). A first look on the way: bash judge.sh long_him-2 long_coach-2
cd /c/consonance-scratch/c-l421-out; M=${1:-60}
free(){ node -e "process.stdout.write(String(Math.floor(require('os').freemem()/2**30)))"; }
C=blind,8,roads,C:/consonance-scratch/a-l421-out/roads_k_1z.txt,begins,C:/consonance-scratch/c-l421-out/begins_long.txt,begins_share,0.6,fade,0.6
T=teacher,C:/consonance-scratch/b-l421-out/versions/both1-best,ways,"C:/consonance-scratch/c-l421-out/ways_th.txt;C:/consonance-scratch/c-l421-out/ways_g.txt",leave,override
go(){ for k in $(seq 20); do node runs.js $M 8 8 "$@" && return 0; grep -q memory STOP 2>/dev/null || return 1; for w in $(seq 90); do [ "$(free)" -ge 15 ] && break; sleep 2; done; rm -f STOP; done; return 1; }
# long_him and long_coach were stopped at 63 of 100, 01:59: both threw the car at three fifths (judge/long_*-3.json). Their line is in long_first.sh
go "long_none:$C,pull,0,floor,0" "long_copy:$T,$C,pull,3,floor,0.3,from,C:/consonance-scratch/b-l421-out/versions/both1-best" || exit 1
JOBS=14 node exam.js long_none-end long_copy-end
