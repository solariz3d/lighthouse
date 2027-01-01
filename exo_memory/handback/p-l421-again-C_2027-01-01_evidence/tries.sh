#!/bin/bash
# tries.sh <millions>: three short practices side by side in the car with the edge, 5 threads each, 4 places of 40 cars (1.7 GB each); then the exam of each and of where they began.
# a_copy: goes on from long_copy-4, the override read off his nearest moments. b_leave: H_calm5-end pulled to him, foot only on a pedal, override left to the pay. b_button: the same with his override.
[ -f /c/Consonance/data/heavy-run.hold ] && exit 1; cd /c/consonance-scratch/c-l421-out/again; export NO_COLOR=1; M=${1:-3}
free(){ node -e "process.stdout.write(String(Math.floor(require('os').freemem()/2**30)))"; }
game(){ tasklist 2>/dev/null | grep -qi "acs\.exe"; }
H="teacher,C:/consonance-scratch/b-l421-out/versions/both1-best,ways,C:/consonance-scratch/c-l421-out/ways_th_o.txt;C:/consonance-scratch/c-l421-out/ways_g.txt,blind,8,roads,C:/consonance-scratch/a-l421-out/roads_k_1z.txt,begins,C:/consonance-scratch/c-l421-out/begins_long.txt,begins_share,0.6,cars,40,batch,4,pull,3,floor,3"
done_(){ [ -d ../versions/$1-end ]; }
for k in $(seq 20); do r=(); done_ a_copy || r+=("a_copy:$H,button,ways,from,C:/consonance-scratch/c-l421-out/versions/long_copy-4"); done_ b_leave || r+=("b_leave:$H,leave,override,pedal,1"); done_ b_button || r+=("b_button:$H,button,ways,pedal,1")
 [ ${#r[@]} = 0 ] && break; for w in $(seq 300); do ! game && [ "$(free)" -ge 13 ] && break; sleep 2; done; rm -f STOP; node runs.js $M 5 4 "${r[@]}" || grep -q memory STOP 2>/dev/null || exit 1; done
ONLY=H:thunder,G:thunder JOBS=16 node exam.js H_calm5-end long_copy-4 a_copy-end b_leave-end b_button-end && node press.js H_calm5-end long_copy-4 a_copy-end b_leave-end b_button-end
