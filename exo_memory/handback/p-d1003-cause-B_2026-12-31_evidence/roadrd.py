import numpy as np,os
class Road:
    def __init__(s,id_,folder='Z:/consonance/a-d1002/ground/road'):
        K=["bend","press","side","down","along","go","wide","high","twist","bowl"];o={};rows=[]
        for l in open(f'{folder}/t180_one_{id_}_road.txt').read().split('\n')[1:]:
            if not l.strip(): continue
            if l[0].isalpha(): k,v=l.split('=',1);o[k]=v
            else: rows.append([float(x) for x in l.split(',')])
        s.m,s.nd,s.n,s.every=int(o['places']),int(o['nd']),int(o['n']),int(o['every']);b=np.frombuffer(open(f'{folder}/t180_one_{id_}_road0.txt','rb').read(),np.uint8)[:s.m*s.nd*20].reshape(-1,2).astype(float);q=(b[:,0]-35)*90+b[:,1]-35;lo=np.array([float(o[k+'0']) for k in K]);hi=np.array([float(o[k+'1']) for k in K])
        s.c=(lo+q.reshape(-1,10)*(hi-lo)/8099).reshape(s.m,s.nd,10);r=np.array(rows);s.right,s.left=r[:,12],r[:,13];s.K=K
    def at(s,row,d):
        w=np.mod(row,s.n);k=np.minimum((w//s.every).astype(int),s.m-1);j=(k+1)%s.m;f=(w-k*s.every)/s.every;out=0
        for q,a in((k,1-f),(j,f)):
            z=np.clip((d-s.right[q])/(s.left[q]-s.right[q])*(s.nd-1),0,s.nd-1.0001);i=z.astype(int);g=(z-i)[:,None];out=out+a[:,None]*(s.c[q,i]*(1-g)+s.c[q,i+1]*g)
        return {k:out[:,i] for i,k in enumerate(s.K)}
