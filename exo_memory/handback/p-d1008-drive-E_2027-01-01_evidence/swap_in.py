# swap_in.py: the driver's network run again over what it felt in a drive; then one input at a time taken from another drive, by the row, to see which one turns its foot
import numpy as np,sys
W='C:/consonance-scratch/c-l421-out/versions/q1_as1_43-end/weights.txt'
def net(f):
    L=open(f).read().split('\n'); T={}; i=0; names=[]; fed=[]; grp=[]
    while i<len(L):
        w=L[i].split(' ')
        if w[0]=='in': names.append(w[2])
        if w[0]=='groups': grp=w[1:]
        if w[0]=='table': r=int(w[2]); T[w[1]]=np.array([[float(v) for v in l.split()] for l in L[i+1:i+1+r]]); i+=r
        i+=1
    return T,names,grp
T,names,grp=net(W); S=lambda v:1/(1+np.exp(-v)); H=128
def run(X,keep=None):
    h=np.zeros(H); out=[]
    for x in X:
        a=np.tanh(T['enter_w']@x+T['enter_b'][:,0]); p=T['mem_in_w']@a+T['mem_in_b'][:,0]; q=T['mem_own_w']@h+T['mem_own_b'][:,0]
        r,u=S(p[:H]+q[:H]),S(p[H:2*H]+q[H:2*H]); h=u*h+(1-u)*np.tanh(p[2*H:]+r*q[2*H:]); o=T['leave_w']@h+T['leave_b'][:,0]; out.append([np.tanh(o[0]),1.2*np.tanh(o[1]),o[2]])
    return np.array(out)
def drive(n,a,b):
    L=[l.split('\t') for l in open(f'Z:/consonance/e-d1006/read/e_d906_{n}.tsv').read().strip().split('\n')]; h=L[0]; k0=h.index('way')-2
    R=[l for l in L[1:] if a<=float(l[0 if h[0]=='t' else h.index('t')])<=b and 4900<=float(l[h.index('row')])<=5600]
    idx=[len(h)-1-h[::-1].index(n) if n in h else -1 for n in names]
    X=np.array([[float(l[i])*3/4049 if i>=0 and l[i] not in('','-') else 0 for i in idx] for l in R]); g=lambda c:np.array([float(l[h.index(c)] or 0) for l in R])
    return dict(X=X,row=g('row'),foot=g('p_gas')-g('p_brake'),miss=[n for n,i in zip(names,idx) if i<0],v=g('v'))
W_={'THRU_b1':('gr43b',19,92),'thru_as1':('as43a',19,92),'thru_red':('red43',19,92),'LOST_a':('gr43a',19,92),'LOST_b2':('gr43b',133,201),'LOST_as2':('as43a',133,201)}
D={k:drive(*w) for k,w in W_.items()}
if __name__=='__main__':
    print('fed',grp,'not in record',len(D['LOST_a']['miss']),D['LOST_a']['miss'][:12])
    at=lambda d,y,r:y[np.argmin(abs(d['row']-r))]
    for k,d in D.items():
        o=run(d['X']); print(k,len(d['X']),'foot off by %.3f'%np.mean(abs(np.clip(o[:,1],-1,1)-d['foot'])),'net / driven at 5440 5450 5460:',' '.join('%.2f/%.2f'%(at(d,o[:,1],r),at(d,d['foot'],r)) for r in(5440,5450,5460)))
    L_,Tr=['LOST_a','LOST_b2','LOST_as2'],['THRU_b1','thru_as1','thru_red']
    res=[]
    for a in L_:
        A=D[a]; base=at(A,run(A['X'])[:,1],5455)
        for j,n in enumerate(names):
            if not np.any(A['X'][:,j]): continue
            for b in Tr:
                B=D[b]; X=A['X'].copy(); m=A['row']>=5200; X[m,j]=np.interp(A['row'][m],B['row'],B['X'][:,j]); res.append((n,a,at(A,run(X)[:,1],5455)-base))
    M={}
    for n,a,x in res: M.setdefault(n,[]).append(x)
    print('foot at row 5455, change when one input comes from a lap that got through (under 0: more brake); mean of 9, least, most')
    for n,x in sorted(M.items(),key=lambda t:np.mean(t[1]))[:14]: print('  %-14s %.2f  %.2f  %.2f'%(n,np.mean(x),min(x),max(x)))
