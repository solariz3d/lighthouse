# read.py : the whole drives as the seat wrote them, cut into laps, every column kept -> laps.pkl
import numpy as np,pickle
W={'sb_a':'C312 kept','sb_b':'C312 kept','de_a':'C312 kept','de_c':'C312 kept','dr_ca':'C312','dr_cd':'C312','dr_pc':'P301','dr_pd':'P301','dd_b':'C411 kept','dd_c':'C411 kept','dg_a':'P401 kept','dg_b':'P401 kept','dg_c':'P401 kept'}
out={}
for n,who in W.items():
    f=open(f'Z:/consonance/e-d1006/read/e_d906_{n}.tsv');h=f.readline().rstrip('\n').split('\t');M=[]
    for l in f:
        q=l.rstrip('\n').split('\t')
        if len(q)==len(h):M.append([float(x or 0) for x in q])
    M=np.array(M);r=M[:,h.index('row')];c=[0]+[i+1 for i in range(len(r)-1) if r[i]>8000 and r[i+1]<1000]+[len(r)]
    out[n]=dict(who=who,h=h,M=M,cut=c);print(n,who,[(a,b,round(r[a]),round(r[b-1])) for a,b in zip(c,c[1:])])
pickle.dump(out,open('laps.pkl','wb'))
