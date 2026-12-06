function exportJPG(doc, s) {
    var png = !!s.exportPng;
    var f = s.exportPath ? new File(s.exportPath) : File.saveDialog("Export album cover", png ? "PNG:*.png" : "JPEG:*.jpg");
    if (!f) return;
    if (png && !/\.png$/i.test(f.name)) f = new File(f.fsName + ".png");
    if (!png && !/\.jpe?g$/i.test(f.name)) f = new File(f.fsName + ".jpg");
    var target = s.exportW != null ? Number(s.exportW) : (s.export3000 ? 3000 : 0);
    var dup = doc.duplicate("RazorGrit_export", true);
    try { dup.flatten(); } catch (e) {}
    if (dup.mode != DocumentMode.RGB) dup.changeMode(ChangeMode.RGB);
    if (dup.bitsPerChannel != BitsPerChannelType.EIGHT) dup.bitsPerChannel = BitsPerChannelType.EIGHT;
    if (target && W(dup) != target) {
        var nh = Math.round(target * H(dup) / W(dup));
        try { dup.resizeImage(UnitValue(target, "px"), UnitValue(nh, "px"), dup.resolution, ResampleMethod.BICUBICAUTOMATIC); }
        catch (e) { dup.resizeImage(UnitValue(target, "px"), UnitValue(nh, "px"), dup.resolution, ResampleMethod.BICUBIC); }
    }
    try { dup.convertProfile("sRGB IEC61966-2.1", Intent.RELATIVECOLORIMETRIC, true, false); } catch (e) {}
    if (png) {
        var po = new PNGSaveOptions();
        dup.saveAs(f, po, true, Extension.LOWERCASE);
    } else {
        var o = new JPEGSaveOptions();
        o.quality = 12;
        o.embedColorProfile = true;
        o.formatOptions = FormatOptions.STANDARDBASELINE;
        dup.saveAs(f, o, true, Extension.LOWERCASE);
    }
    dup.close(SaveOptions.DONOTSAVECHANGES);
    app.activeDocument = doc;
    if (!s.exportPath) alert("RAZOR GRIT\n\nCover exported:\n" + f.fsName);
}
