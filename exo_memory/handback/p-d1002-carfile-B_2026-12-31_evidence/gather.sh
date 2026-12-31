cd /z/consonance/b-d1002/carfile; S=C:/consonance-scratch; E=Z:/consonance/e-d1002/drives; mkdir -p kept judge
export NODE_OPTIONS=--max-old-space-size=2500
nice -n 15 node gather.js kept $S/lib-s125/his_1230/2026-12-30_044329_thunderhead_raceway.tsv $(for f in $(cat /z/consonance/e-d1002/nine.txt); do echo $S/e-l420-out/$f; done) $E/e_d902_{np1,np12,flat,plain,dend}.tsv $S/e-l418-out/drive{0,1,2,5,8} $S/e-l420-out/drive{2b,2c,82,84,84b,fell} > log/g1.txt 2>&1 &
( nice -n 15 node gather.js kept $S/e-l418-out/drive{3,6,7,4,9}; nice -n 15 node gather.js judge $E/e_d902_np1sakura.tsv $E/e_d902_np1centri.tsv ) > log/g2.txt 2>&1 &
wait; cat log/g1.txt log/g2.txt
