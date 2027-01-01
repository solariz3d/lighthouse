import json,glob,numpy as np,os
from his import *
import re
K,_=car('../car/k_1_0.82.txt');K1,_=car('../car/k_1_1.txt');B,_=car('Z:/consonance/b-d1002/carfile/files/b30_0.82.txt')
fs={os.path.basename(f):f for f in sorted(glob.glob('../ours/*.json'))+sorted(glob.glob('../v1/*.json')) if 'his' not in f}
print('drive track grip n, then the share missing at load 20-50, 50-80, 80-110, 110-140, 140-180 (nose over 8)')
for k,f in fs.items():
    J=json.load(open(f));R=rows([f]);R=R[(R[:,1]>40)&np.isfinite(R[:,21])]
    if len(R)<800: continue
    s=np.sign(R[:,2]);g,b,o=R[:,10],R[:,11],R[:,12];ft=[b,(1-b)*(1-o)*(1-g),(1-b)*(1-o)*g,(1-b)*o];p=R[:,21]*s;v=R[:,1];L=R[:,6]+.17*v+.0009*v*v;n=abs(R[:,2])*57.3
    f_=(K if J['grip']<1 else K1)(R[:,2],R[:,6],v,ft);f_=f_*np.sign(np.corrcoef(f_,p)[0,1]);e=p-f_;q=(abs(e)<25)&(n>8);r=e/np.maximum(f_,3)
    print('%-26s %-6s %.2f %6d |'%(k[:-5],J['track'][:6],J['grip'],len(R)),' '.join('%+.3f'%np.median(r[q&(L>=a)&(L<c)]) if (q&(L>=a)&(L<c)).sum()>60 else '   -  ' for a,c in((20,50),(50,80),(80,110),(110,140),(140,180))))
