# rule.py : the factor on the push across by press (g, as the car file counts it: the road's press and gravity, air not in it), from the practice car's own weight on the game's path; fades with the nose
import numpy as np,json
from miss import D,sm
W=[]
for n,t in D:
    f='weights/%s.tsv'%n;h=open(f).readline().strip().split('\t');a=np.loadtxt(f,skiprows=1,delimiter='\t');d={k:a[:,i] for i,k in enumerate(h)};brk=np.where(abs(np.diff(d['t']))>.03)[0];ok=np.ones(len(a),bool)
    for b in brk: ok[max(0,b-9):b+10]=False
    d['push_spring']=sm(d['push_spring']);d['spring']=sm(d['spring']);ok&=(abs(d['nose'])>.14)&(d['v']>40)&(abs(d['across']-d['push_spring'])<25);W.append({**{k:v[ok] for k,v in d.items()},'T':np.array([t[:5]]*ok.sum()),'N':np.array([n]*ok.sum())})
R={k:np.concatenate([w[k] for w in W]) for k in W[0]};s=np.sign(R['nose']);P=(R['spring']-.17*R['v']-.0009*R['v']**2)/9.81;y=R['across']*s;f=R['push_spring']*s;n=abs(R['nose'])*57.3
KN=np.array([0,3,6,9,12,15.]);fade=lambda n:np.clip((35-n)/13,0,1)
def fit(q):
    x=np.clip(P[q]/3,0,4.9999);i=x.astype(int);x=x-i;M=np.zeros((q.sum(),6));r=np.arange(len(x));M[r,i]=1-x;M[r,i+1]+=x;M*=(f[q]*fade(n[q]))[:,None];e=(y-f)[q];b=np.zeros(6)
    for _ in range(8): w=1/np.maximum(abs(e-M@b),2);b=np.linalg.solve((M*w[:,None]).T@M+np.eye(6)*50,(M*w[:,None]).T@e)
    return b
def ask(b,q): g=1+np.interp(P[q],KN,b)*fade(n[q]);e0=(f-y)[q];e1=f[q]*g-y[q];h=P[q]>6;return 'mean %+.2f > %+.2f, size %.2f > %.2f; over 6 g mean %+.2f > %+.2f'%(e0.mean(),e1.mean(),np.sqrt((e0**2).mean()),np.sqrt((e1**2).mean()),e0[h].mean(),e1[h].mean())
q=f>3;th=R['T']=='thund';print('knots, g',KN);out={}
print('grip 1, each track by the other two:')
for t in('sakur','eagle','centr'): b=fit(q&~th&(R['T']!=t));print(' ',t,np.round(b,3),ask(b,q&(R['T']==t)))
print('grip 0.82, each half of the drives by the other:')
A=np.isin(R['N'],['kmore1','kmore1g','mmore2','lrule1']);
for nm,a in(('K and M and rule',A),('the others',~A)): b=fit(q&th&~a);print(' ',nm,np.round(b,3),ask(b,q&th&a))
b=fit(q&~th);print('Thunderhead by the other tracks\' factor',ask(b,q&th))
out={'1':list(map(float,np.round(1+fit(q&~th),3))),'0.82':list(map(float,np.round(1+fit(q&th),3)))};print(out);json.dump(out,open('rule.json','w'))
