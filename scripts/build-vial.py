"""
BUILD THE NEOGEN VIAL (V5) FROM NOTHING — geometry, UVs and materials.

  /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup \
    -P scripts/build-vial.py -- <label sheet> <out.glb> [out.blend]

Modelled on the owner's photographs of the real product (2026-12-21): a 3 ml
crimp vial, 16 mm across, with an aluminium seal, a blue flip-off top, a grey
stopper in the neck, and a label that wraps round to
a bare strip of glass at the back. The photographed vial holds powder; the
model holds liquid, by owner decision the same day. Dimensions are read off those photographs
against the standard 16 mm body and 13 mm finish; nobody has put a calliper on
it. Change a number here and rebuild rather than editing the mesh.

Everything is a solid of revolution, so each part is a PROFILE — (radius,
height) in millimetres — turned round the axis. Written at true size, in
metres; the web layer normalises height and position (`VialModel`).

The label's art keeps the sheet's own proportions on the front of the vial, and
the paper runs on past it: UVs beyond 0–1 with a clamped sampler repeat the
sheet's edge columns, which is blank paper and the two ends of the stripe —
exactly what the back of the real label shows.
"""
import math
import os
import sys

import bpy

MM = 0.001
argv = sys.argv[sys.argv.index("--") + 1 :]
SHEET, OUT = os.path.abspath(argv[0]), os.path.abspath(argv[1])
BLEND = os.path.abspath(argv[2]) if len(argv) > 2 else None

bpy.ops.wm.read_factory_settings(use_empty=True)


# ---- profiles ---------------------------------------------------------------


def bezier(p0, p1, p2, p3, n):
    """n points along a cubic, p0 excluded."""
    out = []
    for i in range(1, n + 1):
        t = i / n
        a, b, c, d = (1 - t) ** 3, 3 * t * (1 - t) ** 2, 3 * t * t * (1 - t), t**3
        out.append(tuple(a * p0[k] + b * p1[k] + c * p2[k] + d * p3[k] for k in (0, 1)))
    return out


def rounded(points, n=4):
    """A polyline of (r, z[, fillet]) with its corners rounded to `fillet` mm."""
    out = []
    for i, p in enumerate(points):
        f = p[2] if len(p) > 2 else 0
        if not f or i in (0, len(points) - 1):
            out.append(p[:2])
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


# ---- meshes -----------------------------------------------------------------


def turn(name, profile, segments, material, uv=False, wobble=None):
    """
    Turn a profile, walked so the surface's outside is on its LEFT going up:
    base centre → out → up → in. Points on the axis become one fan vertex.
    """
    verts, rings = [], []
    for r, z in profile:
        if r < 1e-6:
            rings.append([len(verts)] * segments)
            verts.append((0, 0, z * MM))
            continue
        ring = []
        for s in range(segments):
            a = 2 * math.pi * s / segments
            rr, zz = wobble(r, z, a) if wobble else (r, z)
            ring.append(len(verts))
            verts.append((rr * MM * math.sin(a), -rr * MM * math.cos(a), zz * MM))
        rings.append(ring)
    lengths = [0.0]
    for a, b in zip(profile, profile[1:]):
        lengths.append(lengths[-1] + math.dist(a, b))

    faces, uvs = [], []
    for i in range(len(profile) - 1):
        lo, hi = rings[i], rings[i + 1]
        v0, v1 = lengths[i] / lengths[-1], lengths[i + 1] / lengths[-1]
        for s in range(segments):
            t = (s + 1) % segments
            u0, u1 = s / segments, (s + 1) / segments
            quad = [(lo[s], u0, v0), (lo[t], u1, v0), (hi[t], u1, v1), (hi[s], u0, v1)]
            seen, corner = set(), []
            for q in quad:
                if q[0] not in seen:
                    seen.add(q[0])
                    corner.append(q)
            faces.append([q[0] for q in corner])
            uvs += [(q[1], q[2]) for q in corner]
    return mesh(name, verts, faces, uvs if uv else None, material)


def mesh(name, verts, faces, uvs, material):
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    if uvs:
        layer = me.uv_layers.new(name="UVMap")
        for i, uv in enumerate(uvs):
            layer.data[i].uv = uv
    me.materials.append(material)
    me.shade_smooth()
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    # Flat faces keep their flat shading right up to a fillet: without this a
    # rounded edge smears its gradient across the whole crown.
    mod = ob.modifiers.new("Normals", "WEIGHTED_NORMAL")
    mod.weight = 100
    return ob


# ---- materials --------------------------------------------------------------


def principled(name, colour, metallic=0.0, roughness=0.5, double=False):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    m.use_backface_culling = not double
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*colour, 1)
    b.inputs["Metallic"].default_value = metallic
    b.inputs["Roughness"].default_value = roughness
    return m, b


# Both faces drawn: the far wall and the bore are what make it a hollow vessel.
GLASS, g = principled("Clear Glass", (1, 1, 1), roughness=0.03, double=True)
g.inputs["Transmission Weight"].default_value = 1
g.inputs["IOR"].default_value = 1.5
# Its optical depth is set when the file is prepared (`--glass-depth`).
METAL, _ = principled("NEOGEN - Satin Aluminum", (0.8, 0.81, 0.83), 1.0, 0.34)
BLUE, _ = principled("NEOGEN - Flip-off Blue", (0.012, 0.09, 0.52), roughness=0.36)
RUBBER, _ = principled("NEOGEN - Stopper Rubber", (0.13, 0.135, 0.14), roughness=0.7)
# What white light keeps after crossing the vial once; the web layer traces it.
LIQUID, _ = principled("NEOGEN - Liquid", (0.86, 0.9, 0.92), roughness=0.05)
# Named without the word the web layer matches the printed face by.
BACKING, _ = principled("NEOGEN - Paper Backing", (0.55, 0.55, 0.55), roughness=0.9)
LABEL, l = principled("NEOGEN - Label Paper", (1, 1, 1), roughness=0.62)
tex = LABEL.node_tree.nodes.new("ShaderNodeTexImage")
tex.image = bpy.data.images.load(SHEET)
tex.extension = "EXTEND"
LABEL.node_tree.links.new(tex.outputs["Color"], l.inputs["Base Color"])


# ---- the vial, in millimetres ----------------------------------------------

BODY, WALL = 8.0, 0.95
NECK, BORE = 5.05, 3.55
SHOULDER = 25.2  # where the straight body ends

outer = rounded([(0, 0.55), (4.9, 0.42, 1.4), (6.3, 0, 1.0), (BODY, 0.0, 1.5), (BODY, SHOULDER)], 5)
outer += bezier((BODY, SHOULDER), (BODY, 27.3), (7.35, 28.05), (6.25, 28.5), 8)
outer += bezier((6.25, 28.5), (5.45, 28.82), (NECK, 29.1), (NECK, 29.85), 5)
outer += [(NECK, 33.2)]
R_IN = BODY - WALL
inner = [(BORE, 33.2), (BORE, 29.6)]
inner += bezier((BORE, 29.6), (BORE, 28.4), (4.6, 28.0), (5.7, 27.45), 5)
inner += bezier((5.7, 27.45), (6.6, 27.0), (R_IN, 26.4), (R_IN, SHOULDER - 0.2), 6)
inner += rounded([(R_IN, SHOULDER - 0.2), (R_IN, 1.35, 1.7), (0, 1.55)], 5)[1:]
turn("Glass", outer + inner, 80, GLASS)

turn("Stopper", rounded([(0, 30.2), (2.0, 30.2), (2.3, 29.5, 0.2), (3.45, 29.5, 0.35), (3.45, 34)], 3), 40, RUBBER)

# The seal: its tucked lower edge, the skirt, and a crown that runs under the
# flip-off. The tuck of a real crimp is never perfectly even.
crimp = rounded(
    [(5.1, 32.75), (5.35, 32.1, 0.3), (6.4, 32.0, 0.35), (6.62, 32.75, 0.35), (6.56, 35.9, 0.55), (5.6, 36.05)], 3
)


def tuck(r, z, a):
    k = max(0.0, min(1.0, (33.0 - z) / 0.9))
    ripple = 0.6 * math.sin(a * 11 + 0.7) + 0.4 * math.sin(a * 17 + 2.1)
    return r + 0.035 * k * ripple, z + 0.03 * k * ripple


turn("Crimp", crimp, 80, METAL, uv=True, wobble=tuck)

top = [(6.3, 35.75), (6.85, 35.62, 0.2), (7.12, 35.75, 0.2), (7.2, 38.62, 0.62), (6.0, 38.75, 0.25), (5.7, 38.6, 0.2), (0, 38.6)]
turn("Flip-off", rounded(top, 3), 80, BLUE)

# The liquid, given as the space it stands in: the straight part of the interior,
# and how full it is. The web layer never draws this mesh; the glass's shader
# traces light through what it describes (`studio/liquid.ts`).
FILL, FLOOR, CEILING = 17.0, 1.55, SHOULDER - 0.2
turn("Liquid", [(0, FLOOR), (R_IN, FLOOR), (R_IN, CEILING), (0, CEILING)], 24, LIQUID)
LIQUID["fill"] = (FILL - FLOOR) / (CEILING - FLOOR)

# ---- the label --------------------------------------------------------------

PAPER_R = BODY + 0.05
Z0, Z1 = 3.0, 23.9
ART = 1.09 * (Z1 - Z0) / PAPER_R  # the sheet's own proportion, as an angle
HALF = math.radians(139)  # leaves about 80 degrees of bare glass behind
CORNER = 1.2


def paper(name, radius, material, inward):
    edge = CORNER / PAPER_R
    ends = [edge * (1 - math.cos(math.pi / 2 * i / 6)) for i in range(7)]
    n = 64
    mid = [-HALF + edge + (2 * HALF - 2 * edge) * i / n for i in range(1, n)]
    angles = [-HALF + e for e in ends] + mid + [HALF - e for e in reversed(ends)]
    verts, faces, uvs = [], [], []
    for a in angles:
        d = min(HALF - abs(a), edge) * PAPER_R
        cut = CORNER - math.sqrt(max(0, CORNER**2 - (CORNER - d) ** 2))
        for z in (Z0 + cut, Z1 - cut):
            verts.append((radius * MM * math.sin(a), -radius * MM * math.cos(a), z * MM))
    for i in range(len(angles) - 1):
        q = [2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1]
        if inward:
            q.reverse()
        faces.append(q)
        for v in q:
            a = angles[v // 2]
            uvs.append((0.5 + a / ART, (verts[v][2] / MM - Z0) / (Z1 - Z0)))
    return mesh(name, verts, faces, None if inward else uvs, material)


paper("Label", PAPER_R, LABEL, False)
paper("Label Backing", BODY + 0.02, BACKING, True)

# ---- out --------------------------------------------------------------------

if BLEND:
    bpy.ops.wm.save_as_mainfile(filepath=BLEND)
bpy.ops.export_scene.gltf(
    filepath=OUT, export_format="GLB", export_apply=True, export_yup=True, export_image_format="AUTO", export_extras=True
)
deps = bpy.context.evaluated_depsgraph_get()
total = 0
for ob in bpy.context.scene.objects:
    me = ob.evaluated_get(deps).to_mesh()
    me.calc_loop_triangles()
    total += len(me.loop_triangles)
    print(f"  {ob.name:14} {len(me.loop_triangles):6} tris")
print(f"  total          {total:6} tris")
