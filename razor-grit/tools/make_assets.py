"""Generate Razor Grit UI assets: distressed logo, grain tile, torn divider, tab icons."""
import random, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops

OUT = sys.argv[1]
random.seed(7)
RED = (232, 40, 43)
INK = (236, 232, 226)
BLACK = "/usr/share/fonts/opentype/inter/InterDisplay-Black.otf"
BOLD = "/usr/share/fonts/opentype/inter/Inter-Bold.otf"

def speckle_mask(size, density, blur, thr):
    """white = keep, black = worn hole"""
    w, h = size
    n = Image.effect_noise((w, h), 90).filter(ImageFilter.GaussianBlur(blur))
    n = n.point(lambda v: 255 if v > thr else 0)
    m = Image.new("L", size, 255)
    d = ImageDraw.Draw(m)
    for _ in range(int(w * h * density)):
        x, y = random.randrange(w), random.randrange(h)
        r = random.choice([1, 1, 1, 1, 2, 3])
        d.ellipse([x - r, y - r, x + r, y + r], fill=0)
    for _ in range(14):  # scratches
        x = random.randrange(w); y = random.randrange(h)
        d.line([x, y, x + random.randint(-80, 80), y + random.randint(-6, 6)], fill=0, width=random.choice([1, 2]))
    return ImageChops.multiply(m, n)

def word(text, font, fill, squash=0.78):
    f = ImageFont.truetype(font[0], font[1])
    bb = f.getbbox(text)
    im = Image.new("RGBA", (bb[2] + 20, bb[3] + 20), (0, 0, 0, 0))
    ImageDraw.Draw(im).text((10 - bb[0], 10 - bb[1] // 2), text, font=f, fill=fill)
    im = im.crop(im.getbbox())
    return im.resize((int(im.width * squash), im.height), Image.LANCZOS)

# ---------- logo (2x: 640 x 120) ----------
W, H = 640, 120
logo = Image.new("RGBA", (W, H), (0, 0, 0, 0))
a = word("RAZOR", (BLACK, 120), INK)
g = word("GRIT", (BLACK, 120), INK)
scale = 86 / a.height
a = a.resize((int(a.width * scale), 86)); g = g.resize((int(g.width * scale), 86))
x = 6
logo.alpha_composite(a, (x, 4)); x += a.width + 8
slash = Image.new("RGBA", (34, 92), (0, 0, 0, 0))
ImageDraw.Draw(slash).polygon([(0, 92), (13, 92), (34, 0), (21, 0)], fill=RED + (255,))
logo.alpha_composite(slash, (x, 1)); x += 34 + 8
logo.alpha_composite(g, (x, 4))
by = word("by HAIDER RAZA", (BOLD, 30), RED + (255,), squash=1.0)
by = by.resize((int(by.width * 17 / by.height), 17))
# letter-spaced tagline
tag = Image.new("RGBA", (W, 24), (0, 0, 0, 0))
f = ImageFont.truetype(BOLD, 15)
tx = 8
for i, ch in enumerate("BY  HAIDER  RAZA   ·   ALBUM ART TOOLKIT"):
    ImageDraw.Draw(tag).text((tx, 2), ch, font=f, fill=RED + (255,) if i < 16 else (150, 145, 140, 255))
    tx += f.getlength(ch) + 3.2
mask = speckle_mask((W, H), 0.0022, 0.7, 48)
r, gg, b, al = logo.split()
logo = Image.merge("RGBA", (r, gg, b, ImageChops.multiply(al, mask)))
logo.alpha_composite(tag, (0, 94))
logo = logo.rotate(-0.6, resample=Image.BICUBIC)
logo.save(f"{OUT}/logo.png")

# ---------- grain tile ----------
T = 160
n = Image.effect_noise((T, T), 64)
tile = Image.new("RGBA", (T, T), (0, 0, 0, 0))
px = tile.load(); nv = n.load()
for yy in range(T):
    for xx in range(T):
        v = nv[xx, yy]
        if v > 175: px[xx, yy] = (255, 255, 255, min(28, (v - 175) // 2))
        elif v < 70: px[xx, yy] = (0, 0, 0, min(60, (70 - v)))
tile.save(f"{OUT}/grain.png")

# ---------- torn red divider ----------
DW, DH = 680, 14
div = Image.new("RGBA", (DW, DH), (0, 0, 0, 0))
d = ImageDraw.Draw(div)
top = [(0, 3)]; bot = []
for xx in range(0, DW + 8, 8):
    top.append((xx, random.randint(1, 5)))
    bot.append((xx, random.randint(8, 13)))
d.polygon(top + list(reversed(bot)), fill=RED + (255,))
m = speckle_mask((DW, DH), 0.004, 0.8, 60)
r, gg, b, al = div.split()
Image.merge("RGBA", (r, gg, b, ImageChops.multiply(al, m))).save(f"{OUT}/torn.png")

# ---------- tab icons (48px, light) ----------
def icon(name, draw_fn, color=INK):
    s = 192
    im = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    draw_fn(ImageDraw.Draw(im), s, color + (255,))
    im = im.resize((48, 48), Image.LANCZOS)
    im.save(f"{OUT}/tab-{name}.png")
    # red active variant
    red = Image.new("RGBA", im.size, RED + (255,))
    red.putalpha(im.split()[3]); red.save(f"{OUT}/tab-{name}-on.png")

def looks(d, s, c):
    for i, (x, y) in enumerate([(20, 20), (104, 20), (20, 104), (104, 104)]):
        d.rounded_rectangle([x, y, x + 68, y + 68], 10, outline=c, width=14 if i else 0, fill=c if i == 0 else None)
def typ(d, s, c):
    f = ImageFont.truetype(BLACK, 170)
    d.text((34, -10), "T", font=f, fill=c)
    d.rectangle([20, 166, 172, 178], fill=c)
def motion(d, s, c):
    for i, y in enumerate([50, 96, 142]):
        d.rounded_rectangle([20 + i * 18, y - 9, 172, y + 9], 9, fill=c)
def finish(d, s, c):
    cx, cy = 96, 96
    d.polygon([(cx, 10), (cx + 22, cy - 22), (182, cy), (cx + 22, cy + 22), (cx, 182), (cx - 22, cy + 22), (10, cy), (cx - 22, cy - 22)], fill=c)
def grade(d, s, c):
    d.ellipse([20, 20, 120, 120], outline=c, width=14)
    d.ellipse([72, 20, 172, 120], outline=c, width=14)
    d.ellipse([46, 72, 146, 172], fill=c)
def export(d, s, c):
    d.rectangle([86, 20, 106, 120], fill=c)
    d.polygon([(46, 96), (146, 96), (96, 150)], fill=c)
    d.rectangle([24, 160, 168, 176], fill=c)
for nm, fn in [("looks", looks), ("type", typ), ("motion", motion), ("finish", finish), ("grade", grade), ("output", export)]:
    icon(nm, fn)
print("assets ok")
