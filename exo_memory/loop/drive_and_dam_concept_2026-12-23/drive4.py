# The driveway and its fountain, four versions, rendered with Cycles.
#   blender -b --factory-startup -P drive.py -- E out OUTBASE SAMPLES RES VERSION view,view
# The hub is the round one of 12-22 (hub.py, variant E). The ground is the hub's own land, cut from land.bin by grid.mjs.
import bpy, math, random, sys, struct
import numpy as np
from mathutils import Vector, Matrix, noise
HERE='C:/consonance-scratch/lib-drive/'
HUB='C:/Consonance/lighthouse/exo_memory/loop/hub_round_concept_2026-12-22/hub.py'
src=open(HUB,encoding='utf-8').read().split('# ---------- canyon')[0].replace('math.radians(-105)','math.radians(-90)').replace('NB=12','NB=14')
exec(src)
VER=args[5]; VIEWS=args[6].split(','); rng=np.random.default_rng(11); G9=9.81
FY=-190.0; BR=34.0      # the fountain's middle, on the drive's line; its basin's radius

# ---------- materials
def lk(nt,a,b): nt.links.new(a,b)
def marblef(base,vein,s=1.0,rough=.16,strong=1.0,sss=.2):
    def f(nt,b):
        g=N(nt,'ShaderNodeNewGeometry')
        w=N(nt,'ShaderNodeTexNoise'); w.inputs['Scale'].default_value=.11*s; w.inputs['Detail'].default_value=7; lk(nt,g.outputs['Position'],w.inputs['Vector'])
        sb=N(nt,'ShaderNodeVectorMath',operation='SUBTRACT'); sb.inputs[1].default_value=(.5,.5,.5); lk(nt,w.outputs[1],sb.inputs[0])
        sc_=N(nt,'ShaderNodeVectorMath',operation='SCALE'); sc_.inputs['Scale'].default_value=9/s; lk(nt,sb.outputs[0],sc_.inputs[0])
        ad=N(nt,'ShaderNodeVectorMath',operation='ADD'); lk(nt,g.outputs['Position'],ad.inputs[0]); lk(nt,sc_.outputs[0],ad.inputs[1])
        def vein_(scale,width,det):
            n=N(nt,'ShaderNodeTexNoise'); n.inputs['Scale'].default_value=scale*s; n.inputs['Detail'].default_value=det; lk(nt,ad.outputs[0],n.inputs['Vector'])
            a=N(nt,'ShaderNodeMath',operation='SUBTRACT'); a.inputs[1].default_value=.5; lk(nt,n.outputs[0],a.inputs[0])
            q=N(nt,'ShaderNodeMath',operation='ABSOLUTE'); lk(nt,a.outputs[0],q.inputs[0])
            r=N(nt,'ShaderNodeMapRange',interpolation_type='SMOOTHERSTEP'); r.inputs[1].default_value=0; r.inputs[2].default_value=width; r.inputs[3].default_value=1; r.inputs[4].default_value=0; lk(nt,q.outputs[0],r.inputs[0]); return r.outputs[0]
        big=vein_(.12,.017,6); mid=vein_(.34,.011,6); fine=vein_(1.0,.008,4)
        cl=N(nt,'ShaderNodeTexNoise'); cl.inputs['Scale'].default_value=.22*s; cl.inputs['Detail'].default_value=6; lk(nt,ad.outputs[0],cl.inputs['Vector'])
        cr=N(nt,'ShaderNodeMapRange'); cr.inputs[1].default_value=.45; cr.inputs[2].default_value=.75; lk(nt,cl.outputs[0],cr.inputs[0])
        def mul(a,k):
            m=N(nt,'ShaderNodeMath',operation='MULTIPLY'); lk(nt,a,m.inputs[0])
            if isinstance(k,float): m.inputs[1].default_value=k
            else: lk(nt,k,m.inputs[1])
            return m.outputs[0]
        def add(a,b_):
            m=N(nt,'ShaderNodeMath',operation='ADD'); lk(nt,a,m.inputs[0]); lk(nt,b_,m.inputs[1]); m.use_clamp=True; return m.outputs[0]
        fac=add(add(mul(big,.62*strong),mul(mul(mid,cr.outputs[0]),.60*strong)),add(mul(fine,.13*strong),mul(cr.outputs[0],.20*strong)))
        mx=N(nt,'ShaderNodeMix',data_type='RGBA'); lk(nt,fac,mx.inputs[0]); mx.inputs[6].default_value=(*base,1); mx.inputs[7].default_value=(*vein,1); lk(nt,mx.outputs[2],b.inputs['Base Color'])
        b.inputs['Roughness'].default_value=rough; b.inputs['Coat Weight'].default_value=.35; b.inputs['Coat Roughness'].default_value=.06
        if sss: b.inputs['Subsurface Weight'].default_value=sss; b.inputs['Subsurface Radius'].default_value=(.6,.45,.35); b.inputs['Subsurface Scale'].default_value=.12
    return f
WHITE=mat('marble white',marblef((.82,.805,.775),(.30,.305,.315)))
WHITE2=mat('marble white, cut',marblef((.74,.725,.69),(.22,.22,.225),s=2.2,rough=.3,strong=.8,sss=0))
NERO=mat('marble black',marblef((.012,.012,.014),(.62,.60,.56),s=1.5,rough=.08,strong=.55,sss=0))
ROSSO=mat('marble red',marblef((.27,.018,.014),(.72,.55,.48),s=1.5,rough=.10,strong=.55,sss=0))
def poolf(nt,b):
    g=N(nt,'ShaderNodeNewGeometry'); b.inputs['Base Color'].default_value=(.008,.045,.05,1); b.inputs['Roughness'].default_value=.03; b.inputs['IOR'].default_value=1.33
    n=N(nt,'ShaderNodeTexNoise'); n.inputs['Scale'].default_value=1.5; n.inputs['Detail'].default_value=4; lk(nt,g.outputs['Position'],n.inputs['Vector'])
    bu=N(nt,'ShaderNodeBump'); bu.inputs['Distance'].default_value=.09; bu.inputs['Strength'].default_value=.32; lk(nt,n.outputs[0],bu.inputs['Height']); lk(nt,bu.outputs[0],b.inputs['Normal'])
POOL=mat('pool',poolf)
def filmf(nt,b):     # a skin of water over black stone
    poolf(nt,b); b.inputs['Base Color'].default_value=(.006,.007,.008,1)
    for n in nt.nodes:
        if n.type=='BUMP': n.inputs['Strength'].default_value=.10
FILM=mat('film',filmf)
def foamed(nt,b,alpha=None):
    out=[n for n in nt.nodes if n.type=='OUTPUT_MATERIAL'][0]
    d=N(nt,'ShaderNodeBsdfDiffuse'); d.inputs[0].default_value=(.90,.94,.97,1); t=N(nt,'ShaderNodeBsdfTranslucent'); t.inputs[0].default_value=(.92,.96,1,1); gl=N(nt,'ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value=.18
    a=N(nt,'ShaderNodeMixShader'); a.inputs[0].default_value=.55; lk(nt,d.outputs[0],a.inputs[1]); lk(nt,t.outputs[0],a.inputs[2])
    c=N(nt,'ShaderNodeMixShader'); c.inputs[0].default_value=.14; lk(nt,a.outputs[0],c.inputs[1]); lk(nt,gl.outputs[0],c.inputs[2]); last=c.outputs[0]
    if alpha:
        tr=N(nt,'ShaderNodeBsdfTransparent'); m=N(nt,'ShaderNodeMixShader'); lk(nt,alpha(nt),m.inputs[0]); lk(nt,tr.outputs[0],m.inputs[1]); lk(nt,last,m.inputs[2]); last=m.outputs[0]
    lk(nt,last,out.inputs[0])
DROP=mat('drops',lambda nt,b:foamed(nt,b))
def streak(sx,sz,lo,hi,top):
    def f(nt):
        g=N(nt,'ShaderNodeNewGeometry'); mp=N(nt,'ShaderNodeMapping'); mp.inputs['Scale'].default_value=(sx,sx,sz); lk(nt,g.outputs['Position'],mp.inputs['Vector'])
        n=N(nt,'ShaderNodeTexNoise'); n.inputs['Scale'].default_value=1; n.inputs['Detail'].default_value=6; n.inputs['Roughness'].default_value=.65; lk(nt,mp.outputs[0],n.inputs['Vector'])
        r=N(nt,'ShaderNodeMapRange'); r.inputs[1].default_value=lo; r.inputs[2].default_value=hi; r.inputs[3].default_value=0; r.inputs[4].default_value=top; lk(nt,n.outputs[0],r.inputs[0]); return r.outputs[0]
    return f
SHEET=mat('sheet',lambda nt,b:foamed(nt,b,streak(3.2,.14,.40,.66,.88)))
CORE=mat('core',lambda nt,b:foamed(nt,b,streak(3.5,3.5,.22,.56,.92)))
def spotf(nt):
    tc=N(nt,'ShaderNodeTexCoord'); le=N(nt,'ShaderNodeVectorMath',operation='LENGTH'); lk(nt,tc.outputs['Object'],le.inputs[0]); g=N(nt,'ShaderNodeNewGeometry')
    n=N(nt,'ShaderNodeTexNoise'); n.inputs['Scale'].default_value=2.4; n.inputs['Detail'].default_value=9; n.inputs['Roughness'].default_value=.7; lk(nt,g.outputs['Position'],n.inputs['Vector'])
    r=N(nt,'ShaderNodeMapRange'); r.inputs[1].default_value=.15; r.inputs[2].default_value=1; r.inputs[3].default_value=.62; r.inputs[4].default_value=-.25; lk(nt,le.outputs['Value'],r.inputs[0])
    a=N(nt,'ShaderNodeMath',operation='ADD'); lk(nt,r.outputs[0],a.inputs[0]); lk(nt,n.outputs[0],a.inputs[1])
    q=N(nt,'ShaderNodeMapRange'); q.inputs[1].default_value=.62; q.inputs[2].default_value=.95; q.inputs[4].default_value=.8; lk(nt,a.outputs[0],q.inputs[0]); return q.outputs[0]
SPOT=mat('foam on the pool',lambda nt,b:foamed(nt,b,spotf))
GLOW=mat('red light',flat((1,.004,.002),.4,0,1.5)); LINEW=mat('line',flat((.75,.74,.70),.5)); PALMT=mat('palm trunk',flat((.16,.105,.065),.9))

# ---------- fast meshes
def big(name,V,F,m,smooth=False):
    V=np.asarray(V,np.float32); F=np.asarray(F,np.int32); k=F.shape[1]; me=bpy.data.meshes.new(name); me.vertices.add(len(V)); me.vertices.foreach_set('co',V.ravel())
    me.loops.add(F.size); me.loops.foreach_set('vertex_index',F.ravel()); me.polygons.add(len(F)); me.polygons.foreach_set('loop_start',np.arange(0,F.size,k,dtype=np.int32)); me.polygons.foreach_set('loop_total',np.full(len(F),k,np.int32))
    if smooth: me.polygons.foreach_set('use_smooth',np.ones(len(F),bool))
    me.materials.append(m); me.update(calc_edges=True); o=bpy.data.objects.new(name,me); col.objects.link(o); return o
def grid(P_,m,name='grid',smooth=True):          # P_: rows x cols x 3
    r,c,_=P_.shape; i=np.arange(r*c).reshape(r,c); F=np.stack([i[:-1,:-1],i[:-1,1:],i[1:,1:],i[1:,:-1]],-1).reshape(-1,4); return big(name,P_.reshape(-1,3),F,m,smooth)
def slab(x0,x1,y0,y1,z0,z1,m,name='slab'):
    v=[(x,y,z) for z in(z0,z1) for x,y in((x0,y0),(x1,y0),(x1,y1),(x0,y1))]; return obj(name,v,[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],m)
def ringat(r0,r1,z0,z1,m,cy=0,a0=0,a1=T,n=192,name='ring'):
    o=sweep(name,box(r0,r1,z0,z1),a0,a1,n,m,a1-a0<T-.001); o.location.y=cy; return o
def disc(r,z,m,cx=0,cy=0,n=128):
    a=np.arange(n)*T/n; v=[(cx+r*math.cos(t),cy+r*math.sin(t),z) for t in a]; return obj('disc',v,[tuple(range(n))],m)

# ---------- water: drops along their own flight, a core inside, foam where they land
DR=[]; WATER=.45
def jet(p,v,n=900,spread=.45,size=.045,floor=WATER,core=.10):
    n=int(n*2.1); size*=.70
    p=np.array(p,float); v=np.array(v,float); Tt=(v[2]+math.sqrt(max(0,v[2]**2+2*G9*(p[2]-floor))))/G9
    t=Tt*rng.random(n)**.92; q=p+v*t[:,None]; q[:,2]-=.5*G9*t*t; q+=rng.normal(size=(n,3))*spread*(t[:,None]/Tt)**1.15*np.array([1,1,.8]); w=v+np.zeros((n,3)); w[:,2]-=G9*t
    q[:,2]=np.maximum(q[:,2],floor); DR.append((q,w,size*rng.lognormal(0,.45,n)*(0.7+.6*t/Tt)))
    if core:
        k=26; s=np.linspace(0,Tt*.9,k); c=p+v*s[:,None]; c[:,2]-=.5*G9*s*s; d=v+np.zeros((k,3)); d[:,2]-=G9*s; d/=np.linalg.norm(d,axis=1)[:,None]
        a=np.cross(d,[.37,.61,.2]); a/=np.linalg.norm(a,axis=1)[:,None]; b=np.cross(d,a); m=9; th=np.arange(m)*T/(m-1); r=core*(1+2.6*s/Tt)
        grid(c[:,None]+(a[:,None]*np.cos(th)[None,:,None]+b[:,None]*np.sin(th)[None,:,None])*r[:,None,None],CORE,'core')
    e=p+v*Tt; return e[0],e[1]
def spot(x,y,r,z=WATER+.02):
    o=obj('spot',[(math.cos(i*T/24),math.sin(i*T/24),0) for i in range(24)],[tuple(range(24))],SPOT); o.scale=(r,r,1); o.location=(x,y,z+random.random()*.012)
def flush():
    if not DR: return
    q=np.concatenate([d[0] for d in DR]); w=np.concatenate([d[1] for d in DR]); s=np.concatenate([d[2] for d in DR]); n=len(q); l=np.linalg.norm(w,axis=1)[:,None]+1e-6; d=w/l
    a=np.cross(d,[.31,.52,.8]); a/=np.linalg.norm(a,axis=1)[:,None]; b=np.cross(d,a); L=(s[:,None]*1.2+np.minimum(l,14)*.010); s=s[:,None]
    V=np.stack([q+d*L,q+a*s,q+b*s,q-a*s,q-b*s,q-d*L],1).reshape(-1,3); f=np.array([[0,1,2],[0,2,3],[0,3,4],[0,4,1],[5,2,1],[5,3,2],[5,4,3],[5,1,4]]); F=(f[None]+np.arange(n)[:,None,None]*6).reshape(-1,3); big('drops',V,F,DROP,True); print('drops',n); DR.clear()
def curtain(top,floor,out=(0,0),n=90,m=SHEET):   # top: list of (x,y,z) along a lip; falls to the floor, pushed a little by out
    tp=np.array(top); rows=np.linspace(0,1,24)[:,None,None]; h=(tp[:,2]-floor)[None,:,None]; P_=np.repeat(tp[None],24,0).copy(); P_[:,:,2:]-=h*rows**1.6
    o=np.array([out[0],out[1],0]) if len(np.shape(out))==1 else np.concatenate([np.array(out),np.zeros((len(tp),1))],1)[None]; P_=P_+o*rows**.8; P_[:,:,:2]+=rng.normal(size=P_[:,:,:2].shape)*.03; return grid(P_,m,'curtain')
def spray(pts,n,r,h,size=.04):                    # the burst at a fall's foot
    pts=np.array(pts); i=rng.integers(0,len(pts),n); q=pts[i]+rng.normal(size=(n,3))*np.array([r,r,0]); q[:,2]=WATER+np.abs(rng.normal(size=n))*h; w=rng.normal(size=(n,3))*2; DR.append((q,w,size*rng.lognormal(0,.5,n)))

# ---------- the T-180, carved: lofts and pods made one block, wheels and glass in black stone
def loft(sec,ex=2.6,k=28):
    v=[];f=[]
    for x,y,z,hw,hh in sec:
        for i in range(k):
            t=T*i/k; c,s=math.cos(t),math.sin(t); v.append((x,y+hw*math.copysign(abs(c)**(2/ex),c),z+hh*math.copysign(abs(s)**(2/ex),s)))
    for i in range(len(sec)-1):
        for j in range(k): f.append((i*k+j,i*k+(j+1)%k,(i+1)*k+(j+1)%k,(i+1)*k+j))
    f+=[tuple(range(k)),tuple(range((len(sec)-1)*k,len(sec)*k))[::-1]]; return v,f
def dense(sec,n=6):
    out=[]; S=[np.array(s,float) for s in sec]
    for i in range(len(S)-1):
        a,b,c,d=S[max(0,i-1)],S[i],S[i+1],S[min(len(S)-1,i+2)]
        for k in range(n): t=k/n; out.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    out.append(S[-1]); return out
def carve():
    parts=[]
    def add(v,f): parts.append((v,f))
    add(*loft(dense([(2.86,0,.30,.10,.04),(2.55,0,.34,.36,.10),(1.9,0,.42,.47,.18),(1.0,0,.50,.50,.27),(.1,0,.58,.53,.37),(-.8,0,.63,.56,.42),(-1.7,0,.66,.50,.38),(-2.4,0,.70,.36,.27),(-2.85,0,.74,.22,.15)])))
    add(*loft(dense([(2.2,0,.24,.45,.07),(1.4,0,.26,.72,.10),(.5,0,.29,.60,.13),(-.4,0,.31,.74,.16),(-1.3,0,.33,.98,.17),(-2.1,0,.36,.92,.13),(-2.6,0,.40,.62,.06)]),4))
    for s in(-1,1):
        add(*loft(dense([(2.75,s*.86,.36,.05,.06),(2.35,s*.88,.50,.19,.26),(1.75,s*.90,.56,.25,.37),(1.1,s*.88,.56,.22,.30),(.45,s*.80,.50,.13,.16),(-.1,s*.72,.44,.05,.06)]),2.3))
        add(*loft(dense([(-.35,s*.80,.46,.05,.06),(-.9,s*.90,.58,.20,.26),(-1.65,s*.97,.67,.30,.46),(-2.25,s*.97,.76,.25,.38),(-2.85,s*.92,.90,.13,.22),(-3.35,s*.86,1.04,.03,.06)]),2.3))
        a=[(-1.75,.95),(-2.35,1.02),(-3.15,1.62),(-2.95,1.60),(-2.2,1.25)]; v=[(x,s*(.62+(z-.95)*.35)+d,z) for d in(-.035,.035) for x,z in a]; add(v,[(4,3,2,1,0),(5,6,7,8,9)]+[(i,(i+1)%5,5+(i+1)%5,5+i) for i in range(5)])
    v=[(x,y,z) for z in(.13,.19) for x,y in((2.95,-.98),(2.95,.98),(2.45,1.02),(2.45,-1.02))]; add(v,[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)])
    V=[];F=[]
    for v,f in parts: o=len(V); V+=v; F+=[tuple(i+o for i in q) for q in f]
    o=obj('car block',V,F,WHITE); r=o.modifiers.new('r','REMESH'); r.mode='VOXEL'; r.voxel_size=.024; s=o.modifiers.new('s','SMOOTH'); s.factor=.55; s.iterations=5
    me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o)
    for p in me.polygons: p.use_smooth=True
    v,f=loft(dense([(.75,0,.80,.05,.03),(.45,0,.88,.24,.11),(-.1,0,.98,.33,.21),(-.7,0,1.02,.32,.22),(-1.3,0,.98,.20,.15),(-1.8,0,.92,.04,.04)]),2.2); g=bpy.data.meshes.new('glass'); g.from_pydata(v,[],f)
    for p in g.polygons: p.use_smooth=True
    wv=[];wf=[]
    for x,y,r,w in((1.75,.93,.41,.17),(1.75,-.93,.41,.17),(-1.72,1.0,.47,.21),(-1.72,-1.0,.47,.21)):
        sd=1 if y>0 else -1; prof=[(0,-w),(r*.94,-w),(r,-w*.7),(r,w*.7),(r*.94,w),(r*.66,w),(r*.60,w*.7),(r*.16,w*.55),(r*.12,w*.95),(0,w*.95)]; k=40; o=len(wv)
        for i in range(k): t=T*i/k; wv+=[(x+q*math.cos(t),y+h*sd,r+q*math.sin(t)) for q,h in prof]
        m=len(prof)
        for i in range(k):
            for j in range(m-1): wf.append((o+i*m+j,o+i*m+j+1,o+((i+1)%k)*m+j+1,o+((i+1)%k)*m+j))
    wm=bpy.data.meshes.new('wheels'); wm.from_pydata(wv,[],wf)
    return me,g,wm
BODY,GLASS,WHEELS=carve()
def t180(M,body=WHITE,dark=NERO):
    for me,m in((BODY,body),(GLASS,dark),(WHEELS,dark)):
        k=(me.name,m.name); q=CACHE.get(k)
        if not q: q=me.copy(); q.materials.clear(); q.materials.append(m); CACHE[k]=q
        o=bpy.data.objects.new('t180',q); o.matrix_world=M; col.objects.link(o)
CACHE={}
import json
GIALLO=mat('marble gold',marblef((.62,.36,.085),(.90,.74,.45),s=1.7,rough=.10,strong=.6,sss=0)); BARD=mat('marble grey',marblef((.095,.10,.108),(.50,.51,.52),s=1.1,rough=.17,strong=.75,sss=0)); BLU=mat('marble blue',marblef((.040,.125,.170),(.56,.68,.72),s=1.6,rough=.10,strong=.55,sss=0))
def real(key,M,pick):
    J=json.load(open(HERE+f't/car_{key}.json')); raw=open(HERE+f't/car_{key}.bin','rb').read(); o=0
    for R in J['rows']:
        nv,ni=R['nv'],R['ni']; p=np.frombuffer(raw,np.float32,nv*3,o).reshape(-1,3); o+=nv*12; nn=np.frombuffer(raw,np.float32,nv*3,o).reshape(-1,3); o+=nv*12; ix=np.frombuffer(raw,np.uint32,ni,o).reshape(-1,3); o+=ni*4
        me=bpy.data.meshes.new(key); me.vertices.add(nv); me.vertices.foreach_set('co',p[:,[2,0,1]].astype(np.float32).ravel()); me.loops.add(ni); me.loops.foreach_set('vertex_index',ix.astype(np.int32).ravel()); me.polygons.add(ni//3); me.polygons.foreach_set('loop_start',np.arange(0,ni,3,dtype=np.int32)); me.update(calc_edges=True); me.validate()
        me.polygons.foreach_set('use_smooth',np.ones(len(me.polygons),bool))
        try: me.normals_split_custom_set_from_vertices(nn[:,[2,0,1]].tolist())
        except Exception as e: print('normals',key,R['mat'],e)
        me.materials.append(pick(R['mat'] or '',R['tx'] or '')); ob=bpy.data.objects.new(key,me); ob.matrix_world=M; col.objects.link(ob)
    for n,x,y,z in J['wheels']:       # a block of black stone under each wheel holds it off the curve
        b=[(z+a,x+c,h) for h in(-.30,.03) for a,c in((-.17,-.13),(.17,-.13),(.17,.13),(-.17,.13))]; ob=obj('block',b,[(3,2,1,0),(4,5,6,7)]+[(i,(i+1)%4,4+(i+1)%4,4+i) for i in range(4)],NERO); ob.matrix_world=M
def pick6(m,t): m=m.lower(); return WHITE if 'bodypaint' in m else ROSSO if 'decal' in m or 'suspensionpaint' in m or 'red' in m else GIALLO if 'copper' in m else NERO if any(k in m for k in('tire','carbon','dark','glass','fabric')) else WHITE2
def pickg(m,t): m=m.lower(); return GIALLO if 'gold' in m else WHITE2 if m in('chrome','light') else ROSSO if 'rear_light' in m else NERO
def picka(m,t): m=m.lower(); return BLU if 'bodypaint' in m else WHITE2 if m in('placeholder_metal','metal') else ROSSO if 'brake' in m else WHITE2 if 'white' in m or 'zinc' in m else NERO
def pose(at,fwd,up,s):      # a frame with x along fwd and z along up
    x=Vector(fwd).normalized(); z=Vector(up); z=(z-x*z.dot(x)).normalized(); y=z.cross(x); return Matrix.Translation(Vector(at))@Matrix(((x.x,y.x,z.x,0),(x.y,y.y,z.y,0),(x.z,y.z,z.z,0),(0,0,0,1)))@Matrix.Scale(s,4)

# ---------- planting
def palm_mesh(seed):
    r=random.Random(seed); v=[];f=[];mi=[]; k=8; H=1.0
    for i in range(9):
        z=i/8; w=.034*(1-.35*z)*(1.12 if i%2 else 1); ox=.03*math.sin(z*2+seed)
        v+=[(ox+w*math.cos(T*j/k),w*math.sin(T*j/k),z) for j in range(k)]
    for i in range(8):
        for j in range(k): f.append((i*k+j,i*k+(j+1)%k,(i+1)*k+(j+1)%k,(i+1)*k+j)); mi.append(0)
    top=Vector((.03*math.sin(2+seed),0,1))
    for q in range(34):
        a=T*q/34*2.4+r.random()*.4; lift=r.uniform(-.25,1.15); L=r.uniform(.36,.46); d=Vector((math.cos(a),math.sin(a),0)); sd=Vector((-d.y,d.x,0)); prev=None
        for j in range(15):
            u=j/14; p=top+d*L*u*math.cos(lift*(1-u*.4))+Vector((0,0,L*(math.sin(lift)*u-.95*u*u)))
            if j>1:
                for s_ in(-1,1):
                    ln=.115*math.sin(math.pi*min(1,u*.9+.1))+.02; tip=p+sd*s_*ln+d*ln*.55-Vector((0,0,ln*.45)); o=len(v); w_=d*.011; v+=[p-w_,p+w_,tip+w_*.3,tip-w_*.3]; f.append((o,o+1,o+2,o+3)); mi.append(1)
    me=bpy.data.meshes.new('palm'); me.from_pydata(v,[],f); me.materials.append(PALMT); me.materials.append(LEAF); me.polygons.foreach_set('material_index',mi); me.update(); return me
PALM=[palm_mesh(i) for i in range(3)]
def palm(x,y,h,z=0): put(random.choice(PALM),(x,y,z),h)
def bed(x0,x1,y0,y1,dens=.9,rim=.45):
    slab(x0,x1,y0,y1,-.3,rim-.12,BARK,'soil')
    for a,b,c,d in((x0-.3,x0,y0,y1),(x1,x1+.3,y0,y1)): slab(a,b,c,d,-.3,rim,CON)
    for _ in range(int((x1-x0)*(y1-y0)*dens*.55)): put(random.choice(CL),(random.uniform(x0+.2,x1-.2),random.uniform(y0,y1),rim+.05),random.uniform(.45,1.05))

# ---------- the ground
with open(HERE+'ground.bin','rb') as fh: raw=fh.read()
gn=struct.unpack('<i',raw[:4])[0]; ax_=np.frombuffer(raw,np.float32,gn,4); hh=np.frombuffer(raw,np.float32,gn*gn,4+4*gn).reshape(gn,gn)   # rows: out of the gate, columns: to the side
X_,Z_=np.meshgrid(ax_,ax_); rr_=np.hypot(X_,Z_); keep=np.clip((np.abs(X_)-60)/110,0,1); along=np.clip((-Z_-0)/40,0,1); far=np.clip((Z_-735)/220,0,1); k_=np.maximum(np.maximum(keep*keep*(3-2*keep),along),far)
import json
RJ=np.array(json.load(open(HERE+'page/river.json'))['p'],float); c15,s15=math.cos(math.radians(15)),math.sin(math.radians(15)); RX=RJ[:,0]*c15+RJ[:,1]*s15; RY=-(RJ[:,0]*-s15+RJ[:,1]*c15)
t_=np.concatenate([[0],np.cumsum(np.hypot(np.diff(RX),np.diff(RY)))]); u_=np.arange(0,t_[-1],6.0); RX,RY=np.interp(u_,t_,RX),np.interp(u_,t_,RY); kk=np.ones(15)/15
for _ in range(3): RX=np.convolve(np.pad(RX,7,'edge'),kk,'valid'); RY=np.convolve(np.pad(RY,7,'edge'),kk,'valid')
iY=min((i for i in range(len(RX)-1) if RX[i]*RX[i+1]<=0 and RY[i]<-200),key=lambda i:abs(RY[i]+345)); YR=float(RY[iY]); print('river crosses the drive at',round(YR,1))
LAND=np.where(rr_<140,-.08,hh*k_-.08*(1-k_)); DR_=np.full(X_.shape,1e9); sel=(rr_<2600)
qx,qy=X_[sel],-Z_[sel]; dd=np.full(qx.shape,1e9)
for a in range(0,len(RX),2): dd=np.minimum(dd,np.hypot(qx-RX[a],qy-RY[a]))
DR_[sel]=dd
def G(x,y): i=np.clip(np.searchsorted(ax_,x)-1,0,gn-2); j=np.clip(np.searchsorted(ax_,-y)-1,0,gn-2); return LAND[j,i]
grid(np.stack([X_,-Z_,LAND-np.where(DR_<27,9,0)],-1)[::-1],ROCK,'land')
nx_,ny_=np.gradient(RX),np.gradient(RY); l_=np.hypot(nx_,ny_); nx_,ny_=-ny_/l_,nx_/l_; near_=np.hypot(RX,RY)<2500; WL=np.interp(u_,t_,RJ[:,2])
rows=[]
for a in np.nonzero(near_)[0]:
    w=WL[a]; wob=1.9*math.sin(a*.21)+1.5*math.sin(a*.53+2)+1.1*math.sin(a*1.31); wo2=1.9*math.sin(a*.17+1)+1.5*math.sin(a*.61)+1.1*math.sin(a*1.17+2); row=[]
    for o,h in((-44,None),(-33,-.02),(-25-wob*.8,-.30),(-18.5-wob,.5),(-13.2-wob,-.35),(-5,-1.5),(5,-1.5),(13.2+wo2,-.35),(18.5+wo2,.5),(25+wo2*.8,-.30),(33,-.02),(44,None)):
        x,y=RX[a]+nx_[a]*o,RY[a]+ny_[a]*o; g_h=float(G(x,y)); row.append((x,y,g_h+.04 if h is None else g_h+h if h in(-.02,-.35) else w+h))
    rows.append(row)
grid(np.array(rows),ROCK,'banks'); grid(np.array([[(RX[a]-nx_[a]*22,RY[a]-ny_[a]*22,WL[a]),(RX[a]+nx_[a]*22,RY[a]+ny_[a]*22,WL[a])] for a in np.nonzero(near_)[0]]),POOL,'river',False); WR=float(WL[iY])
for a in np.nonzero(np.hypot(RX,RY)<700)[0]:
    for sd in(-1,1):
        for _ in range(9):
            o=sd*random.uniform(15.5,33); x,y=RX[a]+nx_[a]*o+random.uniform(-3,3),RY[a]+ny_[a]*o+random.uniform(-3,3)
            if abs(x)>21: put(random.choice(CL),(x,y,float(G(x,y))-(.9 if abs(o)<21 else .1)),random.uniform(.6,1.7))
        if a%3==0:
            o=sd*random.uniform(24,34); x,y=RX[a]+nx_[a]*o,RY[a]+ny_[a]*o
            if abs(x)>27: (palm if random.random()<.55 else (lambda x,y,h:tree((x,y,-.2),h*.62)))(x,y,random.uniform(8,13))
def hat(x,y): i=min(gn-2,max(0,int(np.searchsorted(ax_,x))-1)); j=min(gn-2,max(0,int(np.searchsorted(ax_,-y))-1)); return float(hh[j,i])
for i in range(2300):
    a=random.random()*T; r=76+random.random()**1.5*620; x,y=r*math.cos(a),r*math.sin(a)
    if (y<0 and abs(x)<34) or abs(float(DR_[min(gn-1,int(np.searchsorted(ax_,-y))),min(gn-1,int(np.searchsorted(ax_,x)))]))<46 or math.hypot(x,y-FY)<66: continue
    s=random.uniform(.35,1.05); put(random.choice(CL),(x,y,(0 if abs(x)<60 else hat(x,y))+s*.2),s)

# ---------- the drive
THRU=VER=='ring'
R0,R1=BR+3,BR+13        # the lane round the fountain
def lanes(x0,x1,y0,y1): slab(x0,x1,y0,y1,-.2,.03,ROAD,'lane'); [slab(x-.09,x+.09,y0,y1,.03,.036,LINEW,'line') for x in(x0+.35,x1-.35)]; [slab(x-.2,x+.2,y0,y1,-.2,.17,WHITE2,'kerb') for x in(x0-.2,x1+.2)]
lanes(-6,6,FY+R1-2,-48)
def chequer(x0,x1,y0,n=3,s=1.0):
    k=int(round((x1-x0)/s))
    for i in range(k):
        for j in range(n): slab(x0+i*s,x0+(i+1)*s,y0+j*s,y0+(j+1)*s,.031,.045,NERO if (i+j)%2 else WHITE2,'chequer')
chequer(-6,6,-66)
END=-690
for s in(-1,1): lanes(*sorted((s*8,s*16)),END,YR-40); lanes(*sorted((s*8,s*16)),YR+40,FY-math.sqrt(R1**2-16**2)+1.5)
zd=lambda y:.03+2.3*.5*(1+math.cos(math.pi*max(-1,min(1,(y-YR)/40)))); by=np.linspace(YR-40,YR+40,161)
def under(y):
    q=(y-YR); c=round(q/15.5); 
    return WR-1.5 if abs(c)>1 or abs(q-c*15.5)>6.6 else WR-1.5+(zd(YR+c*15.5)-.95-WR+1.5)*math.sqrt(1-((q-c*15.5)/6.6)**2)**.8
for s in(-1,1):
    xa,xb=sorted((s*7.3,s*16.7)); grid(np.array([[(x,y,zd(y)) for x in(xa,xb)] for y in by]),ROAD,'bridge road',False); grid(np.array([[(x,y,min(under(y),zd(y)-.4)) for x in(xb,xa)] for y in by]),CON,'soffit',False)
    for x in(xa,xb):
        o=-.45 if x==xa else .45; grid(np.array([[(x+o*q,y,z) for q,z in((1,min(under(y),zd(y)-.4)),(1,zd(y)+.95),(0,zd(y)+.95),(0,zd(y)-.1))] for y in by]),WHITE2,'side',False); grid(np.array([[(x+o*q,y,zd(y)+h) for q,h in((1.35,.93),(1.35,1.12),(-.35,1.12),(-.35,.93))] for y in by]),NERO,'coping',False)
        for y in(YR-31,YR-15.5,YR,YR+15.5,YR+31): slab(x+o*.5-.28,x+o*.5+.28,y-.28,y+.28,zd(y)+1.1,zd(y)+3.1,WHITE2,'post'); slab(x+o*.5-.2,x+o*.5+.2,y-.2,y+.2,zd(y)+3.1,zd(y)+3.75,LED,'lantern')
if THRU:
    q=BR+1.5; ys=[-q-11,-q,q,q+11]; zs=[.035,.66,.66,.035]
    for x0,x1,dz,m in((-7,7,0,ROAD),(-7.9,-7,.22,WHITE2),(7,7.9,.22,WHITE2),(-.09,.09,.008,LINEW)):
        v=[(x,FY+y,z+dz) for y,z in zip(ys,zs) for x in(x0,x1)]; k=len(v); v+=[(a,b,-.3) for a,b,c in v]
        obj('deck',v,[f for i in range(3) for f in((2*i,2*i+1,2*i+3,2*i+2),(2*i,2*i+2,k+2*i+2,k+2*i),(2*i+1,k+2*i+1,k+2*i+3,2*i+3))],m)
ringat(R0,R1,-.2,.032,ROAD,FY); ringat(R1,R1+.4,-.2,.17,WHITE2,FY,math.radians(-90)+.36,math.radians(90)-.16); ringat(R1,R1+.4,-.2,.17,WHITE2,FY,math.radians(90)+.16,math.radians(270)-.36)
Y0=FY-R1-6
for ya,yb in((END+20,YR-19),(YR+19,Y0)):
    slab(-6.5,-5.9,ya,yb,-3.4,.6,WHITE2); slab(5.9,6.5,ya,yb,-3.4,.6,WHITE2); slab(-5.9,5.9,ya,yb,-3.4,.42,POOL)
slab(-6.5,6.5,Y0,Y0+.6,-.3,.6,WHITE2)
for s in(-1,1): curtain([(x,YR+s*18.9,.44) for x in np.linspace(-5.8,5.8,50)],WR,(0,-s*1.1)); spray([(x,YR+s*17.4,WR) for x in np.linspace(-5.8,5.8,50)],2600,.5,.5)
y=Y0-5; i=0
while y>END+40:
    if abs(y-YR)<24: y-=10; i+=1; continue
    near=y>-560
    for s in(-1,1): jet((s*5.6,y,.6),(-s*2.6,0,7.0),260 if near else 60,.16,.03 if near else .06,.42,.05 if near else 0)
    if i%4==2:
        jet((0,y,.42),(0,0,11.5),900 if near else 200,.35,.035 if near else .08,.42,.08); spot(0,y,1.6,.43)
    elif near: spot(-1.7,y,.8,.43); spot(1.7,y,.8,.43)
    y-=10; i+=1
for s in(-1,1):
    a,b=sorted((s*18,s*25))
    for q in range(9):
        y1=Y0-14-q*46
        if y1>YR-42 and y1-44<YR+42: continue
        bed(a,b,y1-38,y1,.9 if q<7 else .4)
        for w in(6,19,32): palm(s*21.5,y1-w,random.uniform(10.5,13))
        if q<9:
            for w in(12.5,25.5): tree((s*random.uniform(20.4,22.6),y1-w,.3),random.uniform(4.6,6.4))
            for w in(10,30): tree((s*random.uniform(28,34),y1-w,-.1),random.uniform(4,6)); [put(random.choice(CL),(s*random.uniform(26.5,37),y1-random.uniform(0,40),.1),random.uniform(.5,1.2)) for _ in range(16)]
        yy=y1-42; fin('pylon',[(0,-.3),(1.5,-.3),(1.05,5.4),(2.5,6.7),(2.4,7.0),(-.1,6.0)],0 if s<0 else math.pi,.5,CON).location=(s*20.2,yy,0)
        o=obj('leaf',[(-1.7,-1.5,0),(1.7,-1.5,0),(1.7,1.5,0),(-1.7,1.5,0)],[(0,1,2,3)],PV); o.location=(s*18.6,yy,7.25); o.rotation_euler=(0,s*-.28,0)
        [put(random.choice(VI),(s*random.uniform(17.9,20),yy+random.choice((-.3,.3)),6.6),random.uniform(.6,1.1)) for _ in range(9)]
        slab(s*20-.06,s*20+.06,yy-.27,yy+.27,2.6,4.8,LED,'lamp')
for i in range(44):          # round the circle, open at the drive's two ends
    a=T*i/44; x,y=(R1+7)*math.cos(a),FY+(R1+7)*math.sin(a)
    if abs(x)<(26 if y<FY else 13): continue
    palm(x,y,random.uniform(9.5,12)); tree((x*1.09,FY+(y-FY)*1.09,-.1),random.uniform(4.2,6)) if i%2 else None; [put(random.choice(CL),(x+random.gauss(0,1.8),y+random.gauss(0,1.8),.25),random.uniform(.5,1.1)) for _ in range(9)]
# the road's open ends: a crossing at the drive's far end, ready for what comes later
slab(-170,170,END-9,END,-.2,.035,ROAD,'open road')
# water round the hub's foot, open at the gate
g_=math.radians(11); A0_,A1_=math.radians(-90)+g_,math.radians(270)-g_
for r0,r1,z,m in((61,61.5,.55,WHITE2),(66.5,67,.55,WHITE2),(61.5,66.5,.4,POOL)): ringat(r0,r1,-.3,z,m,0,A0_,A1_,220)
for i in range(76):
    a=A0_+(A1_-A0_)*(i+.5)/76; c,s=math.cos(a),math.sin(a); jet((64*c,64*s,.4),(0,0,7.6),300,.2,.035,.4,.06)
    if i%2==0: palm(71*c,71*s,random.uniform(7,9.5))

# ---------- the basin, and the four fountains
def basin(film=0):
    c=math.asin(8.1/BR) if THRU else 0
    for a,b in(((c-math.pi/2,math.pi/2-c),(math.pi/2+c,1.5*math.pi-c)) if c else ((0,T),)): ringat(BR,BR+1.1,-.3,.95,WHITE2,FY,a,b); ringat(BR+1.1,BR+1.5,-.3,.5,NERO,FY,a,b)
    disc(BR,WATER,POOL,0,FY)
def bearing(a,r,z=0): return (r*math.cos(a),FY+r*math.sin(a),z)
if VER=='drift':
    basin(); ringat(0.02,21.5,-.3,.80,NERO,FY); disc(21.4,.83,FILM,0,FY); curtain([bearing(a,21.55,.82) for a in np.linspace(0,T,260)],WATER,(0,0))
    ac=math.radians(-101); rho=13.5; tan=lambda a:Vector((math.sin(a),-math.cos(a),0)); inn=lambda a:Vector((-math.cos(a),-math.sin(a),0))
    th=math.radians(36); f=tan(ac)*math.cos(th)+inn(ac)*math.sin(th); S_=3.9; c=Vector(bearing(ac,rho,.83)); t180(pose(c,f,Vector((0,0,1))-inn(ac)*.05,S_),ROSSO)
    bump=[]; r_=random.Random(5)                                  # the smoke, carved, and the water that leaves it
    for i in range(1500):
        u=(i/1500)**1.05; a=ac+math.radians(37+190*u); h=(1-u)**.75; y_=r_.random()**1.3; w_=(1-y_*.75); rad=(.30+.62*h)*r_.uniform(.55,1.25)*(1-.25*y_); p=Vector(bearing(a+r_.gauss(0,.02),rho+3.4+r_.uniform(-2.1,2.1)*(.35+.75*h)*w_+y_*1.6*h))+Vector((0,0,.6+y_*5.0*h*(.75+.45*math.sin(u*31+1)))); bump.append((p,rad))
    V=[];F=[]; bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=1); ic=bpy.context.object; iv=[v.co.copy() for v in ic.data.vertices]; if_=[tuple(p.vertices) for p in ic.data.polygons]; bpy.data.objects.remove(ic)
    for p,rad in bump: o=len(V); V+=[tuple(p+v*rad*(1+.22*noise.noise(v*1.7+p))) for v in iv]; F+=[tuple(q+o for q in f_) for f_ in if_]
    o=obj('smoke',V,F,WHITE,True); m=o.modifiers.new('r','REMESH'); m.mode='VOXEL'; m.voxel_size=.10; m.use_smooth_shade=True; m=o.modifiers.new('s','SMOOTH'); m.factor=.5; m.iterations=2
    for i in range(92):
        u=i/91; a=ac+math.radians(26+212*u); h=2.2+8.2*(1-u)**1.2; vz=math.sqrt(2*G9*h); tf=2*vz/G9; out=min(15,3.5+11*(1-u))/tf; d=-inn(a)*out-tan(a)*out*.55; p=bearing(a,rho+4.4,1.2+2.6*(1-u))
        e=jet(p,(d.x,d.y,vz),int(700+2100*(1-u)),.35+.75*(1-u),.05,WATER,.10+.06*(1-u))
        if i%2==0: spot(e[0],e[1],2.6)
elif VER=='ring':
    basin(); zc,RI,RO,W2=14.6,18.0,19.3,5.2; n=200
    pr=[(RI,-W2),(RI,W2),(RI-.55,W2),(RI-.55,W2+.55),(RO,W2+.55),(RO+.5,0),(RO,-W2-.55),(RI-.55,-W2-.55),(RI-.55,-W2)]; P_=np.array([[(r*math.cos(t),FY+y,zc+r*math.sin(t)) for r,y in pr+pr[:1]] for t in np.linspace(0,T,n+1)]); grid(P_,WHITE,'the ring',False); grid(np.array([[((RI-.012)*math.cos(t),FY+y,zc+(RI-.012)*math.sin(t)) for y in(-W2+.35,W2-.35)] for t in np.linspace(0,T,n+1)]),BARD,'its road')
    for k in range(64):                                             # the dashed line up the middle, black in white
        t0=T*k/64; Q=np.array([[((RI-.02)*math.cos(t),FY+y,zc+(RI-.02)*math.sin(t)) for y in(-.14,.14)] for t in np.linspace(t0,t0+T/128,5)]); grid(Q,LINEW,'dash')
    for key,t,sc_,pk in(('grx',.34,2.3,pickg),('mach6',math.pi/2-.03,2.3,pick6),('typea',math.pi-.34,2.05,picka)):
        up=Vector((-math.cos(t),0,-math.sin(t))); fw=Vector((-math.sin(t),0,math.cos(t))); real(key,pose(Vector((RI*math.cos(t),FY-1.7,zc+RI*math.sin(t)))+up*.78,fw,(up+Vector((0,-.34,0))).normalized(),sc_),pk)
    for s in(-1,1):
        for sg in(-1,1):
            xs=np.linspace(9.2,16.6 if s>0 else 11.3,60)*sg; curtain([(x,FY+s*(W2+.6),zc+math.sqrt((RI-.5)**2-x*x)) for x in xs],WATER,(0,s*1.5)); pts=[(x,FY+s*(W2+2.0),WATER) for x in xs]; spray(pts,5200,.55,.75); [spot(x,FY+s*(W2+2.1),2.2) for x in xs[::9]]
        for i in range(15):                                         # low arcs either side of the way through
            y=FY-26+i*52/14
            if abs(y-FY)>8: jet((s*22,y,.45),(-s*4.6,0,10.8),900,.4,.045); spot(s*12,y,1.8)
elif VER=='lights':
    basin(); yb=FY+9
    for i in range(5):
        x=(i-2)*11.5; obj('tower',[(x+a*w,yb+b*d,z) for z,w,d in((-.3,2.3,1.7),(21,1.75,1.25)) for a,b in((-1,-1),(1,-1),(1,1),(-1,1))],[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],WHITE)
        slab(x-1.35,x+1.35,yb-1.62,yb-1.1,12.4,18.9,NERO)
        for z in(14.1,17.2):
            bpy.ops.mesh.primitive_cylinder_add(vertices=64,radius=1.05,depth=.2,location=(x,yb-1.68,z),rotation=(math.pi/2,0,0)); bpy.context.object.data.materials.append(GLOW)
            bpy.ops.mesh.primitive_torus_add(major_segments=64,minor_segments=10,major_radius=1.13,minor_radius=.1,location=(x,yb-1.72,z),rotation=(math.pi/2,0,0)); bpy.context.object.data.materials.append(BRASS)
        for q in range(5): jet((x+(q-2)*.35,yb+5.5,.45),((q-2)*.35,0,22.5-abs(q-2)*1.7),2300,.95,.055,WATER,.14)
        spot(x,yb+5.5,4)
    slab(-26.5,26.5,yb-1.5,yb+1.5,21,22.5,NERO)
    for i in range(9):                                               # the grid, in stone; the first car on it
        x=4.6*(1 if i%2 else -1); y=FY-25+i*3.55; slab(x-3.1,x+3.1,y-1.5,y+1.5,-.2,.62,NERO); slab(x-3.1,x+3.1,y-1.62,y-1.5,-.2,.66,WHITE2)
    slab(-8.6,-.6,FY-27.5,FY-11,-.2,.95,NERO); t180(pose((-4.6,FY-19.2,.95),(0,-1,0),(0,0,1),2.5))
    slab(1.2,8.2,FY-19,FY-4.5,-.2,.9,NERO); t180(pose((4.7,FY-11.8,.9),(0,-1,0),(0,0,1),2.2),ROSSO)
    for s in(-1,1):                                                  # the launch: arcs that lengthen the way a car pulls away
        for i in range(13):
            y=FY+4-i*.9; L=3+i*1.55; vz=5.2+i*.36; tf=2*vz/G9; e=jet((s*(13+i*.5),y,.45),(0,-L/tf,vz),900,.32,.042); spot(e[0],e[1],1.7)
elif VER=='climb':
    basin(); n=420; turns=2.3; a0=math.radians(-150); H=33
    u_=np.linspace(0,1,n); A_=a0+T*turns*u_; Zc=.9+H*u_**1.12; Rc=19.5-10.5*u_; W=3.5; bk=-.42
    def rib(o,z): return np.stack([(Rc+o)*np.cos(A_),FY+(Rc+o)*np.sin(A_),Zc+z+o*bk],-1)
    P_=np.stack([rib(-W,0),rib(W,0),rib(W,.35),rib(W+.4,.35),rib(W+.4,-.9),rib(0,-1.5),rib(-W-.4,-.9),rib(-W-.4,.8),rib(-W,.8),rib(-W,0)],1); grid(P_,WHITE,'the climb',False)
    core=[(5.2,-.3),(4.4,3),(3.3,11),(2.6,22),(2.2,33),(1.5,38),(.02,39.5)]; o=sweep('core',lambda a:core+[(.01,-.3)],0,T,72,WHITE,False); o.location.y=FY
    for i in range(12,n-14,11):
        a=A_[i]; r1=Rc[i]-W+.6; z=Zc[i]-W*bk; f_=fin('strut',[(2.0,z-5.2),(2.0,z-.4),(r1+2.6,z+.35),(r1+2.6,z-.35),(r1-1.0,z-1.5)],a,.42,NERO); f_.location.y=FY
    for u,o_,b in((.115,.3,NERO),(.33,.2,ROSSO),(.545,.3,NERO),(.76,.2,ROSSO)):
        i=int(u*n); c=Vector(rib(o_,0)[i]); d=Vector(rib(o_,0)[i+4])-Vector(rib(o_,0)[i-4]); rad=Vector((math.cos(A_[i]),math.sin(A_[i]),0)); t180(pose(c,d-rad*d.length*.18,Vector((0,0,1))-rad*bk,2.15),b,WHITE if b is NERO else NERO)
    i=n-1; c=Vector(rib(0,0)[i]); d=(c-Vector(rib(0,0)[i-6])).normalized(); d=(d+Vector((0,0,.32))).normalized(); t180(pose(c+d*7.5+Vector((0,0,1.2)),d,Vector((0,0,1)),2.4),ROSSO)
    for q in range(16): off=Vector((random.gauss(0,.5),random.gauss(0,.5),0)); jet(c+off+d*2,(d*random.uniform(7,11)+Vector((0,0,2.5))),1500,.6,.05,WATER,.07)
    for lo,hi in((.10,.20),(.27,.36),(.43,.53),(.60,.69),(.80,.88)):                # water leaves the road's outer lip
        I=np.arange(int(lo*n),int(hi*n)); L_=rib(W+.42,.32)[I]; dn=np.stack([np.cos(A_[I]),np.sin(A_[I])],1)*2.4; curtain(L_,WATER,dn); pts=np.stack([L_[:,0]+dn[:,0],L_[:,1]+dn[:,1],np.full(len(I),WATER)],1); spray(pts,4200,.6,.9); [spot(p[0],p[1],2.4) for p in pts[::7]]
    for i in range(40): a=T*i/40; jet(bearing(a,BR-3.2,.45),(-1.6*math.cos(a),-1.6*math.sin(a),9.2),700,.32,.042); spot(*bearing(a,BR-6.2)[:2],1.5)
flush()

# ---------- light and cameras
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; nt=w.node_tree; sk=N(nt,'ShaderNodeTexSky'); types=[e.identifier for e in sk.bl_rna.properties['sky_type'].enum_items]
sk.sky_type='MULTIPLE_SCATTERING' if 'MULTIPLE_SCATTERING' in types else 'NISHITA'; el,az=19,-24      # late sun, from the west: the drive's right hand
sk.sun_disc=False; sk.sun_elevation=math.radians(el); lk(nt,sk.outputs[0],nt.nodes['Background'].inputs[0]); nt.nodes['Background'].inputs[1].default_value=.12
sd=Vector((math.cos(math.radians(az))*math.cos(math.radians(el)),math.sin(math.radians(az))*math.cos(math.radians(el)),math.sin(math.radians(el)))); sk.sun_rotation=math.atan2(sd.x,sd.y)
sl=bpy.data.lights.new('sun','SUN'); sl.energy=4.6; sl.angle=.009; sl.color=(1,.77,.55); so=bpy.data.objects.new('sun',sl); so.rotation_euler=sd.to_track_quat('Z','Y').to_euler(); col.objects.link(so)
NL=[]
def lamp(p,e,c=(1,.72,.42),r=.25): l=bpy.data.lights.new('n','POINT'); l.color=c; l.shadow_soft_size=r; o=bpy.data.objects.new('n',l); o.location=p; col.objects.link(o); NL.append((l,e))
for i in range(16): a=T*(i+.5)/16; lamp(bearing(a,BR-4.5,1.1),1500)
for i in range(7): a=T*i/7+.2; lamp(bearing(a,9.5,1.6),2200,(1,.80,.58))
for x in(-16,-8,8,16):
    for y in(-15.5,0,15.5): lamp((x,YR+y,5.0),240); lamp((x*1.1,YR+y,WR+1.2),300)
for i in range(26):
    for s in(-1,1): lamp((s*5.2,Y0-8-i*14,.9),190); lamp((s*20.6,Y0-9-i*14,1.0),130)
for x,z in((0,19),(9,17),(-9,17)): lamp((x,FY-10,z),2600,(1,.84,.64),.6)
for i in range(38): a=A0_+(A1_-A0_)*(i+.5)/38; lamp((62.6*math.cos(a),62.6*math.sin(a),.9),260)
for i in range(14): a=T*(i+.5)/14; lamp((40*math.cos(a),40*math.sin(a),5.6),420,(1,.80,.56))
def light(night):
    for l,e in NL: l.energy=e if night else 0
    sl.energy=.10 if night else 4.6; sl.color=(.55,.68,1) if night else (1,.77,.55); bg=nt.nodes['Background']; bg.inputs[1].default_value=.0045 if night else .12; sc.view_settings.exposure=1.15 if night else .2
cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); col.objects.link(co); sc.camera=co; cam.clip_end=9000
CLOSE={'drift':((-31,-233,3.4),(2,-197,4.6),30),'ring':((0,-238,2.4),(0,-190,14.2),22),'lights':((15,-233,3.2),(-3,-196,9.5),26),'climb':((22,-240,4),(0,-188,17.5),24)}
VW={'drive':((11.6,-296,2.6),(1.5,-186,11.5),27),'air':((-96,-330,52),(6,-158,3),30),'close':CLOSE.get(VER),'long':((0,-668,40),(0,-150,2),32),'gate':((0,-71,9.5),(0,-190,8),24),'bridge':((12.2,YR-74,3.1),(3.2,-190,12.5),25),'river':((118,YR-52,17),(-22,-262,3),25),'high':((-190,-560,105),(10,-235,0),30),'cars':((1.5,-229,3.2),(0,-191,23.6),25),'grx':((4,-224,8),(16.5,-191,21),42),'typea':((-4,-224,8),(-16.5,-191,21),42)}
sc.render.engine='CYCLES'; cy=sc.cycles; cy.samples=SAMP; cy.use_denoising=True; cy.max_bounces=8; cy.transparent_max_bounces=24; cy.sample_clamp_indirect=6
pf=bpy.context.preferences.addons['cycles'].preferences
for t in('OPTIX','CUDA'):
    try:
        pf.compute_device_type=t; pf.get_devices(); [setattr(dv,'use',dv.type==t) for dv in pf.devices]; cy.device='GPU'; print('dev',t); break
    except Exception as e: print(e)
sc.render.use_persistent_data=True
sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'; sc.view_settings.exposure=.2
sc.render.resolution_x=int(1920*RES); sc.render.resolution_y=int(1080*RES); sc.render.image_settings.file_format='JPEG'; sc.render.image_settings.quality=90
import time
for v in VIEWS:
    t=time.time(); light(v.endswith('N')); p,q,l=VW[v.rstrip('N')]; co.location=p; co.rotation_euler=(Vector(q)-Vector(p)).to_track_quat('-Z','Y').to_euler(); cam.lens=l; sc.render.filepath=OUT+f'{VER}_{v}.jpg'; bpy.ops.render.render(write_still=True); print('DONE',VER,v,round(time.time()-t,1),'s',flush=True)
