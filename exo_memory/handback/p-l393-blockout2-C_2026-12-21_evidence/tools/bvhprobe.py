# one vertex of the spiral's outside edge, its distance to 1WALL_well by BVH and by brute force (mathutils.geometry.closest_point_on_tri)
import bpy, math, json
from mathutils.bvhtree import BVHTree
from mathutils import Vector
from mathutils.geometry import closest_point_on_tri
dg = bpy.context.evaluated_depsgraph_get()
def tri_world(n):
    ob = bpy.data.objects[n]; eo = ob.evaluated_get(dg); me = eo.to_mesh(); me.calc_loop_triangles()
    vs = [ob.matrix_world @ v.co for v in me.vertices]; ts = [tuple(t.vertices) for t in me.loop_triangles]; eo.to_mesh_clear(); return vs, ts, ob
wv, wt, wob = tri_world("1WALL_well")
sv, st, sob = tri_world("1ROAD_spiral")
target = Vector((11.9294, 11.4965, 7.2695))   # node (x, y, z) = (11.9294, 7.2695, -11.4965) -> Blender (x, -z, y)
p = min(sv, key=lambda v: (v - target).length)
tree = BVHTree.FromPolygons(wv, wt, all_triangles=True, epsilon=0.0)
loc, nor, idx, d_bvh = tree.find_nearest(p)
d_brute = min((closest_point_on_tri(p, wv[a], wv[b], wv[c]) - p).length for a, b, c in wt)
tree2 = BVHTree.FromObject(wob, dg)
d_obj = tree2.find_nearest(wob.matrix_world.inverted() @ p)[3]
print("@@JSON@@" + json.dumps({"p": list(p), "matrix_identity": [list(r) for r in wob.matrix_world], "spiral_matrix": [list(r) for r in sob.matrix_world], "bvh_mm": d_bvh * 1000, "brute_mm": d_brute * 1000, "fromobject_mm": d_obj * 1000, "nearest_loc": list(loc)}))
