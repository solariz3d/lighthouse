// the four drives and their cars, by short name
const A='G:/SteamLibrary/steamapps/common/assettocorsa/content/tracks/',W='Z:/consonance/e-d997/whole/',fs=require('fs');
const one=(c,d,T,Y,g)=>{const C=`${W}${c}/cars/e_d997_${c}/data/`,I=Y?`${T}__${Y}`:T;return{car:C,line:C+`t180_profile_${I}.csv`,up:C+`t180_up_${I}.csv`,speeds:C+`t180_speeds_${I}.csv`,run:W+'drives/'+d+'/runs/'+fs.readdirSync(W+'drives/'+d+'/runs')[0],track:A+T,layout:Y,ground:`Z:/consonance/b-d998/ground_${g}.txt`,tree:'Z:/consonance/p-d987/builder'}};
module.exports={th:one('th80o','1-thunderhead','thunderhead_raceway','no_dogbowls','th'),cf:one('cf80','2-centrifuge','centrifuge','','cf'),cw:one('cf80w','3-centrifuge-way','centrifuge','','cw'),t3:one('th80ox3','4-three-laps','thunderhead_raceway','no_dogbowls','th')};
