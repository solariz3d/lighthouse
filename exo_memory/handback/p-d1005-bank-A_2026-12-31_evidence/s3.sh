# bash s3.sh <tag> <version folder> <drive> <row> <PUT> : four cars: k_1, the rule, the edge, both
cd Z:/consonance/a-d1005; export PUT=$5; for c in k1 rule edge both; do case $c in k1) R=Z:/consonance/b-d1004/car/roads_k_1.txt; unset EDGE;; rule) R=car/roads_V2.txt; unset EDGE;; edge) R=Z:/consonance/b-d1004/car/roads_k_1.txt; export EDGE=0.3,0.75,12;; both) R=car/roads_V2.txt; export EDGE=0.3,0.75,12;; esac
nice -n 15 build2/release/examples/sides.exe $R C:/consonance-scratch/c-l420/driver/brain/page/page.txt $2 0 ../e-d1003/drives/e_d903_$3.tsv $4 > s2/$1.$4.$c.txt 2>&1; done
