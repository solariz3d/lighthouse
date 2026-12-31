cd C:/consonance-scratch/a-l420-out; W=C:/consonance-scratch/a-l420-out/w; R=C:/consonance-scratch/lib-swarm3-1231/9/rot; A=C:/consonance-scratch/lib-swarm2-1231/JOIN; T=thunderhead_raceway__no_dogbowls; X=target2/release/practice.exe
F7=$A/drive7/car/e_d418_one2/data; F4=$A/drive4/car/e_d418_teach2/data
(for n in n1 n7 nf; do $X loads $W/figures.txt $R/2.txt $F7 $T $W/$n.loads > $W/$n.lo & done; $X loads $W/figures.txt $R/3.txt $F4 sakura_speedway $W/n4.loads > $W/n4.lo & wait)
for n in n1 n7 nf n4; do echo "== $n"; cat $W/$n.lo; done
