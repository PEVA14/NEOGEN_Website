"""
THE BAG'S LEDGE (2026-12-31): one pale stone ledge in the late sun of "every
purchase includes more" (`explora.py`, `late_sun`), with nothing on it.

The bag stands the customer's own vials there. Their pictures already exist, one
per presentation (`presentationStills.frontFile`), so nothing is photographed
per product: this file makes the empty ledge, the shadow ONE vial casts on it,
and the ledge with the carton. The camera has no perspective and is pitched as
the cut-outs' was, so a vial and its shadow can stand anywhere along it.

  Blender -b --factory-startup --python-exit-code 1 -P bolsa.py -- \
      --scene ledge|cast|carton --assets <repo with "3d assets"> --labels <its candidate-v2 labels> --out x.png [--n 96]

`scripts/photo/bag.mjs` turns the three into what the page uses.
"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
source = open(os.path.join(HERE, "explora.py")).read()
head, tail = source.split("globals()[SCENE]()")

SETS = '''
# Centimetres. 30 wide, 8.4 high: 128 px per cm at 3840.
ACROSS, HIGH, PITCH, FRONT, WALL = 30.0, 8.4, rad(5.7), 0.80, 2.7

def ledge():
    FRAME["aspect"] = (ACROSS, HIGH)
    lime = surface("Lime wall", (0.80, 0.755, 0.68), 0.92, 0.14, 1.3, clouds=0.05)
    st = travertine("Travertine", (0.72, 0.66, 0.57))
    block("Wall", (0, WALL + 0.2, 6), (90, 0.4, 40), lime, 0.01)
    block("Ledge", (0, WALL / 2 - 0.95, -FRONT / 2), (90, WALL + 1.9, FRONT), st, 0.045)
    sun(Vector((0.66, 0.55, -0.47)).normalized(), 4.4, (1, 0.90, 0.76), 1.3)
    softbox("Sky", (-12, -22, 14), (0, 0, 2), (18, 16), 3.0, (0.95, 0.97, 1))
    room(0.27, (0.96, 0.97, 1))
    # The picture ends where the stone does.
    low = -FRONT * math.cos(PITCH) + 1.9 * math.sin(PITCH) * -1
    mid = low + HIGH / 2 + 0.02
    cam = camera((0, -60 * math.cos(PITCH), mid / math.cos(PITCH) + 60 * math.sin(PITCH)), (0, 0, mid / math.cos(PITCH)), 100, (0, 0, 0), 40)
    k = cam.data; k.type, k.sensor_fit, k.ortho_scale = "ORTHO", "HORIZONTAL", ACROSS; k.dof.use_dof = False

def cast():
    """The same ledge under a vial the camera cannot see."""
    ledge(); ob = pose("tirzepatide--10-mg", (-9, 0, 0), 0, seed=5)
    for o in ob.children_recursive: o.visible_camera = o.visible_glossy = o.visible_transmission = False
    R_ = max(v.co.x for o in ob.children_recursive if o.type == "MESH" for v in o.data.vertices)
    H_ = max(v.co.z for o in ob.children_recursive if o.type == "MESH" for v in o.data.vertices)
    RECTS["body"] = (-9 - R_, -9 + R_, 0, H_, 0); RECTS["foot"] = (-9 - R_, -9 + R_, 0, 0.01, -R_)

def carton():
    ledge(); c = box.build(os.path.join(ASSETS, "3d assets/photo/box"))
    c.location, c.rotation_euler = (11.2, 0.55, 0), (0, 0, rad(15))
    softbox("Foil", (26, -20, 12), (11, 0, 3), (9, 9), 5, WARM)
'''
__file__ = os.path.join(HERE, "explora.py")
exec(compile(head + SETS + "\nglobals()[SCENE]()" + tail, "bolsa-sets", "exec"))
