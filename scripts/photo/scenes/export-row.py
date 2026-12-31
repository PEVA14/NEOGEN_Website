"""
THE CATALOGUE'S ROW, IN LAYERS. `layers.py --job row` renders each vial alone;
the finished photograph of the same set-up holds what they do to each other
(light through the glass, reflections). This takes each vial's pixels from the
photograph wherever it is the front-most object, and from its own render where
a neighbour hides it, so the layers at rest rebuild the photograph.

  python3 export-row.py <raw folder> <photograph> <out folder> <manifest.json>
"""
import json, os, sys
import numpy as np
from PIL import Image, ImageFilter
RAW, PHOTO, OUT, MANIFEST = sys.argv[1:5]
os.makedirs(OUT, exist_ok=True)
rgba = lambda n: np.asarray(Image.open(os.path.join(RAW, n + ".png")).convert("RGBA")).astype(np.float32) / 255
photo = np.asarray(Image.open(PHOTO).convert("RGB")).astype(np.float32) / 255
H, Wd = photo.shape[:2]; N = 9
vials = [rgba(f"row-vial-{i}") for i in range(N)]
def solid(a):
    """The silhouette: glass is part of the object, so fill between its edges."""
    return np.minimum(np.maximum.accumulate(a, 1), np.maximum.accumulate(a[:, ::-1], 1)[:, ::-1])
alpha = [solid(v[..., 3]) for v in vials]
ground = np.asarray(Image.open(os.path.join(RAW, "row-ground.png")).convert("RGB")).astype(np.float32) / 255
empty = np.asarray(Image.open(os.path.join(RAW, "row-empty.png")).convert("RGB")).astype(np.float32) / 255
# under each vial the table is in its contact shadow, not lit through the glass
cover = np.max(alpha, 0); cover = np.asarray(Image.fromarray((cover * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(5))) / 255
ground = np.where(cover[..., None] > .02, ground * (1 - cover[..., None]) + empty * .45 * cover[..., None], photo)
under = ground.copy(); boxes = []
def save(rgb, a, box, name, q=86):
    l, t, r, b = box
    o = np.concatenate([np.clip(rgb, 0, 1), np.clip(a, 0, 1)[..., None]], -1)[t:b, l:r]
    Image.fromarray((o * 255 + .5).astype(np.uint8)).save(os.path.join(OUT, name), quality=q, method=5)
colours = [None] * N
for i in range(N - 1, -1, -1):
    a = alpha[i]; near = np.max(alpha[:i], 0) if i else np.zeros_like(a)
    own = np.where(vials[i][..., 3:] > .02, vials[i][..., :3], 0) * vials[i][..., 3:] + (1 - vials[i][..., 3:]) * .02
    seen = (photo - (1 - a[..., None]) * under) / np.maximum(a[..., None], .02)
    k = np.clip((near - .55) / .3, 0, 1)[..., None]
    colours[i] = np.clip(seen, 0, 1) * (1 - k) + own * k
    under = under * (1 - a[..., None]) + colours[i] * a[..., None]
print("at rest, mean difference from the photograph:", round(float(np.abs(under - photo).mean() * 255), 2), "/255; max", round(float(np.percentile(np.abs(under - photo) * 255, 99.9)), 1))
Image.fromarray((np.clip(under, 0, 1) * 255).astype(np.uint8)).save(os.path.join(RAW, "row-check.png"))
for i in range(N):
    ys, xs = np.where(alpha[i] > .004); p = 6
    box = [max(0, int(xs.min()) - p), max(0, int(ys.min()) - p), min(Wd, int(xs.max()) + p), min(H, int(ys.max()) + p)]
    save(colours[i], alpha[i], box, f"vial-{i}.webp")
    g = rgba(f"row-glint-{i}"); save(np.maximum(g[..., :3], colours[i]), alpha[i], box, f"glint-{i}.webp", 80)
    if i < 2:  # the same vial out of focus, for the focus to land on
        l, t, r, b = box; m = 26; box2 = [max(0, l - m), max(0, t - m), min(Wd, r + m), min(H, b + m)]
        pre = np.concatenate([colours[i] * alpha[i][..., None], alpha[i][..., None]], -1)
        im = [np.asarray(Image.fromarray((np.clip(pre[..., c], 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(9))).astype(np.float32) / 255 for c in range(4)]
        s = np.stack(im, -1); save(s[..., :3] / np.maximum(s[..., 3:], .01), s[..., 3], box2, f"soft-{i}.webp", 70)
    boxes.append(box)
Image.fromarray((np.clip(ground, 0, 1) * 255).astype(np.uint8)).save(os.path.join(OUT, "ground.webp"), quality=84, method=5)
Image.fromarray((photo * 255).astype(np.uint8)).save(os.path.join(OUT, "row.webp"), quality=88, method=5)
Image.fromarray((photo * 255).astype(np.uint8)).save(os.path.join(OUT, "row.jpg"), quality=90)
json.dump({"width": Wd, "height": H, "soft": 26, "vials": boxes}, open(MANIFEST, "w")); open(MANIFEST, "a").write("\n")

# The glints are then feathered to the metal ring alone, softer with distance:
# alpha rises over 8.6-10.6 % of the vial's height and falls over 18-20 %.
def ring_only(folder):
    from PIL import Image
    import numpy as np
    ease = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
    for i in range(9):
        path = f"{folder}/glint-{i}.webp"
        a = np.array(Image.open(path).convert("RGBA")).astype(float)
        y, s = np.arange(a.shape[0]) / a.shape[0] * 100, i * 0.7
        window = ease(8.6 - s * 0.3, 10.6 + s, y) * (1 - ease(18 - s * 0.5, 20 + s, y))
        a[..., 3] *= window[:, None] * (1 if i < 3 else 0.7)
        Image.fromarray(a.round().astype("uint8"), "RGBA").save(path, quality=88)
ring_only(OUT)
