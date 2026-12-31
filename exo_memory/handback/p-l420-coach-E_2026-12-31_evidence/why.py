import csv,math,sys
R=[{k:(v if k=='shove' else float(v)) for k,v in r.items()} for r in csv.DictReader(open(sys.argv[1]),delimiter='\t')]
for r in R:
    v=r['speed']/3.6; r['out']=v*math.sin(math.radians(r['way']))          # m/s across, + left
    side=1 if r['out']>0 else -1; r['room']=r['left'] if side>0 else r['right']; r['gone']=r['room']/max(.5,abs(r['out']))   # s to the edge at that
    # nose against the way the road bends: + further out into the bend
    n=1 if r['need']>0 else -1; r['into']=r['nose']*n; r['absnose']=abs(r['nose']); r['absneed']=abs(r['need']); r['absout']=abs(r['out'])
def tab(name,sel,cuts):
    print(name); lo=-1e9
    for c in cuts+[1e9]:
        b=[r for r in sel if lo<=r[name]<c]
        if b: print('   %8.2f .. %8.2f  %4d  lost %3.0f %%'%(lo,c,len(b),100*sum(r['lost'] for r in b)/len(b)))
        lo=c
base=[r for r in R if r['shove']=='left alone']; S=[r for r in R if r['shove']!='left alone']
print('alone',len(base),sum(r['lost'] for r in base)); print('shoved',len(S))
tab('gone',S,[.2,.3,.4,.5,.6,.8,1,1.5,2,4]); tab('into',S,[-30,-20,-10,-5,0,5,10,20,30,40]); tab('absout',S,[1,2,4,6,8,10,15]); tab('room',S,[1.5,2,3,4,6,8,12])
Q=[r for r in S if r['gone']>=.8]; print('of those with 0.8 s and more:',len(Q)); tab('into',Q,[-30,-25,-20,-15,-10,-5,0,5,10,20,30,40]); tab('absnose',Q,[5,10,15,20,25,30,35,40])
for g in (.5,.6,.8,1): 
  for lo,hi in ((-10,35),(-15,35),(-20,40)):
    k=[r for r in S if r['gone']>=g and lo<=r['into']<=hi]; x=[r for r in S if r not in k]
    print('gone>=%.1f into %d..%d: keeps %d of %d, lost %.0f %% of kept, %.0f %% of left out'%(g,lo,hi,len(k),len(S),100*sum(r['lost'] for r in k)/len(k),100*sum(r['lost'] for r in x)/max(1,len(x))))
