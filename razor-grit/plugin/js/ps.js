/* ======================================================================
   RAZOR GRIT — Photoshop engine helpers (UXP / batchPlay)
   (c) Haider Raza
   ====================================================================== */
(function () {
  "use strict";

  const ps = require("photoshop");
  const { app, core, action, constants } = ps;

  const RG = (window.RG = window.RG || {});
  RG.FINISH = "RAZOR GRIT // FINISH";

  /* ---------- descriptor shorthands ---------- */
  const px = (v) => ({ _unit: "pixelsUnit", _value: v });
  const pct = (v) => ({ _unit: "percentUnit", _value: v });
  const rgb = (c) => ({ _obj: "RGBColor", red: c[0], grain: c[1], blue: c[2] });
  const TGT_LAYER = { _ref: "layer", _enum: "ordinal", _value: "targetEnum" };
  const SEL = { _ref: "channel", _property: "selection" };

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rnd = (a, b) => a + Math.random() * (b - a);
  const seed = () => Math.floor(Math.random() * 1e6);

  function hex(h) {
    h = String(h || "").replace(/[^0-9a-f]/gi, "");
    if (h.length === 3) h = h.split("").map((c) => c + c).join("");
    if (h.length !== 6) h = "FFFFFF";
    return [parseInt(h.substr(0, 2), 16), parseInt(h.substr(2, 2), 16), parseInt(h.substr(4, 2), 16)];
  }

  /* ---------- batchPlay with real error reporting ---------- */
  async function bp(list) {
    const arr = Array.isArray(list) ? list : [list];
    const res = await action.batchPlay(arr, {});
    for (const r of res) {
      if (r && r._obj === "error") throw new Error(r.message || "Photoshop command failed");
    }
    return res;
  }
  /* run a step that may legitimately be unavailable on some PS versions */
  async function soft(fn) {
    try { return await fn(); } catch (e) { console.warn("[RazorGrit] skipped:", e.message); return null; }
  }

  /* ---------- document ---------- */
  const doc = () => {
    const d = app.activeDocument;
    if (!d) throw new Error("Open your album art document first.");
    return d;
  };
  const W = () => Number(doc().width);
  const H = () => Number(doc().height);
  /* scale factor: effects are tuned on a 3000 px cover */
  const SF = () => Math.max(0.25, Math.min(W(), H()) / 3000);

  const active = () => doc().activeLayers[0];
  const isGroup = (l) => l && l.kind === constants.LayerKind.GROUP;
  const isText = (l) => l && l.kind === constants.LayerKind.TEXT;
  const isSmart = (l) => l && l.kind === constants.LayerKind.SMARTOBJECT;

  function requireLayer() {
    const l = active();
    if (!l) throw new Error("Select your type layer first.");
    if (isGroup(l)) throw new Error("Select a single text or pixel layer, not a group.");
    if (l.isBackgroundLayer) throw new Error("Select your type layer. The Background layer can't be used for this effect.");
    return l;
  }

  async function selectLayer(l) {
    await bp({ _obj: "select", _target: [{ _ref: "layer", _id: l.id }], makeVisible: false });
    return l;
  }

  async function newLayer(name) {
    await bp({ _obj: "make", _target: [{ _ref: "layer" }], using: { _obj: "layer", name } });
    return active();
  }
  async function newGroup(name) {
    await bp({ _obj: "make", _target: [{ _ref: "layerSection" }], using: { _obj: "layerSection", name } });
    return active();
  }
  async function duplicate(l, name) {
    await selectLayer(l);
    await bp({ _obj: "duplicate", _target: [TGT_LAYER], name, version: 5 });
    const d = active();
    d.name = name;
    return d;
  }
  async function moveBefore(l, rel) { await l.move(rel, constants.ElementPlacement.PLACEBEFORE); }
  async function moveAfter(l, rel) { await l.move(rel, constants.ElementPlacement.PLACEAFTER); }
  async function moveInto(l, group) { await l.move(group, constants.ElementPlacement.PLACEINSIDE); }
  /* put a layer at the bottom of a group */
  async function moveIntoEnd(l, group) {
    const kids = group.layers || [];
    if (kids.length) await l.move(kids[kids.length - 1], constants.ElementPlacement.PLACEAFTER);
    else await moveInto(l, group);
  }

  async function rasterize(l) {
    if (!(isText(l) || isSmart(l))) return;
    await selectLayer(l);
    try { await l.rasterize(constants.RasterizeType.ENTIRELAYER); }
    catch (e) { await bp({ _obj: "rasterizeLayer", _target: [TGT_LAYER] }); }
  }

  const BLEND = () => ({
    normal: constants.BlendMode.NORMAL,
    screen: constants.BlendMode.SCREEN,
    overlay: constants.BlendMode.OVERLAY,
    softLight: constants.BlendMode.SOFTLIGHT,
    hardLight: constants.BlendMode.HARDLIGHT,
    multiply: constants.BlendMode.MULTIPLY,
    color: constants.BlendMode.COLOR,
    luminosity: constants.BlendMode.LUMINOSITY,
    linearDodge: constants.BlendMode.LINEARDODGE,
    lighten: constants.BlendMode.LIGHTEN
  });
  function props(l, o) {
    if (o.name != null) l.name = o.name;
    if (o.blend) l.blendMode = BLEND()[o.blend] || o.blend;
    if (o.opacity != null) l.opacity = clamp(o.opacity, 0, 100);
    if (o.visible != null) l.visible = o.visible;
    return l;
  }

  /* ---------- selection ---------- */
  const selectAll = () => bp({ _obj: "set", _target: [SEL], to: { _enum: "ordinal", _value: "allEnum" } });
  const deselect = () => bp({ _obj: "set", _target: [SEL], to: { _enum: "ordinal", _value: "none" } });
  const invertSel = () => bp({ _obj: "inverse" });
  const selectRect = (l, t, r, b) =>
    bp({ _obj: "set", _target: [SEL], to: { _obj: "rectangle", top: px(t), left: px(l), bottom: px(b), right: px(r) } });
  const selectEllipse = (l, t, r, b) =>
    bp({ _obj: "set", _target: [SEL], to: { _obj: "ellipse", top: px(t), left: px(l), bottom: px(b), right: px(r) }, antiAlias: true });
  const loadTransparency = () =>
    bp({ _obj: "set", _target: [SEL], to: { _ref: "channel", _enum: "channel", _value: "transparencyEnum" } });
  const loadLuminosity = () =>
    bp({ _obj: "set", _target: [SEL], to: { _ref: "channel", _enum: "channel", _value: "RGB" } });
  const maskFromSelection = () =>
    bp({
      _obj: "make",
      new: { _class: "channel" },
      at: { _ref: "channel", _enum: "channel", _value: "mask" },
      using: { _enum: "userMaskEnabled", _value: "revealSelection" }
    });

  /* ---------- painting ---------- */
  function fill(color, opacity, preserve, mode) {
    return bp({
      _obj: "fill",
      using: { _enum: "fillContents", _value: "color" },
      color: rgb(color),
      opacity: pct(opacity == null ? 100 : opacity),
      mode: { _enum: "blendMode", _value: mode || "normal" },
      preserveTransparency: !!preserve
    });
  }
  async function fillAll(color, preserve) { await selectAll(); await fill(color, 100, preserve); await deselect(); }
  const resetColors = () => bp({ _obj: "reset", _target: [{ _ref: "color", _property: "colors" }] });
  const stroke = (color, width) =>
    bp({
      _obj: "stroke",
      width: Math.round(clamp(width, 1, 250)),
      location: { _enum: "strokeLocation", _value: "center" },
      opacity: pct(100),
      mode: { _enum: "blendMode", _value: "normal" },
      color: rgb(color)
    });

  /* ---------- filters ---------- */
  const F = {
    gaussian: (r) => bp({ _obj: "gaussianBlur", radius: px(clamp(r, 0.1, 1000)) }),
    noise: (amt, mono, uniform) =>
      bp({
        _obj: "addNoise",
        distribution: { _enum: "distribution", _value: uniform ? "uniformDistribution" : "gaussianDistribution" },
        noise: pct(clamp(amt, 0.1, 400)),
        monochromatic: mono !== false,
        $FlRs: seed()
      }),
    motion: (angle, dist) => bp({ _obj: "motionBlur", angle: Math.round(clamp(angle, -360, 360)), distance: px(Math.round(clamp(dist, 1, 2000))) }),
    clouds: () => bp({ _obj: "clouds", $FlRs: seed() }),
    diffClouds: () => bp({ _obj: "differenceClouds", $FlRs: seed() }),
    median: (r) => bp({ _obj: "median", radius: px(r) }),
    ripple: (amt, size) => bp({ _obj: "ripple", amount: Math.round(clamp(amt, -999, 999)), rippleSize: { _enum: "rippleSize", _value: size || "small" } }),
    radial: (amt) =>
      bp({ _obj: "radialBlur", amount: Math.round(clamp(amt, 1, 100)), blurMethod: { _enum: "blurMethod", _value: "zoom" }, blurQuality: { _enum: "blurQuality", _value: "good" } }),
    highPass: (r) => bp({ _obj: "highPass", radius: px(clamp(r, 0.1, 1000)) }),
    desaturate: () => bp({ _obj: "desaturate" }),
    levels: (lo, hi, gamma, olo, ohi) =>
      bp({
        _obj: "levels",
        presetKind: { _enum: "presetKindType", _value: "presetKindCustom" },
        adjustment: [
          {
            _obj: "levelsAdjustment",
            channel: { _ref: "channel", _enum: "channel", _value: "composite" },
            input: [Math.round(clamp(lo, 0, 253)), Math.round(clamp(hi, 2, 255))],
            gamma: gamma || 1,
            output: [Math.round(olo || 0), Math.round(ohi == null ? 255 : ohi)]
          }
        ]
      }),
    toSmart: () => bp({ _obj: "newPlacedLayer" })
  };

  /* Ctrl/Cmd+Alt+Shift+E */
  async function stamp(name) {
    const tmp = await newLayer("__rg_tmp__");
    await bp({ _obj: "mergeVisible", duplicate: true });
    const res = active();
    if (res.id !== tmp.id) await soft(() => tmp.delete());
    await selectLayer(res);
    res.name = name;
    return res;
  }

  /* Blending Options › Advanced › Channels */
  async function restrictChannel(l, ch) {
    await selectLayer(l);
    try {
      await bp({ _obj: "set", _target: [TGT_LAYER], to: { _obj: "layer", channelRestrictions: [{ _enum: "channel", _value: ch }] } });
    } catch (e) {
      // fallback: tint + Screen
      await rasterize(l);
      const c = ch === "red" ? [255, 0, 0] : ch === "grain" ? [0, 255, 0] : [0, 0, 255];
      await fillAll(c, true);
      props(l, { blend: "screen" });
    }
  }

  /* ---------- finish group (always on top of the stack) ---------- */
  function findFinish() {
    return doc().layers.find((l) => isGroup(l) && l.name === RG.FINISH) || null;
  }
  async function finishGroup() {
    let g = findFinish();
    if (!g) {
      await selectLayer(doc().layers[0]);
      g = await newGroup(RG.FINISH);
      await soft(() => bp({ _obj: "set", _target: [TGT_LAYER], to: { _obj: "layer", color: { _enum: "color", _value: "red" } } }));
    }
    const top = doc().layers[0];
    if (top.id !== g.id) await moveBefore(g, top);
    return g;
  }
  async function toFinish(l) {
    const g = await finishGroup();
    await moveInto(l, g);
    await selectLayer(l);
    return l;
  }
  async function topActive() { await selectLayer(doc().layers[0]); }

  /* ---------- adjustment & fill layers ---------- */
  async function adjMake(type) {
    await bp({ _obj: "make", _target: [{ _ref: "adjustmentLayer" }], using: { _obj: "adjustmentLayer", type } });
    return active();
  }
  const adjSet = (to) => bp({ _obj: "set", _target: [{ _ref: "adjustmentLayer", _enum: "ordinal", _value: "targetEnum" }], to });
  const presetDefault = { _enum: "presetKindType", _value: "presetKindDefault" };
  const presetCustom = { _enum: "presetKindType", _value: "presetKindCustom" };

  const ADJ = {
    async curves(spec) {
      const l = await adjMake({ _obj: "curves", presetKind: presetDefault });
      const map = { c: "composite", r: "red", g: "grain", b: "blue" };
      const adjustment = [];
      for (const k of ["c", "r", "g", "b"]) {
        if (!spec[k]) continue;
        adjustment.push({
          _obj: "curvesAdjustment",
          channel: { _ref: "channel", _enum: "channel", _value: map[k] },
          curve: spec[k].map((p) => ({ _obj: "paint", horizontal: p[0], vertical: p[1] }))
        });
      }
      await adjSet({ _obj: "curves", presetKind: presetCustom, adjustment });
      return l;
    },
    async hs(spec) {
      const l = await adjMake({ _obj: "hueSaturation", presetKind: presetDefault, colorize: false });
      await adjSet({
        _obj: "hueSaturation",
        presetKind: presetCustom,
        adjustment: [{ _obj: "hueSatAdjustmentV2", hue: spec.h || 0, saturation: spec.s || 0, lightness: spec.l || 0 }]
      });
      return l;
    },
    async cb(spec) {
      const z = [0, 0, 0];
      const l = await adjMake({ _obj: "colorBalance", shadowLevels: z, midtoneLevels: z, highlightLevels: z, preserveLuminosity: true });
      await adjSet({ _obj: "colorBalance", shadowLevels: spec.sh || z, midtoneLevels: spec.md || z, highlightLevels: spec.hl || z, preserveLuminosity: true });
      return l;
    },
    async vib(spec) {
      return adjMake({ _obj: "vibrance", vibrance: spec.v || 0, saturation: spec.s || 0 });
    },
    async gm(spec) {
      return adjMake({
        _obj: "gradientMapClass",
        gradient: {
          _obj: "gradientClassEvent",
          name: "Razor Grit Map",
          gradientForm: { _enum: "gradientForm", _value: "customStops" },
          interfaceIconFrameDimmed: 4096,
          colors: spec.stops.map((st) => ({
            _obj: "colorStop",
            color: rgb(st[0]),
            type: { _enum: "colorStopType", _value: "userStop" },
            location: Math.round(st[1] * 4096),
            midpoint: 50
          })),
          transparency: [
            { _obj: "transferSpec", opacity: pct(100), location: 0, midpoint: 50 },
            { _obj: "transferSpec", opacity: pct(100), location: 4096, midpoint: 50 }
          ]
        }
      });
    },
    async thr(spec) { return adjMake({ _obj: "thresholdClassEvent", level: spec.level || 128 }); },
    async post(spec) { return adjMake({ _obj: "posterization", posterization: spec.levels || 6 }); },
    async solid(spec) {
      await bp({
        _obj: "make",
        _target: [{ _ref: "contentLayer" }],
        using: { _obj: "contentLayer", type: { _obj: "solidColorLayer", color: rgb(spec.color) } }
      });
      return active();
    }
  };

  /* build one layer from a grade spec: {t:"curves", name, blend, op, ...} */
  async function buildAdj(spec) {
    const fn = ADJ[spec.t];
    if (!fn) throw new Error("Unknown adjustment " + spec.t);
    const l = await fn(spec);
    props(l, { name: spec.name || spec.t, blend: spec.blend, opacity: spec.op });
    return l;
  }

  /* ---------- modal runners (single undo step, auto-rollback on error) ---------- */
  RG.busy = false;
  async function run(label, fn, opts) {
    opts = opts || {};
    if (RG.busy) return;
    const replace = !!(opts.replace || RG.replaceNext);
    RG.replaceNext = false;
    if (!app.activeDocument && !opts.noDoc) { RG.toast("Open your album art document first.", true); return; }
    RG.busy = true;
    RG.setBusy && RG.setBusy(true, label);
    const fg = safeGet(() => app.foregroundColor), bg = safeGet(() => app.backgroundColor);
    try {
      await core.executeAsModal(
        async (ctx) => {
          RG.ctx = ctx;
          // live sliders: undo our own previous step so the effect is replaced, not stacked
          if (replace) {
            try {
              const hs = app.activeDocument && app.activeDocument.activeHistoryState;
              if (hs && hs.name === "Razor Grit: " + label) await bp({ _obj: "select", _target: [{ _ref: "historyState", _enum: "ordinal", _value: "previous" }] });
            } catch (e) {}
          }
          if (opts.noHistory || opts.noDoc) { await fn(ctx); return; }
          const d = app.activeDocument;
          const hc = ctx.hostControl;
          const sid = await hc.suspendHistory({ documentID: d.id, name: "Razor Grit: " + label });
          let err = null;
          try { await fn(ctx); } catch (e) { err = e; }
          await soft(deselect);
          await hc.resumeHistory(sid, !err);
          if (err) throw err;
        },
        { commandName: "Razor Grit: " + label }
      );
      if (!opts.quiet) RG.toast(label + " applied");
    } catch (e) {
      console.error(e);
      RG.toast(label + ": " + (e.message || e), true);
    } finally {
      try { if (fg) app.foregroundColor = fg; if (bg) app.backgroundColor = bg; } catch (e) {}
      RG.busy = false;
      RG.setBusy && RG.setBusy(false);
    }
  }
  function safeGet(f) { try { return f(); } catch (e) { return null; } }
  function progress(v, label) {
    try { RG.ctx && RG.ctx.reportProgress({ value: clamp(v, 0, 1), commandName: label }); } catch (e) {}
  }

  RG.ps = {
    ps, app, core, action, constants,
    px, pct, rgb, TGT_LAYER, SEL, clamp, rnd, seed, hex,
    bp, soft, doc, W, H, SF, active, isGroup, isText, isSmart, requireLayer,
    selectLayer, newLayer, newGroup, duplicate, moveBefore, moveAfter, moveInto, moveIntoEnd,
    rasterize, props, selectAll, deselect, invertSel, selectRect, selectEllipse,
    loadTransparency, loadLuminosity, maskFromSelection, fill, fillAll, resetColors, stroke,
    F, stamp, restrictChannel, findFinish, finishGroup, toFinish, topActive,
    ADJ, buildAdj, run, progress
  };
})();
