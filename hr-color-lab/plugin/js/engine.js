/* ======================================================================
   HR COLOR LAB: render engine
   - Smart Source: the image is converted to a Smart Object before
     anything else is added.
   - Non-destructive stack:
       ◆ HR COLOR LAB            (group, above the source)
         ├ FILM    Cinema Bars · Film Grain · Vignette
         ├ FX      surreal color filters
         ├ GRADE   Bleach · Vibrance · Mixer · Split · Wheels · WB · Tone · Exposure
         ├ OPTICS  Dreamy · Anamorphic · Glow · Halation
         └ SCENE   surreal scene filters (mirror, prism…)
       ◉ SOURCE · your image (Smart Object)
   - Every change is diffed against what is already in the document:
     live parameters update the existing layers in place, structural ones
     (blur radius, threshold…) rebuild only their own module.
   - Each change is ONE Photoshop history state. A slider drag is folded
     into a single state. Every history state HR COLOR LAB creates is mapped
     to the panel settings that produced it, so Ctrl+Z, the History panel
     and the panel's own Undo/Redo all keep the sliders in sync.
   ====================================================================== */
(function () {
  "use strict";
  const CR = window.CR;
  const P = CR.ps, M = CR.math;
  const { clone } = CR;

  const ROOT = "◆ HR COLOR LAB";
  const SRC_TAG = "◉ SOURCE";
  const SUBS = ["FILM", "FX", "GRADE", "OPTICS", "SCENE"];
  const ORDER = {
    FILM: ["letterbox", "grain", "vignette"],
    FX: ["fxColor"],
    GRADE: ["bleach", "vib", "hsl", "split", "wheels", "wb", "tone", "exposure"],
    OPTICS: ["dreamy", "anamorphic", "glow", "halation"],
    SCENE: ["fxScene"]
  };
  CR.ROOT = ROOT;
  CR.SRC_TAG = SRC_TAG;

  const J = (o) => JSON.stringify(o);
  const pick = (s, keys) => J(keys.map((k) => s[k]));
  const rgb255 = (c) => c.map((v) => Math.round(M.c01(v) * 255));
  const hsv255 = (h, s) => rgb255(M.hsv2rgb(h, s, 1));
  const fxOf = (s) => CR.fxById(s.fx_id);
  const sceneSig = (s) => { const f = fxOf(s); return f && f.kind === "scene" ? J([f.id, s.fx_p, s.on_fx !== false]) : ""; };

  /* ---------- helpers used by module builders ---------- */
  async function adj(X, type, name) {
    await P.select(X.src);
    const l = await P.adjMake(type);
    l.name = name;
    return l;
  }
  const curvesType = { _obj: "curves", presetKind: P.presetDefault };
  const hueSatType = { _obj: "hueSaturation", presetKind: P.presetDefault, colorize: false };
  const inner = (g, name) => P.childNamed(g, name);

  /* the scene, flattened (source + surreal scene filters), copied for each optic */
  async function sceneBase(X, name) {
    if (!X.scene) {
      await P.select(X.src);
      let base = await P.duplicate(X.src, "cr · scene");
      const sub = X.root && P.childNamed(X.root, "SCENE");
      if (sub && P.kids(sub).length && sub.visible) {
        const sd = await P.duplicate(sub, "cr · scene fx");
        await P.place(sd, base, "PLACEBEFORE");
        const g = await P.groupOf([sd, base], "cr · scene tmp");
        await P.select(g);
        await P.bp({ _obj: "mergeLayersNew" });
        base = P.active();
        base.name = "cr · scene";
      } else {
        await P.rasterize(base);
      }
      base.visible = false;
      X.scene = base;
    }
    const c = await P.duplicate(X.scene, name);
    c.visible = true;
    await P.select(c);
    return c;
  }
  /* bright-pass + blur + tint, the common recipe of halation, glow and streaks */
  async function lightGroup(X, title, base, tint, mode) {
    await P.select(base);
    const t = await P.makeSolid(tint);
    t.name = title + " · color";
    await P.blend(t, "multiply");
    const g = await P.groupOf([t, base], title);
    await P.blend(g, mode || "screen");
    return g;
  }

  /* ---------- modules (processed in this order: scene first, film last) ---------- */
  const MOD = [];
  function mod(o) { MOD.push(Object.assign({ sig: () => "", nodeName: () => o.name, match: (n) => n === o.name }, o)); }

  /* SCENE: surreal filters that change the image itself */
  mod({
    id: "fxScene", sub: "SCENE", section: "fx", name: "Surreal scene",
    nodeName: (s) => "Surreal · " + fxOf(s).name, match: (n) => n.indexOf("Surreal · ") === 0,
    active: (s) => { const f = fxOf(s); return !!f && f.kind === "scene"; },
    sig: (s) => J([s.fx_id, s.fx_p]),
    live: (s) => J([s.fx_amt]),
    async create(s, X) {
      const f = fxOf(s), p = s.fx_p, W = P.W(), H = P.H();
      const out = [];
      if (f.id === "prism") {
        const d = Math.max(2, Math.round((0.002 + p * 0.00025) * W));
        for (const [ch, dx] of [["red", -d], ["blue", d]]) {
          const l = await P.duplicate(X.src, "Prism · " + ch);
          try { await P.restrictChannel(l, ch); }
          catch (e) {
            await P.rasterize(l);
            await P.select(l); await P.selectAll();
            await P.fill(ch === "red" ? [255, 0, 0] : [0, 0, 255], "multiply"); await P.deselect();
            await P.blend(l, "screen");
          }
          await l.translate(dx, 0);
          out.push(l);
        }
      } else if (f.id === "mirror") {
        const x0 = Math.round(W * (0.3 + p * 0.004));
        const l = await P.duplicate(X.src, "Mirror · fold");
        await P.flipH(l);
        const b = l.bounds;
        await l.translate(2 * x0 - (Number(b.left) + Number(b.right)), 0);
        await P.select(l);
        await P.selRect(x0, 0, W, H);
        await P.maskFromSelection();
        await P.deselect();
        out.push(l);
      } else if (f.id === "ghost") {
        const l = await P.duplicate(X.src, "Ghost · echo");
        const k = 110 + p * 0.5;
        await l.scale(k, k, P.constants.AnchorPosition.MIDDLECENTER);
        await P.select(l);
        await P.F.gaussian(2 * P.SF());
        await P.blend(l, "screen");
        out.push(l);
      } else if (f.id === "liquid") {
        const l = await P.duplicate(X.src, "Liquid · ripple");
        await P.select(l);
        await P.F.ripple(120 + p * 6, "large");
        out.push(l);
      }
      return P.groupOf(out.reverse(), "Surreal · " + f.name);
    },
    async update(g, s) { P.opacity(g, s.fx_amt); }
  });

  /* OPTICS */
  mod({
    id: "halation", sub: "OPTICS", section: "halation", name: "Halation", scene: true,
    active: (s) => s.hal_amt > 0,
    sig: (s) => pick(s, ["hal_radius", "hal_thr"]),
    live: (s) => pick(s, ["hal_amt", "hal_hue", "hal_sat"]),
    async create(s, X) {
      const b = await sceneBase(X, "Halation · light");
      await P.F.levels(140 + s.hal_thr * 1.1, 255);
      await P.F.gaussian((3 + s.hal_radius * 0.5) * P.SF());
      return lightGroup(X, "Halation", b, hsv255(s.hal_hue, s.hal_sat / 100));
    },
    async update(g, s) {
      P.opacity(g, s.hal_amt);
      const t = inner(g, "Halation · color");
      if (t) await P.setSolid(t, hsv255(s.hal_hue, s.hal_sat / 100));
    }
  });
  const glowTint = (w) => (w >= 0 ? hsv255(36, (w / 100) * 0.55) : hsv255(210, (-w / 100) * 0.55));
  mod({
    id: "glow", sub: "OPTICS", section: "glow", name: "Glow & Bloom", scene: true,
    active: (s) => s.glow_amt > 0,
    sig: (s) => pick(s, ["glow_radius", "glow_thr"]),
    live: (s) => pick(s, ["glow_amt", "glow_warm"]),
    async create(s, X) {
      const b = await sceneBase(X, "Glow · light");
      await P.F.levels(130 + s.glow_thr * 1.15, 255);
      await P.F.gaussian((6 + s.glow_radius * 1.6) * P.SF());
      return lightGroup(X, "Glow & Bloom", b, glowTint(s.glow_warm));
    },
    async update(g, s) {
      P.opacity(g, s.glow_amt);
      const t = inner(g, "Glow & Bloom · color");
      if (t) await P.setSolid(t, glowTint(s.glow_warm));
    }
  });
  mod({
    id: "anamorphic", sub: "OPTICS", section: "anamorphic", name: "Anamorphic Streak", scene: true,
    active: (s) => s.ana_amt > 0,
    sig: (s) => pick(s, ["ana_len", "ana_thr"]),
    live: (s) => pick(s, ["ana_amt", "ana_hue"]),
    async create(s, X) {
      const b = await sceneBase(X, "Anamorphic · streak");
      const L = Math.min(2000, (60 + s.ana_len * 7) * P.SF());
      await P.F.levels(170 + s.ana_thr * 0.8, 255);
      await P.F.motion(0, L);
      await P.F.levels(0, 90);
      await P.F.motion(0, L * 0.6);
      return lightGroup(X, "Anamorphic Streak", b, hsv255(s.ana_hue, 0.8));
    },
    async update(g, s) {
      P.opacity(g, s.ana_amt);
      const t = inner(g, "Anamorphic Streak · color");
      if (t) await P.setSolid(t, hsv255(s.ana_hue, 0.8));
    }
  });
  const DREAM_BLEND = { mist: "screen", black: "lighten", orton: "softLight", velvet: "overlay" };
  mod({
    id: "dreamy", sub: "OPTICS", section: "dreamy", name: "Dreamy Diffusion", scene: true,
    active: (s) => s.dream_amt > 0,
    sig: (s) => pick(s, ["dream_soft"]),
    live: (s) => pick(s, ["dream_amt", "dream_haze", "dream_mode"]),
    async create(s, X) {
      const b = await sceneBase(X, "Dreamy · diffusion");
      await P.F.gaussian((4 + s.dream_soft * 0.9) * P.SF());
      const h = await P.adjMake(curvesType);
      h.name = "Dreamy · haze";
      return P.groupOf([h, b], "Dreamy Diffusion");
    },
    async update(g, s) {
      P.opacity(g, s.dream_amt);
      await P.blend(g, DREAM_BLEND[s.dream_mode] || "screen");
      const h = inner(g, "Dreamy · haze");
      if (h) await P.setCurves(h, { c: M.hazeCurve(s.dream_haze) });
    }
  });

  /* GRADE (bottom to top) */
  mod({
    id: "exposure", sub: "GRADE", section: "tone", name: "Exposure",
    active: (s) => s.exp_ev !== 0,
    live: (s) => J(s.exp_ev),
    create: (s, X) => adj(X, { _obj: "exposure", presetKind: P.presetDefault, exposure: 0, offset: 0, gammaCorrection: 1 }, "Exposure"),
    async update(l, s) {
      await P.select(l);
      await P.adjSet({ _obj: "exposure", presetKind: P.presetCustom, exposure: Math.round(s.exp_ev * 100) / 100, offset: 0, gammaCorrection: 1 });
    }
  });
  mod({
    id: "tone", sub: "GRADE", section: "tone", name: "Tone Curve",
    active: (s) => !M.isIdentity(M.toneCurve(s)),
    live: (s) => J(M.toneCurve(s)),
    create: (s, X) => adj(X, curvesType, "Tone Curve"),
    update: (l, s) => P.setCurves(l, { c: M.toneCurve(s) })
  });
  const rgbIdentity = (c) => M.isIdentity(c.r) && M.isIdentity(c.g) && M.isIdentity(c.b);
  mod({
    id: "wb", sub: "GRADE", section: "wb", name: "White Balance",
    active: (s) => !rgbIdentity(M.wbCurves(s)),
    live: (s) => J(M.wbCurves(s)),
    create: (s, X) => adj(X, curvesType, "White Balance"),
    update: (l, s) => P.setCurves(l, M.wbCurves(s))
  });
  mod({
    id: "wheels", sub: "GRADE", section: "wheels", name: "Color Wheels",
    active: (s) => !rgbIdentity(M.wheelCurves(s)),
    live: (s) => J(M.wheelCurves(s)),
    create: (s, X) => adj(X, curvesType, "Color Wheels"),
    update: (l, s) => P.setCurves(l, M.wheelCurves(s))
  });
  const zero3 = [0, 0, 0];
  mod({
    id: "split", sub: "GRADE", section: "split", name: "Split Toning",
    active: (s) => { const v = M.splitLevels(s); return v.sh.some((x) => x) || v.hl.some((x) => x); },
    live: (s) => J(M.splitLevels(s)),
    create: (s, X) => adj(X, { _obj: "colorBalance", shadowLevels: zero3, midtoneLevels: zero3, highlightLevels: zero3, preserveLuminosity: true }, "Split Toning"),
    async update(l, s) {
      const v = M.splitLevels(s);
      await P.select(l);
      await P.adjSet({ _obj: "colorBalance", shadowLevels: v.sh, midtoneLevels: zero3, highlightLevels: v.hl, preserveLuminosity: true });
    }
  });
  mod({
    id: "hsl", sub: "GRADE", section: "hsl", name: "Color Mixer",
    active: (s) => M.hslRanges(s).some((r) => r.hue || r.saturation || r.lightness),
    live: (s) => J(M.hslRanges(s)),
    create: (s, X) => adj(X, hueSatType, "Color Mixer"),
    update: (l, s) => P.setHueSat(l, {}, M.hslRanges(s))
  });
  mod({
    id: "vib", sub: "GRADE", section: "sat", name: "Vibrance",
    active: (s) => s.col_vib !== 0 || s.col_sat !== 0,
    live: (s) => pick(s, ["col_vib", "col_sat"]),
    create: (s, X) => adj(X, { _obj: "vibrance", vibrance: 0, saturation: 0 }, "Vibrance"),
    async update(l, s) {
      await P.select(l);
      await P.adjSet({ _obj: "vibrance", vibrance: Math.round(s.col_vib), saturation: Math.round(s.col_sat) });
    }
  });
  mod({
    id: "bleach", sub: "GRADE", section: "sat", name: "Bleach Bypass",
    active: (s) => s.bleach > 0,
    live: (s) => J(s.bleach),
    async create(s, X) {
      const l = await adj(X, hueSatType, "Bleach Bypass");
      await P.setHueSat(l, { s: -100 });
      await P.blend(l, "overlay");
      return l;
    },
    async update(l, s) { P.opacity(l, s.bleach); }
  });

  /* FX: surreal color filters */
  async function fxColorBuild(s, X) {
    const f = fxOf(s), parts = [];
    const push = (l, name) => { l.name = name; parts.unshift(l); return l; };
    await P.select(X.src);
    if (f.id === "aerochrome") {
      const ch = (r, g, b) => ({ _obj: "channelMatrix", red: P.pct(r), grain: P.pct(g), blue: P.pct(b), constant: P.pct(0) });
      const mx = await P.adjMake({ _obj: "channelMixer", presetKind: P.presetDefault, monochromatic: false });
      push(mx, "Aerochrome · swap");
      try {
        await P.select(mx);
        await P.adjSet({ _obj: "channelMixer", presetKind: P.presetCustom, monochromatic: false, red: ch(0, 100, 0), grain: ch(100, 0, 0), blue: ch(0, 0, 100) });
      } catch (e) {
        // older Photoshop: emulate the red/green swap with a hue rotation
        await mx.delete();
        parts.shift();
        await P.select(X.src);
        const alt = push(await P.adjMake(hueSatType), "Aerochrome · swap");
        await P.setHueSat(alt, { h: -100, s: 35 });
      }
      push(await P.adjMake(hueSatType), "Aerochrome · hue");
    } else if (f.id === "daynight") {
      push(await P.adjMake({ _obj: "exposure", presetKind: P.presetDefault, exposure: 0, offset: 0, gammaCorrection: 1 }), "Night · exposure");
      const cv = push(await P.adjMake(curvesType), "Night · moonlight");
      await P.setCurves(cv, M.nightCurves());
      const hs = push(await P.adjMake(hueSatType), "Night · desaturate");
      await P.setHueSat(hs, { s: -50 });
    } else if (f.id === "sabattier") {
      push(await P.adjMake(curvesType), "Sabattier · curve");
    } else if (f.id === "inverse") {
      const iv = push(await P.adjMake({ _obj: "invert" }), "Inverse · invert");
      await P.blend(iv, "color");
      push(await P.adjMake(hueSatType), "Inverse · hue");
    } else if (f.id === "antimatter") {
      const iv = push(await P.adjMake({ _obj: "invert" }), "Antimatter · invert");
      await P.blend(iv, "luminosity");
      push(await P.adjMake(hueSatType), "Antimatter · charge");
    } else if (f.id === "negative") {
      push(await P.adjMake({ _obj: "invert" }), "Negative · invert");
      const m = push(await P.makeSolid(M.NEG_MASK), "Negative · mask");
      await P.blend(m, "multiply");
    } else if (f.id === "eclipse") {
      push(await P.adjMake(curvesType), "Eclipse · curve");
    } else if (f.id === "chanflip") {
      push(await P.adjMake(curvesType), "Channel Flip · curves");
    } else if (f.id === "drift") {
      push(await P.adjMake(hueSatType), "Drift · hue");
    } else if (f.id === "thermal" || f.id === "neon" || f.id === "xray") {
      push(await P.gradientMap(CR.GRADMAPS[f.id]), f.name + " · map");
      push(await P.adjMake(hueSatType), f.name + " · hue");
    }
    return P.groupOf(parts, "Surreal · " + f.name);
  }
  mod({
    id: "fxColor", sub: "FX", section: "fx", name: "Surreal color",
    nodeName: (s) => "Surreal · " + fxOf(s).name, match: (n) => n.indexOf("Surreal · ") === 0,
    active: (s) => { const f = fxOf(s); return !!f && f.kind === "color"; },
    sig: (s) => J(s.fx_id),
    live: (s) => pick(s, ["fx_amt", "fx_p"]),
    create: fxColorBuild,
    async update(g, s) {
      P.opacity(g, s.fx_amt);
      const f = fxOf(s), p = s.fx_p;
      const find = (suffix) => P.kids(g).find((l) => l.name.slice(-suffix.length) === suffix);
      if (f.id === "aerochrome") await P.setHueSat(find("· hue"), { h: (p - 50) * 1.2, s: 15 });
      else if (f.id === "daynight") {
        await P.select(find("· exposure"));
        await P.adjSet({ _obj: "exposure", presetKind: P.presetCustom, exposure: -Math.round((0.5 + p * 0.025) * 100) / 100, offset: 0, gammaCorrection: 1 });
      } else if (f.id === "sabattier") await P.setCurves(find("· curve"), { c: M.sabattierCurve(p) });
      else if (f.id === "inverse") await P.setHueSat(find("· hue"), { h: (p - 50) * 3.6 });
      else if (f.id === "antimatter") await P.setHueSat(find("· charge"), { s: (p - 50) * 1.6 });
      else if (f.id === "negative") P.opacity(find("· mask"), p);
      else if (f.id === "eclipse") await P.setCurves(find("· curve"), { c: M.eclipseCurve(p) });
      else if (f.id === "chanflip") await P.setCurves(find("· curves"), M.chanFlipCurves(p));
      else if (f.id === "drift") await P.setHueSat(find("· hue"), { h: (p - 50) * 3.6, s: 20 });
      else if (f.id === "thermal" || f.id === "neon" || f.id === "xray") await P.setHueSat(find("· hue"), { h: (p - 50) * 1.8 });
    }
  });

  /* FILM */
  mod({
    id: "vignette", sub: "FILM", section: "vignette", name: "Vignette",
    active: (s) => s.vig_amt !== 0,
    sig: (s) => pick(s, ["vig_size", "vig_feather", "vig_round"]),
    live: (s) => J(s.vig_amt),
    async create(s, X) {
      const W = P.W(), H = P.H(), m = Math.min(W, H), r = s.vig_round / 100;
      const k = 1.3 - s.vig_size * 0.006;
      const rx = M.lerp(W / 2, m / 2, r) * k, ry = M.lerp(H / 2, m / 2, r) * k;
      await P.selEllipse(W / 2 - rx, H / 2 - ry, W / 2 + rx, H / 2 + ry);
      await P.invertSel();
      await P.feather((0.04 + s.vig_feather * 0.0035) * m);
      const l = await adj(X, curvesType, "Vignette");
      await P.deselect();
      return l;
    },
    update: (l, s) => P.setCurves(l, { c: M.vigCurve(s.vig_amt) })
  });
  mod({
    id: "grain", sub: "FILM", section: "grain", name: "Film Grain",
    active: (s) => s.grain_amt > 0,
    sig: (s) => pick(s, ["grain_size", "grain_rough"]),
    live: (s) => pick(s, ["grain_amt", "grain_chroma", "grain_shadow", "grain_hl"]),
    async create(s, X) {
      await P.select(X.src);
      const base = await P.newLayer("Grain · emulsion");
      await P.selectAll();
      await P.fill([128, 128, 128]);
      await P.deselect();
      await P.F.noise(6 + s.grain_rough * 0.34, false);
      const sigma = (0.25 + s.grain_size * 0.028) * P.SF();
      if (sigma >= 0.3) {
        await P.F.gaussian(sigma);
        const k = 127 / (1 + sigma * 2.2);
        await P.F.levels(128 - k, 128 + k);
      }
      const hs = await P.adjMake(hueSatType);
      hs.name = "Grain · color";
      const g = await P.groupOf([hs, base], "Film Grain");
      await P.blend(g, "overlay");
      return g;
    },
    async update(g, s) {
      P.opacity(g, s.grain_amt);
      const hs = inner(g, "Grain · color");
      if (hs) await P.setHueSat(hs, { s: -100 + s.grain_chroma });
      const bMin = s.grain_shadow * 0.5, wMax = 255 - s.grain_hl * 0.9;
      await P.soft(() => P.blendIf(g, { bMin, bMax: Math.min(250, bMin + (s.grain_shadow ? 30 + s.grain_shadow * 0.6 : 0)), wMin: Math.max(bMin + 2, wMax - (s.grain_hl ? 40 + s.grain_hl * 0.6 : 0)), wMax }), "blend if");
    }
  });
  mod({
    id: "letterbox", sub: "FILM", section: "letterbox", name: "Cinema Bars",
    active: (s) => s.lb_aspect !== "off",
    sig: (s) => J(s.lb_aspect),
    live: (s) => J(s.lb_op),
    async create(s, X) {
      const W = P.W(), H = P.H(), a = Number(s.lb_aspect);
      let box;
      if (W / a < H - 1) { const b = Math.round((H - W / a) / 2); box = [0, b, W, H - b]; }
      else if (H * a < W - 1) { const b = Math.round((W - H * a) / 2); box = [b, 0, W - b, H]; }
      else throw new Error("This image is already " + s.lb_aspect + ":1, so it needs no bars.");
      await P.selRect(box[0], box[1], box[2], box[3]);
      await P.invertSel();
      await P.select(X.src);
      const l = await P.makeSolid([0, 0, 0]);
      l.name = "Cinema Bars";
      await P.deselect();
      return l;
    },
    async update(l, s) { P.opacity(l, s.lb_op); }
  });

  CR.MODULES = MOD;
  const byOrder = {};
  for (const sub of SUBS) ORDER[sub].forEach((id, i) => (byOrder[id] = i));

  /* ---------- finding things ---------- */
  const findRoot = () => P.findDeep((l) => P.isGroup(l) && l.name === ROOT);
  const findSub = (root, name) => (root ? P.kids(root).find((l) => P.isGroup(l) && l.name === name) || null : null);
  function findNode(root, m) {
    const sub = findSub(root, m.sub);
    return sub ? P.kids(sub).find((l) => m.match(l.name)) || null : null;
  }
  const modOfNode = (sub, l) => MOD.find((m) => m.sub === sub && m.match(l.name));

  async function placeAmong(node, parent, order, keyOf) {
    const idx = order.indexOf(keyOf(node));
    const ch = P.kids(parent).filter((l) => l.id !== node.id);
    for (let i = idx - 1; i >= 0; i--) { const s = ch.find((l) => keyOf(l) === order[i]); if (s) return P.place(node, s, "PLACEAFTER"); }
    for (let i = idx + 1; i < order.length; i++) { const s = ch.find((l) => keyOf(l) === order[i]); if (s) return P.place(node, s, "PLACEBEFORE"); }
    if (ch.length) return P.place(node, ch[ch.length - 1], "PLACEAFTER");
    return P.place(node, parent, "PLACEINSIDE");
  }
  async function ensureSub(X, name) {
    let g = findSub(X.root, name);
    if (g) return g;
    await P.select(X.src);
    g = await P.newGroup(name);
    await placeAmong(g, X.root, SUBS, (l) => l.name);
    return g;
  }
  async function placeNode(X, m, node) {
    const sub = await ensureSub(X, m.sub);
    await placeAmong(node, sub, ORDER[m.sub], (l) => { const mm = modOfNode(m.sub, l); return mm ? mm.id : null; });
  }

  /* ---------- the Smart Source ---------- */
  const usable = (l) => P.isSmart(l) || P.isPixel(l) || P.isGroup(l) || P.isText(l);
  function findSource(r) {
    let src = r && r.sourceId != null ? P.byId(r.sourceId) : null;
    if (src && P.isSmart(src)) return src;
    return P.findDeep((l) => P.isSmart(l) && String(l.name).indexOf(SRC_TAG) === 0);
  }
  function checkDoc() {
    const d = P.doc();
    const mode = String(d.mode || "rgb").toLowerCase();
    if (mode.indexOf("rgb") < 0) throw new Error("HR COLOR LAB grades RGB images. Choose Image › Mode › RGB Color first.");
    if (String(d.bitsPerChannel || "").indexOf("32") >= 0) throw new Error("32-bit images aren't supported. Choose Image › Mode › 16 Bits/Channel first.");
  }
  async function ensureSource(X) {
    let src = findSource(X.r);
    if (!src) {
      checkDoc();
      const d = P.doc(), root = findRoot();
      const ours = (l) => root && (l.id === root.id || P.inside(l, root));
      let cand = Array.from(d.activeLayers || []).filter((l) => !ours(l) && usable(l));
      if (!cand.length) {
        const tops = Array.from(d.layers).filter((l) => !ours(l));
        if (tops.length === 1 && usable(tops[0])) cand = [tops[0]];
      }
      if (!cand.length) throw new Error("Select the photo layer you want to grade, then try again.");
      const first = String(cand[0].name);
      if (cand.length === 1 && P.isSmart(cand[0])) src = cand[0];
      else {
        await P.selectMany(cand);
        await P.F.toSmart();
        src = P.active();
        X.converted = true;
      }
      src.name = SRC_TAG + " · " + (cand[0].isBackgroundLayer || first === "Background" ? "Image" : first.replace(/^◉ SOURCE · /, ""));
      X.madeSource = true;
      if (root) await P.place(root, src, "PLACEBEFORE");
    }
    X.r.sourceId = src.id;
    return src;
  }

  /* ---------- plan: what has to change in the document ---------- */
  function makePlan(prev, next) {
    const root = findRoot();
    const A = [];
    for (const m of MOD) {
      const on = m.active(next);
      const node = root ? findNode(root, m) : null;
      if (!on) { if (node) A.push({ t: "del", m }); continue; }
      const vis = next["on_" + m.section] !== false;
      const rebuild = !node || !m.active(prev) || m.sig(prev) !== m.sig(next) || (m.scene && sceneSig(prev) !== sceneSig(next));
      if (rebuild) { A.push({ t: "build", m, vis }); continue; }
      if (m.live(prev) !== m.live(next)) A.push({ t: "upd", m });
      if (node.visible !== vis) A.push({ t: "vis", m, vis });
    }
    const grade = findSub(root, "GRADE");
    const gradeLive = MOD.some((m) => m.sub === "GRADE" && m.active(next));
    if (gradeLive && (A.some((a) => a.t === "build" && a.m.sub === "GRADE") || (grade && Math.round(grade.opacity) !== Math.round(next.mix_grade))))
      A.push({ t: "mix" });
    const liveOnly = A.every((a) => a.t === "upd" || a.t === "vis" || a.t === "mix");
    return { A, empty: !A.length, liveOnly, showRoot: !!(root && !root.visible && A.length) };
  }

  async function execute(plan, next, X) {
    await P.soft(P.deselect);
    const d = P.doc();
    const keepSel = Array.from(d.activeLayers || []).map((l) => l.id);
    X.root = findRoot();
    if (plan.A.some((a) => a.t === "build")) {
      X.src = await ensureSource(X);
      if (!X.root) {
        await P.select(X.src);
        X.root = await P.newGroup(ROOT);
        await P.labelColor(X.root, "violet");
      }
    }
    if (X.root && plan.showRoot) X.root.visible = true;
    let n = 0;
    for (const a of plan.A) {
      CR.progress && CR.progress(n++ / plan.A.length);
      const m = a.m;
      if (a.t === "del") { const node = findNode(X.root, m); if (node) await node.delete(); }
      else if (a.t === "build") {
        const old = findNode(X.root, m);
        if (old) await old.delete();
        const node = await m.create(next, X);
        node.name = m.nodeName(next);
        await placeNode(X, m, node);
        await m.update(node, next, X);
        node.visible = a.vis;
      } else if (a.t === "upd") await m.update(findNode(X.root, m), next, X);
      else if (a.t === "vis") findNode(X.root, m).visible = a.vis;
      else if (a.t === "mix") { const g = findSub(X.root, "GRADE"); if (g) P.opacity(g, next.mix_grade); }
    }
    if (X.scene) await X.scene.delete();
    /* tidy: no empty groups left behind */
    if (X.root) {
      for (const g of P.kids(X.root)) if (P.isGroup(g) && !P.kids(g).length) await g.delete();
      if (!P.kids(X.root).length) { await X.root.delete(); X.root = null; }
    }
    await P.soft(P.deselect);
    const back = keepSel.map((id) => P.byId(id)).filter((l) => l && !(X.root && P.inside(l, X.root)));
    if (back.length) await P.soft(() => P.selectMany(back));
    else if (X.src) await P.soft(() => P.select(X.src));
  }

  /* ---------- per-document records ---------- */
  const RECS = new Map();
  const SAVE = "hrcolorlab.doc:";
  const saveKey = (d, root) => SAVE + d.title + ":" + root.id;
  function rec(d) {
    let r = RECS.get(d.id);
    if (r) return r;
    r = { id: d.id, S: clone(CR.DEFAULTS), applied: null, base: null, hist: new Map(), lastHs: null, sourceId: null, unknown: false };
    const root = findRoot();
    if (!root) r.applied = clone(CR.DEFAULTS);
    else {
      let saved = null;
      try { saved = JSON.parse(localStorage.getItem(saveKey(d, root)) || "null"); } catch (e) {}
      if (saved) { r.applied = CR.sanitize(saved); r.S = clone(r.applied); }
      else r.unknown = true;
    }
    r.base = r.applied ? clone(r.applied) : null;
    const src = findSource(null);
    if (src) r.sourceId = src.id;
    try { r.lastHs = d.activeHistoryState.id; if (r.applied) r.hist.set(r.lastHs, clone(r.applied)); } catch (e) {}
    RECS.set(d.id, r);
    return r;
  }
  function persist(d, r) {
    try {
      const root = findRoot();
      if (root) localStorage.setItem(saveKey(d, root), J(r.applied));
    } catch (e) {}
  }
  /* follow Photoshop's history: Ctrl+Z, the History panel, our Undo/Redo */
  function historySync(d, r, toUI) {
    let hs = null;
    try { hs = d.activeHistoryState; } catch (e) {}
    if (!hs || hs.id === r.lastHs) return false;
    r.lastHs = hs.id;
    let snap = r.hist.get(hs.id);
    if (snap === undefined) {
      let list = [];
      try { list = Array.from(d.historyStates || []); } catch (e) {}
      const i = list.findIndex((x) => x.id === hs.id);
      for (let j = i - 1; j >= 0 && snap === undefined; j--) if (r.hist.has(list[j].id)) snap = r.hist.get(list[j].id);
      if (snap === undefined && r.hist.size) snap = r.base; // before HR COLOR LAB's first change
    }
    if (snap === undefined) return false;
    const before = J(r.applied);
    r.applied = snap ? clone(snap) : null;
    if (toUI) r.S = clone(snap || CR.DEFAULTS);
    return toUI || J(r.applied) !== before;
  }

  /* ---------- commit queue: one modal job at a time, latest settings win ---------- */
  let pending = null, running = false, idleWaiters = [];
  const listeners = [];
  const emit = (what) => listeners.forEach((f) => { try { f(what); } catch (e) { console.error(e); } });
  CR.busy = () => running || !!pending;

  function friendly(e) {
    const m = String((e && e.message) || e);
    if (/modal/i.test(m)) return "Photoshop is busy. Close any open dialog or commit the current edit, then try again.";
    return m;
  }
  async function modal(label, fn) {
    return P.core.executeAsModal(fn, { commandName: "HR COLOR LAB: " + label });
  }

  function current() {
    const d = P.app.activeDocument;
    return d ? { d, r: rec(d) } : null;
  }
  function request(label, gesture) {
    const c = current();
    if (!c) { emit({ type: "toast", msg: "Open an image first.", err: true }); return; }
    pending = { label, gesture: gesture || null, state: clone(c.r.S), docId: c.d.id };
    if (!running) pump();
  }
  async function pump() {
    running = true;
    emit({ type: "busy", on: true });
    try {
      while (pending) {
        const job = pending;
        pending = null;
        await runJob(job);
      }
    } finally {
      running = false;
      emit({ type: "busy", on: false });
      emit({ type: "refresh" });
      const w = idleWaiters; idleWaiters = [];
      w.forEach((f) => f());
    }
  }
  CR.whenIdle = () => (running || pending ? new Promise((res) => idleWaiters.push(res)) : Promise.resolve());

  async function runJob(job) {
    const c = current();
    if (!c || c.d.id !== job.docId) return;
    const { d, r } = c;
    const label = job.label;
    const X = { r };
    try {
      await modal(label, async (ctx) => {
        historySync(d, r, false);
        const g = job.gesture;
        if (g && g.hsId != null && g.liveOnly && d.activeHistoryState.id === g.hsId) {
          await P.bp({ _obj: "select", _target: [{ _ref: "historyState", _enum: "ordinal", _value: "previous" }] });
          historySync(d, r, false);
          g.hsId = null;
        }
        let prev = r.applied;
        const archive = !prev && !!findRoot();
        if (!prev) prev = clone(CR.DEFAULTS);
        const plan = archive ? { A: [], empty: false, liveOnly: false } : makePlan(prev, job.state);
        const before = d.activeHistoryState.id;
        if (!r.hist.has(before)) r.hist.set(before, r.applied ? clone(r.applied) : null);
        if (plan.empty) {
          r.applied = clone(job.state);
          r.hist.set(before, clone(job.state));
          return;
        }
        CR.progress = (v) => { try { ctx.reportProgress({ value: Math.max(0, Math.min(1, v)), commandName: "HR COLOR LAB: " + label }); } catch (e) {} emit({ type: "progress", v }); };
        const hc = ctx.hostControl;
        const sid = await hc.suspendHistory({ documentID: d.id, name: "HR COLOR LAB: " + label });
        let err = null;
        try {
          if (archive) {
            const old = findRoot();
            old.name = "HR COLOR LAB · archived";
            old.visible = false;
            r.unknown = false;
            await execute(makePlan(prev, job.state), job.state, X);
          } else await execute(plan, job.state, X);
        } catch (e) { err = e; }
        await P.soft(P.deselect);
        await hc.resumeHistory(sid, !err);
        if (err) throw err;
        const after = d.activeHistoryState.id;
        r.applied = clone(job.state);
        r.hist.set(after, clone(job.state));
        r.lastHs = after;
        if (g) { g.hsId = after !== before ? after : null; g.liveOnly = plan.liveOnly; }
        if (r.hist.size > 400) r.hist.delete(r.hist.keys().next().value);
        persist(d, r);
      });
      if (X.converted) emit({ type: "toast", msg: "Your image is now a Smart Object (◉ SOURCE). Everything else stacks above it." });
    } catch (e) {
      console.error(e);
      pending = null;
      try { historySync(d, r, false); } catch (x) {}
      r.S = clone(r.applied || CR.DEFAULTS);
      emit({ type: "load" });
      emit({ type: "toast", msg: label + ": " + friendly(e), err: true });
    } finally {
      CR.progress = null;
    }
  }

  /* ---------- one-off commands ---------- */
  async function command(label, fn, withHistory) {
    await CR.whenIdle();
    const c = current();
    if (!c) { emit({ type: "toast", msg: "Open an image first.", err: true }); return false; }
    running = true;
    emit({ type: "busy", on: true });
    try {
      await modal(label, async (ctx) => {
        if (!withHistory) return fn(c.d, c.r);
        historySync(c.d, c.r, false);
        const before = c.d.activeHistoryState.id;
        if (!c.r.hist.has(before)) c.r.hist.set(before, c.r.applied ? clone(c.r.applied) : null);
        const sid = await ctx.hostControl.suspendHistory({ documentID: c.d.id, name: "HR COLOR LAB: " + label });
        let err = null;
        try { await fn(c.d, c.r); } catch (e) { err = e; }
        await ctx.hostControl.resumeHistory(sid, !err);
        if (err) throw err;
        c.r.lastHs = c.d.activeHistoryState.id;
        c.r.hist.set(c.r.lastHs, c.r.applied ? clone(c.r.applied) : null);
      });
      return true;
    } catch (e) {
      console.error(e);
      emit({ type: "toast", msg: label + ": " + friendly(e), err: true });
      return false;
    } finally {
      running = false;
      emit({ type: "busy", on: false });
      onPsChange(true);
    }
  }
  const stepHistory = (dir) => command(dir === "previous" ? "Undo" : "Redo", async (d, r) => {
    await P.bp({ _obj: "select", _target: [{ _ref: "historyState", _enum: "ordinal", _value: dir }] });
  });
  const prepare = () => command("Smart Source", async (d, r) => {
    if (findSource(r)) throw new Error("Your Smart Source is already set up.");
    await ensureSource({ r });
  }, true);
  const toggleBefore = () => command("Before / After", async () => {
    const root = findRoot();
    if (!root) throw new Error("There is no grade yet. Move a slider or pick a look first.");
    root.visible = !root.visible;
  }, true);
  const editSource = () => command("Edit Source", async (d, r) => {
    const src = findSource(r);
    if (!src) throw new Error("There is no Smart Source yet.");
    await P.select(src);
    await P.bp({ _obj: "placedLayerEditContents" });
  });
  const stamp = () => command("Stamp Final", async () => {
    const root = findRoot();
    if (!root) throw new Error("There is no grade yet.");
    await P.select(root);
    const tmp = await P.newLayer("cr · stamp");
    await P.bp({ _obj: "mergeVisible", duplicate: true });
    const res = P.active();
    if (res.id !== tmp.id) await P.soft(() => tmp.delete());
    res.name = "HR COLOR LAB · Final Stamp";
    await P.place(res, root, "PLACEBEFORE");
  }, true);

  /* ---------- Auto White Balance: analyse the source, return Temperature / Tint ----------
     Read-only (no history state). The UI then sets the sliders and commits them
     as one normal, undoable change. */
  async function analyzeWB(amount) {
    await CR.whenIdle();
    const c = current();
    if (!c) throw new Error("Open an image first.");
    running = true;
    emit({ type: "busy", on: true });
    try {
      return await modal("Analyze White Balance", async () => {
        checkDoc();
        const src = findSource(c.r), root = findRoot();
        let id = src ? src.id : null;
        if (!src) {
          // not converted yet: read the layer that will become the source, else the whole image
          const ours = (l) => root && (l.id === root.id || P.inside(l, root));
          const sel = Array.from(c.d.activeLayers || []).filter((l) => !ours(l) && (P.isPixel(l) || P.isSmart(l)));
          if (sel.length === 1) id = sel[0].id;
        }
        const px = await P.readPixels(c.d.id, id, 384);
        const res = M.autoWB(px.data, px.comps, px.max, amount);
        if (!res) throw new Error("The image is almost all clipped or black, so there is nothing to measure.");
        return res;
      });
    } catch (e) {
      console.error(e);
      throw new Error(friendly(e));
    } finally {
      running = false;
      emit({ type: "busy", on: false });
      onPsChange(true);
    }
  }

  /* ---------- watching Photoshop ---------- */
  let lastDoc = null, psTimer = null;
  function onPsChange(now) {
    clearTimeout(psTimer);
    const go = () => {
      if (running || pending) return;
      const c = current();
      const id = c ? c.d.id : null;
      let load = id !== lastDoc;
      lastDoc = id;
      if (c && historySync(c.d, c.r, true)) load = true;
      emit({ type: load ? "load" : "refresh" });
    };
    if (now === true) go(); else psTimer = setTimeout(go, 70);
  }
  try {
    P.action.addNotificationListener(
      ["select", "historyStateChanged", "make", "delete", "set", "open", "close", "duplicate", "move", "newDocument", "undoEvent", "redoEvent", "hide", "show", "placedLayerEditContents"],
      () => onPsChange()
    );
  } catch (e) { console.warn("[HR COLOR LAB] notifications unavailable", e); }

  /* ---------- what the UI needs to know ---------- */
  function info() {
    const out = { doc: false };
    const c = (() => { try { return current(); } catch (e) { return null; } })();
    if (!c) return out;
    const { d, r } = c;
    out.doc = true;
    out.title = d.title;
    try {
      const src = findSource(r);
      out.source = src ? String(src.name).replace(SRC_TAG + " · ", "") : null;
      const sel = d.activeLayers && d.activeLayers[0];
      out.selected = sel ? String(sel.name) : null;
      const root = findRoot();
      out.graded = !!root;
      out.before = !!root && !root.visible;
      out.unknown = r.unknown && !!root;
      const list = Array.from(d.historyStates || []);
      const i = list.findIndex((x) => x.id === d.activeHistoryState.id);
      out.canUndo = i > 0;
      out.canRedo = i >= 0 && i < list.length - 1;
    } catch (e) {}
    return out;
  }

  CR.engine = {
    state: () => { const c = current(); return c ? c.r.S : null; },
    setState: (s) => { const c = current(); if (c) c.r.S = CR.sanitize(s); },
    request, prepare, toggleBefore, editSource, stamp, info, analyzeWB,
    undo: () => stepHistory("previous"),
    redo: () => stepHistory("next"),
    on: (f) => listeners.push(f),
    sync: () => onPsChange(true),
    _test: { makePlan, findRoot, findNode, findSub, RECS, rec, historySync }
  };
})();
