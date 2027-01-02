# where.py <drive> <from s> <to s> <step rows> [<other drive> <from s> <to s>]: a stretch of a drive row by row, the net's wish beside what was pressed, and the same rows of another drive
import sys
def load(n,a,b):
    L=[l.split('\t') for l in open(f'Z:/consonance/e-d1006/read/e_d906_{n}.tsv').read().strip().split('\n')];I={}
    for i,k in enumerate(L[0]): I.setdefault(k,i)
    return [r for r in ([float(l[I[k]] or 0) for k in('t','row','v','gear','nose','foot','p_gas','p_brake','d','h','load0','load1','load2','load3')] for l in L[1:]) if a<=r[0]<=b]
n,a,b,s=sys.argv[1],float(sys.argv[2]),float(sys.argv[3]),int(sys.argv[4]); A=load(n,a,b); B=load(sys.argv[5],float(sys.argv[6]),float(sys.argv[7])) if len(sys.argv)>5 else []
f=lambda r:'-'.ljust(64) if r is None else ('%6.2f %3.0f g%d nose%4.0f wish%5.2f did%5.2f d%5.1f h%4.1f w%3d'%(r[0],r[2]*3.6,r[3],r[4]*57.3,r[5],r[6]-r[7],r[8],r[9],sum(x>0 for x in r[10:]))).ljust(64)
lo=min(r[1] for r in A)
q=lo
while q<=max(r[1] for r in A):
    g=lambda R:next((y for x,y in zip(R,R[1:]) if x[1]<q<=y[1]<q+40),None)
    print('%5.0f | %s | %s'%(q,f(g(A)),f(g(B)))); q+=s
