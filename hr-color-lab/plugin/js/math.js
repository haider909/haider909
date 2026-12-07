/* ======================================================================
   HR COLOR LAB: color math
   Turns slider values into Photoshop curve points and color-balance
   numbers, and emulates the grade in JavaScript for the Look Chart and
   the look thumbnails. Pure functions: no Photoshop calls.
   ====================================================================== */
(function (root) {
  "use strict";
  const CR = (root.CR = root.CR || {});

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const c01 = (v) => clamp(v, 0, 1);
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (e0, e1, x) => { const t = c01((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t); };
  const gauss = (v, m, w) => Math.exp(-Math.pow((v - m) / w, 2));

  function hsv2rgb(h, s, v) {
    h = (((h % 360) + 360) % 360) / 60;
    const i = Math.floor(h), f = h - i;
    const p = v * (1 - s), q = v * (1 - s * f), t = v * (1 - s * (1 - f));
    return [[v, t, p], [q, v, p], [p, v, t], [p, q, v], [t, p, v], [v, p, q]][i % 6];
  }
  function rgb2hsl(r, g, b) {
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
    if (mx === mn) return [0, 0, l];
    const d = mx - mn;
    const s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
    let h;
    if (mx === r) h = (g - b) / d + (g < b ? 6 : 0);
    else if (mx === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    return [h * 60, s, l];
  }
  function hsl2rgb(h, s, l) {
    if (s <= 0) return [l, l, l];
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
    const f = (t) => {
      t = ((t % 1) + 1) % 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };
    const hh = (((h % 360) + 360) % 360) / 360;
    return [f(hh + 1 / 3), f(hh), f(hh - 1 / 3)];
  }
  const luma = (c) => 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2];
  const toHex = (c) => "#" + c.map((v) => ("0" + Math.round(c01(v) * 255).toString(16)).slice(-2)).join("");
  const fromHex = (h) => { h = String(h).replace("#", ""); return [0, 2, 4].map((i) => parseInt(h.substr(i, 2), 16) / 255); };

  /* a pure hue as a zero-sum push: red = (+.67, -.33, -.33) */
  function hueVec(h, amount) {
    const c = hsv2rgb(h, 1, 1);
    const m = (c[0] + c[1] + c[2]) / 3;
    return c.map((v) => (v - m) * amount);
  }

  /* ---------- curve sampling ---------- */
  const XS = [0, 24, 56, 96, 128, 160, 200, 232, 255];
  /* sample a 0..1 function into Photoshop curve points (monotonic unless told otherwise) */
  function sample(fn, free) {
    let last = -1;
    return XS.map((x) => {
      let y = Math.round(c01(fn(x / 255)) * 255);
      if (!free) { y = Math.max(y, last); last = y; }
      return [x, y];
    });
  }
  const isIdentity = (pts) => pts.every((p) => Math.abs(p[0] - p[1]) <= 0);

  /* ---------- EXPOSURE & TONE (composite curve) ---------- */
  function toneFn(s) {
    const c = s.tone_contrast / 100, piv = clamp(s.tone_pivot / 100, 0.2, 0.8);
    const e = Math.pow(2, c * 1.25);
    const H = s.tone_highlights / 100, Sh = s.tone_shadows / 100;
    const Wh = s.tone_whites / 100, Bl = s.tone_blacks / 100;
    const fade = s.tone_fade / 100, roll = s.tone_rolloff / 100;
    return (x) => {
      let y = x < piv ? piv * Math.pow(x / piv, e) : 1 - (1 - piv) * Math.pow((1 - x) / (1 - piv), e);
      y += H * 0.16 * gauss(y, 0.74, 0.17);
      y += Sh * 0.16 * gauss(y, 0.26, 0.17);
      y += Wh * 0.14 * smooth(0.55, 1, x);
      y += Bl * 0.12 * (1 - smooth(0, 0.45, x));
      y = c01(y);
      y -= roll * 0.16 * Math.pow(y, 3.5);
      y += fade * 0.24 * Math.pow(1 - y, 2.2);
      return y;
    };
  }
  const toneCurve = (s) => sample(toneFn(s));

  /* ---------- WHITE BALANCE (per-channel curves) ---------- */
  function wbFns(s) {
    const t = s.wb_temp / 100, g = s.wb_tint / 100;
    const k = [0.3 * t + 0.06 * g, 0.04 * t - 0.26 * g, -0.34 * t + 0.08 * g];
    return k.map((kk) => { const ex = Math.pow(2, -kk); return (x) => Math.pow(c01(x), ex); });
  }
  const wbCurves = (s) => { const f = wbFns(s); return { r: sample(f[0]), g: sample(f[1]), b: sample(f[2]) }; };

  /* ---------- COLOR WHEELS: lift / gamma / gain / offset ---------- */
  function wheelFns(s) {
    const v = (id) => hueVec(s[id + "_h"], s[id + "_a"] / 100);
    const L = (id) => s[id + "_l"] / 100;
    const lift = v("lift"), gam = v("gamma"), gain = v("gain"), off = v("off");
    return [0, 1, 2].map((c) => {
      const Lc = 0.1 * lift[c] + 0.1 * L("lift");
      const Gx = Math.pow(2, -(0.45 * gam[c] + 0.5 * L("gamma")));
      const Gn = 1 + 0.22 * gain[c] + 0.25 * L("gain");
      const Oc = 0.07 * off[c] + 0.08 * L("off");
      return (x) => {
        let y = x + Lc * (1 - x);
        y = Math.pow(c01(y), Gx);
        y = y * Gn + Oc;
        return c01(y);
      };
    });
  }
  const wheelCurves = (s) => { const f = wheelFns(s); return { r: sample(f[0]), g: sample(f[1]), b: sample(f[2]) }; };

  /* ---------- SPLIT TONING (Color Balance numbers) ---------- */
  function splitLevels(s) {
    const b = s.split_bal / 100;
    const shF = Math.min(1, 1 - b), hlF = Math.min(1, 1 + b);
    const sh = hueVec(s.split_sh_h, (s.split_sh_a / 100) * shF).map((v) => Math.round(clamp(v * 90, -100, 100)));
    const hl = hueVec(s.split_hl_h, (s.split_hl_a / 100) * hlF).map((v) => Math.round(clamp(v * 90, -100, 100)));
    return { sh, md: [0, 0, 0], hl };
  }

  /* ---------- HSL MIXER (Hue/Saturation ranges) ---------- */
  const RANGES = {
    1: [315, 345, 15, 45], 2: [15, 45, 75, 105], 3: [75, 105, 135, 165],
    4: [135, 165, 195, 225], 5: [195, 225, 255, 285], 6: [255, 285, 315, 345]
  };
  function hslRanges(s) {
    const out = [];
    for (const c of CR.HSL) {
      const h = Math.round(s["hsl_" + c.id + "_h"]), sa = Math.round(s["hsl_" + c.id + "_s"]), l = Math.round(s["hsl_" + c.id + "_l"]);
      const r = RANGES[c.range];
      out.push({ range: c.range, beginRamp: r[0], beginSustain: r[1], endSustain: r[2], endRamp: r[3], hue: h, saturation: sa, lightness: l });
    }
    return out;
  }
  /* weight of a hue inside a Hue/Sat range (same ramp shape Photoshop uses) */
  function rangeWeight(h, r) {
    const d = (a, b) => (((b - a) % 360) + 360) % 360;
    const span = d(r[0], r[3]);
    const x = d(r[0], h);
    if (x > span) return 0;
    const a = d(r[0], r[1]), b = d(r[0], r[2]);
    if (x < a) return x / a;
    if (x <= b) return 1;
    return 1 - (x - b) / (span - b);
  }

  /* ---------- small curves used by optics, film and FX ---------- */
  const hazeCurve = (h) => [[0, Math.round(h * 0.9)], [128, Math.round(128 + h * 0.35)], [255, 255]];
  function vigCurve(a) {
    a = a / 100;
    if (a >= 0) return [[0, 0], [128, Math.round(128 * (1 - 0.55 * a))], [255, Math.round(255 * (1 - 0.42 * a))]];
    a = -a;
    return [[0, Math.round(60 * a)], [128, Math.round(128 + 70 * a)], [255, 255]];
  }
  function sabattierFn(p) {
    const k = 0.25 + (p / 100) * 0.75;
    return (x) => (x < 0.5 ? x * (1 + k * 0.5) : lerp(0.5 * (1 + k * 0.5), (1 - k) * 0.85 + 0.05, (x - 0.5) / 0.5));
  }
  const sabattierCurve = (p) => sample(sabattierFn(p), true);
  const nightCurves = () => ({
    r: [[0, 0], [128, 92], [255, 200]],
    g: [[0, 4], [128, 112], [255, 225]],
    b: [[0, 22], [128, 150], [255, 255]]
  });
  /* Eclipse: a V-shaped curve. Shadows fold over into light, the threshold turns black */
  function eclipseCurve(p) {
    const T = Math.round(64 + p * 1.1), top = 236, low = 10;
    return [[0, top], [Math.round(T / 2), Math.round((top + low) / 2)], [T, low], [Math.round((T + 255) / 2), Math.round((low + 255) / 2)], [255, 255]];
  }
  /* Channel Flip: p sweeps the inversion red (0) -> green (50) -> blue (100) */
  function chanFlipCurves(p) {
    const t = (p / 100) * 3;
    const line = (c) => { const a = clamp(1 - Math.abs(t - c) / 1.5, 0, 1); return [[0, Math.round(255 * a)], [255, Math.round(255 * (1 - a))]]; };
    return { r: line(0), g: line(1.5), b: line(3) };
  }
  const NEG_MASK = [242, 148, 82]; // the amber base of color negative film
  CR.GRADMAPS = {
    thermal: [["000000", 0], ["2a0a5e", 0.16], ["2c5bd8", 0.33], ["19c3a6", 0.48], ["9be22d", 0.62], ["ffd400", 0.75], ["ff5a1f", 0.88], ["ffffff", 1]],
    neon: [["0c0220", 0], ["4b1580", 0.3], ["ff2e88", 0.62], ["5ff4ff", 0.86], ["ffffff", 1]],
    xray: [["f4fdff", 0], ["bfeeff", 0.16], ["58b6e0", 0.4], ["163f72", 0.7], ["050b1a", 0.9], ["000000", 1]]
  };

  /* ---------- monotone spline: evaluates curve points like Photoshop would ---------- */
  function spline(pts) {
    const xs = pts.map((p) => p[0] / 255), ys = pts.map((p) => p[1] / 255), n = xs.length;
    if (n < 2) return (x) => x;
    const d = [], m = [];
    for (let i = 0; i < n - 1; i++) d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i] || 1e-6));
    m[0] = d[0]; m[n - 1] = d[n - 2];
    for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
    return (x) => {
      if (x <= xs[0]) return ys[0];
      if (x >= xs[n - 1]) return ys[n - 1];
      let i = 0;
      while (i < n - 2 && x > xs[i + 1]) i++;
      const h = xs[i + 1] - xs[i], t = (x - xs[i]) / h;
      const t2 = t * t, t3 = t2 * t;
      return c01((2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * ys[i + 1] + (t3 - t2) * h * m[i + 1]);
    };
  }
  function gradMap(stops) {
    const st = stops.map((s) => [fromHex(s[0]), s[1]]);
    return (l) => {
      for (let i = 0; i < st.length - 1; i++) {
        if (l <= st[i + 1][1]) {
          const t = (l - st[i][1]) / (st[i + 1][1] - st[i][1] || 1);
          return [0, 1, 2].map((c) => lerp(st[i][0][c], st[i + 1][0][c], t));
        }
      }
      return st[st.length - 1][0].slice();
    };
  }
  const hueShift = (c, deg, satMul) => { const h = rgb2hsl(c[0], c[1], c[2]); return hsl2rgb(h[0] + deg, c01(h[1] * (satMul || 1)), h[2]); };

  /* ---------- the grade, emulated (Look Chart + thumbnails) ----------
     Mirrors the layer stack: scene -> GRADE (exposure … bleach) -> FX -> film */
  function pipeline(s) {
    const on = (id) => s["on_" + id] !== false;
    const ev = Math.pow(2, s.exp_ev);
    const tone = spline(toneCurve(s));
    const wb = wbFns(s), wh = wheelFns(s);
    const sp = splitLevels(s);
    const ranges = hslRanges(s);
    const fx = CR.fxById(s.fx_id);
    const fxOn = fx && fx.kind === "color" && on("fx");
    const fxA = s.fx_amt / 100, fxP = s.fx_p;
    const tmap = gradMap(CR.GRADMAPS.thermal), nmap = gradMap(CR.GRADMAPS.neon), xmap = gradMap(CR.GRADMAPS.xray);
    const sab = sabattierFn(fxP);
    const ecl = spline(eclipseCurve(fxP));
    const cf = chanFlipCurves(fxP), cfn = [spline(cf.r), spline(cf.g), spline(cf.b)];
    const negK = NEG_MASK.map((v) => lerp(1, v / 255, fxP / 100));
    return (inp) => {
      let c = inp.slice();
      const pre = c.slice();
      if (on("tone")) {
        c = c.map((v) => Math.pow(c01(Math.pow(v, 2.2) * ev), 1 / 2.2));
        c = c.map(tone);
      }
      if (on("wb")) c = c.map((v, i) => wb[i](v));
      if (on("wheels")) c = c.map((v, i) => wh[i](v));
      if (on("split")) {
        const l = luma(c), ws = Math.pow(1 - l, 2), whl = Math.pow(l, 2);
        c = c.map((v, i) => v + (sp.sh[i] / 100) * 0.3 * ws + (sp.hl[i] / 100) * 0.3 * whl);
        const d = l - luma(c);
        c = c.map((v) => c01(v + d));
      }
      if (on("hsl")) {
        let h = rgb2hsl(c[0], c[1], c[2]);
        let dh = 0, ds = 0, dl = 0;
        for (const r of ranges) {
          const w = rangeWeight(h[0], [r.beginRamp, r.beginSustain, r.endSustain, r.endRamp]) * Math.min(1, h[1] * 3);
          dh += r.hue * w; ds += (r.saturation / 100) * w; dl += (r.lightness / 100) * w;
        }
        if (dh || ds || dl) {
          let sat = ds >= 0 ? h[1] + (1 - h[1]) * ds * h[1] : h[1] * (1 + ds);
          let li = dl >= 0 ? lerp(h[2], 1, dl * 0.5) : lerp(h[2], 0, -dl * 0.5);
          c = hsl2rgb(h[0] + dh, c01(sat), c01(li));
        }
      }
      if (on("sat")) {
        const h = rgb2hsl(c[0], c[1], c[2]);
        let sat = h[1];
        const vb = s.col_vib / 100, st = s.col_sat / 100;
        sat = vb >= 0 ? sat + vb * 0.6 * (1 - sat) * sat * 2 : sat * (1 + vb * 0.6);
        sat = st >= 0 ? sat + st * (1 - sat) * 0.8 : sat * (1 + st);
        c = hsl2rgb(h[0], c01(sat), h[2]);
        if (s.bleach > 0) {
          const l = luma(c), a = s.bleach / 100;
          c = c.map((v) => lerp(v, v < 0.5 ? 2 * v * l : 1 - 2 * (1 - v) * (1 - l), a));
        }
      }
      const gm = s.mix_grade / 100;
      if (gm < 1) c = c.map((v, i) => lerp(pre[i], v, gm));
      if (fxOn) {
        let f = c.slice();
        if (fx.id === "aerochrome") f = hueShift([c[1], c[0], c[2]], (fxP - 50) * 1.2, 1.15);
        else if (fx.id === "daynight") {
          const nc = nightCurves(), k = Math.pow(2, -(0.5 + fxP * 0.025));
          f = c.map((v) => Math.pow(c01(Math.pow(v, 2.2) * k), 1 / 2.2));
          f = hueShift(f, 0, 0.5);
          f = [spline(nc.r)(f[0]), spline(nc.g)(f[1]), spline(nc.b)(f[2])];
        } else if (fx.id === "sabattier") f = c.map(sab);
        else if (fx.id === "inverse") { const l = luma(c); const iv = hueShift(c.map((v) => 1 - v), (fxP - 50) * 3.6); const h = rgb2hsl(iv[0], iv[1], iv[2]); f = hsl2rgb(h[0], h[1], l); }
        else if (fx.id === "antimatter") { const h = rgb2hsl(c[0], c[1], c[2]); f = hsl2rgb(h[0], c01(h[1] * (1 + (fxP - 50) * 0.016)), 1 - luma(c)); }
        else if (fx.id === "negative") f = c.map((v, i) => (1 - v) * negK[i]);
        else if (fx.id === "eclipse") f = c.map(ecl);
        else if (fx.id === "xray") f = hueShift(xmap(luma(c)), (fxP - 50) * 1.8);
        else if (fx.id === "chanflip") f = c.map((v, i) => cfn[i](v));
        else if (fx.id === "drift") f = hueShift(c, (fxP - 50) * 3.6, 1.2);
        else if (fx.id === "thermal") f = hueShift(tmap(luma(c)), (fxP - 50) * 1.8);
        else if (fx.id === "neon") f = hueShift(nmap(luma(c)), (fxP - 50) * 1.8);
        c = c.map((v, i) => lerp(v, f[i], fxA));
      }
      return c.map(c01);
    };
  }

  CR.math = {
    clamp, c01, lerp, smooth, hsv2rgb, rgb2hsl, hsl2rgb, luma, toHex, fromHex, hueVec,
    sample, isIdentity, toneFn, toneCurve, wbFns, wbCurves, wheelFns, wheelCurves, splitLevels,
    hslRanges, rangeWeight, hazeCurve, vigCurve, sabattierCurve, nightCurves, eclipseCurve, chanFlipCurves, NEG_MASK, spline, gradMap, hueShift, pipeline
  };
})(typeof window !== "undefined" ? window : globalThis);
