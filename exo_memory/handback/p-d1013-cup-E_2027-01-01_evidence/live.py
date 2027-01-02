# live.py <plan folder>: while the bench runs, each pass so far off the game's log: speed in, widest out. Order as in the plan
import subprocess,shutil,os,sys
D='Z:/consonance/e-d1013/cup/live';shutil.copy(os.path.expanduser('~/Documents/Assetto Corsa/logs/custom_shaders_patch.log'),D+'/log.txt')
subprocess.run(['node','C:/consonance-scratch/e-l420/driver/brain/seat/seat_read.js',D+'/log.txt',D+'/seat.tsv'],capture_output=True)
L=[l.rstrip('\n').split('\t') for l in open(D+'/seat.tsv')];F={}
for i,k in enumerate(L[0]): F.setdefault(k,i)
f=lambda l,k:float(l[F[k]]) if l[F[k]] not in('','na') else 0
names=[l.split()[1] for l in open(sys.argv[1]+'/bench.txt') if l.startswith('pass')];S=[[]]
for l in L[1:]:
    if S[-1] and (f(l,'row')<f(S[-1][-1],'row')-200 or f(l,'t')-f(S[-1][-1],'t')>20): S.append([])
    S[-1].append(l)
T=[f(s[0],'t') for s in S]
for k,s in enumerate(S):
    a=next((l for l in s if 7300<=f(l,'row')<7330),None);b=next((l for l in s if 7355<=f(l,'row')<7380),None);w=[f(l,'d') for l in s if 7540<=f(l,'row')<=7620]
    print('%2d %-9s t %5.0f (+%.0f)'%(k+1,names[k] if k<len(names) else '?',T[k],T[k]-T[k-1] if k else 0),'7300 %.0f'%(f(a,'v')*3.6) if a else '-','7355 %.0f'%(f(b,'v')*3.6) if b else '-','widest %.1f'%min(w) if w else '-')
