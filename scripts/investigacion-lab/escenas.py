"""
NEOGEN RESEARCH, EXPLORATION SCENES (31 December 2026). Review only.

  Blender -b --factory-startup --python-exit-code 1 -P escenas.py -- \
      --scene wall --tile 0 --out x.png [--width 960] [--samples 48]

Everything here is a SCHEMATIC SCULPTURE, never a measured structure: a bead is
one amino acid, seven columns are a receptor, a rope of three strands is a
fibre. The one rule the pictures keep is that THE PEPTIDE IS ALWAYS COBALT.
Light and stone come from the approved photography kit (`scripts/photo`), which
is read and never written.
"""
import math, os, random, sys
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
PHOTO = os.path.join(HERE, "..", "photo")
sys.path.insert(0, PHOTO)
sys.argv += ["--label", "x"]
_kit = open(os.path.join(PHOTO, "shoot.py")).read().split("# ---- the three sets")[0]
exec(compile(_kit.replace("os.path.dirname(os.path.abspath(__file__))", repr(PHOTO)), "kit", "exec"))
_st = open(os.path.join(PHOTO, "scenes/studio.py")).read()
_mat = _st.split("# ---- materials")[1].split("def letters")[0]
import bmesh, numpy as np  # noqa
from mathutils import Matrix, Quaternion, noise as mnoise  # noqa
exec(compile("# " + _mat, "materials", "exec"))
rad = math.radians
V3 = Vector
SCENE = flag("--scene"); TILE = int(flag("--tile", -1)); VAR = flag("--var", "")
FRAME = {"aspect": (4, 3), "exposure": 0.0, "crop": None}

def sun(to, power, tone=(1, 0.86, 0.67), angle=1.0):
    d = bpy.data.lights.new("Sun", "SUN"); d.energy, d.color, d.angle = power, tone, rad(angle)
    ob = bpy.data.objects.new("Sun", d); scene.collection.objects.link(ob)
    ob.rotation_euler = V3(to).to_track_quat("-Z", "Y").to_euler(); return ob

def ortho(scale, at, look):
    cam = camera(at, look, 100, look, 40); k = cam.data
    k.type, k.sensor_fit, k.ortho_scale = "ORTHO", "HORIZONTAL", scale; k.dof.use_dof = False
    return cam

def frame(width, height, seen, pitch, x=0.0):
    """Orthographic, level sides. `seen` is the height whose centre sits at z; any extra height goes ABOVE it, so one picture crops to a desktop (bottom part) or a phone (all of it)."""
    FRAME["aspect"] = (width, height); t = rad(pitch); up = V3((0, math.sin(t), math.cos(t))); look = V3((x, 0, seen[1])) + up * (height - seen[0]) / 2
    return ortho(width, look + V3((0, -70 * math.cos(t), 70 * math.sin(t))), look)

# ---- materials ---------------------------------------------------------------

def ceramic(name, colour, rough=0.28, coat=0.6, speck=0.0):
    """Glazed clay: a deep body colour under a clear coat, never quite even."""
    n = Nodes(name)
    c = n.noise(1.1, "Object", detail=5, rough=0.6); g = n.noise(18, "Object", detail=4)
    a, b_ = tuple(x * 0.72 for x in colour), tuple(min(1, x * 1.18) for x in colour)
    tone = n.add("MixRGB", {0: n.range(c, 0, 1, 0.32, 0.68), 1: (*a, 1), 2: (*b_, 1)}).outputs[0]
    b = n.add("BsdfPrincipled", {"Base Color": tone, "Roughness": n.range(c, rough - 0.05, rough + 0.08, 0.3, 0.7),
        "Coat Weight": coat, "Coat Roughness": 0.12, "Normal": n.bump(g, 0.012)})
    return n.surface(b.outputs[0])

COBALT = lambda: ceramic("Cobalt", (0.012, 0.055, 0.56), 0.30, 0.55)
PLASTER = lambda: surface("Plaster", (0.78, 0.745, 0.685), 0.86, 0.05, 6, clouds=0.04)
LIME = lambda: surface("Lime wall", (0.66, 0.585, 0.475), 0.92, 0.15, 0.9, clouds=0.06)
CHALK = lambda: surface("Chalk", (0.83, 0.81, 0.765), 0.82, 0.04, 8, clouds=0.03)
BASALT = lambda: surface("Basalt", (0.030, 0.032, 0.037), 0.62, 0.10, 5, pits=0.7, clouds=0.25)
STONE = lambda: travertine("Travertine", (0.56, 0.455, 0.325))
COPPER = lambda: metal("Copper", (0.72, 0.30, 0.15), 0.22, (0.5, 30, 30), 0.003)
CLAY = lambda: surface("Clay", (0.42, 0.20, 0.115), 0.82, 0.07, 5, clouds=0.1)
def pigment(name, colour):
    n = Nodes(name); cloud = n.noise((0.5, 0.5, 0.9), "Object", detail=7, rough=0.62)
    a, c = tuple(x * 0.66 for x in colour), tuple(min(1, x * 1.1 + 0.01) for x in colour)
    tone = n.add("MixRGB", {0: n.range(cloud, 0, 1, 0.34, 0.66), 1: (*a, 1), 2: (*c, 1)}).outputs[0]
    b = n.add("BsdfPrincipled", {"Base Color": tone, "Roughness": 0.92, "Specular IOR Level": 0.18, "Normal": n.bump(n.noise(26, "Object", detail=4), 0.05)})
    return n.surface(b.outputs[0])

# ---- sculptures --------------------------------------------------------------

_ball = None
def ball(at, r, material, squash=1.0):
    global _ball
    if _ball is None:
        bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=40, radius=1); _ball = bpy.context.object.data
        _ball.shade_smooth(); bpy.data.objects.remove(bpy.context.object)
    me = _ball.copy(); me.materials.clear(); me.materials.append(material)
    ob = bpy.data.objects.new("Bead", me); scene.collection.objects.link(ob); ob.location, ob.scale = at, (r, r, r * squash); return ob

def tube(points, r, material, closed=False, name="Tube", taper=None, smooth=True):
    c = bpy.data.curves.new(name, "CURVE"); c.dimensions = "3D"; c.bevel_depth, c.bevel_resolution, c.use_fill_caps = r, 10, True
    s = c.splines.new("NURBS" if smooth else "POLY"); s.points.add(len(points) - 1)
    for p, q in zip(s.points, points): p.co = (*q, 1)
    if taper:
        for p, t in zip(s.points, taper): p.radius = t
    s.use_cyclic_u = closed
    if smooth: s.order_u, s.use_endpoint_u, s.resolution_u = 4, not closed, 8
    ob = bpy.data.objects.new(name, c); scene.collection.objects.link(ob); c.materials.append(material); return ob

def along(path, step):
    """Equal steps along a polyline."""
    out, left = [V3(path[0])], step
    for a, b in zip(path, path[1:]):
        a, b = V3(a), V3(b); d = (b - a).length; t = 0
        while d - t >= left: t += left; out.append(a.lerp(b, t / d)); left = step
        left -= d - t
    return out

def smooth(points, n=24):
    """Catmull-Rom through the points."""
    p = [V3(points[0])] + [V3(q) for q in points] + [V3(points[-1])]; out = []
    for a, b, c, d in zip(p, p[1:], p[2:], p[3:]):
        for i in range(n):
            t = i / n; out.append(0.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return out + [p[-1]]

def chain(path, r, material, link=None, others=None, n=None, gap=1.72):
    """Beads on a thread: one bead, one amino acid."""
    at = along(path, r * gap)[:n]
    for a, b in zip(at, at[1:]): tube([a, b], r * 0.34, link or material, smooth=False, name="Link")
    for i, p in enumerate(at): ball(p, r, (others or {}).get(i, material))
    return at

def helix(a, b, radius, turns, n=200, phase=0.0):
    a, b = V3(a), V3(b); ax = (b - a).normalized(); u = ax.orthogonal().normalized(); w = ax.cross(u)
    return [a.lerp(b, i / n) + (u * math.cos(phase + turns * 2 * math.pi * i / n) + w * math.sin(phase + turns * 2 * math.pi * i / n)) * radius for i in range(n + 1)]

def receptor(at, material, scale=1.0, seed=1, ligand=None, ring=1.02, height=3.3):
    """Seven columns round a hollow, joined in turn above and below."""
    rnd = random.Random(seed); at = V3(at); tops, feet = [], []
    for k in range(7):
        t = 2 * math.pi * k / 7 + 0.3; lean = rnd.uniform(-0.16, 0.16)
        foot = V3((math.cos(t) * ring * 0.92, math.sin(t) * ring * 0.92, 0)); top = V3((math.cos(t + lean) * ring * 1.22, math.sin(t + lean) * ring * 1.22, height * rnd.uniform(0.84, 1.05)))
        tube([at + foot * scale, at + (foot.lerp(top, .5) + V3((math.cos(t), math.sin(t), 0)) * 0.07) * scale, at + top * scale], 0.40 * scale, material, smooth=True, name="Column")
        ball(at + top * scale, 0.40 * scale, material); tops.append(top); feet.append(foot)
    for k in range(0, 6, 2):
        a, b = tops[k + 1], tops[(k + 2) % 7]; m = a.lerp(b, .5) + V3((0, 0, 0.72)); tube([at + a * scale, at + (a + V3((0, 0, .5))) * scale, at + m * scale, at + (b + V3((0, 0, .5))) * scale, at + b * scale], 0.12 * scale, material, name="Loop")
    if ligand:
        path = helix(at + V3((0.1, 0, 1.15)) * scale, at + V3((-0.15, 0.1, height + 2.5)) * scale, 0.36 * scale, 3.1)
        return chain(path, 0.235 * scale, ligand)

def protein(at, r_total, bead, material, seed=3, accents=None, n=520):
    """One very long thread folded on itself until it is solid: a self-avoiding walk, packed and relaxed."""
    rng = np.random.default_rng(seed); step = bead * 1.66; P = [np.zeros(3)]; d = rng.normal(size=3); d /= np.linalg.norm(d)
    for _ in range(n - 1):   # a worm that turns back when it leaves the ball
        for _t in range(60):
            q = d + rng.normal(0, .42 + _t * .03, 3); q /= np.linalg.norm(q); p = P[-1] + q * step; rr = np.linalg.norm(p * np.array([.94, 1.05, 1.06])); A = np.array(P[-min(len(P), 2000):-1]) if len(P) > 1 else None
            if rr < r_total and (A is None or len(A) == 0 or np.min(np.linalg.norm(A - p, axis=1)) > bead * 1.45): break
        d = q; P.append(p if rr < r_total * 1.03 else P[-1] * .96)
    P = np.array(P)
    for _ in range(160):   # push overlaps apart, hold the thread, keep the ball
        D = P[:, None] - P[None]; L_ = np.linalg.norm(D, axis=2) + np.eye(len(P)); over = np.clip(bead * 1.98 - L_, 0, None); np.fill_diagonal(over, 0)
        for o_ in (1,): i = np.arange(len(P) - 1); over[i, i + 1] = over[i + 1, i] = 0
        P += (D / L_[..., None] * over[..., None]).sum(1) * .28
        for _k in range(3): v = P[1:] - P[:-1]; l = np.linalg.norm(v, axis=1, keepdims=True); c_ = v / l * (l - step) * .25; P[:-1] += c_; P[1:] -= c_
        P *= .9985
    P = [V3(p) + V3(at) for p in P]
    for a, b in zip(P, P[1:]): tube([a, b], bead * 0.42, material, smooth=False, name="Link")
    for i, p in enumerate(P): ball(p, bead, (accents or {}).get(i, material))
    return len(P)

def rope(a, b, r, twist, material, strands=3, thick=0.30):
    for s in range(strands): tube(helix(a, b, r, twist, 160, 2 * math.pi * s / strands), r * (1 + thick) * 0.86, material, name="Strand")

def plinth(x0, x1, z, material, y=0.0, depth=4.4, base=0.0): return block("Plinth", ((x0 + x1) / 2, y + depth / 2 - 2.0, (z + base) / 2), (x1 - x0, depth, z - base), material, 0.035)

def mitochondrion(at, w, h, shell, fold, d=1.0):
    """A cell's power house cut lengthways: one outer wall, one inner wall folded many times."""
    def stadium(w_, h_, n=90):
        r = h_ / 2; out = []
        for i in range(n): t = -math.pi / 2 + math.pi * i / n; out.append((w_ / 2 - r + r * math.cos(t), r * math.sin(t)))
        for i in range(n): t = math.pi / 2 + math.pi * i / n; out.append((-w_ / 2 + r + r * math.cos(t), r * math.sin(t)))
        return out
    def wall(pts, thick, depth, m, name):
        c = bpy.data.curves.new(name, "CURVE"); c.dimensions = "3D"; s = c.splines.new("NURBS"); s.points.add(len(pts) - 1)
        for p, (x, z) in zip(s.points, pts): p.co = (x, 0, z, 1)
        s.use_cyclic_u, s.order_u, s.resolution_u = True, 4, 6; c.bevel_depth, c.bevel_resolution, c.extrude = thick, 8, 0
        ob = bpy.data.objects.new(name, c); scene.collection.objects.link(ob); c.materials.append(m)
        bpy.context.view_layer.objects.active = ob; ob.select_set(True); bpy.ops.object.convert(target="MESH")
        ob.select_set(False); ob.scale = (1, depth / thick / 2, 1); ob.location = at; return ob
    wall(stadium(w, h), 0.17, d, shell, "Outer")
    W2, H2 = w - 0.95, h - 0.95; r = H2 / 2; rnd = random.Random(11); N, g = 6, (W2 - 1.0) / 6; f = 0.20
    def edge(x): e = max(0, abs(x) - (W2 / 2 - r)); return math.sqrt(max(0.02, r * r - e * e))
    def finger(x, side, tip): y0 = edge(x) * side; lean = rnd.uniform(-.10, .10); return [(x - side * (f + .16), y0 * .985), (x - side * f, y0 * .74), (x - side * f + lean * .5, y0 * .2), (x - side * f + lean, tip + side * .12), (x + lean, tip - side * .10), (x + side * f + lean, tip + side * .12), (x + side * f + lean * .5, y0 * .2), (x + side * f, y0 * .74), (x + side * (f + .16), y0 * .985)]
    pts = []
    for i in range(N): x = -W2 / 2 + .5 + g * (i + .5); pts += [(2 * 0 + q[0], q[1]) for q in finger(x, 1, -edge(x) * rnd.uniform(.28, .66))][:: 1]
    pts = []
    for i in range(N): x = -W2 / 2 + .5 + g * (i + .5); F = finger(x, 1, -edge(x) * rnd.uniform(.30, .66)); pts += sorted(F[:4], key=lambda q: -q[1]) + [F[4]] + sorted(F[5:], key=lambda q: q[1])
    pts += [(W2 / 2 - .10, r * .42), (W2 / 2, 0), (W2 / 2 - .10, -r * .42)]
    for i in reversed(range(N - 1)): x = -W2 / 2 + .5 + g * (i + 1); F = finger(x, -1, edge(x) * rnd.uniform(.30, .62)); pts += sorted(F[:4], key=lambda q: q[1]) + [F[4]] + sorted(F[5:], key=lambda q: -q[1])
    pts += [(-W2 / 2 + .10, -r * .42), (-W2 / 2, 0), (-W2 / 2 + .10, r * .42)]
    wall(pts, 0.085, d * 0.8, fold, "Folds")

def synapse(at, material, bead):
    at = V3(at); rnd = random.Random(8)
    def bulb(c, r, up): 
        ob = ball(c, r, material, 0.86); tube([c + V3((0, 0, r * .35)), c + V3((0.02, 0, r * .9)), c + V3((0.12, 0, r * 1.35)), c + V3((0.5, 0, r * 2.2)), c + V3((1.3, .1, r * 4.5)), c + V3((1.7, .1, r * 11)), c + V3((1.2, .1, r * 20))], r * 0.30, material, name="Axon", taper=[3.0, 2.3, 1.35, 1.0, 0.95, 0.9, 0.85]); return ob
    bulb(at + V3((0, 0, 1.55)), 1.55, 1); ball(at + V3((0.05, 0, -1.85)), 1.72, material, 0.62)
    for _ in range(26):
        t, q = rnd.uniform(0, 6.28), rnd.uniform(0, 1) ** .6 * 1.05; ball(at + V3((math.cos(t) * q, math.sin(t) * q * .8 - .2, -0.28 + rnd.uniform(-.27, .27))), 0.115, bead)

def guard(at, r, material, bead):
    """A cell reaching round what it has found: a body and arms that close on a peptide."""
    at = V3(at); m = bpy.data.metaballs.new("Cell"); m.resolution = m.render_resolution = 0.06; m.threshold = 0.35
    ob = bpy.data.objects.new("Cell", m); scene.collection.objects.link(ob); ob.location = at
    def e(p, q): x = m.elements.new(); x.co, x.radius, x.stiffness = p, q, 2.2
    def arm(pts, r0, r1):
        P = smooth([V3(p) for p in pts], 16)
        for i, p in enumerate(P): t = i / (len(P) - 1); e(p, r0 + (r1 - r0) * t ** .8)
    e((1.2, .3, .1), r * 1.55); e((2.0, .3, -.5), r * 1.2); e((.7, .3, -.75), r * 1.1)
    arm(((.9, .1, .9), (-.5, -.1, 2.35), (-2.3, -.3, 2.45), (-3.55, -.4, 1.35)), r * .95, r * .42)
    arm(((.6, .1, -.9), (-.9, -.1, -2.0), (-2.6, -.3, -1.9), (-3.7, -.4, -.75)), r * .95, r * .40)
    arm(((2.2, .4, .6), (3.3, .6, 1.7), (3.7, .7, 3.1)), r * .8, r * .30)
    arm(((2.3, .4, -.7), (3.7, .5, -1.0), (4.5, .5, -2.3)), r * .8, r * .34)
    bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg)); me.materials.clear(); me.materials.append(material); me.shade_smooth()
    o2 = bpy.data.objects.new("CellMesh", me); scene.collection.objects.link(o2); o2.location = at; bpy.data.objects.remove(ob)
    sub = o2.modifiers.new("S", "SMOOTH"); sub.factor, sub.iterations = 0.6, 20
    chain(smooth([at + V3(p) for p in ((-3.0, -.5, .55), (-2.35, -.6, .95), (-1.75, -.55, .35), (-2.25, -.5, -.35), (-1.55, -.5, -.85), (-.85, -.5, -.25))]), 0.27, bead)

# ---- A. THE WALL: six bays of one long room, in one low sun ------------------

BAY, BAYS = 16.0, 6
_softbox = softbox
def softbox(*a, **k):
    ob = _softbox(*a, **k)
    for o in [ob] if ob is not None else [x for x in bpy.data.objects if x.name.startswith(a[0])]: o.visible_shadow = False
    return ob
def wall():
    W = BAY * BAYS
    block("Wall", (W / 2, 8.5, 20), (W + 120, 0.4, 70), LIME(), 0.01); block("Floor", (W / 2, 0, -0.5), (W + 120, 26, 1), LIME(), 0.01)
    plaster, cobalt, chalk, stone, basalt = PLASTER(), COBALT(), CHALK(), STONE(), BASALT()
    o = lambda k, x: BAY * k + x
    # 0 · the entrance: one peptide laid over a stone
    plinth(o(0, 8.6), o(0, 14.4), 3.1, stone); z = 3.1 + 0.36
    chain(smooth([(o(0, 6.0), -2.9, .36), (o(0, 7.3), -2.95, .36), (o(0, 8.25), -2.75, .4), (o(0, 8.9), -2.52, 1.7), (o(0, 9.4), -2.3, 3.0), (o(0, 9.9), -1.2, z), (o(0, 10.9), 0.3, z), (o(0, 12.1), -0.5, z), (o(0, 12.3), -1.4, z), (o(0, 13.3), -1.5, z), (o(0, 13.7), -0.2, z)]), 0.36, cobalt)
    # 1 · metabolism: three receptors, one peptide
    plinth(o(1, 2.6), o(1, 13.4), 1.2, chalk, depth=5)
    for k, x in enumerate((4.6, 8.0, 11.4)): receptor((o(1, x), 0.2, 1.2), plaster, 1.0, seed=k + 2, ligand=cobalt if k == 1 else None)
    # 2 · tissue and repair: collagen
    plinth(o(2, 3.2), o(2, 6.0), 4.4, pigment("Terracotta", (0.40, 0.19, 0.105))); plinth(o(2, 10.4), o(2, 13.2), 2.5, stone)
    for k, (dy, dz) in enumerate(((-.9, 0), (0.1, .05), (1.1, 0), (-.4, .86), (0.6, .9))): rope((o(2, 2.0), dy, 4.95 + dz + .18), (o(2, 14.6), dy + .1, 2.5 + dz + .2), 0.25, 9, chalk if k % 2 else plaster)
    chain(smooth([(o(2, 6.6), -2.6, .30), (o(2, 7.5), -2.9, .30), (o(2, 8.6), -2.5, .30), (o(2, 9.5), -2.85, .30)]), 0.30, cobalt)
    # 3 · nervous and endocrine: the gap a signal crosses
    plinth(o(3, 5.4), o(3, 10.6), 1.5, basalt); synapse((o(3, 8.0), 0.2, 4.45), plaster, cobalt)
    # 4 · immunity: a cell that reads what touches it
    plinth(o(4, 4.9), o(4, 11.1), 0.9, chalk); guard((o(4, 7.8), 0.2, 3.75), 1.5, plaster, cobalt)
    # 5 · the cell inside: a mitochondrion, cut
    plinth(o(5, 2.6), o(5, 13.4), 1.3, stone); mitochondrion((o(5, 8.0), 0.0, 3.72), 10.2, 4.6, plaster, chalk, 1.5)
    chain(smooth([(o(5, 3.0), -2.9, .3), (o(5, 4.0), -2.7, .3), (o(5, 4.9), -3.0, .3)]), 0.30, cobalt)
    d = V3((0.60, 0.62, -0.46)).normalized(); sun(d, 4.9); mid = V3((BAY * (TILE + .5), 0, 5))
    side = V3((d.y, -d.x, 0)).normalized()   # tall windows out of the picture: each jamb's shadow falls BEHIND the object, never on it
    for k, w in enumerate((3.4, 2.6, 4.0, 3.2, 3.6, 2.4, 3.0)):
        x = BAY * k - 0.9; at = V3((x, 0, 5)) - d * 60; black("Jamb", at, at + d, (w, 160))
    mid = V3((W / 2, 0, 5)); softbox("Sky", mid + V3((0, -32, 15)), mid, (W + 90, 22), 1.5, (0.92, 0.96, 1), 0.12); room(0.19, (0.93, 0.96, 1))   # one sky for the whole room, so no seam between bays
    frame(BAY, 25, (14, 5.25), 9, BAY * (TILE + .5))

# ---- A. RETA: one peptide, three receptors, and a lamp -----------------------

def tres():
    """--var sun | 0 | 1 | 2: daylight, or the lamp on one receptor."""
    wall_, plaster, cobalt = LIME(), PLASTER(), COBALT()
    block("Wall", (0, 7.0, 20), (120, 0.4, 70), wall_, 0.01); block("Floor", (0, 0, -0.5), (120, 26, 1), wall_, 0.01)
    plinth(-8.3, 8.3, 1.0, CHALK(), depth=5.0); X = (-5.2, 0, 5.2)
    for k, x in enumerate(X): receptor((x, 0.3, 1.0), plaster, 1.15, seed=(2, 6, 4)[k], ligand=cobalt)
    if VAR == "sun":
        d = V3((0.60, 0.62, -0.46)).normalized(); sun(d, 4.9)
        for x, w in ((-7.2, 3.3), (5.4, 2.6), (-26, 7)): at = V3((x, 0, 5)) - d * 60; black("Jamb", at, at + d, (w, 160))
        softbox("Sky", (-12, -30, 18), (0, 0, 4), (26, 20), 2.3, (0.92, 0.96, 1)); room(0.19, (0.93, 0.96, 1))
    else:
        x = X[int(VAR)]; softbox("Lamp", (x - 6.5, -11, 15), (x, 0.3, 4.0), (1.5, 1.5), 900, (1, 0.90, 0.76), 0.3)
        s0 = V3((x - 6.5, -11, 15)); f = (V3((x, 0.3, 3.9)) - s0).normalized(); rt = f.cross(V3((0, 0, 1))).normalized(); up = rt.cross(f); g = s0 + f * 5; span = 5 / (V3((x, .3, 4.2)) - s0).length
        for v, half in ((rt, 2.25), (up, 4.3)):
            for sign in (-1, 1): at = g + v * sign * (half * span + 40.0); c = card("Door", at, at - f, (80, 80), vial.plain("Door", (0, 0, 0), 1)); c.visible_glossy = c.visible_transmission = False
        softbox("Dusk", (-14, -26, 14), (0, 0, 4), (24, 20), 1.0, (0.66, 0.77, 1)); room(0.06, (0.64, 0.75, 1))
    frame(27, 27, (16.9, 7.5), 9)

# ---- A. THE VISIT: six stops on one table ------------------------------------

def visita():
    wall_ = LIME(); k = TILE; cobalt, chalk, clay, copper, plaster = COBALT(), CHALK(), CLAY(), COPPER(), PLASTER()
    block("Wall", (0, 7.5, 20), (120, 0.4, 70), wall_, 0.01); block("Table", (0, 0, -1.0), (120, 9, 2), STONE(), 0.05); S = 1.15; y = -0.6
    if k == 0: ball((0, y, S), S, cobalt)
    if k in (1, 2):   # Gly-His-Lys, then the same with the first piece changed
        first = ceramic("Changed", (0.60, 0.17, 0.07), 0.34, 0.5) if k == 2 else cobalt
        P = [(-2.55, y, S), (0, y - .25, S), (2.55, y, S)]
        for a, b in zip(P, P[1:]): tube([a, b], S * .3, cobalt, smooth=False)
        for p, m in zip(P, (first, cobalt, cobalt)): ball(p, S, m)
    if k == 3:
        r = 0.44; chain(smooth([(-7.0, -2.6, r), (-4.9, -2.9, r), (-3.6, -1.4, r), (-4.6, 0.3, r), (-2.6, 1.2, r), (-0.7, -0.4, r), (-0.9, -2.5, r), (1.2, -3.1, r), (2.6, -1.3, r), (1.9, 0.7, r), (3.9, 1.3, r), (5.3, -0.5, r), (4.9, -2.5, r), (7.0, -2.7, r)]), r, cobalt)
    if k == 4:
        r = 0.27; print("beads", protein((1.9, 1.0, 2.75), 2.75, r, chalk)); chain(smooth([(-6.3, -2.2, r), (-5.0, -2.6, r), (-4.1, -1.3, r), (-4.9, 0.0, r), (-3.4, 0.4, r), (-2.6, -1.2, r), (-3.0, -2.5, r)]), r, cobalt)
    if k == 5: receptor((0, 0.2, 0), plaster, 1.28, seed=6, ligand=cobalt)
    sun(V3((0.62, 0.60, -0.50)).normalized(), 4.9); softbox("Sky", (-12, -30, 18), (0, 0, 3), (26, 20), 2.5, (0.92, 0.96, 1)); room(0.2, (0.93, 0.96, 1))
    frame(17.5, 21, (11.67, 2.7), 14)

exec(open(os.path.join(HERE, "instrumento.py")).read()) if os.path.exists(os.path.join(HERE, "instrumento.py")) else None
SHEET0 = flag("--sheet", "")
exec(open(os.path.join(HERE, "mezcla.py")).read()) if os.path.exists(os.path.join(HERE, "mezcla.py")) else None
globals()[SCENE]()

r = scene.render; r.engine = "CYCLES"; a, b = FRAME["aspect"]
r.resolution_x, r.resolution_y, r.resolution_percentage = WIDTH, int(WIDTH * b / a), 100
r.image_settings.file_format, r.image_settings.color_depth = "PNG", "8"; r.filepath = OUT
prefs = bpy.context.preferences.addons["cycles"].preferences; prefs.compute_device_type = "METAL"; prefs.get_devices()
for d in prefs.devices: d.use = d.type == "METAL"
c = scene.cycles; c.device = "GPU"; c.samples, c.adaptive_threshold = SAMPLES, 0.012
c.max_bounces, c.diffuse_bounces, c.glossy_bounces = 10, 5, 4; c.use_denoising, c.denoiser = True, "OPENIMAGEDENOISE"
c.denoising_input_passes, c.denoising_prefilter = "RGB_ALBEDO_NORMAL", "ACCURATE"
scene.view_settings.view_transform = "Khronos PBR Neutral"; scene.view_settings.exposure = FRAME["exposure"]
bpy.ops.render.render(write_still=True)
