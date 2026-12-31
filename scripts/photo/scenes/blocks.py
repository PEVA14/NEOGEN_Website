"""
THE PHOTOGRAPHS OF "EXPLORA NEOGEN", one per block. Provisional labels; not the
production batch.

  Blender -b --factory-startup --python-exit-code 1 -P blocks.py -- \
      --scene products|research|label --assets <repo> --labels <dir with blank.png> --dir <out> [--width n] [--n samples]
"""
import os, random, sys
HERE = os.path.dirname(os.path.abspath(__file__))
def arg(n, d=None): return sys.argv[sys.argv.index(n) + 1] if n in sys.argv else d
ASSETS, DIR, SCENE = arg("--assets"), arg("--dir"), arg("--scene")
sys.argv += ["--shot", SCENE, "--out", DIR + "/x.png", "--label", "reta--60-mg", "--samples", arg("--n", "72")]
if "--width" not in sys.argv: sys.argv += ["--width", "2400"]
text = open(os.path.join(HERE, "studio.py")).read().replace('os.path.abspath(os.path.join(HERE, "../../../../.."))', repr(ASSETS))
text = text.replace('os.path.join(HERE, "display', 'os.path.join(ROOT, "docs/redesign/explorations/original-photographic/scripts/display')
head, tail = text.split("globals()[SHOT]()")
exec(compile(head, "studio-sets", "exec"))
_L = L
def L(i, d=arg("--labels")): p = os.path.join(d, i + ".png"); return p if os.path.exists(p) else _L(i)

def products():
    """Late sun across a crowded table: long shadows, the words' side left bare."""
    frame(3, 2, 0.0)
    wall = surface("Lime wall", (0.74, 0.66, 0.54), 0.92, 0.16, 1.3, clouds=0.05); stone = travertine("Travertine", (0.68, 0.575, 0.44))
    sweep(wall, depth=6, radius=0.4); block("Table", (0, -4, -0.5), (60, 20, 1.0), stone, 0.05)
    block("Slab", (3.6, 1.7, 0.6), (6.4, 3.0, 1.2), stone, 0.05); block("Slab top", (5.0, 2.0, 1.75), (3.2, 2.2, 1.1), stone, 0.05)
    pose("ghk-cu--50-mg", (4.6, 1.8, 2.3), -8, contents="blue", seed=2); pose("tirzepatide--40-mg", (1.75, 1.2, 1.2), 4, seed=3)
    pose("reta--60-mg", (0.35, -2.0, 0), -5, seed=1); pose("semaglutide--10-mg", (3.0, -1.6, 0), 7, seed=4); pose("bpc157--5-mg", (5.5, -1.5, 0), -9, seed=6)
    d = Vector((0.82, 0.42, -0.40)).normalized(); sun(d, 6.2, (1, 0.86, 0.68), 0.7)
    side = Vector((0.46, -0.89, 0))
    for u, w in ((-13.4, 14), (-2.6, 0.5), (2.6, 0.5)):
        at = Vector((0.5, 0, 1.5)) - d * 26 + side * u; black("Bar", at, at + d, (w, 60))
    softbox("Sky", (-16, -20, 18), (0, 0, 1), (16, 12), 3.0, (0.93, 0.96, 1)); room(0.28, (0.95, 0.965, 1))
    camera((-1.0, -46, 9.5), (0.85, 0, 3.5), 200, (1.5, -2, 2), 45)

def research():
    """A reading room at night: sheets of paper, one lamp, one vial."""
    frame(3, 2, 0.0)
    dark = surface("Night wall", (0.045, 0.047, 0.055), 0.8, 0.1, 1.3, clouds=0.03)
    sweep(dark, depth=6, radius=0.6); block("Desk", (0, -4, -0.5), (60, 20, 1.0), surface("Desk", (0.05, 0.05, 0.055), 0.42, 0.03, 6), 0.05)
    rnd = random.Random(5); paper = surface("Sheet", (0.86, 0.85, 0.82), 0.8, 0.004, 40)
    for n in range(26): block("Sheet", (3.3 + rnd.uniform(-.12, .12), 0.2 + rnd.uniform(-.1, .1), 0.03 + n * 0.055), (5.2, 3.8, 0.04), paper, 0.004).rotation_euler[2] = rad(rnd.uniform(-5, 5))
    for x, y, a in ((-0.6, -2.9, 14), (0.4, -3.6, -9)): block("Loose", (x, y, 0.03 if a > 0 else 0.07), (3.6, 2.6, 0.03), paper, 0.004).rotation_euler[2] = rad(a)
    pose("selank--10-mg", (3.6, 0.1, 1.46), -8, seed=21)
    softbox("Lamp", (7.5, 1.5, 10.5), (3.0, 0, 1.4), (1.6, 1.6), 350, (1, 0.84, 0.62), 0.25, behind_glass=False)
    softbox("Edge", (0.6, 4.5, 5), (3.6, 0, 3), (0.8, 6), 26, (0.55, 0.70, 1), 0.3)
    softbox("Face", (-2, -12, 6), (3.6, 0, 3), (3, 5), 12, (1, 0.96, 0.9), 0.4); room(0.035, (0.8, 0.88, 1))
    camera((-1.0, -46, 11.5), (0.35, 0, 3.0), 205, (3.6, -0.9, 3), 30)

def label():
    """The blank label, close enough to write on."""
    frame(3, 2, 0.0)
    sweep(surface("Lime wall", (0.74, 0.68, 0.58), 0.92, 0.16, 1.3, clouds=0.05), depth=6, radius=0.4)
    pose("blank", (0, 0, 0), 0, seed=9)
    softbox("Window", (-9, -7, 7), (0, 0, 1.6), (3, 5), 34, (1, 0.93, 0.82), 0.3); softbox("Front", (3, -16, 7), (0, 0, 1.8), (9, 9), 7, (1, 0.98, 0.95)); room(0.22)
    camera((0, -30, 1.72), (0, 0, 1.72), 100, (0, -0.95, 1.7), 40); k = scene.camera.data; k.type = "ORTHO"; k.sensor_fit = "HORIZONTAL"; k.ortho_scale = 2.05; k.dof.use_dof = False

globals()[SCENE]()
exec(compile(tail.split("if PASS:")[0], "studio-exposure", "exec"))
r.image_settings.file_format, r.image_settings.color_mode, r.image_settings.color_depth = "PNG", "RGB", "8"; r.filepath = f"{DIR}/{SCENE}.png"; bpy.ops.render.render(write_still=True)
