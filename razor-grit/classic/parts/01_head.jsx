#target photoshop
/*
<javascriptresource>
<name>Razor Grit Classic - by Haider Raza</name>
<category>RazorGrit</category>
<about>RAZOR GRIT Classic 2.1: auto-fit type, smart layouts, looks, grunge and kinetic type, finishing overlays and color grades for album art. Designed for Haider Raza.</about>
<enableinfo>true</enableinfo>
</javascriptresource>
*/

/* =====================================================================
   R A Z O R   G R I T   CLASSIC 2.1
   Auto-Fit Type • Smart Layout • Looks • Grunge • Kinetic • Finish • Grade
   Designed & named for HAIDER RAZA, album cover designer and music producer

   For Photoshop CC 2015.5 → 2026 (including Photoshop 2019), Win + Mac.
   Every effect is a single Undo step. Originals are kept hidden.
   GENERATED FILE: edit classic/parts/*.jsx and run tools/build_classic.js
   ===================================================================== */

app.bringToFront();

var RG = {
    NAME: "RAZOR GRIT",
    VERSION: "2.1 Classic",
    AUTHOR: "Haider Raza",
    FINISH: "RAZOR GRIT // FINISH",
    action: null,
    current: null,
    error: null,
    s: null
};

RG.defaults = {
    tab: 0,
    // AUTO-FIT
    fitText: "NIGHT|DRIVE", fitMode: 0, fitArea: 0, fitMargin: 8, fitAlign: 1, fitVAlign: 1, fitGap: 3, fitVertical: false,
    // LAYOUT
    layout: 0, layArtist: "HAIDER RAZA", layTitle: "NIGHT|DRIVE", laySub: "PROD. HAIDER RAZA", layExtra: "VOL. 01 / 2026", layAccent: "E8282B", layGrit: 50, layScale: 80, layCutout: true, layBehind: true, layReplace: true, replacePrev: true, opTarget: "grade",
    // FONTS
    text: "HAIDER RAZA", font: "Impact", size: 220, tracking: 60, color: "F2EDE4", caps: true,
    font2: "Arial-BoldMT", color2: "F2EDE4", tracking2: 400,
    // TYPE FX
    erosion: 40, rough: 30, texture: 25,
    glowColor: "FF2A2A", glowRad: 30,
    // MOTION
    echoCount: 6, echoX: 0, echoY: 45, echoScale: 3, echoRot: 0, echoFade: 85, echoOutline: true, outlineW: 3, echoTintOn: false, echoTint: "E8282B",
    styStroke: true, styStrokeW: 4, styStrokeC: "000000", styShadow: true, styShadowD: 18, styShadowOp: 60, styGlow: false,
    texFileBlend: "overlay", texFileOp: 60, newSize: 3000,
    smearAngle: 0, smearDist: 140,
    warpStyle: 0, warpBend: 35,
    rgbOffset: 12,
    slices: 14, sliceShift: 70,
    zoom: 35,
    // FINISH
    grainAmt: 18, grainSize: 1, grainOp: 60, grainColor: false,
    glowThr: 170, glowRadius: 40, glowInt: 55,
    halColor: "FF3B1F", halRadius: 30, halOp: 45, clarity: 40,
    vigAmt: 55, vigSoft: 60,
    leakStyle: 0, leakCorner: 1, leakOp: 55,
    dustAmt: 50,
    // GRADE + EXTRAS
    grade: "Teal & Orange", gradeInt: 80,
    ca: 5, sharpen: 2, vhsOp: 20, texOp: 35,
    fin_grade: true, fin_clarity: false, fin_crisp: true, fin_glow: true, fin_halation: false, fin_chroma: true,
    fin_leak: false, fin_vignette: true, fin_texture: false, fin_grain: true, fin_dust: true, fin_vhs: false,
    // LOOKS
    look: 0, lookStrength: 100, lookWithType: false,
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
    ["Toxic",        [60, 255, 40],  [230, 255, 80]],
    ["Violet Dusk",  [120, 40, 255], [255, 120, 220]]
];
RG.CORNERS = ["Top Left", "Top Right", "Bottom Left", "Bottom Right", "Random"];

/* data generated from plugin/js/looks.js + autofit.js (same looks as the 2.1 panel) */
RG.GRADES = /*@@GRADES@@*/;
RG.GRADE_NAMES = /*@@GRADE_NAMES@@*/;
RG.LOOKS = /*@@LOOKS@@*/;
RG.LAYOUTS = /*@@LAYOUTS@@*/;
RG.LOGO = /*@@LOGO@@*/;

RG.FIT_MODES = ["STACK - every line the same width", "FIT - as big as it fits", "STRETCH - fill the box exactly"];
RG.FIT_AREAS = ["Whole canvas", "My marquee selection", "Top third", "Middle third", "Bottom third", "Top half", "Bottom half"];
RG.ALIGNS = ["Left", "Center", "Right"];
RG.VALIGNS = ["Top", "Middle", "Bottom"];

/* ES3 helpers (ExtendScript has no trim / indexOf on arrays) */
function trim(s) { return String(s).replace(/^\s+|\s+$/g, ""); }
function inArr(a, v) { for (var i = 0; i < a.length; i++) if (a[i] == v) return true; return false; }
