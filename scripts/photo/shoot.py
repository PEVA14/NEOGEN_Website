"""
SHOOT A VIAL — a photographic studio in Blender Cycles.

  /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup \
    -P scripts/photo/shoot.py -- --set clinical --label <sheet.png> --out <file.png>

  --set       catalogue | clinical | physical | editorial
  --label     printed artwork from `label.mjs`; editorial takes three, by commas
  --contents  liquid (the owner's decision) | powder | empty
  --box       the box's print, from `box-art.mjs` (editorial)
  --width     output width; the frame is 4:5                       (default 1600)
  --samples   light paths per pixel                                (default 256)
  --crop      x0,y0,x1,y1 as fractions from the bottom left: render only that
  --blend     also save the scene, to look at by hand

Each set is a function that places a backdrop, lamps, flags and a camera. The
vial never changes between them (`vial.py`).
"""
import math
import os
import sys

import bpy
from mathutils import Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import box  # noqa: E402
import vial  # noqa: E402
from vial import MM, Nodes  # noqa: E402

argv = sys.argv[sys.argv.index("--") + 1 :]


def flag(name, fallback=None):
    return argv[argv.index(name) + 1] if name in argv else fallback


SHEETS = [os.path.abspath(p) for p in flag("--label").split(",")]
OUT = os.path.abspath(flag("--out"))
BOX = os.path.abspath(flag("--box", "3d assets/photo/box"))
CONTENTS = flag("--contents", "liquid")
WIDTH = int(flag("--width", 1600))
SAMPLES = int(flag("--samples", 256))
SEED = int(flag("--seed", 1))  # no two vials are handled alike: label, seal and tubing vary

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene


# ---- the studio's kit -------------------------------------------------------


def aim(ob, at):
    ob.rotation_euler = (Vector(at) - ob.location).to_track_quat("-Z", "Y").to_euler()


def card(name, at, look, size, material):
    """A flat panel facing `look`. The camera does not see it; glass does."""
    w, h = size[0] / 2, size[1] / 2
    me = bpy.data.meshes.new(name)
    me.from_pydata([(-w, -h, 0), (w, -h, 0), (w, h, 0), (-w, h, 0)], [], [(3, 2, 1, 0)])
    uv = me.uv_layers.new(name="UVMap")
    for i, c in enumerate([(0, 1), (1, 1), (1, 0), (0, 0)]):
        uv.data[i].uv = c
    me.materials.append(material)
    ob = bpy.data.objects.new(name, me)
    scene.collection.objects.link(ob)
    ob.location = at
    aim(ob, look)
    ob.visible_camera = False
    return ob


def softbox(name, at, look, size, power, tone=(1, 1, 1), soft=0.35, behind_glass=True):
    """
    A diffused lamp: brightest in the middle, fading toward its edges, as cloth
    lit from behind does. `soft` is how much of the width the fade takes.
    """
    n = Nodes(name)
    uv = n.add("SeparateXYZ", {0: n.coords((1, 1, 1))})

    def edge(v):
        near = n.math("MINIMUM", v, n.math("SUBTRACT", 1.0, v))
        return n.add(
            "MapRange", {"Value": near, "From Min": 0.0, "From Max": soft, "To Min": 0.0, "To Max": 1.0},
            interpolation_type="SMOOTHSTEP",
        ).outputs[0]

    glow = n.math("MULTIPLY", edge(uv.outputs[0]), edge(uv.outputs[1]))
    front = n.math("SUBTRACT", 1.0, n.add("NewGeometry").outputs["Backfacing"])
    e = n.add("Emission", {"Color": (*tone, 1), "Strength": n.math("MULTIPLY", n.math("MULTIPLY", glow, front), power)})
    ob = card(name, at, look, size, n.surface(e.outputs[0]))
    ob.visible_transmission = behind_glass
    return ob


def black(name, at, look, size):
    """A flag: black card that puts a dark contour on glass and metal."""
    return card(name, at, look, size, vial.plain(name, (0.006, 0.006, 0.006), 0.9))


def sweep(material, depth=26, height=34, radius=9, width=90, front=-50):
    """Seamless paper: floor, curve and wall in one sheet."""
    line = [(front, 0)] + [(depth - radius + radius * math.sin(t), radius - radius * math.cos(t)) for t in (math.pi / 2 * i / 40 for i in range(41))]
    line.append((depth, height))
    verts = [(x, y, z) for y, z in line for x in (-width / 2, width / 2)]
    faces = [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(len(line) - 1)]
    return vial.finish("Backdrop", verts, faces, None, [material], None)


def block(name, at, size, material, bevel=0.06):
    bpy.ops.mesh.primitive_cube_add(size=1, location=at)
    ob = bpy.context.object
    ob.name = name
    ob.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    mod = ob.modifiers.new("Edge", "BEVEL")
    mod.width, mod.segments = bevel, 6
    ob.data.materials.append(material)
    ob.data.shade_smooth()
    ob.modifiers.new("Normals", "WEIGHTED_NORMAL")
    return ob


def camera(at, look, lens, focus, stop):
    """
    `stop` is the real f-number; the scene is in centimetres, hence / 100. Stops
    past f/45 stand for a focus stack, which is how a pack shot is made sharp.
    """
    data = bpy.data.cameras.new("Camera")
    data.sensor_fit, data.sensor_height = "VERTICAL", 36
    data.lens = lens
    data.dof.use_dof = True
    data.dof.aperture_fstop = stop / 100
    data.dof.aperture_blades = 9
    ob = bpy.data.objects.new("Camera", data)
    scene.collection.objects.link(ob)
    ob.location = at
    aim(ob, look)
    forward = (Vector(look) - ob.location).normalized()
    data.dof.focus_distance = (Vector(focus) - ob.location).dot(forward)
    scene.camera = ob
    return ob


def room(level, tone=(1, 1, 1)):
    world = bpy.data.worlds.new("Room")
    world.use_nodes = True
    bg = world.node_tree.nodes["Background"]
    bg.inputs[0].default_value, bg.inputs[1].default_value = (*tone, 1), level
    scene.world = world


def surface(name, colour, roughness=0.7, relief=0.0, scale=8.0, pits=0.0, clouds=0.0):
    """Matte paper, paint or stone: a base colour, a grain, and pits if asked."""
    n = Nodes(name)
    grain = n.noise(scale, "Object", detail=8, rough=0.62)
    cloud = n.noise(0.35, "Object", detail=5, rough=0.6)
    dark, light = (tuple(c * k for c in colour) for k in (1 - clouds, 1 + clouds))
    base = n.add("MixRGB", {0: n.range(cloud, 0, 1, 0.3, 0.7), 1: (*dark, 1), 2: (*light, 1)}).outputs[0]
    height = grain
    if pits:
        # Air bubbles in cement: the cells are pushed about so no pit is round.
        push = n.add("TexNoise", {"Vector": n.coords((1, 1, 1), "Object"), "Scale": 6.0, "Detail": 4.0})
        where = n.add("VectorMath", {0: n.coords((1, 1, 1), "Object"), 1: push.outputs[1]}, operation="ADD")
        cells = n.add("TexVoronoi", {"Vector": where.outputs[0], "Scale": 3.0, "Randomness": 1.0})
        hole = n.range(cells.outputs["Distance"], 1, 0, 0.02, 0.17)
        keep = n.range(n.noise(0.8, "Object", detail=2), 0, 1, 0.53, 0.68)
        hole = n.math("MULTIPLY", hole, keep)
        height = n.math("SUBTRACT", grain, n.math("MULTIPLY", hole, pits))
        base = n.add("MixRGB", {0: n.math("MULTIPLY", hole, 0.45), 1: base, 2: (*(c * 0.35 for c in colour), 1)}).outputs[0]
    b = n.add("BsdfPrincipled", {"Base Color": base, "Roughness": roughness, "Specular IOR Level": 0.3})
    if relief:
        n.set(b, "Normal", n.bump(height, relief))
    return n.surface(b.outputs[0])


def place(sheet, x=0.0, y=0.0, z=0.0, yaw=0.0, seed=1):
    ob = vial.build(sheet, CONTENTS, seed)
    ob.location = (x, y, z)
    ob.rotation_euler = (0, 0, math.radians(yaw))
    return ob


# ---- the three sets ---------------------------------------------------------


def clinical():
    """A. Bright field: white paper, two tall boxes, black flags for the edges."""
    sweep(surface("White paper", (0.86, 0.865, 0.87), 0.8))
    place(SHEETS[0], yaw=0)
    softbox("Key", (-12, -9, 8), (0, 0, 2), (8, 16), 14)
    softbox("Fill", (13, -9, 6), (0, 0, 2), (8, 15), 6.5)
    softbox("Top", (-3, 3, 14), (0, 0.5, 0), (10, 9), 11)
    softbox("Backdrop", (0, 9, 17), (0, 26, 7), (34, 9), 10.0, behind_glass=False)
    black("Flag left", (-4.4, 2.2, 2.4), (0, 0, 2.4), (2.8, 9))
    black("Flag right", (4.4, 2.2, 2.4), (0, 0, 2.4), (2.8, 9))
    room(0.22)
    camera((0, -27, 4.6), (0, 0, 1.93), 170, (0, -0.45, 2), 90)


def catalogue():
    """
    A, second calibration (2026-12-31): the same set, and four corrections. More
    key than fill, so the label turns; a darker room, so the vial is held to the
    ground by its own shadow; a longer lens; and its own seed for every vial.
    """
    sweep(surface("White paper", (0.86, 0.865, 0.87), 0.8))
    place(SHEETS[0], yaw=0, seed=SEED)
    softbox("Key", (-12.5, -7.5, 8), (0, 0, 2), (7, 16), 19)
    softbox("Fill", (13, -9, 6), (0, 0, 2), (8, 15), 4.4)
    softbox("Top", (-3, 3, 14), (0, 0.5, 0), (10, 9), 10)
    softbox("Backdrop", (0, 9, 17), (0, 26, 7), (34, 9), 10.4, behind_glass=False)
    black("Flag left", (-4.4, 2.2, 2.4), (0, 0, 2.4), (2.8, 9))
    black("Flag right", (4.4, 2.2, 2.4), (0, 0, 2.4), (2.8, 9))
    room(0.15)
    camera((0, -27, 4.6), (0, 0, 1.90), 186, (0, -0.45, 2), 90)


def physical():
    """B. One window-like key from the side, warm cement, a shadow with a shape."""
    wall = surface("Plaster", (0.62, 0.60, 0.57), 0.9, 0.25, 2.0, clouds=0.05)
    stone = surface("Cement", (0.52, 0.51, 0.49), 0.62, 0.09, 5.0, pits=1.6, clouds=0.2)
    sweep(wall, depth=15, radius=2)
    block("Slab", (1.0, -2.0, 0.0), (30, 16, 1.6), stone, 0.08)
    place(SHEETS[0], z=0.8, yaw=-3)
    softbox("Key", (-13, 1.5, 9), (0, 0, 2.2), (6, 8), 62, (1, 0.992, 0.978), 0.3)
    softbox("Front", (-9, -14, 8), (0, 0, 2.5), (8, 12), 6.2, (1, 0.99, 0.975))
    softbox("Wall", (-6, 4, 14), (2, 15, 6), (12, 6), 12, (1, 0.992, 0.978), behind_glass=False)
    black("Flag", (4.6, 0.8, 3), (0, 0, 3), (2.5, 8))
    room(0.2, (1, 0.99, 0.975))
    camera((-3.2, -25, 8.4), (0.25, 0, 2.52), 160, (0, -0.45, 2.7), 64)


def editorial():
    """C. Three strengths and the box they ship in: a composition, not a pack shot."""
    paper = surface("Cool paper", (0.64, 0.655, 0.675), 0.85, 0.02, 14)
    sweep(paper, depth=17, radius=6)
    block("Step", (3.85, 1.5, 0.8), (12.2, 5.4, 1.6), paper, 0.04)
    carton = box.build(BOX)
    carton.location = (2.15, 0.75, 1.6)
    carton.rotation_euler = (0, 0, math.radians(24))
    sheets = (SHEETS * 3)[:3]
    place(sheets[2], -1.45, 0.45, 1.6, -2, 3)
    place(sheets[1], -3.0, -1.7, 0, 2, 2)
    place(sheets[0], -0.02, -3.1, 0, -4, 1)
    softbox("Key", (-15, 0, 13), (0, 0, 1), (4.5, 4.5), 165, (1, 0.99, 0.97), 0.25)
    softbox("Front", (-9, -17, 9), (0, 0, 2), (10, 13), 5.6)
    # The box front faces away from the key; without this it is greyer than the labels.
    softbox("Box front", (15, -20, 13), (2.2, 0, 3.6), (9, 9), 9)
    softbox("Backdrop", (0, 6, 17), (0, 17, 7), (26, 8), 4.5, behind_glass=False)
    black("Flag", (7.5, 2, 5), (0, 0, 4), (2.5, 6))
    # Out of frame on the table: the foil mirrors its edge, and goes from navy to blue.
    black("Foil card", (13.5, -9.5, 0.1), (13.5, -9.5, 9), (8, 14))
    room(0.3, (0.96, 0.98, 1))
    camera((-3.4, -40, 10.8), (0.15, 0, 2.6), 143, (0, -1.6, 2.3), 80)


{"clinical": clinical, "catalogue": catalogue, "physical": physical, "editorial": editorial}[flag("--set", "clinical")]()


# ---- exposure ---------------------------------------------------------------

r = scene.render
r.engine = "CYCLES"
r.resolution_x, r.resolution_y, r.resolution_percentage = WIDTH, WIDTH * 5 // 4, 100
r.image_settings.file_format, r.image_settings.color_depth = "PNG", "16"
r.filepath = OUT
if flag("--crop"):
    r.border_min_x, r.border_min_y, r.border_max_x, r.border_max_y = map(float, flag("--crop").split(","))
    r.use_border = r.use_crop_to_border = True

prefs = bpy.context.preferences.addons["cycles"].preferences
prefs.compute_device_type = "METAL"
prefs.get_devices()
for d in prefs.devices:
    d.use = d.type == "METAL"

c = scene.cycles
c.device = "GPU"
c.samples, c.adaptive_threshold = SAMPLES, 0.006
c.max_bounces, c.transmission_bounces, c.glossy_bounces, c.diffuse_bounces = 40, 32, 12, 6
# Light through glass is the point: keep caustics, and keep them sharp.
c.caustics_reflective = c.caustics_refractive = True
c.blur_glossy, c.sample_clamp_indirect = 0.15, 12
c.use_denoising, c.denoiser = True, "OPENIMAGEDENOISE"
c.denoising_input_passes, c.denoising_prefilter = "RGB_ALBEDO_NORMAL", "ACCURATE"

# Product colour: what is printed is what is seen. No film "look".
scene.view_settings.view_transform = "Khronos PBR Neutral"
scene.view_settings.exposure = float(flag("--exposure", 0))

if flag("--blend"):
    bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(flag("--blend")))
bpy.ops.render.render(write_still=True)
