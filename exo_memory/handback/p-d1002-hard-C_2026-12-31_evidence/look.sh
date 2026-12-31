# the versions the game lost on 2026-12-31, put down where it lost them, in practice as it now is. Four at a time; whole answers in g3/look_*.txt
cd Z:/consonance/c-d1002; D=Z:/consonance/e-d1002/drives; P=C:/consonance-scratch/c-l420/driver/brain/page/page.txt
one(){ exe11/sides.exe g3/roads.txt $P versions2/$2 $3 $D/$4.tsv $5 $6 > g3/look_$1.txt 2>&1; echo "== $1 ($2)"; grep -E "from row|LOST|panicked|not driven" g3/look_$1.txt | cut -c1-90; }
(one thunder_3089 N_plain-1 0 b_d902_np1g 2940 3040 & one thunder_edge H_foot-at277499 0 e_d902_hfoot 2940 3000 & one thunder_2300 M_wildup-1 0 e_d902_wup 2150 2212 & one centri_plain N_plain-1 1 e_d902_np1centri 1400 1445 & wait)
(one centri_wild N_wild-3 1 e_d902_wildcentri 1400 1445 & one centri_26200 M_wildup-1 1 e_d902_wupcen 25960 26070 & one sakura_720 M_wildup-1 10 e_d902_wupsak 600 680 & one sakura_crest H_foot-at277499 10 e_d902_hfsak 3880 3950 & wait)
one sakura_plain N_plain-1 10 e_d902_np1sakura 3880 3945
