// E §52's seven 60 s counts lines (log lines 1114-1214): x past / the servo acting, per axle
const L = [[1114,19294,19197,7.2,17.5,710,1670],[1128,15861,15450,8.6,22.3,699,1712],[1145,18478,18340,8.4,18.4,792,1675],
[1161,18395,18247,8.4,19.6,740,1828],[1177,18107,17849,12.8,27.5,1123,2429],[1194,16848,16479,9.9,22.4,835,1785],[1214,16335,16133,9.6,21.0,791,1691]];
for (const [l,nf,nr,pf,pr,xf,xr] of L) { const sf=nf*pf/100, sr=nr*pr/100;
  console.log(l, 'F servo', sf.toFixed(0), 'past', xf, (xf/sf).toFixed(3), '| R servo', sr.toFixed(0), 'past', xr, (xr/sr).toFixed(3)); }
