# late.py <folder>: how late each press acts, from every frame of the drives that went round (4 to 5 ms a frame), and where a wheel stands still
import numpy as np, json, sys   # (a correlation of stick and nose says nothing here: the car's own steering script steers against the nose)
D=sys.argv[1]; N=json.load(open(D+'/drive2.bin.json')); ix={n:i for i,n in enumerate(N)}
def edges(x,lo=.1,hi=.9,within=10):   # moments a press goes from under lo to over hi within 40 ms, having lain under lo for 0.15 s
    k=[]
    for i in np.where((x[1:]>hi)&(x[:-1]<=hi))[0]:
        if i>60 and x[max(0,i-within-40):i-within].max()<lo: k.append(i+1-int(np.argmax(x[i-within:i+2]>lo)<0))
    return k
def answer(y,ks,n=100,flat=8):   # the middle of all the answers, from the edge on; the time by which half of the change after 0.3 s is there
    if len(ks)<4: return None
    m=np.median([y[k:k+n]-y[max(0,k-flat):k].mean() for k in ks if k+n<len(y)],0); e=m[60:80].mean(); return len(ks), e, float(np.argmax(np.abs(m)>abs(e)*.5)/250), float(np.argmax(np.abs(m)>abs(e)*.9)/250)
for d in ('drive2','drive3','drive4'):
    a=np.fromfile(f'{D}/{d}.bin').reshape(-1,len(N)); t=np.arange(a[0,0],a[-1,0],1/250); c=lambda n: np.interp(t,a[:,0],a[:,ix[n]])
    ok=(c('v')>40)&(np.min([c(f'st{i}') for i in range(4)],0)>.02); st,yaw=c('steer'),c('yaw')
    acc=(np.roll(c('v'),-5)-np.roll(c('v'),5))/.04; dy=(np.roll(yaw,-3)-np.roll(yaw,3))/.024
    print(d,'median frame ms',round(float(np.median(np.diff(a[:,0]))*1000),1))
    for name,x,y in (('brake on -> slowing',c('brake'),acc),('gas on -> pushing',c('gas'),acc),('override on -> its push',c('over'),c('push')),('gas on -> the jet',c('gas'),c('jet'))):
        ks=[k for k in edges(x) if ok[k-10:k+80].all()]; r=answer(y,ks); print('  ',name.ljust(26),f'{r[0]} times, changes by {r[1]:.1f}; half of it after {r[2]:.3f} s, nine tenths after {r[3]:.3f} s' if r else f'only {len(ks)}')
    lock=np.min([c(f'sr{i}') for i in range(4)],0)<-.5; g=(c('v')>35)&(np.min([c(f'st{i}') for i in range(4)],0)>.02); q=lock&g; rows=c('row')[q]; b=c('brake')[q]
    print('   standing wheel, wheels all pressed: share',round(float(q.sum()/g.sum()),4),'with the brake on',round(float((b>.3).mean()),2) if len(b) else '-','rows',np.unique((rows//100*100).astype(int))[:14])
    br=g&(c('brake')>.9); print('   slowing under the whole brake, m/s2: no wheel under -0.2 slip',round(float(-acc[br&(np.min([c(f"sr{i}") for i in range(4)],0)>-.2)].mean()),1),'; a wheel standing',round(float(-acc[br&lock].mean()),1) if (br&lock).any() else '-','; share of braking with one standing',round(float((lock&br).sum()/max(1,br.sum())),3))
