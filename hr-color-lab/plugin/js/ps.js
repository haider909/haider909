/* ======================================================================
   HR COLOR LAB: Photoshop helpers (UXP DOM + batchPlay)
   ====================================================================== */
(function () {
  "use strict";
  const ps = require("photoshop");
  const { app, core, action, constants } = ps;
  const CR = (window.CR = window.CR || {});

  const px = (v) => ({ _unit: "pixelsUnit", _value: v });
  const pct = (v) => ({ _unit: "percentUnit", _value: v });
  /* Photoshop calls the green component "grain" */
  const rgb = (c) => ({ _obj: "RGBColor", red: c[0], grain: c[1], blue: c[2] });
  const TGT = { _ref: "layer", _enum: "ordinal", _value: "targetEnum" };
  const SEL = { _ref: "channel", _property: "selection" };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const seed = () => Math.floor(Math.random() * 1e6);
  const presetDefault = { _enum: "presetKindType", _value: "presetKindDefault" };
  const presetCustom = { _enum: "presetKindType", _value: "presetKindCustom" };

  async function bp(list) {
    const arr = Array.isArray(list) ? list : [list];
    const res = await action.batchPlay(arr, {});
    for (const r of res || []) if (r && r._obj === "error") throw new Error(r.message || "Photoshop refused a command");
    return res;
  }
  async function soft(fn, label) {
    try { return await fn(); } catch (e) { console.warn("[HR COLOR LAB] skipped " + (label || "") + ":", e && e.message); return null; }
  }

  /* ---------- document & layers ---------- */
  const doc = () => {
    const d = app.activeDocument;
    if (!d) throw new Error("Open an image first.");
    return d;
  };
  const W = () => Number(doc().width);
  const H = () => Number(doc().height);
  /* effects are tuned on a 2000 px short side and scale with the image */
  const SF = () => Math.max(0.2, Math.min(W(), H()) / 2000);
  const kindOf = (l) => String(l && l.kind).toLowerCase();
  const isGroup = (l) => !!l && (l.kind === constants.LayerKind.GROUP || kindOf(l) === "group");
  const isSmart = (l) => !!l && (l.kind === constants.LayerKind.SMARTOBJECT || kindOf(l) === "smartobject");
  const isText = (l) => !!l && (l.kind === constants.LayerKind.TEXT || kindOf(l) === "text");
  const isPixel = (l) => !!l && (l.kind === constants.LayerKind.NORMAL || kindOf(l) === "pixel" || kindOf(l) === "normal");
  const active = () => doc().activeLayers[0];
  const kids = (g) => (g && g.layers ? Array.from(g.layers) : []);

  function walk(list, fn, parent) {
    for (const l of Array.from(list || [])) {
      if (fn(l, parent) === false) return false;
      if (isGroup(l) && walk(l.layers, fn, l) === false) return false;
    }
  }
  function byId(id) {
    let out = null;
    if (id == null) return null;
    walk(doc().layers, (l) => { if (l.id === id) { out = l; return false; } });
    return out;
  }
  function findDeep(pred) {
    let out = null;
    walk(doc().layers, (l) => { if (pred(l)) { out = l; return false; } });
    return out;
  }
  const childNamed = (g, name) => kids(g).find((l) => l.name === name) || null;
  function inside(l, group) {
    let ok = false;
    walk(group.layers, (x) => { if (x.id === l.id) { ok = true; return false; } });
    return ok;
  }

  async function select(l) { await bp({ _obj: "select", _target: [{ _ref: "layer", _id: l.id }], makeVisible: false }); return l; }
  async function selectMany(list) {
    if (!list.length) return;
    await select(list[0]);
    for (const l of list.slice(1))
      await bp({ _obj: "select", _target: [{ _ref: "layer", _id: l.id }], selectionModifier: { _enum: "selectionModifierType", _value: "addToSelection" }, makeVisible: false });
  }
  async function newLayer(name) {
    await bp({ _obj: "make", _target: [{ _ref: "layer" }], using: { _obj: "layer", name } });
    const l = active(); l.name = name; return l;
  }
  async function newGroup(name) {
    await bp({ _obj: "make", _target: [{ _ref: "layerSection" }], using: { _obj: "layerSection", name } });
    const g = active(); g.name = name; return g;
  }
  async function groupOf(layers, name) {
    const g = await doc().createLayerGroup({ name, fromLayers: layers });
    g.name = name;
    return g;
  }
  async function duplicate(l, name) {
    await select(l);
    await bp({ _obj: "duplicate", _target: [TGT], name, version: 5 });
    const d = active();
    d.name = name;
    return d;
  }
  const place = (l, rel, where) => l.move(rel, constants.ElementPlacement[where]);
  async function rasterize(l) {
    if (isPixel(l)) return;
    await select(l);
    try { await l.rasterize(constants.RasterizeType.ENTIRELAYER); }
    catch (e) { await bp({ _obj: "rasterizeLayer", _target: [TGT] }); }
  }

  const BLEND = {
    normal: "NORMAL", screen: "SCREEN", lighten: "LIGHTEN", softLight: "SOFTLIGHT", overlay: "OVERLAY",
    multiply: "MULTIPLY", color: "COLOR", hue: "HUE", luminosity: "LUMINOSITY", passThrough: "PASSTHROUGH", linearDodge: "LINEARDODGE"
  };
  async function blend(l, mode) {
    const c = constants.BlendMode && constants.BlendMode[BLEND[mode]];
    if (c) { try { l.blendMode = c; return; } catch (e) {} }
    await bp({ _obj: "set", _target: [{ _ref: "layer", _id: l.id }], to: { _obj: "layer", mode: { _enum: "blendMode", _value: mode } } });
  }
  const opacity = (l, v) => { l.opacity = clamp(Math.round(v), 0, 100); };
  const labelColor = (l, color) =>
    soft(() => bp({ _obj: "set", _target: [{ _ref: "layer", _id: l.id }], to: { _obj: "layer", color: { _enum: "color", _value: color } } }), "label");

  /* ---------- selection ---------- */
  const deselect = () => bp({ _obj: "set", _target: [SEL], to: { _enum: "ordinal", _value: "none" } });
  const selectAll = () => bp({ _obj: "set", _target: [SEL], to: { _enum: "ordinal", _value: "allEnum" } });
  const invertSel = () => bp({ _obj: "inverse" });
  const selRect = (l, t, r, b) => bp({ _obj: "set", _target: [SEL], to: { _obj: "rectangle", top: px(t), left: px(l), bottom: px(b), right: px(r) } });
  const selEllipse = (l, t, r, b) => bp({ _obj: "set", _target: [SEL], to: { _obj: "ellipse", top: px(t), left: px(l), bottom: px(b), right: px(r) }, antiAlias: true });
  const feather = (r) => bp({ _obj: "feather", radius: px(clamp(r, 0.2, 1000)), selectionModifyEffectAtCanvasBounds: false });
  const maskFromSelection = () =>
    bp({ _obj: "make", new: { _class: "channel" }, at: { _ref: "channel", _enum: "channel", _value: "mask" }, using: { _enum: "userMaskEnabled", _value: "revealSelection" } });

  /* ---------- pixels & filters ---------- */
  const fill = (c, mode) =>
    bp({ _obj: "fill", using: { _enum: "fillContents", _value: "color" }, color: rgb(c), opacity: pct(100), mode: { _enum: "blendMode", _value: mode || "normal" }, preserveTransparency: false });
  const F = {
    gaussian: (r) => bp({ _obj: "gaussianBlur", radius: px(clamp(r, 0.1, 1000)) }),
    noise: (amt, mono) =>
      bp({ _obj: "addNoise", distribution: { _enum: "distribution", _value: "gaussianDistribution" }, noise: pct(clamp(amt, 0.1, 400)), monochromatic: !!mono, $FlRs: seed() }),
    motion: (angle, dist) => bp({ _obj: "motionBlur", angle: Math.round(angle), distance: px(Math.round(clamp(dist, 1, 2000))) }),
    ripple: (amt, size) => bp({ _obj: "ripple", amount: Math.round(clamp(amt, -999, 999)), rippleSize: { _enum: "rippleSize", _value: size || "large" } }),
    levels: (lo, hi, gamma) =>
      bp({
        _obj: "levels",
        presetKind: presetCustom,
        adjustment: [{ _obj: "levelsAdjustment", channel: { _ref: "channel", _enum: "channel", _value: "composite" },
          input: [Math.round(clamp(lo, 0, 253)), Math.round(clamp(hi, lo + 2, 255))], gamma: gamma || 1, output: [0, 255] }]
      }),
    toSmart: () => bp({ _obj: "newPlacedLayer" })
  };
  async function flipH(l) {
    await select(l);
    try { await bp({ _obj: "flip", _target: [TGT], axis: { _enum: "orientation", _value: "horizontal" } }); }
    catch (e) {
      await bp({ _obj: "transform", _target: [TGT], freeTransformCenterState: { _enum: "quadCenterState", _value: "QCSAverage" }, width: pct(-100), height: pct(100) });
    }
  }
  async function restrictChannel(l, ch) {
    await select(l);
    await bp({ _obj: "set", _target: [TGT], to: { _obj: "layer", channelRestrictions: [{ _enum: "channel", _value: ch }] } });
  }
  /* Blending Options > Blend If (underlying layer) */
  function blendIf(l, o) {
    const r = Math.round;
    return bp({
      _obj: "set", _target: [{ _ref: "layer", _id: l.id }],
      to: { _obj: "layer", blendRange: [{ _obj: "blendRange", channel: { _ref: "channel", _enum: "channel", _value: "gray" },
        srcBlackMin: 0, srcBlackMax: 0, srcWhiteMin: 255, srcWhiteMax: 255,
        destBlackMin: r(o.bMin), destBlackMax: r(o.bMax), destWhiteMin: r(o.wMin), destWhiteMax: r(o.wMax) }] }
    });
  }

  /* ---------- adjustment & fill layers ---------- */
  async function adjMake(type) {
    await bp({ _obj: "make", _target: [{ _ref: "adjustmentLayer" }], using: { _obj: "adjustmentLayer", type } });
    return active();
  }
  const adjSet = (to) => bp({ _obj: "set", _target: [{ _ref: "adjustmentLayer", _enum: "ordinal", _value: "targetEnum" }], to });
  const curvePts = (pts) => pts.map((q) => ({ _obj: "paint", horizontal: q[0], vertical: q[1] }));
  async function setCurves(l, spec) {
    await select(l);
    const map = { c: "composite", r: "red", g: "grain", b: "blue" };
    const adjustment = [];
    for (const k of ["c", "r", "g", "b"]) if (spec[k]) adjustment.push({ _obj: "curvesAdjustment", channel: { _ref: "channel", _enum: "channel", _value: map[k] }, curve: curvePts(spec[k]) });
    await adjSet({ _obj: "curves", presetKind: presetCustom, adjustment });
  }
  async function setHueSat(l, master, ranges) {
    await select(l);
    const adjustment = [{ _obj: "hueSatAdjustmentV2", hue: Math.round(master.h || 0), saturation: Math.round(master.s || 0), lightness: Math.round(master.l || 0) }];
    for (const r of ranges || [])
      adjustment.push({ _obj: "hueSatAdjustmentV2", localRange: r.range, beginRamp: r.beginRamp, beginSustain: r.beginSustain, endSustain: r.endSustain, endRamp: r.endRamp, hue: r.hue, saturation: r.saturation, lightness: r.lightness });
    await adjSet({ _obj: "hueSaturation", presetKind: presetCustom, colorize: false, adjustment });
  }
  async function makeSolid(c) {
    await bp({ _obj: "make", _target: [{ _ref: "contentLayer" }], using: { _obj: "contentLayer", type: { _obj: "solidColorLayer", color: rgb(c) } } });
    return active();
  }
  async function setSolid(l, c) {
    await select(l);
    await bp({ _obj: "set", _target: [{ _ref: "contentLayer", _enum: "ordinal", _value: "targetEnum" }], to: { _obj: "solidColorLayer", color: rgb(c) } });
  }
  const gradientMap = (stops) =>
    adjMake({
      _obj: "gradientMapClass",
      gradient: {
        _obj: "gradientClassEvent", name: "HR COLOR LAB", gradientForm: { _enum: "gradientForm", _value: "customStops" }, interfaceIconFrameDimmed: 4096,
        colors: stops.map((st) => {
          const h = st[0];
          return { _obj: "colorStop", color: rgb([parseInt(h.substr(0, 2), 16), parseInt(h.substr(2, 2), 16), parseInt(h.substr(4, 2), 16)]),
            type: { _enum: "colorStopType", _value: "userStop" }, location: Math.round(st[1] * 4096), midpoint: 50 };
        }),
        transparency: [{ _obj: "transferSpec", opacity: pct(100), location: 0, midpoint: 50 }, { _obj: "transferSpec", opacity: pct(100), location: 4096, midpoint: 50 }]
      }
    });

  /* ---------- reading pixels (Auto White Balance) ----------
     Photoshop's imaging API, downsampled; one layer's own pixels when layerId is given */
  async function readPixels(docId, layerId, size) {
    const im = ps.imaging;
    if (!im || !im.getPixels) throw new Error("Auto white balance needs Photoshop 2023 (v24.2) or newer.");
    const opt = { documentID: docId, targetSize: { width: size, height: size }, componentSize: 8 };
    if (layerId != null) opt.layerID = layerId;
    const res = await im.getPixels(opt);
    const img = res.imageData;
    try {
      const data = await img.getData({ chunky: true });
      const max = data instanceof Uint16Array ? 32768 : data instanceof Float32Array ? 1 : 255;
      return { data, comps: img.components || 3, max, w: img.width, h: img.height };
    } finally { try { img.dispose(); } catch (e) {} }
  }

  CR.ps = {
    ps, app, core, action, constants, px, pct, rgb, TGT, clamp, presetDefault, presetCustom,
    bp, soft, doc, W, H, SF, isGroup, isSmart, isText, isPixel, active, kids, walk, byId, findDeep, childNamed, inside,
    select, selectMany, newLayer, newGroup, groupOf, duplicate, place, rasterize, blend, opacity, labelColor,
    deselect, selectAll, invertSel, selRect, selEllipse, feather, maskFromSelection, fill, F, flipH, restrictChannel, blendIf,
    adjMake, adjSet, setCurves, setHueSat, makeSolid, setSolid, gradientMap, readPixels
  };
})();
