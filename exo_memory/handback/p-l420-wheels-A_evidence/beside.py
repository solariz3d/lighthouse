import numpy as np,sys,json
sys.path.insert(0,'C:/consonance-scratch/a-l420-out/w')
def rd(p):
    out=[]
    for l in open(p).read().split('\n')[1:]:
        q=l.split('\t')
        if len(q)>8: out.append([float(x) for x in q])
    return np.array(out)
G={k:rd('C:/consonance-scratch/a-l420-out/drive%s.tsv'%k) for k in ('2','2b','84','84b')}   # t row d speed way nose rate stick foot override
P={k:rd('C:/consonance-scratch/a-l420-out/rec2/%s_1.tsv'%k) for k in ('rd1_thunderhead','thunderhead_084')}  # t row d v way nose weight stick foot override gear
a,b,s=map(int,sys.argv[1:4]); R=np.arange(a,b,s)
def at(A,c,r):
    i=np.argmin(np.abs(A[:,1]-r)); return A[i,c] if abs(A[i,1]-r)<8 else np.nan
print('row   | d: g2 g2b g84 g84b | p80 p84 || km/h || nose deg || foot || stick')
for r in R:
    f=lambda c,k,w,cp=None: ' '.join('%*.*f'%(w,1 if w<6 else 0,at(A,c,r)*k) for A in G.values())+' | '+' '.join('%*.*f'%(w,1 if w<6 else 0,at(A,cp if cp else c,r)*k) for A in P.values())
    print(r,f(2,1,5),'||',f(3,3.6,4).replace('.0',''),'||',f(5,57.3,5),'||',f(8,1,4),'||',f(7,1,5))
