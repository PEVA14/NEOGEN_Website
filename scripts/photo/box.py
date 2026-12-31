"""
THE NEOGEN BOX — a tuck-end carton for two 3 ml vials, closed.

From the owner's photographs of the real one (2026-12-30). Its proportions were
read off them and its size set against the vial it holds; nobody has put a ruler
on it. Print comes from `box-art.mjs`.

It is folded board, not a block: walls that bow a little, creases with a radius,
a lid that tucks in behind the front and does not quite sit flat, raw white
board wherever it was cut. The logo and the band are blue metal foil, so they go
from black to bright blue with the light.

Only the front, the left side and the lid carry print. The back and the right
side are blank here: keep them away from the camera.
"""
import math

import bpy

from vial import MM, Nodes, finish

W, D, H = 35.5, 19.0, 42.5
BOARD = 0.38
CREASE = 0.45


def board(name, image=None, foil=None):
    """Coated white board under a satin varnish, printed and foiled if asked."""
    n = Nodes(name)
    fibre = n.noise(60.0, "Object", detail=4, rough=0.65)
    wave = n.noise(1.6, "Object", detail=2)
    normal = n.bump(n.math("ADD", n.math("MULTIPLY", fibre, 0.12), wave), 0.05)
    stock = (0.88, 0.878, 0.868, 1)
    colour = stock
    if image:
        tex = n.add("TexImage", image=bpy.data.images.load(image), extension="EXTEND", interpolation="Cubic")
        colour = n.add("MixRGB", {0: 1.0, 1: stock, 2: tex.outputs[0]}, blend_type="MULTIPLY").outputs[0]
    print_ = n.add(
        "BsdfPrincipled",
        {"Base Color": colour, "Roughness": n.range(fibre, 0.36, 0.44, 0.3, 0.7), "Specular IOR Level": 0.45, "Normal": normal},
    ).outputs[0]
    if not foil:
        return n.surface(print_)
    mask = n.add("TexImage", image=bpy.data.images.load(foil), extension="EXTEND", interpolation="Cubic")
    mask.image.colorspace_settings.name = "Non-Color"
    metal = n.add(
        "BsdfPrincipled",
        {"Base Color": (0.012, 0.036, 0.3, 1), "Metallic": 1.0, "Roughness": 0.17, "Normal": normal},
    )
    return n.surface(n.add("MixShader", {0: mask.outputs[0], 1: print_, 2: metal.outputs[0]}).outputs[0])


def grid(name, columns, rows, point, materials, parent, uv=None, slot=None):
    """A sheet of points; `point(i, j)` in mm, faces turned to its left-hand side."""
    verts = [tuple(c * MM for c in point(i, j)) for i in range(columns + 1) for j in range(rows + 1)]
    at = lambda i, j: i * (rows + 1) + j  # noqa: E731
    faces, uvs, slots = [], [], []
    for i in range(columns):
        for j in range(rows):
            corners = [(i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1)]
            faces.append([at(*c) for c in corners])
            uvs += [uv(*c) if uv else (0, 0) for c in corners]
            slots.append(slot(i, j) if slot else 0)
    return finish(name, verts, faces, uvs, materials, parent, slots)


def thick(ob, rim):
    """Give a sheet the board's thickness, inward, with raw edges."""
    mod = ob.modifiers.new("Board", "SOLIDIFY")
    mod.thickness, mod.offset = BOARD * MM, -1
    mod.material_offset = mod.material_offset_rim = rim
    mod.use_even_offset = True


def build(art):
    """A closed box standing on z = 0, front facing -y. `art` is the prefix."""
    root = bpy.data.objects.new("Box", None)
    bpy.context.scene.collection.objects.link(root)
    raw = board("Box - Raw board")
    front = board("Box - Front", f"{art}-front.png", f"{art}-front-foil.png")
    side = board("Box - Side", f"{art}-side.png")
    navy = board("Box - Lid", f"{art}-top.png")

    # The wall: once round the outline, starting at the front's left corner.
    outline, faces_at = [], []
    corners = [((-W / 2, -D / 2), -90), ((W / 2, -D / 2), 0), ((W / 2, D / 2), 90), ((-W / 2, D / 2), 180)]
    runs = [(1, 0), (0, 1), (-1, 0), (0, -1)]
    for k, ((x, y), start) in enumerate(corners):
        cx, cy = x - math.copysign(CREASE, x), y - math.copysign(CREASE, y)
        for s in range(7):  # the crease before this wall
            a = math.radians(start - 90 + 90 * s / 6)
            outline.append((cx + CREASE * math.cos(a), cy + CREASE * math.sin(a), 0, 0))
            faces_at.append(k if s >= 3 else (k - 1) % 4)
        long = (W if k % 2 == 0 else D) - 2 * CREASE
        px, py = outline[-1][:2]
        for s in range(1, 24):
            outline.append((px + runs[k][0] * long * s / 24, py + runs[k][1] * long * s / 24, math.sin(math.pi * s / 24), k))
            faces_at.append(k)
    outline.append(outline[0])
    faces_at.append(0)
    rows = 40

    def wall(i, j):
        x, y, middle, k = outline[i]
        z = H * j / rows
        # Board bows where nothing holds it: out in the middle, most near the top.
        out = 0.24 * middle * (0.35 + 0.65 * j / rows) * math.sin(math.pi * min(1, 0.12 + j / rows * 0.8))
        nx, ny = [(0, -1), (1, 0), (0, 1), (-1, 0)][k]
        return x + nx * out, y + ny * out, z

    def wall_uv(i, j):
        x, y, *_ = outline[i]
        # Every wall reads left to right from its own outside.
        k = wall_uv.face
        u = [(x + W / 2) / W, (y + D / 2) / D, (W / 2 - x) / W, (D / 2 - y) / D][k]
        return u, j / rows

    verts = len(outline) - 1
    walls = {0: front, 1: raw, 2: raw, 3: side}
    points = [tuple(c * MM for c in wall(i, j)) for i in range(verts) for j in range(rows + 1)]
    faces, uvs, slots = [], [], []
    for i in range(verts):
        wall_uv.face = faces_at[i]
        for j in range(rows):
            n = (i + 1) % verts
            faces.append([i * (rows + 1) + j, n * (rows + 1) + j, n * (rows + 1) + j + 1, i * (rows + 1) + j + 1])
            uvs += [wall_uv(i, j), wall_uv(i + 1, j), wall_uv(i + 1, j + 1), wall_uv(i, j + 1)]
            slots.append(faces_at[i])
    body = finish("Box wall", points, faces, uvs, [walls[k] for k in range(4)] + [raw] * 4, root, slots)
    thick(body, 4)
    grid("Box floor", 2, 2, lambda i, j: ((i - 1) * (W / 2 - 0.6), (j - 1) * (D / 2 - 0.6), 0.35), [raw], root)
    # The dust flap under the lid: what shows through the gap at the side.
    grid("Dust flap", 2, 2, lambda i, j: ((i - 1) * (W / 2 - 0.5), (j - 1) * (D / 2 - 0.8), H - 0.75), [raw], root)

    # The lid: hinged at the back, over the top, and down behind the front.
    tuck, turn_r, notch = 6.0, 0.7, 2.6
    y_front = -D / 2 + BOARD + 0.12
    path = [(D / 2 - 0.02, H - 0.5), (D / 2 - 0.12, H - 0.12), (D / 2 - 0.5, H + 0.04)]
    flat = D - 1.0 - turn_r - BOARD - 0.12
    path += [(D / 2 - 0.5 - flat * s / 30, H + 0.04) for s in range(1, 31)]
    bend = len(path)
    path += [
        (y_front + turn_r - turn_r * math.sin(a), H + 0.04 - turn_r + turn_r * math.cos(a))
        for a in (math.pi / 2 * s / 8 for s in range(1, 9))
    ]
    path += [(y_front, H + 0.04 - turn_r - tuck * s / 6) for s in range(1, 7)]
    along = [0.0]
    for a, b in zip(path, path[1:]):
        along.append(along[-1] + math.dist(a, b))
    wide = W - 0.35

    # Two pieces of one sheet: the lid's front edge is notched at both ends, so
    # the tongue is narrower than the lid.
    def sheet(name, half, first, last):
        def point(i, j):
            x, k = -half + 2 * half * i / 60, last - j
            y, z = path[k]
            lift = math.sin(math.pi * min(1, along[k] / D)) if k < bend else 0
            # It springs up a little, more at the left where it was opened.
            return x, y, z + lift * (0.16 + 0.3 * max(0, -x / half) ** 3)

        def uv(i, j):
            return 0.5 + (-half + 2 * half * i / 60) / W, 1 - along[last - j] / D

        thick(grid(name, 60, last - first, point, [navy, raw], root, uv), 1)

    sheet("Lid", wide / 2, 0, bend - 1)
    sheet("Lid tongue", wide / 2 - notch, bend - 1, len(path) - 1)
    return root
