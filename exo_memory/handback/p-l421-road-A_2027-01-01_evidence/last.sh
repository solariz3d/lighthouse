cd C:/consonance-scratch/a-l421-out; bash hisrun.sh; wc -l b_g.txt b_t.txt b_lap.txt
{ echo "# places to begin from: road, row, m from the middle, m/s, way, nose, rate, stick (rad, + to the left)"; echo "# the 101.2 s lap, as in c-d1002"; cat Z:/consonance/c-d1002/new/begins.txt; echo "# 27 December, Thunderhead"; cat b_t.txt; echo "# 25 December, G"; cat b_g.txt; } | sed 's/\r$//' > begins_his.txt
PG=C:/consonance-scratch/a-l420/driver/brain/page/page.txt; rm -rf try; mkdir try
# does practice open both and drive from them: 1 minute, every try from the list, thrown away
target/release/practise.exe roads_k_1z.txt $PG try T --from Z:/consonance/c-d1005/versions/H_calm5-end --kept sakura_speedway --springs 1 --grip own --begins begins_his.txt --begins_share 1 --minutes 0.7 --threads 6 --places 6 --cars 20 2>&1 | tail -15
./ask.exe roads_k_1z.txt alone 4 --springs 1 --threads 6 | grep -v near
