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
mid = [(a + b) / 2 for a, b in zip(lo, hi)]; big = max(hi[0] - lo[0], hi[1] - lo[1])
shot('whole.jpg', (mid[0] - 0.55 * big, mid[1] - 0.75 * big, hi[2] + 0.5 * big), mid, 35)
a, b = Vector(emp['AC_START_0']), None
q = bpy.data.objects['AC_START_0'].matrix_world.to_3x3(); f = q @ Vector((0, 1, 0)); f = f if abs(f.z) < 0.5 else q @ Vector((0, 0, 1)); f.z = 0; f.normalize()
shot('seat.jpg', a - 14 * f + Vector((0, 0, 4)), a + 40 * f, 24)
shot('from_behind.jpg', a + 14 * f + Vector((0, 0, 4)), a - 40 * f, 24)
print('OPEN pictures done')
