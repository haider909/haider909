# Builds the wizard graphics for the Windows Setup.exe (NSIS needs BMP + ICO).
import os
from PIL import Image, ImageDraw, ImageFont, ImageFilter
R = os.path.join(os.path.dirname(__file__), "..")
OUT = os.path.join(R, "installer", "art"); os.makedirs(OUT, exist_ok=True)
logo = Image.open(os.path.join(R, "plugin/img/logo-mark.png")).convert("RGBA")
thumb = Image.open(os.path.join(R, "plugin/img/layouts/behind.jpg")).convert("RGB")
RED = (232, 40, 43)
def font(size, w="Bold"):
    for p in ["/usr/share/fonts/opentype/inter/Inter-%s.otf" % w, "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"]:
        if os.path.exists(p): return ImageFont.truetype(p, size)
    return ImageFont.load_default()
def grain(im, amt=14):
    import random
    random.seed(7); px = im.load()
    for y in range(im.size[1]):
        for x in range(im.size[0]):
            n = random.randint(-amt, amt); r, g, b = px[x, y][:3]
            px[x, y] = (max(0, min(255, r + n)), max(0, min(255, g + n)), max(0, min(255, b + n)))
    return im
def paste_logo(im, w, xy):
    l = logo.resize((w, round(logo.size[1] * w / logo.size[0])), Image.LANCZOS)
    im.paste(l, xy, l); return l.size[1]

# side panel on Welcome / Finish pages: 164 x 314
side = Image.new("RGB", (164, 314), (12, 12, 12))
t = thumb.resize((164, 164), Image.LANCZOS)
side.paste(t, (0, 150))
fade = Image.new("L", (164, 164)); fd = ImageDraw.Draw(fade)
for y in range(164): fd.line([(0, y), (164, y)], fill=max(0, 255 - y * 4))
side.paste(Image.new("RGB", (164, 164), (12, 12, 12)), (0, 150), fade)
d = ImageDraw.Draw(side)
h = paste_logo(side, 140, (12, 26))
d.text((12, 32 + h), "BY", font=font(10), fill=(200, 200, 200))
d.text((30, 32 + h), "HAIDER RAZA", font=font(10), fill=RED)
d.rectangle([12, 52 + h, 60, 54 + h], fill=RED)
d.text((12, 62 + h), "Album art type, looks\nand grades for Photoshop", font=font(10, "Medium"), fill=(170, 170, 170), spacing=3)
grain(side).save(os.path.join(OUT, "wizard.bmp"))

# header strip on inner pages: 150 x 57
hd = Image.new("RGB", (150, 57), (12, 12, 12))
paste_logo(hd, 130, (10, 12))
ImageDraw.Draw(hd).rectangle([10, 44, 50, 45], fill=RED)
grain(hd, 8).save(os.path.join(OUT, "header.bmp"))

# icon: red slash monogram
ic = Image.new("RGBA", (256, 256), (0, 0, 0, 0)); d = ImageDraw.Draw(ic)
d.rounded_rectangle([8, 8, 248, 248], 44, fill=(14, 14, 14))
d.text((30, 52), "R", font=font(150, "Black") if os.path.exists("/usr/share/fonts/opentype/inter/Inter-Black.otf") else font(150), fill=(242, 237, 228))
d.polygon([(150, 210), (176, 210), (226, 46), (200, 46)], fill=RED)
ic.save(os.path.join(OUT, "razorgrit.ico"), sizes=[(16, 16), (24, 24), (32, 32), (48, 48), (64, 64), (128, 128), (256, 256)])
print("installer art ->", os.path.relpath(OUT, R))
