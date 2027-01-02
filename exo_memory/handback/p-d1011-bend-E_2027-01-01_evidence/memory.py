# memory.py: does the network, its memory emptied at a row before the bend, press what it pressed with the whole lap behind it? And where do the whole laps stand at that row
import numpy as np, swap_in as S
W={'parent':'Z:/consonance/e-d1006/car/e_d906_lg43a/car/cars/e_d906_lg43a/data/brain.txt','101':'Z:/consonance/e-d1006/car/e_d906_jw101a/car/cars/e_d906_jw101a/data/brain.txt'}
def load(n):
    L=[l.split('\t') for l in open(f'Z:/consonance/e-d1006/read/e_d906_{n}.tsv').read().strip().split('\n')]; h=L[0]; I={}
    for i,k in enumerate(h): I.setdefault(k,i)
    page=h.index('speed'); return L[1:],I,h,page
def laps(R,I):
    o=[[]]
    for a,b in zip(R,R[1:]):
        o[-1].append(a)
        if float(a[I['row']])>8000 and float(b[I['row']])<1000: o.append([])
    return o
def run(T,X,h=None):
    H=T['mem_own_w'].shape[1]; h=np.zeros(H) if h is None else h.copy(); s=lambda x:1/(1+np.exp(-x)); out=[]; hs=[]
    for x in X:
        a=np.tanh(T['enter_w']@x+T['enter_b'][:,0]); p=T['mem_in_w']@a+T['mem_in_b'][:,0]; q=T['mem_own_w']@h+T['mem_own_b'][:,0]
        r,u=s(p[:H]+q[:H]),s(p[H:2*H]+q[H:2*H]); h=u*h+(1-u)*np.tanh(p[2*H:]+r*q[2*H:]); o=T['leave_w']@h+T['leave_b'][:,0]; out.append([np.tanh(o[0]),np.clip(1.2*np.tanh(o[1]),-1,1)]); hs.append(h)
    return np.array(out),hs
if __name__=='__main__':
    for who,ns in (('parent',['gr43a','gr43b','lg43a','lg43b']),('101',['jw101a','jw101b'])):
        T,names,grp=S.net(W[who])
        for n in ns:
            R,I,h,pg=load(n); idx=[len(h)-1-h[::-1].index(nm) if nm in h else -1 for nm in names]
            for lap in laps(R,I):
                q=[r for r in lap if float(r[I['row']])<2200 ]
                if len(q)<400 or max(float(r[I['row']]) for r in q)<2000: continue
                X=np.array([[float(r[i])*3/4049 if i>=0 and r[i] not in('','-') else 0 for i in idx] for r in q]); row=np.array([float(r[I['row']]) for r in q]); rec=np.array([[float(r[I['stick']]),float(r[I['foot']])] for r in q]); rec=np.clip(rec,-1,1)
                full,_=run(T,X); m=row>1000; line=f'{who} {n}: replay against record {np.abs(full-rec)[m].max(0).round(3)}'
                for c in (1640,1780):
                    k=np.argmax(row>=c); e,_=run(T,X[k:]); d=np.abs(e-full[k:]); rr=row[k:]
                    line+=f' | emptied at {c}: '+' '.join('%d-%d %.2f/%.2f'%(a,b,*d[(rr>=a)&(rr<b)].max(0)) for a,b in((c,c+50),(c+50,c+100),(1880,1960),(1960,2050),(2050,2200)) if ((rr>=a)&(rr<b)).any())
                print(line)
                g=q[np.argmax(row>=1785)]; print('   at 1785:',' '.join(f'{k}={float(g[I[k]]):.3f}' for k in('row','d','h','v','nose','yaw','pitch','roll','gear','rpm','turbine','burner','heat_core','heat_frame','p_stick','p_gas')))
