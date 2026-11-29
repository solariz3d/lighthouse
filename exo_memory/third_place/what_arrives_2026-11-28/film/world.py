"""world.py: the land and the sky that every part stands in, and the tools for building a setting behind a scene.

He watched the fourth draft and said the background was useless for most of the film: one flat dark floor to a line of
dots, under a plain sky, with small lamps at the edges that had no point. He asked for a background connected to what
is going on, "just like in a nutshell videos". WORLD.md says what was learned from looking at their frames and gives
the setting for every scene. This file is the shared toolbox:

  World.sky      the visible sky: a dome with its own colours ("air"), which a part can change from scene to scene
  hills          rings of far land with shape, each ring paler than the one in front: hills, peaks, dunes, or blocks
  stars          a whole sky of them, with a denser band across it, that can be turned
  World.town     a far town on the horizon whose windows can be lit (other people, or the other company's place)
  flat, strip    a flat cut-out standing in the world, from an outline: the building block of a backdrop
  backdrop       mark anything as background only (see below)

THE ONE RULE OF THIS FILE: a background never lights the picture. Everything made here glows faintly by itself, casts
no shadow, and is hidden from every ray except the camera's, so the candles, lamps, floor and props in front of it are
lit exactly as they were before. The part still calls the kit's own sky for its light: World.sky does that for you.

    in build(k):     k.world = world.World(k, part=6, air="teal", rings=world.RINGS)
    in pose(k, t):   k.world.sky(night, dawn)                 in place of k.sky(night, dawn), with the same two numbers
                     k.world.sky(1.0, 0.0, air=world.mix("teal", "night", u))      to change the air between scenes
                     k.world.turn(degrees)                    only where the board says the sky turns

Sizes are metres. Nothing made by World itself is nearer than 60 m. The camera sees 200 m.
"""
import math

import bmesh
import bpy
from mathutils import Matrix

import kit
from kit import hsh, lerp

FAR = 185.0
BLACK = (0.0030, 0.0024, 0.0026)                # as kit.Kit.sky: "indoors, or nowhere"

# The air: the sky's colours as (at the horizon, a little way up, overhead). Scene-linear. These are nights and dawns
# with colour in them; none is grey. A part picks one by name, and may cross from one to another between scenes.
AIRS = {
    "night":  ((0.030, 0.046, 0.115), (0.012, 0.019, 0.058), (0.0035, 0.0055, 0.022)),   # the film's own blue night
    "slate":  ((0.052, 0.058, 0.080), (0.021, 0.024, 0.038), (0.0065, 0.0075, 0.014)),   # an older, greyer night: before
    "indigo": ((0.058, 0.038, 0.135), (0.022, 0.014, 0.062), (0.0060, 0.0040, 0.026)),   # rooms and museums
    "violet": ((0.120, 0.034, 0.125), (0.044, 0.013, 0.062), (0.0100, 0.0040, 0.024)),   # the stage: performing, costumes
    "teal":   ((0.016, 0.090, 0.100), (0.006, 0.037, 0.052), (0.0020, 0.0100, 0.020)),   # being watched; elsewhere
    "ember":  ((0.125, 0.056, 0.064), (0.040, 0.020, 0.046), (0.0085, 0.0060, 0.022)),   # home: a warm night
    "deep":   ((0.020, 0.030, 0.125), (0.007, 0.010, 0.058), (0.0015, 0.0025, 0.020)),   # the clearest, deepest night
    "rose":   ((0.300, 0.110, 0.120), (0.090, 0.045, 0.110), (0.020, 0.014, 0.050)),     # before sunrise
    "dawn":   ((0.750, 0.340, 0.160), (0.300, 0.220, 0.250), (0.100, 0.160, 0.320)),     # the kit's own dawn
    "black":  (BLACK, BLACK, BLACK),
}
RINGS = ((60.0, 5.0, "hills"), (95.0, 10.0, "hills"), (140.0, 18.0, "hills"), (FAR - 4.0, 30.0, "hills"))
RAYS = ("visible_diffuse", "visible_glossy", "visible_transmission", "visible_volume_scatter", "visible_shadow")


def air(a):
    """An air by name, or the three colours themselves."""
    return AIRS[a] if isinstance(a, str) else a


def mix(a, b, u):
    """The air a fraction u of the way from a to b (names or colours): for crossing between two scenes."""
    a, b = air(a), air(b)
    u = min(1.0, max(0.0, u))
    return tuple(lerp(x, y, u) for x, y in zip(a, b))


def backdrop(ob):
    """Mark an object (and everything attached to it) as background: seen by the camera, and by nothing else. It casts
    no shadow and throws no light, in the draft and in the finish pass. Returns the object."""
    for o in (ob, *ob.children_recursive):
        for attr in RAYS:
            if hasattr(o, attr):
                setattr(o, attr, False)
    return ob


def paint(k, color, strength=1.0, name=None):
    """A flat colour that glows by itself and takes no light: the paint of every backdrop. One material per colour.
    Keep colours dark (most between 0.01 and 0.25): at the film's exposure 0.25 is already a bright poster colour."""
    name = name or "paint_%03d_%03d_%03d_%d" % (*(int(min(0.999, c) * 999) for c in color), int(strength * 10))
    if name in k.mats:
        return k.mats[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    em, out = nt.nodes.new("ShaderNodeEmission"), nt.nodes.new("ShaderNodeOutputMaterial")
    em.inputs["Color"].default_value, em.inputs["Strength"].default_value = (*color, 1.0), strength
    nt.links.new(em.outputs[0], out.inputs["Surface"])
    k.mats[name] = m
    return m


def repaint(m, color=None, strength=None):
    """Change a paint's colour or brightness in pose()."""
    em = m.node_tree.nodes["Emission"]
    if color is not None:
        em.inputs["Color"].default_value = (*color, 1.0)
    if strength is not None:
        em.inputs["Strength"].default_value = strength


def flat(k, name, outline, color, at=(0.0, 0.0, 0.0), turn=0.0, scale=1.0, strength=1.0, mat=None):
    """A flat cut-out standing upright in the world, like one layer of an illustration: outline is [(x, z), ...] in
    metres, in order round the shape. Before `turn` (degrees about Z) it faces the usual camera (it stands in the XZ
    plane). Returns the object; move it, scale it or kit.show() it in pose(). It is a backdrop: no light, no shadow."""
    bm = bmesh.new()
    vs = [bm.verts.new((x * scale, 0.0, z * scale)) for x, z in outline]
    f = bm.faces.new(vs)
    bmesh.ops.triangulate(bm, faces=[f])
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    me.materials.append(mat or paint(k, color, strength))
    ob = kit._link(bpy.data.objects.new(name, me))
    ob.location, ob.rotation_euler = at, (0.0, 0.0, math.radians(turn))
    return backdrop(ob)


def strip(k, name, height, x0, x1, color, at=(0.0, 0.0, 0.0), step=0.5, turn=0.0, base=-0.5, strength=1.0, mat=None):
    """A long silhouette from a height function: a ridge, a wall, a skyline, a treeline. height(x) -> z in metres.
    For hard steps (roofs, battlements) return the stepped value and use a small `step`."""
    n = max(2, int((x1 - x0) / step))
    top = [(lerp(x0, x1, i / n), height(lerp(x0, x1, i / n))) for i in range(n + 1)]
    return flat(k, name, [(x0, base)] + top + [(x1, base)], color, at, turn, 1.0, strength, mat)


def _line(kind, a, seed):
    """The top of a ring of far land at compass angle a (radians), about 0 to 1."""
    if kind == "peaks":                                            # straight-sided mountains
        tri = lambda x: 1.0 - abs((x / math.pi) % 2.0 - 1.0)
        return 0.18 + 0.55 * tri(a * 9.0 + seed) * (0.45 + 0.55 * tri(a * 2.0 + seed * 1.7)) + 0.27 * tri(a * 23.0 + seed * 3.1)
    if kind == "dunes":                                            # long low swells
        return 0.30 + 0.35 * (0.5 + 0.5 * math.sin(a * 3.0 + seed)) + 0.20 * (0.5 + 0.5 * math.sin(a * 7.0 + seed * 2.3))
    if kind == "flat":
        return 0.0
    w = sum(math.sin(a * f + seed * 12.9898 * (i + 1.0)) / (i + 1.4) for i, f in enumerate((2.0, 5.0, 11.0, 23.0, 47.0))) / 1.9
    return 0.30 + 0.70 * max(0.0, 0.5 + 0.5 * w)                   # hills


class Town:
    """A far town: dark blocks with small windows. set(u) lights the windows (0 dark, 1 all lit)."""

    def __init__(self, k, name, centre, az, radius, n, color, wall, seed):
        cx, cy = centre
        a0, a1 = math.radians(az[0]), math.radians(az[1])
        walls, wins = bmesh.new(), bmesh.new()
        scale = radius / 100.0
        for i in range(n):
            a = lerp(a0, a1, (i + 0.5) / n)
            half = (a1 - a0) / n * (0.30 + 0.18 * hsh(i * 3 + seed))
            h = scale * (2.2 + 6.5 * hsh(i * 5 + 1 + seed) ** 2.0)
            r = radius + 3.0 * hsh(i * 7 + 2 + seed)
            p = [(cx + r * math.cos(a + s * half), cy + r * math.sin(a + s * half)) for s in (-1, 1)]
            vs = [walls.verts.new((p[0][0], p[0][1], -0.5)), walls.verts.new((p[1][0], p[1][1], -0.5)),
                  walls.verts.new((p[1][0], p[1][1], h)), walls.verts.new((p[0][0], p[0][1], h))]
            walls.faces.new(vs)
            if hsh(i * 13 + seed) < 0.35:                          # a pitched roof on about one in three
                top = walls.verts.new(((p[0][0] + p[1][0]) / 2, (p[0][1] + p[1][1]) / 2, h + scale * 1.3))
                walls.faces.new((vs[3], vs[2], top))
            for j in range(1 + int(h / (scale * 2.2))):            # windows up the block, slightly nearer than the wall
                for s in (-0.45, 0.45):
                    if hsh(i * 17 + j * 3 + s + seed) < 0.30:
                        continue
                    u = 0.5 + s * 0.9
                    wx, wy = lerp(p[0][0], p[1][0], u), lerp(p[0][1], p[1][1], u)
                    d = (radius - 0.6) / math.hypot(wx - cx, wy - cy)
                    wx, wy, wz, ws = cx + (wx - cx) * d, cy + (wy - cy) * d, scale * (1.2 + 2.0 * j), scale * 0.22
                    tx, ty = -math.sin(a) * ws, math.cos(a) * ws
                    wins.faces.new([wins.verts.new(q) for q in ((wx - tx, wy - ty, wz - ws), (wx + tx, wy + ty, wz - ws),
                                                               (wx + tx, wy + ty, wz + ws), (wx - tx, wy - ty, wz + ws))])
        self.mat = paint(k, color, 0.0, name + "_windows")
        self.color = color
        for bm, nm, m in ((walls, name + "_walls", paint(k, wall, 1.0, name + "_wall")), (wins, name + "_lights", self.mat)):
            me = bpy.data.meshes.new(nm)
            bm.to_mesh(me)
            bm.free()
            me.materials.append(m)
            ob = backdrop(kit._link(bpy.data.objects.new(nm, me)))
            setattr(self, "walls" if bm is walls else "lights", ob)
        self.wall = self.walls.data.materials[0]

    def set(self, u, color=None):
        repaint(self.mat, color or self.color, 1.3 * min(1.0, max(0.0, u)))


class World:
    def __init__(self, k, part=None, centre=(0.0, 0.0), air="night", rings=RINGS, stars=1700, seed=None):
        """part: the part's number (its hills are its own). centre: where the part's pictures are, on the floor.
        air: the sky's colours at the start. rings: ((radius, height, kind), ...), kind one of hills, peaks, dunes,
        flat; () for no far land at all (a part with its own)."""
        self.k, self.centre, self.rings, self.ring_mats, self.towns = k, centre, rings, [], []
        self.seed = seed = float(part or 1) * 1.7 if seed is None else seed
        self.start = air
        cx, cy = centre
        # the dome: the sky the camera sees. A sphere with a ramp of three colours by height.
        bm = bmesh.new()
        bmesh.ops.create_uvsphere(bm, u_segments=48, v_segments=24, radius=FAR + 6.0)
        me = bpy.data.meshes.new("dome")
        bm.to_mesh(me)
        bm.free()
        m = bpy.data.materials.new("world_dome")
        m.use_nodes = True
        nt = m.node_tree
        nt.nodes.clear()
        tc, sep, mr = nt.nodes.new("ShaderNodeTexCoord"), nt.nodes.new("ShaderNodeSeparateXYZ"), nt.nodes.new("ShaderNodeMapRange")
        ramp, em, out = nt.nodes.new("ShaderNodeValToRGB"), nt.nodes.new("ShaderNodeEmission"), nt.nodes.new("ShaderNodeOutputMaterial")
        mr.inputs["From Min"].default_value, mr.inputs["From Max"].default_value = 0.0, FAR + 6.0
        ramp.color_ramp.elements[0].position, ramp.color_ramp.elements[1].position = 0.02, 0.80
        ramp.color_ramp.elements.new(0.24)
        nt.links.new(tc.outputs["Object"], sep.inputs[0])
        nt.links.new(sep.outputs["Z"], mr.inputs["Value"])
        nt.links.new(mr.outputs[0], ramp.inputs["Fac"])
        nt.links.new(ramp.outputs["Color"], em.inputs["Color"])
        nt.links.new(em.outputs[0], out.inputs["Surface"])
        me.materials.append(m)
        self.ramp = ramp.color_ramp
        self.dome = backdrop(kit._link(bpy.data.objects.new("dome", me)))
        self.dome.location = (cx, cy, 0.0)
        # far land
        for j, (rad, high, kind) in enumerate(rings):
            bm = bmesh.new()
            n = 720
            low, top = [], []
            for i in range(n):
                a = 2.0 * math.pi * i / n
                low.append(bm.verts.new((cx + rad * math.cos(a), cy + rad * math.sin(a), -1.0)))
                top.append(bm.verts.new((cx + rad * math.cos(a), cy + rad * math.sin(a), high * _line(kind, a, seed + j * 3.1))))
            for i in range(n):
                bm.faces.new((low[i], low[(i + 1) % n], top[(i + 1) % n], top[i]))
            me = bpy.data.meshes.new(f"far{j}")
            bm.to_mesh(me)
            bm.free()
            mt = paint(k, (0.01, 0.01, 0.02), 1.0, f"world_far{j}")
            me.materials.append(mt)
            backdrop(kit._link(bpy.data.objects.new(f"far{j}", me)))
            self.ring_mats.append(mt)
        # stars: one mesh of small specks over the whole sphere (so the sky can turn), with a denser band across it
        bm = bmesh.new()
        tilt = Matrix.Rotation(math.radians(58.0), 4, "X") @ Matrix.Rotation(math.radians(25.0), 4, "Z")
        for i in range(stars):
            az = 2.0 * math.pi * hsh(i * 7 + seed)
            z = 2.0 * hsh(i * 11 + 3 + seed) - 1.0
            band = i % 5 < 2                                                # two in five lie near one great circle
            if band:
                z = 0.16 * (hsh(i * 19 + 1) + hsh(i * 23 + 2) + hsh(i * 29 + 4) - 1.5)
            r = math.sqrt(max(0.0, 1.0 - z * z))
            p = tilt @ Matrix.Translation((FAR * r * math.cos(az), FAR * r * math.sin(az), FAR * z))
            size = 0.15 + 0.36 * hsh(i * 13 + 5) ** 7 + 0.09 * hsh(i * 17 + 9)
            bmesh.ops.create_icosphere(bm, subdivisions=1, radius=size * (0.75 if band else 1.0), matrix=p)
        me = bpy.data.meshes.new("stars")
        bm.to_mesh(me)
        bm.free()
        self.star_mat = paint(k, (0.72, 0.80, 1.0), 1.1, "world_stars")
        me.materials.append(self.star_mat)
        self.stars = backdrop(kit._link(bpy.data.objects.new("stars", me)))
        self.stars.location = (cx, cy, 0.0)
        self.stars.rotation_mode = "AXIS_ANGLE"
        self._last = None
        self.now = air_now = globals()["air"](air)
        self.sky(1.0, 0.0)

    # ------------------------------------------------------------------ the sky, every frame
    def sky(self, night=1.0, dawn=0.0, air=None, stars=1.0):
        """Call in pose() in place of k.sky(night, dawn), with the same two numbers: the light on the picture stays
        the kit's own. night 0 is black (indoors, or nowhere). dawn 0..1 carries the air toward "dawn". air: a name or
        world.mix(...) to change this scene's sky; left out, it is the air the World was made with."""
        self.k.sky(night, dawn)                                              # the light, exactly as before
        a = globals()["air"](self.start if air is None else air)
        key = (round(night, 3), round(dawn, 3), round(stars, 3), tuple(round(c, 4) for col in a for c in col))
        if key == self._last:
            return
        self._last = key
        a = mix(mix("black", a, night), "dawn", dawn) if dawn > 0.0 else mix("black", a, night)
        self.now = a
        for el, col in zip(sorted(self.ramp.elements, key=lambda e: e.position), a):
            el.color = (*col, 1.0)
        hz = a[0]
        near = lerp(tuple(c * 0.20 for c in hz), (0.050, 0.030, 0.034), dawn)   # the nearest ring is the darkest
        for j, m in enumerate(self.ring_mats):
            u = (j + 1.0) / (len(self.ring_mats) + 0.35)                     # the farther ring is nearer the sky's colour
            repaint(m, lerp(near, tuple(c * 0.86 for c in hz), u ** 0.9))
        repaint(self.star_mat, strength=1.1 * night * stars * max(0.0, 1.0 - dawn * 1.7))
        for t in self.towns:
            repaint(t.wall, self.tone((0.0, 0.0, 0.0), t.depth))

    def tone(self, color, depth):
        """A colour as it looks at a distance: depth 0 is the colour itself, 1 is the horizon's own colour. Paint
        every backdrop layer through this, deeper for farther, so the layers step back into the air."""
        return lerp(color, tuple(c * 0.86 for c in self.now[0]), min(1.0, max(0.0, depth)))

    def turn(self, degrees):
        """Turn the whole sky about its pole (which stands over the far horizon in front of the usual camera).
        One hour of night is 15 degrees."""
        self.stars.rotation_axis_angle = (math.radians(degrees), 0.0, math.cos(math.radians(48.0)), math.sin(math.radians(48.0)))

    def town(self, name, az=(60.0, 120.0), radius=75.0, n=46, color=(1.0, 0.62, 0.30), depth=0.45, seed=0.0):
        """A far town across a stretch of the horizon. az: compass angles in degrees (90 is straight ahead, along +Y;
        0 is to the right). Returns a Town; call .set(u) in pose() to light its windows (it starts dark)."""
        t = Town(self.k, name, self.centre, az, radius, n, color, self.tone((0.0, 0.0, 0.0), depth), self.seed + seed)
        t.depth = depth
        self.towns.append(t)
        return t

    def star_points(self, n, seed=0.0, az=(60.0, 120.0), el=(18.0, 55.0)):
        """n fixed places on the sky (world coordinates), inside a window of compass angle and height above the
        horizon, for a part that draws something among the stars."""
        out = []
        for i in range(n):
            a = math.radians(lerp(az[0], az[1], hsh(i * 3 + seed)))
            e = math.radians(lerp(el[0], el[1], hsh(i * 5 + 1 + seed)))
            d = FAR - 8.0
            out.append((self.centre[0] + d * math.cos(e) * math.cos(a), self.centre[1] + d * math.cos(e) * math.sin(a), d * math.sin(e)))
        return out
