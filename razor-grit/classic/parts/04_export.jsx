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

