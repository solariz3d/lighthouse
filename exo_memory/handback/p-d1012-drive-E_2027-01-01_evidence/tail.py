# tail.py <drive> <from row> <to row> <step> [<drive> ..]: each drive's first pass of the rows, every <step>: place, speed, nose, gear, the net's wish and what was pressed
import sys
a,b,s=map(float,sys.argv[2:5])
for n in [sys.argv[1]]+sys.argv[5:]:
    L=[l.split('\t') for l in open(f'Z:/consonance/e-d1006/read/e_d906_{n}.tsv').read().strip().split('\n')];I={}
    for i,k in enumerate(L[0]): I.setdefault(k,i)
    g=lambda l,k:float(l[I[k]] or 0) if l[I[k]]!='na' else 0
    print('==',n);q=a;t0=None
    for l in L[1:]:
        r=g(l,'row');t=g(l,'t')
        if t0 is None and not (r>=a and r<a+60 and t>20): continue
        if t0 is None: t0=t
        if r>=q or r<q-300:
            w=sum(g(l,'load%d'%i)>0 for i in range(4))
            print(f"{t:6.2f} row {r:5.0f} d {g(l,'d'):6.2f} {g(l,'v')*3.6:4.0f} km/h nose {g(l,'nose')*57.3:5.0f} g{g(l,'gear'):.0f} wish {g(l,'foot'):5.2f} foot {g(l,'p_gas')-g(l,'p_brake'):5.2f} stick {g(l,'p_stick'):5.2f} wheels {w} phase {g(l,'phase'):.0f}")
            q=r+s
        if r>b or t>t0+9: break
