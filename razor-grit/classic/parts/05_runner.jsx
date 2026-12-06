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
