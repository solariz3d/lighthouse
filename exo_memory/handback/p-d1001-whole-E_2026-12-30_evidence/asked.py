import sys
def r(p):
    o={}
    for l in open(p):
        q=l.strip().split(',')
        try:o[int(q[0])]=max(.84*float(q[1]),min(float(q[2]),float(q[1])))
        except ValueError:pass
    return o
a,b=r(sys.argv[1]),r(sys.argv[2])
for lo,hi in[(1846,1903),(1903,2387),(4300,4343),(4343,4700),(5700,5850),(8350,8800),(5200,5325)]:
    z=[(a[k]-b[k],k) for k in a if lo<=k<hi];print(lo,hi,'more by',round(max(z)[0],1),'at',max(z)[1],'| less by',round(-min(z)[0],1))
st=None;m=0;out=[]
for k in range(0,9631):
    d=a.get(k,0)-b.get(k,0)
    if d>15:
        st=k if st is None else st;m=max(m,d)
    elif st is not None: out.append((st,k,round(m)));st=None;m=0
print('over 15 km/h more:',out);k=max(a,key=lambda k:a[k]);print('most asked',round(a[k]),k,'before',round(max(b.values())))
