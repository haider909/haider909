"""Procedural brush tips: atmosphere + cinematic FX.

Every generator returns a float32 alpha map in [0, 1] (1 = full paint).
All randomness is seeded per brush, so the bundle rebuilds identically.
"""
import math

import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as ndi

F32 = np.float32


# =========================================================================== helpers
def smoothstep(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def resize(a, w, h, resample=Image.BICUBIC):
    return np.asarray(Image.fromarray(a.astype(F32), "F").resize((int(w), int(h)), resample), F32)


def value_noise(rng, h, w, cy, cx):
    g = rng.random((max(2, int(cy)), max(2, int(cx)))).astype(F32)
    return resize(g, w, h)


def fbm(rng, h, w, cells=4, octaves=6, gain=0.5, stretch=(1.0, 1.0)):
    """Fractal value noise normalised to [0, 1]. stretch=(sy, sx) multiplies the
    cell count per axis (sx < sy gives horizontal streaks)."""
    out = np.zeros((h, w), F32)
    amp, total = 1.0, 0.0
    c = float(cells)
    for _ in range(octaves):
        cy = c * stretch[0] * h / max(h, w) + 2
        cx = c * stretch[1] * w / max(h, w) + 2
        if total > 0 and ((h >= 4 and cy > h / 2) or (w >= 4 and cx > w / 2)):
            break
        out += amp * value_noise(rng, h, w, cy, cx)
        total += amp
        amp *= gain
        c *= 2.0
    out /= total
    lo, hi = np.percentile(out, 0.5), np.percentile(out, 99.5)
    return np.clip((out - lo) / (hi - lo + 1e-6), 0, 1)


def ridged(rng, h, w, cells=4, octaves=6, stretch=(1.0, 1.0), sharp=3.0):
    n = fbm(rng, h, w, cells, octaves, 0.55, stretch)
    return (1.0 - np.abs(2.0 * n - 1.0)) ** sharp


def warp(a, dy, dx, order=1):
    h, w = a.shape
    yy, xx = np.mgrid[0:h, 0:w].astype(F32)
    return ndi.map_coordinates(a, [yy + dy, xx + dx], order=order, mode="constant", cval=0.0).astype(F32)


def warp_field(rng, h, w, amount, cells=3, octaves=4):
    dy = (fbm(rng, h, w, cells, octaves) - 0.5) * 2 * amount
    dx = (fbm(rng, h, w, cells, octaves) - 0.5) * 2 * amount
    return dy, dx


def grid(h, w):
    y, x = np.mgrid[0:h, 0:w].astype(F32)
    return y, x


def edge_fade(h, w, frac=0.035):
    y, x = grid(h, w)
    m = max(4.0, frac * min(h, w))
    d = np.minimum(np.minimum(x, w - 1 - x), np.minimum(y, h - 1 - y))
    return smoothstep(0.0, m, d)


def blur(a, s):
    return ndi.gaussian_filter(a, s) if s > 0 else a


def norm(a, peak=1.0):
    m = float(a.max())
    return (a / m * peak).astype(F32) if m > 0 else a


class Canvas:
    """Supersampled PIL canvas for crisp anti-aliased vector shapes."""

    def __init__(self, w, h, ss=3):
        self.w, self.h, self.ss = w, h, ss
        self.im = Image.new("L", (w * ss, h * ss), 0)
        self.d = ImageDraw.Draw(self.im)

    def P(self, pts):
        s = self.ss
        return [(x * s, y * s) for x, y in pts]

    def poly(self, pts, v=255):
        self.d.polygon(self.P(pts), fill=int(v))

    def line(self, pts, width, v=255):
        self.d.line(self.P(pts), fill=int(v), width=max(1, int(round(width * self.ss))), joint="curve")

    def ellipse(self, cx, cy, rx, ry, v=255):
        s = self.ss
        self.d.ellipse([(cx - rx) * s, (cy - ry) * s, (cx + rx) * s, (cy + ry) * s], fill=int(v))

    def arr(self):
        return np.asarray(self.im.resize((self.w, self.h), Image.LANCZOS), F32) / 255.0


def tapered(p0, p1, ctrl, w0, w1=0.0, n=24):
    """Polygon for a quadratic-bezier stroke whose width tapers w0 -> w1."""
    p0, p1, ctrl = map(np.asarray, (p0, p1, ctrl))
    t = np.linspace(0, 1, n)[:, None]
    pts = (1 - t) ** 2 * p0 + 2 * (1 - t) * t * ctrl + t ** 2 * p1
    tan = 2 * (1 - t) * (ctrl - p0) + 2 * t * (p1 - ctrl)
    tan /= np.linalg.norm(tan, axis=1, keepdims=True) + 1e-9
    nor = np.stack([-tan[:, 1], tan[:, 0]], 1)
    wid = (w0 + (w1 - w0) * t[:, 0] ** 0.9)[:, None] / 2
    left = pts + nor * wid
    right = pts - nor * wid
    return [tuple(p) for p in left] + [tuple(p) for p in right[::-1]]


def disc_soft(h, w, cx, cy, r, soft=1.0):
    y, x = grid(h, w)
    d = np.sqrt((x - cx) ** 2 + (y - cy) ** 2)
    return smoothstep(r + soft, r - soft, d)


def stamp_add(dst, src, cx, cy, mode="max", k=1.0):
    """Paste src (centered at cx, cy) into dst, clipped to bounds."""
    h, w = src.shape
    H, W = dst.shape
    x0, y0 = int(round(cx - w / 2)), int(round(cy - h / 2))
    sx0, sy0 = max(0, -x0), max(0, -y0)
    dx0, dy0 = max(0, x0), max(0, y0)
    dx1, dy1 = min(W, x0 + w), min(H, y0 + h)
    if dx1 <= dx0 or dy1 <= dy0:
        return
    s = src[sy0:sy0 + dy1 - dy0, sx0:sx0 + dx1 - dx0] * k
    region = dst[dy0:dy1, dx0:dx1]
    if mode == "max":
        np.maximum(region, s, out=region)
    elif mode == "add":
        region += s
    else:  # screen
        region[:] = 1 - (1 - region) * (1 - s)


def gauss_dot(r):
    n = int(r * 3.2) * 2 + 3
    y, x = grid(n, n)
    c = n // 2
    return np.exp(-((x - c) ** 2 + (y - c) ** 2) / (2 * r * r)).astype(F32)


def soft_disc_sprite(r, hard=0.8, rim=0.0):
    n = int(r * 2 + 6)
    y, x = grid(n, n)
    c = (n - 1) / 2
    d = np.sqrt((x - c) ** 2 + (y - c) ** 2) / r
    a = smoothstep(1.0, hard, d)
    if rim:
        a = a * (1 - rim) + rim * a * smoothstep(0.55, 0.98, d) * 1.6
    return np.clip(a, 0, 1).astype(F32)


# =========================================================================== CLOUDS
def _sphere_heightmap(h, w, blobs):
    H = np.zeros((h, w), F32)
    for cx, cy, r, lift in blobs:
        x0, x1 = max(0, int(cx - r)), min(w, int(cx + r) + 2)
        y0, y1 = max(0, int(cy - r)), min(h, int(cy + r) + 2)
        if x1 <= x0 or y1 <= y0:
            continue
        yy, xx = np.ogrid[y0:y1, x0:x1]
        d2 = ((xx - cx) ** 2 + (yy - cy) ** 2) / (r * r)
        z = np.sqrt(np.clip(1.0 - d2, 0, None)) * r + lift
        z[d2 >= 1] = 0
        np.maximum(H[y0:y1, x0:x1], z.astype(F32), out=H[y0:y1, x0:x1])
    return H


def _billow_blobs(rng, cx, base_y, width, height, n_main, levels=3, spread=0.42):
    blobs = []
    for _ in range(n_main):
        u = rng.normal(0, spread)
        x = cx + u * width
        prof = math.exp(-(u / (spread * 1.25)) ** 2)
        r = height * (0.25 + 0.42 * prof) * rng.uniform(0.75, 1.15)
        y = base_y - r * rng.uniform(0.25, 0.75) - height * 0.35 * prof * rng.random()
        blobs.append((x, y, r, r * 0.4))
    frontier = list(blobs)
    for lvl in range(levels):
        new = []
        for (x, y, r, lift) in frontier:
            k = rng.integers(2, 5)
            for _ in range(k):
                a = rng.uniform(math.pi * 1.05, math.pi * 1.95)  # upper half (y down)
                rr = r * rng.uniform(0.32, 0.55)
                px = x + math.cos(a) * r * rng.uniform(0.6, 0.92)
                py = y + math.sin(a) * r * rng.uniform(0.6, 0.92)
                if py > base_y - rr * 0.3:
                    continue
                new.append((px, py, rr, lift + r * 0.25))
        blobs += new
        frontier = new
    return blobs


def _shade_clouds(rng, H, base_y, soft_px, light=(-0.35, -0.8, 0.55), bottom_fade=0.08,
                  texture=0.25, ambient=0.38, ragged=0.0, billows=500):
    """Turn a union-of-spheres heightmap into a soft, lit, billowy cloud alpha."""
    h, w = H.shape
    scale = max(8.0, float(H.max()))
    # taper toward the canvas sides so a cloud never ends in a hard vertical cut
    xs_ = np.arange(w, dtype=F32)[None, :]
    H = H * (smoothstep(w * 0.02, w * 0.16, xs_) * smoothstep(w * 0.98, w * 0.84, xs_))
    # 1) smooth union: soften the creases where spheres meet
    Hs = blur(H, scale * 0.06)
    # 2) small billows, mostly along the upper silhouette (cauliflower detail)
    gy_s = np.gradient(blur(Hs, 4.0))[0]
    rim = (Hs > scale * 0.1) & (Hs < scale * 0.5) & (gy_s > 0)
    ys, xs = np.nonzero(rim)
    small = []
    if len(ys):
        for k in rng.integers(0, len(ys), billows):
            r = float(rng.uniform(0.04, 0.15) * scale)
            small.append((float(xs[k]), float(ys[k]), r, 0.0))
    Hb = blur(_sphere_heightmap(h, w, small), 2.0) if small else 0
    detail = fbm(rng, h, w, 9, 6)
    Ht = np.maximum(Hs, Hb * 0.9) + (detail - 0.5) * scale * 0.08
    # 3) lighting from the top: wrapped lambert on two blur scales
    L = np.array(light, F32); L /= np.linalg.norm(L)

    def lam(hm, s):
        g = blur(hm, s)
        gy, gx = np.gradient(g)
        nz = np.full_like(g, 0.9)
        nrm = np.sqrt(gx * gx + gy * gy + nz * nz)
        d = (-gx * L[0] - gy * L[1] + nz * L[2]) / nrm
        return np.clip((d + 0.35) / 1.35, 0, 1)

    shade = 0.4 * lam(Ht, 2.5) + 0.6 * lam(np.maximum(Hs, Hb * 0.9), scale * 0.05)
    # 4) soft, noise-eroded coverage that only lives in the cloud's own halo
    halo = smoothstep(0.0, scale * 0.12, blur(np.maximum(H, Hb if small else H), soft_px * 2.0))
    n_edge = fbm(rng, h, w, 12, 6)
    cov = smoothstep(0.0, soft_px * 1.2, Ht + (n_edge - 0.55) * soft_px * 2.5) * halo
    thin = smoothstep(0.0, scale * 0.12, Ht)
    y, _ = grid(h, w)
    rag = (fbm(rng, h, w, 5, 5, stretch=(1, 2)) - 0.5) * ragged * h
    bottom = smoothstep(base_y + bottom_fade * h, base_y - bottom_fade * h * 0.5, y + rag)
    tex = 1 - texture + texture * fbm(rng, h, w, 16, 5)
    a = cov * (0.55 + 0.45 * thin) * (ambient + (1 - ambient) * shade) * tex * bottom
    dy, dx = warp_field(rng, h, w, soft_px * 0.8, 10, 4)
    return blur(warp(a, dy, dx), 0.7) * ragged_sides(rng, h, w)


def ragged_sides(rng, h, w, inner=0.16):
    """Soft, noise-displaced fade toward the left/right canvas edges."""
    _, x = grid(h, w)
    jag = (fbm(rng, h, w, 6, 5) - 0.5) * w * 0.12
    return smoothstep(w * 0.02, w * inner, x + jag) * smoothstep(w * 0.98, w * (1 - inner), x - jag)


def cloud_cumulus(rng, w=2000, h=1300, n_main=9, levels=3, spread=0.36, height_frac=0.42):
    base = h * 0.80
    blobs = _billow_blobs(rng, w / 2, base, w * 0.75, h * height_frac, n_main, levels, spread)
    H = _sphere_heightmap(h, w, blobs)
    return _shade_clouds(rng, H, base, soft_px=h * 0.018)


def cloud_bank(rng):
    w, h = 2400, 1100
    base = h * 0.82
    blobs = []
    for cx in np.linspace(w * 0.12, w * 0.88, 5):
        blobs += _billow_blobs(rng, cx + rng.normal(0, 40), base, w * 0.22, h * rng.uniform(0.3, 0.45),
                               6, 3, 0.38)
    H = _sphere_heightmap(h, w, blobs)
    return _shade_clouds(rng, H, base, soft_px=h * 0.016)


def cloud_towering(rng):
    w, h = 1700, 2200
    base = h * 0.88
    blobs = []
    y = base
    r0 = w * 0.2
    while y > h * 0.18:
        for _ in range(3):
            r = r0 * rng.uniform(0.7, 1.1)
            blobs.append((w / 2 + rng.normal(0, w * 0.09), y - r * 0.5, r, 0))
        y -= r0 * 0.7
        r0 *= 0.93
    frontier = list(blobs)
    for _ in range(3):
        new = []
        for (x, yy, r, lift) in frontier:
            for _ in range(rng.integers(2, 5)):
                a = rng.uniform(math.pi * 0.9, math.pi * 2.1)
                rr = r * rng.uniform(0.3, 0.52)
                new.append((x + math.cos(a) * r * 0.82, yy + math.sin(a) * r * 0.82, rr, lift + r * 0.2))
        blobs += new
        frontier = new
    H = _sphere_heightmap(h, w, blobs)
    return _shade_clouds(rng, H, base, soft_px=h * 0.012)


def cloud_storm(rng):
    w, h = 2400, 1400
    base = h * 0.72
    blobs = []
    for cx in np.linspace(w * 0.12, w * 0.88, 7):
        blobs += _billow_blobs(rng, cx, base, w * 0.16, h * rng.uniform(0.24, 0.34), 5, 2, 0.4)
    H = _sphere_heightmap(h, w, blobs)
    a = _shade_clouds(rng, H, base, soft_px=h * 0.02, texture=0.45, ambient=0.55,
                      bottom_fade=0.16, ragged=0.18, light=(-0.2, -0.9, 0.4))
    return a


def cloud_wisp(rng):
    w, h = 2000, 900
    y, x = grid(h, w)
    env = np.exp(-((x - w / 2) / (w * 0.36)) ** 4 - ((y - h / 2) / (h * 0.2)) ** 2)
    n = fbm(rng, h, w, 3, 7, stretch=(1.0, 0.35))
    r = ridged(rng, h, w, 3, 6, stretch=(1.3, 0.25), sharp=2.5)
    a = env * (0.55 * smoothstep(0.3, 0.9, n) + 0.6 * r * n)
    dy, dx = warp_field(rng, h, w, h * 0.12, 2, 3)
    return warp(a, dy, dx * 0.3)


def cloud_cirrus(rng):
    w, h = 2200, 1100
    y, x = grid(h, w)
    curve = np.sin(x / w * math.pi * 1.3 + 0.6) * h * 0.12
    env = np.exp(-((x - w / 2) / (w * 0.4)) ** 6) * np.exp(-((y - h / 2 - curve) / (h * 0.26)) ** 2)
    strands = ridged(rng, h, w, 2, 7, stretch=(6.0, 0.25), sharp=4.0)
    body = fbm(rng, h, w, 3, 6, stretch=(1.5, 0.4))
    a = env * strands * (0.4 + 0.8 * body)
    dy = (fbm(rng, h, w, 2, 3) - 0.5) * h * 0.45 + curve * 0.0
    a = warp(a, dy, np.zeros_like(dy))
    return blur(a, 0.8)


def cloud_stratus(rng):
    w, h = 2400, 800
    y, x = grid(h, w)
    top = h * 0.3 + (fbm(rng, 1, w, 6, 5)[0] - 0.5) * h * 0.25
    bot = h * 0.72 + (fbm(rng, 1, w, 5, 5)[0] - 0.5) * h * 0.2
    band = smoothstep(top - h * 0.12, top + h * 0.12, y) * smoothstep(bot + h * 0.1, bot - h * 0.12, y)
    ends = smoothstep(0, w * 0.18, x) * smoothstep(w, w * 0.82, x)
    tex = fbm(rng, h, w, 5, 7, stretch=(1.0, 0.3))
    a = band * ends * (0.35 + 0.65 * smoothstep(0.15, 0.85, tex))
    dy, dx = warp_field(rng, h, w, h * 0.06, 4, 4)
    return warp(a, dy, dx)


def cloud_soft_dab(rng):
    s = 1400
    y, x = grid(s, s)
    d = np.sqrt((x - s / 2) ** 2 + (y - s / 2) ** 2) / (s * 0.42)
    n = fbm(rng, s, s, 4, 7)
    a = smoothstep(1.0, 0.25, d + (n - 0.5) * 0.7) * (0.45 + 0.55 * n)
    dy, dx = warp_field(rng, s, s, s * 0.04, 5, 4)
    return warp(a, dy, dx)


def cloud_edge_detail(rng):
    return cloud_cumulus(rng, 1400, 900, n_main=6, levels=4, spread=0.3, height_frac=0.5)


# =========================================================================== FOG / MIST / SMOKE
def fog_bank(rng):
    w, h = 2400, 1000
    y, x = grid(h, w)
    centre = h * 0.55 + (fbm(rng, 1, w, 3, 4)[0] - 0.5) * h * 0.3
    thick = h * (0.2 + 0.12 * fbm(rng, 1, w, 4, 4)[0])
    band = np.exp(-((y - centre) / thick) ** 2)
    ends = smoothstep(0, w * 0.22, x) * smoothstep(w, w * 0.78, x)
    tex = fbm(rng, h, w, 3, 7, stretch=(1.0, 0.4))
    a = band * ends * (0.3 + 0.7 * tex ** 1.3)
    dy, dx = warp_field(rng, h, w, h * 0.08, 3, 3)
    return warp(a, dy, dx)


def fog_ground_mist(rng):
    w, h = 2400, 900
    y, x = grid(h, w)
    top = h * 0.35 + (fbm(rng, 1, w, 5, 5)[0] - 0.5) * h * 0.35
    rise = smoothstep(top - h * 0.1, h * 0.92, y) * smoothstep(h, h * 0.9, y)
    ends = smoothstep(0, w * 0.15, x) * smoothstep(w, w * 0.85, x)
    tex = fbm(rng, h, w, 4, 7, stretch=(1.0, 0.3))
    wisps = ridged(rng, h, w, 3, 6, stretch=(2.0, 0.4), sharp=2.0)
    a = ends * (rise * (0.35 + 0.65 * tex) + 0.35 * wisps * smoothstep(top - h * 0.25, top + h * 0.2, y) * (1 - rise))
    dy, dx = warp_field(rng, h, w, h * 0.06, 3, 4)
    return warp(a, dy, dx)


def fog_patch(rng):
    s = 1600
    y, x = grid(s, s)
    d = np.sqrt(((x - s / 2) / 1.0) ** 2 + ((y - s / 2) / 0.75) ** 2) / (s * 0.42)
    n = fbm(rng, s, s, 3, 7)
    a = smoothstep(1.05, 0.0, d + (n - 0.5) * 0.6) * (0.25 + 0.75 * n)
    return norm(a, 0.85)


def fog_haze(rng):
    s = 1600
    y, x = grid(s, s)
    d = np.sqrt((x - s / 2) ** 2 + (y - s / 2) ** 2) / (s * 0.47)
    n = fbm(rng, s, s, 2, 5)
    a = smoothstep(1.0, 0.0, d) ** 1.4 * (0.7 + 0.3 * n)
    return norm(a, 0.6)


def fog_texture(rng):
    s = 1800
    y, x = grid(s, s)
    d = np.sqrt((x - s / 2) ** 2 + (y - s / 2) ** 2) / (s * 0.5)
    n = fbm(rng, s, s, 4, 8)
    m = fbm(rng, s, s, 10, 5)
    a = smoothstep(1.0, 0.55, d) * (smoothstep(0.2, 0.95, n) * (0.6 + 0.4 * m))
    return a


def smoke_wisp(rng):
    w, h = 1400, 2100
    c = Canvas(w, h, 1)
    for _ in range(3):
        x = w / 2 + rng.normal(0, w * 0.03)
        pts, y, vx = [], h * 0.95, 0.0
        while y > h * 0.05:
            pts.append((x, y))
            vx = vx * 0.9 + rng.normal(0, 4) - (x - w / 2) * 0.004
            x += vx
            y -= 10
        c.line(pts, rng.uniform(35, 70), rng.uniform(170, 255))
    a = blur(c.arr(), 22)
    y, x = grid(h, w)
    t = 1 - y / h                                   # 0 at the source, 1 at the top
    dy, dx = warp_field(rng, h, w, 1.0, 3, 4)
    a = warp(a, dy * h * 0.05, dx * w * (0.02 + 0.13 * t))
    dy2, dx2 = warp_field(rng, h, w, 1.0, 9, 4)
    a = warp(a, dy2 * 30, dx2 * (10 + 45 * t))
    fil = ridged(rng, h, w, 5, 6, stretch=(0.5, 1.5), sharp=2.0)
    a = a * (0.35 + 0.9 * fil) * (1.0 - 0.45 * t)
    a *= smoothstep(h, h * 0.9, y) * smoothstep(0, h * 0.3, y) * ragged_sides(rng, h, w, 0.2)
    return norm(blur(a, 1.5))


def smoke_plume(rng):
    w, h = 1600, 2200
    y, x = grid(h, w)
    t = 1 - y / h
    sway = (fbm(rng, h, 1, 3, 3)[:, 0:1] - 0.5) * w * 0.25 * t
    width = w * (0.05 + 0.24 * t ** 0.9)
    body = np.exp(-((x - w / 2 - sway) / width) ** 2)
    turb = fbm(rng, h, w, 6, 7)
    a = body * smoothstep(0.2, 0.8, turb + body * 0.3) * (0.5 + 0.5 * turb)
    dy, dx = warp_field(rng, h, w, w * 0.06, 5, 4)
    a = warp(a, dy, dx)
    a *= smoothstep(h, h * 0.9, y) * smoothstep(0, h * 0.3, y) * ragged_sides(rng, h, w, 0.22)
    return norm(blur(a, 1.2))


# =========================================================================== GRASS
def _blade(c, rng, bx, by, height, lean, w0, v=255, curl=0.35):
    tipx = bx + lean * height + rng.normal(0, height * 0.05)
    tipy = by - height * rng.uniform(0.85, 1.0)
    ctrl = (bx + (tipx - bx) * 0.2 + rng.normal(0, height * 0.05),
            by - height * (0.55 + curl * 0.3))
    if rng.random() < 0.25:  # drooping blade
        tipx += lean * height * 0.6
        tipy += height * 0.25
    c.poly(tapered((bx, by), (tipx, tipy), ctrl, w0, 0.0), v)


def grass_clump(rng):
    w, h = 1800, 1400
    c = Canvas(w, h, 3)
    base_y = h * 0.96
    for i in range(320):
        u = rng.normal(0, 0.22)
        bx = w / 2 + u * w
        height = h * (0.85 - abs(u) * 1.6) * rng.uniform(0.45, 1.0)
        if height < h * 0.08:
            continue
        lean = u * 0.9 + rng.normal(0, 0.18)
        _blade(c, rng, bx, base_y + rng.uniform(0, 10), height, lean, rng.uniform(5, 14))
    return c.arr()


def grass_line(rng):
    w, h = 2400, 900
    c = Canvas(w, h, 3)
    for i in range(900):
        bx = rng.uniform(-30, w + 30)
        height = h * rng.uniform(0.2, 0.9) * (0.75 + 0.25 * math.sin(bx / w * 9 + 1))
        _blade(c, rng, bx, h * 0.985, height, rng.normal(0.05, 0.22), rng.uniform(4, 11))
    c.poly([(0, h * 0.95), (w, h * 0.95), (w, h), (0, h)])
    a = c.arr()
    return a * smoothstep(0, w * 0.04, grid(h, w)[1]) * smoothstep(w, w * 0.96, grid(h, w)[1])


def grass_blade(rng):
    w, h = 500, 1400
    c = Canvas(w, h, 4)
    c.poly(tapered((w * 0.5, h * 0.98), (w * 0.72, h * 0.04), (w * 0.42, h * 0.45), 34, 0))
    return c.arr()


def grass_tuft(rng):
    w, h = 1000, 800
    c = Canvas(w, h, 3)
    for i in range(70):
        u = rng.normal(0, 0.12)
        height = h * (0.9 - abs(u) * 2.5) * rng.uniform(0.5, 1.0)
        if height > 40:
            _blade(c, rng, w / 2 + u * w, h * 0.97, height, u * 2.2 + rng.normal(0, 0.15), rng.uniform(7, 14))
    return c.arr()


def grass_weeds(rng):
    w, h = 1600, 1600
    c = Canvas(w, h, 3)
    for i in range(140):
        u = rng.normal(0, 0.2)
        _blade(c, rng, w / 2 + u * w, h * 0.97, h * rng.uniform(0.2, 0.55), u + rng.normal(0, 0.2),
               rng.uniform(5, 11))
    for i in range(22):  # seed-head stalks
        bx = w / 2 + rng.normal(0, w * 0.18)
        top = (bx + rng.normal(0, 120), h * rng.uniform(0.05, 0.35))
        ctrl = (bx + rng.normal(0, 60), h * 0.55)
        c.poly(tapered((bx, h * 0.97), top, ctrl, 6, 2.0))
        kind = rng.integers(0, 3)
        if kind == 0:  # dandelion puff
            for k in range(40):
                a = rng.uniform(0, 2 * math.pi)
                r = rng.uniform(25, 55)
                c.line([top, (top[0] + math.cos(a) * r, top[1] + math.sin(a) * r)], 1.6)
            c.ellipse(top[0], top[1], 7, 7)
        elif kind == 1:  # seed spike
            for k in range(14):
                yy = top[1] + k * 9
                c.ellipse(top[0] + rng.normal(0, 2), yy, 6, 9)
        else:  # small flower
            for k in range(6):
                a = k / 6 * 2 * math.pi
                c.ellipse(top[0] + math.cos(a) * 12, top[1] + math.sin(a) * 12, 9, 9)
    return c.arr()


def grass_reeds(rng):
    w, h = 1400, 2000
    c = Canvas(w, h, 3)
    for i in range(46):
        bx = w / 2 + rng.normal(0, w * 0.16)
        top = (bx + rng.normal(0, 140), h * rng.uniform(0.05, 0.3))
        ctrl = (bx + rng.normal(0, 70), h * 0.6)
        c.poly(tapered((bx, h * 0.98), top, ctrl, 9, 3))
        # wheat / reed head: chain of grains along the top
        dx, dy = top[0] - ctrl[0], top[1] - ctrl[1]
        L = math.hypot(dx, dy); ux, uy = dx / L, dy / L
        for k in range(16):
            t = k * 11
            px, py = top[0] - ux * t, top[1] - uy * t
            for side in (-1, 1):
                c.poly(tapered((px, py), (px + (ux - uy * side * 0.7) * 26, py + (uy + ux * side * 0.7) * 26),
                               (px + ux * 12, py + uy * 12), 9, 1))
    for i in range(110):
        _blade(c, rng, w / 2 + rng.normal(0, w * 0.18), h * 0.98, h * rng.uniform(0.15, 0.5),
               rng.normal(0, 0.25), rng.uniform(5, 10))
    return c.arr()


def grass_dry(rng):
    w, h = 1800, 1300
    c = Canvas(w, h, 3)
    for i in range(520):
        u = rng.normal(0, 0.22)
        bx = w / 2 + u * w
        height = h * rng.uniform(0.25, 0.92)
        lean = u * 1.2 + rng.normal(0, 0.35)
        tip = (bx + lean * height, h * 0.97 - height)
        ctrl = (bx + lean * height * 0.15, h * 0.97 - height * 0.7)
        c.poly(tapered((bx, h * 0.97), tip, ctrl, rng.uniform(2, 5), 0), rng.uniform(150, 255))
    return c.arr()


# =========================================================================== RAIN
def _rain(rng, w, h, n, angle_deg, len_rng, width_rng, val_rng, blur_s=0.6):
    c = Canvas(w, h, 3)
    a = math.radians(angle_deg)
    ux, uy = math.sin(a), math.cos(a)
    for _ in range(n):
        L = rng.uniform(*len_rng)
        x = rng.uniform(-L * abs(ux), w + L * abs(ux))
        y = rng.uniform(-L, h)
        wd = rng.uniform(*width_rng)
        c.poly(tapered((x, y), (x + ux * L, y + uy * L), (x + ux * L / 2, y + uy * L / 2), wd * 0.25, wd),
               rng.uniform(*val_rng))
    return blur(c.arr(), blur_s)


def rain_streaks(rng):
    w, h = 1600, 2000
    return _rain(rng, w, h, 1100, 0, (60, 260), (1.5, 4), (70, 255)) * edge_fade(w=w, h=h, frac=0.08)


def rain_heavy(rng):
    w, h = 2000, 2000
    a = _rain(rng, w, h, 2600, 16, (120, 420), (1.5, 4.5), (60, 255), 0.8)
    return a * edge_fade(h, w, 0.08)


def rain_drizzle(rng):
    w, h = 1600, 1600
    return _rain(rng, w, h, 1400, 6, (15, 60), (1.2, 3), (60, 200), 0.5) * edge_fade(h, w, 0.08)


def rain_curtain(rng):
    w, h = 1600, 2200
    y, x = grid(h, w)
    st = fbm(rng, h, w, 4, 7, stretch=(0.08, 6))
    st2 = fbm(rng, h, w, 4, 6, stretch=(0.1, 3))
    env = smoothstep(0, w * 0.3, x) * smoothstep(w, w * 0.7, x) * smoothstep(0, h * 0.15, y) * smoothstep(h, h * 0.6, y)
    a = env * (smoothstep(0.35, 1.0, st) * 0.8 + 0.3 * st2)
    dy, dx = warp_field(rng, h, w, w * 0.03, 2, 3)
    return norm(warp(a, dy * 0, dx))


def rain_drops_glass(rng):
    s = 1800
    a = np.zeros((s, s), F32)
    for _ in range(420):
        r = float(rng.pareto(2.2) * 10 + 5)
        r = min(r, 70)
        n = int(r * 2.6) + 6
        yy, xx = grid(n, n)
        cx = cy = n / 2
        e = rng.uniform(0.85, 1.15)
        d = np.sqrt(((xx - cx) / e) ** 2 + ((yy - cy) * e) ** 2 + 1e-6) / r
        body = smoothstep(1.0, 0.92, d)
        rim = smoothstep(0.65, 0.97, d) * body
        hx, hy = cx - r * 0.35, cy - r * 0.38
        hl = np.exp(-(((xx - hx) ** 2 + (yy - hy) ** 2) / (2 * (r * 0.16) ** 2)))
        shadow = smoothstep(0.2, 0.9, (yy - cy) / r) * body
        drop = np.clip(body * 0.22 + rim * 0.55 + hl * 0.9 + shadow * 0.25, 0, 1)
        stamp_add(a, drop, rng.uniform(0, s), rng.uniform(0, s))
    return a * edge_fade(s, s, 0.04)


def rain_splash(rng):
    w, h = 1400, 1000
    c = Canvas(w, h, 3)
    cx, cy = w / 2, h * 0.78
    # crown
    for k in range(26):
        a = math.pi + (k + rng.uniform(-0.3, 0.3)) / 25 * math.pi
        bx = cx + math.cos(a) * 170
        by = cy + math.sin(a) * 38 + 30
        L = rng.uniform(90, 230) * (0.6 + 0.4 * math.sin((k / 25) * math.pi))
        tip = (bx + math.cos(a) * L * 0.55, by - L)
        c.poly(tapered((bx, by), tip, (bx + math.cos(a) * L * 0.1, by - L * 0.6), 18, 7))
        c.ellipse(tip[0], tip[1] - 8, 10, 12)
    # ring on ground
    c.d.ellipse([(cx - 240) * 3, (cy - 10) * 3, (cx + 240) * 3, (cy + 66) * 3], outline=200, width=15)
    c.d.ellipse([(cx - 330) * 3, (cy - 20) * 3, (cx + 330) * 3, (cy + 85) * 3], outline=90, width=9)
    a = c.arr()
    # flying droplets
    for _ in range(70):
        ang = rng.uniform(math.pi * 1.05, math.pi * 1.95)
        r = rng.uniform(200, 500)
        stamp_add(a, soft_disc_sprite(rng.uniform(3, 11), 0.6), cx + math.cos(ang) * r,
                  cy + math.sin(ang) * r * 1.1)
    return blur(a, 0.7)


# =========================================================================== LIGHTNING
def _bolt_path(rng, p0, p1, rough, depth):
    pts = [np.array(p0, F32), np.array(p1, F32)]
    disp = np.linalg.norm(pts[1] - pts[0]) * rough
    for _ in range(depth):
        new = [pts[0]]
        for a, b in zip(pts[:-1], pts[1:]):
            m = (a + b) / 2
            d = b - a
            nrm = np.array([-d[1], d[0]]) / (np.linalg.norm(d) + 1e-9)
            new += [m + nrm * rng.normal(0, disp), b]
        pts = new
        disp *= 0.55
    return pts


def _lightning(rng, w, h, starts_ends, branchiness=0.6, width=7.0, glow=True, depth=8):
    core = Canvas(w, h, 2)
    segs = []

    def grow(p0, p1, wd, level):
        pts = _bolt_path(rng, p0, p1, 0.18, depth - level)
        segs.append((pts, wd))
        if level >= 4:
            return
        n_br = rng.poisson(branchiness * (5 - level))
        for _ in range(n_br):
            i = rng.integers(len(pts) // 8, max(len(pts) // 8 + 1, len(pts) * 7 // 8))
            a = pts[i]
            d = pts[-1] - pts[0]
            ang = math.atan2(d[1], d[0]) + rng.choice([-1, 1]) * rng.uniform(0.35, 1.0)
            L = np.linalg.norm(d) * rng.uniform(0.15, 0.45)
            b = a + np.array([math.cos(ang), math.sin(ang)]) * L
            grow(tuple(a), tuple(b), wd * rng.uniform(0.35, 0.6), level + 1)

    for p0, p1 in starts_ends:
        grow(p0, p1, width, 0)
    for pts, wd in segs:
        core.line([tuple(p) for p in pts], max(1.0, wd), 255)
    a = core.arr()
    if not glow:
        return a
    g1 = blur(a, 6) * 3.0
    g2 = blur(a, 22) * 6.0
    g3 = blur(a, 70) * 10.0
    out = np.maximum.reduce([a, np.clip(g1, 0, 0.85), np.clip(g2, 0, 0.55), np.clip(g3, 0, 0.3)])
    return out * edge_fade(h, w, 0.12)


def lightning_bolt(rng):
    w, h = 1500, 2300
    return _lightning(rng, w, h, [((w * 0.45, h * 0.07), (w * 0.55, h * 0.93))], 0.5, 8)


def lightning_forked(rng):
    w, h = 2100, 2300
    return _lightning(rng, w, h, [((w * 0.5, h * 0.07), (w * 0.4, h * 0.93))], 1.1, 7)


def lightning_spider(rng):
    w, h = 2400, 1300
    return _lightning(rng, w, h, [((w * 0.1, h * 0.45), (w * 0.9, h * 0.58)),
                                  ((w * 0.3, h * 0.35), (w * 0.78, h * 0.28))], 1.3, 5)


def lightning_thin(rng):
    w, h = 1200, 2300
    return _lightning(rng, w, h, [((w * 0.5, h * 0.07), (w * 0.5, h * 0.93))], 0.35, 3.5)


def lightning_core(rng):
    """Crisp bolt without glow, for painting the core in white."""
    w, h = 1300, 2200
    return _lightning(rng, w, h, [((w * 0.5, h * 0.03), (w * 0.45, h * 0.97))], 0.7, 6, glow=False)


def lightning_flash(rng):
    s = 1800
    y, x = grid(s, s)
    dy, dx = warp_field(rng, s, s, s * 0.08, 3, 4)
    d = np.sqrt((x + dx - s / 2) ** 2 + ((y + dy - s / 2) * 1.2) ** 2) / (s * 0.45)
    a = np.exp(-d * d * 3.2) * (0.75 + 0.25 * fbm(rng, s, s, 4, 5))
    return a * smoothstep(1.05, 0.8, d)


def lightning_arcs(rng):
    s = 1600
    out = np.zeros((s, s), F32)
    for _ in range(5):
        ang = rng.uniform(0, 2 * math.pi)
        r = rng.uniform(0.15, 0.32) * s
        p0 = (s / 2 + math.cos(ang) * r * 0.2, s / 2 + math.sin(ang) * r * 0.2)
        p1 = (s / 2 + math.cos(ang) * r, s / 2 + math.sin(ang) * r)
        out = np.maximum(out, _lightning(rng, s, s, [(p0, p1)], 1.0, 3.5, depth=7))
    return out


# =========================================================================== MOON
def _moon_surface(rng, s, r):
    y, x = grid(s, s)
    cx = cy = s / 2
    d = np.sqrt((x - cx) ** 2 + (y - cy) ** 2)
    disc = smoothstep(r + 1.2, r - 1.2, d)
    maria = smoothstep(0.45, 0.75, fbm(rng, s, s, 3, 5))
    albedo = 1.0 - 0.32 * maria
    craters = np.zeros((s, s), F32)
    for _ in range(140):
        cr = float(min(rng.pareto(1.8) * 6 + 4, r * 0.18))
        a = rng.uniform(0, 2 * math.pi)
        rr = r * math.sqrt(rng.random()) * 0.95
        px, py = cx + math.cos(a) * rr, cy + math.sin(a) * rr
        n = int(cr * 3) + 4
        yy, xx = grid(n, n)
        dd = np.sqrt((xx - n / 2) ** 2 + (yy - n / 2) ** 2) / cr
        bowl = -0.18 * smoothstep(1.0, 0.3, dd) + 0.22 * smoothstep(0.8, 1.0, dd) * smoothstep(1.25, 1.0, dd)
        hl = 0.12 * np.clip((xx - n / 2) / cr, -1, 1) * smoothstep(1.1, 0.6, dd)
        stamp_add(craters, (bowl - hl).astype(F32), px, py, mode="add")
    grain = fbm(rng, s, s, 40, 4)
    limb = np.sqrt(np.clip(1 - (d / r) ** 2, 0, 1)) ** 0.35
    surf = np.clip(albedo + craters + 0.12 * (grain - 0.5), 0.3, 1.1) * (0.55 + 0.45 * limb)
    return disc, np.clip(surf, 0, 1), x - cx, y - cy


def moon_full(rng):
    s = 1600
    disc, surf, _, _ = _moon_surface(rng, s, s * 0.44)
    return disc * (0.35 + 0.65 * surf)


def _phase(rng, k):
    s = 1600
    r = s * 0.44
    disc, surf, x, y = _moon_surface(rng, s, r)
    # sphere lighting: light vector in the x-z plane sets the phase
    z = np.sqrt(np.clip(r * r - x * x - y * y, 0, None))
    ang = k * math.pi  # 0 = new, pi = full
    lx, lz = math.sin(ang), -math.cos(ang)
    dot = (x * lx + z * lz) / r
    light = smoothstep(-0.05, 0.12, dot)
    earthshine = 0.06
    return disc * np.maximum(light * (0.35 + 0.65 * surf), earthshine * surf)


def moon_crescent(rng):
    return _phase(rng, 0.2)


def moon_half(rng):
    return _phase(rng, 0.5)


def moon_gibbous(rng):
    return _phase(rng, 0.75)


def moon_glow(rng):
    s = 1800
    y, x = grid(s, s)
    d = np.sqrt((x - s / 2) ** 2 + (y - s / 2) ** 2) / (s / 2)
    a = 1.0 / (1.0 + (d / 0.12) ** 2) * smoothstep(1.0, 0.6, d)
    return norm(a)


def moon_halo_ring(rng):
    s = 2000
    y, x = grid(s, s)
    d = np.sqrt((x - s / 2) ** 2 + (y - s / 2) ** 2) / (s / 2)
    ring = np.exp(-((d - 0.78) / 0.045) ** 2) * 0.75 + np.exp(-((d - 0.78) / 0.12) ** 2) * 0.25
    inner = 0.35 / (1 + (d / 0.12) ** 2) + 0.08 * smoothstep(0.78, 0.2, d)
    return norm(np.clip(ring + inner, 0, 1) * smoothstep(1.0, 0.9, d))


# =========================================================================== SUN / LIGHT RAYS
def _ray_profile(rng, n, count, width_rng, fine=0.25):
    t = np.linspace(0, 1, n, dtype=F32)
    prof = np.zeros(n, F32)
    for _ in range(count):
        c = rng.uniform(0, 1)
        wd = rng.uniform(*width_rng)
        prof += rng.uniform(0.3, 1.0) * np.exp(-((t - c) / wd) ** 2)
    prof = np.clip(prof, 0, 1.4)
    fine_n = fbm(rng, 1, n, n // 6, 3)[0]
    return prof * (1 - fine + fine * fine_n)


def rays_fan(rng, spread=40, n_rays=55):
    w, h = 2200, 2000
    y, x = grid(h, w)
    ax, ay = w / 2, -h * 0.06
    ang = np.degrees(np.arctan2(x - ax, y - ay))
    r = np.sqrt((x - ax) ** 2 + (y - ay) ** 2) / h
    t = (ang + spread) / (2 * spread)
    prof = _ray_profile(rng, 4096, n_rays, (0.003, 0.03))
    beams = np.interp(t, np.linspace(0, 1, 4096), prof, left=0, right=0)
    beams *= smoothstep(0, 0.06, t) * smoothstep(1, 0.94, t)
    fall = smoothstep(0.02, 0.18, r) * np.exp(-r * 1.6) * smoothstep(1.08, 0.75, r)
    br = fbm(rng, h, w, 4, 4)
    a = beams * fall * (0.7 + 0.3 * br)
    return norm(a) * edge_fade(h, w, 0.03)


def rays_parallel(rng):
    w, h = 2000, 2200
    y, x = grid(h, w)
    ang = math.radians(28)
    u = x * math.cos(ang) - y * math.sin(ang)      # across beams
    v = x * math.sin(ang) + y * math.cos(ang)      # along beams
    u = (u - u.min()) / (u.max() - u.min())
    v = (v - v.min()) / (v.max() - v.min())
    prof = _ray_profile(rng, 4096, 26, (0.004, 0.04))
    beams = np.interp(u, np.linspace(0, 1, 4096), prof)
    fall = smoothstep(0.0, 0.25, v) * smoothstep(1.0, 0.45, v)
    a = beams * fall * (0.65 + 0.35 * fbm(rng, h, w, 3, 4))
    return norm(a) * edge_fade(h, w, 0.06)


def rays_through_clouds(rng):
    a = rays_fan(rng, spread=55, n_rays=80)
    h, w = a.shape
    breakup = smoothstep(0.25, 0.75, fbm(rng, h, w, 4, 6, stretch=(1, 0.6)))
    return norm(a * (0.35 + 0.65 * breakup))


def rays_window(rng):
    w, h = 1800, 2200
    y, x = grid(h, w)
    ang = math.radians(-22)
    u = x * math.cos(ang) - y * math.sin(ang)
    v = x * math.sin(ang) + y * math.cos(ang)
    u = (u - u.min()) / (u.max() - u.min()); v = (v - v.min()) / (v.max() - v.min())
    prof = np.zeros(4096, F32)
    t = np.linspace(0, 1, 4096)
    edges = [0.18, 0.31, 0.35, 0.48, 0.52, 0.65, 0.69, 0.82]  # 4 window panes
    for a0, a1 in zip(edges[::2], edges[1::2]):
        prof += smoothstep(a0 - 0.008, a0 + 0.008, t) * smoothstep(a1 + 0.008, a1 - 0.008, t)
    beams = np.interp(u, t, prof)
    fall = smoothstep(0.02, 0.15, v) * smoothstep(1.0, 0.35, v)
    dust = np.zeros((h, w), F32)
    for _ in range(500):
        stamp_add(dust, gauss_dot(rng.uniform(0.8, 3.0)), rng.uniform(0, w), rng.uniform(0, h))
    a = beams * fall * (0.55 + 0.25 * fbm(rng, h, w, 3, 4)) + dust * beams * fall * 0.8
    return norm(blur(a, 1.0)) * edge_fade(h, w, 0.05)


def rays_spotlight(rng):
    w, h = 1600, 2200
    y, x = grid(h, w)
    half = 0.03 + 0.3 * (y / h)
    dxn = np.abs(x - w / 2) / (w * half + 1)
    a = smoothstep(1.0, 0.65, dxn) * smoothstep(0, h * 0.05, y) * smoothstep(h, h * 0.55, y)
    a *= (0.55 + 0.45 * (1 - y / h)) * (0.8 + 0.2 * fbm(rng, h, w, 3, 5))
    return norm(a) * edge_fade(h, w, 0.03)


def _starburst(rng, s, n_spikes, core_r, spike_len, fine=200, glow=0.7):
    y, x = grid(s, s)
    dx, dy = x - s / 2, y - s / 2
    r = np.sqrt(dx * dx + dy * dy) / (s / 2)
    th = np.arctan2(dy, dx)
    spikes = np.zeros((s, s), F32)
    for k in range(n_spikes):
        a = k / n_spikes * math.pi * 2 + 0.3
        da = np.angle(np.exp(1j * (th - a)))
        spikes += np.exp(-(da / 0.012) ** 2) * np.exp(-r / spike_len)
    prof = _ray_profile(rng, 2048, fine, (0.0008, 0.004), 0.4)
    fine_r = np.interp((th + math.pi) / (2 * math.pi), np.linspace(0, 1, 2048), prof)
    streaks = fine_r * np.exp(-r / (spike_len * 0.45)) * 0.6
    core = 1.0 / (1 + (r / core_r) ** 2) * glow
    a = np.clip(core + spikes + streaks, 0, None)
    return norm(np.clip(a, 0, 1.2)) * smoothstep(1.0, 0.85, r)


def sun_starburst(rng):
    return _starburst(rng, 2000, 8, 0.05, 0.35)


def sun_burst360(rng):
    s = 2000
    y, x = grid(s, s)
    dx, dy = x - s / 2, y - s / 2
    r = np.sqrt(dx * dx + dy * dy) / (s / 2)
    th = np.arctan2(dy, dx)
    prof = _ray_profile(rng, 4096, 90, (0.002, 0.012), 0.3)
    beams = np.interp((th + math.pi) / (2 * math.pi), np.linspace(0, 1, 4096), prof)
    a = beams * np.exp(-r * 1.8) * smoothstep(0.02, 0.12, r) + 0.6 / (1 + (r / 0.05) ** 2)
    return norm(a) * smoothstep(1.0, 0.8, r)


def sun_disc(rng):
    s = 1600
    y, x = grid(s, s)
    r = np.sqrt((x - s / 2) ** 2 + (y - s / 2) ** 2) / (s / 2)
    disc = smoothstep(0.22, 0.2, r)
    a = np.maximum(disc, 0.85 / (1 + ((r - 0.2).clip(0) / 0.05) ** 1.6))
    return norm(a * smoothstep(1.0, 0.85, r))


def glint_star(rng):
    return _starburst(rng, 1400, 4, 0.025, 0.5, fine=40, glow=0.9)


# =========================================================================== DUST / PARTICLES
def _particles(rng, w, h, n, r_rng, blur_levels=(0, 1.5, 5), irregular=0.4, val=(0.4, 1.0), env=None):
    layers = [np.zeros((h, w), F32) for _ in blur_levels]
    for _ in range(n):
        r = r_rng[0] + rng.pareto(2.0) * r_rng[0] * 0.7
        r = min(r, r_rng[1])
        x, y = rng.uniform(0, w), rng.uniform(0, h)
        if env is not None and rng.random() > env(x / w, y / h):
            continue
        li = rng.integers(0, len(layers))
        if rng.random() < irregular and r > 2:
            k = rng.integers(4, 8)
            pts = [(r * rng.uniform(0.5, 1.2) * math.cos(t), r * rng.uniform(0.5, 1.2) * math.sin(t))
                   for t in np.sort(rng.uniform(0, 2 * math.pi, k))]
            n_px = int(r * 3) + 4
            c = Canvas(n_px, n_px, 3)
            c.poly([(n_px / 2 + px, n_px / 2 + py) for px, py in pts])
            spr = c.arr()
        else:
            spr = soft_disc_sprite(max(r, 0.8), 0.5)
        stamp_add(layers[li], spr * rng.uniform(*val), x, y)
    out = np.zeros((h, w), F32)
    for l, b in zip(layers, blur_levels):
        lb = blur(l, b)
        if b:
            lb = np.clip(lb * (1 + b * 0.35), 0, 1)
        out = np.maximum(out, lb)
    return out


def dust_specks(rng):
    s = 1800
    return _particles(rng, s, s, 1600, (1.2, 14), (0, 1.0, 3.5)) * edge_fade(s, s, 0.04)


def dust_motes(rng):
    s = 1800
    y, x = grid(s, s)
    a = _particles(rng, s, s, 420, (2.0, 22), (1.0, 4.0, 9.0), irregular=0.0, val=(0.25, 1.0))
    return norm(a) * edge_fade(s, s, 0.05)


def dust_storm(rng):
    w, h = 2400, 1300
    base = h * 0.92
    blobs = []
    for cx in np.linspace(w * 0.1, w * 0.9, 7):
        blobs += _billow_blobs(rng, cx, base, w * 0.15, h * rng.uniform(0.25, 0.6), 5, 3, 0.45)
    H = _sphere_heightmap(h, w, blobs)
    a = _shade_clouds(rng, H, base, soft_px=h * 0.03, texture=0.5, ambient=0.6, bottom_fade=0.03,
                      light=(-0.6, -0.6, 0.5))
    streak = fbm(rng, h, w, 4, 6, stretch=(1, 0.2))
    y, x = grid(h, w)
    a = np.maximum(a, smoothstep(h * 0.55, h * 0.95, y) * smoothstep(0.3, 0.9, streak) * 0.45
                   * ragged_sides(rng, h, w, 0.25))
    grit = _particles(rng, w, h, 1500, (1.0, 5), (0, 1.0), env=lambda u, v: v ** 1.5)
    return np.clip(np.maximum(a, grit * 0.9), 0, 1) * edge_fade(h, w, 0.05)


def dust_kickup(rng):
    w, h = 1800, 1400
    base = h * 0.92
    blobs = []
    for k in range(45):
        ang = rng.uniform(math.pi * 1.1, math.pi * 1.9)
        dist = rng.uniform(0, w * 0.4)
        r = rng.uniform(90, 260) * (1 - dist / (w * 0.55))
        blobs.append((w / 2 + math.cos(ang) * dist, base - r * 0.3 + math.sin(ang) * dist * 0.6, r, 0))
    H = _sphere_heightmap(h, w, blobs)
    a = _shade_clouds(rng, H, base, soft_px=h * 0.03, texture=0.55, ambient=0.6, bottom_fade=0.02)
    debris = _particles(rng, w, h, 700, (1.5, 9), (0, 1.0),
                        env=lambda u, v: math.exp(-((u - 0.5) / 0.3) ** 2) * v)
    return np.clip(np.maximum(a, debris), 0, 1) * edge_fade(h, w, 0.04)


def sparkles(rng):
    s = 1600
    out = np.zeros((s, s), F32)
    star = _starburst(np.random.default_rng(7), 200, 4, 0.06, 0.28, fine=1, glow=1.0)
    for _ in range(90):
        sz = int(min(rng.pareto(2.0) * 40 + 30, 260))
        spr = resize(star, sz, sz)
        x, y = rng.uniform(0, s), rng.uniform(0, s)
        stamp_add(out, gauss_dot(sz * 0.08) * 0.5, x, y, mode="screen")
        stamp_add(out, np.clip(spr * 1.6, 0, 1) * rng.uniform(0.6, 1.0), x, y, mode="screen")
    out = np.maximum(out, _particles(rng, s, s, 700, (1.2, 4), (0, 1.0), irregular=0))
    return out * edge_fade(s, s, 0.05)


def fireflies(rng):
    s = 1800
    out = np.zeros((s, s), F32)
    for _ in range(70):
        r = rng.uniform(3, 9)
        x, y = rng.uniform(0, s, 2)
        stamp_add(out, gauss_dot(r * 3.5) * 0.5, x, y, mode="screen")   # glow
        stamp_add(out, soft_disc_sprite(r * 0.8, 0.2), x, y)             # bright core
    return out * edge_fade(s, s, 0.05)


def snow(rng):
    s = 1800
    a = _particles(rng, s, s, 900, (2.0, 16), (0.6, 2.0, 5.0), irregular=0.0, val=(0.5, 1.0))
    return norm(a) * edge_fade(s, s, 0.04)


def embers(rng):
    w, h = 1600, 2000
    c = Canvas(w, h, 3)
    for _ in range(260):
        x, y = rng.uniform(0, w), rng.uniform(0, h)
        L = rng.uniform(8, 70)
        ang = math.radians(rng.normal(-90, 25))
        bend = rng.normal(0, L * 0.4)
        p1 = (x + math.cos(ang) * L, y + math.sin(ang) * L)
        ctrl = (x + math.cos(ang) * L / 2 + bend, y + math.sin(ang) * L / 2)
        c.poly(tapered((x, y), p1, ctrl, rng.uniform(2, 6), 0.3), rng.uniform(120, 255))
    a = c.arr()
    return np.clip(np.maximum(a, blur(a, 6) * 2.5), 0, 1) * edge_fade(h, w, 0.04)


def ash_debris(rng):
    s = 1800
    a = _particles(rng, s, s, 700, (2.0, 18), (0, 0.8, 3.0), irregular=0.95, val=(0.5, 1.0))
    return a * edge_fade(s, s, 0.04)


# =========================================================================== CINEMATIC
def flare_anamorphic(rng):
    w, h = 2400, 500
    y, x = grid(h, w)
    dx, dy = (x - w / 2) / (w / 2), (y - h / 2) / (h / 2)
    streak = np.exp(-(dy / 0.025) ** 2) / (1 + (dx / 0.2) ** 2)
    wide = np.exp(-(dy / 0.12) ** 2) / (1 + (dx / 0.35) ** 2) * 0.35
    core = 1 / (1 + ((dx * 4) ** 2 + dy ** 2) / 0.01) * 0.8
    lines = np.exp(-((dy - 0.18) / 0.01) ** 2) / (1 + (dx / 0.5) ** 2) * 0.12
    lines += np.exp(-((dy + 0.22) / 0.01) ** 2) / (1 + (dx / 0.4) ** 2) * 0.1
    a = streak + wide + core + lines
    return norm(np.clip(a, 0, 1.3)) * smoothstep(1.0, 0.8, np.abs(dx)) * smoothstep(1.0, 0.75, np.abs(dy))


def _ngon(n, r, rot=0.0):
    return [(r * math.cos(rot + k * 2 * math.pi / n), r * math.sin(rot + k * 2 * math.pi / n)) for k in range(n)]


def _bokeh_sprite(r, sides=0, rim=0.35, inner=0.35):
    n = int(r * 2 + 8)
    c = Canvas(n, n, 4)
    if sides:
        c.poly([(n / 2 + px, n / 2 + py) for px, py in _ngon(sides, r, 0.3)])
    else:
        c.ellipse(n / 2, n / 2, r, r)
    m = blur(c.arr(), max(0.6, r * 0.03))
    edge = m - blur(m, max(1.0, r * 0.08))
    return np.clip(m * inner + np.clip(edge, 0, 1) * rim * 4, 0, 1)


def flare_orbs(rng):
    w, h = 2200, 2200
    out = np.zeros((h, w), F32)
    sx, sy = w * 0.85, h * 0.15
    ex, ey = w * 0.12, h * 0.88
    for k in range(13):
        t = rng.uniform(0.15, 1.0)
        r = rng.uniform(20, 170)
        spr = _bokeh_sprite(r, rng.choice([0, 6, 6, 0, 8]), rim=rng.uniform(0.1, 0.4),
                            inner=rng.uniform(0.15, 0.45))
        stamp_add(out, spr * rng.uniform(0.3, 0.8), sx + (ex - sx) * t, sy + (ey - sy) * t, mode="screen")
    # ring
    y, x = grid(h, w)
    d = np.sqrt((x - (sx + ex) / 2 * 1.1) ** 2 + (y - (sy + ey) / 2 * 0.9) ** 2)
    out = 1 - (1 - out) * (1 - np.exp(-((d - 300) / 8) ** 2) * 0.25)
    src = _starburst(rng, 700, 6, 0.06, 0.3, fine=60)
    stamp_add(out, src, sx, sy, mode="screen")
    return out * edge_fade(h, w, 0.03)


def bokeh(rng, sides=0):
    s = 2000
    out = np.zeros((s, s), F32)
    for _ in range(85):
        r = float(min(rng.pareto(1.6) * 25 + 22, 190))
        spr = _bokeh_sprite(r, sides, rim=rng.uniform(0.15, 0.45), inner=rng.uniform(0.25, 0.6))
        stamp_add(out, spr * rng.uniform(0.35, 1.0), rng.uniform(0, s), rng.uniform(0, s), mode="screen")
    return out * edge_fade(s, s, 0.04)


def bokeh_round(rng):
    return bokeh(rng, 0)


def bokeh_hex(rng):
    return bokeh(rng, 6)


def light_leak(rng):
    w, h = 2200, 1600
    y, x = grid(h, w)
    a = np.zeros((h, w), F32)
    for _ in range(5):
        cx, cy = rng.uniform(w * 0.3, w * 0.6), rng.uniform(h * 0.25, h * 0.75)
        rx, ry = rng.uniform(200, 550), rng.uniform(250, 600)
        a += np.exp(-(((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2)) * rng.uniform(0.4, 1.0)
    streak = np.exp(-((x - w * 0.42 - (y - h / 2) * 0.25) / 90) ** 2) * 0.6
    a = np.clip(a + streak, 0, 1.2)
    dy, dx = warp_field(rng, h, w, 120, 2, 3)
    a = warp(a, dy, dx)
    d = np.sqrt(((x - w * 0.45) / (w * 0.5)) ** 2 + ((y - h / 2) / (h * 0.5)) ** 2)
    jag = (fbm(rng, h, w, 3, 4) - 0.5) * 0.35
    return norm(a) * smoothstep(1.1, 0.3, d + jag * 0.6) * edge_fade(h, w, 0.04)


def film_grain(rng):
    s = 1500
    n = rng.normal(0, 1, (s, s)).astype(F32)
    n = blur(n, 0.7)
    n = n / n.std()
    a = smoothstep(0.6, 2.4, n) + 0.35 * smoothstep(0.2, 1.4, blur(rng.normal(0, 1, (s, s)).astype(F32), 1.6) * 3)
    return np.clip(a, 0, 1) * edge_fade(s, s, 0.02)


def film_scratches(rng):
    w, h = 1600, 2200
    c = Canvas(w, h, 3)
    for _ in range(26):  # vertical scratches
        x = rng.uniform(0, w)
        y0 = rng.uniform(-200, h * 0.6); y1 = y0 + rng.uniform(200, h)
        pts = [(x + math.sin(t * 0.004) * rng.uniform(0, 6) + rng.normal(0, 0.4), t)
               for t in np.linspace(y0, y1, 60)]
        c.line(pts, rng.uniform(1, 3.5), rng.uniform(80, 255))
    for _ in range(14):  # hairs
        x, y = rng.uniform(0, w), rng.uniform(0, h)
        pts = []
        a = rng.uniform(0, 2 * math.pi)
        for k in range(80):
            a += rng.normal(0, 0.12)
            x += math.cos(a) * 3; y += math.sin(a) * 3
            pts.append((x, y))
        c.line(pts, rng.uniform(1.5, 3), rng.uniform(150, 255))
    a = c.arr()
    specks = _particles(rng, w, h, 500, (1.5, 10), (0, 0.8), irregular=0.8)
    return np.maximum(a, specks) * edge_fade(h, w, 0.02)


def star_field(rng):
    s = 2000
    out = np.zeros((s, s), F32)
    for _ in range(4500):
        b = min(rng.pareto(2.5) * 0.15 + 0.12, 1.0)
        r = 0.6 + b * 2.6
        stamp_add(out, gauss_dot(r * 0.6) * b, rng.uniform(0, s), rng.uniform(0, s), mode="screen")
    glint = _starburst(np.random.default_rng(3), 160, 4, 0.05, 0.22, fine=1, glow=1.0)
    for _ in range(14):
        stamp_add(out, glint * rng.uniform(0.6, 1.0), rng.uniform(0, s), rng.uniform(0, s), mode="screen")
    return np.clip(out * 1.4, 0, 1) * edge_fade(s, s, 0.03)


def milky_way(rng):
    w, h = 2400, 1400
    y, x = grid(h, w)
    ang = math.radians(-22)
    v = (x - w / 2) * math.sin(ang) + (y - h / 2) * math.cos(ang)
    band = np.exp(-(v / (h * 0.17)) ** 2)
    clouds = fbm(rng, h, w, 6, 7)
    lanes = smoothstep(0.55, 0.8, fbm(rng, h, w, 5, 6, stretch=(1, 0.5)))
    glow = band * (0.35 + 0.65 * clouds) * (1 - 0.75 * lanes * np.exp(-(v / (h * 0.06)) ** 2))
    stars = np.zeros((h, w), F32)
    for _ in range(9000):
        px, py = rng.uniform(0, w), rng.uniform(0, h)
        vv = (px - w / 2) * math.sin(ang) + (py - h / 2) * math.cos(ang)
        if rng.random() > 0.25 + 0.75 * math.exp(-(vv / (h * 0.2)) ** 2):
            continue
        b = min(rng.pareto(2.5) * 0.15 + 0.12, 1.0)
        stamp_add(stars, gauss_dot(0.5 + b * 1.6) * b, px, py, mode="screen")
    a = 1 - (1 - glow * 0.8) * (1 - np.clip(stars * 1.5, 0, 1))
    return a * smoothstep(0, w * 0.1, x) * smoothstep(w, w * 0.9, x) * edge_fade(h, w, 0.03)


def birds_flock(rng):
    w, h = 2000, 1200
    c = Canvas(w, h, 3)
    for _ in range(46):
        cx = w / 2 + rng.normal(0, w * 0.22)
        cy = h / 2 + rng.normal(0, h * 0.18)
        s = float(np.clip(rng.normal(26, 12), 8, 60))
        flap = rng.uniform(-0.5, 0.7)
        tilt = rng.normal(0, 0.2)
        for side in (-1, 1):
            tip = (cx + side * s * 2.0, cy - s * flap)
            elbow = (cx + side * s * 0.9, cy - s * (0.45 + flap * 0.5))
            pts = tapered((cx, cy), tip, elbow, s * 0.32, 0.5)
            ca, sa = math.cos(tilt), math.sin(tilt)
            c.poly([(cx + (px - cx) * ca - (py - cy) * sa, cy + (px - cx) * sa + (py - cy) * ca) for px, py in pts])
        c.ellipse(cx, cy + s * 0.08, s * 0.22, s * 0.16)
    return c.arr() * edge_fade(h, w, 0.03)


def vignette(rng):
    w, h = 2400, 1350
    y, x = grid(h, w)
    d = np.sqrt(((x - w / 2) / (w / 2)) ** 2 + ((y - h / 2) / (h / 2)) ** 2)
    return smoothstep(0.55, 1.35, d) * (0.9 + 0.1 * fbm(rng, h, w, 3, 4))


def fire_sparks_burst(rng):
    s = 2000
    c = Canvas(s, s, 2)
    for _ in range(320):
        a = rng.uniform(0, 2 * math.pi)
        r0 = rng.uniform(20, 120)
        L = rng.uniform(60, 650) * rng.uniform(0.3, 1.0)
        p0 = (s / 2 + math.cos(a) * r0, s / 2 + math.sin(a) * r0)
        p1 = (s / 2 + math.cos(a) * (r0 + L), s / 2 + math.sin(a) * (r0 + L) + L * L * 0.0006)
        ctrl = ((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2)
        c.poly(tapered(p0, p1, ctrl, 0.5, rng.uniform(2, 6)), rng.uniform(120, 255))
    a = c.arr()
    a = np.clip(np.maximum(a, blur(a, 5) * 2.5), 0, 1)
    stamp_add(a, gauss_dot(70) * 0.9, s / 2, s / 2, mode="screen")
    return a * edge_fade(s, s, 0.03)


# =========================================================================== catalogue
# (category, name, generator, spacing %, dynamics)
SCATTER = dict(scatter=120, size_jitter=60, size_min=20, angle_jitter=100, count=1, flip=True)
CLOUD_DYN = dict(size_jitter=30, size_min=50, angle_jitter=4, flip=True)
FOG_DYN = dict(size_jitter=25, size_min=60, flip=True, opacity_jitter=30)

CATALOGUE = [
    ("Clouds", "Cumulus Puff", cloud_cumulus, 30, CLOUD_DYN),
    ("Clouds", "Cumulus Bank", cloud_bank, 30, CLOUD_DYN),
    ("Clouds", "Towering Cumulus", cloud_towering, 35, CLOUD_DYN),
    ("Clouds", "Storm Cloud", cloud_storm, 30, CLOUD_DYN),
    ("Clouds", "Cloud Edge Detail", cloud_edge_detail, 25, CLOUD_DYN),
    ("Clouds", "Soft Cloud Dab", cloud_soft_dab, 20, CLOUD_DYN),
    ("Clouds", "Cloud Wisp", cloud_wisp, 25, CLOUD_DYN),
    ("Clouds", "Cirrus Streaks", cloud_cirrus, 30, CLOUD_DYN),
    ("Clouds", "Stratus Layer", cloud_stratus, 25, CLOUD_DYN),

    ("Fog & Smoke", "Fog Bank", fog_bank, 25, FOG_DYN),
    ("Fog & Smoke", "Ground Mist", fog_ground_mist, 25, FOG_DYN),
    ("Fog & Smoke", "Mist Patch", fog_patch, 20, FOG_DYN),
    ("Fog & Smoke", "Soft Haze", fog_haze, 15, FOG_DYN),
    ("Fog & Smoke", "Fog Texture", fog_texture, 25, dict(FOG_DYN, angle_jitter=100)),
    ("Fog & Smoke", "Smoke Wisp", smoke_wisp, 35, dict(size_jitter=20, flip=True)),
    ("Fog & Smoke", "Smoke Plume", smoke_plume, 35, dict(size_jitter=20, flip=True)),

    ("Grass", "Grass Clump", grass_clump, 30, dict(size_jitter=35, size_min=50, flip=True)),
    ("Grass", "Tall Grass Line", grass_line, 45, dict(size_jitter=15, flip=True)),
    ("Grass", "Single Blade (scatter)", grass_blade, 25,
     dict(scatter=180, both_axes=False, count=3, size_jitter=70, size_min=25, angle_jitter=8, flip=True)),
    ("Grass", "Grass Tuft", grass_tuft, 40, dict(size_jitter=50, size_min=30, flip=True, scatter=60, both_axes=False)),
    ("Grass", "Wild Weeds & Seeds", grass_weeds, 40, dict(size_jitter=30, flip=True)),
    ("Grass", "Reeds & Wheat", grass_reeds, 45, dict(size_jitter=25, flip=True)),
    ("Grass", "Dry Grass", grass_dry, 35, dict(size_jitter=30, flip=True)),

    ("Rain", "Rain Streaks", rain_streaks, 60, dict(size_jitter=20)),
    ("Rain", "Heavy Rain (angled)", rain_heavy, 55, dict(size_jitter=20)),
    ("Rain", "Drizzle", rain_drizzle, 60, dict(size_jitter=20)),
    ("Rain", "Rain Curtain", rain_curtain, 30, dict(size_jitter=20, flip=True)),
    ("Rain", "Drops on Glass", rain_drops_glass, 70, dict(size_jitter=30, angle_jitter=100)),
    ("Rain", "Rain Splash", rain_splash, 120, dict(size_jitter=60, size_min=20, scatter=80, flip=True)),

    ("Lightning", "Lightning Bolt", lightning_bolt, 1000, dict()),
    ("Lightning", "Forked Lightning", lightning_forked, 1000, dict()),
    ("Lightning", "Spider Lightning", lightning_spider, 1000, dict()),
    ("Lightning", "Thin Strike", lightning_thin, 1000, dict()),
    ("Lightning", "Bolt Core (no glow)", lightning_core, 1000, dict()),
    ("Lightning", "Lightning Flash Glow", lightning_flash, 1000, dict()),
    ("Lightning", "Electric Arcs", lightning_arcs, 1000, dict(angle_jitter=100)),

    ("Moon", "Full Moon", moon_full, 1000, dict()),
    ("Moon", "Gibbous Moon", moon_gibbous, 1000, dict()),
    ("Moon", "Half Moon", moon_half, 1000, dict()),
    ("Moon", "Crescent Moon", moon_crescent, 1000, dict()),
    ("Moon", "Moon Glow", moon_glow, 1000, dict()),
    ("Moon", "Moon Halo Ring", moon_halo_ring, 1000, dict()),

    ("Sun & Light Rays", "God Rays", rays_fan, 1000, dict()),
    ("Sun & Light Rays", "Rays Through Clouds", rays_through_clouds, 1000, dict()),
    ("Sun & Light Rays", "Parallel Light Beams", rays_parallel, 1000, dict()),
    ("Sun & Light Rays", "Window Light Shafts", rays_window, 1000, dict()),
    ("Sun & Light Rays", "Spotlight Cone", rays_spotlight, 1000, dict()),
    ("Sun & Light Rays", "Sun Starburst", sun_starburst, 1000, dict()),
    ("Sun & Light Rays", "Radial Light Burst", sun_burst360, 1000, dict()),
    ("Sun & Light Rays", "Sun Disc Glow", sun_disc, 1000, dict()),
    ("Sun & Light Rays", "Glint Star", glint_star, 200, dict(size_jitter=60, size_min=20, scatter=150)),

    ("Dust & Particles", "Dust Specks", dust_specks, 80, SCATTER),
    ("Dust & Particles", "Floating Dust Motes", dust_motes, 80, SCATTER),
    ("Dust & Particles", "Dust Storm", dust_storm, 30, CLOUD_DYN),
    ("Dust & Particles", "Dust Kick-up", dust_kickup, 60, dict(size_jitter=30, flip=True)),
    ("Dust & Particles", "Sparkles", sparkles, 80, SCATTER),
    ("Dust & Particles", "Fireflies", fireflies, 80, SCATTER),
    ("Dust & Particles", "Snow", snow, 80, SCATTER),
    ("Dust & Particles", "Embers", embers, 80, dict(SCATTER, angle_jitter=10)),
    ("Dust & Particles", "Ash & Debris", ash_debris, 80, SCATTER),

    ("Cinematic FX", "Anamorphic Flare Streak", flare_anamorphic, 1000, dict()),
    ("Cinematic FX", "Lens Flare Orbs", flare_orbs, 1000, dict()),
    ("Cinematic FX", "Bokeh Round", bokeh_round, 80, dict(SCATTER, angle_jitter=0)),
    ("Cinematic FX", "Bokeh Hexagon", bokeh_hex, 80, SCATTER),
    ("Cinematic FX", "Light Leak", light_leak, 1000, dict(flip=True)),
    ("Cinematic FX", "Film Grain", film_grain, 50, dict(angle_jitter=100, flip=True)),
    ("Cinematic FX", "Film Scratches & Dust", film_scratches, 60, dict(flip=True)),
    ("Cinematic FX", "Star Field", star_field, 70, dict(angle_jitter=100, flip=True)),
    ("Cinematic FX", "Milky Way", milky_way, 1000, dict()),
    ("Cinematic FX", "Bird Flock", birds_flock, 1000, dict(flip=True)),
    ("Cinematic FX", "Spark Burst", fire_sparks_burst, 1000, dict(angle_jitter=100)),
    ("Cinematic FX", "Soft Vignette", vignette, 1000, dict()),
]
