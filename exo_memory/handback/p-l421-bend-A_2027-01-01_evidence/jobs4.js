const H='H_calm5-end',C='long_copy-1',out=[];
out.push(`r4own_copy1|6000,0,1,0|${C}@6000|6100|8620`,`r4own_none1|6000,0,1,0|long_none-1@6000|6100|8620`,`r4own_him1|6000,0,1,0|long_him-1@6000|6100|8620`,`r4_Hfoot_copy1stick|8151.9,5.28,1,0.0128|${C}+${H}@8152|8152|8620`,`r4_copy1foot_Hstick|8151.9,5.28,1,0.0128|${H}+${C}@8152|8152|8620`);
require('fs').writeFileSync('jobs4.txt',out.join('\n'));
