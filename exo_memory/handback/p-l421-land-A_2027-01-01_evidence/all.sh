# all.sh: everything the page still needs, in one queued piece
cd /c/consonance-scratch/a-l421-out/land
while tasklist //FI "IMAGENAME eq acs.exe" | grep -qi acs.exe; do sleep 5; done
. ./d.sh; PG=C:/consonance-scratch/a-l420/driver/brain/page/page.txt; V=C:/consonance-scratch/c-l421-out/versions
w() { for p in $V Z:/consonance/c-d1005/versions Z:/consonance/c-d1004/versions; do [ -d $p/$1 ] && { echo $p/$1; return; }; done; }
for l in old r1; do for x in "H H_calm5-end 5372.5,0.05,2.9" "N long_none-3 5373,0.05,2.8" "K K_more-1 5379,0.05,6.4"; do set -- $x; f=D_$1; ./touch.exe roads_$l.txt $PG $(w $2) 0 ${!f} 2.2 $3 > to_$1_$l.txt 2>&1 & done; done; wait
for x in "H H_calm5-end 5372.5,0.05,2.9" "N long_none-3 5373,0.05,2.8" "K K_more-1 5379,0.05,6.4"; do set -- $x; f=D_$1; NOSES=-16,-12,-8,-4,0,4,8,12,14,16,18,20,24 ./touch.exe roads_r1.txt $PG $(w $2) 0 ${!f} 2.2 $3 > sweep_$1.txt 2>&1 & done
for l in old r1; do LONG=83 ./hisg.exe roads_$l.txt $PG C:/consonance-scratch/a-l421-out/lapfile $T his_$l.beg his_lap_$l.tsv > his_lap_$l.out 2>&1 & done; wait
for l in old r1; do LONG=250 ./hisg.exe roads_$l.txt $PG C:/consonance-scratch/a-l421-out/land/lap26 $T his_$l.beg his_jump_$l.tsv > his_jump_$l.out 2>&1 & done; wait
mkdir -p mx_r1; T=6 Q=4 N=48 nice -n 15 ./mix.exe roads_r1.txt $PG jobs.txt mx_r1 > mx_r1.log 2>&1
echo DONE
