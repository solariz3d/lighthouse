// the drives and their cars, by short name: t1 t2 thunderhead 0.8 and 0.82 of D998; c8 centrifuge, the press held; th cf cw t3 of D997
const A='G:/SteamLibrary/steamapps/common/assettocorsa/content/tracks/',fs=require('fs');
const one=(lap,c,d,T,Y,g)=>{const W=`Z:/consonance/e-${lap}/whole/`,C=`${W}${c}/cars/e_${lap}_${c}/data/`,I=Y?`${T}__${Y}`:T;return{car:C,line:C+`t180_profile_${I}.csv`,up:C+`t180_up_${I}.csv`,speeds:C+`t180_speeds_${I}.csv`,run:W+'drives/'+d+'/runs/'+fs.readdirSync(W+'drives/'+d+'/runs')[0],track:A+T,layout:Y,ground:`Z:/consonance/b-d999/ground_${g}.txt`,raw:g,tree:'Z:/consonance/p-d987/builder'}};
const N='no_dogbowls',T='thunderhead_raceway';
const m9=(c,d)=>one("d999",c,d,T,N,"th");
module.exports={h2:m9("t82","1-thunderhead"),h4:m9("t84","2-thunderhead-084"),t1:one('d998','t80o','1-thunderhead',T,N,'th'),t2:one('d998','t82o','2-thunderhead-082',T,N,'th'),c8:one('d998','c80p','3-centrifuge-way','centrifuge','','c8'),th:one('d997','th80o','1-thunderhead',T,N,'th'),cf:one('d997','cf80','2-centrifuge','centrifuge','','cf'),cw:one('d997','cf80w','3-centrifuge-way','centrifuge','','cw'),t3:one('d997','th80ox3','4-three-laps',T,N,'th')};
