cd C:/consonance-scratch/a-l421-out; bash hisb.sh | grep -A6 -E "error|Finished"; PG=C:/consonance-scratch/a-l420/driver/brain/page/page.txt; H=Z:/consonance/a-d1005/older/for_bravo; X=target/release/hisg.exe
$X gt.txt $PG $H/G G_ID b_g.txt look_g.tsv > g.out & $X gt.txt $PG $H/thunderhead thunderhead_raceway__no_dogbowls b_t.txt look_t.tsv > t.out &
mkdir -p lapfile; cp -u C:/consonance-scratch/lib-s125/his_1230/2026-12-30_044329_thunderhead_raceway.tsv lapfile/; $X gt.txt $PG lapfile thunderhead_raceway__no_dogbowls b_lap.txt look_lap.tsv > lap.out & wait
for f in g t lap; do echo "== $f"; cat $f.out; done
