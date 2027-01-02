# swap.py : what of the record makes the foot let go. Drive A's network, from row R on: A's own page, but one kind of number taken from lap B (same time from the first brake), or A's memory from B
import pickle,numpy as np,sys
from net import step
P=pickle.load(open('p.pkl','rb'));Z=pickle.load(open('net.pkl','rb'));D=pickle.load(open('laps.pkl','rb'))
def lap(k):
    n,l=k.split('.');o=D[n];a,b=o['cut'][int(l)-1:int(l)+1];h=o['h'];r=o['M'][a:b,h.index('row')];pb=o['M'][a:b,h.index('p_brake')]
    return n,a,b,r,a+np.where((r>7290)&(pb>.05))[0][0]
def run(A,B,kind,lead,span=55,mem=False):
    n,a,b,r,i=lap(A);m,_,_,_,j=lap(B);N=Z[n]['N'];x=Z[n]['X'][i-lead:i+span].copy();y=Z[m]['X'][j-lead:j+span]
    h=(Z[m] if mem else Z[n])['H'][(j if mem else i)-lead-1].copy();ix=[N['in'].index(k) for k in kind];x[:,ix]=y[:,ix];O=[]
    for q in x:
        o,h=step(N,q,h);O.append(o[1])
    return np.array(O)[lead:]
show=lambda o:' '.join('%5.2f'%o[k] for k in range(0,55,5))+'  brake s %.2f'%(np.maximum(0,-np.clip(o,-1,1)).sum()*.012)
own=['own_stick','own_foot','own_override']
G={'nothing':[], 'push_along':['push_along'],'push_side':['push_side'],'weight':['weight'],'turning':['turn_yaw'],'nose':['nose'],'way,left,right':['way','left','right'],'speed':['speed'],'own foot':['own_foot'],'own stick':['own_stick']}
if __name__=='__main__':
    for A,B in [x.split(':') for x in sys.argv[1:]]:
        G['road']=[k for k in Z[A.split('.')[0]]['N']['in'] if k[-3:-2]=='_' and k[-2:].isdigit() or k.startswith(('need','press_h'))]
        G['all']=Z[A.split('.')[0]]['N']['in']
        print('\n',A,'with numbers of',B,'; foot every 0.06 s from the first brake');
        for g,k in G.items():print('%-16s'%g,show(run(A,B,k,25)))
        for ld in (25,85):print('%-16s'%f'memory {ld*.012:.1f}s',show(run(A,B,[],ld,mem=True)))
