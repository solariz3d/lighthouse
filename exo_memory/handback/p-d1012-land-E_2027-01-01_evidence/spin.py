# spin.py: the second kind of loss, over 90 degrees at rows 5,836 to 5,872: what the spun and the whole passes had before it, by name
S='long_flights';L={}
for x in open(S+'/read.txt'):
    p=x.split()
    if len(p)>3 and '.' in p[0] and p[1] in('ok','LOST'): L[p[0]]=p[1]
P={}
with open(S+'/forces.tsv') as h:
    c=h.readline().rstrip('\n').split('\t');K=[c.index(k) for k in('row','kmh','nose','gas','brake','gear')];n=c.index('pass')
    for x in h:
        x=x.rstrip('\n').split('\t')
        if x[2] and float(x[2])>5550: P.setdefault(x[n],[]).append([float(x[k]) for k in K])
Q=(5560,5620,5680,5740,5780,5820,5840);T=[]
for n,R in P.items():
    e=next(r for r in R if r[0]>=5560)
    if e[1]>345: continue
    a=[next((r for r in R if r[0]>=q),None) for q in Q];T.append((L[n],e[1],n,a))
for k,v,n,a in sorted(T): print(k.ljust(5),n.ljust(9),' | '.join('%3.0f %4.0f g%.0f %4.1f'%(r[1],r[2],r[5],r[3]-r[4]) if r else '-' for r in a))
print('rows',Q,': km/h, nose, gear, foot')
