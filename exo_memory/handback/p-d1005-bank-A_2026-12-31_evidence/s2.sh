# bash s2.sh <out name> <roads> <version> <drive> <row> <PUT or -> <HOLD or -> : sides with the scratch car
cd Z:/consonance/a-d1005; [ "$6" != - ] && export PUT=$6; [ "$7" != - ] && export HOLD=$7 HOLDF=read/$4.tsv HOLDR=${8:-8560,8830}
nice -n 15 build2/release/examples/sides.exe $2 C:/consonance-scratch/c-l420/driver/brain/page/page.txt ../c-d1004/versions/$3 0 ../e-d1003/drives/e_d903_$4.tsv $5 > s2/$1.txt 2>&1
