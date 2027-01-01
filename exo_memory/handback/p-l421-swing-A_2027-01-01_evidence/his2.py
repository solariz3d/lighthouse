# his2.py: the springs by row from 5,050 to the lip: his jumps beside our drives (mean travel, mm; his column and ours have different zeros), and his loads
import numpy as np,glob
H=None;R=[]
def ours(f):
    h=open(f);H=h.readline().rstrip('\n').split('\t');ix=[H.index(c) for c in('row','x','y','z','spring0','spring1','spring2','spring3','v')];R=[]
    for l in h:
        w=l.split('\t')
        try:r=[float(w[i]) for i in ix]
        except (ValueError,IndexError):continue
        if 5040<r[0]<5200:R.append(r)
    return np.array(R)
O={k:ours(f) for k,f in(('H','C:/consonance-scratch/e-l421-out/read/hcalm5-grid.tsv'),('N','C:/consonance-scratch/e-l421-out/read/e_d421_none3.tsv'),('K','Z:/consonance/e-d1003/drives/e_d903_kmore1.tsv'))};P=O['H']
rows=np.arange(5060,5192,5);print('row     '+' '.join('%5d'%r for r in rows))
for k,a in O.items():print(k,'%3.0f km/h'%(a[-5,8]*3.6),' '.join('%5.0f'%(1000*np.interp(r,a[:,0],a[:,4:8].mean(1))) for r in rows))
n=lambda x:float(x) if x!='na' else np.nan
for f,lip in(('043030',73.26),('043346',72.45),('043910',72.65),('044056',72.17),('044329',72.96),('044329',174.23)):
    F=np.array([[n(x) for x in l.rstrip('\n').split('\t')[1:31]] for l in open(glob.glob('../land/lap26/*%s_*.tsv'%f)[0]) if l[0]=='F'and len(l.split('\t'))>=30]);q=F[(F[:,0]>lip-1.6)&(F[:,0]<lip+.02)]
    if len(q)<20:print(f,'no fast rows that far back',len(q));continue
    row=np.array([P[np.argmin(((P[:,1:4]-p)**2).sum(1)),0] for p in q[:,7:10]]);tr=q[:,16:20].mean(1);ld=q[:,24:28].sum(1)
    print(f,'%3.0f km/h'%q[-5,1],'from row %.0f'%row[0],' '.join('%5.0f'%(1000*np.interp(r,row,tr)) if r>=row[0] else '    -' for r in rows));print('   loads      ',' '.join('%5.1f'%np.interp(r,row,ld) if r>=row[0] else '    -' for r in rows))
