# does the older car pull and hold as today's? same reader for all. t x y z kmh nose side along press gas brake steer gear rpm boost ux uy uz (m/s2)
import numpy as np,json,glob
F={o['n']:o for g in glob.glob('facts[01].jsonl') for o in map(json.loads,open(g)) if 'rows' in o and o['rows']>600}
def R(n):return np.fromfile(f'f/{n}.bin','<f4').reshape(-1,18)
Y=R(112);DUP={55,72,65,67,20,85,107,18,24}
KB=[108,200,300,400,520];NB=[0,4,8,12,16,20,25,30,35,45,60]
def pull(a):   # m/s2 along the way, foot flat, straight, on the ground
    k=(a[:,9]>.95)&(a[:,10]<.05)&(abs(a[:,5])<5)&(a[:,8]>5)&(a[:,8]<25);return [(np.median(a[k&(a[:,4]>=l)&(a[:,4]<h),7]),int((k&(a[:,4]>=l)&(a[:,4]<h)).sum())) for l,h in zip(KB,KB[1:])]
def hold(a):   # push to the nose's side over the press, by nose
    s=a[:,6]*np.sign(a[:,5]);k=(a[:,8]>12)&(a[:,4]>200)&(a[:,4]<420)&(a[:,10]<.05);z=abs(a[:,5]);return [(np.median((s/a[:,8])[k&(z>=l)&(z<h)]) if (k&(z>=l)&(z<h)).sum()>15 else np.nan,int((k&(z>=l)&(z<h)).sum())) for l,h in zip(NB,NB[1:])]
def drag(a):   # along, by nose, foot flat, pressed
    k=(a[:,8]>12)&(a[:,4]>200)&(a[:,4]<420)&(a[:,9]>.95)&(a[:,10]<.05);z=abs(a[:,5]);return [(np.median(a[:,7][k&(z>=l)&(z<h)]) if (k&(z>=l)&(z<h)).sum()>15 else np.nan,0) for l,h in zip(NB,NB[1:])]
s=lambda r,f='%6.2f':' '.join(f%v if v==v else '     -' for v,_ in r)
print('pull m/s2 at km/h',KB);print('nose bins',NB)
h=len(Y)//2
def line(t,a):print('%-44s pull %s | side/press by nose %s | along by nose %s'%(t,s(pull(a),'%5.1f'),s(hold(a),'%5.2f'),s(drag(a),'%5.1f')))
line('TODAY whole',Y);line('TODAY 1st half',Y[:h]);line('TODAY 2nd half',Y[h:])
for n in sorted(F,key=lambda n:F[n]['day']):
    if n in DUP or n==112:continue
    line('%3d %s %-22s B%d'%(n,F[n]['day'][:10],F[n]['track'][:22],F[n]['boost'][5]),R(n))
