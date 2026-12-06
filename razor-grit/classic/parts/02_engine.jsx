
/* ---------------------------------------------------------------------
   SMALL HELPERS
   --------------------------------------------------------------------- */
function cTID(s) { return app.charIDToTypeID(s); }
function sTID(s) { return app.stringIDToTypeID(s); }
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function rnd(a, b) { return a + Math.random() * (b - a); }

function rgbColor(r, g, b) {
    var c = new SolidColor();
    c.rgb.red = clamp(Math.round(r), 0, 255);
    c.rgb.green = clamp(Math.round(g), 0, 255);
    c.rgb.blue = clamp(Math.round(b), 0, 255);
    return c;
}
function hexToRgb(h) {
    h = String(h).replace(/[^0-9a-fA-F]/g, "");
    if (h.length == 3) h = h.charAt(0) + h.charAt(0) + h.charAt(1) + h.charAt(1) + h.charAt(2) + h.charAt(2);
    if (h.length != 6) h = "FFFFFF";
    return [parseInt(h.substr(0, 2), 16), parseInt(h.substr(2, 2), 16), parseInt(h.substr(4, 2), 16)];
}
function hexColor(h) { var c = hexToRgb(h); return rgbColor(c[0], c[1], c[2]); }

function W(doc) { return doc.width.as("px"); }
function H(doc) { return doc.height.as("px"); }
/* scale factor so pixel-based finish effects look the same on any size (3000px = 1.0) */
function SF(doc) { return Math.max(0.25, Math.min(W(doc), H(doc)) / 3000); }

function requireLayer(doc) {
    var l = doc.activeLayer;
    if (l.typename == "LayerSet") throw new Error("Select a single text or pixel layer (not a group).");
    if (l.isBackgroundLayer) throw new Error("Select your TYPE layer first - the Background layer can't be used for this effect.");
    return l;
}
function rasterizeIfNeeded(l) {
    try {
        if (l.kind == LayerKind.TEXT || l.kind == LayerKind.SMARTOBJECT) l.rasterize(RasterizeType.ENTIRELAYER);
    } catch (e) {}
}
function newLayer(doc, name) { var l = doc.artLayers.add(); l.name = name; return l; }
function fillAll(doc, color) { doc.selection.selectAll(); doc.selection.fill(color); doc.selection.deselect(); }
function setBW() { app.foregroundColor = rgbColor(0, 0, 0); app.backgroundColor = rgbColor(255, 255, 255); }
function topActive(doc) { doc.activeLayer = doc.layers[0]; }

function groupAbove(doc, layer, name) {
    var g = doc.layerSets.add();
    g.name = name;
    g.move(layer, ElementPlacement.PLACEBEFORE);
    return g;
}
function groupBelow(doc, layer, name) {
    var g = doc.layerSets.add();
    g.name = name;
    g.move(layer, ElementPlacement.PLACEAFTER);
    return g;
}

/* Ctrl/Cmd+Alt+Shift+E — stamp everything visible into a new layer */
function stampVisible(doc, name) {
    var tmp = newLayer(doc, "__rg_tmp__");
    var d = new ActionDescriptor();
    d.putBoolean(cTID("Dplc"), true);
    executeAction(cTID("MrgV"), d, DialogModes.NO);
    var res = doc.activeLayer;
    if (res.name != "__rg_tmp__") {
        try { tmp.remove(); } catch (e) {}
        doc.activeLayer = res;
    }
    res.name = name;
    return res;
}

/* Ctrl/Cmd-click a layer thumbnail */
function loadTransparency() {
    var d = new ActionDescriptor();
    var r = new ActionReference(); r.putProperty(cTID("Chnl"), cTID("fsel"));
    d.putReference(cTID("null"), r);
    var r2 = new ActionReference(); r2.putEnumerated(cTID("Chnl"), cTID("Chnl"), cTID("Trsp"));
    d.putReference(cTID("T   "), r2);
    executeAction(cTID("setd"), d, DialogModes.NO);
}

function selectEllipse(left, top, right, bottom) {
    var d = new ActionDescriptor();
    var r = new ActionReference(); r.putProperty(cTID("Chnl"), cTID("fsel"));
    d.putReference(cTID("null"), r);
    var e = new ActionDescriptor();
    e.putUnitDouble(cTID("Top "), cTID("#Pxl"), top);
    e.putUnitDouble(cTID("Left"), cTID("#Pxl"), left);
    e.putUnitDouble(cTID("Btom"), cTID("#Pxl"), bottom);
    e.putUnitDouble(cTID("Rght"), cTID("#Pxl"), right);
    d.putObject(cTID("T   "), cTID("Elps"), e);
    d.putBoolean(cTID("AntA"), true);
    executeAction(cTID("setd"), d, DialogModes.NO);
}

/* add a white "reveal all" layer mask (mask becomes the edit target) */
function addRevealMask() {
    var d = new ActionDescriptor();
    d.putClass(cTID("Nw  "), cTID("Chnl"));
    var r = new ActionReference(); r.putEnumerated(cTID("Chnl"), cTID("Chnl"), cTID("Msk "));
    d.putReference(cTID("At  "), r);
    d.putEnumerated(cTID("Usng"), cTID("UsrM"), cTID("RvlA"));
    executeAction(cTID("Mk  "), d, DialogModes.NO);
}
/* go back to editing the layer pixels instead of the mask */
function targetRGB() {
    var d = new ActionDescriptor();
    var r = new ActionReference(); r.putEnumerated(cTID("Chnl"), cTID("Chnl"), cTID("RGB "));
    d.putReference(cTID("null"), r);
    d.putBoolean(cTID("MkVs"), false);
    executeAction(cTID("slct"), d, DialogModes.NO);
}

/* Blending Options > Advanced > Channels R / G / B */
function restrictChannels(list) {
    var map = { red: "Rd  ", green: "Grn ", blue: "Bl  " };
    var d = new ActionDescriptor();
    var r = new ActionReference(); r.putEnumerated(cTID("Lyr "), cTID("Ordn"), cTID("Trgt"));
    d.putReference(cTID("null"), r);
    var l = new ActionDescriptor();
    var al = new ActionList();
    for (var i = 0; i < list.length; i++) al.putEnumerated(cTID("Chnl"), cTID("Chnl"), cTID(map[list[i]]));
    l.putList(sTID("channelRestrictions"), al);
    d.putObject(cTID("T   "), cTID("Lyr "), l);
    executeAction(cTID("setd"), d, DialogModes.NO);
}
/* fallback if channel restriction isn't available: tint copy + Screen */
function tintScreen(doc, layer, ch) {
    var c = ch == "red" ? [255, 0, 0] : (ch == "green" ? [0, 255, 0] : [0, 0, 255]);
    rasterizeIfNeeded(layer);
    doc.activeLayer = layer;
    layer.transparentPixelsLocked = true;
    fillAll(doc, rgbColor(c[0], c[1], c[2]));
    layer.transparentPixelsLocked = false;
    layer.blendMode = BlendMode.SCREEN;
}
function splitChannel(doc, layer, ch) {
    doc.activeLayer = layer;
    try { restrictChannels([ch]); } catch (e) { tintScreen(doc, layer, ch); }
}

/* ---------------------------------------------------------------------
   FINISH GROUP — always kept on top of the stack
   --------------------------------------------------------------------- */
function finishGroup(doc) {
    var g = null;
    for (var i = 0; i < doc.layerSets.length; i++) {
        if (doc.layerSets[i].name == RG.FINISH) { g = doc.layerSets[i]; break; }
    }
    if (!g) {
        topActive(doc);
        g = doc.layerSets.add();
        g.name = RG.FINISH;
    }
    var top = doc.layers[0];
    if (!(top.typename == "LayerSet" && top.name == RG.FINISH)) g.move(top, ElementPlacement.PLACEBEFORE);
    return g;
}
function toFinish(doc, layer) {
    var g = finishGroup(doc);
    layer.move(g, ElementPlacement.PLACEATBEGINNING);
    doc.activeLayer = layer;
    return layer;
}
function existingFinish(doc) {
    for (var i = 0; i < doc.layerSets.length; i++) if (doc.layerSets[i].name == RG.FINISH) return doc.layerSets[i];
    return null;
}

/* ---------------------------------------------------------------------
   ADJUSTMENT / FILL LAYER BUILDERS (Action Manager)
   --------------------------------------------------------------------- */
function rgbDesc(c) {
    var d = new ActionDescriptor();
    d.putDouble(cTID("Rd  "), c[0]); d.putDouble(cTID("Grn "), c[1]); d.putDouble(cTID("Bl  "), c[2]);
    return d;
}
function makeAdjLayer(typeID, typeDesc) {
    var d = new ActionDescriptor();
    var r = new ActionReference(); r.putClass(cTID("AdjL"));
    d.putReference(cTID("null"), r);
    var l = new ActionDescriptor();
    l.putObject(cTID("Type"), typeID, typeDesc);
    d.putObject(cTID("Usng"), cTID("AdjL"), l);
    executeAction(cTID("Mk  "), d, DialogModes.NO);
}
function setAdjLayer(typeID, desc) {
    var d = new ActionDescriptor();
    var r = new ActionReference(); r.putEnumerated(cTID("AdjL"), cTID("Ordn"), cTID("Trgt"));
    d.putReference(cTID("null"), r);
    d.putObject(cTID("T   "), typeID, desc);
    executeAction(cTID("setd"), d, DialogModes.NO);
}
function finishAdj(doc, name, blend, opacity) {
    var L = doc.activeLayer;
    L.name = name;
    if (blend) L.blendMode = blend;
    if (opacity != undefined) L.opacity = opacity;
    return L;
}

/* channels: { c:[[x,y]...], r:[...], g:[...], b:[...] } */
function addCurves(doc, name, channels, blend, opacity) {
    var t = new ActionDescriptor();
    try { t.putEnumerated(sTID("presetKind"), sTID("presetKindType"), sTID("presetKindDefault")); } catch (e) {}
    makeAdjLayer(cTID("Crvs"), t);
    var cv = new ActionDescriptor();
    try { cv.putEnumerated(sTID("presetKind"), sTID("presetKindType"), sTID("presetKindCustom")); } catch (e) {}
    var adjs = new ActionList();
    var keys = { c: "Cmps", r: "Rd  ", g: "Grn ", b: "Bl  " };
    for (var k in keys) {
        if (!channels[k]) continue;
        var ch = new ActionDescriptor();
        var cr = new ActionReference(); cr.putEnumerated(cTID("Chnl"), cTID("Chnl"), cTID(keys[k]));
        ch.putReference(cTID("Chnl"), cr);
        var pts = new ActionList();
        for (var i = 0; i < channels[k].length; i++) {
            var p = new ActionDescriptor();
            p.putDouble(cTID("Hrzn"), channels[k][i][0]);
            p.putDouble(cTID("Vrtc"), channels[k][i][1]);
            pts.putObject(cTID("Pnt "), p);
        }
        ch.putList(cTID("Crv "), pts);
        adjs.putObject(cTID("CrvA"), ch);
    }
    cv.putList(cTID("Adjs"), adjs);
    setAdjLayer(cTID("Crvs"), cv);
    return finishAdj(doc, name, blend, opacity);
}

function addHueSat(doc, name, hue, sat, light, blend, opacity) {
    var t = new ActionDescriptor();
    try { t.putEnumerated(sTID("presetKind"), sTID("presetKindType"), sTID("presetKindDefault")); } catch (e) {}
    t.putBoolean(cTID("Clrz"), false);
    makeAdjLayer(cTID("HStr"), t);
    var hs = new ActionDescriptor();
    try { hs.putEnumerated(sTID("presetKind"), sTID("presetKindType"), sTID("presetKindCustom")); } catch (e) {}
    var list = new ActionList();
    var a = new ActionDescriptor();
    a.putInteger(cTID("H   "), hue);
    a.putInteger(cTID("Strt"), sat);
    a.putInteger(cTID("Lght"), light);
    list.putObject(cTID("Hst2"), a);
    hs.putList(cTID("Adjs"), list);
    setAdjLayer(cTID("HStr"), hs);
    return finishAdj(doc, name, blend, opacity);
}

function cbDesc(sh, md, hl) {
    var d = new ActionDescriptor();
    var names = ["ShdL", "MdtL", "HghL"], vals = [sh, md, hl];
    for (var i = 0; i < 3; i++) {
        var l = new ActionList();
        for (var j = 0; j < 3; j++) l.putInteger(vals[i][j]);
        d.putList(cTID(names[i]), l);
    }
    d.putBoolean(cTID("PrsL"), true);
    return d;
}
function addColorBalance(doc, name, sh, md, hl, blend, opacity) {
    makeAdjLayer(cTID("ClrB"), cbDesc([0, 0, 0], [0, 0, 0], [0, 0, 0]));
    setAdjLayer(cTID("ClrB"), cbDesc(sh, md, hl));
    return finishAdj(doc, name, blend, opacity);
}

/* stops: [[ [r,g,b], location0to1 ], ...] */
function addGradientMap(doc, name, stops, blend, opacity) {
    var gm = new ActionDescriptor();
    var grad = new ActionDescriptor();
    grad.putString(cTID("Nm  "), "Razor Grit Map");
    grad.putEnumerated(cTID("GrdF"), cTID("GrdF"), cTID("CstS"));
    grad.putDouble(cTID("Intr"), 4096);
    var clrs = new ActionList();
    for (var i = 0; i < stops.length; i++) {
        var st = new ActionDescriptor();
        st.putObject(cTID("Clr "), cTID("RGBC"), rgbDesc(stops[i][0]));
        st.putEnumerated(cTID("Type"), cTID("Clry"), cTID("UsrS"));
        st.putInteger(cTID("Lctn"), Math.round(stops[i][1] * 4096));
        st.putInteger(cTID("Mdpn"), 50);
        clrs.putObject(cTID("Clrt"), st);
    }
    grad.putList(cTID("Clrs"), clrs);
    var trns = new ActionList();
    var locs = [0, 4096];
    for (var k = 0; k < 2; k++) {
        var t = new ActionDescriptor();
        t.putUnitDouble(cTID("Opct"), cTID("#Prc"), 100);
        t.putInteger(cTID("Lctn"), locs[k]);
        t.putInteger(cTID("Mdpn"), 50);
        trns.putObject(cTID("TrnS"), t);
    }
    grad.putList(cTID("Trns"), trns);
    gm.putObject(cTID("Grad"), cTID("Grdn"), grad);
    makeAdjLayer(cTID("GdMp"), gm);
    return finishAdj(doc, name, blend, opacity);
}

function addSolidFill(doc, name, rgb, blend, opacity) {
    var d = new ActionDescriptor();
    var r = new ActionReference(); r.putClass(sTID("contentLayer"));
    d.putReference(cTID("null"), r);
    var l = new ActionDescriptor();
    var solid = new ActionDescriptor();
    solid.putObject(cTID("Clr "), cTID("RGBC"), rgbDesc(rgb));
    l.putObject(cTID("Type"), sTID("solidColorLayer"), solid);
    d.putObject(cTID("Usng"), sTID("contentLayer"), l);
    executeAction(cTID("Mk  "), d, DialogModes.NO);
    return finishAdj(doc, name, blend, opacity);
}

/* =====================================================================
   TYPE  — create / grunge / neon
   ===================================================================== */
function tCreate(doc, s) {
    var l = doc.artLayers.add();
    l.kind = LayerKind.TEXT;
    var t = l.textItem;
    t.contents = String(s.text).replace(/\|/g, "\r");
    try { t.font = s.font; } catch (e) {}
    t.size = s.size;
    t.color = hexColor(s.color);
    t.tracking = s.tracking;
    t.justification = Justification.CENTER;
    if (s.caps) t.capitalization = TextCase.ALLCAPS;
    t.position = [W(doc) / 2, H(doc) / 2 + s.size * 0.35];
    l.name = "TYPE // " + String(s.text).replace(/\|/g, " ").substr(0, 28);
    var f = existingFinish(doc);
    if (f) l.move(f, ElementPlacement.PLACEAFTER);
    doc.activeLayer = l;
}

function tGrunge(doc, s) {
    var src = requireLayer(doc);
    var d = src.duplicate(src, ElementPlacement.PLACEBEFORE);
    d.name = src.name.replace(/ \(editable\)$/, "") + " // GRIT";
    d.visible = true;
    doc.activeLayer = d;
    rasterizeIfNeeded(d);
    if (!/\(editable\)$/.test(src.name)) src.name = src.name + " (editable)";
    src.visible = false;

    // 1 — chewed, rough edges
    if (s.rough > 0) d.applyRipple(Math.round(s.rough * 3), RippleSize.SMALL);

    // 2 — inner print texture
    if (s.texture > 0) {
        d.transparentPixelsLocked = true;
        d.applyAddNoise(clamp(s.texture * 0.7, 1, 400), NoiseDistribution.UNIFORM, true);
        d.transparentPixelsLocked = false;
    }

    // 3 — eroded / worn-out ink (non-destructive mask you can paint on)
    if (s.erosion > 0) {
        setBW();
        addRevealMask();
        d.applyClouds();
        d.applyAddNoise(clamp(20 + s.erosion * 0.8, 1, 400), NoiseDistribution.GAUSSIAN, true);
        d.applyMedianNoise(1);
        var lo = Math.round(clamp(s.erosion * 1.3, 1, 200));
        d.adjustLevels(lo, Math.min(255, lo + 35), 1.0, 0, 255);
        targetRGB();
    }
}

function tNeon(doc, s) {
    var src = requireLayer(doc);
    var col = hexColor(s.glowColor);
    var passes = [[s.glowRad * 3, 55, "Neon Haze"], [s.glowRad, 90, "Neon Glow"], [Math.max(1, s.glowRad * 0.25), 100, "Neon Core"]];
    var grp = groupBelow(doc, src, "TYPE // NEON " + String(s.glowColor).toUpperCase());
    for (var i = 0; i < passes.length; i++) {
        var g = src.duplicate(grp, ElementPlacement.PLACEATBEGINNING);
        g.visible = true;
        g.name = passes[i][2];
        doc.activeLayer = g;
        rasterizeIfNeeded(g);
        g.transparentPixelsLocked = true;
        fillAll(doc, col);
        g.transparentPixelsLocked = false;
        g.applyGaussianBlur(clamp(passes[i][0], 0.5, 250));
        g.blendMode = BlendMode.SCREEN;
        g.opacity = passes[i][1];
    }
    doc.activeLayer = src;
}

/* =====================================================================
   KINETIC
   ===================================================================== */
function kEcho(doc, s) {
    var src = requireLayer(doc);
    var n = Math.round(s.echoCount);
    var grp = groupBelow(doc, src, "KINETIC // ECHO x" + n);
    var col = hexColor(s.color);
    try { if (src.kind == LayerKind.TEXT) col = src.textItem.color; } catch (e) {}
    if (s.echoTintOn && s.echoTint) col = hexColor(s.echoTint);
    for (var i = 1; i <= n; i++) {
        var d = src.duplicate(grp, ElementPlacement.PLACEATEND);
        d.visible = true;
        d.name = "Echo " + i;
        doc.activeLayer = d;
        if (s.echoScale) {
            var sc = clamp(100 - s.echoScale * i, 5, 400);
            d.resize(sc, sc, AnchorPosition.MIDDLECENTER);
        }
        if (s.echoRot) d.rotate(s.echoRot * i, AnchorPosition.MIDDLECENTER);
        d.translate(s.echoX * i, s.echoY * i);
        var op = clamp(100 - (s.echoFade / n) * i, 1, 100);
        d.opacity = op;
        if (s.echoOutline) {
            loadTransparency();
            var o = doc.artLayers.add();
            o.move(d, ElementPlacement.PLACEBEFORE);
            doc.activeLayer = o;
            doc.selection.stroke(col, clamp(Math.round(s.outlineW), 1, 250), StrokeLocation.CENTER, ColorBlendMode.NORMAL, 100, false);
            doc.selection.deselect();
            o.opacity = op;
            o.name = "Echo Outline " + i;
            d.remove();
        } else if (s.echoTintOn) {
            rasterizeIfNeeded(d);
            doc.activeLayer = d;
            doc.selection.selectAll();
            doc.selection.fill(hexColor(s.echoTint), ColorBlendMode.NORMAL, 100, true);
            doc.selection.deselect();
        }
    }
    doc.activeLayer = src;
}

function kSmear(doc, s) {
    var src = requireLayer(doc);
    var a = s.smearAngle * Math.PI / 180;
    var grp = groupBelow(doc, src, "KINETIC // MOTION SMEAR");
    var passes = [[s.smearDist, 85, "Smear"], [s.smearDist * 2.2, 55, "Smear Trail"]];
    for (var i = 0; i < passes.length; i++) {
        var d = src.duplicate(grp, ElementPlacement.PLACEATEND);
        d.visible = true;
        d.name = passes[i][2];
        doc.activeLayer = d;
        rasterizeIfNeeded(d);
        var dist = clamp(Math.round(passes[i][0]), 1, 999);
        d.applyMotionBlur(s.smearAngle, dist);
        // push the trail behind the letters so it reads as movement
        d.translate(-Math.cos(a) * dist * 0.5, Math.sin(a) * dist * 0.5);
        d.opacity = passes[i][1];
    }
    doc.activeLayer = src;
}

function kWarp(doc, s) {
    var src = requireLayer(doc);
    if (src.kind == LayerKind.TEXT) {
        var ti = src.textItem;
        ti.warpStyle = WarpStyle[RG.WARPS[s.warpStyle][1]];
        ti.warpDirection = Direction.HORIZONTAL;
        ti.warpBend = clamp(s.warpBend, -100, 100);
        ti.warpHorizontalDistortion = 0;
        ti.warpVerticalDistortion = 0;
    } else {
        var d = src.duplicate(src, ElementPlacement.PLACEBEFORE);
        d.name = src.name + " // WAVE";
        d.visible = true;
        doc.activeLayer = d;
        rasterizeIfNeeded(d);
        src.visible = false;
        var amp = Math.max(2, Math.abs(Math.round(s.warpBend)));
        d.applyWave(1, 120, 360, 1, amp, 100, 100, WaveType.SINE, UndefinedAreas.REPEATEDGEPIXELS, Math.floor(Math.random() * 9999));
    }
}

function kRGB(doc, s) {
    var src = requireLayer(doc);
    var off = s.rgbOffset;
    var grp = groupAbove(doc, src, "KINETIC // RGB SPLIT");
    var defs = [["red", -off, -off * 0.15], ["green", 0, 0], ["blue", off, off * 0.15]];
    for (var i = 0; i < defs.length; i++) {
        var d = src.duplicate(grp, ElementPlacement.PLACEATEND);
        d.visible = true;
        d.name = "Split " + defs[i][0].toUpperCase();
        splitChannel(doc, d, defs[i][0]);
        d.translate(defs[i][1], defs[i][2]);
    }
    src.visible = false;
    doc.activeLayer = grp;
}

function kSlice(doc, s) {
    var src = requireLayer(doc);
    var d = src.duplicate(src, ElementPlacement.PLACEBEFORE);
    d.name = src.name + " // SLICE GLITCH";
    d.visible = true;
    doc.activeLayer = d;
    rasterizeIfNeeded(d);
    src.visible = false;
    var b = d.bounds;
    var top = b[1].as("px"), bottom = b[3].as("px"), w = W(doc);
    var span = Math.max(4, bottom - top);
    for (var i = 0; i < s.slices; i++) {
        var y = top + Math.random() * span;
        var hh = 2 + Math.random() * Math.max(4, span / 9);
        var dx = Math.round((Math.random() * 2 - 1) * s.sliceShift);
        if (!dx) continue;
        doc.selection.select([[0, y], [w, y], [w, y + hh], [0, y + hh]]);
        try { doc.selection.translate(dx, 0); } catch (e) {}
    }
    doc.selection.deselect();
}

function kZoom(doc, s) {
    var src = requireLayer(doc);
    var grp = groupBelow(doc, src, "KINETIC // ZOOM BURST");
    var passes = [[s.zoom, 80], [Math.min(100, s.zoom * 1.8), 50]];
    for (var i = 0; i < passes.length; i++) {
        var d = src.duplicate(grp, ElementPlacement.PLACEATEND);
        d.visible = true;
        d.name = "Zoom " + (i + 1);
        doc.activeLayer = d;
        rasterizeIfNeeded(d);
        d.applyRadialBlur(clamp(Math.round(passes[i][0]), 1, 100), RadialBlurMethod.ZOOM, RadialBlurBest.GOOD);
        d.opacity = passes[i][1];
    }
    doc.activeLayer = src;
}

/* =====================================================================
   FINISH — overlays for the final touch
   ===================================================================== */
function fGrain(doc, s) {
    topActive(doc);
    var l = newLayer(doc, "FINISH // Film Grain");
    fillAll(doc, rgbColor(128, 128, 128));
    l.applyAddNoise(clamp(s.grainAmt, 1, 400), NoiseDistribution.GAUSSIAN, !s.grainColor);
    if (s.grainSize > 0) {
        l.applyGaussianBlur(clamp(s.grainSize * 0.6 * SF(doc), 0.1, 250));
        l.adjustLevels(95, 160, 1.0, 0, 255);
    }
    l.blendMode = BlendMode.OVERLAY;
    l.opacity = s.grainOp;
    toFinish(doc, l);
}

function fGlow(doc, s) {
    topActive(doc);
    var r = clamp(s.glowRadius * SF(doc), 1, 250);
    var l = stampVisible(doc, "FINISH // Glow");
    l.adjustLevels(clamp(Math.round(s.glowThr), 0, 253), 255, 1.0, 0, 255);
    var l2 = l.duplicate();
    l.applyGaussianBlur(r);
    l.blendMode = BlendMode.SCREEN;
    l.opacity = s.glowInt;
    l2.name = "FINISH // Bloom";
    l2.applyGaussianBlur(clamp(r * 3, 1, 250));
    l2.blendMode = BlendMode.SCREEN;
    l2.opacity = clamp(s.glowInt * 0.6, 0, 100);
    toFinish(doc, l);
    toFinish(doc, l2);
}

function fVignette(doc, s) {
    topActive(doc);
    var w = W(doc), h = H(doc);
    var l = newLayer(doc, "FINISH // Vignette");
    var m = (s.vigAmt / 100) * Math.min(w, h) * 0.12;
    selectEllipse(m - w * 0.08, m - h * 0.08, w - m + w * 0.08, h - m + h * 0.08);
    doc.selection.invert();
    doc.selection.fill(rgbColor(0, 0, 0));
    doc.selection.deselect();
    var blur = clamp((s.vigSoft / 100) * Math.min(w, h) * 0.12, 1, 250);
    l.applyGaussianBlur(blur);
    if (s.vigSoft > 50) l.applyGaussianBlur(blur);
    l.blendMode = BlendMode.MULTIPLY;
    l.opacity = clamp(s.vigAmt + 20, 0, 100);
    toFinish(doc, l);
}

function fLeak(doc, s) {
    topActive(doc);
    var w = W(doc), h = H(doc);
    var st = RG.LEAKS[s.leakStyle];
    var corner = s.leakCorner == 4 ? Math.floor(Math.random() * 4) : s.leakCorner;
    var cx = (corner % 2 == 0) ? 0 : w;
    var cy = (corner < 2) ? 0 : h;
    var R = Math.min(w, h) * 0.55;
    var l = newLayer(doc, "FINISH // Light Leak (" + st[0] + ")");
    selectEllipse(cx - R, cy - R, cx + R, cy + R);
    doc.selection.fill(rgbColor(st[1][0], st[1][1], st[1][2]));
    var R2 = R * 0.45;
    var ix = cx == 0 ? R2 * 0.3 : -R2 * 0.3, iy = cy == 0 ? R2 * 0.3 : -R2 * 0.3;
    selectEllipse(cx + ix - R2, cy + iy - R2, cx + ix + R2, cy + iy + R2);
    doc.selection.fill(rgbColor(st[2][0], st[2][1], st[2][2]));
    // diagonal streak
    var sx = cx == 0 ? 1 : -1, sy = cy == 0 ? 1 : -1;
    var L = Math.min(w, h) * 0.9, T = Math.min(w, h) * 0.06;
    doc.selection.select([[cx, cy], [cx + sx * L, cy + sy * (L * 0.55)], [cx + sx * L, cy + sy * (L * 0.55 + T)], [cx, cy + sy * T * 3]]);
    doc.selection.fill(rgbColor(st[2][0], st[2][1], st[2][2]), ColorBlendMode.NORMAL, 45);
    doc.selection.deselect();
    var blur = clamp(R * 0.3, 2, 250);
    l.applyGaussianBlur(blur);
    l.applyGaussianBlur(blur);
    l.blendMode = BlendMode.SCREEN;
    l.opacity = s.leakOp;
    toFinish(doc, l);
}

function fDust(doc, s) {
    topActive(doc);
    var h = H(doc);
    // specks
    var l = newLayer(doc, "FINISH // Dust");
    fillAll(doc, rgbColor(0, 0, 0));
    l.applyAddNoise(clamp(30 + s.dustAmt * 0.7, 1, 400), NoiseDistribution.GAUSSIAN, true);
    var lo = Math.round(clamp(252 - s.dustAmt * 0.35, 200, 253));
    l.adjustLevels(lo, 255, 1.0, 0, 255);
    l.applyGaussianBlur(clamp(0.5 * SF(doc) + 0.2, 0.1, 5));
    l.adjustLevels(0, 140, 1.0, 0, 255);
    l.blendMode = BlendMode.SCREEN;
    l.opacity = 85;
    // scratches
    var sc = newLayer(doc, "FINISH // Scratches");
    fillAll(doc, rgbColor(0, 0, 0));
    sc.applyAddNoise(60, NoiseDistribution.GAUSSIAN, true);
    sc.adjustLevels(253, 255, 1.0, 0, 255);
    sc.applyMotionBlur(90, clamp(Math.round(h * 0.18), 10, 999));
    sc.adjustLevels(0, clamp(Math.round(40 - s.dustAmt * 0.2), 4, 60), 1.0, 0, 255);
    sc.blendMode = BlendMode.SCREEN;
    sc.opacity = clamp(30 + s.dustAmt * 0.5, 0, 100);
    toFinish(doc, l);
    toFinish(doc, sc);
}

function fVHS(doc, s) {
    topActive(doc);
    var l = newLayer(doc, "FINISH // VHS Lines");
    fillAll(doc, rgbColor(128, 128, 128));
    l.applyAddNoise(60, NoiseDistribution.GAUSSIAN, true);
    l.applyMotionBlur(0, clamp(Math.round(W(doc) * 0.3), 10, 999));
    l.adjustLevels(112, 144, 1.0, 0, 255);
    l.blendMode = BlendMode.OVERLAY;
    l.opacity = s.vhsOp;
    toFinish(doc, l);
}

function fCA(doc, s) {
    topActive(doc);
    var base = stampVisible(doc, "CA Base");
    var k = s.ca * 0.12;
    var r = base.duplicate(); r.name = "CA Red";
    splitChannel(doc, r, "red");
    r.resize(100 + k, 100 + k, AnchorPosition.MIDDLECENTER);
    var b = base.duplicate(); b.name = "CA Blue";
    splitChannel(doc, b, "blue");
    b.resize(100 - k, 100 - k, AnchorPosition.MIDDLECENTER);
    var g = doc.layerSets.add();
    g.name = "CA";
    g.move(base, ElementPlacement.PLACEBEFORE);
    b.move(g, ElementPlacement.PLACEATEND);
    r.move(g, ElementPlacement.PLACEATEND);
    base.move(g, ElementPlacement.PLACEATEND);
    var m;
    try { m = g.merge(); m.name = "FINISH // Chromatic Aberration"; toFinish(doc, m); }
    catch (e) { g.name = "FINISH // Chromatic Aberration"; toFinish(doc, g); }
}

function fSharpen(doc, s) {
    topActive(doc);
    var l = stampVisible(doc, "FINISH // Crisp (High Pass)");
    l.applyHighPass(clamp(s.sharpen * SF(doc), 0.1, 250));
    l.desaturate();
    l.blendMode = BlendMode.OVERLAY;
    l.opacity = 70;
    toFinish(doc, l);
}

function fTexture(doc, s) {
    topActive(doc);
    var l = newLayer(doc, "FINISH // Grunge Texture");
    setBW();
    fillAll(doc, rgbColor(128, 128, 128));
    l.applyClouds();
    l.applyDifferenceClouds();
    l.applyAddNoise(12, NoiseDistribution.UNIFORM, true);
    l.adjustLevels(0, 255, 1.0, 80, 175);
    l.blendMode = BlendMode.OVERLAY;
    l.opacity = s.texOp;
    toFinish(doc, l);
}

