cd /z/consonance/e-d1001/whole
node restore_try.cjs Z:/consonance/e-d1001/whole/drives/$1 $2 e_d999j_$3 thunderhead_raceway > $3/copies.txt 2>&1; echo "copies $3 exit $? $(date +%T)"
