/* =====================================================================
   TYPE STYLES (live layer effects) · PLACE TEXTURE FILE · NEW COVER
   ===================================================================== */
function tStyles(doc, s) {
    var l = requireLayer(doc);
    if (!s.styStroke && !s.styShadow && !s.styGlow) throw new Error("Tick at least one style (stroke, shadow or glow).");
    var k = SF(doc);
    var fx = new ActionDescriptor();
    fx.putUnitDouble(cTID("Scl "), cTID("#Prc"), 100);
    if (s.styStroke) {
        var st = new ActionDescriptor();
        st.putBoolean(cTID("enab"), true);
        st.putEnumerated(cTID("Styl"), cTID("FStl"), cTID("OutF"));
        st.putEnumerated(cTID("PntT"), cTID("FrFl"), cTID("SClr"));
        st.putEnumerated(cTID("Md  "), cTID("BlnM"), cTID("Nrml"));
        st.putUnitDouble(cTID("Opct"), cTID("#Prc"), 100);
        st.putUnitDouble(cTID("Sz  "), cTID("#Pxl"), Math.max(1, Math.round(s.styStrokeW * k)));
        st.putObject(cTID("Clr "), cTID("RGBC"), rgbDesc(hexToRgb(s.styStrokeC)));
        fx.putObject(cTID("FrFX"), cTID("FrFX"), st);
    }
    if (s.styShadow) {
        var sh = new ActionDescriptor();
        sh.putBoolean(cTID("enab"), true);
        sh.putEnumerated(cTID("Md  "), cTID("BlnM"), cTID("Mltp"));
        sh.putObject(cTID("Clr "), cTID("RGBC"), rgbDesc([0, 0, 0]));
        sh.putUnitDouble(cTID("Opct"), cTID("#Prc"), s.styShadowOp);
        sh.putBoolean(cTID("uglg"), false);
        sh.putUnitDouble(cTID("lagl"), cTID("#Ang"), 120);
        sh.putUnitDouble(cTID("Dstn"), cTID("#Pxl"), Math.round(s.styShadowD * k));
        sh.putUnitDouble(cTID("Ckmt"), cTID("#Pxl"), 0);
        sh.putUnitDouble(cTID("blur"), cTID("#Pxl"), Math.round(s.styShadowD * 1.5 * k));
        sh.putUnitDouble(cTID("Nose"), cTID("#Prc"), 0);
        sh.putBoolean(cTID("AntA"), false);
        fx.putObject(cTID("DrSh"), cTID("DrSh"), sh);
    }
    if (s.styGlow) {
        var g = new ActionDescriptor();
        g.putBoolean(cTID("enab"), true);
        g.putEnumerated(cTID("Md  "), cTID("BlnM"), cTID("Scrn"));
        g.putObject(cTID("Clr "), cTID("RGBC"), rgbDesc(hexToRgb(s.glowColor)));
        g.putUnitDouble(cTID("Opct"), cTID("#Prc"), 75);
        g.putEnumerated(cTID("GlwT"), cTID("BETE"), cTID("SfBL"));
        g.putUnitDouble(cTID("Ckmt"), cTID("#Pxl"), 0);
        g.putUnitDouble(cTID("blur"), cTID("#Pxl"), Math.max(1, Math.round(s.glowRad * k)));
        g.putUnitDouble(cTID("Nose"), cTID("#Prc"), 0);
        g.putUnitDouble(cTID("ShdN"), cTID("#Prc"), 0);
        g.putBoolean(cTID("AntA"), false);
        g.putUnitDouble(cTID("Inpr"), cTID("#Prc"), 50);
        fx.putObject(cTID("OrGl"), cTID("OrGl"), g);
    }
    var d = new ActionDescriptor();
    var r = new ActionReference();
    r.putProperty(cTID("Prpr"), cTID("Lefx"));
    r.putEnumerated(cTID("Lyr "), cTID("Ordn"), cTID("Trgt"));
    d.putReference(cTID("null"), r);
    d.putObject(cTID("T   "), cTID("Lefx"), fx);
    executeAction(cTID("setd"), d, DialogModes.NO);
    doc.activeLayer = l;
}

var TEX_BLENDS = { overlay: "OVERLAY", softLight: "SOFTLIGHT", multiply: "MULTIPLY", screen: "SCREEN", hardLight: "HARDLIGHT" };
function fPlaceTexture(doc, s) {
    var f = s.texturePath ? new File(s.texturePath) : File.openDialog("Pick a texture image");
    if (!f) return;
    if (!f.exists) throw new Error("Texture file not found: " + f.fsName);
    var fin = finishGroup(doc);
    doc.activeLayer = fin;
    var d = new ActionDescriptor();
    d.putPath(cTID("null"), f);
    d.putEnumerated(cTID("FTcs"), cTID("QCSt"), cTID("Qcsa"));
    executeAction(cTID("Plc "), d, DialogModes.NO);
    var l = doc.activeLayer;
    var b = lb(l);
    if (b.w > 0 && b.h > 0) {
        var sc = Math.max(W(doc) / b.w, H(doc) / b.h) * 100;
        l.resize(sc, sc, AnchorPosition.MIDDLECENTER);
        b = lb(l);
        l.translate(W(doc) / 2 - (b.l + b.w / 2), H(doc) / 2 - (b.t + b.h / 2));
    }
    l.name = "TEXTURE // " + decodeURI(f.name).replace(/\.[^.]+$/, "");
    l.blendMode = BlendMode[TEX_BLENDS[s.texFileBlend] || "OVERLAY"];
    l.opacity = s.texFileOp;
    toFinish(doc, l);
}

function newCover(s) {
    var n = Number(s.newSize) || 3000;
    var doc = app.documents.add(UnitValue(n, "px"), UnitValue(n, "px"), 300, "Razor Grit Cover " + n,
        NewDocumentMode.RGB, DocumentFill.WHITE);
    fillAll(doc, rgbColor(10, 10, 10));
    return doc;
}

function stepBack() {
    var d = new ActionDescriptor();
    var r = new ActionReference();
    r.putEnumerated(cTID("HstS"), cTID("Ordn"), cTID("Prvs"));
    d.putReference(cTID("null"), r);
    executeAction(cTID("slct"), d, DialogModes.NO);
}

/* =====================================================================
   SUBJECT CUTOUT · DISTRESS MASK · REPLACE HELPERS
   ===================================================================== */
function loadLuminosity() {
    var d = new ActionDescriptor();
    var r = new ActionReference(); r.putProperty(cTID("Chnl"), cTID("fsel"));
    d.putReference(cTID("null"), r);
    var r2 = new ActionReference(); r2.putEnumerated(cTID("Chnl"), cTID("Chnl"), cTID("RGB "));
    d.putReference(cTID("T   "), r2);
    executeAction(cTID("setd"), d, DialogModes.NO);
}
function revealSelectionMask() {
    var d = new ActionDescriptor();
    d.putClass(cTID("Nw  "), cTID("Chnl"));
    var r = new ActionReference(); r.putEnumerated(cTID("Chnl"), cTID("Chnl"), cTID("Msk "));
    d.putReference(cTID("At  "), r);
    d.putEnumerated(cTID("Usng"), cTID("UsrM"), cTID("RvlS"));
    executeAction(cTID("Mk  "), d, DialogModes.NO);
}
/* worn print texture as a layer mask on any layer or group (text stays editable) */
function distressMask(doc, target, amt) {
    if (!amt) return;
    var t = doc.artLayers.add();
    t.name = "__rg_grit__";
    try { t.move(doc.layers[0], ElementPlacement.PLACEBEFORE); } catch (e) {}
    doc.activeLayer = t;
    setBW();
    fillAll(doc, rgbColor(255, 255, 255));
    t.applyClouds();
    t.applyAddNoise(clamp(20 + amt * 0.8, 1, 400), NoiseDistribution.GAUSSIAN, true);
    t.applyMedianNoise(1);
    var lo = Math.round(clamp(amt * 1.3, 1, 200));
    t.adjustLevels(lo, Math.min(255, lo + 35), 1.0, 0, 255);
    loadLuminosity();
    t.remove();
    doc.activeLayer = target;
    try { revealSelectionMask(); } catch (e) {}
    try { doc.selection.deselect(); } catch (e) {}
}

/* the cut-out subject: the top-most layer whose name starts with SUBJECT */
function findSubject(parent) {
    for (var i = 0; i < parent.layers.length; i++) {
        var l = parent.layers[i];
        if (/^SUBJECT/.test(l.name)) return l;
        if (l.typename == "LayerSet" && l.name != RG.FINISH) { var f = findSubject(l); if (f) return f; }
    }
    return null;
}
/* Select Subject (or your own selection) -> masked copy above the photo, works on Smart Objects */
function fSubject(doc, s) {
    var src = doc.activeLayer;
    if (src.typename == "LayerSet") throw new Error("Select your photo layer (not a group), then click again.");
    if (!selectionBox(doc)) {
        try {
            var d = new ActionDescriptor();
            d.putBoolean(sTID("sampleAllLayers"), false);
            executeAction(sTID("autoCutout"), d, DialogModes.NO);
        } catch (e) {
            throw new Error("Select Subject isn't available here. Make a selection around your subject (Quick Selection, Pen...) and click again.");
        }
        if (!selectionBox(doc)) throw new Error("No subject found. Make a selection around your subject and click again.");
    }
    var old = findSubject(doc);
    if (old && old != src) { try { old.name = old.name.replace(/^SUBJECT/, "old subject"); } catch (e) {} }
    var cut = src.duplicate(src, ElementPlacement.PLACEBEFORE);
    cut.name = "SUBJECT // cutout";
    cut.visible = true;
    doc.activeLayer = cut;
    revealSelectionMask();
    try { doc.selection.deselect(); } catch (e) {}
}

/* remove earlier results so a new look / grade / layout replaces the last one */
function removeNamed(parent, re) {
    for (var i = parent.layers.length - 1; i >= 0; i--) {
        var l = parent.layers[i];
        if (re.test(l.name)) { try { l.remove(); } catch (e) {} }
    }
}

/* live sliders: set the opacity of the newest look / grade group */
function fOpacity(doc, s) {
    var fin = existingFinish(doc);
    if (!fin) throw new Error("Nothing to adjust yet.");
    var re = s.opTarget == "look" ? /^LOOK \/\// : /^GRADE \/\//;
    for (var i = 0; i < fin.layers.length; i++) {
        if (re.test(fin.layers[i].name)) { fin.layers[i].opacity = s.opTarget == "look" ? s.lookStrength : s.gradeInt; return; }
    }
    throw new Error("Nothing to adjust yet.");
}
