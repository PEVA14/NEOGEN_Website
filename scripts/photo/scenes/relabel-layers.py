"""
ANY LABEL ON A LAYER. Three passes of one set-up — a white label, a black one,
and the label's own coordinates — then arithmetic: light on paper is linear, so
the picture for a sheet is black + (white - black) * print, in the vial's own
transparency. Not a render batch.

  Blender -b -P relabel-layers.py -- exr <raw folder>         EXR to npy
  python3 relabel-layers.py make <raw> <set> <exposure> <jobs.json>
      jobs: [{"label": png, "out": webp, "box": [l,t,w,h] px, "white": pass, "black": pass,
              "mask": png whose alpha cuts the picture out, "size": [w,h] to save at}]
  python3 relabel-layers.py ground <ground.png> <box json> <out.webp>
      the set with nothing on it: the patch of light a vial leaves under itself is
      evened out, so nothing shows when the vial over it is lifted
"""
import json, os, sys
import numpy as np
A = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else sys.argv[1:]
if A[0] == "exr":
    import bpy
    for f in sorted(os.listdir(A[1])):
        n = os.path.join(A[1], f[:-4])
        if f.endswith(".exr") and not os.path.exists(n + ".npy"):
            i = bpy.data.images.load(n + ".exr"); i.colorspace_settings.name = "Non-Color"; i.alpha_mode = "CHANNEL_PACKED"; w, h = i.size
            a = np.empty(w * h * 4, np.float32); i.pixels.foreach_get(a); np.save(n, a.reshape(h, w, 4)[::-1])
    sys.exit()
from PIL import Image, ImageFilter
if A[0] == "ground":
    im = Image.open(A[1]).convert("RGB"); w, h = im.size; l, t, r_, b = json.load(open(A[2]))["box"]
    x, y = np.meshgrid((np.arange(w) + .5) / w, (np.arange(h) + .5) / h)
    cx, cy, rx, ry = (l + r_) / 2, b - 0.021, (r_ - l) / 2 * 1.03, 0.0235
    d = np.sqrt(((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2)
    a = np.asarray(im).astype(np.float32); hole = d < 1.0
    # Filled with the shade just outside it, carried in from both sides.
    left = np.array([a[j, max(0, int((cx - rx * 1.05) * w)) - 6:max(1, int((cx - rx * 1.05) * w))].mean(0) for j in range(h)])
    right = np.array([a[j, int((cx + rx * 1.05) * w):int((cx + rx * 1.05) * w) + 6].mean(0) for j in range(h)])
    k = np.clip((x - (cx - rx)) / (2 * rx), 0, 1)[..., None]; k = k * k * (3 - 2 * k)
    fill = left[:, None] * (1 - k) + right[:, None] * k
    soft = np.asarray(Image.fromarray((hole * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(w / 260))).astype(np.float32)[..., None] / 255
    out = a * (1 - soft) + np.minimum(fill, 255) * soft
    # The studio's white, brought to the page's own warm paper.
    out = out * np.array([1.028, 1.016, 0.990])
    Image.fromarray(out.clip(0, 255).astype(np.uint8)).save(A[3], quality=90, method=6); sys.exit()
RAW, SET, EV = A[1], A[2], float(A[3])
def lin(c): return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
def neutral(c):
    x = c.min(-1, keepdims=True); c = c - np.where(x < 0.08, x - 6.25 * x * x, 0.04)
    p = c.max(-1, keepdims=True); s, d = 0.76, 0.24
    n = 1 - d * d / np.maximum(p + d - s, 1e-6); g = 1 - 1 / (0.15 * (p - n) + 1)
    return np.where(p < s, c, (c * n / np.maximum(p, 1e-6)) * (1 - g) + n * g)
def enc(c): c = np.clip(c, 0, 1); return np.where(c <= .0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - .055)
load = {}
def get(n):
    if n not in load: load[n] = np.load(os.path.join(RAW, f"{SET}-{n}.npy"))
    return load[n]
uv = get("uv"); cover = uv[..., 2].clip(0, 1); on = cover > 0.02
u = np.where(on, uv[..., 0] / np.maximum(cover, 1e-4), 0); v = np.where(on, 1 - uv[..., 1] / np.maximum(cover, 1e-4), 0)
size = int(min(4096, 1.5 * np.ptp(np.where(on)[1]) / (u[on].max() - u[on].min())))
for job in json.load(open(A[4])):
    white, black = get(job.get("white", "white")), get(job.get("black", "black"))
    im = Image.open(job["label"]).convert("RGBA"); bg = Image.new("RGBA", im.size, "white"); bg.alpha_composite(im)
    s = lin(np.asarray(bg.convert("RGB").resize((size, size), Image.LANCZOS)).astype(np.float32) / 255)
    x, y = np.clip(u[on] * size - .5, 0, size - 1.01), np.clip(v[on] * size - .5, 0, size - 1.01)
    i, j = x.astype(int), y.astype(int); fx, fy = (x - i)[:, None], (y - j)[:, None]
    t = (s[j, i] * (1 - fx) + s[j, i + 1] * fx) * (1 - fy) + (s[j + 1, i] * (1 - fx) + s[j + 1, i + 1] * fx) * fy
    rgb = white[..., :3].copy(); c = cover[on][:, None]; rgb[on] = black[on][:, :3] + (white[on] - black[on])[:, :3] * (t * c + 1 - c)
    a = white[..., 3:].clip(0, 1)
    if job.get("mask"): a = np.ones_like(a)
    px = enc(neutral(np.maximum(rgb / np.maximum(a, 1e-3), 0) * 2 ** EV))
    if job.get("mask"): a = np.asarray(Image.open(job["mask"]).convert("RGBA")).astype(np.float32)[..., 3:] / 255
    o = np.concatenate([np.where(a > 1e-3, px, 0), a], -1); l, tp, w, h = job["box"]
    os.makedirs(os.path.dirname(job["out"]), exist_ok=True)
    p = Image.fromarray((o[tp:tp + h, l:l + w] * 255 + .5).astype(np.uint8))
    if o[..., 3].min() > .999: p = p.convert("RGB")
    if job.get("size"): p = p.resize(job["size"], Image.LANCZOS)
    p.save(job["out"], quality=88, method=4)
print(len(json.load(open(A[4]))), "pictures", SET)
