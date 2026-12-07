"""Paint a demo scene using only the bundle's own brush tips (stamped like in Photoshop)."""
import os
import sys

import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CACHE = os.path.join(ROOT, "tools", ".cache")
W, H = 2400, 1350


def tip(name):
    for f in os.listdir(CACHE):
        if f[3:-4] == name:
            return np.asarray(Image.open(os.path.join(CACHE, f)), np.float32) / 255.0
    raise KeyError(name)


def stamp(cv, name, cx, cy, width, color, opacity=1.0, mode="normal", flip=False, height=None):
    a = tip(name)
    if flip:
        a = a[:, ::-1]
    h = height or int(round(a.shape[0] * width / a.shape[1]))
    a = np.asarray(Image.fromarray(a).resize((int(width), int(h)), Image.LANCZOS), np.float32)
    x0, y0 = int(cx - width / 2), int(cy - h / 2)
    sx0, sy0 = max(0, -x0), max(0, -y0)
    x1, y1 = min(W, x0 + int(width)), min(H, y0 + h)
    x0, y0 = max(0, x0), max(0, y0)
    if x1 <= x0 or y1 <= y0:
        return
    al = np.clip(a[sy0:sy0 + y1 - y0, sx0:sx0 + x1 - x0], 0, 1)[..., None] * opacity
    reg = cv[y0:y1, x0:x1]
    col = np.array(color, np.float32)[None, None, :] / 255.0
    if mode == "screen":
        reg[:] = 1 - (1 - reg) * (1 - col * al)
    else:
        reg[:] = reg * (1 - al) + col * al


def main():
    y = np.linspace(0, 1, H, dtype=np.float32)[:, None, None]
    top, hor = np.array([6, 9, 20]) / 255.0, np.array([38, 52, 78]) / 255.0
    cv = (top * (1 - y ** 1.6) + hor * y ** 1.6) * np.ones((H, W, 3), np.float32)

    stamp(cv, "Star-Field", 1200, 420, 2500, (210, 220, 255), 0.55, "screen")
    stamp(cv, "Milky-Way", 1550, 330, 2000, (170, 180, 220), 0.35, "screen")
    stamp(cv, "Moon-Glow", 1760, 300, 1300, (120, 150, 210), 0.75, "screen")
    stamp(cv, "Moon-Halo-Ring", 1760, 300, 900, (160, 180, 230), 0.35, "screen")
    stamp(cv, "Full-Moon", 1760, 300, 240, (236, 232, 220))
    stamp(cv, "Rays-Through-Clouds", 1760, 860, 1700, (140, 165, 220), 0.25, "screen", height=1250)
    stamp(cv, "Lightning-Flash-Glow", 560, 420, 1300, (120, 140, 220), 0.55, "screen")
    stamp(cv, "Storm-Cloud", 560, 260, 1700, (62, 72, 100), 0.95)
    stamp(cv, "Cumulus-Bank", 1150, 520, 1500, (88, 100, 135), 0.85)
    stamp(cv, "Cloud-Edge-Detail", 1500, 560, 700, (150, 165, 205), 0.6, flip=True)
    stamp(cv, "Stratus-Layer", 2050, 640, 1300, (70, 82, 115), 0.6)
    stamp(cv, "Lightning-Bolt", 640, 700, 470, (205, 220, 255), 1.0, "screen", height=780)
    stamp(cv, "Fog-Bank", 1200, 900, 2700, (95, 110, 145), 0.55)
    # distant hills
    xs = np.arange(W)
    ridge = (960 + 40 * np.sin(xs / 260.0) + 25 * np.sin(xs / 90.0 + 1)).astype(int)
    for x in xs:
        cv[ridge[x]:, x] = cv[ridge[x]:, x] * 0.35 + np.array([10, 13, 22]) / 255.0 * 0.65
    stamp(cv, "Ground-Mist", 1200, 1010, 2800, (110, 125, 160), 0.6)
    stamp(cv, "Tall-Grass-Line", 1200, 1250, 2600, (5, 6, 10))
    stamp(cv, "Reeds-Wheat", 300, 1110, 600, (4, 5, 9))
    stamp(cv, "Grass-Clump", 2150, 1180, 800, (4, 5, 9), flip=True)
    stamp(cv, "Heavy-Rain-angled", 1200, 680, 2600, (175, 190, 220), 0.2, "screen", height=1500)
    stamp(cv, "Floating-Dust-Motes", 1750, 800, 1300, (190, 200, 240), 0.35, "screen")
    stamp(cv, "Anamorphic-Flare-Streak", 1760, 300, 2400, (120, 160, 255), 0.55, "screen")
    stamp(cv, "Soft-Vignette", 1200, 675, 2400, (0, 0, 0), 0.75, height=1350)
    stamp(cv, "Film-Grain", 1200, 675, 2400, (255, 255, 255), 0.06, "screen", height=1350)

    out = os.path.join(ROOT, "previews", "Demo Scene - made with the brushes.jpg")
    Image.fromarray((np.clip(cv, 0, 1) * 255).astype(np.uint8)).save(out, quality=92)
    print(out)


if __name__ == "__main__":
    sys.exit(main())
