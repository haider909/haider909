"""Build the Cinematic Atmosphere brush bundle.

    python3 tools/build.py            # render tips, write .abr files, verify, previews
    python3 tools/build.py --only Moon  # re-render one category

Output (next to this tools/ folder):
    Photoshop-Brushes/*.abr                  modern presets (ABR 6.1): names, spacing, scatter, jitter
    Photoshop-Brushes/Compatibility/*.abr    legacy ABR 2: name + spacing + tip (fallback)
    Brush-Tips-PNG/<Category>/*.png          black-on-white tips, for Edit > Define Brush Preset
    previews/                                 contact sheets
"""
import os
import re
import sys
import time
from concurrent.futures import ProcessPoolExecutor

import numpy as np
from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, os.path.dirname(__file__))
import abrfile  # noqa: E402
import tips  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CACHE = os.path.join(ROOT, "tools", ".cache")
BUNDLE = "Cinematic Atmosphere"
SHORT = "CA"


def slug(s):
    return re.sub(r"[^A-Za-z0-9]+", "-", s).strip("-")


def render(idx):
    cat, name, fn, _, _ = tips.CATALOGUE[idx]
    path = os.path.join(CACHE, "%02d-%s.png" % (idx + 1, slug(name)))
    if os.path.exists(path):
        return idx, path, 0.0
    t = time.time()
    rng = np.random.default_rng(1000 + idx * 7919)
    a = fn(rng)
    a = np.clip(np.nan_to_num(a), 0, 1)
    a = a / max(float(a.max()), 1e-6) if a.max() > 1 else a
    img = np.round(a * 255).astype(np.uint8)
    # trim empty borders (keep a small margin) so the tip has no dead space
    ys, xs = np.nonzero(img > 2)
    m = 6
    y0, y1 = max(0, ys.min() - m), min(img.shape[0], ys.max() + m + 1)
    x0, x1 = max(0, xs.min() - m), min(img.shape[1], xs.max() + m + 1)
    img = img[y0:y1, x0:x1]
    img[img <= 2] = 0
    Image.fromarray(img, "L").save(path)
    return idx, path, time.time() - t


def load_all(only=None):
    os.makedirs(CACHE, exist_ok=True)
    todo = [i for i, c in enumerate(tips.CATALOGUE) if only is None or c[0] == only]
    if only:
        for i in todo:
            p = os.path.join(CACHE, "%02d-%s.png" % (i + 1, slug(tips.CATALOGUE[i][1])))
            if os.path.exists(p):
                os.remove(p)
    with ProcessPoolExecutor(max_workers=os.cpu_count()) as ex:
        for idx, path, dt in ex.map(render, range(len(tips.CATALOGUE))):
            if dt:
                print("  rendered %-32s %5.1fs" % (tips.CATALOGUE[idx][1], dt), flush=True)
    out = []
    for i, (cat, name, fn, spacing, dyn) in enumerate(tips.CATALOGUE):
        img = np.asarray(Image.open(os.path.join(CACHE, "%02d-%s.png" % (i + 1, slug(name)))))
        out.append(dict(idx=i, category=cat, name="%s %s - %s" % (SHORT, cat, name), short=name,
                        img=img, spacing=spacing, dyn=dyn))
    return out


def font(size):
    for p in ("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
              "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"):
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def contact_sheet(brushes, path, title, cols=6, cell=300):
    rows = (len(brushes) + cols - 1) // cols
    head = 110
    W, H = cols * cell, head + rows * (cell + 36)
    sheet = Image.new("RGB", (W, H), (14, 16, 22))
    d = ImageDraw.Draw(sheet)
    d.text((24, 22), title, font=font(40), fill=(235, 235, 240))
    d.text((24, 70), "%d brushes  -  white = brush tip" % len(brushes), font=font(20), fill=(140, 145, 160))
    for k, b in enumerate(brushes):
        r, c = divmod(k, cols)
        x0, y0 = c * cell, head + r * (cell + 36)
        img = Image.fromarray(b["img"], "L")
        img.thumbnail((cell - 24, cell - 24), Image.LANCZOS)
        tint = Image.new("RGB", img.size, (255, 255, 255))
        bg = sheet.crop((x0 + 12, y0 + 12, x0 + 12 + img.size[0], y0 + 12 + img.size[1]))
        bg = Image.composite(tint, bg, img)
        ox = x0 + (cell - img.size[0]) // 2
        oy = y0 + (cell - img.size[1]) // 2
        d.rectangle([x0 + 6, y0 + 6, x0 + cell - 6, y0 + cell - 6], fill=(24, 27, 36))
        sheet.paste(bg, (ox, oy))
        label = b["short"]
        d.text((x0 + 10, y0 + cell + 4), label, font=font(17), fill=(210, 212, 220))
        d.text((x0 + 10, y0 + cell - 26), "%dx%d" % (b["img"].shape[1], b["img"].shape[0]),
               font=font(13), fill=(110, 115, 130))
    sheet.save(path, optimize=True)


def main():
    only = None
    if "--only" in sys.argv:
        only = sys.argv[sys.argv.index("--only") + 1]
    t0 = time.time()
    print("Rendering tips...")
    brushes = load_all(only)

    abr_dir = os.path.join(ROOT, "Photoshop-Brushes")
    compat_dir = os.path.join(abr_dir, "Compatibility")
    png_dir = os.path.join(ROOT, "Brush-Tips-PNG")
    prev_dir = os.path.join(ROOT, "previews")
    for d in (abr_dir, compat_dir, png_dir, prev_dir):
        os.makedirs(d, exist_ok=True)

    print("Encoding tips...")
    for b in brushes:
        b["_enc"] = abrfile.encode_tip(b["img"])

    cats = []
    for b in brushes:
        if b["category"] not in cats:
            cats.append(b["category"])

    print("Writing files...")
    for n, cat in enumerate(cats, 1):
        group = [b for b in brushes if b["category"] == cat]
        base = "%02d %s - %s" % (n, BUNDLE, cat)
        abrfile.write_abr6(os.path.join(abr_dir, base + ".abr"), group)
        abrfile.write_abr2(os.path.join(compat_dir, base + " (legacy).abr"), group)
        cdir = os.path.join(png_dir, "%02d %s" % (n, cat))
        os.makedirs(cdir, exist_ok=True)
        for k, b in enumerate(group, 1):
            Image.fromarray(255 - b["img"], "L").save(
                os.path.join(cdir, "%02d-%02d %s.png" % (n, k, b["short"])), optimize=True)
        contact_sheet(group, os.path.join(prev_dir, "%02d %s.png" % (n, cat)), "%s  /  %s" % (BUNDLE, cat))

    contact_sheet(brushes, os.path.join(prev_dir, "00 All Brushes.png"),
                  "%s Brush Bundle" % BUNDLE, cols=9, cell=240)

    print("Verifying (independent reader)...")
    total = 0
    for folder in (abr_dir, compat_dir):
        for f in sorted(os.listdir(folder)):
            if not f.endswith(".abr"):
                continue
            path = os.path.join(folder, f)
            got = abrfile.read_abr(path)
            cat = f.split(" - ", 1)[1].replace(" (legacy)", "")[:-4]
            want = [b for b in brushes if b["category"] == cat]
            assert len(got) == len(want), (f, len(got), len(want))
            for (name, img, spacing, desc), b in zip(got, want):
                assert name == b["name"], (name, b["name"])
                assert img.shape == b["img"].shape and np.array_equal(img, b["img"]), name
                assert int(round(spacing)) == min(999, b["spacing"]) or int(round(spacing)) == b["spacing"]
            total += os.path.getsize(path)
            print("  OK  %-62s %3d brushes  %6.1f MB" % (f, len(got), os.path.getsize(path) / 1e6))
    print("Done: %d brushes, %.1f MB of .abr, %.0fs" % (len(brushes), total / 1e6, time.time() - t0))


if __name__ == "__main__":
    main()
