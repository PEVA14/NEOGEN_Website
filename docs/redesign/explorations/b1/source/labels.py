"""
B1 PROTOTYPE PICTURES. Not renders, and not for the site.

Puts already-printed label sheets onto the APPROVED clinical photograph of RETA
60 mg, using that photograph's own camera (scripts/photo/shoot.py, clinical()).
Nothing is rendered and nothing outside b1/ is written. Only the name, rule and
strength are replaced; glass, metal, light and paper are the original pixels.

  python3 docs/redesign/explorations/b1/source/labels.py [--check]
"""
import json, math, os, sys
import numpy as np
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../../../.."))
OUT = os.path.join(ROOT, "docs/redesign/explorations/b1/assets/vial")
SHEETS = os.path.join(ROOT, "3d assets/photo/catalogue/labels")
BASE = os.path.join(ROOT, "docs/redesign/photography/a-clinical.jpg")
W, H = 1600, 2000
R, Z0, Z1, ART = 0.8075, 0.30, 2.39, 1.09 * 20.9 / 8.05

def lin(c): return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
def enc(c): return np.where(c <= .0031308, c * 12.92, 1.055 * np.clip(c, 0, 1) ** (1 / 2.4) - .055)

def unproject():
    cam = np.array([0, -27, 4.6]); f = np.array([0, 0, 1.93]) - cam; f = f / np.linalg.norm(f)
    r = np.cross(f, [0, 0, 1]); r /= np.linalg.norm(r); u = np.cross(r, f)
    px = 170 / 36 * H
    X, Y = np.meshgrid(np.arange(W) + .5 - W / 2, H / 2 - np.arange(H) - .5)
    d = f + (X[..., None] * r + Y[..., None] * u) / px
    a = d[..., 0] ** 2 + d[..., 1] ** 2; b = 2 * (cam[0] * d[..., 0] + cam[1] * d[..., 1]); c = cam[0] ** 2 + cam[1] ** 2 - R * R
    q = b * b - 4 * a * c; hit = q > 0; t = (-b - np.sqrt(np.where(hit, q, 0))) / (2 * a)
    p = cam + t[..., None] * d
    ang = np.arctan2(p[..., 0], -p[..., 1])
    return np.where(hit, .5 + ang / ART, -1), np.where(hit, 1 - (p[..., 2] - Z0) / (Z1 - Z0), -1)

def sheet(path):
    im = Image.open(path).convert("RGBA"); bg = Image.new("RGBA", im.size, "white"); bg.alpha_composite(im)
    return np.asarray(bg.convert("RGB").resize((1400, 1400), Image.LANCZOS)).astype(np.float32) / 255

def sample(s, u, v):
    n = s.shape[0]; x = np.clip(u * n - .5, 0, n - 1.001); y = np.clip(v * n - .5, 0, n - 1.001)
    i, j = x.astype(int), y.astype(int); fx, fy = (x - i)[..., None], (y - j)[..., None]
    return (s[j, i] * (1 - fx) + s[j, i + 1] * fx) * (1 - fy) + (s[j + 1, i] * (1 - fx) + s[j + 1, i + 1] * fx) * fy

U, V = unproject()
base = lin(np.asarray(Image.open(BASE).convert("RGB")).astype(np.float32) / 255)
V0, V1, UA, UB = .405, .585, .09, .91
INK = .010  # what black ink still reflects
zone = (U > UA) & (U < UB) & (V > V0) & (V < V1)

# Bare paper: each column of pixels, blended between the clean paper above and below.
paper = base.copy()
for x in range(W):
    ys = np.where(zone[:, x])[0]
    if len(ys) < 8: continue
    a, b = ys[0], ys[-1]
    top = base[a - 14:a - 2, max(0, x - 5):x + 6].mean((0, 1)); bot = base[b + 2:b + 14, max(0, x - 5):x + 6].mean((0, 1))
    k = ((ys - a) / (b - a))[:, None]; paper[ys, x] = top * (1 - k) + bot * k

ORIGINAL = np.asarray(Image.open(BASE).convert("RGB"))
ZY, ZX = np.where(zone); BOX = (slice(ZY.min(), ZY.max() + 1), slice(ZX.min(), ZX.max() + 1))

def put(name, dv=0.0, du=0.0):
    s = lin(sample(sheet(os.path.join(SHEETS, name + ".png")), U[BOX] + du, V[BOX] + dv))
    new = enc(paper[BOX] * (INK + (1 - INK) * s)) * 255
    new += np.random.default_rng(7).normal(0, 1.3, new.shape[:2] + (1,))
    out = ORIGINAL.copy(); z = zone[BOX]
    out[BOX][z] = np.clip(new, 0, 255).astype(np.uint8)[z]
    return out

if "--check" in sys.argv:
    real = np.asarray(Image.open(BASE).convert("RGB")).astype(float)
    best = min(((np.abs(put("reta--60-mg", dv, du).astype(float) - real)[zone].mean(), dv, du) for dv in np.arange(-.012, .0121, .003) for du in (-.004, 0, .004)))
    print("mean error 0-255, dv, du:", best); sys.exit()

os.makedirs(OUT, exist_ok=True)
names = [a for a in sys.argv[1:] if not a.startswith("-")]
for n in names:
    im = Image.fromarray(put(n))
    im.save(os.path.join(OUT, n + ".webp"), quality=90, method=4)
print(len(names), "pictures")
