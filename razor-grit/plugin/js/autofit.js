/* ======================================================================
   RAZOR GRIT — AUTO-FIT TYPE + SMART LAYOUTS
   Type anything: it sizes and sets itself into the box you choose.
   (c) Haider Raza
   ====================================================================== */
(function () {
  "use strict";
  const RG = window.RG;
  const P = RG.ps;
  const { clamp, hex } = P;
  const MC = () => P.constants.AnchorPosition.MIDDLECENTER;

  RG.FIT_AREAS = [
    ["canvas", "Whole canvas"],
    ["selection", "My marquee selection"],
    ["top", "Top third"],
    ["middle", "Middle third"],
    ["bottom", "Bottom third"],
    ["tophalf", "Top half"],
    ["bottomhalf", "Bottom half"]
  ];

  /* ---------- geometry ---------- */
  const box = (l, t, r, b) => ({ l, t, r, b, w: r - l, h: b - t });
  function lb(layer) {
    const b = layer.boundsNoEffects || layer.bounds;
    return box(Number(b.left), Number(b.top), Number(b.right), Number(b.bottom));
  }
  async function selectionBox() {
    try {
      const r = await P.bp({ _obj: "get", _target: [{ _property: "selection" }, { _ref: "document", _enum: "ordinal", _value: "targetEnum" }] });
      const s = r[0] && r[0].selection;
      if (!s || s.left == null) return null;
      const v = (x) => (x && x._value != null ? x._value : Number(x));
      const bx = box(v(s.left), v(s.top), v(s.right), v(s.bottom));
      return bx.w > 2 && bx.h > 2 ? bx : null;
    } catch (e) { return null; }
  }
  async function areaBox(area, marginPct) {
    const W = P.W(), H = P.H();
    const m = Math.min(W, H) * (clamp(marginPct, 0, 40) / 100);
    if (area === "selection") {
      const sb = await selectionBox();
      if (!sb) throw new Error("Draw a marquee selection first (M), or pick another Fit area.");
      return sb;
    }
    const f = { canvas: [0, 0, 1, 1], top: [0, 0, 1, 1 / 3], middle: [0, 1 / 3, 1, 2 / 3], bottom: [0, 2 / 3, 1, 1], tophalf: [0, 0, 1, 0.5], bottomhalf: [0, 0.5, 1, 1] }[area] || [0, 0, 1, 1];
    return box(f[0] * W + m, f[1] * H + m, f[2] * W - m, f[3] * H - m);
  }
  const fracBox = (fr) => box(fr[0] * P.W(), fr[1] * P.H(), fr[2] * P.W(), fr[3] * P.H());

  /* ---------- text creation ---------- */
  async function makeText(txt, o) {
    const res = Number(P.doc().resolution) || 72;
    const pt = ((o.sizePx || 200) * 72) / res;
    const content = String(txt);
    await P.bp({
      _obj: "make",
      _target: [{ _ref: "textLayer" }],
      using: {
        _obj: "textLayer",
        textKey: content,
        textClickPoint: { _obj: "paint", horizontal: P.pct(50), vertical: P.pct(50) },
        antiAlias: { _enum: "antiAliasType", _value: "antiAliasSharp" },
        textStyleRange: [{
          _obj: "textStyleRange", from: 0, to: content.length,
          textStyle: {
            _obj: "textStyle",
            fontPostScriptName: o.font || "Impact",
            size: { _unit: "pointsUnit", _value: pt },
            tracking: Math.round(o.tracking || 0),
            autoLeading: false,
            leading: { _unit: "pointsUnit", _value: pt * (o.leading || 0.95) },
            fontCaps: { _enum: "fontCaps", _value: o.caps ? "allCaps" : "normal" },
            color: P.rgb(hex(o.color || "FFFFFF"))
          }
        }],
        paragraphStyleRange: [{
          _obj: "paragraphStyleRange", from: 0, to: content.length,
          paragraphStyle: { _obj: "paragraphStyle", align: { _enum: "alignmentType", _value: o.align === "left" ? "left" : o.align === "right" ? "right" : "center" } }
        }]
      }
    });
    const l = P.active();
    if (o.name) l.name = o.name;
    return l;
  }

  /* scale with a fallback: Photoshop caps type at 1296 pt, so if a text
     layer can't grow any further it is wrapped in a Smart Object (still
     editable by double-clicking) and scaled the rest of the way. */
  async function scaleBy(l, fx, fy) {
    const b0 = lb(l);
    await l.scale(fx * 100, fy * 100, MC());
    const b1 = lb(l);
    const gotX = b1.w / b0.w, gotY = b1.h / b0.h;
    if (Math.abs(gotX / fx - 1) > 0.02 || Math.abs(gotY / fy - 1) > 0.02) {
      await P.selectLayer(l);
      await P.F.toSmart();
      const so = P.active();
      so.name = l.name;
      await so.scale((fx / gotX) * 100, (fy / gotY) * 100, MC());
      return so;
    }
    return l;
  }

  async function place(l, bx, align, valign) {
    const b = lb(l);
    const dx = align === "left" ? bx.l - b.l : align === "right" ? bx.r - b.r : (bx.l + bx.r) / 2 - (b.l + b.r) / 2;
    const dy = valign === "top" ? bx.t - b.t : valign === "bottom" ? bx.b - b.b : (bx.t + bx.b) / 2 - (b.t + b.b) / 2;
    if (Math.abs(dx) > 0.01 || Math.abs(dy) > 0.01) await l.translate(dx, dy);
  }

  /* fit one layer into a box. mode: fit (keep proportions) | fill (stretch to fill) */
  async function fitLayer(l, bx, o) {
    const b = lb(l);
    if (b.w < 1 || b.h < 1) throw new Error("That layer is empty.");
    if (o.mode === "fill") l = await scaleBy(l, bx.w / b.w, bx.h / b.h);
    else {
      const f = Math.min(bx.w / b.w, bx.h / b.h);
      l = await scaleBy(l, f, f);
    }
    await place(l, bx, o.align, o.valign);
    return l;
  }

  /* justified stack: every line the same width, stacked, block fitted to box */
  async function stackLayers(layers, bx, o) {
    const gapF = clamp(o.gap == null ? 3 : o.gap, 0, 40) / 100;
    for (let i = 0; i < layers.length; i++) {
      const b = lb(layers[i]);
      const f = bx.w / b.w;
      layers[i] = await scaleBy(layers[i], f, f);
    }
    let hs = layers.map((l) => lb(l).h);
    let gap = bx.w * gapF;
    let total = hs.reduce((a, c) => a + c, 0) + gap * (layers.length - 1);
    if (total > bx.h) {
      const f = bx.h / total;
      for (let i = 0; i < layers.length; i++) layers[i] = await scaleBy(layers[i], f, f);
      hs = layers.map((l) => lb(l).h);
      gap *= f;
      total = hs.reduce((a, c) => a + c, 0) + gap * (layers.length - 1);
    }
    let y = o.valign === "top" ? bx.t : o.valign === "bottom" ? bx.b - total : bx.t + (bx.h - total) / 2;
    for (const l of layers) {
      const b = lb(l);
      const dx = o.align === "left" ? bx.l - b.l : o.align === "right" ? bx.r - b.r : (bx.l + bx.r) / 2 - (b.l + b.r) / 2;
      await l.translate(dx, y - b.t);
      y += b.h + gap;
    }
    return layers;
  }

  const splitLines = (t) => String(t || "").split(/\r\n|\r|\n|\|/).map((x) => x.trim()).filter(Boolean);
  const styleFrom = (s, role) =>
    role === "title" || !role
      ? { font: s.font, color: s.color, tracking: s.tracking, caps: s.caps }
      : { font: s.font2, color: s.color2, tracking: s.tracking2, caps: s.caps };

  /* ---------- live re-fit registry ---------- */
  const REG = new Map(); // layerId -> { kind: "single"|"stack", groupId?, box, mode, align, valign, gap, rotate }
  RG.fitRegistry = REG;

  async function setOne(text, bx, o, style, name) {
    let created = [];
    if (o.mode === "stack") {
      const lines = splitLines(text);
      if (!lines.length) throw new Error("Type something first.");
      for (const ln of lines) created.push(await makeText(ln, Object.assign({}, style, { sizePx: 200, align: o.align, name: ln })));
      created = await stackLayers(created, bx, o);
      const g = await P.doc().createLayerGroup({ name, fromLayers: created });
      for (const l of created) REG.set(l.id, Object.assign({ kind: "stack", groupId: g.id, box: bx }, o));
      return g;
    }
    const lines = splitLines(text);
    if (!lines.length) throw new Error("Type something first.");
    let l = await makeText(lines.join("\r"), Object.assign({}, style, { sizePx: 200, align: o.align, name }));
    if (o.rotate) await l.rotate(o.rotate, MC());
    l = await fitLayer(l, bx, o);
    REG.set(l.id, Object.assign({ kind: "single", box: bx }, o));
    return l;
  }

  async function keepUnderFinish(l) {
    const fin = P.findFinish();
    if (fin && l) await P.moveAfter(l, fin);
  }

  /* AUTO-FIT: the main "type anything" action */
  async function autoFit(s) {
    const bx = await areaBox(s.fitArea, s.fitMargin);
    const o = { mode: s.fitMode, align: s.fitAlign, valign: s.fitVAlign, gap: s.fitGap, rotate: s.fitVertical ? -90 : 0 };
    const name = "AUTO-FIT // " + splitLines(s.fitText).join(" ").slice(0, 30);
    const out = await setOne(s.fitText, bx, o, styleFrom(s, "title"), name);
    await keepUnderFinish(out);
    await P.deselect();
    await P.selectLayer(out);
  }

  function findById(id, list) {
    for (const l of list || P.doc().layers) {
      if (l.id === id) return l;
      if (l.layers) { const f = findById(id, l.layers); if (f) return f; }
    }
    return null;
  }

  /* re-fit the selected layer(s) — after editing text, or to any new area */
  async function refit(s, useCurrentSettings) {
    const sel = P.doc().activeLayers.slice();
    if (!sel.length) throw new Error("Select a text layer or an AUTO-FIT group.");
    for (const l of sel) await refitLayer(s, l, useCurrentSettings);
  }
  async function refitLayer(s, l, useCurrent) {
    let spec = REG.get(l.id);
    if (P.isGroup(l)) {
      const kids = (l.layers || []).filter((k) => P.isText(k) || P.isSmart(k));
      if (!kids.length) throw new Error("That group has no text layers.");
      spec = REG.get(kids[0].id);
      const o = useCurrent || !spec
        ? { mode: "stack", align: s.fitAlign, valign: s.fitVAlign, gap: s.fitGap, box: await areaBox(s.fitArea, s.fitMargin) }
        : spec;
      kids.sort((a, b) => lb(a).t - lb(b).t);
      const out = await stackLayers(kids, o.box, o);
      for (const k of out) REG.set(k.id, Object.assign({}, o, { kind: "stack", groupId: l.id }));
      return;
    }
    if (spec && spec.kind === "stack" && !useCurrent) {
      const g = findById(spec.groupId);
      if (g) return refitLayer(s, g, false);
    }
    const o = useCurrent || !spec
      ? { mode: s.fitMode === "stack" ? "fit" : s.fitMode, align: s.fitAlign, valign: s.fitVAlign, box: await areaBox(s.fitArea, s.fitMargin) }
      : spec;
    const out = await fitLayer(l, o.box, o);
    REG.set(out.id, Object.assign({}, o, { kind: "single" }));
  }

  /* ---------- SMART LAYOUTS: full cover typography compositions ----------
   * Inspired by the way real album covers are typeset (mixtape fronts, drill
   * bars, Swiss indie grids, film-poster billing, punk tape labels...). They are
   * original arrangements, not copies of any specific cover.
   * text item:  role title|artist|sub|extra, box [l,t,r,b] (0..1), mode fit|fill|stack,
   *             align, valign, rotate, color main|other|accent|dark|paper, op, line (title on one line),
   *             outline px (hollow letters), flip (mirror copy), repeat n rows (solid = the filled row),
 *             tape accent|paper|dark (a strip drawn behind the text that hugs the words),
 *             behind (goes under the SUBJECT // cutout layer), grit (worn-print mask, scaled by Title texture),
 *             anchor { pos tl|tr|tc|bl|br|bc, h, w, gap }: placed on the first title's real edges,
 *             tracking (overrides the font setting for this item)
   * shape item: shape rect|frame, box, color, op, w (frame px at 3000)
   * ------------------------------------------------------------------------ */
  RG.LAYOUTS = [
    { id: "behind", name: "Behind Head", tag: "SIGNATURE", desc: "Haider's go-to: a tall, worn title set behind the subject's head, artist and producer pinned to its top corners.", items: [
      { role: "title", box: [0.2, 0.1, 0.8, 0.47], mode: "fill", behind: true, grit: 40 },
      { role: "artist", anchor: { pos: "tl", h: 0.045, w: 0.32, gap: 0.03 }, mode: "fit", tracking: 120 },
      { role: "sub", anchor: { pos: "tr", h: 0.045, w: 0.32, gap: 0.03 }, mode: "fit", tracking: 120 },
      { role: "extra", box: [0.05, 0.925, 0.4, 0.955], mode: "fit", align: "left", valign: "bottom" } ] },
    { id: "bigbehind", name: "Big Behind", tag: "RAP / DRILL", desc: "A huge stacked title fills the top half behind the subject, labels pinned to its corners.", items: [
      { role: "title", box: [0.05, 0.08, 0.95, 0.56], mode: "stack", behind: true, grit: 30 },
      { role: "artist", anchor: { pos: "tl", h: 0.04, w: 0.3, gap: 0.03 }, mode: "fit", tracking: 120 },
      { role: "sub", anchor: { pos: "tr", h: 0.04, w: 0.3, gap: 0.03 }, mode: "fit", tracking: 120 } ] },
    { id: "bottom", name: "Stretch Bottom", tag: "TRAP / PHONK", desc: "The title stretched across the bottom over the subject, worn texture, labels on its top corners.", items: [
      { role: "title", box: [0.03, 0.72, 0.97, 0.965], mode: "fill", line: true, grit: 35 },
      { role: "artist", anchor: { pos: "tl", h: 0.1, w: 0.32, gap: 0.08 }, mode: "fit" },
      { role: "sub", anchor: { pos: "tr", h: 0.1, w: 0.32, gap: 0.08 }, mode: "fit" },
      { role: "extra", box: [0.3, 0.045, 0.7, 0.075], mode: "fit" } ] },
    { id: "wall", name: "Repeat Wall", tag: "RAGE / HYPERPOP", desc: "The title repeated edge to edge in hollow outline behind the subject, one row solid, the artist on an accent strip.", items: [
      { role: "title", box: [0.03, 0.03, 0.97, 0.9], mode: "fill", line: true, repeat: 7, solid: 3, outline: 4, behind: true },
      { shape: "rect", box: [0, 0.915, 1, 0.975], color: "accent" },
      { role: "artist", box: [0.3, 0.922, 0.7, 0.968], mode: "fit", color: "dark" } ] },
    { id: "echo", name: "Outline Echo", tag: "KINETIC", desc: "A solid title with hollow copies above and below it, set behind the subject like a motion echo.", items: [
      { role: "title", box: [0.05, 0.12, 0.95, 0.62], mode: "fit", line: true, repeat: 5, solid: 2, outline: 4, behind: true },
      { role: "artist", box: [0.25, 0.05, 0.75, 0.095], mode: "fit" },
      { role: "sub", box: [0.3, 0.92, 0.7, 0.95], mode: "fit" } ] },
    { id: "mixtape", name: "Mixtape", tag: "TRAP / DRILL", desc: "Mixtape front: artist and volume across the top, a huge left-aligned title block with a credit and accent rule pinned above it.", items: [
      { role: "title", box: [0.06, 0.58, 0.86, 0.945], mode: "stack", align: "left", valign: "bottom", grit: 25 },
      { shape: "rect", anchor: { pos: "tl", h: 0.022, w: 0.3, gap: 0.05 }, color: "accent" },
      { role: "sub", anchor: { pos: "tl", h: 0.07, w: 0.6, gap: 0.1 }, mode: "fit" },
      { role: "artist", box: [0.06, 0.05, 0.52, 0.1], mode: "fit", align: "left", valign: "top" },
      { role: "extra", box: [0.6, 0.055, 0.94, 0.09], mode: "fit", align: "right", valign: "top" } ] },
    { id: "ghost", name: "Ghost Title", tag: "DARK / AMBIENT", desc: "A giant hollow title behind the subject and a solid title at the bottom, artist pinned above it.", items: [
      { role: "title", box: [0.02, 0.02, 0.98, 0.98], mode: "fill", outline: 4, op: 45, behind: true },
      { role: "title", box: [0.2, 0.74, 0.8, 0.93], mode: "fit", line: true },
      { role: "artist", anchor: { pos: "tc", h: 0.22, w: 0.6, gap: 0.12 }, mode: "fit" } ] },
    { id: "redbar", name: "Red Bar", tag: "DRILL / PUNK", desc: "A solid accent bar across the middle with the title knocked out of it in black.", items: [
      { shape: "rect", box: [0, 0.4, 1, 0.6], color: "accent" },
      { role: "title", box: [0.04, 0.42, 0.96, 0.58], mode: "fill", line: true, color: "dark" },
      { role: "artist", box: [0.06, 0.33, 0.55, 0.38], mode: "fit", align: "left", valign: "bottom" },
      { role: "sub", box: [0.45, 0.62, 0.94, 0.655], mode: "fit", align: "right", valign: "top" } ] },
    { id: "spine", name: "Spine", tag: "PHONK / RAGE", desc: "An accent spine down the left edge with the title running up it, the artist vertical on the right.", items: [
      { shape: "rect", box: [0, 0, 0.2, 1], color: "accent" },
      { role: "title", box: [0.02, 0.03, 0.18, 0.97], mode: "fill", line: true, rotate: -90, color: "dark" },
      { role: "artist", box: [0.925, 0.2, 0.965, 0.8], mode: "fit", rotate: 90 },
      { role: "extra", box: [0.6, 0.92, 0.9, 0.95], mode: "fit", align: "right", valign: "bottom" } ] },
    { id: "credits", name: "Film Credits", tag: "CINEMATIC", desc: "Film-poster billing: a wide title low on the cover, the artist above it and a credits line under it.", items: [
      { role: "title", box: [0.08, 0.685, 0.92, 0.835], mode: "fit", line: true },
      { role: "artist", anchor: { pos: "tc", h: 0.3, w: 0.6, gap: 0.18 }, mode: "fit" },
      { role: "sub", anchor: { pos: "bc", h: 0.18, w: 0.8, gap: 0.2 }, mode: "fit" },
      { role: "extra", box: [0.3, 0.06, 0.7, 0.085], mode: "fit" } ] },
    { id: "tape", name: "Tape Labels", tag: "PUNK / LO-FI", desc: "Label-maker strips that hug the words: the artist on accent tape, the title on paper tape, lower left.", items: [
      { role: "artist", box: [0.075, 0.64, 0.42, 0.675], mode: "fit", align: "left", valign: "bottom", color: "dark", tape: "accent" },
      { role: "title", box: [0.075, 0.71, 0.8, 0.83], mode: "fit", line: true, align: "left", valign: "top", color: "dark", tape: "paper" },
      { role: "sub", box: [0.06, 0.875, 0.55, 0.905], mode: "fit", align: "left", valign: "top" } ] },
    { id: "swiss", name: "Swiss Grid", tag: "INDIE / ELECTRONIC", desc: "Clean editorial grid: hairline rules, small labels in the corners, title flush left at the bottom.", items: [
      { role: "artist", box: [0.05, 0.035, 0.5, 0.068], mode: "fit", align: "left", valign: "bottom" },
      { role: "extra", box: [0.5, 0.04, 0.95, 0.068], mode: "fit", align: "right", valign: "bottom" },
      { shape: "rect", box: [0.05, 0.08, 0.95, 0.0835], color: "main" },
      { role: "title", box: [0.05, 0.66, 0.95, 0.9], mode: "fit", align: "left", valign: "bottom" },
      { shape: "rect", box: [0.05, 0.915, 0.95, 0.9185], color: "main" },
      { role: "sub", box: [0.05, 0.93, 0.5, 0.96], mode: "fit", align: "left", valign: "top" } ] },
    { id: "framed", name: "Framed", tag: "R&B / SOUL", desc: "A thin frame around the art, artist centered at the top, title and credit at the bottom.", items: [
      { shape: "frame", box: [0.04, 0.04, 0.96, 0.96], color: "main", w: 8 },
      { role: "artist", box: [0.25, 0.08, 0.75, 0.12], mode: "fit" },
      { role: "title", box: [0.12, 0.63, 0.88, 0.86], mode: "stack", valign: "bottom" },
      { role: "sub", box: [0.3, 0.885, 0.7, 0.915], mode: "fit" } ] },
    { id: "mirror", name: "Mirror", tag: "PHONK / DARK", desc: "The title with a faded upside-down reflection under it.", items: [
      { role: "artist", box: [0.3, 0.08, 0.7, 0.12], mode: "fit" },
      { role: "title", box: [0.06, 0.2, 0.94, 0.49], mode: "fit", line: true, valign: "bottom" },
      { role: "title", box: [0.06, 0.51, 0.94, 0.8], mode: "fit", line: true, valign: "top", flip: true, op: 30 },
      { role: "sub", box: [0.3, 0.88, 0.7, 0.91], mode: "fit" } ] },
    { id: "corners", name: "Four Corners", tag: "EDITORIAL", desc: "A label in each corner with the title stacked big at the bottom right.", items: [
      { role: "artist", box: [0.05, 0.05, 0.45, 0.1], mode: "fit", align: "left", valign: "top" },
      { role: "extra", box: [0.6, 0.05, 0.95, 0.08], mode: "fit", align: "right", valign: "top" },
      { role: "sub", box: [0.05, 0.915, 0.4, 0.945], mode: "fit", align: "left", valign: "bottom" },
      { role: "title", box: [0.45, 0.62, 0.95, 0.945], mode: "stack", align: "right", valign: "bottom" } ] },
    { id: "classic", name: "Classic", tag: "ANY", desc: "Artist small on top, title stacked big at the bottom, credit underneath.", items: [
      { role: "artist", box: [0.12, 0.05, 0.88, 0.1], mode: "fit" },
      { role: "title", box: [0.06, 0.6, 0.94, 0.89], mode: "stack" },
      { role: "sub", box: [0.3, 0.915, 0.7, 0.95], mode: "fit" } ] }
  ];
  RG.LAY_COLORS = { dark: "0A0A0A", paper: "F1EBDD" };
  const ROLE_NAME = { title: "TITLE", artist: "ARTIST", sub: "CREDIT", extra: "EXTRA" };

  function layColor(s, c, role) {
    c = c || (role === "title" ? "main" : "other");
    return { main: s.color, other: s.color2, accent: s.layAccent || "E8282B", dark: RG.LAY_COLORS.dark, paper: RG.LAY_COLORS.paper }[c] || c;
  }
  /* hollow letters: fill opacity 0 + an outside stroke in the text color */
  async function outlineLayer(l, w, colorHex) {
    const targets = P.isGroup(l) ? (l.layers || []) : [l];
    for (const t of targets) {
      await P.selectLayer(t);
      await P.bp({ _obj: "set", _target: [{ _ref: "property", _property: "layerEffects" }, P.TGT_LAYER], to: {
        _obj: "layerEffects", scale: P.pct(100),
        frameFX: { _obj: "frameFX", enabled: true, present: true, showInDialog: true,
          style: { _enum: "frameStyle", _value: "outsetFrame" }, paintType: { _enum: "frameFill", _value: "solidColor" },
          mode: { _enum: "blendMode", _value: "normal" }, opacity: P.pct(100), size: P.px(Math.max(1, Math.round(w * P.SF()))), color: P.rgb(hex(colorHex)) } } });
      t.fillOpacity = 0;
    }
  }
  async function layRect(bx, colorHex, op, name) {
    const l = await P.newLayer(name);
    await P.selectRect(bx.l, bx.t, bx.r, bx.b);
    await P.fill(hex(colorHex));
    await P.deselect();
    P.props(l, { opacity: op == null ? 100 : op });
    return l;
  }
  async function layFrame(bx, w, colorHex, name) {
    const l = await P.newLayer(name);
    const k = Math.max(1, w * P.SF());
    await P.selectRect(bx.l + k / 2, bx.t + k / 2, bx.r - k / 2, bx.b - k / 2);
    await P.stroke(hex(colorHex), k);
    await P.deselect();
    return l;
  }
  async function layText(s, it, txt, bx, name) {
    const st = Object.assign(styleFrom(s, it.role === "title" ? "title" : "other"), { color: layColor(s, it.color, it.role) });
    if (it.tracking != null) st.tracking = it.tracking;
    const o = { mode: it.mode, align: it.align || "center", valign: it.valign || "middle", gap: s.fitGap, rotate: it.rotate || 0 };
    let l = await setOne(txt, bx, o, st, name);
    if (it.flip) { await P.selectLayer(l); await P.bp({ _obj: "flip", _target: [P.TGT_LAYER], axis: { _enum: "orientation", _value: "vertical" } }); }
    if (it.outline) await outlineLayer(l, it.outline, st.color);
    if (it.op != null) P.props(l, { opacity: it.op });
    if (it.grit && s.layGrit > 0) await distressMask(l, Math.round(it.grit * s.layGrit / 50));
    if (!it.tape) return [l];
    const b = lb(l), px = b.h * 0.32, py = b.h * 0.2;
    const tape = await layRect(box(b.l - px, b.t - py, b.r + px, b.b + py), layColor(s, it.tape), null, "TAPE // " + it.tape);
    await P.moveAfter(tape, l);
    return [tape, l];
  }

  /* worn print texture as a layer mask: the text stays editable */
  async function distressMask(target, amt) {
    if (!amt) return;
    const F = P.F;
    const tmp = await P.newLayer("__rg_grit__");
    await P.moveBefore(tmp, P.doc().layers[0]);
    await P.selectLayer(tmp);
    await P.resetColors();
    await P.fillAll([255, 255, 255]);
    await F.clouds();
    await F.noise(20 + amt * 0.8, true);
    await F.median(1);
    const lo = clamp(amt * 1.3, 1, 200);
    await F.levels(lo, lo + 35, 1, 0, 255);
    await P.loadLuminosity();
    await tmp.delete();
    await P.selectLayer(target);
    await P.soft(P.maskFromSelection);
    await P.deselect();
  }
  function anchorBox(T, an) {
    const h = T.h * (an.h || 0.09), g = T.h * (an.gap == null ? 0.05 : an.gap), w = T.w * (an.w || 0.62);
    const top = /^t/.test(an.pos) ? T.t - g - h : T.b + g;
    const l = /l$/.test(an.pos) ? T.l : /r$/.test(an.pos) ? T.r - w : T.l + (T.w - w) / 2;
    return box(l, top, l + w, top + h);
  }
  function findSubject(list) {
    for (const l of list || P.doc().layers) {
      if (/^SUBJECT/.test(l.name)) return l;
      if (l.layers && l.name !== RG.FINISH) { const f = findSubject(l.layers); if (f) return f; }
    }
    return null;
  }

  /* Type size: shrink a text box toward the side it is aligned to */
  function scaleBox(bx, it, k) {
    if (k >= 0.999) return bx;
    const w = bx.w * k, h = bx.h * k;
    const l = it.align === "left" ? bx.l : it.align === "right" ? bx.r - w : bx.l + (bx.w - w) / 2;
    const t = it.valign === "top" ? bx.t : it.valign === "bottom" ? bx.b - h : bx.t + (bx.h - h) / 2;
    return box(l, t, l + w, t + h);
  }
  async function buildLayout(s) {
    const lay = RG.LAYOUTS.find((x) => x.id === s.layout) || RG.LAYOUTS[0];
    const k = Math.max(0.4, Math.min(1.3, (Number(s.layScale) || 80) / 100));
    const texts = { artist: s.layArtist, title: s.layTitle, sub: s.laySub, extra: s.layExtra };
    if (!splitLines(texts.title).length) throw new Error("Type a title first.");
    if (s.layReplace !== false) for (const l of P.doc().layers.slice()) if (/^LAYOUT \/\//.test(l.name)) await P.soft(() => l.delete());
    let subject = s.layBehind !== false ? findSubject() : null;
    /* remove background: cut the subject out first so the title never covers it */
    if (!subject && s.layBehind !== false && s.layCutout !== false && lay.items.some((x) => x.behind)) {
      const isPhoto = (l) => l && !P.isGroup(l) && !P.isText(l) && l.visible !== false && !/^(LAYOUT|TITLE|ARTIST|CREDIT|EXTRA|SHAPE|SUBJECT|old subject|RAZOR)/.test(l.name);
      const photo = isPhoto(P.active()) ? P.active() : P.doc().layers.find(isPhoto);
      if (photo) { try { await P.selectLayer(photo); await RG.fx.subject(s); subject = findSubject(); } catch (e) {} }
    }
    const front = [], back = [];
    let T = null;
    for (let it of lay.items) {
      const dest = it.behind && subject ? back : front;
      let bx;
      if (it.anchor) {
        if (!T) continue;
        const an = it.shape ? it.anchor : Object.assign({}, it.anchor, { h: (it.anchor.h || 0.09) * k, w: (it.anchor.w || 0.62) * k });
        bx = anchorBox(T, an);
        it = Object.assign({}, it, { align: /l$/.test(it.anchor.pos) ? "left" : /r$/.test(it.anchor.pos) ? "right" : "center", valign: /^t/.test(it.anchor.pos) ? "bottom" : "top" });
      } else bx = fracBox(it.box);
      if (!it.shape && !it.anchor) bx = scaleBox(bx, it, k);
      if (it.shape === "rect") { dest.push(await layRect(bx, layColor(s, it.color), it.op, "SHAPE // " + (it.color || "bar"))); continue; }
      if (it.shape === "frame") { dest.push(await layFrame(bx, it.w || 8, layColor(s, it.color), "SHAPE // frame")); continue; }
      let t = texts[it.role];
      if (!splitLines(t).length) continue;
      if (it.line) t = splitLines(t).join(" ");
      const nm = ROLE_NAME[it.role] + " // " + splitLines(t).join(" ").slice(0, 24);
      const made = [];
      if (it.repeat) {
        const n = it.repeat, rh = bx.h / n, pad = rh * 0.04;
        for (let i = 0; i < n; i++) {
          const rb = box(bx.l, bx.t + i * rh + pad, bx.r, bx.t + (i + 1) * rh - pad);
          const solid = i === it.solid;
          made.push(...(await layText(s, Object.assign({}, it, { outline: solid ? 0 : it.outline }), t, rb, nm + (solid ? "" : " (outline " + (i + 1) + ")"))));
        }
      } else made.push(...(await layText(s, it, t, bx, nm)));
      if (it.role === "title" && !T && made.length) T = it.repeat ? bx : lb(made[made.length - 1]);
      dest.push(...made);
    }
    let g = null, gb = null;
    if (back.length) {
      gb = await P.doc().createLayerGroup({ name: "LAYOUT // " + lay.name + " (behind subject)", fromLayers: back });
      await P.moveAfter(gb, subject);
    }
    if (front.length) {
      g = await P.doc().createLayerGroup({ name: "LAYOUT // " + lay.name, fromLayers: front });
      await keepUnderFinish(g);
    }
    await P.selectLayer(g || gb);
  }

  /* ---------- live mode: re-fit automatically after you edit the text ---------- */
  let timer = null;
  function onEvent(evt, desc) {
    try {
      if (RG.busy || !RG.getS || !RG.getS().fitLive) return;
      const t = desc && desc._target && desc._target[0];
      if (!t || t._ref !== "textLayer") return;
      const l = P.doc().activeLayers[0];
      if (!l || !REG.has(l.id)) return;
      clearTimeout(timer);
      timer = setTimeout(() => {
        P.run("Auto-Fit (live)", () => refitLayer(RG.getS(), l, false), { quiet: true });
      }, 350);
    } catch (e) {}
  }
  try { P.action.addNotificationListener(["set"], onEvent); } catch (e) {}

  RG.fit = { makeText, fitLayer, stackLayers, areaBox, autoFit, refit, buildLayout, splitLines, lb, selectionBox, findSubject };
})();
