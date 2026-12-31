import numpy as np,sys
def rd(p): return np.array([[float(x) for x in l.split('\t')] for l in open(p).read().split('\n')[1:] if len(l.split('\t'))>8])
G=rd('drive3.tsv'); P=[rd('rec3/rd1_sakura_%d.tsv'%k) for k in (1,2,3)]     # game: t row d speed way nose rate stick foot over | here: t row d v way nose weight stick foot over gear
a,b,s=map(int,sys.argv[1:4])
def at(A,r,c):
    i=np.argmin(np.abs(A[:,1]-r)); return A[i,c] if abs(A[i,1]-r)<10 else np.nan
print('row  | game: d km/h nose stick foot over | here (three starts): d km/h nose stick foot over')
for r in range(a,b,s): print(r,'| %5.1f %4.0f %4.0f %5.2f %4.1f %d |'%(at(G,r,2),at(G,r,3)*3.6,np.degrees(at(G,r,5)),at(G,r,7),at(G,r,8),np.nan_to_num(at(G,r,9))),' | '.join('%5.1f %4.0f %4.0f %5.2f %4.1f %d'%(at(p,r,2),at(p,r,3)*3.6,np.degrees(at(p,r,5)),at(p,r,7),at(p,r,8),np.nan_to_num(at(p,r,9))) for p in P))
