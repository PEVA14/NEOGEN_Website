"""
"UNA SILLA MÁS", the About page's pictures (2 January 2027).

  Blender -b --factory-startup --python-exit-code 1 -P scripts/about/silla.py -- \
      --light day|late --screen letters.png --out folder [--width 1600] \
      [--samples 64] [--frames 48] [--only 0,24,47]

A cobalt chair rolls up to a desk beside the one already there, and the screen
on the desk turns to whoever has just arrived. Every frame is one picture, so
the page can play them (the opening) or let the reader push them (the close).

It is a set, not anybody's laboratory. One unit is ten centimetres. Light, wall
and stone come from the approved photography kit, which is read, never written.
"""
import math, os, sys
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
LAB = os.path.join(HERE, "..", "investigacion-lab")
sys.argv += ["--scene", "chair"]
_kit = open(os.path.join(LAB, "escenas.py")).read().split("# ---- sculptures")[0]
exec(compile(_kit.replace("os.path.dirname(os.path.abspath(__file__))", repr(LAB)), "kit", "exec"))

LATE = flag("--light", "day") == "late"
FRAMES = int(flag("--frames", 48))
ONLY = [int(i) for i in flag("--only").split(",")] if flag("--only") else range(FRAMES)
SCREEN = os.path.abspath(flag("--screen"))

# ---- the furniture ---------------------------------------------------------


def group(name, at=(0, 0, 0), parent=None):
    ob = bpy.data.objects.new(name, None)
    scene.collection.objects.link(ob)
    ob.location, ob.parent = at, parent
    return ob


def panel(name, half, thick, material, parent, place, power=3.4, rings=14, n=96):
    """A moulded shell with no corners: a soft rectangle, set in space by `place`."""
    verts, faces = [place(0, 0)], []
    for i in range(1, rings + 1):
        for k in range(n):
            t = 2 * math.pi * k / n
            c, s = math.cos(t), math.sin(t)
            r = (abs(c) ** power + abs(s) ** power) ** (-1 / power) * i / rings
            verts.append(place(c * r * half[0], s * r * half[1]))
    faces += [(0, 1 + k, 1 + (k + 1) % n) for k in range(n)]
    for i in range(rings - 1):
        a, b = 1 + i * n, 1 + (i + 1) * n
        faces += [(a + k, b + k, b + (k + 1) % n, a + (k + 1) % n) for k in range(n)]
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    me.materials.append(material)
    me.shade_smooth()
    ob = bpy.data.objects.new(name, me)
    scene.collection.objects.link(ob)
    ob.parent = parent
    s = ob.modifiers.new("Body", "SOLIDIFY")
    s.thickness, s.offset = thick, 0
    b = ob.modifiers.new("Edge", "BEVEL")
    b.width, b.segments, b.limit_method, b.angle_limit = thick * 0.46, 6, "ANGLE", rad(50)
    ob.modifiers.new("Normals", "WEIGHTED_NORMAL")
    return ob


def rod(a, b, r, material, parent, r2=None, name="Rod"):
    a, b = V3(a), V3(b)
    bpy.ops.mesh.primitive_cone_add(vertices=48, radius1=r, radius2=r2 or r, depth=(b - a).length)
    ob = bpy.context.object
    ob.name, ob.location = name, (a + b) / 2
    ob.rotation_euler = (b - a).to_track_quat("Z", "Y").to_euler()
    ob.data.materials.append(material)
    ob.data.shade_smooth()
    m = ob.modifiers.new("Edge", "BEVEL")
    m.width, m.segments, m.limit_method = 0.03, 3, "ANGLE"
    ob.modifiers.new("Normals", "WEIGHTED_NORMAL")
    ob.parent = parent
    return ob


def chair(name, shell, steel, rubber):
    """A laboratory chair on five wheels. It faces +Y: the desk. Its top turns on its base."""
    base = group(name)
    top = group(name + " top", parent=base)
    for k in range(5):
        t = 2 * math.pi * k / 5 + 0.35
        d = V3((math.cos(t), math.sin(t), 0))
        rod(d * 0.25 + V3((0, 0, 0.98)), d * 2.35 + V3((0, 0, 0.72)), 0.22, steel, base, 0.13, "Spoke")
        foot = d * 2.35
        rod(foot + V3((0, 0, 0.5)), foot + V3((0, 0, 0.76)), 0.1, steel, base, name="Pin")
        side = V3((-d.y, d.x, 0))
        for s in (-1, 1):
            c = foot + V3((0, 0, 0.3)) + side * 0.13 * s
            rod(c - side * 0.085, c + side * 0.085, 0.3, rubber, base, name="Wheel")
    rod((0, 0, 0.8), (0, 0, 2.5), 0.34, steel, base, name="Sleeve")
    rod((0, 0, 2.4), (0, 0, 4.3), 0.2, steel, base, name="Lift")
    rod((0, 0, 4.12), (0, 0, 4.4), 0.95, rubber, top, 1.1, "Plate")
    # The seat, a little dished, its front edge falling away.
    panel("Seat", (2.3, 2.2), 0.42, shell, top, lambda x, y: (x, y, 4.66 + 0.035 * x * x + 0.02 * y * y - 0.05 * max(0, y - 0.9) ** 2))
    # The back holds the sitter: part of a cylinder, leaning.
    R = 3.0
    def back(x, z):
        a = x / R
        return (R * math.sin(a), -2.28 - 0.14 * z + R * (1 - math.cos(a)) * 0.8, 7.55 + z)
    panel("Back", (2.25, 1.3), 0.34, shell, top, back)
    c = bpy.data.curves.new("Spine", "CURVE")
    c.dimensions, c.bevel_depth, c.bevel_resolution, c.use_fill_caps = "3D", 0.17, 10, True
    path = smooth([(0, -0.5, 4.3), (0, -1.9, 4.3), (0, -2.5, 4.75), (0, -2.55, 6.0), (0, -2.42, 7.5)], 12)
    s = c.splines.new("POLY")
    s.points.add(len(path) - 1)
    for p, q in zip(s.points, path):
        p.co = (*q, 1)
    c.materials.append(steel)
    ob = bpy.data.objects.new("Spine", c)
    scene.collection.objects.link(ob)
    ob.parent = top
    return base, top


def smooth(points, n=24):
    p = [V3(points[0])] + [V3(q) for q in points] + [V3(points[-1])]
    out = []
    for a, b, c, d in zip(p, p[1:], p[2:], p[3:]):
        for i in range(n):
            t = i / n
            out.append(0.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return out + [p[-1]]


def monitor(body, steel):
    """It turns on its own foot. At 0 it faces the camera (-Y)."""
    hub = group("Screen")
    W, H = 7.0, 4.2
    def child(ob):
        ob.parent = hub
        return ob
    child(block("Foot", (0, 0.35, 0.07), (2.6, 1.9, 0.14), steel, 0.05))
    child(block("Neck", (0, 0.62, 1.5), (0.55, 0.16, 2.9), steel, 0.04))
    child(block("Case", (0, 0.2, 1.0 + H / 2), (W, 0.24, H), body, 0.09))
    n = Nodes("Picture")
    img = n.add("TexImage")
    img.image = bpy.data.images.load(SCREEN)
    b = n.add("BsdfPrincipled", {"Base Color": (0.004, 0.005, 0.008, 1), "Roughness": 0.2, "Specular IOR Level": 0.25})
    n.links.new(img.outputs[0], b.inputs["Emission Color"]) if hasattr(n, "links") else n.tree.links.new(img.outputs[0], b.inputs["Emission Color"])
    b.inputs["Emission Strength"].default_value = 2.1 if not LATE else 1.5
    m = n.surface(b.outputs[0])
    w, h = W / 2 - 0.13, H / 2 - 0.13
    me = bpy.data.meshes.new("Glass")
    me.from_pydata([(-w, 0, -h), (w, 0, -h), (w, 0, h), (-w, 0, h)], [], [(0, 1, 2, 3)])
    uv = me.uv_layers.new(name="UVMap")
    for i, c in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)]):
        uv.data[i].uv = c
    me.materials.append(m)
    ob = bpy.data.objects.new("Glass", me)
    scene.collection.objects.link(ob)
    ob.location = (0, 0.075, 1.0 + H / 2)
    child(ob)
    return hub


def flask(at, scale=1.0):
    """A conical flask, a third full of water."""
    g = vial.interface("Flask glass", 1.47)
    def turned(name, prof, m, n=128):
        verts = [(r * math.cos(2 * math.pi * k / n), r * math.sin(2 * math.pi * k / n), h) for r, h in prof for k in range(n)]
        faces = [(i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k) for i in range(len(prof) - 1) for k in range(n)]
        me = bpy.data.meshes.new(name)
        me.from_pydata(verts, [], faces)
        me.materials.append(m)
        b = bmesh.new(); b.from_mesh(me)
        bmesh.ops.remove_doubles(b, verts=b.verts, dist=1e-5)
        bmesh.ops.recalc_face_normals(b, faces=b.faces)
        b.to_mesh(me); b.free(); me.shade_smooth()
        ob = bpy.data.objects.new(name, me)
        scene.collection.objects.link(ob)
        ob.location, ob.scale = at, (scale,) * 3
    out = [(0, 0), (0.7, 0), (0.78, 0.06), (0.76, 0.16), (0.27, 1.25), (0.25, 1.62), (0.31, 1.66)]
    inn = [(0.27, 1.63), (0.205, 1.6), (0.225, 1.24), (0.7, 0.17), (0.7, 0.09), (0.62, 0.05), (0, 0.05)]
    turned("Flask", out + inn, g)


# ---- the set ---------------------------------------------------------------

wall_ = LIME()
block("Wall", (0, 9.5, 30), (220, 0.4, 90), wall_, 0.01)
block("Floor", (0, 0, -0.5), (220, 110, 1), wall_, 0.01)
stone, cobalt = STONE(), COBALT()
chalk = lacquer("White shell", (0.80, 0.78, 0.74), 0.36)
steel = metal("Steel", (0.62, 0.62, 0.63), 0.26, (0.5, 40, 40), 0.002)
rubber = vial.plain("Rubber", (0.02, 0.021, 0.024), 0.55)

DX = 9.6  # the middle of the desk
block("Top", (DX, 4.3, 7.0), (17.0, 6.2, 0.6), stone, 0.05)
for x in (-7.0, 7.0):
    block("Leg", (DX + x, 4.5, 3.35), (1.3, 5.0, 6.7), stone, 0.05)
flask((DX + 5.9, 4.0, 7.3), 1.25)
flask((DX + 7.1, 5.2, 7.3), 0.9)

screen = monitor(chalk, steel)
screen.location = (DX - 0.5, 5.0, 7.3)
host, host_top = chair("Host", chalk, steel, rubber)
host.location, host_top.rotation_euler = (DX + 3.9, -0.9, 0), (0, 0, rad(24))
host.rotation_euler = (0, 0, rad(10))
new, new_top = chair("New", cobalt, steel, rubber)

if LATE:
    d = V3((0.80, 0.50, -0.235)).normalized()
    sun(d, 4.3, (1, 0.66, 0.38))
    jambs, sky, air = ((-34, 8), (29.5, 5), (46, 9)), 1.35, 0.13
else:
    d = V3((0.62, 0.60, -0.50)).normalized()
    sun(d, 4.9)
    jambs, sky, air = ((-27, 5.5), (30, 4.6), (46, 10)), 2.4, 0.2
for x, w in jambs:
    at = V3((x, 9, 6)) - d * 90
    black("Jamb", at, at + d, (w, 260))
softbox("Sky", (-18, -44, 27), (2, 0, 5), (40, 30), sky, (0.92, 0.96, 1))
room(air, (0.93, 0.96, 1))

# The words stand on the left third; a phone sees only the desk (`export.mjs`).
frame(38, 25.5, (22.5, 7.5), 11, 1.7)

# ---- what happens ----------------------------------------------------------


def ease(t, a=0.0, b=1.0):
    t = min(1, max(0, (t - a) / (b - a)))
    return t * t * (3 - 2 * t)


def pose(t):
    """
    0: a chair apart, a screen turned to someone else. 1: room for one more.
    Steps are near even; the page gives them their rhythm, or the reader's hand.
    """
    k = math.sin(min(1, t / 0.88) * math.pi / 2)
    a, b, c, e = V3((-2.0, 4.6, 0)), V3((-6.4, -3.4, 0)), V3((-0.6, -5.8, 0)), V3((DX - 4.1, -1.3, 0))
    u = 1 - k
    new.location = a * u**3 + b * 3 * u * u * k + c * 3 * u * k * k + e * k**3
    new.rotation_euler = (0, 0, rad(-40 * k))
    new_top.rotation_euler = (0, 0, rad(-138 + 138 * ease(t, 0.08, 0.97) + 26 * k))
    screen.rotation_euler = (0, 0, rad(64 - 70 * ease(t, 0.4, 1.0)))


r = scene.render
r.engine = "CYCLES"
a, b = FRAME["aspect"]
r.resolution_x, r.resolution_y, r.resolution_percentage = WIDTH, int(round(WIDTH * b / a)), 100
r.image_settings.file_format, r.image_settings.color_depth = "PNG", "8"
r.use_persistent_data = True
prefs = bpy.context.preferences.addons["cycles"].preferences
prefs.compute_device_type = "METAL"
prefs.get_devices()
for dev in prefs.devices:
    dev.use = dev.type == "METAL"
c = scene.cycles
c.device, c.samples, c.adaptive_threshold, c.seed = "GPU", SAMPLES, 0.012, 1
c.max_bounces, c.diffuse_bounces, c.glossy_bounces = 10, 5, 4
c.use_denoising, c.denoiser = True, "OPENIMAGEDENOISE"
c.denoising_input_passes, c.denoising_prefilter = "RGB_ALBEDO_NORMAL", "ACCURATE"
scene.view_settings.view_transform = "Khronos PBR Neutral"
for i in ONLY:
    pose(i / (FRAMES - 1))
    r.filepath = os.path.join(OUT, f"{i:03d}.png")
    if not os.path.exists(r.filepath):
        bpy.ops.render.render(write_still=True)
