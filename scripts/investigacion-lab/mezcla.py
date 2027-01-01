# ---- D. THE MIX: where the light is left, and three receptors in the dark ----

def entrada():
    """In the sun: a vial, and the dish where what is in it would be studied. The dish is the middle of the picture; the page enters through it."""
    wall_ = LIME(); block("Wall", (0, 9.5, 20), (160, 0.4, 90), wall_, 0.01); block("Floor", (0, 0, -3.0), (160, 110, 1), wall_, 0.01)
    block("Ledge", (0, 1.6, -1.3), (11.5, 8.6, 2.6), STONE(), 0.05)
    glass = vial.interface("Dish", 1.47); z = 0.02
    R, H, T = 2.55, 1.0, 0.07
    turn_ = lambda name, prof, m: _turn(name, prof, m)
    _turn("Dish", [(0, z), (R - .05, z), (R, z + .05), (R, z + H - .03), (R - T / 2, z + H), (R - T, z + H - .03), (R - T, z + T + .05), (R - T - .05, z + T), (0, z + T)], glass)
    n = Nodes("Medium"); m = n.surface(n.add("BsdfPrincipled", {"Base Color": (0.97, 0.72, 0.60, 1), "Roughness": 0.12, "Transmission Weight": 0.55, "IOR": 1.34}).outputs[0])
    _turn("Medium", [(0, z + T + .005), (R - T - .01, z + T + .005), (R - T - .01, z + .40), (0, z + .40)], m)
    rough_ball((0, 0, z + .37), .62, CHALK(), .16, 1.7, 4, .30, 5)
    place(SHEET0, x=2.1, y=3.7, z=0.0, yaw=-9, seed=3)
    d = V3((0.62, 0.60, -0.50)).normalized(); sun(d, 4.9)
    for x, w in ((13.2, 3.4), (24, 7)): at = V3((x, 9, 5)) - d * 60; black("Jamb", at, at + d, (w, 160))
    softbox("Sky", (-12, -30, 18), (0, 0, 3), (26, 20), 2.4, (0.92, 0.96, 1)); room(0.2, (0.93, 0.96, 1))
    t = rad(21); look = V3((0, 0, z + .45)); FRAME["aspect"] = (1, 1); ortho(17.5, look + V3((0, -70 * math.cos(t), 70 * math.sin(t))), look)

def _turn(name, prof, material, n=160):
    verts = [(r * math.cos(2 * math.pi * k / n), r * math.sin(2 * math.pi * k / n), h) for r, h in prof for k in range(n)]
    faces = [(i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k) for i in range(len(prof) - 1) for k in range(n)]
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces); me.materials.append(material)
    b = bmesh.new(); b.from_mesh(me); bmesh.ops.remove_doubles(b, verts=b.verts, dist=1e-5); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(me); b.free()
    ob = bpy.data.objects.new(name, me); scene.collection.objects.link(ob); me.shade_auto_smooth() if hasattr(me, "shade_auto_smooth") else me.shade_smooth(); return ob

def trio():
    """Retatrutide: one peptide, three receptors, in the grey of the instrument."""
    global FOGR; FOGR = (26, 48); lens(21, (0, -27, 13), (0, 0, 2.7), 0, 0); rec = scan("Receptor", low=.07, rim=1.25, relief=.5, scale=3.5, tone=(.62, .65, .70)); blue = scan("Peptide", BLUE, low=.34, rim=1.0, grain=.02); head = scan("Lipid", low=.03, rim=.5); rnd = random.Random(3)
    X = (-5.6, 0, 5.6)
    for k, x in enumerate(X): receptor((x, 0, -.6), rec, 1.25, seed=(2, 6, 4)[k], height=3.5); chain(helix((x + .1, 0, 1.0), (x - .1, 0, 6.6), .46, 3.1, phase=k * .9), .31, blue)
    me = ball((0, 0, -50), .3, head).data
    for i in range(-42, 43):
        for j in range(-44, 50):
            x, y = i * .62 + (j % 2) * .31, j * .54
            if all(math.hypot(x - a, y) > 2.1 for a in X): o = bpy.data.objects.new("Lipid", me); scene.collection.objects.link(o); o.location, o.scale = (x, y, -.4 + rnd.uniform(-.1, .1)), (.34,) * 3
