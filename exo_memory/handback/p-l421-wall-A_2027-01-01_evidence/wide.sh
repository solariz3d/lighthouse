# wide.sh <out tag> <name=factors>..: l2_him-4 laid in the game's state at 2,100 2,200 2,300 2,400, 128 cars a row, one spread a run; 2 side by side
L=${ROADS:-C:/consonance-scratch/a-l421-out/roads_k_1n.txt}; PG=C:/consonance-scratch/a-l420/driver/brain/page/page.txt; N=C:/consonance-scratch/c-l421-out/versions; R=C:/consonance-scratch/e-l421-out/read; O=$1; shift; mkdir -p $O
tasklist //FI "IMAGENAME eq acs.exe" | grep -qi acs.exe && { echo game open; exit 1; }
printf '%s\n' "$@" | xargs -P2 -I{} bash -c 'x={}; n=${x%%=*}; WIDE=${x#*=} EACH=1 CARS=128 nice -n 15 ./wall.exe many '$L' '$PG' '$N'/l2_him-4 '$R'/e_d421_him4.tsv 6 2600 2100 2200 2300 2400 > '$O'/$n.txt 2>&1'
for x in "$@"; do n=${x%%=*}; echo "$n $(grep ' at 2600' $O/$n.txt | grep -o 'from [0-9]*: lost [0-9/]*' | tr '\n' ' ')"; done
