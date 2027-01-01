"""
THE THREE NEW "EXPLORA NEOGEN" SETS (2026-12-31). Provisional labels.

  poly    one vial lying across the window, photographed eight times in eight
          lights by one fixed camera: cut between them anywhere, the vial goes on
  quarry  the five doors as real blocks of stone and pigment, seen square on, so
          the page can set its type on their faces
  field   sixty caps from above

  And the editorial set (`--scene familia|gama|sombra|piramide|repisa|apoyado|
  insignia|espejo`): groups and compositions with the catalogue's own labels.

  Blender -b --factory-startup --python-exit-code 1 -P explora.py -- --scene poly --light sun \
      --assets <repo> --labels <dir with blank.png> --out x.png [--tall] [--bare] [--width n] [--n samples] [--lamp k]
"""
import json, os, random, sys
HERE = os.path.dirname(os.path.abspath(__file__))
def arg(n, d=None): return sys.argv[sys.argv.index(n) + 1] if n in sys.argv else d
ASSETS, SCENE, TALL = arg("--assets"), arg("--scene"), "--tall" in sys.argv
OUT_FILE = os.path.abspath(arg("--out"))
sys.argv += ["--shot", SCENE, "--label", "reta--60-mg", "--samples", arg("--n", "72")]
if "--width" not in sys.argv: sys.argv += ["--width", "2400"]
text = open(os.path.join(HERE, "studio.py")).read().replace('os.path.abspath(os.path.join(HERE, "../../../../.."))', repr(ASSETS))
text = text.replace('WIDE = bpy.data.fonts.load(os.path.join(HERE, "display-wide.ttf"))', "WIDE = None").replace('FONT = bpy.data.fonts.load(os.path.join(HERE, "display.ttf"))', "FONT = None")
text = text.replace('"3d assets/photo/catalogue/labels"', '"3d assets/photo/candidate-v2/labels"')
head, tail = text.split("globals()[SHOT]()")
exec(compile(head, "studio-sets", "exec"))
_L = L
def L(i, d=arg("--labels")): p = os.path.join(d, i + ".png"); return p if os.path.exists(p) else _L(i)

# The eight areas' own colours (src/styles/areas.css), in the page's order.
def lin(h): return tuple(((v / 12.92) if v <= .04045 else ((v + .055) / 1.055) ** 2.4) for v in (int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)))
AREAS = [lin(h) for h in ("#4a6fa5", "#b07a5a", "#4f6b5c", "#2e7f86", "#c79a4e", "#5b5a8f", "#a5605a", "#7c7f3a")]
def sober(c, k=0.34): m = sum(c) / 3; return tuple(v * (1 - k) + m * k for v in c)

def pigment(name, colour, relief=0.06, deep=1.0):
    """Lime wash loaded with pigment: matte, brushed, never one flat tone."""
    n = Nodes(name)
    cloud = n.noise((0.5, 0.5, 0.9), "Object", detail=7, rough=0.62); brush = n.noise((0.7, 9, 9), "Object", detail=5, rough=0.6); grit = n.noise(26, "Object", detail=4, rough=0.7)
    a, c = tuple(x * 0.60 * deep for x in colour), tuple(min(1, (x * 1.12 + 0.010) * deep) for x in colour)
    k = n.math("ADD", n.math("MULTIPLY", cloud, 0.88), n.math("MULTIPLY", brush, 0.12))
    tone = n.add("MixRGB", {0: n.range(k, 0, 1, 0.34, 0.66), 1: (*a, 1), 2: (*c, 1)}).outputs[0]
    h = n.math("ADD", n.math("MULTIPLY", brush, 0.5), n.math("MULTIPLY", grit, 0.5))
    b = n.add("BsdfPrincipled", {"Base Color": tone, "Roughness": 0.92, "Specular IOR Level": 0.18, "Normal": n.bump(h, relief)})
    return n.surface(b.outputs[0])

def ortho(scale, at, look, w, h, roll=False):
    frame(w, h, 0.0); cam = camera(at, look, 100, look, 40); k = cam.data
    k.type, k.sensor_fit, k.ortho_scale = "ORTHO", "HORIZONTAL", scale; k.dof.use_dof = False
    if roll: cam.rotation_euler = Matrix(((0, -0.0, 0), (0, 0, 0), (0, 0, 0))).to_euler() if False else Matrix((Vector((0, 0, -1)), Vector((1, 0, 0)), Vector((0, -1, 0)))).transposed().to_euler()
    return cam

def poly():
    """The vial against a wall, touching it. Landscape turns the camera, not the vial: the cap is at the left."""
    light = arg("--light")
    walls = {
        "sun": surface("Lime", (0.74, 0.635, 0.49), 0.92, 0.16, 1.3, clouds=0.06),
        "page": vial.plain("Page", (0.80, 0.798, 0.792), 1),  # the site's own white: `page-light.mjs` takes the wall out
        "night": surface("Night", (0.020, 0.022, 0.028), 0.7, 0.08, 1.6, clouds=0.1),
        "paper": surface("Paper", (0.80, 0.795, 0.78), 0.9, 0.03, 10),
        "clay": surface("Clay", (0.58, 0.53, 0.45), 0.92, 0.12, 1.4, clouds=0.05),
        "reta": metal("Blue steel", (0.045, 0.075, 0.16), 0.36, (0.3, 50, 50), 0.003),
        "glow": pigment("Amber wall", (0.42, 0.17, 0.028)),
        "chart": surface("Clay", (0.58, 0.53, 0.45), 0.92, 0.12, 1.4), "ghk": metal("Copper", (0.62, 0.27, 0.15), 0.34, (0.4, 45, 45), 0.006),
    }
    y = 0.815
    me = bpy.data.meshes.new("Wall"); me.from_pydata([(-9, y, -9), (9, y, -9), (9, y, 13), (-9, y, 13)], [], [(0, 1, 2, 3)]); me.materials.append(walls[light])
    ob = bpy.data.objects.new("Wall", me); scene.collection.objects.link(ob)
    if light == "chart":  # the eight colours from end to end, seen through the glass
        for k, colour in enumerate(AREAS): block("Chart", (0, y + 0.012, 3.70 - k * 0.51), (9, 0.03, 0.51), pigment("Pigment", sober(colour, 0.2), deep=0.9), 0.004)
    if light == "clay":   # a colour chart under the vial, where this light's panel is
        z1, z0 = 4.065 - 0.62 * 4.25, 4.065 - 0.81 * 4.25; step = (z1 - z0) / 8
        for k, colour in enumerate(AREAS): block("Chart", (0, y - 0.012, z1 - step * (k + .5)), (9, 0.024, step - 0.012), pigment("Pigment", colour), 0.004)
    who = {"sun": "semaglutide--10-mg", "page": "semaglutide--10-mg", "paper": "clean", "clay": "clean"}.get(light, "blank")
    if "--bare" not in sys.argv: pose(who, (0, 0, 0), 0, contents="blue" if light == "ghk" else "liquid", seed=4)
    V = (0, 0, 1.9)
    if light == "sun":
        sun(Vector((-0.52, 0.62, -0.58)), 6.4, (1, 0.86, 0.67), 0.8); softbox("Sky", (4, -18, 8), V, (14, 12), 4.2, (0.95, 0.97, 1)); room(0.28, (0.96, 0.97, 1))
    elif light == "page":  # the same sun, higher and softer: its shadow ends inside the picture
        sun(Vector((-0.40, 0.84, -0.44)), 3.6, (1, 0.975, 0.94), 7); softbox("Sky", (4, -18, 8), V, (14, 12), 5.2, (0.98, 0.99, 1)); room(0.34, (0.98, 0.99, 1))
    elif light == "night":
        softbox("Edge", (5.2, -0.6, 3.4), V, (0.7, 7), 58, (0.72, 0.84, 1), 0.3); softbox("Low", (-5, -1.4, 2.6), V, (0.6, 7), 20, (1, 0.86, 0.68), 0.3)
        softbox("Pool", (2.5, -5, 7), (0, 0.8, 2.9), (1.2, 1.2), 60, (0.75, 0.85, 1), 0.3, behind_glass=False); room(0.02, (0.7, 0.82, 1))
    elif light == "paper":
        softbox("Window", (7, -7, 6), V, (6, 8), 17, (1, 0.99, 0.975)); softbox("Front", (-4, -16, 3), V, (10, 12), 5.6); black("Flag", (-3.2, -1.0, 2), V, (1.2, 8)); room(0.3)
    elif light in ("clay", "chart"):
        softbox("Window", (7, -8, 7), V, (4, 6), 27, (1, 0.965, 0.91)); softbox("Front", (-4, -16, 3), V, (10, 12), 4.2, (1, 0.98, 0.95)); room(0.24, (1, 0.98, 0.95))
    elif light == "reta":
        softbox("Edge", (5, -1.6, 1), V, (0.9, 8), 60, (0.35, 0.56, 1), 0.3); softbox("Edge 2", (-5, -1.2, 1), V, (0.7, 8), 34, (0.55, 0.74, 1), 0.3); softbox("Front", (3, -15, 4), V, (5, 9), 7, (0.86, 0.93, 1)); room(0.03, (0.4, 0.6, 1))
    elif light == "glow":
        sun(Vector((-0.60, 0.55, -0.40)), 5.2, (1, 0.72, 0.38), 1.6); softbox("Edge", (-5, -1.2, 1), V, (0.8, 8), 26, (1, 0.70, 0.34), 0.3); softbox("Front", (3, -15, 4), V, (6, 9), 4.4, (1, 0.93, 0.82)); room(0.06, (1, 0.66, 0.36))
    else:
        softbox("Key", (6, -6, 5), V, (3, 8), 26, (1, 0.93, 0.86), 0.35); softbox("Edge", (-5, -1.2, 1), V, (0.8, 8), 22, (1, 0.70, 0.48), 0.3); softbox("Front", (-3, -15, 4), V, (6, 9), 3.4, (1, 0.96, 0.92)); room(0.05, (1, 0.82, 0.7))
    if TALL: ortho(4.25, (0, -30, 1.94), (0, 0, 1.94), 1, 1)
    else: ortho(4.25, (0, -30, 1.94), (0, 0, 1.94), 8, 5, True)

def field():
    """Sixty-odd caps from above, packed as they are packed, in low sun."""
    frame(4, 3, 0.0); block("Tray", (0, 0, -0.3), (40, 40, 0.6), surface("Tray", (0.50, 0.44, 0.35), 0.9, 0.05, 5), 0.02)
    first = pose("blank", (0, 0, 0), 0, contents="empty", seed=3); rnd = random.Random(4)
    for j in range(-6, 7):
        for i in range(-7, 8):
            if (i, j) == (0, 0) or (i, j) == (2, 1): continue   # one is out: the tray shows how deep they stand
            x, yy = i * 1.72 + (j % 2) * 0.86, j * 1.50
            e = bpy.data.objects.new("Vial", None); scene.collection.objects.link(e); e.location, e.rotation_euler = (x + rnd.uniform(-.02, .02), yy + rnd.uniform(-.02, .02), rnd.uniform(-.03, .03)), (0, 0, rnd.uniform(0, 6))
            for o in first.children_recursive:
                if o.type == "MESH": c = o.copy(); scene.collection.objects.link(c); c.parent = e
    sun(Vector((0.80, 0.34, -0.42)), 5.6, (1, 0.90, 0.74), 1.0); softbox("Sky", (-8, -6, 20), (0, 0, 3), (14, 14), 3.0, (0.95, 0.97, 1)); room(0.22, (0.95, 0.97, 1))
    camera((1.4, -9, 40), (0.5, 0, 3.6), 110, (0.5, -0.5, 3.87), 22)

RECTS = {}
def monolith(name, x0, x1, z0, z1, material, y=0.0, depth=5.0, bevel=0.035):
    ob = block(name, ((x0 + x1) / 2, y + depth / 2, (z0 + z1) / 2), (x1 - x0 - 0.03, depth, z1 - z0 - 0.015), material, bevel)
    RECTS[name] = (x0, x1, z0, z1, y); return ob

def quarry():
    lime = surface("Lime wall", (0.62, 0.555, 0.455), 0.92, 0.16, 0.9, clouds=0.07)
    warm = travertine("Travertine", (0.56, 0.455, 0.325)); white = surface("Plaster", (0.76, 0.735, 0.685), 0.88, 0.07, 5, clouds=0.04)
    coal = surface("Basalt", (0.030, 0.032, 0.037), 0.62, 0.10, 5, pits=0.7, clouds=0.25)
    steel, amber, cu = metal("Blue steel", (0.045, 0.085, 0.22), 0.34, (0.3, 50, 50), 0.003), pigment("Amber", (0.34, 0.165, 0.040), deep=0.9), metal("Copper", (0.56, 0.235, 0.125), 0.31, (0.4, 45, 45), 0.006)
    lamp = arg("--lamp")
    if not TALL:
        W, H, S = 30.0, 15.8, "wide"
        monolith("products", 0, 7.7, 0, 6.7, warm); monolith("research", 7.7, 13.3, 0, 9.4, coal, 0.4)
        for k, colour in enumerate(AREAS): monolith(f"area-{k}", 13.3 + (k % 4) * 2.2, 13.3 + (k % 4 + 1) * 2.2, 2.35 * (1 - k // 4), 2.35 * (2 - k // 4), pigment(f"Pigment {k}", sober(colour), deep=0.52), (0.10, -0.05, 0.16, 0.02, -0.08, 0.12, 0.0, 0.18)[k], 4.6)
        monolith("search", 13.3, 22.1, 4.7, 7.7, white, 0.25, 4.4)
        for name, x, z, m in (("reta", 22.1, 4.9, steel), ("glow", 24.75, 7.3, amber), ("ghk", 27.4, 6.0, cu)): monolith(name, x, x + 2.65, 0, z, m, 0.05 if name != "glow" else 0.5, 4.6)
        T = 1.15   # how far in from the face the vials stand
        for i, x, s in (("semaglutide--10-mg", 1.45, 3), ("tirzepatide--40-mg", 3.35, 5), ("bpc157--5-mg", 5.95, 8)): pose(i, (x, T + (0.9 if s == 5 else 0), 6.7), (-5, 3, -7)[(s - 3) // 2 if s < 8 else 2], seed=s)
        pose("selank--10-mg", (10.6, T + 0.4, 9.4), -4, seed=9)
        pose("blank", (18.6, 1.6, 7.7 + 0.81), yaw=0, tilt=90, seed=6)
        pose("reta--60-mg", (23.42, T, 4.9), -3, seed=1); pose("glow--70-mg", (26.07, T + .45, 7.3), 3, seed=2); pose("ghk-cu--50-mg", (28.72, T, 6.0), -4, contents="blue", seed=11)
        mid = Vector((W / 2, 0, H / 2 - 0.55))
    else:
        W, H, S = 12.0, 24.6, "tall"
        for name, x, m in (("reta", 0, steel), ("glow", 4, amber), ("ghk", 8, cu)):   # three niches, each its own light
            monolith(name, x, x + 4, 0, 1.05, m, 0, 6); block("Back", (x + 2, 3.7, 3.3), (4, 0.4, 5), m, 0.01)
        for x in (0.12, 4, 8, 11.88): block("Pier", (x, 1.75, 3.2), (0.24, 3.5, 4.4), warm, 0.03)
        for k, colour in enumerate(AREAS): monolith(f"area-{k}", (k % 4) * 3, (k % 4 + 1) * 3, 5.4 + 2.5 * (1 - k // 4), 5.4 + 2.5 * (2 - k // 4), pigment(f"Pigment {k}", sober(colour), deep=0.52), (0.10, -0.05, 0.16, 0.02, -0.08, 0.12, 0.0, 0.18)[k], 4.6)
        monolith("search", 0, 12, 10.4, 12.9, white, 0.25, 4.4); monolith("products", 0, 6.5, 12.9, 17.4, warm); monolith("research", 6.5, 12, 12.9, 18.9, coal, 0.4)
        pose("reta--60-mg", (2, 1.3, 1.05), -3, seed=1); pose("glow--70-mg", (6, 1.3, 1.05), 3, seed=2); pose("ghk-cu--50-mg", (10, 1.3, 1.05), -4, contents="blue", seed=11)
        pose("semaglutide--10-mg", (1.7, 1.15, 17.4), -5, seed=3); pose("tirzepatide--40-mg", (4.4, 1.9, 17.4), 3, seed=5); pose("selank--10-mg", (9.3, 1.5, 18.9), -4, seed=9)
        for x, tone in ((2, (0.35, 0.56, 1)), (6, (1, 0.68, 0.32)), (10, (1, 0.74, 0.55))): softbox("Niche", (x, 0.9, 5.2), (x, 2.0, 1.0), (2.8, 1.6), 16, tone, 0.3)
        mid = Vector((W / 2, 0, H / 2 - 0.45))
    block("Wall", (W / 2, 9.2, 15), (90, 0.4, 60), lime, 0.01); block("Floor", (W / 2, 0, -0.5), (90, 26, 1), lime, 0.01)
    d = Vector((0.66, 0.60, -0.47)).normalized()
    own = [(23.42, 1.2, 4.9, (0.42, 0.62, 1)), (26.07, 1.6, 7.3, (1, 0.72, 0.38)), (28.72, 1.2, 6.0, (1, 0.72, 0.52))]
    if not TALL:
        for x, y, z, tone in own: softbox("Own light", (x - 1.2, y + 2.6, z + 5.4), (x, y, z + 1.6), (1.5, 1.5), 34, tone, 0.35, behind_glass=False)
    if lamp:
        a, b, top = {"products": (0, 7.7, 10.6), "research": (7.7, 13.3, 13.3), "search": (13.3, 22.1, 9.4), "areas": (13.3, 22.1, 4.7), "worlds": (22.1, 30, 11.2)}[lamp]
        x = (a + b) / 2; low = {"search": 4.7}.get(lamp, 0); at = (x - 5.5, -15, top + 10); to = (x, 0.6, (low + top) / 2)
        softbox("Lamp", at, to, (1.8, 1.8), 1050 * ((top - low) / 10 + 0.35), (1, 0.90, 0.76), 0.3)
        # Barn doors: the light stops at the block's own edges, softly.
        s0 = Vector(at); f = (Vector(to) - s0).normalized(); right = f.cross(Vector((0, 0, 1))).normalized(); up = right.cross(f); g = s0 + f * 5; span = 5 / (Vector(to) - s0).length
        for v, half in ((right, (b - a) / 2 + 0.5), (up, (top - low) / 2 + 0.9)):
            for sign in (-1, 1): c = card("Door", g + v * sign * (half * span + 3.0), s0, (6, 6), vial.plain("Door", (0, 0, 0), 1)); c.visible_glossy = c.visible_transmission = False
        softbox("Dusk", (W / 2 - 14, -26, H), mid, (22, 18), 1.0, (0.66, 0.77, 1)); room(0.075, (0.64, 0.75, 1))
    else: sun(d, 4.6, (1, 0.86, 0.67), 0.9)
    # A tall window out of the picture: its frame crosses the wall as one long shadow.
    for u, w in (((-19.5, 6), (17.0, 16)) if not TALL else ((-13.5, 6), (9.0, 6))):
        at = mid - d * 40 + Vector((0.46, -0.89, 0)) * 0 + Vector((d.y, -d.x, 0)).normalized() * u; black("Jamb", at, at + d, (w, 90))
    if not lamp: softbox("Sky", (W / 2 - 14, -26, H), mid, (22, 18), 2.0, (0.92, 0.96, 1)); room(0.17, (0.93, 0.96, 1))
    t = rad(9); ortho(W, mid + Vector((0, -60 * math.cos(t), 60 * math.sin(t))), mid, W, H)

# ---- editorial: groups and extra compositions --------------------------------

LIME = (0.64, 0.575, 0.47)
def floor_and_wall(material, back): block("Floor", (0, 0, -0.5), (90, 60, 1), material, 0.01); block("Wall", (0, back, 15), (90, 0.4, 60), material, 0.01)
def low_sun(to=(0.62, 0.55, -0.42), power=5.0, sky=2.4, spread=1.0): sun(Vector(to).normalized(), power, (1, 0.86, 0.67), spread); softbox("Sky", (-12, -22, 14), (0, 0, 2), (18, 16), sky, (0.93, 0.96, 1)); room(0.20, (0.93, 0.96, 1))

def familia():
    """Eleven compounds, one from each area and the three flagships, on three steps."""
    frame(16, 10, 0.0); stone = travertine("Travertine", (0.56, 0.455, 0.325)); floor_and_wall(surface("Lime wall", LIME, 0.92, 0.14, 0.9, clouds=0.06), 9)
    block("Step", (0, 5.6, 1.1), (13.4, 5, 2.2), stone, 0.03); block("Step", (0, 6.9, 3.3), (13.4, 2.6, 2.2), stone, 0.03)
    rows = [(0, 1.7, 0, 2.75, ("semaglutide--10-mg", "reta--60-mg", "bpc157--5-mg")), (0, 4.3, 2.2, 2.75, ("epithalon--10-mg", "glow--70-mg", "ipamorelin--5-mg", "selank--10-mg")), (0, 6.7, 4.4, 2.75, ("tirzepatide--40-mg", "ghk-cu--50-mg", "tb500--5-mg", "nad--500-mg"))]
    for r_, (x0, y, z, step, ids) in enumerate(rows):
        for k, i in enumerate(ids): pose(i, (x0 + (k - (len(ids) - 1) / 2) * step, y + 0.12 * ((k * 7 + r_) % 3 - 1), z), ((k * 5 + r_ * 3) % 7) - 3, contents="blue" if i.startswith("ghk") else "liquid", seed=r_ * 5 + k + 1)
    low_sun((0.50, 0.66, -0.50)); camera((-1.0, -30, 7.4), (0, 4, 4.0), 98, (0, 3.0, 2), 16)

def closing():
    """The homepage's close: rows of the catalogue standing on the page itself, whole. `--bare` takes them away for `page-light.mjs`."""
    frame(4, 1, 0.0); block("Floor", (0, 0, -0.5), (400, 400, 1), vial.plain("Page", (0.80, 0.798, 0.792), 1), 0.01)
    if "--bare" not in sys.argv:
        ids = ("tirzepatide--10-mg", "semaglutide--10-mg", "bpc157--5-mg", "ghk-cu--50-mg", "ipamorelin--5-mg", "tb500--5-mg", "nad--500-mg", "reta--60-mg", "epithalon--10-mg", "selank--5-mg", "mots-c--10-mg", "glow--70-mg", "cagrilintide--10-mg")
        src = [pose(i, (0, 0, -50), contents="blue" if i.startswith("ghk") else "liquid", seed=k + 1) for k, i in enumerate(ids)]; rnd = random.Random(4); P, D = 3.3, 3.9
        for r_ in range(3):
            for c in range(-8, 9):
                if (r_, c) in ((0, 2), (1, -3)): continue  # the places somebody took one from
                e = bpy.data.objects.new("Copy", None); scene.collection.objects.link(e)
                e.location, e.rotation_euler = ((c + (0.5 if r_ % 2 else 0)) * P + rnd.uniform(-.05, .05), (r_ - 1) * D + rnd.uniform(-.05, .05), 0), (0, 0, rad(rnd.uniform(-9, 9)))
                for ch in src[(r_ * 5 + c * 7) % len(src)].children:
                    o = bpy.data.objects.new(ch.name, ch.data); scene.collection.objects.link(o); o.parent = e
    sun(Vector((0.52, 0.34, -0.80)), 3.0, (1, 0.975, 0.94), 8); softbox("Sky", (-8, -30, 22), (0, 0, 1), (34, 18), 4.0, (0.98, 0.99, 1)); room(0.42, (0.98, 0.99, 1))
    camera((0, -62, 34), (0, 0.2, 1.45), 292, (0, -3.5, 2.5), 22)

def gama():
    """Every strength of one compound, in order, in raking light."""
    frame(8, 3, 0.0); floor_and_wall(surface("Paper", (0.80, 0.79, 0.765), 0.9, 0.03, 10), 7)
    for k, i in enumerate(("reta--5-mg", "reta--10-mg", "reta--15-mg", "reta--20-mg", "reta--30-mg", "reta--40-mg", "reta--60-mg")): pose(i, ((k - 3) * 2.45, 0, 0), 0, seed=k + 1)
    low_sun((0.42, 0.74, -0.52), 4.4, 3.6); camera((0, -40, 5.2), (0, 0, 1.95), 166, (0, -0.8, 2), 16)

def sombra():
    """One vial and the whole length of its shadow, from above."""
    frame(4, 5, 0.0); block("Floor", (0, 0, -0.5), (60, 60, 1), surface("Lime", (0.70, 0.60, 0.46), 0.92, 0.16, 1.2, clouds=0.05), 0.01)
    pose("tirzepatide--40-mg", (-1.3, -1.5, 0), -8, seed=5); low_sun((0.55, 0.72, -0.40), 5.6, 2.2, 0.6); camera((-1.6, -17, 20), (0.2, 1.1, 0.6), 78, (-1.3, -2.2, 2.2), 16)

def piramide():
    """Ten vials lying one on another, caps to the camera."""
    frame(1, 1, 0.0); floor_and_wall(surface("Night", (0.020, 0.022, 0.028), 0.6, 0.06, 1.6, clouds=0.1), 10); rnd = random.Random(2)
    for row_ in range(4):
        for k in range(4 - row_): pose("blank", ((k - (3 - row_) / 2) * 1.64, rnd.uniform(-.08, .08), 0.81 + row_ * 1.42), yaw=rnd.uniform(0, 360), roll=90, seed=row_ * 4 + k + 1)
    V = (0, 0, 2.6); softbox("Edge", (7, 1, 6), V, (1.2, 9), 60, (0.72, 0.84, 1), 0.3); softbox("Edge 2", (-7, 0, 5), V, (1.0, 9), 34, (1, 0.86, 0.68), 0.3); softbox("Top", (2, -9, 12), V, (4, 4), 62, (0.9, 0.95, 1), 0.4); room(0.03, (0.7, 0.82, 1))
    camera((0, -24, 4.4), (0, 0, 2.55), 95, (0, -1.9, 2.4), 9)

def repisa():
    """Twenty-four compounds on three shelves."""
    frame(16, 11, 0.0); block("Wall", (0, 3.2, 8), (80, 0.4, 60), surface("Lime wall", LIME, 0.92, 0.14, 0.9, clouds=0.06), 0.01); stone = travertine("Travertine", (0.56, 0.455, 0.325))
    ids = ("semaglutide--10-mg", "tirzepatide--40-mg", "reta--60-mg", "cagrilintide--10-mg", "bpc157--5-mg", "tb500--5-mg", "klow--80-mg", "glow--70-mg", "epithalon--10-mg", "ghk-cu--50-mg", "mots-c--10-mg", "nad--500-mg", "tesamorelin--10-mg", "ipamorelin--5-mg", "sermorelin--5-mg", "selank--10-mg", "semax--10-mg", "dsip--5-mg", "kpv--10-mg", "ll-37--5-mg", "pt141--10-mg", "melanotan-2--10-mg", "kisspeptin-10--10-mg", "ss-31--10-mg")
    here = [i for i in ids if os.path.exists(os.path.join(ASSETS, "3d assets/photo/candidate-v2/labels", i + ".png"))]; spare = sorted(f[:-4] for f in os.listdir(os.path.join(ASSETS, "3d assets/photo/candidate-v2/labels")) if f.endswith(".png") and f[:-4] not in here and "mg" in f)
    ids = (here + spare)[:24]; print("ON THE SHELVES", ids)
    for j in range(3):
        z = (2 - j) * 5.3; block("Shelf", (0, 1.5, z - 0.16), (21.5, 3.4, 0.32), stone, 0.03)
        for k in range(8): i = ids[j * 8 + k]; pose(i, ((k - 3.5) * 2.45, 1.0, z), 0, contents="blue" if i.startswith("ghk") else "liquid", seed=j * 8 + k + 1)
    low_sun((0.60, 0.62, -0.50), 4.6, 2.6); camera((0, -58, 9.4), (0, 1, 7.0), 122, (0, 0.2, 7), 16)

def apoyado():
    """One leaning on a block of basalt."""
    frame(5, 4, 0.0); floor_and_wall(surface("Paper", (0.80, 0.79, 0.765), 0.9, 0.03, 10), 8); t, h = 19, 2.05; s_, c_ = math.sin(rad(t)), math.cos(rad(t)); cx, cz = -0.9, 1.94 * c_ + 0.81 * s_
    x = cx + 0.81 * c_ + (h / c_ - 1.94) * s_; block("Basalt", (x + 1.6, 0.1, h / 2), (3.2, 3.2, h), surface("Basalt", (0.030, 0.032, 0.037), 0.62, 0.10, 5, pits=0.7, clouds=0.25), 0.012)
    pose("bpc157--5-mg", (cx, 0, cz), tilt=t, seed=8); low_sun((0.66, 0.50, -0.46), 4.4, 3.4); camera((-3.5, -24, 5.4), (0.55, 0, 1.75), 112, (cx, -0.8, 2), 14)

def insignia():
    """The three flagships, each on its own material, one line of light each."""
    frame(16, 9, 0.0); floor_and_wall(surface("Night", (0.016, 0.018, 0.023), 0.35, 0.03, 1.6, clouds=0.1), 11)
    for k, (i, m, tone, z) in enumerate((("reta--60-mg", metal("Blue steel", (0.045, 0.085, 0.22), 0.34, (0.3, 50, 50), 0.003), (0.42, 0.62, 1), 1.5), ("glow--70-mg", pigment("Amber", (0.34, 0.165, 0.040), deep=0.9), (1, 0.70, 0.34), 2.3), ("ghk-cu--50-mg", metal("Copper", (0.56, 0.235, 0.125), 0.31, (0.4, 45, 45), 0.006), (1, 0.70, 0.50), 0.9))):
        x = (k - 1) * 3.5; block("Slab", (x, 0.4, z / 2), (2.9, 2.9, z), m, 0.03); pose(i, (x, 0, z), (-4, 0, 4)[k], contents="blue" if k == 2 else "liquid", seed=(1, 2, 11)[k]); V = (x, 0, z + 1.6)
        softbox("Edge", (x + 1.75, 2.6, z + 2.2), V, (0.35, 5), 70, tone, 0.3); softbox("Own", (x - 1.6, -4.5, z + 6), V, (1.4, 1.4), 60, tuple(0.55 + 0.45 * v for v in tone), 0.35, behind_glass=False)
    softbox("Front", (-4, -22, 8), (0, 0, 3), (8, 8), 1.6, (0.9, 0.95, 1)); room(0.022, (0.7, 0.82, 1)); camera((0, -30, 5.2), (0, 0, 2.75), 122, (0, -0.8, 3.2), 9)

def espejo():
    """On polished steel at first light: the vial and its double."""
    frame(4, 5, 0.0); block("Mirror", (0, 0, -0.5), (60, 60, 1), metal("Polished", (0.55, 0.60, 0.68), 0.07, (0.2, 30, 30), 0.0006), 0.01)
    back = card("Horizon", (0, 24, 9), (0, 0, 3), (60, 26), vial.plain("Horizon", (0.10, 0.16, 0.30), 1)); pose("reta--60-mg", (0, 0, 0), -3, seed=1); V = (0, 0, 2)
    softbox("Dawn", (0, 22, 1.2), V, (50, 3.0), 3.2, (1, 0.62, 0.40)); softbox("Key", (-8, -11, 7), V, (4.5, 8), 15, (1, 0.97, 0.93), 0.4, behind_glass=False); softbox("Edge", (9, 0.6, 3), V, (1.2, 9), 62, (0.62, 0.76, 1), 0.3); room(0.12, (0.6, 0.72, 1))
    camera((0, -24, 3.0), (0, 0, 0.62), 82, (0, -0.8, 2), 9)


def late_sun():
    """The set of "every purchase includes more": lime wall, pale stone, sun from the left."""
    sweep(surface("Lime wall", (0.80, 0.755, 0.68), 0.92, 0.14, 1.3, clouds=0.05), depth=6, radius=0.5)
    st = travertine("Travertine", (0.72, 0.66, 0.57)); block("Table", (0, -4, -0.5), (60, 20, 1.0), st, 0.05)
    sun(Vector((0.72, 0.52, -0.46)).normalized(), 4.4, (1, 0.90, 0.76), 1.1); softbox("Sky", (-12, -22, 14), (0, 0, 2), (18, 16), 3.0, (0.95, 0.97, 1)); softbox("Foil", (15, -20, 12), (5, 0, 3), (9, 9), 5, WARM); room(0.27, (0.96, 0.97, 1))
    return st

def entrega():
    """Shipping: the real carton and a vial from it, the wall bare where the words go."""
    frame(16, 9, 0.0); st = late_sun(); block("Riser", (4.35, 1.5, 0.3), (5.4, 3.2, 0.6), st, 0.05)
    c = box.build(os.path.join(ASSETS, "3d assets/photo/box")); c.location, c.rotation_euler = (4.3, 1.25, 0.6), (0, 0, rad(15))
    pose("tirzepatide--10-mg", (1.02, -0.55, 0), -4, seed=3)
    camera((-0.25, -42, 7.4), (0.10, 0, 2.42), 172, (3.0, -0.6, 2.2), 45)

def regalo():
    """The gift: the same set and a vial's true shadow, without the vial. The water's label is not agreed (`catalog.mjs` refuses to print it), so `offer.mjs` stands the site's own 3 ml picture in the place written to the .json."""
    frame(5, 4, 0.0); late_sun(); at = (1.72, 0, 0); ob = pose("tirzepatide--10-mg", at, 0, seed=5)
    for o in ob.children_recursive: o.visible_camera = o.visible_glossy = o.visible_transmission = False
    camera((0.0, -42, 7.4), (0.0, 0, 2.02), 236, (1, -0.6, 2.2), 45)
    r_ = max(v.co.x for o in ob.children_recursive if o.type == "MESH" for v in o.data.vertices); h_ = max(v.co.z for o in ob.children_recursive if o.type == "MESH" for v in o.data.vertices)
    RECTS["vial"] = (at[0] - r_, at[0] + r_, 0, h_, 0); RECTS["foot"] = (at[0] - r_, at[0] + r_, 0, h_, -r_)


globals()[SCENE]()
exec(compile(tail.split("if PASS:")[0], "studio-exposure", "exec"))
scene.view_settings.exposure += float(arg("--ev", "0"))
if RECTS:
    from bpy_extras.object_utils import world_to_camera_view
    bpy.context.view_layer.update(); out = {}
    for name, (x0, x1, z0, z1, y) in RECTS.items():
        a, b = (world_to_camera_view(scene, scene.camera, Vector(p)) for p in ((x0, y, z1), (x1, y, z0)))
        out[name] = [round(v * 100, 3) for v in (a.x, 1 - a.y, b.x - a.x, a.y - b.y)]
    json.dump(out, open(OUT_FILE.rsplit(".", 1)[0] + ".json", "w"), indent=1)
r.image_settings.file_format, r.image_settings.color_mode, r.image_settings.color_depth = "PNG", "RGB", "8"; r.filepath = OUT_FILE; bpy.ops.render.render(write_still=True)
