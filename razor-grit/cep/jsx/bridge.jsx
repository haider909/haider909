/* =====================================================================
   CEP PANEL BRIDGE: the HTML panel calls these through evalScript.
   Every call returns a plain string: "OK", "ERR:<message>" or data.
   ===================================================================== */
function RG_run(act, s, replace) {
    try {
        if (act == "newcover") {
            var p0 = savePrefs(); setWorkPrefs();
            try { var ns = cloneDefaults(); for (var k0 in s) ns[k0] = s[k0]; newCover(ns); }
            finally { restorePrefs(p0); }
            return "OK";
        }
        if (!app.documents.length) return "ERR:Open your album art document first.";
        if (act == "undo") { stepBack(); return "OK"; }
        var A = RG.ACTIONS[act];
        if (!A) return "ERR:Unknown action " + act;
        var doc = app.activeDocument;
        if (doc.mode != DocumentMode.RGB) doc.changeMode(ChangeMode.RGB);
        if (doc.bitsPerChannel == BitsPerChannelType.THIRTYTWO) return "ERR:32-bit documents aren't supported. Switch to 8 or 16 bits (Image > Mode).";
        // live sliders: undo our own previous step first, so the effect is replaced, not stacked
        if (replace) {
            try { if (doc.activeHistoryState.name == "Razor Grit: " + A.label) stepBack(); } catch (e) {}
        }
        RG.s = cloneDefaults();
        for (var k in s) RG.s[k] = s[k];
        var err = runCore(act);
        if (err) return "ERR:" + err.message + (err.line ? " (line " + err.line + ")" : "");
        return "OK";
    } catch (e) {
        return "ERR:" + e.message + (e.line ? " (line " + e.line + ")" : "");
    }
}

/* "" = no document, otherwise "<kind>\t<layer name>\t<has subject>".
   Read through Action Manager only (fast, no DOM layer walk) and never throws. */
function RG_context() {
    try {
        if (!app.documents.length) return "";
        var d;
        try {
            var r = new ActionReference();
            r.putEnumerated(cTID("Lyr "), cTID("Ordn"), cTID("Trgt"));
            d = executeActionGet(r);
        } catch (e) { return "none\t\t" + RG_hasSubject(); }
        var name = d.hasKey(cTID("Nm  ")) ? d.getString(cTID("Nm  ")) : "";
        var kind = "pixel";
        if (d.hasKey(sTID("layerSection")) && typeIDToStringID(d.getEnumerationValue(sTID("layerSection"))) == "layerSectionStart") kind = "group";
        else if (d.hasKey(cTID("Bckg")) && d.getBoolean(cTID("Bckg"))) kind = "background";
        else if (d.hasKey(cTID("Txt "))) kind = "text";
        else if (d.hasKey(sTID("smartObject"))) kind = "smart";
        return kind + "\t" + name + "\t" + RG_hasSubject();
    } catch (e) { return ""; }
}

/* is there a SUBJECT layer? names only, through Action Manager, capped */
function RG_hasSubject() {
    try {
        var r = new ActionReference();
        r.putProperty(cTID("Prpr"), cTID("NmbL"));
        r.putEnumerated(cTID("Dcmn"), cTID("Ordn"), cTID("Trgt"));
        var n = executeActionGet(r).getInteger(cTID("NmbL"));
        for (var i = n; i >= 1 && i > n - 200; i--) {
            var r2 = new ActionReference();
            r2.putProperty(cTID("Prpr"), cTID("Nm  "));
            r2.putIndex(cTID("Lyr "), i);
            if (/^SUBJECT/.test(executeActionGet(r2).getString(cTID("Nm  ")))) return "1";
        }
    } catch (e) {}
    return "0";
}
