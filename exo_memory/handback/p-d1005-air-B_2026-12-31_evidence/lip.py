# lip.py <prefix_car> .. : the turning at the lip, game beside practice, from replay.sh's files
import sys
def rd(f):
    o=[]
    for l in open(f):
        w=l.split()
        try: o.append([float(x) for x in w[:14]])
        except ValueError: pass
    return o
for n in ('lrule1','kmore1','ufar','mmore2','sak'):
    A=[rd('%s_%s.txt'%(c,n)) for c in sys.argv[1:]]; print('%-7s'%n,'yaw at s to the lip:')
    for t in (-.2,-.14,-.08,-.02,.04):
        i=min(range(len(A[0])),key=lambda i:abs(A[0][i][0]-t)); print('   %5.2f game %6.1f | '%(A[0][i][0],A[0][i][9]),'  '.join('%6.1f'%a[i][10] for a in A),' | nose %5.1f | '%A[0][i][7],' '.join('%5.1f'%a[i][8] for a in A))
    j=min(range(len(A[0])),key=lambda i:abs(A[0][i][1]-(5370 if n!='sak' else 18135))); print('   landing nose game %.1f |'%A[0][j][7],' '.join('%.1f'%a[min(j,len(a)-1)][8] for a in A))
