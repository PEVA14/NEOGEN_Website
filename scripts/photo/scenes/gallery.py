"""
THE PRODUCT PAGE'S PICTURES (2026-12-31), in the catalogue's own light.

`shoot.py --set catalogue` photographs a presentation whole, one render each.
The pages also need the same vial in pieces, for every label: cut out of its
set (the flight from a card to its page), its label close, and its three
quarters. Those are one set-up each, photographed in passes, and
`relabel-layers.py` prints every label on them by arithmetic.

  front   cut out to `catalogueStills.BOX`, with its ground and its shadow
  detail  the label, face on and lit from both sides: a long name reads whole
  angle   from above, where the cap has a top

and the closed vial's materials, very close: cap, crimp, neck, paper, foot.

  Blender -b --factory-startup --python-exit-code 1 -P gallery.py -- \
      --job front|detail|angle|macros --label <sheet.png> --out <folder> [--n samples] [--only a,b]

PROVISIONAL. Labels are not verified against the physical products.
"""
import json
import math
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
SHOOT = os.path.join(HERE, "..", "shoot.py")


def arg(n, d=None):
    return sys.argv[sys.argv.index(n) + 1] if n in sys.argv else d


JOB, DIR = arg("--job"), os.path.abspath(arg("--out"))
os.makedirs(DIR, exist_ok=True)
if "--samples" not in sys.argv:
    sys.argv += ["--samples", arg("--n", "160")]
__file__ = os.path.abspath(SHOOT)
text = open(SHOOT).read()
head, tail = text.split('{"clinical": clinical')
settings = tail.split("# ---- exposure", 1)[1].split("\n", 1)[1].split('if flag("--blend")')[0]
exec(compile(head, SHOOT, "exec"))
from bpy_extras.object_utils import world_to_camera_view  # noqa: E402


def studio(back=10.4, key=19, fill=4.4, level=0.15):
    """The catalogue's set (`shoot.catalogue`), with its lamps on hand."""
    sweep(surface("White paper", (0.86, 0.865, 0.87), 0.8))
    softbox("Key", (-12.5, -7.5, 8), (0, 0, 2), (7, 16), key)
    softbox("Fill", (13, -9, 6), (0, 0, 2), (8, 15), fill)
    softbox("Top", (-3, 3, 14), (0, 0.5, 0), (10, 9), 10)
    softbox("Backdrop", (0, 9, 17), (0, 26, 7), (34, 9), back, behind_glass=False)
    black("Flag left", (-4.4, 2.2, 2.4), (0, 0, 2.4), (2.8, 9))
    black("Flag right", (4.4, 2.2, 2.4), (0, 0, 2.4), (2.8, 9))
    room(level)


def vials():
    """The same vial twice, in the same place: clear, and GHK-Cu's blue."""
    global CONTENTS
    out = {}
    for kind in ("liquid", "blue"):
        CONTENTS = kind
        out[kind] = place(SHEETS[0], yaw=YAW, seed=SEED)
    return out


def meshes(v):
    return [o for o in v.children_recursive if o.type == "MESH"]


def show(v, on):
    for o in meshes(v):
        o.hide_render = not on


def ink(v):
    """The label's print, replaced by one flat tone we can set."""
    nodes = []
    for m in {s.material for o in meshes(v) for s in o.material_slots if s.material}:
        if not m.name.startswith("Photo - Label") or "back" in m.name:
            continue
        t = m.node_tree
        tex = next((x for x in t.nodes if x.type == "TEX_IMAGE"), None)
        if not tex:
            continue
        flat = t.nodes.new("ShaderNodeRGB")
        for link in [k for k in t.links if k.from_node == tex]:
            t.links.new(flat.outputs[0], link.to_socket)
        nodes.append(flat)
    return nodes


def tone(nodes, c):
    for n in nodes:
        n.outputs[0].default_value = (c, c, c, 1)


def shoot(name, exr=False, samples=None):
    s = r.image_settings
    s.color_mode = "RGBA"
    if exr:
        s.file_format, s.color_depth = "OPEN_EXR", "32"
        scene.view_settings.view_transform = "Raw"
    else:
        s.file_format, s.color_depth = "PNG", "16"
        scene.view_settings.view_transform = "Khronos PBR Neutral"
    c.samples = samples or SAMPLES
    r.filepath = f"{DIR}/{JOB}-{name}." + ("exr" if exr else "png")
    if os.path.exists(r.filepath):
        return
    part = r.filepath.replace(f"{JOB}-", f"part-{JOB}-")
    whole, r.filepath = r.filepath, part
    bpy.ops.render.render(write_still=True)
    os.rename(part, whole)
    print("SHOT", name, flush=True)


def passes(vs, kinds):
    """White paper, black paper, for each filling; then where the paper is."""
    for kind in kinds:
        for other, v in vs.items():
            show(v, other == kind)
        nodes = ink(vs[kind])
        for name, value in (("white", 1), ("black", 0)):
            tone(nodes, value)
            shoot(name if kind == "liquid" else f"{kind}-{name}", True)
    v = vs["liquid"]
    for o in scene.objects:
        if o.type == "MESH":
            o.hide_render = not (o in v.children_recursive and o.name.split(".")[0] == "Label")
    m = next(s.material for o in meshes(v) for s in o.material_slots if s.material and s.material.name.startswith("Photo - Label") and "back" not in s.material.name)
    t = m.node_tree
    t.nodes.clear()
    o, e, uv = (t.nodes.new("ShaderNode" + k) for k in ("OutputMaterial", "Emission", "TexCoord"))
    add = t.nodes.new("ShaderNodeVectorMath")
    add.inputs[1].default_value = (0, 0, 1)
    t.links.new(uv.outputs["UV"], add.inputs[0])
    t.links.new(add.outputs[0], e.inputs[0])
    t.links.new(e.outputs[0], o.inputs[0])
    scene.world = None
    c.use_denoising = False
    r.film_transparent = False
    shoot("uv", True, 64)


YAW = 0
if JOB == "front":
    studio()
    vs = vials()
    camera((0, -27, 4.6), (0, 0, 1.90), 186, (0, -0.45, 2), 90)
    exec(compile(settings, "settings", "exec"))
    # The same view, on a longer or shorter lens, shifted, until the vial stands
    # exactly where every other picture of it stands (`catalogueStills.BOX`).
    cam, W, H = scene.camera.data, r.resolution_x, r.resolution_y

    def bounds():
        bpy.context.view_layer.update()
        p = [world_to_camera_view(scene, scene.camera, o.matrix_world @ q.co) for o in meshes(vs["liquid"]) for q in o.data.vertices]
        return min(q.x for q in p), 1 - max(q.y for q in p), max(q.x for q in p), 1 - min(q.y for q in p)

    top, bottom = 301 / 2000, 1636 / 2000
    for _ in range(5):
        b = bounds()
        cam.lens *= (bottom - top) / (b[3] - b[1])
        b = bounds()
        cam.shift_x += ((b[0] + b[2]) / 2 - 0.5) * W / H
        cam.shift_y -= (b[1] + b[3]) / 2 - (top + bottom) / 2
    json.dump({"box": bounds(), "size": [W, H]}, open(f"{DIR}/front.json", "w"))
    everything = [o for v in vs.values() for o in meshes(v)]
    show(vs["blue"], False)
    for o in everything:
        o.visible_camera = o.visible_transmission = False
    shoot("ground")
    for o in everything:
        o.visible_camera = o.visible_transmission = True
    # The silhouette: the vial's own outline, filled.
    r.film_transparent, c.film_transparent_glass = True, False
    paper = [o for o in scene.objects if o.type == "MESH" and o.name.startswith("Backdrop")]
    for o in paper:
        o.visible_camera = False
    shoot("mask", samples=48)
    for o in paper:
        o.visible_camera = True
    r.film_transparent = False
    passes(vs, ("liquid", "blue"))
elif JOB == "detail":
    # Raked from the left so the paper has a grain, filled from the right so the
    # last letter of the longest name is as black as the first.
    studio(back=3.0, key=17, fill=8.5, level=0.18)
    softbox("Name", (3.5, -15, 6), (0, 0, 1.6), (5, 5), 5)
    YAW = -9
    vs = vials()
    camera((-2.9, -18, 4.3), (0.0, 0, 1.80), 232, (-0.13, -0.80, 1.75), 26)
    exec(compile(settings, "settings", "exec"))
    passes(vs, ("liquid",))
elif JOB == "angle":
    studio(back=8.6)
    for o in scene.objects:  # from above the flags' own shadows come into frame
        if o.name.startswith("Flag"):
            o.visible_shadow = o.visible_diffuse = False
    YAW = -20
    vs = vials()
    camera((-9, -24, 15.5), (0.05, 0, 1.76), 186, (-0.2, -0.45, 2.4), 64)
    exec(compile(settings, "settings", "exec"))
    passes(vs, ("liquid", "blue"))
else:
    CONTENTS = "liquid"
    studio(back=5.5, key=22, fill=3.4)
    place(SHEETS[0], yaw=0, seed=SEED)
    softbox("Edge", (7, 4, 5), (0, 0, 3), (1.2, 8), 30, (0.86, 0.92, 1))
    views = {
        "cap": ((-5.5, -13, 11.5), (-0.05, -0.10, 3.74), 400, (0, -0.55, 3.86), 44),
        "crimp": ((-1.5, -17, 3.6), (0.0, 0, 3.44), 560, (0, -0.65, 3.4), 40),
        "neck": ((1.2, -17, 3.6), (0.0, 0, 2.92), 420, (0, -0.60, 2.9), 40),
        "paper": ((-3.6, -14, 4.4), (0.12, -0.80, 2.12), 480, (0.05, -0.80, 2.05), 24),
        "foot": ((0.6, -17, 2.3), (0.0, 0, 0.42), 420, (0, -0.78, 0.4), 36),
        "seal": ((-3.0, -16, 6.5), (0.25, 0, 3.66), 330, (0.1, -0.68, 3.6), 40),
    }
    first = True
    for name, view in views.items():
        if arg("--only") and name not in arg("--only").split(","):
            continue
        camera(*view)
        if first:
            exec(compile(settings, "settings", "exec"))
            r.resolution_x = r.resolution_y = WIDTH
            first = False
        shoot(name)
