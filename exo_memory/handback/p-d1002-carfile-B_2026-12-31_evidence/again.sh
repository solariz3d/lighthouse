#!/bin/bash
# again.sh [new drives, the network seat's own .tsv ..] : the car file learnt again, half a minute. Drives lie as rows in kept/; a drive given here is laid there first. Out: files/b30.json, its two texts, roads_all_b30.txt
cd /z/consonance/b-d1002/carfile || exit 1; set -e; [ $# = 0 ] || node seat_rows.js kept "$@"
node learn.js h30 none files/h30.json | head -1
node blend.js files/b30.json .03 .077 .3:C:/consonance-scratch/lib-swarm3-1231/9/rot/4.json .7:files/h30.json
node -e "const C=require('./driver/one/car.js'),S=require('./driver/one/shape.js'),fs=require('fs');for(const mu of [.82,1])fs.writeFileSync('files/b30_'+mu+'.txt',S.carText(C.forRoad('files/b30.json',mu)));
const O='Z:/consonance/b-d1002/carfile/files/b30_';fs.writeFileSync('roads_all_b30.txt',fs.readFileSync('Z:/consonance/a-d1002/tables/roads_all_th082.txt','utf8').split(/\r?\n/).map(l=>l.replace(/\|[^|]*\/cars\/friction_0\.82\.txt\|/,'|'+O+'0.82.txt|').replace(/\|[^|]*\/cars\/friction_1(_sakura)?\.txt\|/,'|'+O+'1.txt|')).join('\n'))"
