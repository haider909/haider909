/* =====================================================================
   EXTRA ADJUSTMENT LAYERS
   ===================================================================== */
function addVibrance(doc, name, vib, sat, blend, opacity) {
    var t = new ActionDescriptor();
    t.putInteger(sTID("vibrance"), vib || 0);
    t.putInteger(cTID("Strt"), sat || 0);
    makeAdjLayer(sTID("vibrance"), t);
    return finishAdj(doc, name, blend, opacity);
}
function addThreshold(doc, name, level, blend, opacity) {
    var t = new ActionDescriptor();
    t.putInteger(cTID("Lvl "), level || 128);
    makeAdjLayer(cTID("Thrs"), t);
    return finishAdj(doc, name, blend, opacity);
}
function addPosterize(doc, name, levels, blend, opacity) {
    var t = new ActionDescriptor();
    t.putInteger(cTID("Lvls"), levels || 6);
    makeAdjLayer(cTID("Pstr"), t);
    return finishAdj(doc, name, blend, opacity);
}

function blendOf(name) {
    if (!name) return null;
    var m = {
        normal: BlendMode.NORMAL, screen: BlendMode.SCREEN, overlay: BlendMode.OVERLAY, softLight: BlendMode.SOFTLIGHT,
        hardLight: BlendMode.HARDLIGHT, multiply: BlendMode.MULTIPLY, color: BlendMode.COLORBLEND, luminosity: BlendMode.LUMINOSITY
    };
    return m[name] || null;
}

/* build one adjustment layer from a grade spec (same format as the 2.1 panel) */
function buildAdj(doc, sp) {
    var b = blendOf(sp.blend), op = sp.op;
    var z = [0, 0, 0];
    switch (sp.t) {
        case "curves": return addCurves(doc, sp.name, { c: sp.c, r: sp.r, g: sp.g, b: sp.b }, b, op);
        case "hs": return addHueSat(doc, sp.name, sp.h || 0, sp.s || 0, sp.l || 0, b, op);
        case "cb": return addColorBalance(doc, sp.name, sp.sh || z, sp.md || z, sp.hl || z, b, op);
        case "vib": return addVibrance(doc, sp.name, sp.v, sp.s, b, op);
        case "gm": return addGradientMap(doc, sp.name, sp.stops, b, op);
        case "thr": return addThreshold(doc, sp.name, sp.level, b, op);
        case "post": return addPosterize(doc, sp.name, sp.levels, b, op);
        case "solid": return addSolidFill(doc, sp.name, sp.color, b, op);
    }
    return null;
}

/* =====================================================================
   COLOR GRADE (data driven: 18 grades)
   ===================================================================== */
function fGrade(doc, s) {
    var name = s.grade;
    var spec = RG.GRADES[name];
    if (!spec) throw new Error("Unknown grade: " + name);
    var fg = finishGroup(doc);
    if (s.replacePrev !== false) removeNamed(fg, /^GRADE \/\//);
    var sub = fg.layerSets.add();
    sub.name = "GRADE // " + name;
    try { sub.move(fg, ElementPlacement.PLACEATBEGINNING); } catch (e) {}
    var made = [];
    for (var i = 0; i < spec.layers.length; i++) {
        doc.activeLayer = made.length ? made[made.length - 1] : sub;
        try { var L = buildAdj(doc, spec.layers[i]); if (L) made.push(L); } catch (e) {}
    }
    if (!made.length) { try { sub.remove(); } catch (e) {} throw new Error("Photoshop refused the grade layers."); }
    // adjustment layers may already have landed inside the group; only move the ones that didn't
    for (var j = made.length - 1; j >= 0; j--) {
        var inside = false;
        try { inside = made[j].parent == sub || made[j].parent.name == sub.name; } catch (e) {}
        if (!inside) { try { made[j].move(sub, ElementPlacement.PLACEATBEGINNING); } catch (e) {} }
    }
    sub.opacity = s.gradeInt;
    doc.activeLayer = sub;
}

/* =====================================================================
   HALATION + CLARITY
   ===================================================================== */
function fHalation(doc, s) {
    topActive(doc);
    var l = stampVisible(doc, "FINISH // Halation");
    l.adjustLevels(clamp(Math.round(s.glowThr + 20), 0, 253), 255, 1.0, 0, 255);
    l.applyGaussianBlur(clamp(s.halRadius * SF(doc), 1, 250));
    doc.selection.selectAll();
    doc.selection.fill(hexColor(s.halColor), ColorBlendMode.MULTIPLY, 100, false);
    doc.selection.deselect();
    l.blendMode = BlendMode.SCREEN;
    l.opacity = s.halOp;
    toFinish(doc, l);
}
function fClarity(doc, s) {
    topActive(doc);
    var l = stampVisible(doc, "FINISH // Clarity");
    l.applyHighPass(clamp(30 * SF(doc), 1, 250));
    l.desaturate();
    l.blendMode = BlendMode.SOFTLIGHT;
    l.opacity = s.clarity;
    toFinish(doc, l);
}

/* =====================================================================
   AUTO-FIT TYPE: type anything, it sizes and sets itself
   ===================================================================== */
function box(l, t, r, b) { return { l: l, t: t, r: r, b: b, w: r - l, h: b - t }; }
function lb(layer) {
    var b = null;
    try { b = layer.boundsNoEffects; } catch (e) {}
    if (!b) b = layer.bounds;
    return box(b[0].as("px"), b[1].as("px"), b[2].as("px"), b[3].as("px"));
}
function selectionBox(doc) {
    try {
        var b = doc.selection.bounds;
        var bx = box(b[0].as("px"), b[1].as("px"), b[2].as("px"), b[3].as("px"));
        return (bx.w > 2 && bx.h > 2) ? bx : null;
    } catch (e) { return null; }
}
function areaBox(doc, area, marginPct) {
    var w = W(doc), h = H(doc);
    var m = Math.min(w, h) * (clamp(marginPct, 0, 40) / 100);
    if (area == 1) {
        var sb = selectionBox(doc);
        if (!sb) throw new Error("Draw a marquee selection first (M), or pick another 'Fit into' area.");
        return sb;
    }
    var F = [[0, 0, 1, 1], null, [0, 0, 1, 1 / 3], [0, 1 / 3, 1, 2 / 3], [0, 2 / 3, 1, 1], [0, 0, 1, 0.5], [0, 0.5, 1, 1]][area] || [0, 0, 1, 1];
    return box(F[0] * w + m, F[1] * h + m, F[2] * w - m, F[3] * h - m);
}
function fracBox(doc, fr) { return box(fr[0] * W(doc), fr[1] * H(doc), fr[2] * W(doc), fr[3] * H(doc)); }
function splitLines(t) {
    var parts = String(t || "").split(/\r\n|\r|\n|\|/), out = [];
    for (var i = 0; i < parts.length; i++) { var x = trim(parts[i]); if (x) out.push(x); }
    return out;
}

function makeText(doc, txt, o) {
    var l = doc.artLayers.add();
    l.kind = LayerKind.TEXT;
    var t = l.textItem;
    t.contents = txt;
    try { t.font = o.font; } catch (e) {}
    var sz = o.sizePx || 200;
    t.size = sz;
    t.color = hexColor(o.color || "FFFFFF");
    t.tracking = Math.round(o.tracking || 0);
    t.justification = o.align == "left" ? Justification.LEFT : (o.align == "right" ? Justification.RIGHT : Justification.CENTER);
    if (o.caps) t.capitalization = TextCase.ALLCAPS;
    try { t.useAutoLeading = false; t.leading = sz * (o.leading || 0.95); } catch (e) {}
    t.position = [W(doc) / 2, H(doc) / 2];
    if (o.name) l.name = o.name;
    return l;
}

/* Photoshop caps type at 1296 pt: if a text layer can't grow far enough
   it's wrapped in a Smart Object (still editable) and scaled the rest of the way. */
function scaleBy(doc, l, fx, fy) {
    var b0 = lb(l);
    var ok = true;
    try { l.resize(fx * 100, fy * 100, AnchorPosition.MIDDLECENTER); } catch (e) { ok = false; }
    var b1 = lb(l);
    var gx = b1.w / b0.w, gy = b1.h / b0.h;
    if (!ok || Math.abs(gx / fx - 1) > 0.02 || Math.abs(gy / fy - 1) > 0.02) {
        var nm = l.name;
        doc.activeLayer = l;
        executeAction(sTID("newPlacedLayer"), undefined, DialogModes.NO);
        var so = doc.activeLayer;
        so.name = nm;
        so.resize((fx / gx) * 100, (fy / gy) * 100, AnchorPosition.MIDDLECENTER);
        return so;
    }
    return l;
}
function placeIn(l, bx, align, valign) {
    var b = lb(l);
    var dx = align == "left" ? bx.l - b.l : (align == "right" ? bx.r - b.r : (bx.l + bx.r) / 2 - (b.l + b.r) / 2);
    var dy = valign == "top" ? bx.t - b.t : (valign == "bottom" ? bx.b - b.b : (bx.t + bx.b) / 2 - (b.t + b.b) / 2);
    if (Math.abs(dx) > 0.01 || Math.abs(dy) > 0.01) l.translate(dx, dy);
}
function fitLayer(doc, l, bx, o) {
    var b = lb(l);
    if (b.w < 1 || b.h < 1) throw new Error("That layer is empty.");
    if (o.mode == "fill") l = scaleBy(doc, l, bx.w / b.w, bx.h / b.h);
    else { var f = Math.min(bx.w / b.w, bx.h / b.h); l = scaleBy(doc, l, f, f); }
    placeIn(l, bx, o.align, o.valign);
    return l;
}
function stackLayers(doc, layers, bx, o) {
    var gapF = clamp(o.gap == null ? 3 : o.gap, 0, 40) / 100, i, b, f;
    for (i = 0; i < layers.length; i++) { b = lb(layers[i]); f = bx.w / b.w; layers[i] = scaleBy(doc, layers[i], f, f); }
    var gap = bx.w * gapF;
    function total() { var t = 0; for (var k = 0; k < layers.length; k++) t += lb(layers[k]).h; return t + gap * (layers.length - 1); }
    var tot = total();
    if (tot > bx.h) {
        f = bx.h / tot;
        for (i = 0; i < layers.length; i++) layers[i] = scaleBy(doc, layers[i], f, f);
        gap *= f;
        tot = total();
    }
    var y = o.valign == "top" ? bx.t : (o.valign == "bottom" ? bx.b - tot : bx.t + (bx.h - tot) / 2);
    for (i = 0; i < layers.length; i++) {
        b = lb(layers[i]);
        var dx = o.align == "left" ? bx.l - b.l : (o.align == "right" ? bx.r - b.r : (bx.l + bx.r) / 2 - (b.l + b.r) / 2);
        layers[i].translate(dx, y - b.t);
        y += b.h + gap;
    }
    return layers;
}
function styleFrom(s, role) {
    return role == "title"
        ? { font: s.font, color: s.color, tracking: s.tracking, caps: s.caps }
        : { font: s.font2, color: s.color2, tracking: s.tracking2, caps: s.caps };
}
function withStyle(st, extra) { var o = {}, k; for (k in st) o[k] = st[k]; for (k in extra) o[k] = extra[k]; return o; }
function groupOf(doc, layers, name) {
    var g = doc.layerSets.add();
    g.name = name;
    g.move(layers[0], ElementPlacement.PLACEBEFORE);
    for (var i = 0; i < layers.length; i++) layers[i].move(g, ElementPlacement.PLACEATEND);
    return g;
}
function setText(doc, text, bx, o, style, name) {
    var lines = splitLines(text);
    if (!lines.length) throw new Error("Type something first.");
    if (o.mode == "stack") {
        var made = [];
        for (var i = 0; i < lines.length; i++) made.push(makeText(doc, lines[i], withStyle(style, { sizePx: 200, align: o.align, name: lines[i] })));
        made = stackLayers(doc, made, bx, o);
        return groupOf(doc, made, name);
    }
    var l = makeText(doc, lines.join("\r"), withStyle(style, { sizePx: 200, align: o.align, name: name }));
    if (o.rotate) l.rotate(o.rotate, AnchorPosition.MIDDLECENTER);
    return fitLayer(doc, l, bx, o);
}
function keepUnderFinish(doc, l) {
    var f = existingFinish(doc);
    if (f && l) l.move(f, ElementPlacement.PLACEAFTER);
}
var MODE_KEYS = ["stack", "fit", "fill"], ALIGN_KEYS = ["left", "center", "right"], VALIGN_KEYS = ["top", "middle", "bottom"];
function fitOpts(s) {
    return { mode: MODE_KEYS[s.fitMode], align: ALIGN_KEYS[s.fitAlign], valign: VALIGN_KEYS[s.fitVAlign], gap: s.fitGap, rotate: s.fitVertical ? -90 : 0 };
}

function tAutoFit(doc, s) {
    var bx = areaBox(doc, s.fitArea, s.fitMargin);
    try { doc.selection.deselect(); } catch (e) {}
    var name = "AUTO-FIT // " + splitLines(s.fitText).join(" ").substr(0, 30);
    var out = setText(doc, s.fitText, bx, fitOpts(s), styleFrom(s, "title"), name);
    keepUnderFinish(doc, out);
    doc.activeLayer = out;
}

/* re-fit the selected text layer / AUTO-FIT group into the chosen area */
function tRefit(doc, s) {
    var l = doc.activeLayer;
    var bx = areaBox(doc, s.fitArea, s.fitMargin);
    try { doc.selection.deselect(); } catch (e) {}
    var o = fitOpts(s);
    if (l.typename == "LayerSet") {
        var kids = [];
        for (var i = 0; i < l.artLayers.length; i++) {
            var k = l.artLayers[i];
            if (k.kind == LayerKind.TEXT || k.kind == LayerKind.SMARTOBJECT) kids.push(k);
        }
        if (!kids.length) throw new Error("That group has no text layers.");
        kids.sort(function (a, b) { return lb(a).t - lb(b).t; });
        stackLayers(doc, kids, bx, o);
        return;
    }
    if (l.isBackgroundLayer) throw new Error("Select a text layer or an AUTO-FIT group.");
    if (o.mode == "stack") o.mode = "fit";
    fitLayer(doc, l, bx, o);
}

/* =====================================================================
   SMART LAYOUT: artist + title + credit in one click
   ===================================================================== */
var LAY_COLORS = { dark: "0A0A0A", paper: "F1EBDD" };
var ROLE_NAME = { title: "TITLE", artist: "ARTIST", sub: "CREDIT", extra: "EXTRA" };
function layColor(s, c, role) {
    c = c || (role == "title" ? "main" : "other");
    if (c == "main") return s.color;
    if (c == "other") return s.color2;
    if (c == "accent") return s.layAccent || "E8282B";
    return LAY_COLORS[c] || c;
}
/* layer-effect stroke via Action Manager (outside, solid color) */
function strokeFX(l, w, hexc) {
    var st = new ActionDescriptor();
    st.putBoolean(cTID("enab"), true);
    st.putEnumerated(cTID("Styl"), cTID("FStl"), cTID("OutF"));
    st.putEnumerated(cTID("PntT"), cTID("FrFl"), cTID("SClr"));
    st.putEnumerated(cTID("Md  "), cTID("BlnM"), cTID("Nrml"));
    st.putUnitDouble(cTID("Opct"), cTID("#Prc"), 100);
    st.putUnitDouble(cTID("Sz  "), cTID("#Pxl"), Math.max(1, Math.round(w)));
    st.putObject(cTID("Clr "), cTID("RGBC"), rgbDesc(hexToRgb(hexc)));
    var fx = new ActionDescriptor();
    fx.putUnitDouble(cTID("Scl "), cTID("#Prc"), 100);
    fx.putObject(cTID("FrFX"), cTID("FrFX"), st);
    var d = new ActionDescriptor();
    var r = new ActionReference();
    r.putProperty(cTID("Prpr"), cTID("Lefx"));
    r.putEnumerated(cTID("Lyr "), cTID("Ordn"), cTID("Trgt"));
    d.putReference(cTID("null"), r);
    d.putObject(cTID("T   "), cTID("Lefx"), fx);
    executeAction(cTID("setd"), d, DialogModes.NO);
}
function outlineLayer(doc, l, w, hexc) {
    var list = [];
    if (l.typename == "LayerSet") { for (var i = 0; i < l.artLayers.length; i++) list.push(l.artLayers[i]); }
    else list.push(l);
    for (var j = 0; j < list.length; j++) {
        doc.activeLayer = list[j];
        strokeFX(list[j], w * SF(doc), hexc);
        list[j].fillOpacity = 0;
    }
}
function rectSel(doc, bx) { doc.selection.select([[bx.l, bx.t], [bx.r, bx.t], [bx.r, bx.b], [bx.l, bx.b]]); }
function layRect(doc, bx, hexc, op, name) {
    var l = newLayer(doc, name);
    rectSel(doc, bx);
    doc.selection.fill(hexColor(hexc));
    doc.selection.deselect();
    l.opacity = op == null ? 100 : op;
    return l;
}
function layFrame(doc, bx, w, hexc, name) {
    var l = newLayer(doc, name);
    var k = Math.max(1, w * SF(doc));
    rectSel(doc, box(bx.l + k / 2, bx.t + k / 2, bx.r - k / 2, bx.b - k / 2));
    doc.selection.stroke(hexColor(hexc), Math.round(k), StrokeLocation.CENTER, ColorBlendMode.NORMAL, 100, false);
    doc.selection.deselect();
    return l;
}
function layText(doc, s, it, txt, bx, name, outline) {
    var st = styleFrom(s, it.role == "title" ? "title" : "other");
    st.color = layColor(s, it.color, it.role);
    if (it.tracking != null) st.tracking = it.tracking;
    var o = { mode: it.mode, align: it.align || "center", valign: it.valign || "middle", gap: s.fitGap, rotate: it.rotate || 0 };
    var l = setText(doc, txt, bx, o, st, name);
    if (it.flip) l.resize(100, -100, AnchorPosition.MIDDLECENTER);
    if (outline) outlineLayer(doc, l, outline, st.color);
    if (it.op != null) l.opacity = it.op;
    if (it.grit && s.layGrit > 0) distressMask(doc, l, Math.round(it.grit * s.layGrit / 50));
    if (!it.tape) return [l];
    var b = lb(l), px = b.h * 0.32, py = b.h * 0.2;
    var tape = layRect(doc, box(b.l - px, b.t - py, b.r + px, b.b + py), layColor(s, it.tape), null, "TAPE // " + it.tape);
    tape.move(l, ElementPlacement.PLACEAFTER);
    return [tape, l];
}
function pushAll(a, b) { for (var i = 0; i < b.length; i++) a.push(b[i]); }
/* labels that sit on the title's real edges (above-left, above-right, below...) */
function anchorBox(doc, T, an) {
    var h = T.h * (an.h || 0.09), g = T.h * (an.gap == null ? 0.05 : an.gap), w = T.w * (an.w || 0.62);
    var top = /^t/.test(an.pos) ? T.t - g - h : T.b + g;
    var l = /l$/.test(an.pos) ? T.l : (/r$/.test(an.pos) ? T.r - w : T.l + (T.w - w) / 2);
    return box(l, top, l + w, top + h);
}
/* Type size: shrink a text box toward the side it is aligned to */
function scaleBox(bx, it, k) {
    if (k >= 0.999) return bx;
    var w = bx.w * k, h = bx.h * k;
    var l = it.align == "left" ? bx.l : (it.align == "right" ? bx.r - w : bx.l + (bx.w - w) / 2);
    var t = it.valign == "top" ? bx.t : (it.valign == "bottom" ? bx.b - h : bx.t + (bx.h - h) / 2);
    return box(l, t, l + w, t + h);
}
function isPhoto(l) {
    return l && l.typename == "ArtLayer" && l.kind != LayerKind.TEXT && l.visible && !/^(LAYOUT|TITLE|ARTIST|CREDIT|EXTRA|SHAPE|SUBJECT|old subject|RAZOR)/.test(l.name);
}
/* the selected layer if it is a photo, else the top-most photo-like layer */
function pickPhoto(doc) {
    if (isPhoto(doc.activeLayer)) return doc.activeLayer;
    for (var i = 0; i < doc.layers.length; i++) if (isPhoto(doc.layers[i])) return doc.layers[i];
    return null;
}
function layHasBehind(lay) { for (var i = 0; i < lay.items.length; i++) if (lay.items[i].behind) return true; return false; }
function tLayout(doc, s) {
    var lay = RG.LAYOUTS[s.layout] || RG.LAYOUTS[0];
    var k = clamp((Number(s.layScale) || 80) / 100, 0.4, 1.3);
    var texts = { artist: s.layArtist, title: s.layTitle, sub: s.laySub, extra: s.layExtra };
    if (!splitLines(texts.title).length) throw new Error("Type a title first.");
    if (s.layReplace !== false) removeNamed(doc, /^LAYOUT \/\//);
    var subject = s.layBehind !== false ? findSubject(doc) : null;
    /* remove background: cut the subject out first so the title never covers it */
    if (!subject && s.layBehind !== false && s.layCutout !== false && layHasBehind(lay)) {
        var photo = pickPhoto(doc);
        if (photo) { try { doc.activeLayer = photo; fSubject(doc, s); subject = findSubject(doc); } catch (e) {} }
    }
    var front = [], back = [], T = null;
    for (var i = 0; i < lay.items.length; i++) {
        var it = lay.items[i];
        var dest = (it.behind && subject) ? back : front;
        var bx;
        if (it.anchor) {
            if (!T) continue;
            var an = it.anchor;
            if (!it.shape) an = withStyle(an, { h: (an.h || 0.09) * k, w: (an.w || 0.62) * k });
            var ab = anchorBox(doc, T, an);
            bx = ab;
            it = withStyle(it, { align: /l$/.test(it.anchor.pos) ? "left" : (/r$/.test(it.anchor.pos) ? "right" : "center"), valign: /^t/.test(it.anchor.pos) ? "bottom" : "top" });
        } else bx = fracBox(doc, it.box);
        if (!it.shape && !it.anchor) bx = scaleBox(bx, it, k);
        if (it.shape == "rect") { dest.push(layRect(doc, bx, layColor(s, it.color), it.op, "SHAPE // " + (it.color || "bar"))); continue; }
        if (it.shape == "frame") { dest.push(layFrame(doc, bx, it.w || 8, layColor(s, it.color), "SHAPE // frame")); continue; }
        var t = texts[it.role];
        if (!splitLines(t).length) continue;
        if (it.line) t = splitLines(t).join(" ");
        var nm = ROLE_NAME[it.role] + " // " + splitLines(t).join(" ").substr(0, 24);
        var made = [];
        if (it.repeat) {
            var n = it.repeat, rh = bx.h / n, pad = rh * 0.04;
            for (var k = 0; k < n; k++) {
                var rb = box(bx.l, bx.t + k * rh + pad, bx.r, bx.t + (k + 1) * rh - pad);
                var solid = (k == it.solid);
                pushAll(made, layText(doc, s, it, t, rb, nm + (solid ? "" : " (outline " + (k + 1) + ")"), solid ? 0 : it.outline));
            }
        } else pushAll(made, layText(doc, s, it, t, bx, nm, it.outline || 0));
        if (it.role == "title" && !T && made.length) {
            var tl = made[made.length - 1];
            T = it.repeat ? bx : lb(tl);
        }
        pushAll(dest, made);
    }
    var g = null, gb = null;
    if (back.length) {
        gb = groupOf(doc, back, "LAYOUT // " + lay.name + " (behind subject)");
        gb.move(subject, ElementPlacement.PLACEAFTER);
    }
    if (front.length) {
        g = groupOf(doc, front, "LAYOUT // " + lay.name);
        keepUnderFinish(doc, g);
    }
    doc.activeLayer = g || gb;
}

/* =====================================================================
   LOOKS: one-click recipes (same 22 looks as the 2.1 panel)
   ===================================================================== */
RG.STEPS = {
    grade: function (d, s) { fGrade(d, s); }, clarity: fClarity, crisp: fSharpen, glow: fGlow, halation: fHalation,
    chroma: fCA, leak: fLeak, vignette: fVignette, texture: fTexture, grain: fGrain, dust: fDust, vhs: fVHS
};
RG.TYPE_STEPS = { grunge: tGrunge, neon: tNeon, echo: kEcho, smear: kSmear, rgbSplit: kRGB, slice: kSlice, zoom: kZoom, warp: kWarp };

function mergedSettings(s, over) {
    var o = {}, k;
    for (k in s) o[k] = s[k];
    for (k in over) o[k] = over[k];
    return o;
}
function fLook(doc, s) {
    var lk = s.lookObj || RG.LOOKS[s.look];
    if (!lk) throw new Error("Pick a look first.");
    var ls = mergedSettings(s, lk.set || {});
    var i;
    if (s.lookWithType && lk.type && lk.type.length) {
        var al = doc.activeLayer;
        if (al.typename != "LayerSet" && !al.isBackgroundLayer) {
            for (i = 0; i < lk.type.length; i++) RG.TYPE_STEPS[lk.type[i]](doc, ls);
        }
    }
    var fin = finishGroup(doc);
    if (s.replacePrev !== false) { removeNamed(fin, /^LOOK \/\//); removeNamed(fin, /^GRADE \/\//); }
    var before = fin.layers.length;
    for (i = 0; i < lk.steps.length; i++) RG.STEPS[lk.steps[i]](doc, ls);
    fin = finishGroup(doc);
    var n = fin.layers.length - before;
    if (n > 0) {
        var fresh = [];
        for (i = 0; i < n; i++) fresh.push(fin.layers[i]);
        var g = fin.layerSets.add();
        g.name = "LOOK // " + lk.name;
        for (i = 0; i < fresh.length; i++) fresh[i].move(g, ElementPlacement.PLACEATEND);
        g.move(fin, ElementPlacement.PLACEATBEGINNING);
        g.opacity = s.lookStrength;
        doc.activeLayer = g;
    }
}

/* =====================================================================
   ONE-CLICK RAZOR FINISH
   ===================================================================== */
RG.CHAIN = [["grade", "Color grade"], ["clarity", "Clarity"], ["crisp", "Crisp high-pass"], ["glow", "Glow + bloom"],
    ["halation", "Halation"], ["chroma", "Chromatic aberration"], ["leak", "Light leak"], ["vignette", "Vignette"],
    ["texture", "Grunge texture"], ["grain", "Film grain"], ["dust", "Dust & scratches"], ["vhs", "VHS lines"]];
function fAll(doc, s) {
    for (var i = 0; i < RG.CHAIN.length; i++) if (s["fin_" + RG.CHAIN[i][0]]) RG.STEPS[RG.CHAIN[i][0]](doc, s);
}
function fToggle(doc, s) {
    var g = existingFinish(doc);
    if (!g) throw new Error("No RAZOR GRIT // FINISH group yet.");
    g.visible = !g.visible;
}
