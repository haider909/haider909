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
    var err = runCore(act);
    if (err) {
        alert("RAZOR GRIT - " + A.label + "\n\n" + err.message +
              (err.line ? "\n(line " + err.line + ")" : ""));
    }
}

/* runs one action as a single history step; returns the error (or null) */
function runCore(act) {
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
    return RG.error;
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
function settingsFile() { return new File(Folder.userData + "/RazorGrit_Classic21_settings.txt"); }
/* settings are stored as plain "key<TAB>value" lines and read back as data only (never run as code) */
function escSetting(v) { return String(v).replace(/\\/g, "\\\\").replace(/\t/g, "\\t").replace(/\r?\n|\r/g, "\\n"); }
function unescSetting(v) { return v.replace(/\\(\\|t|n)/g, function (m, c) { return c == "t" ? "\t" : (c == "n" ? "\n" : "\\"); }); }
function loadSettings() {
    RG.s = cloneDefaults();
    try {
        var f = settingsFile();
        if (!f.exists) return;
        f.open("r"); var txt = f.read(); f.close();
        var lines = txt.split("\n");
        for (var i = 0; i < lines.length; i++) {
            var tab = lines[i].indexOf("\t");
            if (tab < 1) continue;
            var k = lines[i].substr(0, tab), raw = unescSetting(lines[i].substr(tab + 1).replace(/\r$/, ""));
            if (!RG.defaults.hasOwnProperty(k)) continue;
            var t = typeof RG.defaults[k];
            if (t == "number") { var n = Number(raw); if (!isNaN(n)) RG.s[k] = n; }
            else if (t == "boolean") RG.s[k] = raw == "true";
            else if (t == "string") RG.s[k] = raw;
        }
    } catch (e) {}
}
function saveSettings() {
    try {
        var out = [];
        for (var k in RG.s) {
            var t = typeof RG.s[k];
            if (RG.defaults.hasOwnProperty(k) && (t == "number" || t == "boolean" || t == "string")) out.push(k + "\t" + escSetting(RG.s[k]));
        }
        var f = settingsFile(); f.open("w"); f.write(out.join("\n")); f.close();
    } catch (e) {}
}
