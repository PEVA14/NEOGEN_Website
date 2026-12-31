"""
A SCENE IN LAYERS — for the pages where one vial has to move on its own.

`studio.py` (the exploration's sets) photographs each scene whole. This opens
the same sets and photographs them apart: the ground without its vials (their
shadows and reflections stay on it), and each vial alone, clear where its glass
is clear. Recombined, they are the picture.

  Blender -b --factory-startup --python-exit-code 1 -P layers.py -- \
      --assets <repo with "3d assets"> --job shelf|world_reta|world_glow|world_ghk|row --dir <out>

PROVISIONAL. Labels are not verified against the physical products, and this is
not the catalogue's render batch: a handful of set-ups, one label each;
`relabel-layers.py` sets the rest by arithmetic.
"""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
def arg(n, d=None): return sys.argv[sys.argv.index(n) + 1] if n in sys.argv else d
ASSETS, JOB, DIR = arg("--assets"), arg("--job"), arg("--dir")
MAINS = {"shelf": "reta--60-mg", "world_reta": "reta--60-mg", "world_glow": "glow--70-mg", "world_ghk": "ghk-cu--50-mg", "row": "reta--60-mg", "macro_label": "reta--60-mg"}
WIDTHS = {"shelf": 1600, "row": 2400, "macro_label": 1280}
sys.argv += ["--shot", JOB, "--out", DIR + "/x.png", "--label", MAINS[JOB], "--width", str(WIDTHS.get(JOB, 1920)), "--samples", arg("--n", "96")]
text = open(os.path.join(HERE, "studio.py")).read().replace('os.path.abspath(os.path.join(HERE, "../../../../.."))', repr(ASSETS))
text = text.replace('os.path.join(HERE, "display', 'os.path.join(ROOT, "docs/redesign/explorations/original-photographic/scripts/display')
head, tail = text.split("globals()[SHOT]()")
MADE = []
exec(compile(head, "studio-sets", "exec"))
_pose = pose
def pose(*a, **k):
    v = _pose(*a, **k); MADE.append(v); return v
if JOB.startswith("world"): frame = lambda w, h, exposure=0.0, alpha=False: FRAME.update(aspect=(8, 5), exposure=exposure, alpha=False)
globals()[SHOT]()
if JOB == "row": MADE[0]["front"] = 1
exec(compile(tail.split("if PASS:")[0], "studio-exposure", "exec"))
from bpy_extras.object_utils import world_to_camera_view

def meshes(v): return [o for o in v.children_recursive if o.type == "MESH"]
def bounds(v):
    bpy.context.view_layer.update(); p = [world_to_camera_view(scene, scene.camera, o.matrix_world @ c.co) for o in meshes(v) for c in o.data.vertices]
    xs, ys = [q.x for q in p], [1 - q.y for q in p]; return min(xs), min(ys), max(xs), max(ys)
def fit(v, cx, top, bottom):
    """Same camera position, longer or shorter lens, shifted: the vial lands in the box asked for."""
    cam = scene.camera.data; W, H = r.resolution_x, r.resolution_y; big = max(W, H)
    for _ in range(4):
        x0, y0, x1, y1 = bounds(v); cam.lens *= (bottom - top) / (y1 - y0)
        x0, y0, x1, y1 = bounds(v); cam.shift_x += ((x0 + x1) / 2 - cx) * W / big; cam.shift_y -= ((y0 + y1) / 2 - (top + bottom) / 2) * H / big
lamps = [o for o in scene.objects if o.type == "LIGHT"]
own = {o for v in MADE for o in v.children_recursive}
SET = [o for o in scene.objects if o.type == "MESH" and o not in own]
SEEN = {o: (o.visible_camera, o.visible_transmission) for o in scene.objects}
def see(o, on):
    a, b = SEEN[o]; o.visible_camera, o.visible_transmission = (a, b) if on else (False, False)
def only(vials, ground):
    for o in SET: see(o, ground)
    for v in MADE:
        for o in v.children_recursive: see(o, v in vials)
    r.film_transparent = scene.cycles.film_transparent_glass = not ground
    r.image_settings.color_mode = "RGB" if ground else "RGBA"
def shoot(name, exr=False):
    s = r.image_settings
    if exr: s.file_format, s.color_depth = "OPEN_EXR", "32"
    else: s.file_format, s.color_depth = "PNG", "16"
    r.filepath = f"{DIR}/{JOB}-{name}." + ("exr" if exr else "png")
    if os.path.exists(r.filepath): return
    bpy.ops.render.render(write_still=True); print("SHOT", name, flush=True)
def border(b, pad):
    r.use_border, r.use_crop_to_border = True, False
    r.border_min_x, r.border_max_x = max(0, b[0] - pad), min(1, b[2] + pad); r.border_min_y, r.border_max_y = max(0, 1 - b[3] - pad * 2), min(1, 1 - b[1] + pad * 2)

if JOB != "row":
    v = MADE[0]
    if JOB == "macro_label": pass
    elif JOB == "shelf": fit(v, 800 / 1600, 301 / 2000, 1636 / 2000)   # catalogueStills.BOX, less its padding
    else: fit(v, 0.30, 0.165, 0.775)
    b = bounds(v); json.dump({"box": b, "size": [r.resolution_x, r.resolution_y], "exposure": scene.view_settings.exposure}, open(f"{DIR}/{JOB}.json", "w"))
    if JOB != "macro_label": only([], True); shoot("ground"); border(b, 0.012); only([v], False)
    label = next(x for x in bpy.data.materials if x.name.startswith("Photo - Label") and "back" not in x.name); t = label.node_tree
    tex = next(x for x in t.nodes if x.type == "TEX_IMAGE"); ink = t.nodes.new("ShaderNodeRGB")
    for link in [k for k in t.links if k.from_node == tex]: t.links.new(ink.outputs[0], link.to_socket)
    scene.view_settings.view_transform = "Raw"
    for n, c in (("white", 1), ("black", 0)): ink.outputs[0].default_value = (c, c, c, 1); shoot(n, True)
    if JOB == "shelf":   # GHK-Cu's vial: the same place, its own contents
        ink.outputs[0].default_value = (1, 1, 1, 1)
        for o in meshes(v): o.hide_render = True
        g = pose("ghk-cu--50-mg", (0, 0, 0), contents="blue"); own |= set(g.children_recursive)
        for o in g.children_recursive: SEEN[o] = (True, True)
        only([g], False)
        for m in {s.material for o in meshes(g) for s in o.material_slots if s.material and s.material.name.startswith("Photo - Label") and "back" not in s.material.name}:
            tt = m.node_tree; x = next((x for x in tt.nodes if x.type == "TEX_IMAGE"), None)
            if x:
                k = tt.nodes.new("ShaderNodeRGB"); k.name = "INK"
                for link in [q for q in tt.links if q.from_node == x]: tt.links.new(k.outputs[0], link.to_socket)
        for n, c in (("blue-white", 1), ("blue-black", 0)):
            for m in bpy.data.materials:
                if m.node_tree and "INK" in m.node_tree.nodes: m.node_tree.nodes["INK"].outputs[0].default_value = (c, c, c, 1)
            shoot(n, True)
        for o in meshes(g): o.hide_render = True
        for o in meshes(v): o.hide_render = False
    if JOB != "macro_label": only([v], False)
    for o in scene.objects:
        if o.type == "MESH" and not (o in v.children_recursive and o.name.split(".")[0] == "Label"): o.hide_render = True
    t.nodes.clear(); o, e, uv = (t.nodes.new("ShaderNode" + k) for k in ("OutputMaterial", "Emission", "TexCoord"))
    add = t.nodes.new("ShaderNodeVectorMath"); add.inputs[1].default_value = (0, 0, 1); t.links.new(uv.outputs["UV"], add.inputs[0]); t.links.new(add.outputs[0], e.inputs[0]); t.links.new(e.outputs[0], o.inputs[0])
    r.film_transparent = False; scene.world = None; c = scene.cycles; c.use_denoising = False; c.samples = 64; scene.view_settings.exposure = 0
    shoot("uv", True)
else:
    boxes = [bounds(v) for v in MADE]
    json.dump({"boxes": boxes, "size": [r.resolution_x, r.resolution_y]}, open(f"{DIR}/row.json", "w"))
    only([], True); shoot("ground")
    for v in MADE:
        for o in meshes(v): o.hide_render = True
    shoot("empty")
    for v in MADE:
        for o in meshes(v): o.hide_render = False
    for k, v in enumerate(MADE): border(boxes[k], 0.02 + 0.004 * k); only([v], False); shoot(f"vial-{k}")
    dof = scene.camera.data.dof; was = dof.focus_distance if not dof.focus_object else None
    # The light that runs over the metal: every lamp off, one tall strip in front of each vial.
    for l in lamps: l.hide_render = True
    scene.world.node_tree.nodes["Background"].inputs[1].default_value = 0
    for k, v in enumerate(MADE):
        x, y, _ = v.location
        s = [softbox("Glint", (x - 3.2, y - 8, 4.4), (x, y, 3), (2.6, 7), 34, (0.90, 0.95, 1), 0.3), softbox("Glint", (x + 3.6, y - 7, 4.4), (x, y, 3), (1.2, 7), 26, (0.6, 0.75, 1), 0.3)]
        border(boxes[k], 0.02 + 0.004 * k); only([v], False); shoot(f"glint-{k}")
        for q in s: q.hide_render = True
