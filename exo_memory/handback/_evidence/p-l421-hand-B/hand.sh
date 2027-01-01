#!/bin/bash
# hand.sh <millions> <threads> <places> <name:options>..: my runs one after another; waits for the game to close and for memory, goes on where it was. Charlie's settings of t_3; what stands behind a name comes on top.
cd /c/consonance-scratch/b-l421-out; M=$1 H=$2 L=$3; shift 3; export NO_COLOR=1
free(){ node -e "process.stdout.write(String(Math.floor(require('os').freemem()/2**30*10)))"; }
game(){ tasklist 2>/dev/null | grep -qi "acs\.exe"; }
quiet(){ for w in $(seq 400); do [ -f /c/Consonance/data/heavy-run.hold ] && exit 0; if ! game && [ "$(free)" -ge ${NEED:-112} ]; then sleep 8; game || [ "$(free)" -lt ${NEED:-112} ] || return 0; fi; sleep 4; done; echo "no quiet"; return 1; }
S=leave,override; C=blind,8,roads,C:/consonance-scratch/a-l421-out/roads_k_1z.txt,begins,C:/consonance-scratch/a-l421-out/begins_his.txt,begins_share,0.6
T=teacher,C:/consonance-scratch/b-l421-out/versions/both1-best,ways,"C:/consonance-scratch/c-l421-out/ways_th.txt;C:/consonance-scratch/c-l421-out/ways_g.txt",$S
for r in "$@"; do for k in $(seq 20); do quiet || exit 1; rm -f STOP_HAND; node runs_hand.js $M $H $L "${r%%:*}:$T,$C,pull,3,floor,3${r#*:}" && break; [ -f STOP_HAND ] || exit 1; done; done
