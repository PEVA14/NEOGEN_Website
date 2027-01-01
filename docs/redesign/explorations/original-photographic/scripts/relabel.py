"""
ONE PHOTOGRAPH, ANY LABEL. Not a render batch: three passes of one set-up, then
arithmetic. The set is shot with a white label, with a black one, and once for
the label's own coordinates. Light on paper is linear, so the picture for any
sheet is black + (white - black) * print. Glass, metal and shadows are the same
in all of them, because they are the same photograph.

  relabel.py exr  <raw folder>                       (inside Blender) EXR to npy
  relabel.py make <raw folder> <set> <exposure> <width> <out folder> id [id ...]
"""
import os, sys
import numpy as np
A = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else sys.argv[1:]
if A[0] == "exr":
    import bpy
    for f in sorted(os.listdir(A[1])):
        if f.endswith(".exr") and not f.startswith("."):
            i = bpy.data.images.load(os.path.join(A[1], f)); i.colorspace_settings.name = "Non-Color"; w, h = i.size
            a = np.empty(w * h * 4, np.float32); i.pixels.foreach_get(a); np.save(os.path.join(A[1], f[:-4]), a.reshape(h, w, 4)[::-1, :, :3])
    sys.exit()
from PIL import Image
RAW, SET, EV, WIDTH, OUT = A[1], A[2], float(A[3]), int(A[4]), A[5]
LABELS = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../../../3d assets/photo/catalogue/labels")
white, black, uv = (np.load(os.path.join(RAW, f"{SET}-{p}.npy")) for p in ("white", "black", "uv"))
cover = uv[..., 2]; on = cover > 0.02
u = np.where(on, uv[..., 0] / np.maximum(cover, 1e-4), 0); v = np.where(on, 1 - uv[..., 1] / np.maximum(cover, 1e-4), 0)
def lin(c): return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
def neutral(c):
    """Khronos PBR Neutral, as Blender's view transform."""
    x = c.min(-1, keepdims=True); c = c - np.where(x < 0.08, x - 6.25 * x * x, 0.04)
    p = c.max(-1, keepdims=True); s, d = 0.76, 0.24
    n = 1 - d * d / np.maximum(p + d - s, 1e-6); g = 1 - 1 / (0.15 * (p - n) + 1)
    return np.where(p < s, c, (c * n / np.maximum(p, 1e-6)) * (1 - g) + n * g)
def enc(c): c = np.clip(c, 0, 1); return np.where(c <= .0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - .055)
span = (u[on].max() - u[on].min()); size = int(min(4096, 1.5 * np.ptp(np.where(on)[1]) / span))
os.makedirs(OUT, exist_ok=True)
for name in A[6:]:
    im = Image.open(os.path.join(LABELS, name + ".png")).convert("RGBA"); bg = Image.new("RGBA", im.size, "white"); bg.alpha_composite(im)
    s = lin(np.asarray(bg.convert("RGB").resize((size, size), Image.LANCZOS)).astype(np.float32) / 255)
    x, y = np.clip(u[on] * size - .5, 0, size - 1.01), np.clip(v[on] * size - .5, 0, size - 1.01)
    i, j = x.astype(int), y.astype(int); fx, fy = (x - i)[:, None], (y - j)[:, None]
    t = (s[j, i] * (1 - fx) + s[j, i + 1] * fx) * (1 - fy) + (s[j + 1, i] * (1 - fx) + s[j + 1, i + 1] * fx) * fy
    out = white.copy(); out[on] = black[on] + (white[on] - black[on]) * (t * cover[on][:, None].clip(0, 1) + 1 - cover[on][:, None].clip(0, 1))
    px = enc(neutral(np.maximum(out, 0) * 2 ** EV)) * 255 + np.random.default_rng(7).normal(0, 1.0, out.shape[:2] + (1,))
    o = Image.fromarray(np.clip(px, 0, 255).astype(np.uint8))
    if WIDTH < o.width: o = o.resize((WIDTH, round(o.height * WIDTH / o.width)), Image.LANCZOS)
    o.save(os.path.join(OUT, name + ".webp"), quality=84, method=4)
print(len(A) - 6, "pictures", SET)
