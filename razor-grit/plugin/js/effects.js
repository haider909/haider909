/* ======================================================================
   RAZOR GRIT — effects (Type · Motion · Finish · Grade · Output)
   (c) Haider Raza
   ====================================================================== */
(function () {
  "use strict";
  const RG = window.RG;
  const P = RG.ps;
  const { F, clamp, rnd, hex } = P;
  const C = () => P.constants;

  /* ===================================================================
     TYPE
     =================================================================== */
  async function createType(s) {
    const lines = RG.fit.splitLines(s.text);
    const l = await RG.fit.makeText(lines.join("\r") || "TITLE", {
      font: s.font, sizePx: s.size, color: s.color, tracking: s.tracking, caps: s.caps, leading: 1.1,
      name: "TYPE // " + lines.join(" ").slice(0, 28)
    });
    const b = RG.fit.lb(l);
    await l.translate(P.W() / 2 - (b.l + b.r) / 2, P.H() / 2 - (b.t + b.b) / 2);
    const fin = P.findFinish();
    if (fin) await P.moveAfter(l, fin);
    await P.selectLayer(l);
  }

  async function grunge(s) {
    const src = P.requireLayer();
    const base = src.name.replace(/ \(editable\)$/, "");
    const d = await P.duplicate(src, base + " // GRIT");
    d.visible = true;
    await P.rasterize(d);
    if (!/\(editable\)$/.test(src.name)) src.name = base + " (editable)";
    src.visible = false;
    await P.selectLayer(d);

    // 1. chewed edges
    if (s.rough > 0) await F.ripple(s.rough * 3, "small");
    // 2. ink / print texture (only on existing pixels)
    if (s.texture > 0) {
      let locked = false;
      try { d.transparentPixelsLocked = true; locked = true; } catch (e) {}
      await F.noise(s.texture * 0.7, true, true);
      if (locked) try { d.transparentPixelsLocked = false; } catch (e) {}
    }
    // 3. eroded ink in a real layer mask (paint white to restore)
    if (s.erosion > 0) {
      const tmp = await P.newLayer("__rg_erosion__");
      await P.moveBefore(tmp, P.doc().layers[0]);
      await P.selectLayer(tmp);
      await P.resetColors();
      await P.fillAll([255, 255, 255]);
      await F.clouds();
      await F.noise(20 + s.erosion * 0.8, true);
      await F.median(1);
      const lo = clamp(s.erosion * 1.3, 1, 200);
      await F.levels(lo, lo + 35, 1, 0, 255);
      await P.loadLuminosity();
      await tmp.delete();
      await P.selectLayer(d);
      await P.maskFromSelection();
      await P.deselect();
    }
  }

  async function neon(s) {
    const src = P.requireLayer();
    const col = hex(s.glowColor);
    const passes = [
      [s.glowRad * 3, 55, "Neon Haze"],
      [s.glowRad, 90, "Neon Glow"],
      [Math.max(1, s.glowRad * 0.25), 100, "Neon Core"]
    ];
    const made = [];
    for (const p of passes) {
      const g = await P.duplicate(src, p[2]);
      g.visible = true;
      await P.moveAfter(g, src);
      await P.rasterize(g);
      await P.selectLayer(g);
      await P.fillAll(col, true);
      await F.gaussian(clamp(p[0], 0.5, 1000));
      P.props(g, { blend: "screen", opacity: p[1] });
      made.push(g);
    }
    await P.selectLayer(src);
  }

  async function typeStyles(s) {
    const l = P.requireLayer();
    await P.selectLayer(l);
    const fx = { _obj: "layerEffects", scale: P.pct(100) };
    const curve = { _obj: "shapeCurveType", name: "Linear" };
    if (s.styStroke)
      fx.frameFX = {
        _obj: "frameFX", enabled: true, present: true, showInDialog: true,
        style: { _enum: "frameStyle", _value: "outsetFrame" },
        paintType: { _enum: "frameFill", _value: "solidColor" },
        mode: { _enum: "blendMode", _value: "normal" },
        opacity: P.pct(100), size: P.px(s.styStrokeW), color: P.rgb(hex(s.styStrokeC))
      };
    if (s.styShadow)
      fx.dropShadow = {
        _obj: "dropShadow", enabled: true, present: true, showInDialog: true,
        mode: { _enum: "blendMode", _value: "multiply" }, color: P.rgb([0, 0, 0]),
        opacity: P.pct(s.styShadowOp), useGlobalAngle: false,
        localLightingAngle: { _unit: "angleUnit", _value: 120 },
        distance: P.px(s.styShadowD), chokeMatte: P.px(0), blur: P.px(Math.round(s.styShadowD * 1.5)),
        noise: P.pct(0), antiAlias: false, transferSpec: curve, layerConceals: true
      };
    if (s.styGlow)
      fx.outerGlow = {
        _obj: "outerGlow", enabled: true, present: true, showInDialog: true,
        mode: { _enum: "blendMode", _value: "screen" }, color: P.rgb(hex(s.glowColor)),
        opacity: P.pct(75), glowTechnique: { _enum: "matteTechnique", _value: "softMatte" },
        chokeMatte: P.px(0), blur: P.px(s.glowRad), noise: P.pct(0), shadingNoise: P.pct(0),
        antiAlias: false, transferSpec: curve, inputRange: P.pct(50)
      };
    if (!fx.frameFX && !fx.dropShadow && !fx.outerGlow) throw new Error("Tick at least one style.");
    await P.bp({ _obj: "set", _target: [{ _ref: "property", _property: "layerEffects" }, P.TGT_LAYER], to: fx });
  }

  /* ===================================================================
     MOTION / KINETIC
     =================================================================== */
  async function echo(s) {
    const src = P.requireLayer();
    const n = Math.round(s.echoCount);
    const col = hex(s.echoTintOn ? s.echoTint : s.color);
    const made = [];
    let prev = src;
    for (let i = 1; i <= n; i++) {
      P.progress(i / n, "Echo");
      const d = await P.duplicate(src, "Echo " + i);
      d.visible = true;
      await P.moveAfter(d, prev);
      prev = d;
      await P.selectLayer(d);
      if (s.echoScale) {
        const sc = clamp(100 - s.echoScale * i, 5, 400);
        await d.scale(sc, sc, C().AnchorPosition.MIDDLECENTER);
      }
      if (s.echoRot) await d.rotate(s.echoRot * i, C().AnchorPosition.MIDDLECENTER);
      await d.translate(s.echoX * i, s.echoY * i);
      const op = clamp(100 - (s.echoFade / n) * i, 1, 100);
      if (s.echoOutline) {
        await P.selectLayer(d);
        await P.loadTransparency();
        const o = await P.newLayer("Echo Outline " + i);
        await P.moveBefore(o, d);
        await P.selectLayer(o);
        await P.stroke(col, s.outlineW);
        await P.deselect();
        await d.delete();
        P.props(o, { opacity: op });
        prev = o;
        made.push(o);
      } else {
        if (s.echoTintOn) {
          await P.rasterize(d);
          await P.selectLayer(d);
          await P.fillAll(col, true);
        }
        P.props(d, { opacity: op });
        made.push(d);
      }
    }
    await soft(() => P.doc().createLayerGroup({ name: "MOTION // ECHO x" + n, fromLayers: made }));
    await P.selectLayer(src);
  }

  async function smear(s) {
    const src = P.requireLayer();
    const a = (s.smearAngle * Math.PI) / 180;
    const passes = [[s.smearDist, 85, "Smear"], [s.smearDist * 2.2, 55, "Smear Trail"]];
    let prev = src;
    for (const p of passes) {
      const d = await P.duplicate(src, p[2]);
      d.visible = true;
      await P.moveAfter(d, prev);
      prev = d;
      await P.rasterize(d);
      await P.selectLayer(d);
      const dist = clamp(Math.round(p[0]), 1, 2000);
      await F.motion(s.smearAngle, dist);
      await d.translate(-Math.cos(a) * dist * 0.5, Math.sin(a) * dist * 0.5);
      P.props(d, { opacity: p[1] });
    }
    await P.selectLayer(src);
  }

  async function warp(s) {
    const src = P.requireLayer();
    await P.selectLayer(src);
    if (P.isText(src)) {
      await P.bp({
        _obj: "set",
        _target: [{ _ref: "textLayer", _enum: "ordinal", _value: "targetEnum" }],
        to: {
          _obj: "textLayer",
          warp: {
            _obj: "warp",
            warpStyle: { _enum: "warpStyle", _value: s.warpStyle },
            warpValue: clamp(s.warpBend, -100, 100),
            warpPerspective: 0,
            warpPerspectiveOther: 0,
            warpRotate: { _enum: "orientation", _value: "horizontal" }
          }
        }
      });
    } else {
      const d = await P.duplicate(src, src.name + " // WAVE");
      d.visible = true;
      src.visible = false;
      await P.rasterize(d);
      await P.selectLayer(d);
      await F.ripple(Math.abs(s.warpBend) * 6, "large");
    }
  }

  async function rgbSplit(s) {
    const src = P.requireLayer();
    const off = s.rgbOffset;
    const defs = [["blue", off, off * 0.15], ["grain", 0, 0], ["red", -off, -off * 0.15]];
    const made = [];
    for (const df of defs) {
      const d = await P.duplicate(src, "Split " + (df[0] === "grain" ? "GREEN" : df[0].toUpperCase()));
      d.visible = true;
      await P.restrictChannel(d, df[0]);
      await d.translate(df[1], df[2]);
      made.push(d);
    }
    src.visible = false;
    await soft(() => P.doc().createLayerGroup({ name: "MOTION // RGB SPLIT", fromLayers: made }));
  }

  async function slice(s) {
    const src = P.requireLayer();
    const d = await P.duplicate(src, src.name + " // SLICE");
    d.visible = true;
    src.visible = false;
    await P.rasterize(d);
    await P.selectLayer(d);
    const b = d.bounds;
    const top = Number(b.top), bottom = Number(b.bottom), w = P.W();
    const span = Math.max(4, bottom - top);
    for (let i = 0; i < s.slices; i++) {
      const y = top + Math.random() * span;
      const hh = 2 + Math.random() * Math.max(4, span / 9);
      const dx = Math.round((Math.random() * 2 - 1) * s.sliceShift);
      if (!dx) continue;
      await P.selectRect(0, y, w, y + hh);
      await soft(() =>
        P.bp({ _obj: "move", _target: [P.TGT_LAYER], to: { _obj: "offset", horizontal: P.px(dx), vertical: P.px(0) } })
      );
    }
    await P.deselect();
  }

  async function zoom(s) {
    const src = P.requireLayer();
    const passes = [[s.zoom, 80], [Math.min(100, s.zoom * 1.8), 50]];
    let prev = src;
    for (let i = 0; i < passes.length; i++) {
      const d = await P.duplicate(src, "Zoom " + (i + 1));
      d.visible = true;
      await P.moveAfter(d, prev);
      prev = d;
      await P.rasterize(d);
      await P.selectLayer(d);
      await F.radial(passes[i][0]);
      P.props(d, { opacity: passes[i][1] });
    }
    await P.selectLayer(src);
  }

  /* ===================================================================
     FINISH OVERLAYS
     =================================================================== */
  async function grain(s) {
    await P.topActive();
    const l = await P.newLayer("FINISH // Film Grain");
    await P.fillAll([128, 128, 128]);
    if (s.smart) await soft(F.toSmart); // filters become editable Smart Filters
    const L = P.active();
    await F.noise(s.grainAmt, !s.grainColor);
    if (s.grainSize > 0) await F.gaussian(clamp(s.grainSize * 0.6 * P.SF(), 0.1, 50));
    P.props(L, { name: "FINISH // Film Grain", blend: "overlay", opacity: s.grainOp });
    await P.toFinish(L);
  }

  async function glow(s) {
    await P.topActive();
    const r = clamp(s.glowRadius * P.SF(), 1, 1000);
    const l = await P.stamp("FINISH // Glow");
    await F.levels(s.glowThr, 255, 1, 0, 255);
    const l2 = await P.duplicate(l, "FINISH // Bloom");
    await P.selectLayer(l);
    await F.gaussian(r);
    P.props(l, { blend: "screen", opacity: s.glowInt });
    await P.selectLayer(l2);
    await F.gaussian(clamp(r * 3, 1, 1000));
    P.props(l2, { blend: "screen", opacity: s.glowInt * 0.6 });
    await P.toFinish(l);
    await P.toFinish(l2);
  }

  async function halation(s) {
    await P.topActive();
    const l = await P.stamp("FINISH // Halation");
    await F.levels(clamp(s.glowThr + 20, 0, 250), 255, 1, 0, 255);
    await F.gaussian(clamp(s.halRadius * P.SF(), 1, 1000));
    await P.selectAll();
    await P.fill(hex(s.halColor), 100, false, "multiply");
    await P.deselect();
    P.props(l, { blend: "screen", opacity: s.halOp });
    await P.toFinish(l);
  }

  async function clarity(s) {
    await P.topActive();
    const l = await P.stamp("FINISH // Clarity");
    await F.highPass(clamp(30 * P.SF(), 1, 1000));
    await F.desaturate();
    P.props(l, { blend: "softLight", opacity: s.clarity });
    await P.toFinish(l);
  }

  async function crisp(s) {
    await P.topActive();
    const l = await P.stamp("FINISH // Crisp (High Pass)");
    await F.highPass(clamp(s.sharpen * P.SF(), 0.1, 1000));
    await F.desaturate();
    P.props(l, { blend: "overlay", opacity: 70 });
    await P.toFinish(l);
  }

  async function chroma(s) {
    await P.topActive();
    const base = await P.stamp("CA Base");
    const k = s.ca * 0.12;
    const r = await P.duplicate(base, "CA Red");
    await P.restrictChannel(r, "red");
    await r.scale(100 + k, 100 + k, C().AnchorPosition.MIDDLECENTER);
    const b = await P.duplicate(base, "CA Blue");
    await P.restrictChannel(b, "blue");
    await b.scale(100 - k, 100 - k, C().AnchorPosition.MIDDLECENTER);
    const g = await P.doc().createLayerGroup({ name: "FINISH // Chromatic Aberration", fromLayers: [b, r, base] });
    let out = g;
    await P.selectLayer(g);
    const merged = await soft(() => P.bp({ _obj: "mergeLayersNew" }));
    if (merged) { out = P.active(); out.name = "FINISH // Chromatic Aberration"; }
    await P.toFinish(out);
  }

  async function vignette(s) {
    await P.topActive();
    const w = P.W(), h = P.H();
    const l = await P.newLayer("FINISH // Vignette");
    const m = (s.vigAmt / 100) * Math.min(w, h) * 0.12;
    await P.selectEllipse(m - w * 0.08, m - h * 0.08, w - m + w * 0.08, h - m + h * 0.08);
    await P.invertSel();
    await P.fill([0, 0, 0]);
    await P.deselect();
    await F.gaussian(clamp((s.vigSoft / 100) * Math.min(w, h) * 0.2, 1, 1000));
    P.props(l, { blend: "multiply", opacity: s.vigAmt + 20 });
    await P.toFinish(l);
  }

  async function leak(s) {
    await P.topActive();
    const w = P.W(), h = P.H();
    const st = RG.LEAKS.find((x) => x.id === s.leakStyle) || RG.LEAKS[0];
    const corner = s.leakCorner === "random" ? ["tl", "tr", "bl", "br"][Math.floor(Math.random() * 4)] : s.leakCorner;
    const cx = corner[1] === "l" ? 0 : w;
    const cy = corner[0] === "t" ? 0 : h;
    const R = Math.min(w, h) * 0.55;
    const l = await P.newLayer("FINISH // Light Leak (" + st.name + ")");
    await P.selectEllipse(cx - R, cy - R, cx + R, cy + R);
    await P.fill(st.a);
    const R2 = R * 0.45;
    const ix = cx === 0 ? R2 * 0.3 : -R2 * 0.3, iy = cy === 0 ? R2 * 0.3 : -R2 * 0.3;
    await P.selectEllipse(cx + ix - R2, cy + iy - R2, cx + ix + R2, cy + iy + R2);
    await P.fill(st.b);
    // second, softer flare further in
    const fx = cx === 0 ? R * 0.9 : w - R * 0.9, fy = cy === 0 ? R * 0.5 : h - R * 0.5;
    await P.selectEllipse(fx - R * 0.25, fy - R * 0.25, fx + R * 0.25, fy + R * 0.25);
    await P.fill(st.b, 45);
    await P.deselect();
    await F.gaussian(clamp(R * 0.45, 2, 1000));
    P.props(l, { blend: "screen", opacity: s.leakOp });
    await P.toFinish(l);
  }

  async function dust(s) {
    await P.topActive();
    const h = P.H();
    const l = await P.newLayer("FINISH // Dust");
    await P.fillAll([0, 0, 0]);
    await F.noise(30 + s.dustAmt * 0.7, true);
    const lo = clamp(252 - s.dustAmt * 0.35, 200, 253);
    await F.levels(lo, 255, 1, 0, 255);
    await F.gaussian(clamp(0.5 * P.SF() + 0.2, 0.1, 5));
    await F.levels(0, 140, 1, 0, 255);
    P.props(l, { blend: "screen", opacity: 85 });
    await P.toFinish(l);

    await P.topActive();
    const sc = await P.newLayer("FINISH // Scratches");
    await P.fillAll([0, 0, 0]);
    await F.noise(60, true);
    await F.levels(253, 255, 1, 0, 255);
    await F.motion(90, clamp(h * 0.18, 10, 2000));
    await F.levels(0, clamp(40 - s.dustAmt * 0.2, 4, 60), 1, 0, 255);
    P.props(sc, { blend: "screen", opacity: 30 + s.dustAmt * 0.5 });
    await P.toFinish(sc);
  }

  async function vhs(s) {
    await P.topActive();
    const l = await P.newLayer("FINISH // VHS Lines");
    await P.fillAll([128, 128, 128]);
    await F.noise(60, true);
    await F.motion(0, clamp(P.W() * 0.3, 10, 2000));
    await F.levels(112, 144, 1, 0, 255);
    P.props(l, { blend: "overlay", opacity: s.vhsOp });
    await P.toFinish(l);
  }

  async function texture(s) {
    await P.topActive();
    const l = await P.newLayer("FINISH // Grunge Texture");
    await P.resetColors();
    await P.fillAll([128, 128, 128]);
    await F.clouds();
    await F.diffClouds();
    await F.noise(12, true, true);
    await F.levels(0, 255, 1, 80, 175);
    P.props(l, { blend: "overlay", opacity: s.texOp });
    await P.toFinish(l);
  }

  /* place the user's own texture file (paper, film burn, scans…) */
  async function placeTexture(s, token) {
    await P.topActive();
    await P.bp({
      _obj: "placeEvent",
      null: { _path: token, _kind: "local" },
      freeTransformCenterState: { _enum: "quadCenterState", _value: "QCSAverage" },
      offset: { _obj: "offset", horizontal: P.px(0), vertical: P.px(0) }
    });
    const l = P.active();
    const b = l.bounds;
    const bw = Number(b.right) - Number(b.left), bh = Number(b.bottom) - Number(b.top);
    if (bw > 0 && bh > 0) {
      const f = Math.max(P.W() / bw, P.H() / bh) * 100;
      await l.scale(f, f, C().AnchorPosition.MIDDLECENTER);
      const nb = l.bounds;
      await l.translate(P.W() / 2 - (Number(nb.left) + Number(nb.right)) / 2, P.H() / 2 - (Number(nb.top) + Number(nb.bottom)) / 2);
    }
    P.props(l, { name: "FINISH // Texture File", blend: s.texFileBlend, opacity: s.texFileOp });
    await P.toFinish(l);
  }

  /* ===================================================================
     COLOR GRADE
     =================================================================== */
  /* earlier results are removed so a new look / grade replaces the last one */
  async function removeNamed(parent, re) {
    for (const l of (parent.layers || []).slice()) if (re.test(l.name)) await soft(() => l.delete());
  }
  async function grade(s, gradeName, intensity) {
    const name = gradeName || s.grade;
    const spec = RG.GRADES[name];
    if (!spec) throw new Error("Unknown grade: " + name);
    await P.topActive();
    const fin = await P.finishGroup();
    if (s.replacePrev !== false) await removeNamed(fin, /^GRADE \/\//);
    const made = [];
    for (const layerSpec of spec.layers) {
      await P.selectLayer(made.length ? made[made.length - 1] : fin);
      const l = await soft(() => P.buildAdj(layerSpec));
      if (l) made.push(l);
    }
    if (!made.length) throw new Error("This Photoshop version refused the grade layers.");
    const g = await P.doc().createLayerGroup({ name: "GRADE // " + name, fromLayers: made });
    await P.moveInto(g, fin);
    P.props(g, { opacity: intensity == null ? s.gradeInt : intensity });
    return g;
  }

  /* ===================================================================
     CHAINS & LOOKS
     =================================================================== */
  const STEP = {
    grade: (s) => grade(s),
    clarity, crisp, glow, halation, chroma, leak, vignette, texture, grain, dust, vhs
  };
  const TYPE_STEP = { grunge, neon, echo, smear, rgbSplit, slice, zoom, warp, typeStyles };

  async function razorFinish(s) {
    const order = ["grade", "clarity", "crisp", "glow", "halation", "chroma", "leak", "vignette", "texture", "grain", "dust", "vhs"];
    const steps = order.filter((k) => s["fin_" + k]);
    for (let i = 0; i < steps.length; i++) {
      P.progress(i / steps.length, "RAZOR FINISH");
      await STEP[steps[i]](s);
    }
  }

  /* apply a LOOK: settings overrides + ordered steps, all wrapped in one group */
  /* Select Subject (or your own selection) -> masked copy above the photo; works on Smart Objects */
  async function subject(s) {
    const src = P.active();
    if (!src || P.isGroup(src)) throw new Error("Select your photo layer (not a group), then click again.");
    const hasSel = await RG.fit.selectionBox();
    if (!hasSel) {
      try { await P.bp({ _obj: "autoCutout", sampleAllLayers: false }); }
      catch (e) { throw new Error("Select Subject failed. Make a selection around your subject and click again."); }
      if (!(await RG.fit.selectionBox())) throw new Error("No subject found. Make a selection around your subject and click again.");
    }
    const cut = await P.duplicate(src, "SUBJECT // cutout");
    cut.visible = true;
    await P.selectLayer(cut);
    await P.maskFromSelection();
    await P.deselect();
  }
  /* live sliders: opacity of the newest look / grade group */
  async function setStrength(s) {
    const fin = P.findFinish();
    const re = s.opTarget === "look" ? /^LOOK \/\// : /^GRADE \/\//;
    const g = fin && (fin.layers || []).find((l) => re.test(l.name));
    if (!g) throw new Error("Nothing to adjust yet.");
    P.props(g, { opacity: s.opTarget === "look" ? s.lookStrength : s.gradeInt });
  }
  async function applyLook(s, look, opts) {
    opts = opts || {};
    const ls = Object.assign({}, s, look.set || {});
    // optional type FX on the selected layer first
    if (opts.withType && look.type && look.type.length) {
      const l = P.active();
      if (l && !P.isGroup(l) && !l.isBackgroundLayer) {
        for (const t of look.type) await TYPE_STEP[t](ls);
      }
    }
    const fin = await P.finishGroup();
    if (s.replacePrev !== false) { await removeNamed(fin, /^LOOK \/\//); await removeNamed(fin, /^GRADE \/\//); }
    const before = new Set((fin.layers || []).map((x) => x.id));
    for (let i = 0; i < look.steps.length; i++) {
      P.progress(i / look.steps.length, look.name);
      await STEP[look.steps[i]](ls);
    }
    const fin2 = await P.finishGroup();
    const fresh = (fin2.layers || []).filter((x) => !before.has(x.id));
    if (fresh.length) {
      const g = await P.doc().createLayerGroup({ name: "LOOK // " + look.name, fromLayers: fresh });
      await P.moveInto(g, fin2);
      P.props(g, { opacity: opts.strength == null ? 100 : opts.strength });
    }
  }

  async function toggleFinish() {
    const g = P.findFinish();
    if (!g) throw new Error("No RAZOR GRIT // FINISH group yet.");
    g.visible = !g.visible;
  }

  /* ===================================================================
     OUTPUT
     =================================================================== */
  async function newCover(s) {
    const size = Number(s.newSize) || 3000;
    await P.app.createDocument({
      name: "Cover " + size,
      width: size,
      height: size,
      resolution: 300,
      mode: "RGBColorMode",
      fill: "black"
    });
  }

  async function exportCover(s, file) {
    const src = P.doc();
    const dup = await src.duplicate("RazorGrit_export", true);
    await soft(() => dup.flatten());
    await soft(() => P.bp({ _obj: "convertMode", _target: [{ _ref: "document", _enum: "ordinal", _value: "targetEnum" }], to: { _class: "RGBColorMode" } }));
    await soft(() => P.bp({ _obj: "convertMode", _target: [{ _ref: "document", _enum: "ordinal", _value: "targetEnum" }], depth: 8 }));
    const target = Number(s.exportSize) || 0;
    if (target && Number(dup.width) !== target) {
      const nh = Math.round((target * Number(dup.height)) / Number(dup.width));
      await dup.resizeImage(target, nh, Number(dup.resolution) || 300, P.constants.ResampleMethod.BICUBICAUTOMATIC);
    }
    await soft(() =>
      P.bp({
        _obj: "convertToProfile",
        _target: [{ _ref: "document", _enum: "ordinal", _value: "targetEnum" }],
        to: "sRGB IEC61966-2.1",
        intent: { _enum: "intent", _value: "colorimetric" },
        mapBlack: true,
        dither: false
      })
    );
    if (s.exportFmt === "png") await dup.saveAs.png(file, { compression: 6 }, true);
    else await dup.saveAs.jpg(file, { quality: 12, embedColorProfile: true }, true);
    await dup.closeWithoutSaving();
  }

  function soft(fn) { return P.soft(fn); }

  RG.fx = {
    createType, grunge, neon, typeStyles,
    echo, smear, warp, rgbSplit, slice, zoom,
    grain, glow, halation, clarity, crisp, chroma, vignette, leak, dust, vhs, texture, placeTexture,
    grade, razorFinish, applyLook, toggleFinish, newCover, exportCover, subject, setStrength, removeNamed
  };
})();
