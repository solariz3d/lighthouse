# cup_table.py <set>: every pass at the Cup Corner by its own name: speed and place at 7,300 and 7,355, full brake between 7,300 and 7,360, widest out of it, through or lost, and where it ended.
# Writes <set>/decisions.tsv: the decisions of each pass, rows 7,230 to 7,450, named; laid on by place, not by order alone
import sys,math,collections
S=sys.argv[1];how={}
for x in open(f'{S}/read.txt'):
    p=x.split()
    if len(p)>3 and '.' in p[0] and p[1] in('ok','LOST'): how[p[0]]=(p[1],p[2])
P=collections.OrderedDict()
with open(f'{S}/forces.tsv') as h:
    c=h.readline().rstrip('\n').split('\t');K=[c.index(k) for k in('row','t','kmh','gas','brake','nose','x','y','z')]
    for x in h:
        x=x.rstrip('\n').split('\t')
        R=P.setdefault(x[0],[])
        if x[2]: R.append([float(x[k]) for k in K])
L=[l.rstrip('\n').split('\t') for l in open(f'{S}/seat.tsv')];H=L[0];L=L[1:];F={};I={}
for i,k in enumerate(H): F.setdefault(k,i);I[k]=i
f=lambda l,k:float(l[F[k]]) if l[F[k]] not in('','na') else 0.0
segs=[[]]
for l in L:
    if segs[-1] and f(l,'row')<f(segs[-1][-1],'row')-200: segs.append([])
    segs[-1].append(l)
segs=[s for s in segs if f(s[0],'row')<7230 and any(f(l,'row')>=7300 for l in s)]
at=lambda R,q:next((r for r in R if q<=r[0]<q+12),None)
out=[];j=0
w=open(f'{S}/decisions.tsv','w',newline='\n');w.write('\t'.join(['pass','lost',*H])+'\n')
for n,R in P.items():
    a,b=at(R,7300),at(R,7355);lost=how.get(n,('?','?'))[0]!='ok';seg=None
    if a:
        for k in range(j,min(j+3,len(segs))):
            s=min(segs[k],key=lambda l:math.dist((f(l,'x'),f(l,'y'),f(l,'z')),a[6:9]));
            if math.dist((f(s,'x'),f(s,'y'),f(s,'z')),a[6:9])<1.2 and abs(f(s,'v')*3.6-a[2])<3: seg=segs[k];j=k+1;break
    U=[r for r in R if 7300<=r[0]<=7360];full=sum((y[1]-x[1])*x[4] for x,y in zip(U,U[1:]) if y[1]-x[1]<.1)
    d=lambda q:next((f(l,'d') for l in seg or [] if f(l,'row')>=q),float('nan'))
    wide=min([f(l,'d') for l in seg or [] if 7540<=f(l,'row')<=7620 and abs(f(l,'d'))<30] or [float('nan')])
    big=next((r[0] for r in R if abs(r[5])>90 and r[2]>20),None);last=max(r[0] for r in R) if R else 0
    out.append((n,lost,a,b,full,d(7300),d(7355),wide,last,big))
    for l in seg or []:
        if 7230<=f(l,'row')<=7450: w.write('\t'.join([n,str(int(lost)),*l])+'\n')
print(len(P),'passes,',len(segs),'in the decisions')
print('pass       | 7300 km/h d nose | 7355 km/h d | full brake s | widest out | end')
for n,lost,a,b,full,d3,d5,wide,last,big in sorted(out,key=lambda o:(o[0].split('.')[0],o[3][2] if o[3] else 999)):
    print(f"{n:10s} | "+(f"{a[2]:4.0f} {d3:5.2f} {a[5]:4.0f}" if a else '       -     ')+' | '+(f"{b[2]:4.0f} {d5:5.2f}" if b else '     -    ')+f" | {full:.2f} | {wide:6.2f} | "+('LOST, last row %.0f'%last+(', over 90 at %.0f'%big if big else '') if lost else 'through'))
for w in dict.fromkeys(o[0].split('.')[0] for o in out):
    A=[o for o in out if o[0].split('.')[0]==w];C=[o for o in A if o[3]];V=sorted(o[3][2] for o in C);B=sorted(o[4] for o in C);X=sorted(o[2][2] for o in C)
    print(f"{w}: {len(A)} begun, lost before the Cup {len(A)-len(C)}, at the Cup lost {sum(o[1] for o in C)} of {len(C)}; 7,300: {X[0]:.0f} to {X[-1]:.0f}; 7,355: middle {V[len(V)//2]:.0f}, {V[0]:.0f} to {V[-1]:.0f}, 236 or more {sum(v>=236 for v in V)}; full brake {B[0]:.2f} to {B[-1]:.2f}, middle {B[len(B)//2]:.2f} s" if C else f"{w}: {len(A)} begun, none came")
