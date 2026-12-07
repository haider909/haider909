// Cinematic Atmosphere Brush Bundle - one-click installer (backup method)
//
// Photoshop: File > Scripts > Browse... > pick this file.
// It turns every PNG in Brush-Tips-PNG into a brush preset using Photoshop's own
// "Define Brush Preset", so it works in any Photoshop from CS3 to 2026 even if an
// .abr file refuses to load. Afterwards, select the new brushes in the Brushes panel,
// right-click > New Brush Group, and (optionally) panel menu > Export Selected Brushes.
#target photoshop

(function () {
    var PREFIX = "CA ";
    var here = File($.fileName).parent;
    var tipRoot = Folder(here + "/Brush-Tips-PNG");
    if (!tipRoot.exists) {
        tipRoot = Folder.selectDialog("Select the Brush-Tips-PNG folder of the Cinematic Atmosphere bundle");
        if (!tipRoot) return;
    }

    var cats = tipRoot.getFiles(function (f) { return f instanceof Folder; });
    cats.sort(function (a, b) { return a.name < b.name ? -1 : 1; });
    if (!cats.length) { alert("No brush tip folders found in:\n" + tipRoot.fsName); return; }

    // ---- choose categories
    var w = new Window("dialog", "Cinematic Atmosphere Brushes");
    w.alignChildren = "fill";
    w.add("statictext", undefined, "Choose which brush categories to install:");
    var panel = w.add("panel");
    panel.alignChildren = "left";
    var boxes = [];
    for (var i = 0; i < cats.length; i++) {
        var n = cats[i].getFiles("*.png").length;
        var cb = panel.add("checkbox", undefined, catName(cats[i]) + "  (" + n + ")");
        cb.value = true;
        boxes.push(cb);
    }
    var row = w.add("group");
    row.alignment = "right";
    row.add("button", undefined, "Cancel", { name: "cancel" });
    row.add("button", undefined, "Install", { name: "ok" });
    if (w.show() !== 1) return;

    var oldDialogs = app.displayDialogs;
    app.displayDialogs = DialogModes.NO;
    var made = 0, failed = [];
    try {
        for (var c = 0; c < cats.length; c++) {
            if (!boxes[c].value) continue;
            var files = cats[c].getFiles("*.png");
            files.sort(function (a, b) { return a.name < b.name ? -1 : 1; });
            for (var k = 0; k < files.length; k++) {
                var name = PREFIX + catName(cats[c]) + " - " + tipName(files[k]);
                var doc = null;
                try {
                    doc = app.open(files[k]);
                    doc.selection.selectAll();
                    defineBrush(name);
                    made++;
                } catch (e) {
                    failed.push(name + ": " + e);
                }
                if (doc) doc.close(SaveOptions.DONOTSAVECHANGES);
            }
        }
    } finally {
        app.displayDialogs = oldDialogs;
    }

    var msg = made + " brushes added to the Brushes panel (names start with \"" + PREFIX + "\").\n\n" +
        "Tip: select them, right-click > New Brush Group to keep them together.";
    if (failed.length) msg += "\n\nCould not add:\n" + failed.join("\n");
    alert(msg);

    function catName(folder) {
        return decodeURI(folder.name).replace(/^\d+\s+/, "");
    }

    function tipName(file) {
        return decodeURI(file.name).replace(/\.png$/i, "").replace(/^\d+-\d+\s+/, "");
    }

    function defineBrush(brushName) {
        var d = new ActionDescriptor();
        var target = new ActionReference();
        target.putClass(charIDToTypeID("Brsh"));
        d.putReference(charIDToTypeID("null"), target);
        d.putString(charIDToTypeID("Nm  "), brushName);
        var src = new ActionReference();
        src.putProperty(charIDToTypeID("Prpr"), charIDToTypeID("fsel"));
        src.putEnumerated(charIDToTypeID("Dcmn"), charIDToTypeID("Ordn"), charIDToTypeID("Trgt"));
        d.putReference(charIDToTypeID("Usng"), src);
        executeAction(charIDToTypeID("Mk  "), d, DialogModes.NO);
    }
})();
