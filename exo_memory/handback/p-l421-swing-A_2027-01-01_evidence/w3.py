import numpy as np
D=('0.08','0.10','0.12','0.15','0.20');B=('0.22','0.24','0.25','0.26','0.28')
rd=lambda f:np.genfromtxt(f,names=True,delimiter='\t')
S={}
import os
for be in B:
  for d in D:
    if not os.path.exists(f'w/H_{d}_{be}.tsv'):continue
    o=[]
    for x in'HNKTC':
        a=rd(f'w/{x}_{d}_{be}.tsv');g=a['load'];k=25;m=np.convolve(g,np.ones(51)/51,'same');e=(a['spring']-g)**2;q=(a['row']<5190)|(a['row']>5600);o.append(np.column_stack([a['v'],m,a['row'],e])[q])
    S[be,d]=np.vstack(o)
def t(n,f):
    print(n);
    for be in B:print('  ',be,' '.join(f"{d}:{np.sqrt(G[f(G)][:,3].mean()):5.1f}" for d in D if (G:=S.get((be,d))) is not None))
t('v<100, load<80',lambda G:(G[:,0]<100)&(G[:,1]<80));t('v<100, load>=80',lambda G:(G[:,0]<100)&(G[:,1]>=80));t('v>=100, load<60',lambda G:(G[:,0]>=100)&(G[:,1]<60));t('v>=100, 60-100',lambda G:(G[:,0]>=100)&(G[:,1]>=60)&(G[:,1]<100));t('v>=100 load>=100',lambda G:(G[:,0]>=100)&(G[:,1]>=100));t('run-up 5085-5190',lambda G:(G[:,2]>5085)&(G[:,2]<5190))
