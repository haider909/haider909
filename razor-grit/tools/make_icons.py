"""Generate Razor Grit plugin icons."""
import sys
from PIL import Image, ImageDraw, ImageFont

RED = (232, 40, 43, 255)
INK = (233, 230, 225, 255)

def font(size):
    for f in ["/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
              "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf"]:
        try:
            return ImageFont.truetype(f, size)
        except OSError:
            pass
    return ImageFont.load_default()

def icon(size, bg):
    s = size * 4  # supersample
    im = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    if bg:
        d.rounded_rectangle([0, 0, s - 1, s - 1], radius=s // 6, fill=(16, 16, 17, 255))
    f = font(int(s * 0.62))
    d.text((s * 0.08, s * 0.14), "R", font=f, fill=INK)
    w = s * 0.11
    d.polygon([(s * 0.62, s * 0.88), (s * 0.62 + w, s * 0.88), (s * 0.94, s * 0.12), (s * 0.94 - w, s * 0.12)], fill=RED)
    return im.resize((size, size), Image.LANCZOS)

out = sys.argv[1]
icon(23, False).save(f"{out}/panel.png")
icon(46, False).save(f"{out}/panel@2x.png")
icon(48, True).save(f"{out}/plugin.png")
icon(96, True).save(f"{out}/plugin@2x.png")
print("icons ok")
