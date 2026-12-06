/* =====================================================================
   CEP PANEL BRIDGE: the HTML panel calls these through evalScript.
   Every call returns a plain string: "OK", "ERR:<message>" or data.
   ===================================================================== */
function RG_run(act, s) {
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
        RG.s = cloneDefaults();
        for (var k in s) RG.s[k] = s[k];
        var err = runCore(act);
        if (err) return "ERR:" + err.message + (err.line ? " (line " + err.line + ")" : "");
        return "OK";
    } catch (e) {
        return "ERR:" + e.message + (e.line ? " (line " + e.line + ")" : "");
    }
}

/* "" = no document, otherwise "<kind>\t<layer name>" */
function RG_context() {
    try {
        if (!app.documents.length) return "";
        var l;
        try { l = app.activeDocument.activeLayer; } catch (e) { return "none\t"; }
        if (!l) return "none\t";
        var kind = "pixel";
        if (l.typename == "LayerSet") kind = "group";
        else if (l.isBackgroundLayer) kind = "background";
        else if (l.kind == LayerKind.TEXT) kind = "text";
        else if (l.kind == LayerKind.SMARTOBJECT) kind = "smart";
        return kind + "\t" + l.name;
    } catch (e) { return ""; }
}
