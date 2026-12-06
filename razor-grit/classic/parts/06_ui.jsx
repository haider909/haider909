/* =====================================================================
   ACTION TABLE
   ===================================================================== */
RG.ACTIONS = {
    autofit:  { label: "Auto-Fit Type",      fn: tAutoFit },
    refit:    { label: "Re-Fit",             fn: tRefit },
    layout:   { label: "Smart Layout",       fn: tLayout },
    look:     { label: "Look",               fn: fLook },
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
    halation: { label: "Halation",           fn: fHalation },
    clarity:  { label: "Clarity",            fn: fClarity },
    vignette: { label: "Vignette",           fn: fVignette },
    leak:     { label: "Light Leak",         fn: fLeak },
    dust:     { label: "Dust & Scratches",   fn: fDust },
    vhs:      { label: "VHS Lines",          fn: fVHS },
    ca:       { label: "Chromatic Aberration", fn: fCA },
    sharpen:  { label: "Crisp (High Pass)",  fn: fSharpen },
    texture:  { label: "Grunge Texture",     fn: fTexture },
    grade:    { label: "Color Grade",        fn: fGrade },
    all:      { label: "RAZOR FINISH",       fn: fAll },
    toggle:   { label: "Before / After",     fn: fToggle, noHistory: true },
    exportjpg:{ label: "Export JPG",         fn: exportJPG, noHistory: true }
};

/* =====================================================================
   UI: dark, grungy, one tab per stage of the cover
   ===================================================================== */
function showUI() {
    var s = RG.s;
    var C = {};
    var RED = [0.91, 0.16, 0.17, 1], DIM = [0.56, 0.54, 0.52, 1], INK = [0.93, 0.91, 0.89, 1];
    var w = new Window("dialog", "RAZOR GRIT " + RG.VERSION + "  -  by " + RG.AUTHOR);
    w.orientation = "column";
    w.alignChildren = ["fill", "top"];
    w.spacing = 6;
    w.margins = [12, 10, 12, 10];
    function pen(ctrl, rgba) { try { ctrl.graphics.foregroundColor = ctrl.graphics.newPen(ctrl.graphics.PenType.SOLID_COLOR, rgba, 1); } catch (e) {} }
    function bg(ctrl, rgb) { try { ctrl.graphics.backgroundColor = ctrl.graphics.newBrush(ctrl.graphics.BrushType.SOLID_COLOR, rgb); } catch (e) {} }
    function font(ctrl, size, bold) { try { ctrl.graphics.font = ScriptUI.newFont("dialog", bold ? "BOLD" : "REGULAR", size); } catch (e) {} }
    bg(w, [0.055, 0.055, 0.06]);

    // ---- header -------------------------------------------------------
    var hd = w.add("group");
    hd.orientation = "row"; hd.alignChildren = ["left", "center"]; hd.spacing = 12;
    var logoOk = false;
    try { hd.add("image", undefined, RG.LOGO); logoOk = true; } catch (e) {}
    if (!logoOk) { var t1 = hd.add("statictext", undefined, "RAZOR / GRIT"); font(t1, 26, true); pen(t1, INK); }
    var hr = hd.add("group"); hr.orientation = "column"; hr.alignChildren = ["left", "top"]; hr.spacing = 1;
    var t2 = hr.add("statictext", undefined, "AUTO-FIT TYPE  /  LOOKS  /  KINETIC  /  FINISH  /  GRADE"); pen(t2, DIM);
    var t3 = hr.add("statictext", undefined, "Select a layer, set the sliders, press a red-labelled button."); pen(t3, DIM);
    var bar = w.add("panel"); bar.preferredSize = [-1, 3]; bg(bar, [0.91, 0.16, 0.17]);

    // ---- builders -----------------------------------------------------
    function col(parent) { var g = parent.add("group"); g.orientation = "column"; g.alignChildren = ["fill", "top"]; g.spacing = 6; return g; }
    function row(parent) { var g = parent.add("group"); g.orientation = "row"; g.alignChildren = ["fill", "top"]; g.spacing = 10; return g; }
    function panel(parent, title) {
        var p = parent.add("panel", undefined, title);
        p.orientation = "column"; p.alignChildren = ["fill", "top"];
        p.margins = [10, 16, 10, 8]; p.spacing = 3;
        bg(p, [0.085, 0.085, 0.09]);
        return p;
    }
    function lbl(g, label) { var st = g.add("statictext", undefined, label); st.preferredSize = [84, -1]; pen(st, DIM); return st; }
    function slider(p, label, key, min, max, tip) {
        var g = p.add("group"); g.spacing = 4;
        lbl(g, label);
        var sl = g.add("slider", undefined, s[key], min, max); sl.preferredSize = [140, -1];
        var et = g.add("edittext", undefined, String(s[key])); et.characters = 4;
        if (tip) { sl.helpTip = tip; et.helpTip = tip; }
        sl.onChanging = function () { et.text = String(Math.round(sl.value)); };
        et.onChange = function () { var v = parseFloat(et.text); if (isNaN(v)) v = s[key]; v = clamp(v, min, max); sl.value = v; et.text = String(v); };
        C[key] = function () { var v = parseFloat(et.text); return isNaN(v) ? s[key] : clamp(v, min, max); };
    }
    function textField(p, label, key, chars, tip, multiline) {
        var g = p.add("group"); g.spacing = 4; g.alignChildren = ["left", "top"];
        lbl(g, label);
        var val = String(s[key]);
        if (multiline) val = val.replace(/\|/g, "\r");
        var et = g.add("edittext", undefined, val, multiline ? { multiline: true, wantReturn: true } : undefined);
        et.characters = chars || 18;
        if (multiline) et.preferredSize = [-1, 58];
        if (tip) et.helpTip = tip;
        C[key] = function () { return multiline ? String(et.text).replace(/\r\n|\r|\n/g, "|") : et.text; };
    }
    function check(p, label, key, tip) {
        var cb = p.add("checkbox", undefined, label); cb.value = !!s[key];
        if (tip) cb.helpTip = tip;
        C[key] = function () { return cb.value; };
    }
    function drop(p, label, key, items, tip, onChange) {
        var g = p.add("group"); g.spacing = 4;
        lbl(g, label);
        var dd = g.add("dropdownlist", undefined, items); dd.preferredSize = [196, -1];
        dd.selection = clamp(s[key], 0, items.length - 1);
        if (tip) dd.helpTip = tip;
        if (onChange) dd.onChange = function () { onChange(dd.selection ? dd.selection.index : 0); };
        C[key] = function () { return dd.selection ? dd.selection.index : 0; };
        return dd;
    }
    function dropName(p, label, key, names, tip) {
        var g = p.add("group"); g.spacing = 4;
        lbl(g, label);
        var dd = g.add("dropdownlist", undefined, names); dd.preferredSize = [196, -1];
        var idx = 0;
        for (var i = 0; i < names.length; i++) if (names[i] == s[key]) idx = i;
        dd.selection = idx;
        if (tip) dd.helpTip = tip;
        C[key] = function () { return dd.selection ? names[dd.selection.index] : names[0]; };
    }
    function button(p, label, act, tip) {
        var b = p.add("button", undefined, label);
        if (tip) b.helpTip = tip;
        b.onClick = function () { collect(); RG.action = act; w.close(1); };
        return b;
    }
    function hint(p, txt) { var h = p.add("statictext", undefined, txt, { multiline: true }); pen(h, DIM); return h; }
    function names(arr) { var o = []; for (var i = 0; i < arr.length; i++) o.push(arr[i][0]); return o; }

    var tabs = w.add("tabbedpanel");
    tabs.alignChildren = ["fill", "top"];
    function tab(title) { var t = tabs.add("tab", undefined, title); t.alignChildren = ["fill", "top"]; t.margins = 10; bg(t, [0.07, 0.07, 0.075]); return t; }

    // ---- TAB: AUTO-FIT -------------------------------------------------
    var tA = tab(" AUTO-FIT TYPE ");
    var ra = row(tA), a1 = col(ra), a2 = col(ra);
    var pF = panel(a1, "01  AUTO-FIT: type anything, it sets itself");
    textField(pF, "Text", "fitText", 22, "Press Enter for a new line. In STACK mode every line becomes the same width.", true);
    drop(pF, "Mode", "fitMode", RG.FIT_MODES, "STACK: justified title block. FIT: as big as fits. STRETCH: fills the box exactly.");
    drop(pF, "Fit into", "fitArea", RG.FIT_AREAS, "'My marquee selection' = draw a box with the Marquee tool (M) before opening Razor Grit.");
    slider(pF, "Margin %", "fitMargin", 0, 30, "Space between the text and the edge of the area.");
    drop(pF, "Align", "fitAlign", RG.ALIGNS);
    drop(pF, "Vertical", "fitVAlign", RG.VALIGNS);
    slider(pF, "Line gap %", "fitGap", 0, 20, "STACK: the gap between lines, as a % of the width.");
    check(pF, "Vertical text (rotate 90°)", "fitVertical", "FIT / STRETCH only.");
    var bSet = button(pF, "SET TYPE", "autofit", "Create the text and fit it into the area.");
    bSet.preferredSize = [-1, 34];
    button(pF, "RE-FIT SELECTED", "refit", "After editing the words: select the text layer or AUTO-FIT group and re-fit it into the area above.");
    hint(pF, "Tip: draw a marquee anywhere, choose 'My marquee\nselection', and SET TYPE fills exactly that box.");

    var pY = panel(a2, "02  SMART LAYOUT: artist + title + credit");
    textField(pY, "Artist", "layArtist", 22);
    textField(pY, "Title", "layTitle", 22, "One line per row.", true);
    textField(pY, "Credit", "laySub", 22, "Optional, e.g. PROD. HAIDER RAZA");
    var layNames = []; for (var li = 0; li < RG.LAYOUTS.length; li++) layNames.push(RG.LAYOUTS[li].name);
    var layHint = null;
    drop(pY, "Layout", "layout", layNames, "Cover layout.", function (i) { if (layHint) layHint.text = RG.LAYOUTS[i].desc; });
    layHint = hint(pY, (RG.LAYOUTS[s.layout] || RG.LAYOUTS[0]).desc);
    layHint.preferredSize = [300, 30];
    button(pY, "BUILD LAYOUT", "layout", "Set artist, title and credit into the layout, auto-fitted.");
    var pT = panel(a2, "03  FONTS & COLOR");
    textField(pT, "Title font", "font", 16, "PostScript name: Impact, Arial-Black, BebasNeue-Regular, Futura-Bold...");
    textField(pT, "Title color", "color", 8, "Hex, e.g. F2EDE4");
    slider(pT, "Title track", "tracking", -200, 1000);
    textField(pT, "Artist font", "font2", 16, "Font for artist and credit lines.");
    textField(pT, "Artist color", "color2", 8);
    slider(pT, "Artist track", "tracking2", -200, 1500, "Wide (300-600) = spaced-out label look.");
    check(pT, "ALL CAPS", "caps");

    // ---- TAB: LOOKS ----------------------------------------------------
    var tL = tab(" LOOKS ");
    var rl = row(tL), l1 = col(rl), l2 = col(rl);
    var pLL = panel(l1, "22 ONE-CLICK LOOKS");
    var items = [];
    for (var i = 0; i < RG.LOOKS.length; i++) items.push(RG.LOOKS[i].name + "    [" + RG.LOOKS[i].genre + "]");
    var lst = pLL.add("listbox", undefined, items);
    lst.preferredSize = [290, 360];
    lst.selection = clamp(s.look, 0, items.length - 1);
    C.look = function () { return lst.selection ? lst.selection.index : 0; };
    var pLD = panel(l2, "LOOK");
    var lkName = pLD.add("statictext", undefined, ""); font(lkName, 16, true); pen(lkName, INK); lkName.preferredSize = [300, -1];
    var lkDesc = pLD.add("statictext", undefined, "", { multiline: true }); lkDesc.preferredSize = [300, 44]; pen(lkDesc, DIM);
    var lkRec = pLD.add("statictext", undefined, "", { multiline: true }); lkRec.preferredSize = [300, 60]; pen(lkRec, DIM);
    function showLook(ix) {
        var lk = RG.LOOKS[ix]; if (!lk) return;
        lkName.text = lk.name.toUpperCase();
        lkDesc.text = lk.desc;
        var st = [];
        for (var k = 0; k < lk.steps.length; k++) st.push(lk.steps[k] == "grade" ? "Grade (" + lk.set.grade + ")" : lk.steps[k]);
        lkRec.text = "Recipe: " + st.join(" > ") + (lk.type && lk.type.length ? "\nType FX: " + lk.type.join(", ") : "");
    }
    lst.onChange = function () { if (lst.selection) showLook(lst.selection.index); };
    lst.onDoubleClick = function () { collect(); RG.action = "look"; w.close(1); };
    showLook(lst.selection ? lst.selection.index : 0);
    slider(pLD, "Strength", "lookStrength", 1, 100, "Opacity of the look's group.");
    check(pLD, "Also style the selected type layer", "lookWithType", "Apply the look's type FX (grunge, RGB split...) to the selected layer first.");
    var bLook = button(pLD, "APPLY LOOK", "look", "Apply the selected look as one undo step. Double-clicking a look works too.");
    bLook.preferredSize = [-1, 36];
    hint(pLD, "Each look lands in its own group inside\nRAZOR GRIT // FINISH, so you can lower its\nopacity or delete it later.");

    // ---- TAB: TYPE FX --------------------------------------------------
    var tT = tab(" TYPE FX ");
    var r1 = row(tT), c1 = col(r1), c2 = col(r1);
    var pG = panel(c1, "GRUNGE  (selected layer)");
    slider(pG, "Erosion", "erosion", 0, 100, "Worn-out ink. It's a real layer mask you can paint on.");
    slider(pG, "Rough edges", "rough", 0, 100);
    slider(pG, "Ink texture", "texture", 0, 100);
    button(pG, "GRUNGE IT", "grunge");
    hint(pG, "Originals are kept hidden as \"(editable)\".\nPaint the mask white to restore letters,\nblack to wear them more.");
    var pN = panel(c1, "NEON GLOW");
    textField(pN, "Glow color", "glowColor", 8);
    slider(pN, "Glow radius", "glowRad", 1, 120);
    button(pN, "ADD NEON GLOW", "neon");
    var pC = panel(c2, "CREATE TYPE (manual size)");
    textField(pC, "Text", "text", 20, "Use | for a new line.");
    slider(pC, "Size (px)", "size", 10, 1200);
    button(pC, "CREATE TYPE LAYER", "create");
    hint(pC, "Uses the title font, color and tracking\nfrom the AUTO-FIT TYPE tab.");

    // ---- TAB: MOTION ---------------------------------------------------
    var tK = tab(" MOTION ");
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

    // ---- TAB: FINISH ---------------------------------------------------
    var tF = tab(" FINISH ");
    var r3 = row(tF), f1 = col(r3), f2 = col(r3);
    var pGr = panel(f1, "FILM GRAIN");
    slider(pGr, "Amount", "grainAmt", 1, 100);
    slider(pGr, "Grain size", "grainSize", 0, 5);
    slider(pGr, "Opacity", "grainOp", 1, 100);
    check(pGr, "Color grain", "grainColor");
    button(pGr, "ADD GRAIN", "grain");
    var pGl = panel(f1, "GLOW + BLOOM / HALATION");
    slider(pGl, "Threshold", "glowThr", 0, 250);
    slider(pGl, "Radius", "glowRadius", 1, 200);
    slider(pGl, "Intensity", "glowInt", 1, 100);
    button(pGl, "ADD GLOW", "glow");
    textField(pGl, "Halation", "halColor", 8, "Film halation color (red-orange).");
    slider(pGl, "Hal. radius", "halRadius", 1, 200);
    slider(pGl, "Hal. opacity", "halOp", 1, 100);
    button(pGl, "ADD HALATION", "halation");
    var pD = panel(f1, "DUST & SCRATCHES");
    slider(pD, "Amount", "dustAmt", 1, 100);
    button(pD, "ADD DUST", "dust");
    var pV = panel(f2, "VIGNETTE / LIGHT LEAK");
    slider(pV, "Vignette", "vigAmt", 1, 100);
    slider(pV, "Softness", "vigSoft", 1, 100);
    button(pV, "ADD VIGNETTE", "vignette");
    drop(pV, "Leak", "leakStyle", names(RG.LEAKS));
    drop(pV, "Corner", "leakCorner", RG.CORNERS);
    slider(pV, "Opacity", "leakOp", 1, 100);
    button(pV, "ADD LIGHT LEAK", "leak");
    var pX = panel(f2, "DETAIL / TEXTURE");
    slider(pX, "Clarity", "clarity", 1, 100);
    button(pX, "CLARITY", "clarity");
    slider(pX, "Crispness", "sharpen", 1, 15);
    button(pX, "CRISP (HIGH PASS)", "sharpen");
    slider(pX, "Chroma shift", "ca", 1, 20);
    button(pX, "CHROMATIC ABERRATION", "ca");
    slider(pX, "VHS lines", "vhsOp", 1, 100);
    button(pX, "ADD VHS LINES", "vhs");
    slider(pX, "Texture", "texOp", 1, 100);
    button(pX, "ADD GRUNGE TEXTURE", "texture");

    // ---- TAB: GRADE ----------------------------------------------------
    var tG = tab(" GRADE / EXPORT ");
    var r4 = row(tG), g1 = col(r4), g2 = col(r4);
    var pCg = panel(g1, "COLOR GRADE  (18 looks)");
    dropName(pCg, "Grade", "grade", RG.GRADE_NAMES, "Built from real adjustment layers.");
    slider(pCg, "Intensity", "gradeInt", 1, 100);
    button(pCg, "APPLY GRADE", "grade");
    hint(pCg, "Open the GRADE group to fine-tune the\ncurves and colors.");
    var pEx = panel(g1, "EXPORT");
    check(pEx, "Resize to 3000 px (Spotify / Apple Music)", "export3000");
    button(pEx, "EXPORT sRGB JPG", "exportjpg");
    button(pEx, "BEFORE / AFTER (toggle FINISH group)", "toggle");
    var pA = panel(g2, "RAZOR FINISH  -  one click, in this order:");
    for (var ci = 0; ci < RG.CHAIN.length; ci++) check(pA, (ci < 9 ? "0" : "") + (ci + 1) + "   " + RG.CHAIN[ci][1], "fin_" + RG.CHAIN[ci][0]);
    var big = button(pA, "RAZOR FINISH", "all", "Run every ticked step as one undo step.");
    big.preferredSize = [-1, 40];

    tabs.selection = tabs.children[clamp(s.tab, 0, tabs.children.length - 1)];

    // ---- footer -------------------------------------------------------
    var ft = w.add("group");
    ft.alignment = ["fill", "bottom"];
    var tip = ft.add("statictext", undefined, "Each effect = ONE undo step (Ctrl/Cmd+Z). Hover any control for help. The panel reopens after every effect.");
    tip.alignment = ["fill", "center"]; pen(tip, DIM);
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
