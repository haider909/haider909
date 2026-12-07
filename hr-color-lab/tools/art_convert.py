#!/usr/bin/env python3
"""Turn installer/art/src/*.png into the formats the wizards need:
   icon.ico (Windows, BMP entries 16-256), icon.icns (Mac, PNG entries),
   wizard.bmp 164x314 and header.bmp 150x57 (24-bit, for NSIS Modern UI)."""
import os, struct, sys
from PIL import Image

ART = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "installer", "art")
SRC = os.path.join(ART, "src")

def png(size):
    return os.path.join(SRC, "icon-%d.png" % size)

# Windows .ico: every size as a classic bitmap entry (what NSIS expects)
sizes = [16, 24, 32, 48, 64, 128, 256]
big = Image.open(png(1024)).convert("RGBA")
imgs = {s: Image.open(png(s)).convert("RGBA") for s in sizes}
big.save(os.path.join(ART, "icon.ico"), format="ICO", sizes=[(s, s) for s in sizes],
         append_images=[imgs[s] for s in sizes], bitmap_format="bmp")

# Mac .icns: PNG entries (16@2x .. 512@2x)
entries = [(b"icp4", 16), (b"icp5", 32), (b"ic11", 32), (b"ic12", 64), (b"ic07", 128),
           (b"ic13", 256), (b"ic08", 256), (b"ic14", 512), (b"ic09", 512), (b"ic10", 1024)]
chunks = b""
for tag, s in entries:
    data = open(png(s), "rb").read()
    chunks += tag + struct.pack(">I", len(data) + 8) + data
open(os.path.join(ART, "icon.icns"), "wb").write(b"icns" + struct.pack(">I", len(chunks) + 8) + chunks)

# NSIS bitmaps: 24-bit BMP, no alpha
for name, size in (("wizard", (164, 314)), ("header", (150, 57))):
    im = Image.open(os.path.join(SRC, name + ".png")).convert("RGB")
    assert im.size == size, (name, im.size)
    im.save(os.path.join(ART, name + ".bmp"), format="BMP")

print("wrote icon.ico, icon.icns, wizard.bmp, header.bmp")
