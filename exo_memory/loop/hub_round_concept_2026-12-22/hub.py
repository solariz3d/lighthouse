import bpy, math, random, sys
from mathutils import Vector, noise, Matrix
args=sys.argv[sys.argv.index('--')+1:]; VAR,VIEW,OUT=args[0],args[1],args[2]; SAMP=int(args[3]); RES=float(args[4])
random.seed(7); T=2*math.pi
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene; col=sc.collection
FTF=8.1; R_IN=12.7; R_OUT=19.7; RING=30; EDGE=48
# ---------- materials
def mat(name,build):
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; b=nt.nodes.get('Principled BSDF')
    build(nt,b); return m
def N(nt,t,**k):
    n=nt.nodes.new(t)
    for a,v in k.items(): setattr(n,a,v)
    return n
def concrete(c1,c2):
    def f(nt,b):
        g=N(nt,'ShaderNodeNewGeometry'); mp=N(nt,'ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1.3,1.3,.12)
        nt.links.new(g.outputs['Position'],mp.inputs['Vector'])
        s=N(nt,'ShaderNodeTexNoise'); s.inputs['Scale'].default_value=1; s.inputs['Detail'].default_value=8; nt.links.new(mp.outputs[0],s.inputs['Vector'])
        r=N(nt,'ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.33; r.color_ramp.elements[1].position=.66
        r.color_ramp.elements[0].color=(*c1,1); r.color_ramp.elements[1].color=(*c2,1); nt.links.new(s.outputs[0],r.inputs[0]); nt.links.new(r.outputs[0],b.inputs['Base Color'])
        b.inputs['Roughness'].default_value=.82
        f2=N(nt,'ShaderNodeTexNoise'); f2.inputs['Scale'].default_value=9; f2.inputs['Detail'].default_value=6; nt.links.new(g.outputs['Position'],f2.inputs['Vector'])
        sx=N(nt,'ShaderNodeSeparateXYZ'); nt.links.new(g.outputs['Position'],sx.inputs[0])
        w=N(nt,'ShaderNodeMath',operation='PINGPONG'); w.inputs[1].default_value=.18; nt.links.new(sx.outputs[2],w.inputs[0])
        st=N(nt,'ShaderNodeMath',operation='SMOOTH_MIN'); st.inputs[1].default_value=.02; st.inputs[2].default_value=.01; nt.links.new(w.outputs[0],st.inputs[0])
        ad=N(nt,'ShaderNodeMath',operation='ADD'); ml=N(nt,'ShaderNodeMath',operation='MULTIPLY'); ml.inputs[1].default_value=.02
        nt.links.new(f2.outputs[0],ml.inputs[0]); nt.links.new(ml.outputs[0],ad.inputs[0]); nt.links.new(st.outputs[0],ad.inputs[1])
        bu=N(nt,'ShaderNodeBump'); bu.inputs['Distance'].default_value=1; bu.inputs['Strength'].default_value=.5; nt.links.new(ad.outputs[0],bu.inputs['Height']); nt.links.new(bu.outputs[0],b.inputs['Normal'])
    return f
CON=mat('con',concrete((.36,.25,.19),(.56,.43,.34)))
FLO=mat('floor',lambda nt,b:(concrete((.2,.17,.15),(.32,.28,.25))(nt,b),setattr(b.inputs['Roughness'],'default_value',.32)))
def rockf(nt,b):
    g=N(nt,'ShaderNodeNewGeometry'); sx=N(nt,'ShaderNodeSeparateXYZ'); nt.links.new(g.outputs['Position'],sx.inputs[0])
    n=N(nt,'ShaderNodeTexNoise'); n.inputs['Scale'].default_value=.02; n.inputs['Detail'].default_value=9; nt.links.new(g.outputs['Position'],n.inputs['Vector'])
    m=N(nt,'ShaderNodeMath',operation='MULTIPLY_ADD'); m.inputs[1].default_value=22; nt.links.new(n.outputs[0],m.inputs[0]); nt.links.new(sx.outputs[2],m.inputs[2])
    n1=N(nt,'ShaderNodeTexNoise',noise_dimensions='1D'); n1.inputs['Scale'].default_value=.11; n1.inputs['Detail'].default_value=7; nt.links.new(m.outputs[0],n1.inputs['W'])
    r=N(nt,'ShaderNodeValToRGB'); e=r.color_ramp.elements; e[0].position=.3; e[0].color=(.24,.06,.025,1); e[1].position=.72; e[1].color=(.66,.33,.17,1); x=e.new(.5); x.color=(.46,.15,.06,1); nt.links.new(n1.outputs[0],r.inputs[0])
    sn=N(nt,'ShaderNodeSeparateXYZ'); nt.links.new(g.outputs['Normal'],sn.inputs[0])
    st=N(nt,'ShaderNodeMapRange'); st.inputs[1].default_value=.8; st.inputs[2].default_value=.95; nt.links.new(sn.outputs[2],st.inputs[0])
    mx=N(nt,'ShaderNodeMix',data_type='RGBA'); nt.links.new(st.outputs[0],mx.inputs[0]); nt.links.new(r.outputs[0],mx.inputs[6]); mx.inputs[7].default_value=(.56,.31,.17,1); nt.links.new(mx.outputs[2],b.inputs['Base Color'])
    b.inputs['Roughness'].default_value=.95
    d=N(nt,'ShaderNodeTexNoise'); d.inputs['Scale'].default_value=.35; d.inputs['Detail'].default_value=12; nt.links.new(g.outputs['Position'],d.inputs['Vector'])
    bu=N(nt,'ShaderNodeBump'); bu.inputs['Distance'].default_value=1.2; bu.inputs['Strength'].default_value=.6; nt.links.new(d.outputs[0],bu.inputs['Height']); nt.links.new(bu.outputs[0],b.inputs['Normal'])
ROCK=mat('rock',rockf)
def flat(c,r=.6,me=0,em=0):
    def f(nt,b):
        b.inputs['Base Color'].default_value=(*c,1); b.inputs['Roughness'].default_value=r; b.inputs['Metallic'].default_value=me
        if em: b.inputs['Emission Color'].default_value=(*c,1); b.inputs['Emission Strength'].default_value=em
    return f
def leaff(nt,b):
    o=N(nt,'ShaderNodeObjectInfo'); r=N(nt,'ShaderNodeValToRGB'); r.color_ramp.elements[0].color=(.045,.12,.025,1); r.color_ramp.elements[1].color=(.17,.27,.06,1)
    nt.links.new(o.outputs['Random'],r.inputs[0]); nt.links.new(r.outputs[0],b.inputs['Base Color']); b.inputs['Roughness'].default_value=.55; b.inputs['Transmission Weight'].default_value=.0; b.inputs['Subsurface Weight'].default_value=.0
LEAF=mat('leaf',leaff); BARK=mat('bark',flat((.09,.055,.035),.9)); ROAD=mat('road',flat((.075,.07,.068),.7)); PV=mat('pv',flat((.012,.022,.05),.12,.3)); BRASS=mat('brass',flat((.5,.3,.12),.3,1)); LED=mat('led',flat((1,.86,.66),.5,0,9)); CAR=mat('car',flat((.33,.035,.02),.18,.5)); CAR2=mat('car2',flat((.55,.55,.56),.18,.8)); SOIL=mat('soil',flat((.05,.03,.02),1)); LINE=mat('line',flat((.8,.72,.6),.6))
# ---------- geometry
def obj(name,v,f,m,smooth=False):
    me=bpy.data.meshes.new(name); me.from_pydata(v,[],f); me.materials.append(m); me.update()
    if smooth:
        for p in me.polygons: p.use_smooth=True
    o=bpy.data.objects.new(name,me); col.objects.link(o); return o
def P(r,a,z): return (r*math.cos(a),r*math.sin(a),z)
def sweep(name,prof,a0,a1,n,m,cap=True):
    v=[];f=[]
    for i in range(n+1):
        a=a0+(a1-a0)*i/n; q=prof(a); k=len(q); v+=[P(r,a,z) for r,z in q]
    for i in range(n):
        for j in range(k): f.append((i*k+j,i*k+(j+1)%k,(i+1)*k+(j+1)%k,(i+1)*k+j))
    if cap: f+= [tuple(range(k))[::-1],tuple(range(n*k,n*k+k))]
    return obj(name,v,f,m)
def box(r0,r1,z0,z1): return lambda a:[(r0,z0),(r1,z0),(r1,z1),(r0,z1)]
def ring(name,r0,r1,z0,z1,m,n=192): return sweep(name,box(r0,r1,z0,z1),0,T,n,m,False)
def fin(name,pts,a,w,m):  # polygon in (r,z), thickness w (or function of index), radial plane
    n=len(pts); c,s=math.cos(a),math.sin(a); v=[]
    for sd in(-1,1):
        for i,(r,z) in enumerate(pts):
            h=(w[i] if isinstance(w,(list,tuple)) else w)/2*sd; v.append((r*c-h*s,r*s+h*c,z))
    f=[tuple(range(n))[::-1],tuple(range(n,2*n))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]
    return obj(name,v,f,m)
def clump(n,s,leaf):
    v=[];f=[]
    for _ in range(n):
        d=Vector((random.gauss(0,1),random.gauss(0,1),random.gauss(0,1))).normalized()*s*random.uniform(.55,1)*(1+.35*noise.noise(Vector((random.random()*3,0,0)))); d.z*=.75
        a=Vector((random.gauss(0,1),random.gauss(0,1),random.gauss(0,1))).normalized(); b=a.cross(Vector((random.gauss(0,1),random.gauss(0,1),1))).normalized()
        i=len(v); v+=[d-a*leaf,d+b*leaf*.42,d+a*leaf,d-b*leaf*.42]; f.append((i,i+1,i+2,i+3))
    me=bpy.data.meshes.new('cl'); me.from_pydata(v,[],f); me.materials.append(LEAF); return me
CL=[clump(900,1,.13) for _ in range(4)]
def vine(L):
    v=[];f=[]
    for i in range(int(L*34)):
        z=-L*random.random()**1.2; w=.16*(1+z/L*.5); d=Vector((random.gauss(0,w),random.gauss(0,w),z)); a=Vector((random.gauss(0,.4),random.gauss(0,.4),-1)).normalized(); b=a.cross(Vector((random.random()-.5,random.random()-.5,.1))).normalized(); l=.11
        i=len(v); v+=[d-a*l,d+b*l*.5,d+a*l,d-b*l*.5]; f.append((i,i+1,i+2,i+3))
    me=bpy.data.meshes.new('vi'); me.from_pydata(v,[],f); me.materials.append(LEAF); return me
VI=[vine(L) for L in(1.2,1.8,2.4,3.1)]
def put(me,p,s=1,rz=None,sz=None):
    o=bpy.data.objects.new('i',me); o.location=p; o.scale=(s,s,sz or s); o.rotation_euler[2]=random.random()*T if rz is None else rz; col.objects.link(o); return o
def tree(p,h):
    v=[];f=[];k=6
    for i in range(5):
        z=h*.62*i/4; r=.13*h/4*(1-.13*i); ox=.12*math.sin(i*1.3)*h/4
        v+=[(ox+r*math.cos(T*j/k),r*math.sin(T*j/k),z) for j in range(k)]
    for i in range(4):
        for j in range(k): f.append((i*k+j,i*k+(j+1)%k,(i+1)*k+(j+1)%k,(i+1)*k+j))
    o=obj('tr',v,f,BARK,True); o.location=p; o.rotation_euler[2]=random.random()*T
    for _ in range(9): put(random.choice(CL),Vector(p)+Vector((random.gauss(0,h*.17),random.gauss(0,h*.17),h*random.uniform(.55,.95))),h*random.uniform(.17,.27))
def planter(rin,rout,zf,a0,a1,n,hang=0,trees=0,rail=1.0):
    sweep('pl',lambda a:[(rin,zf(a)),(rout,zf(a)),(rout,zf(a)+rail),(rout-.25,zf(a)+rail),(rout-.25,zf(a)+rail-.2),(rin,zf(a)+rail-.2)],a0,a1,160,CON)
    for i in range(n):
        a=random.uniform(a0,a1); z=zf(a)+rail; put(random.choice(CL),P((rin+rout)/2+random.uniform(-.3,.3),a,z+.1),random.uniform(.45,1.05))
        if random.random()<hang: put(random.choice(VI),P(rout+.12,a+.004,z),random.uniform(.8,1.5))
    for i in range(trees):
        a=a0+(a1-a0)*(i+random.uniform(.2,.8))/trees; tree(P((rin+rout)/2,a,zf(a)+rail-.3),random.uniform(3.4,5.6))
def car(p,rz,m=None):
    sec=[(-2.8,.35,.62,.95),(-2.1,.22,.98,1.18),(-.9,.16,1.27,1.0),(.3,.15,1.2,.82),(1.4,.15,.78,1.1),(2.4,.17,.55,1.05),(2.8,.25,.42,.7)]
    v=[];f=[]
    for x,zb,zt,w in sec: v+=[(x,-w,zb),(x,-w,(zb+zt)/2),(x,-w*.55,zt),(x,w*.55,zt),(x,w,(zb+zt)/2),(x,w,zb)]
    k=6
    for i in range(len(sec)-1):
        for j in range(k): f.append((i*k+j,i*k+(j+1)%k,(i+1)*k+(j+1)%k,(i+1)*k+j))
    f+=[tuple(range(k)),tuple(range((len(sec)-1)*k,len(sec)*k))[::-1]]
    o=obj('car',v,f,m or CAR); md=o.modifiers.new('s','SUBSURF'); md.levels=md.render_levels=2
    for p2 in o.data.polygons:p2.use_smooth=True
    o.location=p; o.rotation_euler[2]=rz
    for x in(-1.72,1.72):
        for y in(-1,1):
            bpy.ops.mesh.primitive_cylinder_add(radius=.36,depth=.32,location=(0,0,0),rotation=(math.pi/2,0,0)); w=bpy.context.object; w.data.materials.append(ROAD); w.parent=o; w.location=(x,y,.36)
def sm(x): x=max(0,min(1,x)); return x*x*(3-2*x)
# ---------- shared inside: floor, bays, central spiral, ribs
ring('slab',0.01,EDGE+4,-.6,0,FLO)
NB=12
for i in range(NB):
    a=T*(i+.5)/NB
    for r,h,m in((4.3,.12,CON),(4.05,.2,FLO)):
        bpy.ops.mesh.primitive_cylinder_add(vertices=96,radius=r,depth=h,location=P(RING,a,h/2)); bpy.context.object.data.materials.append(m)
    bpy.ops.mesh.primitive_torus_add(major_segments=96,minor_segments=6,major_radius=4.18,minor_radius=.035,location=P(RING,a,.15)); bpy.context.object.data.materials.append(LED)
    car(P(RING,a,.2),a+.6,CAR if i%3 else CAR2)
    for s in(-1.1,1.1):
        bpy.ops.mesh.primitive_cube_add(size=1,location=P(RING+s,a,5.0)); o=bpy.context.object; o.scale=(.14,4.6,.08); o.rotation_euler[2]=a; o.data.materials.append(LED)
A0=-math.pi/2; hz=lambda a:FTF*sm((a-A0)/T*1.0)*0+FTF*max(0,min(1,(a-A0)/T))
sweep('ramp',lambda a:[(R_IN,hz(a)-.45),(R_OUT,hz(a)-.45),(R_OUT,hz(a)),(R_IN,hz(a))],A0,A0+T,200,CON)
sweep('rp1',lambda a:[(R_OUT,hz(a)-.5),(R_OUT+.3,hz(a)-.5),(R_OUT+.3,hz(a)+1),(R_OUT,hz(a)+1)],A0+.35,A0+T,200,CON)
sweep('rp0',lambda a:[(R_IN-.3,hz(a)-.5),(R_IN,hz(a)-.5),(R_IN,hz(a)+1),(R_IN-.3,hz(a)+1)],A0,A0+T,200,CON)
ring('well',9.5,10,0,.7,CON); 
for i in range(60): a=random.random()*T; put(random.choice(CL),P(random.uniform(2,9),a,.5),random.uniform(.5,1.2))
for i in range(6): tree(P(random.uniform(2.5,7),T*i/6,0),random.uniform(7,11))
ring('roof',R_OUT+.6,EDGE,FTF-.4,FTF,CON)
NR=36
for i in range(NR):    # ribs that flow into columns
    a=T*i/NR; big=i%3==0; top=FTF-.4
    if big:
        for rc in((23.2,44.9) if VAR=='E' else (23.2,38.6)):   # column whose head opens into the rib
            c=[(rc-.42,0),(rc+.42,0),(rc+.42,4.2),(rc+.7,5.6),(rc+1.5,6.7),(rc+3,7.25),(rc+3,top),(rc-3,top),(rc-3,7.25),(rc-1.5,6.7),(rc-.7,5.6),(rc-.42,4.2)]
            fin('colm',c,a,.85,CON)
    fin('rib',[(R_OUT+.7,top-.75),(EDGE-.5,top-.75),(EDGE,top-.35),(EDGE,top),(R_OUT+.7,top)],a,.55 if big else .28,CON)
for r in(25.5,34.5,42): ring('hoop',r-.16,r+.16,FTF-1.0,FTF-.4,CON)
# parked rooftop
for i in range(16):
    a=T*i/16+.1
    if i%5!=2: car(P(33,a,FTF+.02),a,CAR2 if i%2 else CAR)
for i in range(48):
    a=T*i/48; o=sweep('ln',box(29.5,36.5,FTF+.005,FTF+.012),a-.0018,a+.0018,2,LINE)
def solar(rin,rout,z,tilt,n,a0=0,a1=T,frac=.62):
    da=(a1-a0)/n
    for i in range(n):
        a=a0+da*(i+.5); w0=rin*da*frac/2; w1=rout*da*frac/2; c,s=math.cos(a),math.sin(a); v=[]
        zz=z(a) if callable(z) else z
        for dz in(0,.09):
            for r,w,up in((rin,-w0,0),(rout,-w1,tilt),(rout,w1,tilt),(rin,w0,0)): v.append((r*c-w*s,r*s+w*c,zz+up+dz+w*.12))
        obj('pv',v,[(0,1,2,3),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],PV)
        fin('pvb',[(rin,zz-.3),(rout,zz+tilt-.25),(rout,zz+tilt-.05),(rin,zz-.05)],a,.14,CON)
S0=math.radians(-150)
if VAR=='A':   # one ribbon: sand -> roof -> canopy
    turns=1.72; pr=lambda a:(a-S0)/T
    def z(a):
        t=pr(a); return FTF*min(1,t/.8) if t<1 else FTF+10.5*sm((t-1)/.72)
    out=lambda a:EDGE+8+ (2.5*sm((pr(a)-1)/.72) if pr(a)>1 else 0)
    inn=lambda a:EDGE-.1 if pr(a)<1 else EDGE-.1-7*sm((pr(a)-1)/.5)
    sweep('rib1',lambda a:[(inn(a),z(a)-.5),(out(a)-1.6,z(a)-.8),(out(a),z(a)-.15),(out(a),z(a)+1.25),(out(a)-.35,z(a)+1.25),(out(a)-.35,z(a)),(inn(a),z(a))],S0,S0+T,360,CON)
    sweep('rib2',lambda a:[(inn(a),z(a)-.35),(out(a)-1.6,z(a)-1.0),(out(a),z(a)-.35),(out(a),z(a)+.9),(out(a)-.4,z(a)+.9),(inn(a),z(a)+.1)],S0+T,S0+T*turns,300,CON)
    sweep('rd',lambda a:[(EDGE+.3,z(a)+.01),(EDGE+6.2,z(a)+.01),(EDGE+6.2,z(a)+.03),(EDGE+.3,z(a)+.03)],S0,S0+T*.99,300,ROAD)
    planter(EDGE+6.3,EDGE+7.9,lambda a:z(a)+.1,S0+T*.06,S0+T*.98,430,.75,16,1.2)
    for i in range(54):
        a=S0+T*(i+.5)/54; zt=z(a)-.6
        if zt>1.6: fin('leg',[(EDGE+3.6,-.6),(EDGE+4.8,-.6),(EDGE+5.6,zt*.55),(EDGE+7.4,zt),(EDGE+.6,zt),(EDGE+2.9,zt*.6)],a,.55,CON)
    for i in range(38):
        a=S0+T+T*(turns-1)*(i+.6)/38; zt=z(a)-.5; h=zt-FTF
        if h>.5: fin('leg2',[(EDGE-1.4,FTF),(EDGE+1.2,FTF),(EDGE+1.6,FTF+h*.5),(EDGE+6.5,zt),(EDGE-5.5,zt+.2),(EDGE-1.0,FTF+h*.55)],a,.5,CON)
    solar(EDGE-5.6,EDGE+7.5,lambda a:z(a)+.45,.45,60,S0+T*1.2,S0+T*turns)
    planter(R_OUT+.6,R_OUT+2.2,lambda a:FTF,0,T,130,.6,7,.9)
    solar(11.5,21.5,FTF+4.6,1.5,24)
elif VAR=='D':  # stacked terraces that are one road, wound twice
    S0=math.radians(-88); H2=6.6
    def z(a):
        t=(a-S0)/T; return FTF*min(1,t/.94) if t<1 else FTF+H2*sm((t-1)/.55)*.55+H2*.45*(t-1)
    rr=lambda a:EDGE+9-10.5*sm(((a-S0)/T-1.0)/.3)
    band=lambda a:[(rr(a)-9,z(a)-.45),(rr(a)-1.6,z(a)-1.1),(rr(a),z(a)-.75),(rr(a),z(a)+1.35),(rr(a)-.4,z(a)+1.35),(rr(a)-.4,z(a)),(rr(a)-9,z(a))]
    sweep('sp',band,S0,S0+2*T*.985,620,CON)
    sweep('rd',lambda a:[(rr(a)-8.8,z(a)+.01),(rr(a)-2.2,z(a)+.01),(rr(a)-2.2,z(a)+.03),(rr(a)-8.8,z(a)+.03)],S0,S0+2*T*.98,600,ROAD)
    nb=560
    for i in range(nb*2):
        a=S0+T*(.05+1.92*random.random()); put(random.choice(CL),P(rr(a)-1.15+random.uniform(-.3,.3),a,z(a)+1.05),random.uniform(.45,.95))
        if i%2==0: put(random.choice(VI),P(rr(a)+.1,a,z(a)+1.35),random.uniform(.7,1.6))
    for i in range(38):
        a=S0+T*(.08+1.88*(i+random.uniform(.2,.8))/38); tree(P(rr(a)-1.3,a,z(a)+.5),random.uniform(3.2,5))
    for i in range(60):
        a=S0+T*(i+.5)/60; zt=z(a)-1
        if zt>1.4: fin('f1',[(EDGE+3.4,-.6),(EDGE+5.2,-.6),(EDGE+5.8,zt*.55),(EDGE+8.4,zt),(EDGE+1.5,zt+.35),(EDGE+3.2,zt*.6)],a,.55,CON)
        a+=T; zt=z(a)-1; r=rr(a)
        if zt-FTF>1.2 and i<58: fin("f2",[(r-6.6,FTF),(r-4.6,FTF),(r-4,FTF+(zt-FTF)*.5),(r-.7,zt),(r-8,zt+.3),(r-6.2,FTF+(zt-FTF)*.55)],a,.45,CON)
    planter(R_OUT+.6,R_OUT+2.2,lambda a:FTF,0,T,130,.6,7,.9)
    solar(11.5,22,FTF+4.6,1.5,24)
elif VAR=='E':  # two level rings, piers on every side, one gateway
    AG=math.radians(-105); off=lambda a:abs((a-AG+math.pi)%T-math.pi)
    for r,zb,h in((EDGE+7,FTF-1.1,2.4),(EDGE-3,FTF*2-2.4,2.0)):
        sweep('band',lambda a,r=r,zb=zb,h=h:[(r-9,zb+.7),(r-1.6,zb),(r,zb+.35),(r,zb+h),(r-.4,zb+h),(r-.4,zb+1.1),(r-9,zb+1.1)],0,T,240,CON,False)
        planter(r-2.2,r-.45,lambda a,z0=zb+1.1:z0,0,T,440,0,20,h-1.15)
        for i in range(340):
            a=random.random()*T
            if off(a)>.15 or r<EDGE: put(random.choice(VI),P(r+.1,a,zb+h),random.uniform(.7,1.6))
    for i in range(60):
        a=T*(i+.5)/60
        if off(a)>math.radians(9): fin('f1',[(EDGE+2.6,-.6),(EDGE+4.5,-.6),(EDGE+4.9,4),(EDGE+6.6,FTF-1),(EDGE-1,FTF-1),(EDGE+2.2,4)],a,.55,CON)
        if i%2==0: fin('f2',[(EDGE-7.4,FTF),(EDGE-5.6,FTF),(EDGE-5.2,FTF+3),(EDGE-3.6,FTF*2-2.3),(EDGE-10.5,FTF*2-2.3),(EDGE-7.7,FTF+3)],a,.45,CON)
    for s in(-1,1): fin('gate',[(EDGE-1.5,-.6),(EDGE+8.2,-.6),(EDGE+8.6,FTF+2.2),(EDGE-1.5,FTF+2.2)],AG+s*math.radians(8.4),1.5,CON)
    sweep('lintel',box(EDGE+6.9,EDGE+8.4,FTF-1.7,FTF+2.0),AG-math.radians(8.4),AG+math.radians(8.4),24,CON)
    sweep('gl',box(EDGE+7.2,EDGE+7.5,FTF-1.76,FTF-1.7),AG-math.radians(7.3),AG+math.radians(7.3),24,LED)
    ring('loop',35.4,43.2,.01,.02,ROAD)
    for q in(AG+math.radians(10.5),): sweep('pe',box(EDGE-1.2,EDGE+.4,0,.8),q,q+T-math.radians(21),180,CON)
    for i in range(170): put(random.choice(CL),P(EDGE-.4,AG+math.radians(random.uniform(11,349)),.85),random.uniform(.4,.8))
    planter(R_OUT+.6,R_OUT+2.2,lambda a:FTF,0,T,130,.6,7,.9)
    solar(11.5,22,FTF+4.6,1.5,24)
elif VAR=='B': # stacked round terraces with deep radial fins
    for r,zb,h in((EDGE+5,FTF-1.1,2.3),(EDGE-4,FTF*2-2.6,1.9)):
        sweep('band',lambda a,r=r,zb=zb,h=h:[(r-9,zb+.7),(r-1.6,zb),(r,zb+.35),(r,zb+h),(r-.4,zb+h),(r-.4,zb+1.1),(r-9,zb+1.1)],0,T,240,CON,False)
        planter(r-2.2,r-.45,lambda a,z0=zb+1.1:z0,0,T,420,0,18,h-1.15)
        for i in range(330): put(random.choice(VI),P(r+.1,random.random()*T,zb+h),random.uniform(.8,1.7))
    for i in range(60):
        a=T*i/60; fin('f1',[(EDGE+1,-.6),(EDGE+2.6,-.6),(EDGE+4.2,FTF-1),(EDGE-1.5,FTF-1)],a,.5,CON)
        fin('f2',[(EDGE-8,FTF),(EDGE-6.4,FTF),(EDGE-4.8,FTF*2-2.5),(EDGE-11,FTF*2-2.5)],a,.42,CON) if i%2==0 else None
    ring('drum',R_OUT+.6,R_OUT+1.2,FTF,FTF*2+3.5,CON)
    solar(12,25,FTF*2+4,1.6,28)
else:          # the bloom: ribs rise, open out, carry a dished roof edge
    n=40
    for i in range(n):
        a=T*i/n; p=[(EDGE-1,-.6),(EDGE+1.2,-.6),(EDGE+2.2,3),(EDGE+4.2,6.5),(EDGE+7.8,10.2),(EDGE+13,13.6),(EDGE+13,14.1),(EDGE+6.6,12.4),(EDGE+1.6,9.6),(EDGE-3,FTF),(EDGE-3,FTF-.9),(EDGE-.6,6),(EDGE-.7,3)]
        fin('bl',p,a,.62,CON)
    sweep('dish',lambda a:[(EDGE-3,FTF-.3),(EDGE+1.6,9.0),(EDGE+6.6,11.7),(EDGE+12.6,13.4),(EDGE+12.6,14.6),(EDGE+12.2,14.6),(EDGE+12.1,13.9),(EDGE+6.4,12.2),(EDGE+1.4,9.5),(EDGE-3,FTF+.1)],0,T,280,CON,False)
    planter(EDGE+10.4,EDGE+12.1,lambda a:13.3,0,T,430,0,0,1.0)
    for i in range(300): put(random.choice(VI),P(EDGE+12.75,random.random()*T,14.5),random.uniform(.8,1.7))
    planter(EDGE-6,EDGE-3.5,lambda a:FTF,0,T,240,0,24,1.0)
    solar(11.5,24,FTF+4.5,3.0,24)
if VAR in 'BC': planter(EDGE-1.2,EDGE+.4,lambda a:0,0,T,170,0,10,.8)
elif VIEW=='in' and VAR=='A': planter(EDGE-1.2,EDGE+.4,lambda a:0,S0+T*.3,S0+T*1.0,150,0,9,.8)
# ---------- canyon
G=520; W=3400
def H(x,y):
    d=math.hypot(x,y); w=noise.fractal(Vector((x/420,y/420,3)),1,2,5)*170; e=d+w
    gap=max(0,math.cos(math.atan2(y,x)-math.radians(118)))**26
    h=0
    for lo,hi,ht in((470,500,38),(560,585,50),(690,715,62),(860,900,40)): h+=ht*sm((e-lo)/(hi-lo))
    h*=(1-.96*gap)
    for bx,by,br,bh in((-190,430,62,120),(110,560,40,150),(-420,760,80,190),(330,330,46,80)):
        q=math.hypot(x-bx,y-by)+noise.fractal(Vector((x/50,y/50,9)),1,2,4)*20; h=max(h,bh*sm((br-q)/14)+bh*.28*sm((br*1.9-q)/(br*.9)))
    und=noise.fractal(Vector((x/130,y/130,1)),1,2,6)*5*sm((d-75)/140)+noise.fractal(Vector((x/24,y/24,5)),1,2,4)*.55*sm((d-62)/40)
    return h+und-.62
ax=[ (abs(t)**1.7)*(1 if t>0 else -1)*W/2 for t in [2*i/G-1 for i in range(G+1)]]
v=[(x,y,H(x,y)) for y in ax for x in ax]; k=G+1
obj('land',v,[(j*k+i,j*k+i+1,(j+1)*k+i+1,(j+1)*k+i) for j in range(G) for i in range(G)],ROCK,True)
for i in range(1500):
    a=random.random()*T; r=66+random.random()**1.6*420; x,y=r*math.cos(a),r*math.sin(a); s=random.uniform(.3,.95)
    if VAR=='E' and off(a)*r<14+r*r/1100: continue
    put(random.choice(CL),(x,y,H(x,y)+s*.3),s)
rk=[]
for q in range(4):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3,radius=1); o=bpy.context.object
    for vv in o.data.vertices: vv.co*=1+.45*noise.noise(vv.co*1.3+Vector((q*7,0,0))); vv.co.z*=.7
    o.data.materials.append(ROCK); rk.append(o.data); o.location=(0,0,-500)
for i in range(420):
    a=random.random()*T; r=72+random.random()**1.4*330; x,y=r*math.cos(a),r*math.sin(a); put(rk[i%4],(x,y,H(x,y)),random.uniform(.3,1.0)*(3.2 if i%14==0 else 1))
# approach road, meets the ribbon's foot
ta=S0-.02; L=[]
c=Vector(P(EDGE+3.3,S0,0)); d=Vector((math.sin(S0),-math.cos(S0),0)); n_=Vector((math.cos(S0),math.sin(S0),0)); vv=[];ff=[]
if VAR=='E': c=Vector(P(41,AG,0)); d=Vector(P(1,AG,0)); n_=Vector((d.y,-d.x,0))
for i in range(91):
    s=i*3.2; p=c+d*s+n_*(s*s/760); 
    q=n_ if i==0 else Vector((-(p-pl).y,(p-pl).x,0)).normalized()*(-1); pl=p
    for w in(-3.5,3.5): pp=p+q*w*(1 if q.dot(n_)>0 else -1); vv.append((pp.x,pp.y,max(H(pp.x,pp.y),H(p.x,p.y))+.16 if i>(7 if VAR=='E' else 3) else .03))
obj('app',vv,[(2*i,2*i+1,2*i+3,2*i+2) for i in range(90)],ROAD)
# ---------- light, camera
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; nt=w.node_tree; sk=N(nt,'ShaderNodeTexSky')
types=[e.identifier for e in sk.bl_rna.properties['sky_type'].enum_items]; print('sky',types)
sk.sky_type='MULTIPLE_SCATTERING' if 'MULTIPLE_SCATTERING' in types else 'NISHITA'
el,az=(17,-148) if VIEW!='in' else (15,35)
sk.sun_disc=False; sk.sun_elevation=math.radians(el)
nt.links.new(sk.outputs[0],nt.nodes['Background'].inputs[0]); nt.nodes['Background'].inputs[1].default_value=.11 if VIEW!='in' else .2
sd=Vector((math.cos(math.radians(az))*math.cos(math.radians(el)),math.sin(math.radians(az))*math.cos(math.radians(el)),math.sin(math.radians(el))))
sk.sun_rotation=math.atan2(sd.x,sd.y)
sl=bpy.data.lights.new('sun','SUN'); sl.energy=4.6; sl.angle=.009; sl.color=(1,.74,.5); so=bpy.data.objects.new('sun',sl); so.rotation_euler=sd.to_track_quat('Z','Y').to_euler(); col.objects.link(so)
cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); col.objects.link(co); sc.camera=co; cam.clip_end=6000
V={'out':((-62,-150,30),(4,0,9),32),'low':((-88,-86,4.2),(0,0,9),26),'in':(P(41.5,-1.95,2.1),P(30,-.35,3.0),21),'top':((-40,-105,120),(0,4,0),35)}[VIEW]
co.location=V[0]; co.rotation_euler=(Vector(V[1])-Vector(V[0])).to_track_quat('-Z','Y').to_euler(); cam.lens=V[2]
sc.render.engine='CYCLES'; cy=sc.cycles; cy.samples=SAMP; cy.use_denoising=True; cy.max_bounces=6
pf=bpy.context.preferences.addons['cycles'].preferences
for t in('OPTIX','CUDA'):
    try:
        pf.compute_device_type=t; pf.get_devices(); 
        for dv in pf.devices: dv.use=dv.type==t
        cy.device='GPU'; print('dev',t); break
    except Exception as e: print(e)
sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'; sc.view_settings.exposure=.35 if VIEW!='in' else 1.0
sc.render.resolution_x=int(1920*RES); sc.render.resolution_y=int(1080*RES); sc.render.image_settings.file_format='JPEG'; sc.render.image_settings.quality=92; sc.render.filepath=OUT
bpy.ops.render.render(write_still=True); print('DONE',OUT)
