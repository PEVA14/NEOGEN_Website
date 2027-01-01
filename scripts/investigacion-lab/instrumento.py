
# ---- C. THE INSTRUMENT: below the limit of light -----------------------------
"""
Below some 200 nm visible light no longer separates two things, so from there on
there is no colour to photograph. These pictures borrow the grey of an electron
microscope (edges bright, faces dark) and keep one convention: the peptide is
cobalt. Each is square and holds the next one at its centre. Illustrations, not
micrographs.
"""
def scan(name, tone=(0.52, 0.56, 0.62), low=0.05, power=1.0, rim=1.15, grain=0.06, relief=0.0, scale=3.0):
    n = Nodes(name); g = n.noise(60, "Object", detail=2); h = n.noise(scale, "Object", detail=6, rough=0.62)
    nb = n.bump(h, relief) if relief else None
    lw = n.add("LayerWeight", {"Blend": 0.34, **({"Normal": nb} if nb else {})}).outputs["Facing"]
    edge = n.math("POWER", lw, 1.55); geo = n.add("NewGeometry"); nrm = n.add("SeparateXYZ", {0: nb or geo.outputs["Normal"]})
    side = n.range(nrm.outputs[0], 0.16, 0.0, -1, 1); top = n.range(nrm.outputs[2], 0.0, 0.14, -1, 1)
    ao = n.add("AmbientOcclusion", {"Distance": 1.6}, samples=12).outputs["AO"]
    v = n.math("ADD", n.math("MULTIPLY", edge, rim), n.math("ADD", low, n.math("ADD", side, top))); v = n.math("MULTIPLY", v, n.math("POWER", ao, 1.7)); v = n.math("ADD", v, n.range(g, -grain / 2, grain / 2, .3, .7))
    dist = n.add("CameraData").outputs["View Z Depth"]; FOG.append(dist)
    far = n.range(dist, 1.0, 0.16, *FOGR); v = n.math("MULTIPLY", v, n.add("Clamp", {0: far}).outputs[0])
    return n.surface(n.add("Emission", {"Color": (*tone, 1), "Strength": n.math("MULTIPLY", v, power)}).outputs[0])
FOG, FOGR = [], (20.0, 60.0); PEPTIDE_BOND = (0, 0)
BLUE = (0.035, 0.145, 1.0)

def lens(size, at, look, near, far):
    global FOGR
    FRAME["aspect"] = (1, 1); cam = camera(at, look, 50, look, 40); cam.data.sensor_fit = "HORIZONTAL"; cam.data.sensor_width = 36; cam.data.dof.use_dof = False
    d = (V3(at) - V3(look)).length; cam.data.lens = 36 * d / size; return cam

def rough_ball(at, r, material, amp, freq, seed, squash=1.0, det=5):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=det, radius=1, location=at); ob = bpy.context.object; me = ob.data; off = V3((seed * 7.1, seed * 3.3, seed))
    for v in me.vertices:
        p = v.co.copy(); k = mnoise.fractal(p * freq + off, 0.7, 2.1, 5) * amp + abs(mnoise.noise(p * freq * 2.6 + off)) * amp * .5; v.co = p * (1 + k)
    ob.scale = (r, r, r * squash); me.shade_smooth(); me.materials.append(material); return ob

def tejido():
    """About 200 micrometres across: fibres, and the cells that live among them."""
    global FOGR; FOGR = (26, 60); lens(16, (0, -27, 15), (0, 0, 0.6), 0, 0); rnd = random.Random(12); f = scan("Fibre", low=.04, rim=1.0, relief=.35, scale=2.6); g = scan("Cell", relief=0.9, scale=3.0, low=.05, tone=(.60, .63, .68))
    for layer in range(5):
        z0, base = -3.4 + layer * 1.05, (0.35, -0.55, 0.9, -0.15, 0.55)[layer]
        for i in range(34):
            off = (i - 17) * rnd.uniform(1.15, 1.35) + rnd.uniform(-.5, .5); ang = base + rnd.uniform(-.10, .10); d = V3((math.cos(ang), math.sin(ang), 0)); p = V3((-d.y, d.x, 0)) * off + V3((0, 8, z0 + rnd.uniform(-.25, .25)))
            if layer == 4 and abs(off) < 3.2: continue   # the clearing where the cell sits
            pts = [p + d * (t * 9) + V3((rnd.uniform(-.5, .5), rnd.uniform(-.5, .5), rnd.uniform(-.28, .28))) for t in range(-6, 7)]; r = rnd.uniform(.20, .42)
            tube(pts, r, f)
            if layer > 2 and i % 2:
                for _ in range(2): q = rnd.uniform(.3, .8); tube([x + V3((rnd.uniform(-.15, .15), q * .6, q * .3)) for x in pts], r * .42, f)
    for x, y, z, q in ((0, 0.1, .75, 1.75), (-9.5, 6.5, 1.2, 1.5), (8.8, 9.5, 1.1, 1.6), (7.8, -5.4, .8, 1.35), (-7.2, -4.6, .8, 1.3)): rough_ball((x, y, z), q, g, .10, 1.5, int(x * 3 + 40), .74, 6)

def celulas():
    """About 10 micrometres across each: a layer of cells."""
    global FOGR; FOGR = (24, 52); lens(13, (0, -22, 20), (0, 0, 1.2), 0, 0); rnd = random.Random(5); g = scan("Cell", relief=0.9, scale=2.2, low=.03); floor = scan("Glass", low=.03, rim=.35, relief=.25, scale=1.2)
    bpy.ops.mesh.primitive_plane_add(size=200, location=(0, 0, 0)); bpy.context.object.data.materials.append(floor)
    spots = [(0, 0, 3.3)]
    for _ in range(4000):
        x, y, q = rnd.uniform(-26, 26), rnd.uniform(-14, 42), rnd.uniform(1.5, 2.7)
        if all(math.hypot(x - a, y - b) > (q + c) * .86 for a, b, c in spots): spots.append((x, y, q))
    for i, (x, y, q) in enumerate(spots): rough_ball((x, y, q * .42), q, g, .10, 1.5, i + 1, .66, 6 if i == 0 else 5)
    for i in range(0, len(spots), 1):   # threads holding them to the glass
        x, y, q = spots[i]
        for _ in range(9): t = rnd.uniform(0, 6.28); L_ = q * rnd.uniform(1.2, 1.9); tube([(x + math.cos(t) * q * .8, y + math.sin(t) * q * .8, q * .3), (x + math.cos(t) * q * 1.1, y + math.sin(t) * q * 1.1, .12), (x + math.cos(t + .12) * L_, y + math.sin(t + .12) * L_, .03)], .05, g, taper=[1.6, 1, .5])

def membrana():
    """About 50 nanometres across: the cell's skin, and the receptors standing in it."""
    global FOGR; FOGR = (26, 62); lens(15, (0, -27, 15), (0, 0, 1.2), 0, 0); head = scan("Lipid", low=.05, rim=.75); rec = scan("Receptor", low=.10, rim=1.3, tone=(.66, .68, .72)); blue = scan("Peptide", BLUE, low=.30, rim=1.0, grain=.02); rnd = random.Random(3)
    ob0 = ball((0, 0, -50), .3, head); me = ob0.data; centres = [(0, 0), (-7.2, 5.2), (7.0, 3.4), (-4.4, -6.3), (5.9, -5.7), (1.2, 11.0), (-13, 13), (12.5, 13.5), (-12.5, -1.5), (14, 5)]
    for i in range(-52, 53):
        for j in range(-24, 70):
            x, y = i * .60 + (j % 2) * .30, j * .52
            if any(math.hypot(x - a, y - b) < 1.62 for a, b in centres): continue
            z = .32 * math.sin(x * .22) * math.cos(y * .2) + rnd.uniform(-.08, .08); o = bpy.data.objects.new("Lipid", me); scene.collection.objects.link(o); o.location = (x + rnd.uniform(-.08, .08), y + rnd.uniform(-.08, .08), z); o.scale = (.33,) * 3
    for k, (x, y) in enumerate(centres): receptor((x, y, -1.0), rec, 1.0, seed=k + 6, ligand=blue if k in (0, 2, 6) else None, height=3.6)
    for p in ((-2.9, 1.5, 6.0), (3.6, -1.9, 5.0)): chain(smooth([V3(p) + V3(q) for q in ((0, 0, 0), (.6, .2, .5), (1.2, -.1, .2), (1.7, .2, .7), (2.3, 0, .5))]), .2, blue)

def acople():
    """About 6 nanometres across: one receptor, one peptide."""
    global FOGR; FOGR = (20, 34); lens(7.6, (0, -21, 12.5), (0, 0, 2.9), 0, 0); rec = scan("Receptor", low=.07, rim=1.25, relief=.5, scale=3.5, tone=(.62, .65, .70)); blue = scan("Peptide", BLUE, low=.34, rim=1.0, grain=.02); head = scan("Lipid", low=.03, rim=.5); rnd = random.Random(3)
    receptor((0, 0, -.6), rec, 1.25, seed=6, height=3.5); path = helix((0.1, 0, 1.0), (-.1, 0, 6.6), .46, 3.1); chain(path, .31, blue)
    me = ball((0, 0, -50), .3, head).data
    for i in range(-24, 25):
        for j in range(-14, 34):
            x, y = i * .62 + (j % 2) * .31, j * .54
            if math.hypot(x, y) > 2.1: o = bpy.data.objects.new("Lipid", me); scene.collection.objects.link(o); o.location, o.scale = (x, y, -.4 + rnd.uniform(-.1, .1)), (.34,) * 3

def tripeptido():
    """About 1.5 nanometres across: glycine, histidine, lysine, atom by atom (standard bond lengths and angles; one of many possible shapes)."""
    global FOGR; FOGR = (18, 30); lens(19.5, (0, -28, 3.0), (0, 0, 0), 0, 0)
    A = {"C": scan("C", low=.10, rim=1.1, tone=(.58, .61, .66)), "N": scan("N", BLUE, low=.30, rim=1.0, grain=.02), "O": scan("O", (.95, .95, .95), low=.34, rim=1.0), "H": scan("H", (.8, .82, .85), low=.16, rim=.9)}
    atoms, bonds = ghk(); k = 1.18; i, j = PEPTIDE_BOND; mid = (V3(atoms[i][1]) + V3(atoms[j][1])) / 2; atoms = [(e, tuple(V3(p) - mid)) for e, p in atoms]   # the middle of the picture is the second peptide bond, which the next picture enters
    for e, p in atoms: ball(V3(p) * k, {"C": .50, "N": .50, "O": .48, "H": .30}[e] * k * .92, A[e])
    for i, j in bonds: tube([V3(atoms[i][1]) * k, V3(atoms[j][1]) * k], .13 * k, A["C"] if "H" not in (atoms[i][0], atoms[j][0]) else A["H"], smooth=False)

def enlace():
    """A fraction of a nanometre: two atoms, and the charge they share."""
    global FOGR; FOGR = (20, 40); lens(6.4, (0, -20, 1.5), (0, 0, 0), 0, 0); rnd = np.random.default_rng(4); g = scan("Grain", low=.30, rim=.5, tone=(.62, .66, .74)); b = scan("GrainN", BLUE, low=.5, rim=.6, grain=0)
    mg, mb = ball((0, -60, 0), 1, g).data, ball((0, -60, 0), 1, b).data
    def cloud(c, s, n, me, r):
        for p in rnd.normal(0, s, (n, 3)): o = bpy.data.objects.new("e", me); scene.collection.objects.link(o); o.location = V3(c) + V3(p); o.scale = (r * rnd.uniform(.6, 1.3),) * 3
    cloud((-1.15, 0, 0), .52, 2600, mg, .034); cloud((1.15, 0, 0), .52, 2600, mb, .036)
    for t in rnd.uniform(-1, 1, 1500): o = bpy.data.objects.new("e", mg if t < 0 else mb); scene.collection.objects.link(o); q = rnd.normal(0, .20, 3); o.location = (t * 1.1, q[1], q[2]); o.scale = (.03,) * 3
    ball((-1.15, 0, 0), .13, scan("K", low=.9, rim=1)); ball((1.15, 0, 0), .13, scan("K2", (.3, .45, 1), low=1.0, rim=1))

def ghk():
    """Gly-His-Lys from bond lengths, angles and torsions (textbook values), one atom at a time."""
    atoms, bonds, idx = [], [], {}
    def put(name, e, p, to=None): idx[name] = len(atoms); atoms.append((e, tuple(p))); (bonds.append((idx[to], idx[name])) if to else None)
    def nerf(a, b, c, L_, ang, tor):
        a, b, c = (V3(atoms[idx[q]][1]) for q in (a, b, c)); bc = (c - b).normalized(); n = (b - a).cross(bc).normalized(); m = n.cross(bc); th, ph = rad(ang), rad(tor)
        return c + bc * (-L_ * math.cos(th)) + m * (L_ * math.sin(th) * math.cos(ph)) + n * (L_ * math.sin(th) * math.sin(ph))
    add = lambda name, e, a, b, c, L_, ang, tor: put(name, e, nerf(a, b, c, L_, ang, tor), c)
    put("N1", "N", (0, 0, 0)); put("CA1", "C", (1.46, 0, 0), "N1"); put("C1", "C", (1.46 + 1.52 * math.cos(rad(69)), 1.52 * math.sin(rad(69)), 0), "CA1")
    phi, psi = -125, 140
    for k in (1, 2):
        add(f"N{k+1}", "N", f"N{k}", f"CA{k}", f"C{k}", 1.33, 116.6, psi); add(f"O{k}", "O", f"N{k}", f"CA{k}", f"C{k}", 1.23, 120.5, psi + 180)
        add(f"CA{k+1}", "C", f"CA{k}", f"C{k}", f"N{k+1}", 1.46, 121.7, 180); add(f"C{k+1}", "C", f"C{k}", f"N{k+1}", f"CA{k+1}", 1.52, 111, phi)
    add("O3", "O", "N3", "CA3", "C3", 1.25, 118, psi + 180); add("OXT", "O", "N3", "CA3", "C3", 1.25, 118, psi)
    for k in (2, 3): add(f"CB{k}", "C", f"C{k-1}", f"N{k}", f"CA{k}", 1.53, 110.5, phi - 122)
    add("CG2", "C", "N2", "CA2", "CB2", 1.50, 113.8, -65); add("ND1", "N", "CA2", "CB2", "CG2", 1.38, 122.7, -80); add("CD2", "C", "CA2", "CB2", "CG2", 1.36, 131.2, 100)
    add("CE1", "C", "CB2", "CG2", "ND1", 1.32, 109, 180); add("NE2", "N", "CB2", "CG2", "CD2", 1.37, 107, 180); bonds.append((idx["CE1"], idx["NE2"]))
    add("CG3", "C", "N3", "CA3", "CB3", 1.52, 114, -62); add("CD3", "C", "CA3", "CB3", "CG3", 1.52, 111, 180); add("CE3", "C", "CB3", "CG3", "CD3", 1.52, 111, 180); add("NZ3", "N", "CG3", "CD3", "CE3", 1.49, 111, 180)
    for name, a, b, c, L_, ang, tors in (("HA1", "C1", "CA1", "N1", 0, 0, ()),): pass
    def H(c, refs, tors, L_=1.09, ang=109.5):
        for i, t in enumerate(tors): add(f"H{c}{i}", "H", refs[0], refs[1], c, L_, ang, t)
    H("N1", ("C1", "CA1"), (60, 180, 300), 1.01); H("CA1", ("N2", "C1"), (psi and 20, 260), 1.09); H("N2", ("CA1", "C1"), (0,), 1.01, 119); H("N3", ("CA2", "C2"), (0,), 1.01, 119)
    H("CA2", ("C1", "N2"), (phi + 118,)); H("CA3", ("C2", "N3"), (phi + 118,)); H("CB2", ("N2", "CA2"), (55, 175)); H("CB3", ("N3", "CA3"), (58, 178)); H("CG3", ("CA3", "CB3"), (60, 300)); H("CD3", ("CB3", "CG3"), (60, 300)); H("CE3", ("CG3", "CD3"), (60, 300)); H("NZ3", ("CD3", "CE3"), (60, 180, 300), 1.01)
    H("CE1", ("CG2", "ND1"), (180,), 1.08, 125); H("CD2", ("CB2", "CG2"), (0,), 1.08, 126); H("NE2", ("CG2", "CD2"), (180,), 1.01, 126)
    global PEPTIDE_BOND; PEPTIDE_BOND = (idx['C2'], idx['N3'])
    P = np.array([p for _, p in atoms]); P -= P.mean(0); u, s_, vt = np.linalg.svd(P); P = P @ vt.T; P = P[:, [0, 2, 1]] * np.array([1, 1, 1]); return [(e, tuple(q)) for (e, _), q in zip(atoms, P)], bonds
