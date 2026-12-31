"""
THE VIAL FOR PHOTOGRAPHY — the V5 container rebuilt to be ray traced.

Same dimensions as `scripts/build-vial.py`, which were read off the owner's
photographs of the real product. That file makes a light model for the web; this
one is only ever rendered in Cycles, so it can be true where the web model has
to pretend:

  - glass, liquid and air meet at REAL interfaces. Each boundary is one surface
    carrying the ratio of the two materials it separates, so light bends once
    where it should instead of crossing a gap that is not there;
  - the glass is tubing: its inner wall wanders by hundredths of a millimetre,
    which is what breaks reflections up;
  - the label is paper with a thickness, stuck to the glass, very slightly out
    of true;
  - the metal is spun and handled, the cap is moulded, the stopper is rubber.

Units: 1 Blender unit is 1 cm. Profiles are written in millimetres.
"""
import math
import random

import bpy

MM = 0.1
SEGMENTS = 288

BODY, WALL = 8.0, 0.95
R_IN = BODY - WALL
NECK, BORE = 5.05, 3.55
SHOULDER = 25.2
FLOOR = 1.55
HEIGHT = 38.75


# ---- profiles ---------------------------------------------------------------


def bezier(p0, p1, p2, p3, n):
    out = []
    for i in range(1, n + 1):
        t = i / n
        k = ((1 - t) ** 3, 3 * t * (1 - t) ** 2, 3 * t * t * (1 - t), t**3)
        out.append(tuple(sum(w * p[j] for w, p in zip(k, (p0, p1, p2, p3))) for j in (0, 1)))
    return out


def rounded(points, n=12):
    """A polyline of (r, z[, fillet]) with its corners rounded to `fillet` mm."""
    out = []
    for i, p in enumerate(points):
        f = p[2] if len(p) > 2 else 0
        if not f or i in (0, len(points) - 1):
            out.append(tuple(p[:2]))
            continue
        a, b = points[i - 1], points[i + 1]
        la, lb = math.dist(a[:2], p[:2]), math.dist(b[:2], p[:2])
        fa, fb = min(f, la * 0.49), min(f, lb * 0.49)
        s = tuple(p[k] + (a[k] - p[k]) * fa / la for k in (0, 1))
        e = tuple(p[k] + (b[k] - p[k]) * fb / lb for k in (0, 1))
        k1 = tuple(s[k] + (p[k] - s[k]) * 0.6 for k in (0, 1))
        k2 = tuple(e[k] + (p[k] - e[k]) * 0.6 for k in (0, 1))
        out.append(s)
        out += bezier(s, k1, k2, e, n)
    return out


def dense(profile, step=0.3):
    """No segment longer than `step` mm, so smooth shading never smears a flat."""
    out = [profile[0]]
    for a, b in zip(profile, profile[1:]):
        n = max(1, math.ceil(math.dist(a, b) / step))
        out += [tuple(a[k] + (b[k] - a[k]) * i / n for k in (0, 1)) for i in range(1, n + 1)]
    return out


# ---- meshes -----------------------------------------------------------------


def finish(name, verts, faces, uvs, materials, parent, slots=None):
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    if uvs:
        layer = me.uv_layers.new(name="UVMap")
        for i, uv in enumerate(uvs):
            layer.data[i].uv = uv
    for m in materials:
        me.materials.append(m)
    if slots:
        for poly, slot in zip(me.polygons, slots):
            poly.material_index = slot
    me.shade_smooth()
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    ob.parent = parent
    return ob


def turn(name, profile, material, parent, wobble=None):
    """
    Turn a profile round the axis. Walking up, the outside is on the outside;
    walking down, the surface faces the axis. The seam is at the back. UVs are
    in millimetres: along the turn at the part's widest, and along the profile.
    """
    profile = dense(profile)
    widest = max(r for r, _ in profile)
    verts, rings, along = [], [], [0.0]
    for a, b in zip(profile, profile[1:]):
        along.append(along[-1] + math.dist(a, b))
    for r, z in profile:
        if r < 1e-6:
            rings.append([len(verts)] * SEGMENTS)
            verts.append((0, 0, z * MM))
            continue
        ring = []
        for s in range(SEGMENTS):
            a = 2 * math.pi * s / SEGMENTS + math.pi
            rr, zz = wobble(r, z, a) if wobble else (r, z)
            ring.append(len(verts))
            verts.append((rr * MM * math.sin(a), -rr * MM * math.cos(a), zz * MM))
        rings.append(ring)
    faces, uvs = [], []
    for i in range(len(profile) - 1):
        lo, hi = rings[i], rings[i + 1]
        for s in range(SEGMENTS):
            t = (s + 1) % SEGMENTS
            u0, u1 = (2 * math.pi * widest * k / SEGMENTS for k in (s, s + 1))
            quad = [(lo[s], u0, along[i]), (lo[t], u1, along[i]), (hi[t], u1, along[i + 1]), (hi[s], u0, along[i + 1])]
            seen, corner = set(), []
            for q in quad:
                if q[0] not in seen:
                    seen.add(q[0])
                    corner.append(q)
            faces.append([q[0] for q in corner])
            uvs += [(q[1], q[2]) for q in corner]
    return finish(name, verts, faces, uvs, [material], parent)


# ---- materials --------------------------------------------------------------


class Nodes:
    """A thin hand on a node tree: `n.add(type, input=value or socket)`."""

    def __init__(self, name):
        self.material = bpy.data.materials.new(name)
        self.material.use_nodes = True
        self.tree = self.material.node_tree
        self.tree.nodes.clear()
        self.out = self.tree.nodes.new("ShaderNodeOutputMaterial")

    def add(self, kind, inputs=None, **props):
        node = self.tree.nodes.new("ShaderNode" + kind)
        for k, v in props.items():
            setattr(node, k, v)
        for k, v in (inputs or {}).items():
            self.set(node, k, v)
        return node

    def set(self, node, key, value):
        socket = node.inputs[key]
        if isinstance(value, bpy.types.NodeSocket):
            self.tree.links.new(value, socket)
        else:
            socket.default_value = value

    def surface(self, socket):
        self.tree.links.new(socket, self.out.inputs["Surface"])
        return self.material

    def coords(self, scale, kind="UV"):
        c = self.add("TexCoord")
        m = self.add("Mapping", {"Vector": c.outputs[kind], "Scale": scale})
        return m.outputs["Vector"]

    def noise(self, scale, kind="UV", detail=3.0, rough=0.5):
        """Noise at `scale` cycles per unit (UV: per mm; Object: per cm)."""
        scale = scale if isinstance(scale, tuple) else (scale,) * 3
        return self.add(
            "TexNoise", {"Vector": self.coords(scale, kind), "Scale": 1.0, "Detail": detail, "Roughness": rough}
        ).outputs[0]

    def range(self, value, lo, hi, a=0.0, b=1.0):
        return self.add(
            "MapRange", {"Value": value, "From Min": a, "From Max": b, "To Min": lo, "To Max": hi}
        ).outputs[0]

    def math(self, op, a, b):
        return self.add("Math", {0: a, 1: b}, operation=op).outputs[0]

    def bump(self, height, distance, normal=None):
        """Relief `distance` mm deep."""
        node = self.add("Bump", {"Height": height, "Strength": 1.0, "Distance": distance * MM})
        if normal:
            self.set(node, "Normal", normal)
        return node.outputs[0]


def interface(name, ior, tint=(1, 1, 1)):
    """One boundary between two clear materials; `ior` is inside over outside."""
    n = Nodes(name)
    g = n.add("BsdfGlass", {"Color": (*tint, 1), "Roughness": 0.0, "IOR": ior})
    return n.surface(g.outputs[0])


def aluminium():
    """Spun sheet: satin, fine lines round the axis, handled."""
    n = Nodes("Photo - Aluminium")
    lines = n.noise((0.05, 9.0, 1), detail=5, rough=0.65)
    coarse = n.noise((0.02, 1.6, 1), detail=2)
    mottle = n.noise(0.55, detail=3)
    grain = n.noise(7.0, detail=2)
    # Rolled scratches: only the peaks of a much finer, longer noise.
    scratch = n.range(n.noise((0.16, 22.0, 1), detail=1), 0, 1, 0.66, 0.74)
    rough = n.math("ADD", n.range(lines, 0.24, 0.42, 0.3, 0.7), n.range(mottle, -0.02, 0.03, 0.3, 0.7))
    height = n.math("ADD", n.math("ADD", lines, n.math("MULTIPLY", coarse, 0.8)), n.math("MULTIPLY", grain, 0.35))
    height = n.math("SUBTRACT", height, n.math("MULTIPLY", scratch, 0.5))
    tone = n.add("MixRGB", {0: n.range(mottle, 0, 1, 0.3, 0.7), 1: (0.76, 0.765, 0.775, 1), 2: (0.86, 0.862, 0.865, 1)})
    b = n.add(
        "BsdfPrincipled",
        {
            "Base Color": tone.outputs[0],
            "Metallic": 1.0,
            "Roughness": rough,
            "Normal": n.bump(height, 0.004),
        },
    )
    return n.surface(b.outputs[0])


def polypropylene(colour):
    """The flip-off: moulded, matte, light gets a little way in."""
    n = Nodes("Photo - Flip-off")
    texture = n.noise(26.0, "Object", detail=3, rough=0.6)  # the mould's own finish
    sink = n.noise(0.9, "Object", detail=1)  # cooling, not machining
    height = n.math("ADD", n.math("MULTIPLY", texture, 0.16), sink)
    # Handled: a few dull rubs across the crown, seen only in the highlights.
    rub = n.range(n.noise((1.2, 7.0, 3.0), "Object", detail=4, rough=0.6), -0.01, 0.022, 0.45, 0.75)
    b = n.add(
        "BsdfPrincipled",
        {
            "Base Color": (*colour, 1),
            "Roughness": n.math("ADD", n.range(texture, 0.40, 0.435, 0.3, 0.7), rub),
            "IOR": 1.49,
            "Subsurface Weight": 0.25,
            "Subsurface Radius": (0.3, 0.5, 1.0),
            "Subsurface Scale": 0.05,
            "Normal": n.bump(height, 0.02),
        },
    )
    return n.surface(b.outputs[0])


def rubber():
    n = Nodes("Photo - Stopper")
    grain = n.noise(30.0, "Object", detail=3)
    b = n.add(
        "BsdfPrincipled",
        {
            "Base Color": (0.085, 0.088, 0.093, 1),
            "Roughness": n.range(grain, 0.5, 0.66, 0.3, 0.7),
            "Normal": n.bump(grain, 0.01),
        },
    )
    return n.surface(b.outputs[0])


def powder():
    """A freeze-dried cake: matte white, light scatters inside it."""
    n = Nodes("Photo - Powder")
    crumb = n.noise(14.0, "Object", detail=8, rough=0.7)
    b = n.add(
        "BsdfPrincipled",
        {
            "Base Color": (0.9, 0.895, 0.88, 1),
            "Roughness": 0.95,
            "Specular IOR Level": 0.1,
            "Subsurface Weight": 0.6,
            "Subsurface Radius": (1.0, 0.95, 0.9),
            "Subsurface Scale": 0.04,
            "Normal": n.bump(crumb, 0.12),
        },
    )
    return n.surface(b.outputs[0])


def paper(sheet):
    """Coated label stock. The ink sits on it and is a touch glossier."""
    n = Nodes("Photo - Label")
    image = bpy.data.images.load(sheet, check_existing=True)
    tex = n.add("TexImage", image=image, extension="EXTEND", interpolation="Cubic")
    fibre = n.noise(90.0, "Object", detail=4, rough=0.7)
    cloud = n.noise(5.0, "Object", detail=3)
    stock = n.add("MixRGB", {0: n.range(cloud, 0, 1, 0.3, 0.7), 1: (0.865, 0.862, 0.85, 1), 2: (0.89, 0.888, 0.878, 1)})
    # Printed black is dark grey: ink never swallows all the light.
    ink = n.add("MixRGB", {0: 0.985, 1: (0.55, 0.55, 0.56, 1), 2: tex.outputs[0]})
    print_ = n.add("MixRGB", {0: 1.0, 1: stock.outputs[0], 2: ink.outputs[0]}, blend_type="MULTIPLY")
    light = n.add("RGBToBW", {0: tex.outputs[0]}).outputs[0]
    b = n.add(
        "BsdfPrincipled",
        {
            "Base Color": print_.outputs[0],
            "Roughness": n.math("ADD", n.range(light, 0.36, 0.5), n.range(fibre, -0.04, 0.04, 0.3, 0.7)),
            "Specular IOR Level": 0.42,
            "Normal": n.bump(n.math("ADD", fibre, n.math("MULTIPLY", cloud, 0.8)), 0.016),
        },
    )
    return n.surface(see_through(n, b.outputs[0], print_.outputs[0]))


def paper_back():
    n = Nodes("Photo - Label back")
    white = (0.86, 0.855, 0.84, 1)
    b = n.add("BsdfPrincipled", {"Base Color": white, "Roughness": 0.8})
    return n.surface(see_through(n, b.outputs[0], white, 0.42))


def see_through(n, face, colour, amount=0.13):
    """Paper glows a little when it is lit from behind."""
    lit = n.add("BsdfTranslucent", {"Color": colour})
    return n.add("MixShader", {0: amount, 1: face, 2: lit.outputs[0]}).outputs[0]


def plain(name, colour, roughness):
    n = Nodes(name)
    b = n.add("BsdfPrincipled", {"Base Color": (*colour, 1), "Roughness": roughness})
    return n.surface(b.outputs[0])


CAP_BLUE = (0.012, 0.075, 0.47)


# ---- the vial ---------------------------------------------------------------


def label(sheet, parent, rng):
    """Paper with a front, a back and an edge, rounded at its four corners."""
    outer, inner = BODY + 0.075, BODY - 0.012  # its back is IN the glass: glued, no air
    z0, z1 = 3.0, 23.9
    art = 1.09 * (z1 - z0) / (BODY + 0.05)  # the sheet's own proportion, as an angle
    half, corner = math.radians(139), 1.2
    edge = corner / outer
    cols, rows = 220, 48
    ends = [edge * (1 - math.cos(math.pi / 2 * i / 10)) for i in range(11)]
    mid = [-half + edge + (2 * half - 2 * edge) * i / cols for i in range(1, cols)]
    angles = [-half + e for e in ends] + mid + [half - e for e in reversed(ends)]
    skew, p1, p2 = rng.uniform(-0.07, 0.07), rng.uniform(0, 6), rng.uniform(0, 6)

    verts, uvs_at = [], []
    for radius in (outer, inner):
        for a in angles:
            d = min(half - abs(a), edge) * outer
            cut = corner - math.sqrt(max(0, corner**2 - (corner - d) ** 2))
            for j in range(rows + 1):
                z = z0 + cut + (z1 - z0 - 2 * cut) * j / rows
                r = radius
                if radius == outer:  # paper over glass is never a perfect cylinder
                    r += 0.007 * math.sin(3.1 * a + p1 + z * 0.21) * math.sin(z * 0.37 + p2)
                verts.append((r * MM * math.sin(a), -r * MM * math.cos(a), (z + skew * math.sin(a)) * MM))
                uvs_at.append((0.5 + a / art, (z - z0) / (z1 - z0)))
    stride, back = rows + 1, len(angles) * (rows + 1)
    faces, slots = [], []
    for i in range(len(angles) - 1):
        for j in range(rows):
            q = [i * stride + j, (i + 1) * stride + j, (i + 1) * stride + j + 1, i * stride + j + 1]
            faces += [q, [back + v for v in reversed(q)]]
            slots += [0, 1]
    rim = [i * stride for i in range(len(angles))]
    rim += [(len(angles) - 1) * stride + j for j in range(1, rows + 1)]
    rim += [i * stride + rows for i in range(len(angles) - 2, -1, -1)]
    rim += [j for j in range(rows - 1, 0, -1)]
    for a, b in zip(rim, rim[1:] + rim[:1]):
        faces.append([b, a, back + a, back + b])
        slots.append(1)
    uvs = [uvs_at[v] for f in faces for v in f]
    ob = finish("Label", verts, faces, uvs, [paper(sheet), paper_back()], parent, slots)
    ob.data.set_sharp_from_angle(angle=math.radians(40))
    return ob


def build(sheet, contents="liquid", seed=1, cap=CAP_BLUE):
    """One vial standing on z = 0, label facing -y. Returns its empty.

    `contents` is liquid (clear), blue (GHK-Cu's liquid), powder or empty.
    """
    rng = random.Random(seed)
    root = bpy.data.objects.new("Vial", None)
    bpy.context.scene.collection.objects.link(root)
    phase = [rng.uniform(0, 2 * math.pi) for _ in range(6)]

    def tubing(r, z, a):
        """Drawn tubing: waves that run the length of the vial."""
        k = sum(w * math.sin(f * a + p) for w, f, p in zip((0.018, 0.012, 0.007), (2, 5, 9), phase))
        # Not in the neck: it is moulded to a gauge, and the stopper has to fit it.
        return r + k * max(0, min(1, (r - 3.9) / 2)), z

    def heel(r, z, a):
        """The base is formed in a flame; it is never quite flat."""
        k = max(0, 1 - z / 2.2)
        return r, z + 0.02 * k * math.sin(3 * a + phase[3]) * min(1, r / 4) * (r < 6.2)

    outer = rounded([(0, 0.75), (4.7, 0.5, 1.6), (6.2, 0.0, 0.9), (BODY, 0.0, 1.7), (BODY, SHOULDER)])
    outer += bezier((BODY, SHOULDER), (BODY, 27.3), (7.35, 28.05), (6.25, 28.5), 20)
    outer += bezier((6.25, 28.5), (5.45, 28.82), (NECK, 29.1), (NECK, 29.85), 14)
    outer += [(NECK, 33.2)]
    bore = [(BORE, 33.2), (BORE, 29.6)]
    bore += bezier((BORE, 29.6), (BORE, 28.4), (4.6, 28.0), (5.7, 27.45), 14)
    bore += bezier((5.7, 27.45), (6.6, 27.0), (R_IN, 26.4), (R_IN, SHOULDER - 0.2), 14)
    # The inside of the base: a deep radius at the heel and a slight dome.
    base = rounded([(R_IN, SHOULDER - 0.2), (R_IN, FLOOR - 0.25, 2.0), (3.2, FLOOR, 2.0), (0, FLOOR + 0.25)])

    glass = interface("Photo - Glass", 1.5, (0.985, 0.992, 0.988))
    turn("Glass outside", outer, glass, root, heel)

    if contents in ("liquid", "blue"):
        # Coloured where light crosses into it, so twice over on the way through.
        tint = (0.42, 0.72, 0.95) if contents == "blue" else (1, 1, 1)
        level, climb = 17.0, 0.85  # a meniscus climbs the wall
        wet = R_IN, level + climb
        straight = [p for p in base if p[1] < wet[1]]
        turn("Glass inside, dry", bore + [wet], glass, root, tubing)
        turn("Glass meets liquid", list(reversed([wet] + straight)), interface(f"Photo - Glass to {contents}", 1.333 / 1.5, tint), root, tubing)
        top = [wet]
        top += bezier(wet, (R_IN - 0.12, level + 0.35), (R_IN - 0.7, level), (R_IN - 2.4, level), 16)
        top += [(0, level)]
        turn("Liquid surface", top, interface(f"Photo - {contents}", 1.333, tint), root, tubing)
    else:
        turn("Glass inside", bore + base[1:], glass, root, tubing)
        if contents == "powder":
            fill = 7.6

            def cake(r, z, a):
                if z < fill - 0.6:
                    return tubing(r, z, a)
                lump = 0.35 * math.sin(2 * a + phase[4]) * r / R_IN + 0.16 * math.sin(5 * a + r + phase[5])
                return tubing(r, z + lump, a)

            inset = 0.03
            side = [(max(0, r - inset), z + inset) for r, z in base if z < fill - 1.2]
            turn("Powder", list(reversed(side)) + rounded([(R_IN - inset, fill - 1.1), (R_IN - inset, fill, 0.6), (3.6, fill - 0.35, 1.5), (0, fill - 0.6)])[1:], powder(), root, cake)

    turn(
        "Stopper",
        rounded([(0, 30.4), (1.7, 30.4, 0.3), (2.0, 28.75, 0.25), (3.3, 28.75, 0.45), (3.5, 29.9, 0.3), (3.5, 33.1), (4.9, 33.25, 0.1), (4.9, 35.2)]),
        rubber(),
        root,
    )

    # The seal: a tucked lower edge, the skirt, and a crown that runs under the
    # flip-off. The tuck of a real crimp is never perfectly even.
    def crimp(r, z, a):
        k = max(0.0, min(1.0, (33.3 - z) / 1.0))
        ripple = 0.6 * math.sin(a * 11 + phase[0]) + 0.4 * math.sin(a * 17 + phase[1])
        dent = 0.022 * math.sin(3 * a + phase[2]) * math.sin(z * 1.1)
        return r + 0.03 * k * ripple + dent, z + 0.035 * k * ripple

    turn(
        "Seal",
        rounded([(5.12, 32.9), (5.3, 32.12, 0.28), (6.3, 31.98, 0.3), (6.6, 32.6, 0.45), (6.55, 35.95, 0.4), (5.4, 36.05)]),
        aluminium(),
        root,
        crimp,
    )

    lean = rng.uniform(0, 6)

    def seated(r, z, a):
        """Pressed on by a machine, so a hair off level."""
        return r, z + 0.035 * r / 7.2 * math.sin(a + lean)

    turn(
        "Flip-off",
        rounded([(5.2, 35.95), (6.55, 35.85, 0.2), (7.05, 35.8, 0.22), (7.2, 36.2, 0.2), (7.14, 38.55, 0.55), (5.75, 38.72, 0.25), (5.5, 38.52, 0.12), (5.2, 38.52, 0.12), (4.95, 38.66, 0.2), (0.9, 38.62, 0.1), (0.75, 38.52, 0.08), (0, 38.52)]),
        polypropylene(cap),
        root,
        seated,
    )
    label(sheet, root, rng)
    return root
