"""
NEW SETS for the approved vial. An extension of scripts/photo, which is read and
never written: `shoot.py`'s kit (lamps, flags, sweep, camera), `vial.py` and
`box.py` are used as they are.

  Blender -b --factory-startup --python-exit-code 1 -P studio.py -- \
      --shot hero_wall --out x.png [--width 700] [--samples 48] [--label id]
      [--pass white|black|uv]   # for relabel.py
"""
import math, os, random, sys
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "../../../../.."))
PHOTO = os.path.join(ROOT, "scripts/photo")
sys.path.insert(0, PHOTO)
if "--label" not in sys.argv: sys.argv += ["--label", "reta--60-mg"]
_kit = open(os.path.join(PHOTO, "shoot.py")).read().split("# ---- the three sets")[0]
exec(compile(_kit.replace("os.path.dirname(os.path.abspath(__file__))", repr(PHOTO)), "shoot-kit", "exec"))
import bmesh, numpy as np  # noqa
from mathutils import Matrix  # noqa

LABELS = os.path.join(ROOT, "3d assets/photo/catalogue/labels")
L = lambda i: os.path.join(LABELS, i + ".png")
LAYER = flag("--layer")  # wall | vial: the two halves of a hero
SHOT, PASS, MAIN = flag("--shot"), flag("--pass"), flag("--label")
WIDE = bpy.data.fonts.load(os.path.join(HERE, "display-wide.ttf"))
FONT = bpy.data.fonts.load(os.path.join(HERE, "display.ttf"))
CAP = 0.70  # cap height of the face, in em
FRAME = {"aspect": (4, 5), "alpha": False, "exposure": 0.0}
rad = math.radians

# ---- a vial at any angle, its liquid level with the world --------------------

def inner_radius(z):
    if z < 1.6 or z > 28.6: return 0
    if z < 25: return vial.R_IN
    return vial.R_IN + (vial.BORE - vial.R_IN) * min(1, (z - 25) / 3.2)

def pose(i, at, yaw=0, tilt=0, roll=0, contents="liquid", seed=1):
    """`tilt` leans it to the right in the picture, `roll` toward the camera."""
    if not tilt and not roll:
        ob = vial.build(L(i), contents, seed); ob.location = at; ob.rotation_euler = (0, 0, rad(yaw)); return ob
    ob = vial.build(L(i), "empty", seed)
    R = Matrix.Rotation(rad(tilt), 3, "Y") @ Matrix.Rotation(rad(roll), 3, "X") @ Matrix.Rotation(rad(yaw), 3, "Z")
    # Lean about the middle, so `at` is where the vial's centre is.
    ob.matrix_world = Matrix.Translation(Vector(at)) @ R.to_4x4() @ Matrix.Translation((0, 0, -1.94))
    up = R.transposed() @ Vector((0, 0, 1))
    g = np.random.default_rng(1); p = g.uniform((-8, -8, 1.6), (8, 8, 28.6), (60000, 3))
    p = p[np.hypot(p[:, 0], p[:, 1]) < np.vectorize(inner_radius)(p[:, 2])]
    want = (p[:, 2] < 17).mean()
    level = float(np.quantile(p @ np.array(up), want)) * MM
    inside = next(c for c in ob.children if c.name.startswith("Glass inside"))
    tint = (0.42, 0.72, 0.95) if contents == "blue" else (1, 1, 1)
    inside.data.materials.append(vial.interface("Tilted glass to liquid", 1.333 / 1.5, tint))
    inside.data.materials.append(vial.interface("Tilted surface", 1.333, tint))
    bm = bmesh.new(); bm.from_mesh(inside.data)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    cut = bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=up * level, plane_no=up, dist=1e-6)
    ring = [e for e in cut["geom_cut"] if isinstance(e, bmesh.types.BMEdge)]
    wet = [f for f in bm.faces if f.calc_center_median().dot(up) < level]
    for f in wet: f.material_index = 1
    bmesh.ops.reverse_faces(bm, faces=wet)
    top = [f for f in bmesh.ops.triangle_fill(bm, edges=ring, use_beauty=True, normal=up)["geom"] if isinstance(f, bmesh.types.BMFace)]
    for f in top:
        f.normal_update(); f.material_index = 2; f.smooth = False
        if f.normal.dot(up) < 0: f.normal_flip()
    bmesh.ops.split_edges(bm, edges=ring)
    bm.to_mesh(inside.data); bm.free()
    return ob

# ---- materials ---------------------------------------------------------------

def metal(name, colour, rough=0.3, lines=(0.4, 60, 60), depth=0.004, patina=None):
    n = Nodes(name)
    s = n.noise(lines, "Object", detail=6, rough=0.7); m = n.noise(0.5, "Object", detail=4)
    base = (*colour, 1)
    r = n.math("ADD", n.range(s, rough - 0.08, rough + 0.1, 0.3, 0.7), n.range(m, -0.04, 0.06, 0.3, 0.7))
    b = n.add("BsdfPrincipled", {"Base Color": base, "Metallic": 1.0, "Roughness": r, "Normal": n.bump(s, depth)})
    if not patina: return n.surface(b.outputs[0])
    edge = n.math("ADD", n.noise(0.42, "Object", detail=9, rough=0.68), n.math("MULTIPLY", n.noise(5, "Object", detail=6), 0.12))
    crust = n.noise(9, "Object", detail=8, rough=0.7)
    tone = n.add("MixRGB", {0: n.range(crust, 0, 1, 0.35, 0.65), 1: (*(c * 0.55 for c in patina), 1), 2: (*patina, 1)}).outputs[0]
    v = n.add("BsdfPrincipled", {"Base Color": tone, "Roughness": 0.85, "Normal": n.bump(crust, 0.12)})
    return n.surface(n.add("MixShader", {0: n.range(edge, 0, 1, 0.60, 0.68), 1: b.outputs[0], 2: v.outputs[0]}).outputs[0])

def travertine(name, colour):
    """Cut stone: soft beds running across it, open pores that follow them."""
    n = Nodes(name)
    push = n.add("TexNoise", {"Vector": n.coords((0.25, 0.25, 0.5), "Object"), "Scale": 1.0, "Detail": 5.0})
    where = n.add("VectorMath", {0: n.coords((0.12, 0.12, 2.6), "Object"), 1: push.outputs[1]}, operation="ADD").outputs[0]
    bed = n.add("TexNoise", {"Vector": where, "Scale": 1.4, "Detail": 7.0, "Roughness": 0.62}).outputs[0]
    pore = n.add("TexNoise", {"Vector": n.add("VectorMath", {0: n.coords((1.1, 1.1, 7), "Object"), 1: push.outputs[1]}, operation="ADD").outputs[0], "Scale": 1.5, "Detail": 6.0, "Roughness": 0.7}).outputs[0]
    hole = n.math("MULTIPLY", n.range(pore, 0, 1, 0.63, 0.70), n.range(bed, 0, 1, 0.42, 0.6))
    a, c = tuple(x * 0.80 for x in colour), tuple(min(1, x * 1.10) for x in colour)
    tone = n.add("MixRGB", {0: n.range(bed, 0, 1, 0.3, 0.7), 1: (*a, 1), 2: (*c, 1)}).outputs[0]
    tone = n.add("MixRGB", {0: n.math("MULTIPLY", hole, 0.6), 1: tone, 2: (*(x * 0.35 for x in colour), 1)}).outputs[0]
    fine = n.noise(22, "Object", detail=5, rough=0.7)
    h = n.math("SUBTRACT", n.math("MULTIPLY", fine, 0.12), n.math("MULTIPLY", hole, 1.4))
    b = n.add("BsdfPrincipled", {"Base Color": tone, "Roughness": n.range(fine, 0.5, 0.72, 0.3, 0.7), "Specular IOR Level": 0.35, "Normal": n.bump(h, 0.35)})
    return n.surface(b.outputs[0])

def lacquer(name, colour, rough):
    n = Nodes(name); g = n.noise(40, "Object", detail=4); m = n.noise(0.6, "Object", detail=4)
    r = n.math("ADD", n.range(m, rough - 0.04, rough + 0.06, 0.3, 0.7), n.range(g, -0.03, 0.03, 0.3, 0.7))
    return n.surface(n.add("BsdfPrincipled", {"Base Color": (*colour, 1), "Roughness": r, "Normal": n.bump(g, 0.004)}).outputs[0])

def frosted(name, rough=0.22, tint=(0.96, 0.985, 0.98)):
    n = Nodes(name); g = n.noise(30, "Object", detail=3)
    return n.surface(n.add("BsdfGlass", {"Color": (*tint, 1), "Roughness": rough, "IOR": 1.5, "Normal": n.bump(g, 0.01)}).outputs[0])

def letters(text, at, cap, material, depth=0.0, bevel=0.0, squeeze=1.0, font=None):
    c = bpy.data.curves.new(text, "FONT"); c.body, c.font, c.size = text, font or FONT, cap / CAP
    c.align_x, c.extrude, c.bevel_depth, c.bevel_resolution, c.resolution_u = "CENTER", depth / 2, bevel, 3, 24
    c.space_character = 0.96
    ob = bpy.data.objects.new(text, c); scene.collection.objects.link(ob); c.materials.append(material)
    ob.location, ob.rotation_euler, ob.scale = at, (rad(90), 0, 0), (squeeze, 1, 1)
    return ob

def sun(to, power, tone, angle=1.2):
    d = bpy.data.lights.new("Sun", "SUN"); d.energy, d.color, d.angle = power, tone, rad(angle)
    ob = bpy.data.objects.new("Sun", d); scene.collection.objects.link(ob)
    ob.rotation_euler = Vector(to).to_track_quat("-Z", "Y").to_euler(); return ob

_softbox = softbox
def softbox(*a, only=None, **k):
    """As the kit's, but a lamp never blocks another one; `only` lights just that vial."""
    ob = _softbox(*a, **k); ob.visible_shadow = False
    if only:
        col = bpy.data.collections.new("Lit")
        for c in only.children: col.objects.link(c)
        ob.light_linking.receiver_collection = col
    return ob

WARM = (1, 0.955, 0.89)
def frame(w, h, exposure=0.0, alpha=False): FRAME.update(aspect=(w, h), exposure=exposure, alpha=alpha)

# ---- B. cinematic ------------------------------------------------------------

def dark_field(blue=1.0, y=0.0):
    """Two narrow strips behind the glass draw it; a soft key reads the label."""
    softbox("Key", (-9, -11, 7), (0, 0, 2.2), (4.5, 9), 15, (1, 0.99, 0.97), 0.4, behind_glass=False)
    softbox("Strip L", (-5.2, 3.6, 3.2), (0, 0, 2.2), (1.3, 9), 26, (0.93, 0.96, 1), 0.3)
    softbox("Strip R", (5.6, 2.6, 3.0), (0, 0, 2.2), (1.2, 8), 20 * blue, (0.22, 0.40, 1.0), 0.3)
    softbox("Top", (-1, 1.5, 11), (0, 0, 2), (6, 5), 9, (1, 1, 1))

def hero_float():
    """1. The homepage hero: the vial alone, for the live wordmark to stand behind."""
    frame(3, 4, 0.1, True)
    pose(MAIN, (0, 0, 2), yaw=-9, tilt=14, roll=7)
    dark_field(); room(0.012, (0.6, 0.75, 1))
    camera((0.4, -30, 3.4), (0.05, 0, 2.0), 205, (0, -0.75, 2), 64)

def layers(v):
    """Wall: the letters with the vial's shadow. Vial: itself, clear where its glass is."""
    if LAYER == "wall":
        for c in v.children: c.visible_camera = False
    if LAYER == "vial":
        FRAME["alpha"] = True
        for o in scene.objects:
            if o.name.startswith(("Backdrop", "NEO", "GEN")): o.hide_render = True

def hero_wall():
    """2. The poster built as an object: letters on a wall, the vial hanging before them."""
    frame(16, 9, 0.35)
    wall = surface("Dark wall", (0.030, 0.030, 0.032), 0.62, 0.03, 9, clouds=0.12)
    sweep(wall, depth=5.4, height=40, radius=0.4, width=120); bpy.data.objects["Backdrop"].location.z = -9
    letters("NEOGEN", (-0.5, 5.1, 0.05), 3.98, surface("Letter", (0.082, 0.082, 0.086), 0.5, 0.02, 12), 0.5, 0.03)
    v = pose(MAIN, (3.0, 0, 2.05), yaw=-10, tilt=14, roll=6)
    softbox("Key", (-9, -12, 10), (2, 0, 2), (5, 8), 24, (1, 0.985, 0.96), 0.35, behind_glass=False)
    softbox("Graze", (-15, 2.6, 12), (0, 5.4, 1.5), (4, 9), 74, (0.97, 0.985, 1), 0.3, behind_glass=False)
    softbox("Strip L", (-1.6, 3.2, 3), (3, 0, 2), (1.1, 8), 18, (0.95, 0.97, 1), 0.3, only=v)
    softbox("Strip R", (8.6, 2.4, 3), (3, 0, 2), (1.2, 8), 22, (0.24, 0.42, 1.0), 0.3, only=v)
    softbox("Blue wall", (14, 2, 7), (8, 5.4, 2), (3, 6), 3.2, (0.22, 0.38, 1.0), 0.4, behind_glass=False)
    room(0.03, (0.85, 0.92, 1)); layers(v)
    camera((0, -30, 3.0), (0.15, 0, 2.05), 146, (3.05, -0.7, 2), 40)

def hero_mobile():
    """3. The same wall, set for a phone: NEO over GEN."""
    frame(9, 14, 0.35)
    wall = surface("Dark wall", (0.030, 0.030, 0.032), 0.62, 0.03, 9, clouds=0.12)
    sweep(wall, depth=4.4, height=40, radius=0.4, width=120); bpy.data.objects["Backdrop"].location.z = -12
    m = surface("Letter", (0.082, 0.082, 0.086), 0.5, 0.02, 12)
    letters("NEO", (0, 4.1, 2.75), 3.15, m, 0.5, 0.03); letters("GEN", (0, 4.1, -0.85), 3.15, m, 0.5, 0.03)
    v = pose(MAIN, (0.3, 0, 2.15), yaw=-10, tilt=14, roll=6)
    softbox("Key", (-9, -12, 10), (0, 0, 2), (5, 8), 24, (1, 0.985, 0.96), 0.35, behind_glass=False)
    softbox("Graze", (-9, 1.8, 13), (0, 4.4, 1.5), (4, 6), 66, (0.97, 0.985, 1), 0.3, behind_glass=False)
    softbox("Strip L", (-4.6, 3.0, 3), (0, 0, 2), (1.1, 8), 18, (0.95, 0.97, 1), 0.3, only=v)
    softbox("Strip R", (5.6, 2.4, 3), (0, 0, 2), (1.2, 8), 22, (0.24, 0.42, 1.0), 0.3, only=v)
    room(0.03, (0.85, 0.92, 1)); layers(v)
    camera((0, -30, 2.4), (0, 0, 1.35), 114, (0.3, -0.7, 2), 40)

def world_reta():
    """4. Precision: machined black steps, one cold window behind frosted glass."""
    frame(3, 2, 0.15)
    sweep(lacquer("Night", (0.005, 0.007, 0.012), 0.6), depth=16, radius=3)
    steel = metal("Black anodised", (0.055, 0.062, 0.08), 0.32, (0.3, 50, 50), 0.003)
    block("Base", (0, 0.4, 0.25), (13, 6.5, 0.5), steel, 0.03); block("Plinth", (0, 0, 0.8), (4.4, 4.2, 0.6), steel, 0.03)
    for k, x in enumerate((-4.35, 0, 4.35)): block("Pane", (x, 3.2 + (k != 1) * 0.9, 3.75), (4.2, 0.3, 6.5), frosted("Frost", 0.42, (0.80, 0.89, 1)), 0.03)
    v = pose(MAIN, (0, 0, 1.1), yaw=0)
    softbox("Window", (0, 9.5, 7.6), (0, 0, 3.6), (13, 3.6), 5.0, (0.16, 0.32, 1.0), 0.5)
    softbox("Key", (-8, -11, 9), (0, 0, 3), (4, 8), 29, (0.95, 0.975, 1), 0.4, behind_glass=False)
    softbox("Strip L", (-4.4, 2.6, 3.8), (0, 0, 3), (0.9, 7), 22, (0.80, 0.90, 1), 0.3, only=v)
    softbox("Strip R", (4.4, 2.6, 3.8), (0, 0, 3), (0.9, 7), 20, (0.45, 0.62, 1), 0.3, only=v)
    softbox("Top", (0, 1, 13), (0, 0, 0), (8, 3), 9, (0.7, 0.83, 1))
    room(0.012, (0.4, 0.6, 1)); camera((0, -30, 5.4), (0, 0, 2.75), 150, (0, -0.8, 3), 50)

def world_glow():
    """5. Light: the last sun, through one block of amber glass."""
    frame(3, 2, 0.1)
    sweep(surface("Umber plaster", (0.075, 0.040, 0.018), 0.85, 0.16, 1.6, clouds=0.2), depth=4.6, radius=0.5)
    block("Shelf", (0, 0.2, 0.3), (40, 6, 0.6), travertine("Umber stone", (0.135, 0.075, 0.036)), 0.05)
    block("Amber", (2.35, 1.0, 1.55), (1.7, 1.7, 1.9), frosted("Amber", 0.06, (1.0, 0.63, 0.20)), 0.06)
    v = pose(MAIN, (0, 0, 0.6), yaw=-3)
    d = Vector((0.80, 0.50, -0.46)).normalized(); sun(d, 9.5, (1, 0.70, 0.36), 1.5)
    # A narrow opening: the light is a shape on the wall, and the rest falls away.
    for z, h in ((14.6, 17), (-7.2, 11)):
        at = Vector((0.9, 1.6, 1.75)) - d * 24 + Vector((0, 0, z)); black("Shutter", at, at + d, (60, h))
    softbox("Key", (-8, -11, 8), (0, 0, 2.6), (5, 8), 12, (1, 0.92, 0.80), 0.4, behind_glass=False)
    softbox("Rim", (4.4, 2.4, 4), (0, 0, 2.6), (1.0, 7), 18, (1, 0.66, 0.30), 0.3, only=v)
    softbox("Rim L", (-4.4, 2.8, 4), (0, 0, 2.6), (0.8, 7), 14, (1, 0.76, 0.42), 0.3, only=v)
    room(0.03, (1, 0.6, 0.3)); camera((-1.5, -30, 4.6), (0, 0, 2.55), 150, (0, -0.8, 2.6), 50)

def world_ghk():
    """6. Material: raw copper, half of it gone green."""
    frame(3, 2, 0.1)
    cu = metal("Copper", (0.80, 0.38, 0.22), 0.27, (0.5, 45, 45), 0.006, patina=(0.11, 0.25, 0.215))
    sweep(metal("Copper sheet", (0.115, 0.055, 0.036), 0.42, (45, 45, 0.6), 0.006), depth=4.2, radius=0.3)
    block("Ingot", (0.3, 0.2, 0.55), (6.4, 4.2, 1.1), cu, 0.07); block("Ingot back", (3.5, 2.4, 1.3), (3.2, 2.0, 2.6), cu, 0.07)
    v = pose(MAIN, (0, -0.2, 1.1), yaw=4, contents="blue")
    softbox("Key", (-10, -7, 9), (0, 0, 2.5), (4, 7), 27, (1, 0.965, 0.92), 0.35, behind_glass=False)
    softbox("Strip L", (-4.4, 2.4, 4), (0, 0, 3), (1.0, 7), 16, (1, 0.90, 0.8), 0.3, only=v)
    softbox("Strip R", (4.8, 1.0, 4), (0, 0, 3), (1.0, 7), 14, (1, 0.66, 0.42), 0.3, only=v)
    softbox("Wall", (-6, 0, 12), (1, 4, 4), (5, 4), 6, (1, 0.8, 0.62), behind_glass=False)
    room(0.03, (1, 0.8, 0.7)); camera((1.0, -30, 5.0), (0, 0, 2.75), 150, (0, -0.9, 3), 50)

# ---- D/E. editorial and family -----------------------------------------------

SIX = ["bpc-5mg-tb-5mg--5-5-mg", "tirzepatide--40-mg", "reta--60-mg", "ghk-cu--50-mg", "semaglutide--10-mg", "glow--70-mg"]
def six():
    """7. Del catálogo: one vial to a letter, on one surface."""
    frame(5, 2, 0.0)
    paper = surface("Warm paint", (0.84, 0.815, 0.765), 0.85, 0.05, 6, clouds=0.012)
    sweep(paper, depth=2.6, radius=0.12, height=30)
    navy = surface("Navy paint", (0.0065, 0.013, 0.055), 0.6, 0.02, 12)
    P = 2.34
    for k, (ch, i) in enumerate(zip("NEOGEN", SIX)):
        x = (k - 2.5) * P
        letters(ch, (x * 1.045, 2.57, 2.78), 2.22, navy, 0.02, font=WIDE)
        pose(i, (x + (0.02, -0.03, 0.0, 0.03, -0.02, 0.02)[k], (0, -0.12, 0.06, -0.05, 0.1, -0.08)[k], 0), yaw=(-2, 3, 0, -3, 2, -1)[k], contents="blue" if "ghk" in i else "liquid", seed=k + 1)
    softbox("Key", (-17, -9, 11), (0, 0, 1.5), (5, 5), 100, WARM, 0.3)
    softbox("Front", (4, -26, 12), (0, 0, 2), (22, 12), 2.8, WARM)
    softbox("Wall", (0, -4, 16), (0, 2.6, 4), (30, 5), 5, WARM, behind_glass=False)
    room(0.32, (1, 0.97, 0.92)); camera((0, -58, 8.2), (0, 0, 2.5), 348, (0, -0.6, 2), 90)

def panorama():
    """8. Morning on travertine. The page's one wide breath."""
    frame(21, 9, 0.0)
    wall = surface("Lime wall", (0.70, 0.64, 0.55), 0.92, 0.16, 1.3, clouds=0.05); stone = travertine("Travertine", (0.66, 0.565, 0.44))
    sweep(wall, depth=7, radius=0.4)
    block("Table", (0, -4, -0.5), (60, 20, 1.0), stone, 0.05)
    block("Slab", (3.4, 1.4, 0.55), (7.2, 3.6, 1.1), stone, 0.05); block("Slab top", (5.2, 1.9, 1.55), (3.6, 2.4, 0.9), stone, 0.05)
    pose("ghk-cu--50-mg", (5.0, 1.6, 2.0), -8, contents="blue", seed=2); pose("tirzepatide--40-mg", (2.15, 0.75, 1.1), 4, seed=3)
    pose("reta--60-mg", (0.15, -2.2, 0), -5, seed=1); pose("semaglutide--10-mg", (-2.6, 0.9, 0), 9, seed=4)
    pose("glow--70-mg", (4.6, -3.0, 0.81), yaw=6, tilt=-90, seed=5)
    d = Vector((0.80, 0.50, -0.44)).normalized(); sun(d, 5.4, (1, 0.88, 0.72), 0.9)
    # A window: one jamb and two bars, far enough off for soft edges.
    side = Vector((0.53, -0.85, 0))
    for u, w in ((-13.2, 14), (-2.1, 0.45), (3.3, 0.45)):
        at = Vector((0.5, 0, 1.5)) - d * 26 + side * u; black("Bar", at, at + d, (w, 60))
    softbox("Sky", (-16, -20, 18), (0, 0, 1), (16, 12), 3.0, (0.93, 0.96, 1)); room(0.34, (0.95, 0.965, 1))
    camera((-1.5, -46, 9.0), (1.0, 0, 2.72), 214, (0.4, -2.6, 2), 45)

def frost():
    """9. One seen, one behind the glass: frosted pane, brushed aluminium."""
    frame(4, 5, 0.0)
    sweep(surface("Grey paper", (0.60, 0.595, 0.575), 0.9, 0.04, 8), depth=16, radius=5)
    block("Plate", (0, -0.5, 0.2), (30, 9, 0.4), metal("Plate", (0.70, 0.70, 0.70), 0.33, (0.35, 60, 60), 0.003), 0.03)
    block("Pane", (1.75, 0.1, 3.5), (4.2, 0.4, 6.2), frosted("Pane", 0.26), 0.03)
    block("Cube", (-2.3, 1.7, 1.15), (2.0, 2.0, 1.5), metal("Cube", (0.62, 0.62, 0.62), 0.27, (50, 50, 0.4), 0.003), 0.03)
    pose("tirzepatide--40-mg", (1.75, 1.75, 0.4), 0, seed=2); pose(MAIN, (-0.35, -1.7, 0.4), -6, seed=1); pose("semaglutide--10-mg", (-2.3, 1.7, 1.9), 7, seed=3)
    softbox("Key", (-13, 1, 10), (0, 0, 2.5), (5, 7), 62, (1, 0.985, 0.955), 0.3); softbox("Front", (-7, -16, 9), (0, 0, 2.5), (9, 12), 4.8, (1, 0.99, 0.97))
    softbox("Behind", (7, 9, 8), (1.5, 1, 3), (6, 8), 8, (0.95, 0.97, 1)); room(0.22)
    camera((-2.9, -33, 7.6), (-0.42, 0, 2.95), 152, (-0.35, -2.4, 2.6), 26)

def grid():
    """10. Catalogue header, light: a field of caps in low sun."""
    frame(3, 1, 0.0)
    sweep(surface("Bone", (0.74, 0.70, 0.63), 0.9, 0.06, 5, clouds=0.02), depth=60, radius=5, width=160, front=-60)
    ids = ["tirzepatide--10-mg", "semaglutide--10-mg", "bpc157--5-mg", "ipamorelin--5-mg", "tb500--5-mg", "nad--500-mg", "epithalon--10-mg", "selank--5-mg", "mots-c--10-mg"]
    src = [pose(i, (0, 0, -50), seed=k + 1) for k, i in enumerate(ids)]
    rnd = random.Random(4); P = 3.25
    for r in range(5):
        for c in range(-1, 9):
            if (r, c) in ((1, 5), (3, 2)): continue  # the places somebody took one from
            s = src[(r * 4 + c * 7) % len(src)]
            e = bpy.data.objects.new("Copy", None); scene.collection.objects.link(e)
            e.location, e.rotation_euler = ((c - 2.6) * P + (P / 2 if r % 2 else 0) + rnd.uniform(-.05, .05), (r - 2) * P + rnd.uniform(-.05, .05), 0), (0, 0, rad(rnd.uniform(-9, 9)))
            for ch in s.children:
                o = bpy.data.objects.new(ch.name, ch.data); scene.collection.objects.link(o); o.parent = e
    sun((0.90, 0.30, -0.44), 6.0, (1, 0.89, 0.74), 0.9); softbox("Sky", (-10, -18, 30), (0, 0, 0), (30, 20), 1.6, (0.9, 0.95, 1))
    room(0.5, (0.93, 0.96, 1)); camera((-2, -40, 27), (1.6, 0, 1.1), 176, (1.4, -3.3, 3), 32)

def row():
    """11. Catalogue header, dark: a line of vials going out of focus."""
    frame(5, 2, 0.3)
    sweep(lacquer("Black table", (0.012, 0.0125, 0.014), 0.30), depth=34, radius=6)
    ids = ["reta--60-mg", "tirzepatide--40-mg", "ghk-cu--50-mg", "semaglutide--10-mg", "bpc157--10-mg", "tb500--10-mg", "ipamorelin--10-mg", "epithalon--10-mg", "selank--10-mg"]
    vs = [pose(i, (-0.9 + k * 2.35, -5.0 + k * 2.1, 0), yaw=-6 + k * 0.5, contents="blue" if "ghk" in i else "liquid", seed=k + 1) for k, i in enumerate(ids)]
    softbox("Key", (-14, -16, 10), (4, 0, 2), (8, 10), 36, (1, 0.985, 0.96), 0.4, behind_glass=False)
    softbox("Overhead", (6, 5, 14), (7, 4, 0), (3.5, 26), 8, (0.94, 0.97, 1), 0.3)
    for k, v in enumerate(vs[:6]):
        x, y = v.location.x, v.location.y
        softbox("L", (x - 3.6, y + 3, 3.4), (x, y, 2), (1.0, 7), 17, (0.95, 0.97, 1), 0.3, only=v); softbox("R", (x + 4.2, y + 2.4, 3.4), (x, y, 2), (1.0, 7), 13, (0.25, 0.43, 1), 0.3, only=v)
    room(0.02, (0.7, 0.82, 1)); camera((-7.5, -36, 5.0), (1.1, 0, 2.05), 176, (-0.9, -5.7, 2.4), 14)

# ---- C. macro ----------------------------------------------------------------

def macro_seal():
    """12. Cap, spun aluminium, stopper. Dark, one hard edge of light."""
    frame(4, 3, 0.15); sweep(lacquer("Night", (0.010, 0.011, 0.013), 0.6), depth=12, radius=3)
    pose(MAIN, (0, 0, 0), yaw=14)
    softbox("Key", (-6, -5, 6.2), (0, 0, 3.4), (2.6, 6), 40, (1, 0.98, 0.95), 0.3); softbox("Edge", (5, 2.4, 4.4), (0, 0, 3.4), (1.0, 5), 26, (0.75, 0.85, 1), 0.3)
    softbox("Top", (1, 1, 9), (0, 0, 3.6), (3, 2), 10); softbox("Strip", (-3.6, 3, 3.2), (0, 0, 3), (0.8, 5), 16); room(0.03)
    camera((-3.6, -13, 5.4), (0.10, 0, 3.32), 250, (-0.16, -0.66, 3.42), 20)

def macro_base():
    """13. The foot of the glass, GHK-Cu's blue in it, light thrown on stone."""
    frame(4, 3, 0.0); sweep(surface("Lime wall", (0.70, 0.65, 0.57), 0.9, 0.1, 2), depth=9, radius=1, height=3.2)
    block("Stone", (0, -2, -0.5), (30, 16, 1), travertine("Pale", (0.70, 0.62, 0.51)), 0.05); pose("ghk-cu--50-mg", (0, 0, 0), yaw=10, contents="blue")
    sun((-0.72, -0.60, -0.42), 8, (1, 0.90, 0.76), 1.0); softbox("Front", (-6, -12, 6), (0, 0, 1), (7, 8), 6, (1, 0.98, 0.95)); softbox("Back", (4, 6, 4), (0, 0, 1), (5, 5), 6, (1, 0.97, 0.92)); room(0.3)
    camera((-3.4, -15, 2.3), (-0.42, 0, 0.62), 262, (-0.2, -0.8, 0.45), 20)

def macro_label():
    """14. Print on paper on glass, light raking across it."""
    frame(4, 5, 0.05); sweep(surface("Stone wall", (0.44, 0.41, 0.36), 0.9, 0.1, 2), depth=9, radius=3)
    pose(MAIN, (0, 0, 0), yaw=12)
    softbox("Rake", (-8, 0.4, 3.4), (0, -0.2, 1.8), (1.6, 5), 95, (1, 0.965, 0.90), 0.3); softbox("Front", (-3, -13, 6), (0, 0, 2), (6, 8), 2.6, (1, 0.98, 0.95)); softbox("Edge", (4.6, 2.4, 2.4), (0, 0, 2), (0.8, 6), 10); room(0.10)
    camera((-3.2, -13, 2.7), (0.16, 0, 1.72), 205, (0.02, -0.79, 1.75), 18)

# ---- F. packaging --------------------------------------------------------------

def packaging():
    """15. The carton and the two vials it holds. Print redrawn from photographs."""
    frame(4, 5, 0.0); sweep(surface("Clay wall", (0.60, 0.53, 0.45), 0.92, 0.14, 1.4, clouds=0.04), depth=7, radius=0.5)
    st = travertine("Travertine", (0.64, 0.55, 0.44)); block("Table", (0, -2, -0.5), (40, 16, 1), st, 0.05); block("Riser", (1.5, 1.5, 0.45), (5.2, 3.4, 0.9), st, 0.05)
    c = box.build(os.path.join(ROOT, "3d assets/photo/box")); c.location, c.rotation_euler = (1.35, 1.2, 0.9), (0, 0, rad(20))
    pose(MAIN, (-1.75, -0.7, 0), -4, seed=1); pose("bac", (0.35, -2.2, 0), 5, seed=2) if os.path.exists(L("bac")) else pose("tirzepatide--40-mg", (0.05, -2.3, 0), 5, seed=2)
    softbox("Key", (-15, -2, 11), (0, 0, 2), (3.4, 4), 190, (1, 0.94, 0.84), 0.25); softbox("Front", (-6, -18, 9), (0, 0, 2.5), (10, 12), 4.6, WARM); softbox("Box", (15, -20, 12), (1.4, 0, 3), (9, 9), 6, WARM)
    black("Foil card", (13.5, -9.5, 0.1), (13.5, -9.5, 9), (8, 14)); room(0.26, WARM); camera((-4.2, -36, 9.8), (0.05, 0, 2.55), 158, (0, -1.6, 2.2), 50)

def shelf():
    """The catalogue frontal: set A's lamps on a warm sweep, for relabel.py."""
    frame(4, 5, 0.12); sweep(surface("Warm paper", (0.835, 0.81, 0.765), 0.85))
    pose(MAIN, (0, 0, 0))
    softbox("Key", (-12, -9, 8), (0, 0, 2), (8, 16), 14, (1, 0.985, 0.96)); softbox("Fill", (13, -9, 6), (0, 0, 2), (8, 15), 4.6, (1, 0.985, 0.96)); softbox("Top", (-5, 3, 13), (0, 0.5, 0), (7, 7), 15, (1, 0.985, 0.96))
    softbox("Backdrop", (0, 9, 17), (0, 26, 7), (34, 9), 7.5, (1, 0.98, 0.95), behind_glass=False); black("Flag left", (-4.4, 2.2, 2.4), (0, 0, 2.4), (2.8, 9)); black("Flag right", (4.4, 2.2, 2.4), (0, 0, 2.4), (2.8, 9))
    room(0.2, (1, 0.985, 0.96)); camera((0, -27, 4.6), (0, 0, 1.93), 190, (0, -0.45, 2), 90)

globals()[SHOT]()

# ---- exposure: shoot.py's settings --------------------------------------------
r = scene.render; r.engine = "CYCLES"
w, h = FRAME["aspect"]; r.resolution_x, r.resolution_y, r.resolution_percentage = WIDTH, round(WIDTH * h / w), 100
r.image_settings.file_format, r.image_settings.color_depth = "PNG", "16"; r.filepath = OUT
if FRAME["alpha"]: r.film_transparent, scene.cycles.film_transparent_glass, r.image_settings.color_mode = True, True, "RGBA"
prefs = bpy.context.preferences.addons["cycles"].preferences; prefs.compute_device_type = "METAL"; prefs.get_devices()
for d in prefs.devices: d.use = d.type == "METAL"
c = scene.cycles; c.device = "GPU"; c.samples, c.adaptive_threshold = SAMPLES, 0.012 if SAMPLES < 100 else 0.006
c.max_bounces, c.transmission_bounces, c.glossy_bounces, c.diffuse_bounces = 40, 32, 12, 6
c.caustics_reflective = c.caustics_refractive = True; c.blur_glossy, c.sample_clamp_indirect = 0.15, 12
c.use_denoising, c.denoiser = True, "OPENIMAGEDENOISE"; c.denoising_input_passes, c.denoising_prefilter = "RGB_ALBEDO_NORMAL", "ACCURATE"
r.use_persistent_data = False
scene.view_settings.view_transform = "Khronos PBR Neutral"; scene.view_settings.exposure = FRAME["exposure"] + float(flag("--exposure", 0))
if PASS:
    m = next(x for x in bpy.data.materials if x.name.startswith("Photo - Label") and "back" not in x.name); t = m.node_tree
    if PASS == "uv":
        for ob in list(scene.objects):
            if ob.type == "MESH" and ob.name.split(".")[0] != "Label": ob.hide_render = True
        t.nodes.clear(); o, e, uv = (t.nodes.new("ShaderNode" + k) for k in ("OutputMaterial", "Emission", "TexCoord"))
        add = t.nodes.new("ShaderNodeVectorMath"); add.inputs[1].default_value = (0, 0, 1); t.links.new(uv.outputs["UV"], add.inputs[0]); t.links.new(add.outputs[0], e.inputs[0]); t.links.new(e.outputs[0], o.inputs[0])
        scene.world = None; c.use_denoising = False; c.samples = 64; scene.view_settings.view_transform = "Raw"; scene.view_settings.exposure = 0
    else:
        tex = next(x for x in t.nodes if x.type == "TEX_IMAGE"); ink = t.nodes.new("ShaderNodeRGB")
        ink.outputs[0].default_value = (1, 1, 1, 1) if PASS == "white" else (0, 0, 0, 1)
        for link in [k for k in t.links if k.from_node == tex]: t.links.new(ink.outputs[0], link.to_socket)
        scene.view_settings.view_transform = "Raw"
    r.image_settings.file_format, r.image_settings.color_depth = "OPEN_EXR", "32"
bpy.ops.render.render(write_still=True)
