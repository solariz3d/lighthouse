# opens the exported .glb the way a user does (File > Import > glTF 2.0, its own settings), says what stands there and takes three pictures
import bpy, sys, json, math, os
from mathutils import Vector
glb, out = sys.argv[sys.argv.index('--') + 1:]
for o in list(bpy.data.objects): bpy.data.objects.remove(o)
bpy.ops.import_scene.gltf(filepath=glb)
dg = bpy.context.evaluated_depsgraph_get(); obs = list(bpy.data.objects); mesh = [o for o in obs if o.type == 'MESH']
lo, hi, tri, up, area, nomat, scl = [1e9]*3, [-1e9]*3, 0, 0.0, 0.0, [], set()
for o in mesh:
    m = o.data; m.calc_loop_triangles(); tri += len(m.loop_triangles); scl.add(tuple(round(v, 5) for v in o.matrix_world.to_scale()))
    for v in o.bound_box:
        w = o.matrix_world @ Vector(v)
        for i in range(3): lo[i] = min(lo[i], w[i]); hi[i] = max(hi[i], w[i])
    if not m.materials or any(x is None for x in m.materials): nomat.append(o.name)
    if 'ROAD' in o.name or 'GRIP' in o.name:
        r = o.matrix_world.to_3x3()
        for t in m.loop_triangles: up += (r @ t.normal).normalized().z * t.area; area += t.area
emp = {o.name: [round(v, 2) for v in o.matrix_world.translation] for o in obs if o.type == 'EMPTY' and o.name.startswith('AC_')}
mats = [{'name': m.name, 'pictures': [[n.image.name, list(n.image.size), n.image.has_data or n.image.packed_file is not None] for n in (m.node_tree.nodes if m.node_tree else []) if n.type == 'TEX_IMAGE' and n.image]} for m in bpy.data.materials if m.users]
print('OPEN ' + json.dumps({'blender': bpy.app.version_string, 'objects': len(obs), 'meshes': len(mesh), 'triangles': tri, 'lo': [round(v, 2) for v in lo], 'hi': [round(v, 2) for v in hi], 'unit': bpy.context.scene.unit_settings.system, 'scales': sorted(scl), 'road faces up': round(up/area, 3) if area else None, 'without material': nomat[:5], 'materials': mats, 'start': emp.get('AC_START_0'), 'markers': len(emp), 'other': sorted({o.type for o in obs})}))
sc = bpy.context.scene; sc.render.resolution_x, sc.render.resolution_y = 1600, 900; sc.render.image_settings.file_format = 'JPEG'
eng = [e.identifier for e in bpy.types.RenderSettings.bl_rna.properties['engine'].enum_items]; sc.render.engine = next(e for e in ('BLENDER_EEVEE', 'BLENDER_EEVEE_NEXT', 'CYCLES') if e in eng)
w = bpy.data.worlds.new('sky'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (0.55, 0.68, 0.85, 1); w.node_tree.nodes['Background'].inputs[1].default_value = 0.8
s = bpy.data.lights.new('sun', 'SUN'); s.energy = 3; so = bpy.data.objects.new('sun', s); so.rotation_euler = (math.radians(50), 0, math.radians(35)); sc.collection.objects.link(so)
c = bpy.data.cameras.new('eye'); c.clip_end = 5000; co = bpy.data.objects.new('eye', c); sc.collection.objects.link(co); sc.camera = co
def shot(name, at, to, lens):
    co.location = at; co.rotation_euler = (Vector(to) - Vector(at)).to_track_quat('-Z', 'Y').to_euler(); c.lens = lens; sc.render.filepath = os.path.join(out, name); bpy.ops.render.render(write_still=True)

# the driving line beside the track: does the road's face look to the car, on the loop and all round the inside of the tube?
from mathutils.kdtree import KDTree
P = json.load(open(os.path.join(os.path.dirname(os.path.dirname(glb)), 'path.json'))); B = lambda v: Vector((v[0], -v[2], v[1]))
kd = KDTree(len(P)); [kd.insert(B(q['p']), i) for i, q in enumerate(P)]; kd.balance()
parts = {'loop': (300, 1000), 'loop, upside down': (300, 1000), 'closed tube': (1370, 1830), 'the rest': (0, 1e9)}; got = {k: [0.0, 0.0] for k in parts}; seen = {'closed tube': [0.0, 0.0]}
for o in mesh:
    if not ('ROAD' in o.name or 'GRIP' in o.name) or 'catch' in o.name.lower(): continue
    m = o.data; w = o.matrix_world; r = w.to_3x3()
    for f in m.loop_triangles:
        c = w @ (sum((m.vertices[i].co for i in f.vertices), Vector()) / 3); n = (r @ f.normal).normalized(); _, k, _ = kd.find(c); q = P[k]; u = B(q['u']); s = q['s']
        if 1370 <= s <= 1830: axis = B(q['p']) + u * (40 / (2 * math.pi)); d = axis - c; key = ['closed tube']; good = n.dot(d) > 0
        else: good = n.dot(u) > 0; key = ['loop'] + (['loop, upside down'] if u.z < 0 else []) if 300 <= s <= 1000 else ['the rest']
        for y in key: got[y][0] += f.area; got[y][1] += f.area if good else 0
print('OPEN faces the car ' + json.dumps({k: {'m2': round(a), 'share': round(g / a, 4) if a else None} for k, (a, g) in got.items()}))
c = co.data; w = sc.world
at_ = lambda s: min(P, key=lambda q: abs(q['s'] - s))
L = [q for q in P if 300 <= q['s'] <= 1000]; mid = sum((B(q['p']) for q in L), Vector()) / len(L); a, b = B(at_(300)['p']), B(at_(1000)['p']); f = B(at_(300)['t']); side = f.cross(Vector((0, 0, 1))).normalized()
top = max(q['p'][1] for q in L); print('OPEN loop top', round(top, 1), 'upside down for', sum(1 for q in L if q['u'][1] < 0), 'm')
shot('loop.jpg', mid - 230 * f + 170 * side + Vector((0, 0, 10)), mid, 28)
def seat(name, s, lens=20, up=3):
    q = at_(s); p, u, t = B(q['p']), B(q['u']), B(q['t']); co.location = p + u * up; z = -t; x = u.cross(z).normalized(); y = z.cross(x); from mathutils import Matrix; co.rotation_euler = Matrix((x, y, z)).transposed().to_euler(); c.lens = lens; sc.render.filepath = os.path.join(out, name); bpy.ops.render.render(write_still=True)
seat('loop_seat.jpg', 340); seat('loop_top_seat.jpg', 640); w.node_tree.nodes['Background'].inputs[1].default_value = 1.6; seat('tube_seat.jpg', 1400)
print('OPEN pictures done')
