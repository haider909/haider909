#target photoshop
/*
<javascriptresource>
<name>Razor Grit - by Haider Raza</name>
<category>RazorGrit</category>
<about>RAZOR GRIT v1.0 - Grunge typography, kinetic type and final-touch overlays for album art. Designed for Haider Raza.</about>
<enableinfo>true</enableinfo>
</javascriptresource>
*/

/* =====================================================================
   R A Z O R   G R I T   v1.0
   Grunge Type  •  Kinetic Type  •  Final Touch  •  Color Grade
   Designed & named for HAIDER RAZA — album cover designer / producer

   Works in Photoshop CS6 → Photoshop 2026 (Win + Mac).
   Every effect is a single Undo step and is built non-destructively:
   originals are kept (hidden) and everything lands in named layers /
   groups so you can tweak opacity, masks and blend modes afterwards.
   ===================================================================== */

app.bringToFront();

var RG = {
    NAME: "RAZOR GRIT",
    VERSION: "1.0",
    AUTHOR: "Haider Raza",
    FINISH: "RAZOR GRIT // FINISH",
    action: null,
    current: null,
    error: null,
    s: null
};

/* ---------------------------------------------------------------------
   DEFAULT SETTINGS
   --------------------------------------------------------------------- */
RG.defaults = {
    tab: 0,
    // TYPE
    text: "HAIDER RAZA", font: "Impact", size: 220, tracking: 60, color: "F2EDE4", caps: true,
    erosion: 40, rough: 30, texture: 25,
    glowColor: "FF2A2A", glowRad: 30,
    // KINETIC
    echoCount: 6, echoX: 0, echoY: 45, echoScale: 3, echoRot: 0, echoFade: 85, echoOutline: true, outlineW: 3,
    smearAngle: 0, smearDist: 140,
    warpStyle: 0, warpBend: 35,
    rgbOffset: 12,
    slices: 14, sliceShift: 70,
    zoom: 35,
    // FINISH
    grainAmt: 18, grainSize: 1, grainOp: 60, grainColor: false,
    glowThr: 170, glowRadius: 40, glowInt: 55,
    vigAmt: 55, vigSoft: 60,
    leakStyle: 0, leakCorner: 1, leakOp: 55,
    dustAmt: 50,
    // GRADE + EXTRAS
    grade: 0, gradeInt: 80,
    ca: 5, sharpen: 2, vhsOp: 20, texOp: 35,
    fin_grade: true, fin_sharp: true, fin_glow: true, fin_ca: true, fin_leak: false,
    fin_vig: true, fin_tex: false, fin_grain: true, fin_dust: true,
    export3000: true
};

RG.WARPS = [
    ["Wave", "WAVE"], ["Flag", "FLAG"], ["Arc", "ARC"], ["Arch", "ARCH"], ["Bulge", "BULGE"],
    ["Rise", "RISE"], ["Fish", "FISH"], ["Fisheye", "FISHEYE"], ["Inflate", "INFLATE"],
    ["Squeeze", "SQUEEZE"], ["Twist", "TWIST"], ["Shell Upper", "SHELLUPPER"]
];

RG.LEAKS = [
    ["Warm Burn",    [255, 90, 20],  [255, 205, 90]],
    ["Magenta Haze", [255, 30, 120], [255, 150, 60]],
    ["Cold Leak",    [20, 110, 255], [120, 255, 240]],
    ["Red Room",     [255, 0, 0],    [255, 100, 0]],
    ["Toxic",        [60, 255, 40],  [230, 255, 80]]
];
RG.CORNERS = ["Top Left", "Top Right", "Bottom Left", "Bottom Right", "Random"];

RG.GRADES = [
    "Teal & Orange", "Faded Film", "Midnight Blue", "Blood Noir", "Sepia Dust", "Acid Rave",
    "Mono Noir", "Golden Hour", "Cyber Neon", "Cold Steel", "Bleach Bypass", "Purple Haze"
];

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

/* =====================================================================
   COLOR GRADE PRESETS
   ===================================================================== */
function fGrade(doc, s) {
    topActive(doc);
    var fg = finishGroup(doc);
    var name = RG.GRADES[s.grade];
    var sub = fg.layerSets.add();
    sub.name = "GRADE // " + name;
    var made = [];
    function keep(L) { made.push(L); }

    switch (s.grade) {
        case 0: // Teal & Orange
            keep(addCurves(doc, "Contrast", { c: [[0, 10], [64, 55], [128, 128], [192, 205], [255, 248]] }));
            keep(addColorBalance(doc, "Teal Shadows / Warm Highs", [-18, 0, 22], [6, 0, -6], [16, 4, -18]));
            keep(addHueSat(doc, "Saturation", 0, 8, 0));
            break;
        case 1: // Faded Film
            keep(addCurves(doc, "Lifted Blacks", { c: [[0, 38], [70, 72], [190, 196], [255, 238]] }));
            keep(addHueSat(doc, "Desat", 0, -22, 0));
            keep(addSolidFill(doc, "Warm Cast", [245, 220, 192], BlendMode.SOFTLIGHT, 25));
            break;
        case 2: // Midnight Blue
            keep(addGradientMap(doc, "Night Map", [[[5, 8, 30], 0], [[40, 90, 170], 0.55], [[210, 235, 255], 1]], BlendMode.SOFTLIGHT, 70));
            keep(addColorBalance(doc, "Blue Shadows", [-10, 0, 25], [-5, 0, 10], [0, 0, 0]));
            keep(addCurves(doc, "Contrast", { c: [[0, 0], [70, 55], [190, 200], [255, 255]] }));
            break;
        case 3: // Blood Noir
            keep(addGradientMap(doc, "Blood Map", [[[0, 0, 0], 0], [[120, 8, 12], 0.5], [[255, 235, 225], 1]], BlendMode.NORMAL, 85));
            keep(addCurves(doc, "Crush", { c: [[0, 0], [60, 40], [190, 210], [255, 255]] }));
            break;
        case 4: // Sepia Dust
            keep(addGradientMap(doc, "Sepia Map", [[[18, 10, 6], 0], [[150, 100, 62], 0.5], [[248, 232, 205], 1]], BlendMode.NORMAL, 80));
            keep(addCurves(doc, "Fade", { c: [[0, 20], [128, 130], [255, 245]] }));
            break;
        case 5: // Acid Rave
            keep(addGradientMap(doc, "Acid Map", [[[40, 0, 80], 0], [[255, 0, 150], 0.5], [[170, 255, 0], 1]], BlendMode.COLOR, 55));
            keep(addHueSat(doc, "Punch", 0, 20, 0));
            keep(addCurves(doc, "Contrast", { c: [[0, 0], [64, 50], [192, 210], [255, 255]] }));
            break;
        case 6: // Mono Noir
            keep(addHueSat(doc, "Mono", 0, -100, 0));
            keep(addCurves(doc, "Hard Contrast", { c: [[0, 0], [50, 25], [128, 128], [200, 225], [255, 255]] }));
            break;
        case 7: // Golden Hour
            keep(addColorBalance(doc, "Golden Balance", [8, 0, -10], [18, 6, -24], [10, 6, -14]));
            keep(addSolidFill(doc, "Sun Cast", [255, 169, 64], BlendMode.SOFTLIGHT, 25));
            keep(addCurves(doc, "Soft S", { c: [[0, 8], [64, 58], [192, 200], [255, 250]] }));
            break;
        case 8: // Cyber Neon
            keep(addGradientMap(doc, "Neon Map", [[[10, 0, 60], 0], [[255, 40, 180], 0.5], [[0, 240, 255], 1]], BlendMode.SOFTLIGHT, 75));
            keep(addHueSat(doc, "Neon Sat", 0, 18, 0));
            break;
        case 9: // Cold Steel
            keep(addHueSat(doc, "Steel Desat", 0, -40, 0));
            keep(addColorBalance(doc, "Cold Balance", [-12, 0, 16], [-6, 0, 8], [-4, 0, 6]));
            keep(addCurves(doc, "Contrast", { c: [[0, 0], [64, 52], [192, 205], [255, 255]] }));
            break;
        case 10: // Bleach Bypass
            keep(addHueSat(doc, "Bleach", 0, -55, 0));
            keep(addCurves(doc, "Silver Contrast", { c: [[0, 0], [55, 30], [128, 128], [200, 228], [255, 255]] }));
            break;
        case 11: // Purple Haze
            keep(addGradientMap(doc, "Haze Map", [[[20, 0, 40], 0], [[140, 40, 200], 0.5], [[255, 200, 240], 1]], BlendMode.SOFTLIGHT, 70));
            keep(addCurves(doc, "Lift", { c: [[0, 25], [128, 125], [255, 250]] }));
            keep(addColorBalance(doc, "Violet", [10, 0, 18], [6, 0, 8], [0, 0, 0]));
            break;
    }
    for (var i = 0; i < made.length; i++) made[i].move(sub, ElementPlacement.PLACEATBEGINNING);
    sub.move(fg, ElementPlacement.PLACEATBEGINNING);
    sub.opacity = s.gradeInt;
    doc.activeLayer = sub;
}

/* =====================================================================
   ONE-CLICK RAZOR FINISH
   ===================================================================== */
function fAll(doc, s) {
    if (s.fin_grade) fGrade(doc, s);
    if (s.fin_sharp) fSharpen(doc, s);
    if (s.fin_glow) fGlow(doc, s);
    if (s.fin_ca) fCA(doc, s);
    if (s.fin_leak) fLeak(doc, s);
    if (s.fin_vig) fVignette(doc, s);
    if (s.fin_tex) fTexture(doc, s);
    if (s.fin_grain) fGrain(doc, s);
    if (s.fin_dust) fDust(doc, s);
}

/* =====================================================================
   EXPORT — flattened sRGB JPG (3000 x 3000 for streaming platforms)
   ===================================================================== */
function exportJPG(doc, s) {
    var f = File.saveDialog("Export album cover as JPG", "JPEG:*.jpg");
    if (!f) return;
    if (!/\.jpe?g$/i.test(f.name)) f = new File(f.fsName + ".jpg");
    var dup = doc.duplicate("RazorGrit_export", true);
    try { dup.flatten(); } catch (e) {}
    if (dup.mode != DocumentMode.RGB) dup.changeMode(ChangeMode.RGB);
    if (dup.bitsPerChannel != BitsPerChannelType.EIGHT) dup.bitsPerChannel = BitsPerChannelType.EIGHT;
    if (s.export3000 && W(dup) != 3000) {
        var nh = Math.round(3000 * H(dup) / W(dup));
        try { dup.resizeImage(UnitValue(3000, "px"), UnitValue(nh, "px"), dup.resolution, ResampleMethod.BICUBICAUTOMATIC); }
        catch (e) { dup.resizeImage(UnitValue(3000, "px"), UnitValue(nh, "px"), dup.resolution, ResampleMethod.BICUBIC); }
    }
    try { dup.convertProfile("sRGB IEC61966-2.1", Intent.RELATIVECOLORIMETRIC, true, false); } catch (e) {}
    var o = new JPEGSaveOptions();
    o.quality = 12;
    o.embedColorProfile = true;
    o.formatOptions = FormatOptions.STANDARDBASELINE;
    dup.saveAs(f, o, true, Extension.LOWERCASE);
    dup.close(SaveOptions.DONOTSAVECHANGES);
    app.activeDocument = doc;
    alert("RAZOR GRIT\n\nCover exported:\n" + f.fsName);
}

/* =====================================================================
   ACTION TABLE
   ===================================================================== */
RG.ACTIONS = {
    create:   { label: "Create Type",        fn: tCreate },
    grunge:   { label: "Grunge Type",        fn: tGrunge },
    neon:     { label: "Neon Glow Type",     fn: tNeon },
    echo:     { label: "Kinetic Echo",       fn: kEcho },
    smear:    { label: "Motion Smear",       fn: kSmear },
    warp:     { label: "Kinetic Warp",       fn: kWarp },
    rgb:      { label: "RGB Split",          fn: kRGB },
    slice:    { label: "Slice Glitch",       fn: kSlice },
    zoom:     { label: "Zoom Burst",         fn: kZoom },
    grain:    { label: "Film Grain",         fn: fGrain },
    glow:     { label: "Glow + Bloom",       fn: fGlow },
    vignette: { label: "Vignette",           fn: fVignette },
    leak:     { label: "Light Leak",         fn: fLeak },
    dust:     { label: "Dust & Scratches",   fn: fDust },
    vhs:      { label: "VHS Lines",          fn: fVHS },
    ca:       { label: "Chromatic Aberration", fn: fCA },
    sharpen:  { label: "Crisp (High Pass)",  fn: fSharpen },
    texture:  { label: "Grunge Texture",     fn: fTexture },
    grade:    { label: "Color Grade",        fn: fGrade },
    all:      { label: "RAZOR FINISH",       fn: fAll },
    exportjpg:{ label: "Export JPG",         fn: exportJPG, noHistory: true }
};

/* =====================================================================
   RUNNER
   ===================================================================== */
function savePrefs() {
    return {
        ru: app.preferences.rulerUnits,
        tu: app.preferences.typeUnits,
        fg: app.foregroundColor,
        bg: app.backgroundColor,
        dlg: app.displayDialogs
    };
}
function setWorkPrefs() {
    app.preferences.rulerUnits = Units.PIXELS;
    app.preferences.typeUnits = TypeUnits.PIXELS;
    app.displayDialogs = DialogModes.NO;
}
function restorePrefs(p) {
    try {
        app.preferences.rulerUnits = p.ru;
        app.preferences.typeUnits = p.tu;
        app.foregroundColor = p.fg;
        app.backgroundColor = p.bg;
        app.displayDialogs = p.dlg;
    } catch (e) {}
}

function RG_exec() {
    try { RG.ACTIONS[RG.current].fn(app.activeDocument, RG.s); }
    catch (e) { RG.error = e; }
}

function runAction(act) {
    var A = RG.ACTIONS[act];
    var doc = app.activeDocument;
    RG.current = act;
    RG.error = null;
    var p = savePrefs();
    setWorkPrefs();
    try {
        if (A.noHistory) RG_exec();
        else doc.suspendHistory("Razor Grit: " + A.label, "RG_exec()");
    } catch (e) { RG.error = e; }
    restorePrefs(p);
    try { app.activeDocument.selection.deselect(); } catch (e) {}
    if (RG.error) {
        alert("RAZOR GRIT - " + A.label + "\n\n" + RG.error.message +
              (RG.error.line ? "\n(line " + RG.error.line + ")" : ""));
    }
}

function checkDocument() {
    if (!app.documents.length) {
        alert("RAZOR GRIT\n\nOpen your album art document first.");
        return false;
    }
    var doc = app.activeDocument;
    if (doc.mode != DocumentMode.RGB) {
        if (confirm("RAZOR GRIT works in RGB.\nConvert this document to RGB now?")) doc.changeMode(ChangeMode.RGB);
        else return false;
    }
    if (doc.bitsPerChannel == BitsPerChannelType.THIRTYTWO) {
        alert("RAZOR GRIT\n\n32-bit documents don't support the filters used here.\nSwitch to 8 or 16 bits/channel (Image > Mode).");
        return false;
    }
    return true;
}

/* ---------------------------------------------------------------------
   SETTINGS PERSISTENCE
   --------------------------------------------------------------------- */
function cloneDefaults() {
    var o = {};
    for (var k in RG.defaults) o[k] = RG.defaults[k];
    return o;
}
function settingsFile() { return new File(Folder.userData + "/RazorGrit_HaiderRaza_settings.txt"); }
function loadSettings() {
    RG.s = cloneDefaults();
    try {
        var f = settingsFile();
        if (f.exists) {
            f.open("r"); var txt = f.read(); f.close();
            var o = eval(txt);
            for (var k in o) if (RG.defaults.hasOwnProperty(k) && typeof o[k] == typeof RG.defaults[k]) RG.s[k] = o[k];
        }
    } catch (e) {}
}
function saveSettings() {
    try { var f = settingsFile(); f.open("w"); f.write(RG.s.toSource()); f.close(); } catch (e) {}
}

/* =====================================================================
   UI
   ===================================================================== */
function showUI() {
    var s = RG.s;
    var C = {};
    var w = new Window("dialog", "RAZOR GRIT v" + RG.VERSION + "  -  by " + RG.AUTHOR);
    w.orientation = "column";
    w.alignChildren = ["fill", "top"];
    w.spacing = 6;
    w.margins = 12;

    // ---- header -------------------------------------------------------
    var hd = w.add("group");
    hd.orientation = "column";
    hd.alignChildren = ["center", "top"];
    hd.spacing = 0;
    var t1 = hd.add("statictext", undefined, "R A Z O R   G R I T");
    var t2 = hd.add("statictext", undefined, "GRUNGE TYPE  /  KINETIC  /  FINAL TOUCH  /  COLOR GRADE");
    var t3 = hd.add("statictext", undefined, "designed for  HAIDER RAZA");
    try {
        t1.graphics.font = ScriptUI.newFont("dialog", "BOLD", 26);
        t1.graphics.foregroundColor = t1.graphics.newPen(t1.graphics.PenType.SOLID_COLOR, [0.93, 0.16, 0.16, 1], 1);
        t3.graphics.foregroundColor = t3.graphics.newPen(t3.graphics.PenType.SOLID_COLOR, [0.6, 0.6, 0.6, 1], 1);
    } catch (e) {}

    // ---- builders -----------------------------------------------------
    function col(parent) { var g = parent.add("group"); g.orientation = "column"; g.alignChildren = ["fill", "top"]; g.spacing = 6; return g; }
    function row(parent) { var g = parent.add("group"); g.orientation = "row"; g.alignChildren = ["fill", "top"]; g.spacing = 10; return g; }
    function panel(parent, title) {
        var p = parent.add("panel", undefined, title);
        p.orientation = "column"; p.alignChildren = ["fill", "top"];
        p.margins = [10, 16, 10, 8]; p.spacing = 3;
        return p;
    }
    function slider(p, label, key, min, max) {
        var g = p.add("group"); g.spacing = 4;
        var st = g.add("statictext", undefined, label); st.preferredSize = [92, -1];
        var sl = g.add("slider", undefined, s[key], min, max); sl.preferredSize = [140, -1];
        var et = g.add("edittext", undefined, String(s[key])); et.characters = 4;
        sl.onChanging = function () { et.text = String(Math.round(sl.value)); };
        et.onChange = function () {
            var v = parseFloat(et.text); if (isNaN(v)) v = s[key];
            v = clamp(v, min, max); sl.value = v; et.text = String(v);
        };
        C[key] = function () { var v = parseFloat(et.text); return isNaN(v) ? s[key] : clamp(v, min, max); };
    }
    function textField(p, label, key, chars) {
        var g = p.add("group"); g.spacing = 4;
        var st = g.add("statictext", undefined, label); st.preferredSize = [92, -1];
        var et = g.add("edittext", undefined, String(s[key])); et.characters = chars || 18;
        C[key] = function () { return et.text; };
    }
    function check(p, label, key) {
        var cb = p.add("checkbox", undefined, label); cb.value = !!s[key];
        C[key] = function () { return cb.value; };
    }
    function drop(p, label, key, items) {
        var g = p.add("group"); g.spacing = 4;
        var st = g.add("statictext", undefined, label); st.preferredSize = [92, -1];
        var dd = g.add("dropdownlist", undefined, items); dd.preferredSize = [180, -1];
        dd.selection = clamp(s[key], 0, items.length - 1);
        C[key] = function () { return dd.selection ? dd.selection.index : 0; };
    }
    function button(p, label, act) {
        var b = p.add("button", undefined, label);
        b.onClick = function () { collect(); RG.action = act; w.close(1); };
        return b;
    }
    function names(arr) { var o = []; for (var i = 0; i < arr.length; i++) o.push(arr[i][0]); return o; }
    function hint(p, txt) { var h = p.add("statictext", undefined, txt, { multiline: true }); try { h.graphics.foregroundColor = h.graphics.newPen(h.graphics.PenType.SOLID_COLOR, [0.55, 0.55, 0.55, 1], 1); } catch (e) {} return h; }

    var tabs = w.add("tabbedpanel");
    tabs.alignChildren = ["fill", "top"];

    // ---- TAB 1 : TYPE -------------------------------------------------
    var tT = tabs.add("tab", undefined, "  TYPE  ");
    tT.alignChildren = ["fill", "top"]; tT.margins = 10;
    var r1 = row(tT), c1 = col(r1), c2 = col(r1);
    var pC = panel(c1, "CREATE TYPE");
    textField(pC, "Text", "text", 20);
    hint(pC, "use  |  for a new line  (e.g. NIGHT|DRIVE)");
    textField(pC, "Font (PS name)", "font", 20);
    hint(pC, "e.g. Impact, Arial-Black, Futura-Bold, BebasNeue-Regular");
    slider(pC, "Size (px)", "size", 10, 1200);
    slider(pC, "Tracking", "tracking", -200, 1000);
    textField(pC, "Color (hex)", "color", 8);
    check(pC, "ALL CAPS", "caps");
    button(pC, "CREATE TYPE LAYER", "create");

    var pG = panel(c2, "GRUNGE  (on selected layer)");
    slider(pG, "Erosion", "erosion", 0, 100);
    slider(pG, "Rough Edges", "rough", 0, 100);
    slider(pG, "Ink Texture", "texture", 0, 100);
    button(pG, "GRUNGE IT", "grunge");
    var pN = panel(c2, "NEON GLOW TYPE");
    textField(pN, "Glow color", "glowColor", 8);
    slider(pN, "Glow radius", "glowRad", 1, 120);
    button(pN, "ADD NEON GLOW", "neon");
    hint(c2, "Originals are kept hidden as \"(editable)\".\nErosion lives in a layer mask - paint white\nto bring letters back, black to wear more.");

    // ---- TAB 2 : KINETIC ----------------------------------------------
    var tK = tabs.add("tab", undefined, "  KINETIC  ");
    tK.alignChildren = ["fill", "top"]; tK.margins = 10;
    var r2 = row(tK), k1 = col(r2), k2 = col(r2);
    var pE = panel(k1, "ECHO / REPEAT TRAIL");
    slider(pE, "Copies", "echoCount", 1, 30);
    slider(pE, "Offset X", "echoX", -400, 400);
    slider(pE, "Offset Y", "echoY", -400, 400);
    slider(pE, "Shrink %", "echoScale", -20, 20);
    slider(pE, "Rotate", "echoRot", -45, 45);
    slider(pE, "Fade", "echoFade", 0, 100);
    check(pE, "Outline echoes (hollow stroke)", "echoOutline");
    slider(pE, "Outline width", "outlineW", 1, 40);
    button(pE, "BUILD ECHO", "echo");
    var pR = panel(k1, "RGB SPLIT");
    slider(pR, "Offset", "rgbOffset", 1, 120);
    button(pR, "SPLIT RGB", "rgb");

    var pM = panel(k2, "MOTION SMEAR");
    slider(pM, "Angle", "smearAngle", -180, 180);
    slider(pM, "Distance", "smearDist", 5, 600);
    button(pM, "SMEAR", "smear");
    var pW = panel(k2, "WARP");
    drop(pW, "Style", "warpStyle", names(RG.WARPS));
    slider(pW, "Bend", "warpBend", -100, 100);
    button(pW, "WARP", "warp");
    var pS = panel(k2, "SLICE GLITCH / ZOOM BURST");
    slider(pS, "Slices", "slices", 1, 60);
    slider(pS, "Max shift", "sliceShift", 2, 600);
    button(pS, "SLICE GLITCH", "slice");
    slider(pS, "Zoom amount", "zoom", 1, 100);
    button(pS, "ZOOM BURST", "zoom");

    // ---- TAB 3 : FINISH -----------------------------------------------
    var tF = tabs.add("tab", undefined, "  FINISH  ");
    tF.alignChildren = ["fill", "top"]; tF.margins = 10;
    var r3 = row(tF), f1 = col(r3), f2 = col(r3);
    var pGr = panel(f1, "FILM GRAIN");
    slider(pGr, "Amount", "grainAmt", 1, 100);
    slider(pGr, "Grain size", "grainSize", 0, 5);
    slider(pGr, "Opacity", "grainOp", 1, 100);
    check(pGr, "Color grain", "grainColor");
    button(pGr, "ADD GRAIN", "grain");
    var pGl = panel(f1, "GLOW + BLOOM");
    slider(pGl, "Threshold", "glowThr", 0, 250);
    slider(pGl, "Radius", "glowRadius", 1, 200);
    slider(pGl, "Intensity", "glowInt", 1, 100);
    button(pGl, "ADD GLOW", "glow");
    var pD = panel(f1, "DUST & SCRATCHES");
    slider(pD, "Amount", "dustAmt", 1, 100);
    button(pD, "ADD DUST", "dust");

    var pV = panel(f2, "VIGNETTE");
    slider(pV, "Amount", "vigAmt", 1, 100);
    slider(pV, "Softness", "vigSoft", 1, 100);
    button(pV, "ADD VIGNETTE", "vignette");
    var pL = panel(f2, "LIGHT LEAK");
    drop(pL, "Style", "leakStyle", names(RG.LEAKS));
    drop(pL, "Corner", "leakCorner", RG.CORNERS);
    slider(pL, "Opacity", "leakOp", 1, 100);
    button(pL, "ADD LIGHT LEAK", "leak");
    var pX = panel(f2, "EXTRAS");
    slider(pX, "Chroma shift", "ca", 1, 20);
    button(pX, "CHROMATIC ABERRATION", "ca");
    slider(pX, "Crispness", "sharpen", 1, 15);
    button(pX, "CRISP (HIGH PASS)", "sharpen");
    slider(pX, "VHS lines", "vhsOp", 1, 100);
    button(pX, "ADD VHS LINES", "vhs");
    slider(pX, "Texture", "texOp", 1, 100);
    button(pX, "ADD GRUNGE TEXTURE", "texture");

    // ---- TAB 4 : GRADE & FINISH ---------------------------------------
    var tG = tabs.add("tab", undefined, "  GRADE  /  ONE-CLICK  ");
    tG.alignChildren = ["fill", "top"]; tG.margins = 10;
    var r4 = row(tG), g1 = col(r4), g2 = col(r4);
    var pCg = panel(g1, "COLOR GRADE");
    drop(pCg, "Look", "grade", RG.GRADES);
    slider(pCg, "Intensity", "gradeInt", 1, 100);
    button(pCg, "APPLY GRADE", "grade");
    hint(pCg, "Built from real adjustment layers - open the\nGRADE group to fine-tune curves & colors.");
    var pEx = panel(g1, "EXPORT");
    check(pEx, "Resize to 3000 px wide (Spotify / Apple Music)", "export3000");
    button(pEx, "EXPORT sRGB JPG", "exportjpg");

    var pA = panel(g2, "RAZOR FINISH  -  one click, in this order:");
    check(pA, "1  Color grade (look from the left)", "fin_grade");
    check(pA, "2  Crisp high-pass", "fin_sharp");
    check(pA, "3  Glow + bloom", "fin_glow");
    check(pA, "4  Chromatic aberration", "fin_ca");
    check(pA, "5  Light leak", "fin_leak");
    check(pA, "6  Vignette", "fin_vig");
    check(pA, "7  Grunge texture", "fin_tex");
    check(pA, "8  Film grain", "fin_grain");
    check(pA, "9  Dust & scratches", "fin_dust");
    hint(pA, "Uses the settings from the FINISH tab.");
    var big = button(pA, "RAZOR FINISH", "all");
    big.preferredSize = [-1, 40];

    tabs.selection = tabs.children[clamp(s.tab, 0, tabs.children.length - 1)];

    // ---- footer -------------------------------------------------------
    var ft = w.add("group");
    ft.alignment = ["fill", "bottom"];
    var tip = ft.add("statictext", undefined, "Each effect = ONE undo step (Ctrl/Cmd+Z).  The panel reopens after every effect.");
    tip.alignment = ["fill", "center"];
    var rs = ft.add("button", undefined, "Reset");
    var cl = ft.add("button", undefined, "Done", { name: "cancel" });
    rs.onClick = function () { RG.s = cloneDefaults(); RG.s.tab = tabIndex(); RG.action = "__reopen"; w.close(1); };
    cl.onClick = function () { collect(); RG.action = null; w.close(0); };

    function tabIndex() {
        for (var i = 0; i < tabs.children.length; i++) if (tabs.children[i] == tabs.selection) return i;
        return 0;
    }
    function collect() {
        for (var k in C) s[k] = C[k]();
        s.tab = tabIndex();
    }

    w.onClose = function () { if (RG.action === null) { try { collect(); } catch (e) {} } };
    return w.show();
}

/* =====================================================================
   MAIN LOOP
   ===================================================================== */
function main() {
    if (!checkDocument()) return;
    loadSettings();
    while (true) {
        RG.action = null;
        showUI();
        saveSettings();
        if (!RG.action) break;
        if (RG.action == "__reopen") continue;
        if (!app.documents.length) break;
        runAction(RG.action);
        try { app.refresh(); } catch (e) {}
    }
}

main();
