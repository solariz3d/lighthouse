# net.py : the driver's own network in numpy, fed the page the record holds
import numpy as np,glob,pickle
def read(n):
    T=open(glob.glob(f'Z:/consonance/e-d1006/car/e_d906_{n}/car/cars/*/data/brain.txt')[0]).read().split('\n');o={'in':[],'div':[]};i=0;head=[]
    while i<len(T):
        w=T[i].split()
        if w and w[0]=='table':
            r=int(w[2]);o[w[1]]=np.array([[float(x) for x in T[i+1+k].split()] for k in range(r)]);i+=r+1;continue
        if w and w[0]=='in':o['in'].append(w[2])
        elif w:head.append(T[i][:90])
        i+=1
    o['head']=head;return o
sg=lambda x:1/(1+np.exp(-x))
def step(N,x,h):
    a=np.tanh(x@N['enter_w'].T+N['enter_b'][:,0]);p=a@N['mem_in_w'].T+N['mem_in_b'][:,0];q=h@N['mem_own_w'].T+N['mem_own_b'][:,0];H=h.shape[-1]
    r=sg(p[...,:H]+q[...,:H]);u=sg(p[...,H:2*H]+q[...,H:2*H]);h=u*h+(1-u)*np.tanh(p[...,2*H:]+r*q[...,2*H:])
    o=h@N['leave_w'].T+N['leave_b'][:,0];o[...,0]=np.tanh(o[...,0]);o[...,1]=1.2*np.tanh(o[...,1]);return o,h
if __name__=='__main__':
    D=pickle.load(open('laps.pkl','rb'));Z={}
    for n,o in D.items():
        N=read(n);h=o['h'];
        if n=='sb_a':print(N['head'],len(N['in']),N['in'][:22],N['in'][-5:]);print([x for x in N['in'] if x not in h][:60])
        s=h.index('speed');I={k:i+s for i,k in enumerate(h[s:])}
        X=np.zeros((len(o['M']),len(N['in'])))
        for j,k in enumerate(N['in']):
            if k in I:X[:,j]=o['M'][:,I[k]]*3/4049
        m=np.zeros(128);O=[];H=[]
        for x in X:
            y,m=step(N,x,m);O.append(y);H.append(m)
        O=np.array(O);f=o['M'][:,h.index('foot')];st=o['M'][:,h.index('stick')]
        print(n,'foot: largest miss %.4f, middle %.5f'%(np.abs(O[:,1]-f).max(),np.median(np.abs(O[:,1]-f))),'stick %.4f'%np.abs(O[:,0]-st).max())
        Z[n]=dict(N=N,X=X,H=np.array(H),O=O)
    pickle.dump(Z,open('net.pkl','wb'))
