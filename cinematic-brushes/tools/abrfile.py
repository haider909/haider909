"""Write (and read back, for verification) Adobe Photoshop .abr brush files.

Two flavours are written:

* ABR 6.1  (Photoshop 7 and later): sampled tips in an '8BIMsamp' section and
  brush presets (name, size, spacing, scatter, jitter...) in an '8BIMdesc'
  action-descriptor section that points at each tip by its UUID.
* ABR 2    (Photoshop 5 era "legacy" format): name, spacing and tip only. Every
  Photoshop since then still imports it, so it is the compatibility fallback.

Tip data is 8-bit grey where 255 = full paint, PackBits (RLE) compressed per row.
"""
import struct
import uuid as uuidlib

import numpy as np


# --------------------------------------------------------------------------- PackBits
def packbits_row(row):
    """PackBits-encode one row (uint8 1-D array). Only runs >= 3 become repeats."""
    n = row.shape[0]
    out = bytearray()
    if n == 0:
        return bytes(out)
    change = np.flatnonzero(row[1:] != row[:-1]) + 1
    starts = np.concatenate(([0], change))
    lengths = np.diff(np.concatenate((starts, [n])))
    long_idx = np.flatnonzero(lengths >= 3)

    def literal(a, b):
        while a < b:
            c = min(128, b - a)
            out.append(c - 1)
            out.extend(row[a:a + c].tobytes())
            a += c

    pos = 0
    for k in long_idx:
        s = int(starts[k]); length = int(lengths[k]); v = int(row[s])
        literal(pos, s)
        while length > 0:
            c = min(128, length)
            out.append((1 - c) & 0xFF if c > 1 else 0)
            out.append(v)
            length -= c
        pos = s + int(lengths[k])
    literal(pos, n)
    return bytes(out)


def packbits_image(img):
    """Returns (row byte counts as big-endian uint16 block, concatenated row data)."""
    rows = [packbits_row(img[y]) for y in range(img.shape[0])]
    counts = b"".join(struct.pack(">H", len(r)) for r in rows)
    return counts, b"".join(rows)


def unpackbits(data, pos, height, width):
    counts = struct.unpack_from(">%dH" % height, data, pos)
    pos += 2 * height
    out = np.zeros((height, width), np.uint8)
    for y, c in enumerate(counts):
        end = pos + c
        row = bytearray()
        while pos < end:
            h = data[pos]; pos += 1
            if h < 128:
                row.extend(data[pos:pos + h + 1]); pos += h + 1
            elif h > 128:
                row.extend(bytes([data[pos]]) * (257 - h)); pos += 1
            # 128 = no-op
        if len(row) != width:
            raise ValueError("RLE row %d decodes to %d bytes, expected %d" % (y, len(row), width))
        out[y] = np.frombuffer(bytes(row), np.uint8)
    return out, pos


def encode_tip(img):
    """Pick raw or RLE (whichever is smaller). Returns (compression flag, payload)."""
    counts, rle = packbits_image(img)
    raw = img.tobytes()
    if len(counts) + len(rle) < len(raw):
        return 1, counts + rle
    return 0, raw


# --------------------------------------------------------------------------- descriptors
def _u32(v):
    return struct.pack(">I", v)


def _unicode(s):
    s = s + "\x00"
    return _u32(len(s)) + s.encode("utf-16-be")


def _key(k):
    if len(k) == 4:
        return _u32(0) + k.encode("ascii")
    return _u32(len(k)) + k.encode("ascii")


def UntF(unit, v):
    return ("UntF", unit, float(v))


def Obj(cls, items):
    return ("Objc", cls, items)


def _value(v):
    t = v[0]
    if t == "bool":
        return b"bool" + struct.pack(">B", 1 if v[1] else 0)
    if t == "long":
        return b"long" + struct.pack(">i", int(v[1]))
    if t == "doub":
        return b"doub" + struct.pack(">d", float(v[1]))
    if t == "UntF":
        return b"UntF" + v[1].encode("ascii") + struct.pack(">d", v[2])
    if t == "TEXT":
        return b"TEXT" + _unicode(v[1])
    if t == "Objc":
        return b"Objc" + _descriptor(v[1], v[2])
    if t == "VlLs":
        return b"VlLs" + _u32(len(v[1])) + b"".join(_value(x) for x in v[1])
    raise ValueError(t)


def _descriptor(cls, items):
    body = _unicode("") + _key(cls) + _u32(len(items))
    for k, v in items:
        body += _key(k) + _value(v)
    return body


def B(x):
    return ("bool", bool(x))


def L(x):
    return ("long", int(x))


def D(x):
    return ("doub", float(x))


def T(x):
    return ("TEXT", x)


def _dyn(jitter=0.0, minimum=0.0, control=0):
    # bVTy: 0 off, 1 fade, 2 pen pressure, 3 pen tilt, 4 stylus wheel ...
    return Obj("brVr", [("bVTy", L(control)), ("fStp", L(25)),
                        ("jitter", UntF("#Prc", jitter)), ("Mnm ", UntF("#Prc", minimum))])


def preset_descriptor(b, sample_id):
    """One 'brushPreset' object, keys in the order Photoshop writes them."""
    d = b.get("dyn", {})
    diameter = max(b["img"].shape)
    tip = Obj("sampledBrush", [
        ("Dmtr", UntF("#Pxl", diameter)),
        ("Angl", UntF("#Ang", d.get("angle", 0))),
        ("Rndn", UntF("#Prc", 100)),
        ("Spcn", UntF("#Prc", b.get("spacing", 25))),
        ("Intr", B(True)),
        ("flipX", B(False)),
        ("flipY", B(False)),
        ("sampledData", T(sample_id)),
    ])
    size_j = d.get("size_jitter", 0)
    angle_j = d.get("angle_jitter", 0)
    scatter = d.get("scatter", 0)
    tip_dyn = bool(size_j or angle_j or d.get("flip"))
    paint_dyn = bool(d.get("opacity_jitter"))
    return Obj("brushPreset", [
        ("Nm  ", T(b["name"])),
        ("Brsh", tip),
        ("useTipDynamics", B(tip_dyn)),
        ("flipX", B(bool(d.get("flip")))),
        ("flipY", B(False)),
        ("brushProjection", B(False)),
        ("minimumDiameter", UntF("#Prc", d.get("size_min", 0))),
        ("minimumRoundness", UntF("#Prc", 25)),
        ("tiltScale", UntF("#Prc", 200)),
        ("szVr", _dyn(size_j, d.get("size_min", 0))),
        ("angleDynamics", _dyn(angle_j)),
        ("roundnessDynamics", _dyn(0, 25)),
        ("useScatter", B(scatter > 0)),
        ("Spcn", UntF("#Prc", scatter)),
        ("Cnt ", D(d.get("count", 1))),
        ("bothAxes", B(d.get("both_axes", True))),
        ("countDynamics", _dyn(d.get("count_jitter", 0))),
        ("scatterDynamics", _dyn()),
        ("dualBrush", Obj("dualBrush", [("useDualBrush", B(False))])),
        ("brushGroup", Obj("brushGroup", [("useBrushGroup", B(False))])),
        ("useTexture", B(False)),
        ("usePaintDynamics", B(paint_dyn)),
        ("prVr", _dyn()),
        ("opVr", _dyn(d.get("opacity_jitter", 0))),
        ("useColorDynamics", B(False)),
        ("clVr", _dyn()),
        ("H   ", UntF("#Prc", 0)),
        ("Strt", UntF("#Prc", 0)),
        ("Brgh", UntF("#Prc", 0)),
        ("purity", UntF("#Prc", 0)),
        ("colorDynamicsPerTip", B(True)),
        ("Wtdg", B(False)),
        ("Nose", B(False)),
        ("Rpt ", B(False)),
        ("useBrushSize", B(True)),
        ("useBrushPose", B(False)),
    ])


# --------------------------------------------------------------------------- writers
def write_abr6(path, brushes):
    """ABR 6.1. brushes: list of dicts with 'name', 'img' (uint8 HxW), optional
    'spacing' and 'dyn'. Returns the list of sample UUIDs."""
    samp = bytearray()
    presets = []
    ids = []
    for b in brushes:
        img = b["img"]
        h, w = img.shape
        sid = str(uuidlib.uuid4())
        ids.append(sid)
        comp, payload = b.get("_enc") or encode_tip(img)
        body = bytearray()
        body += bytes([len(sid)]) + sid.encode("ascii")            # pascal key, 37 bytes
        body += struct.pack(">4hH", 0, 0, h, w, 0)                   # short bounds + short
        body += struct.pack(">4i", 0, 0, h, w)                       # top left bottom right
        body += struct.pack(">hB", 8, comp)                          # depth, compression
        body += payload
        samp += _u32(len(body)) + body
        while len(samp) % 4:
            samp += b"\x00"
        presets.append(preset_descriptor(b, sid))

    desc = _u32(16) + _descriptor("null", [("Brsh", ("VlLs", presets))])
    while len(desc) % 4:
        desc += b"\x00"
    with open(path, "wb") as f:
        f.write(struct.pack(">hh", 6, 1))
        f.write(b"8BIMsamp" + _u32(len(samp)) + samp)
        f.write(b"8BIMpatt" + _u32(0))
        f.write(b"8BIMdesc" + _u32(len(desc)) + desc)
    return ids


def write_abr2(path, brushes):
    """ABR 2 (legacy, every Photoshop imports it): name + spacing + tip."""
    with open(path, "wb") as f:
        f.write(struct.pack(">hh", 2, len(brushes)))
        for b in brushes:
            img = b["img"]
            h, w = img.shape
            comp, payload = b.get("_enc") or encode_tip(img)
            body = bytearray()
            body += struct.pack(">I", 0)                                       # misc
            body += struct.pack(">h", int(min(999, max(1, b.get("spacing", 25)))))
            name = b["name"] + "\x00"
            body += _u32(len(name)) + name.encode("utf-16-be")
            body += struct.pack(">B", 0)                                       # antialiasing
            body += struct.pack(">4h", 0, 0, h, w)
            body += struct.pack(">4i", 0, 0, h, w)
            body += struct.pack(">hB", 8, comp)
            body += payload
            f.write(struct.pack(">hI", 2, len(body)))
            f.write(body)


# --------------------------------------------------------------------------- reader (verification)
class _R:
    def __init__(self, data, pos=0):
        self.d = data; self.p = pos

    def take(self, n):
        v = self.d[self.p:self.p + n]
        if len(v) != n:
            raise ValueError("unexpected end of data at %d" % self.p)
        self.p += n
        return v

    def u8(self): return self.take(1)[0]
    def i16(self): return struct.unpack(">h", self.take(2))[0]
    def u32(self): return struct.unpack(">I", self.take(4))[0]
    def i32(self): return struct.unpack(">i", self.take(4))[0]
    def f64(self): return struct.unpack(">d", self.take(8))[0]

    def uni(self):
        n = self.u32()
        return self.take(2 * n).decode("utf-16-be").rstrip("\x00")

    def key(self):
        n = self.u32()
        return self.take(n if n else 4).decode("ascii")

    def value(self, t):
        if t == "bool": return bool(self.u8())
        if t == "long": return self.i32()
        if t == "doub": return self.f64()
        if t == "UntF": return (self.take(4).decode("ascii"), self.f64())
        if t == "TEXT": return self.uni()
        if t in ("Objc", "GlbO"): return self.desc()
        if t == "VlLs":
            return [self.value(self.take(4).decode("ascii")) for _ in range(self.u32())]
        if t == "enum": return (self.key(), self.key())
        raise ValueError("unknown descriptor type %r" % t)

    def desc(self):
        self.uni()
        cls = self.key()
        out = {"_class": cls}
        for _ in range(self.u32()):
            k = self.key()
            out[k] = self.value(self.take(4).decode("ascii"))
        return out


def read_abr(path):
    """Parse an .abr the way third-party readers (GIMP, Krita, ag-psd) do.
    Returns list of (name, uint8 image, spacing, dyn-desc or None)."""
    data = open(path, "rb").read()
    r = _R(data)
    version = r.i16()
    out = []
    if version in (1, 2):
        count = r.i16()
        for _ in range(count):
            btype = r.i16(); size = r.u32(); nxt = r.p + size
            assert btype == 2, "not a sampled brush"
            r.u32(); spacing = r.i16()
            name = r.uni() if version == 2 else ""
            r.u8()
            sb = struct.unpack(">4h", r.take(8))
            t, l, b, rr = r.i32(), r.i32(), r.i32(), r.i32()
            assert sb == (t, l, b, rr), "short/long bounds disagree"
            depth = r.i16(); comp = r.u8()
            assert depth == 8
            hh, ww = b - t, rr - l
            if comp:
                img, r.p = unpackbits(data, r.p, hh, ww)
            else:
                img = np.frombuffer(r.take(hh * ww), np.uint8).reshape(hh, ww)
            assert r.p == nxt, "brush record length mismatch"
            out.append((name, img, spacing, None))
        assert r.p == len(data), "trailing bytes"
        return out

    assert version == 6
    sub = r.i16()
    assert sub in (1, 2)
    samples = {}
    order = []
    presets = []
    while r.p < len(data):
        assert r.take(4) == b"8BIM", "bad section signature at %d" % (r.p - 4)
        tag = r.take(4).decode("ascii")
        size = r.u32(); end = r.p + size
        if tag == "samp":
            while r.p < end:
                blen = r.u32()
                padded = blen + (-blen) % 4
                bend = r.p + padded
                start = r.p
                klen = r.u8(); key = r.take(klen).decode("ascii")
                r.take(10 if sub == 1 else 264)
                t, l, b, rr = r.i32(), r.i32(), r.i32(), r.i32()
                depth = r.i16(); comp = r.u8()
                assert depth == 8
                hh, ww = b - t, rr - l
                if comp:
                    img, r.p = unpackbits(data, r.p, hh, ww)
                else:
                    img = np.frombuffer(r.take(hh * ww), np.uint8).reshape(hh, ww)
                assert r.p - start == blen, "sample length mismatch"
                samples[key] = img; order.append(key)
                r.p = bend
        elif tag == "desc":
            assert r.u32() == 16
            presets = r.desc()["Brsh"]
        r.p = end
    if not presets:
        return [("", samples[k], 25, None) for k in order]
    for p in presets:
        tip = p["Brsh"]
        out.append((p["Nm  "], samples[tip["sampledData"]], tip["Spcn"][1], p))
    return out
