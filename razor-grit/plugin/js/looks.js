/* ======================================================================
   RAZOR GRIT — data: defaults, grades, light leaks, LOOKS preset library
   (c) Haider Raza. All looks are original recipes.
   ====================================================================== */
(function () {
  "use strict";
  const RG = (window.RG = window.RG || {});

  RG.VERSION = "2.1.0";

  /* ---------------------------------------------------------------- */
  RG.DEFAULTS = {
    // TYPE
    text: "HAIDER RAZA", font: "Impact", size: 220, tracking: 60, color: "F2EDE4", caps: true,
    font2: "Arial-BoldMT", color2: "F2EDE4", tracking2: 400,
    // AUTO-FIT
    fitText: "NIGHT\nDRIVE", fitMode: "stack", fitArea: "canvas", fitMargin: 8, fitAlign: "center", fitVAlign: "middle",
    fitGap: 3, fitVertical: false, fitLive: true,
    // LAYOUT
    layout: "behind", layArtist: "HAIDER RAZA", layTitle: "NIGHT\nDRIVE", laySub: "PROD. HAIDER RAZA",
    layExtra: "VOL. 01 / 2026", layAccent: "E8282B", layGrit: 50, layScale: 80, layCutout: true, layBehind: true, layReplace: true,
    replacePrev: true, opTarget: "grade",
    erosion: 40, rough: 30, texture: 25,
    glowColor: "FF2A2A", glowRad: 30,
    styStroke: true, styStrokeW: 4, styStrokeC: "000000",
    styShadow: true, styShadowD: 18, styShadowOp: 60, styGlow: false,
    // MOTION
    echoCount: 6, echoX: 0, echoY: 45, echoScale: 3, echoRot: 0, echoFade: 85,
    echoOutline: true, outlineW: 3, echoTintOn: false, echoTint: "E8282B",
    smearAngle: 0, smearDist: 140,
    warpStyle: "warpWave", warpBend: 35,
    rgbOffset: 12,
    slices: 14, sliceShift: 70,
    zoom: 35,
    // FINISH
    smart: true,
    grainAmt: 18, grainSize: 1, grainOp: 60, grainColor: false,
    glowThr: 170, glowRadius: 40, glowInt: 55,
    halColor: "FF3B1F", halRadius: 30, halOp: 45,
    clarity: 40, sharpen: 2, ca: 5,
    vigAmt: 55, vigSoft: 60,
    leakStyle: "warm", leakCorner: "tr", leakOp: 55,
    dustAmt: 50, vhsOp: 20, texOp: 35,
    texFileBlend: "overlay", texFileOp: 60,
    // GRADE
    grade: "Teal & Orange", gradeInt: 80,
    fin_grade: true, fin_clarity: false, fin_crisp: true, fin_glow: true, fin_halation: false,
    fin_chroma: true, fin_leak: false, fin_vignette: true, fin_texture: false,
    fin_grain: true, fin_dust: true, fin_vhs: false,
    // LOOKS
    lookStrength: 100, lookWithType: false,
    // OUTPUT
    newSize: "3000", exportSize: "3000", exportFmt: "jpg"
  };

  /* ---------------------------------------------------------------- */
  RG.WARPS = [
    ["warpWave", "Wave"], ["warpFlag", "Flag"], ["warpArc", "Arc"], ["warpArch", "Arch"],
    ["warpBulge", "Bulge"], ["warpRise", "Rise"], ["warpFish", "Fish"], ["warpFishEye", "Fisheye"],
    ["warpInflate", "Inflate"], ["warpSqueeze", "Squeeze"], ["warpTwist", "Twist"], ["warpShellUpper", "Shell Upper"]
  ];

  RG.LEAKS = [
    { id: "warm", name: "Warm Burn", a: [255, 90, 20], b: [255, 205, 90] },
    { id: "magenta", name: "Magenta Haze", a: [255, 30, 120], b: [255, 150, 60] },
    { id: "cold", name: "Cold Leak", a: [20, 110, 255], b: [120, 255, 240] },
    { id: "red", name: "Red Room", a: [255, 0, 0], b: [255, 100, 0] },
    { id: "toxic", name: "Toxic", a: [60, 255, 40], b: [230, 255, 80] },
    { id: "violet", name: "Violet Dusk", a: [120, 40, 255], b: [255, 120, 220] }
  ];
  RG.CORNERS = [["tl", "Top Left"], ["tr", "Top Right"], ["bl", "Bottom Left"], ["br", "Bottom Right"], ["random", "Random"]];

  /* ---------------------------------------------------------------- *
   * COLOR GRADES: each is a stack of real adjustment layers.
   * t: curves | hs | cb | vib | gm | thr | post | solid
   * ---------------------------------------------------------------- */
  const S_CURVE = [[0, 0], [64, 52], [128, 128], [192, 206], [255, 255]];
  RG.GRADES = {
    "Teal & Orange": { sw: ["0E3B43", "D9822B", "F3D9B1"], layers: [
      { t: "curves", name: "Contrast", c: [[0, 10], [64, 55], [128, 128], [192, 205], [255, 248]] },
      { t: "cb", name: "Teal Shadows / Warm Highs", sh: [-18, 0, 22], md: [6, 0, -6], hl: [16, 4, -18] },
      { t: "vib", name: "Vibrance", v: 15, s: 0 } ] },
    "Faded Film": { sw: ["4A4440", "C9B59A", "F5DCC0"], layers: [
      { t: "curves", name: "Lifted Blacks", c: [[0, 38], [70, 72], [190, 196], [255, 238]] },
      { t: "hs", name: "Desat", s: -22 },
      { t: "solid", name: "Warm Cast", color: [245, 220, 192], blend: "softLight", op: 25 } ] },
    "Midnight Blue": { sw: ["05081E", "285AAA", "D2EBFF"], layers: [
      { t: "gm", name: "Night Map", stops: [[[5, 8, 30], 0], [[40, 90, 170], 0.55], [[210, 235, 255], 1]], blend: "softLight", op: 70 },
      { t: "cb", name: "Blue Shadows", sh: [-10, 0, 25], md: [-5, 0, 10] },
      { t: "curves", name: "Contrast", c: [[0, 0], [70, 55], [190, 200], [255, 255]] } ] },
    "Blood Noir": { sw: ["000000", "78080C", "FFEBE1"], layers: [
      { t: "gm", name: "Blood Map", stops: [[[0, 0, 0], 0], [[120, 8, 12], 0.5], [[255, 235, 225], 1]], op: 85 },
      { t: "curves", name: "Crush", c: [[0, 0], [60, 40], [190, 210], [255, 255]] } ] },
    "Sepia Dust": { sw: ["120A06", "96643E", "F8E8CD"], layers: [
      { t: "gm", name: "Sepia Map", stops: [[[18, 10, 6], 0], [[150, 100, 62], 0.5], [[248, 232, 205], 1]], op: 80 },
      { t: "curves", name: "Fade", c: [[0, 20], [128, 130], [255, 245]] } ] },
    "Acid Rave": { sw: ["280050", "FF0096", "AAFF00"], layers: [
      { t: "gm", name: "Acid Map", stops: [[[40, 0, 80], 0], [[255, 0, 150], 0.5], [[170, 255, 0], 1]], blend: "color", op: 55 },
      { t: "vib", name: "Punch", v: 30, s: 10 },
      { t: "curves", name: "Contrast", c: S_CURVE } ] },
    "Mono Noir": { sw: ["000000", "7A7A7A", "FFFFFF"], layers: [
      { t: "hs", name: "Mono", s: -100 },
      { t: "curves", name: "Hard Contrast", c: [[0, 0], [50, 25], [128, 128], [200, 225], [255, 255]] } ] },
    "Golden Hour": { sw: ["3B2410", "FFA940", "FFE7B3"], layers: [
      { t: "cb", name: "Golden Balance", sh: [8, 0, -10], md: [18, 6, -24], hl: [10, 6, -14] },
      { t: "solid", name: "Sun Cast", color: [255, 169, 64], blend: "softLight", op: 25 },
      { t: "curves", name: "Soft S", c: [[0, 8], [64, 58], [192, 200], [255, 250]] } ] },
    "Cyber Neon": { sw: ["0A003C", "FF28B4", "00F0FF"], layers: [
      { t: "gm", name: "Neon Map", stops: [[[10, 0, 60], 0], [[255, 40, 180], 0.5], [[0, 240, 255], 1]], blend: "softLight", op: 75 },
      { t: "vib", name: "Neon Vibrance", v: 25, s: 5 } ] },
    "Cold Steel": { sw: ["1B232B", "6D7E8C", "DDE6EE"], layers: [
      { t: "hs", name: "Steel Desat", s: -40 },
      { t: "cb", name: "Cold Balance", sh: [-12, 0, 16], md: [-6, 0, 8], hl: [-4, 0, 6] },
      { t: "curves", name: "Contrast", c: S_CURVE } ] },
    "Bleach Bypass": { sw: ["111111", "8C8C84", "EEEEE6"], layers: [
      { t: "hs", name: "Bleach", s: -55 },
      { t: "curves", name: "Silver Contrast", c: [[0, 0], [55, 30], [128, 128], [200, 228], [255, 255]] } ] },
    "Purple Haze": { sw: ["140028", "8C28C8", "FFC8F0"], layers: [
      { t: "gm", name: "Haze Map", stops: [[[20, 0, 40], 0], [[140, 40, 200], 0.5], [[255, 200, 240], 1]], blend: "softLight", op: 70 },
      { t: "curves", name: "Lift", c: [[0, 25], [128, 125], [255, 250]] },
      { t: "cb", name: "Violet", sh: [10, 0, 18], md: [6, 0, 8] } ] },
    "Photocopy": { sw: ["111111", "F1EBDD", "F1EBDD"], layers: [
      { t: "hs", name: "Mono", s: -100 },
      { t: "thr", name: "Xerox Threshold", level: 118, op: 85 },
      { t: "solid", name: "Paper", color: [241, 235, 221], blend: "multiply", op: 100 } ] },
    "Lagos Heat": { sw: ["2A1405", "FF8A00", "FFD66B"], layers: [
      { t: "cb", name: "Heat Balance", sh: [6, -2, -8], md: [16, 4, -20], hl: [8, 4, -10] },
      { t: "vib", name: "Vibrance", v: 35, s: 5 },
      { t: "solid", name: "Heat Cast", color: [255, 138, 0], blend: "softLight", op: 20 },
      { t: "curves", name: "Contrast", c: S_CURVE } ] },
    "Infrared": { sw: ["000000", "C8005A", "FFE6F0"], layers: [
      { t: "gm", name: "IR Map", stops: [[[0, 0, 0], 0], [[200, 0, 90], 0.45], [[255, 230, 240], 1]], op: 70 },
      { t: "vib", name: "Vibrance", v: 10 } ] },
    "Duotone Red": { sw: ["0A0000", "E6141E", "FFF0E6"], layers: [
      { t: "gm", name: "Red Duotone", stops: [[[10, 0, 0], 0], [[230, 20, 30], 0.55], [[255, 240, 230], 1]] } ] },
    "Duotone Blue": { sw: ["000519", "1E5AFF", "E6F5FF"], layers: [
      { t: "gm", name: "Blue Duotone", stops: [[[0, 5, 25], 0], [[30, 90, 255], 0.55], [[230, 245, 255], 1]] } ] },
    "Lo-Fi Fade": { sw: ["2B2F3A", "A89F91", "EDE3D1"], layers: [
      { t: "curves", name: "Fade + Cool Shadows", c: [[0, 30], [128, 126], [255, 240]], b: [[0, 30], [255, 235]] },
      { t: "hs", name: "Desat", s: -30 },
      { t: "post", name: "Posterize", levels: 24, op: 35 } ] }
  };

  /* ---------------------------------------------------------------- *
   * LOOKS: one-click recipes in the style of album-cover preset packs.
   * set   = setting overrides for this look
   * steps = finish steps, in order
   * type  = optional type FX for the selected layer
   * ---------------------------------------------------------------- */
  RG.GENRES = ["All", "Trap / Drill", "R&B / Soul", "Lo-Fi / Indie", "Phonk / Rage", "Cinematic", "Rock / Punk", "Afro / Pop", "Mine"];

  RG.LOOKS = [
    { id: "concrete-drill", name: "Concrete Drill", genre: "Trap / Drill", sw: ["111315", "6D7E8C", "E8282B"],
      desc: "Cold steel grade, hard grain, scratches and a heavy vignette. Built for UK and NY drill.",
      set: { grade: "Cold Steel", gradeInt: 90, grainAmt: 26, grainOp: 70, dustAmt: 60, vigAmt: 75, sharpen: 3 },
      steps: ["grade", "crisp", "vignette", "grain", "dust"], type: ["grunge"] },
    { id: "midnight-trap", name: "Midnight Trap", genre: "Trap / Drill", sw: ["05081E", "285AAA", "D2EBFF"],
      desc: "Deep blue night grade with soft glow, a touch of chroma and fine grain.",
      set: { grade: "Midnight Blue", glowThr: 160, glowRadius: 45, glowInt: 50, ca: 4, grainAmt: 14 },
      steps: ["grade", "glow", "chroma", "vignette", "grain"], type: ["echo"] },
    { id: "blood-money", name: "Blood Money", genre: "Trap / Drill", sw: ["000000", "78080C", "FF3B1F"],
      desc: "Black and red noir, red halation on the highlights, gritty grain and dust.",
      set: { grade: "Blood Noir", halColor: "FF1E10", halOp: 55, grainAmt: 24, dustAmt: 45, vigAmt: 70 },
      steps: ["grade", "halation", "vignette", "grain", "dust"], type: ["grunge", "rgbSplit"] },
    { id: "rage-static", name: "Rage Static", genre: "Phonk / Rage", sw: ["280050", "FF0096", "AAFF00"],
      desc: "Acid colors, strong chromatic split, VHS streaks and color grain. Loud on purpose.",
      set: { grade: "Acid Rave", gradeInt: 70, ca: 12, vhsOp: 35, grainColor: true, grainAmt: 22 },
      steps: ["grade", "chroma", "vhs", "grain"], type: ["slice", "rgbSplit"] },
    { id: "phonk-drift", name: "Phonk Drift", genre: "Phonk / Rage", sw: ["140028", "8C28C8", "FF1E78"],
      desc: "Purple haze, magenta light leak, tape lines and a grimy texture.",
      set: { grade: "Purple Haze", leakStyle: "magenta", leakCorner: "random", leakOp: 50, vhsOp: 25, texOp: 40, grainAmt: 24 },
      steps: ["grade", "leak", "vhs", "texture", "grain"], type: ["smear"] },
    { id: "hyperpop-candy", name: "Hyperpop Candy", genre: "Phonk / Rage", sw: ["0A003C", "FF28B4", "00F0FF"],
      desc: "Neon grade, big bloom, chroma and a violet leak.",
      set: { grade: "Cyber Neon", glowThr: 140, glowRadius: 60, glowInt: 70, ca: 7, leakStyle: "violet", leakOp: 40 },
      steps: ["grade", "glow", "chroma", "leak", "grain"], type: ["neon"] },
    { id: "velvet-rnb", name: "Velvet R&B", genre: "R&B / Soul", sw: ["3B2A2A", "C9A08A", "F5DCC0"],
      desc: "Soft faded film, warm cast, gentle glow and fine grain.",
      set: { grade: "Faded Film", gradeInt: 85, glowThr: 180, glowRadius: 50, glowInt: 40, grainAmt: 10, grainSize: 0 },
      steps: ["grade", "glow", "vignette", "grain"] },
    { id: "after-hours", name: "After Hours", genre: "R&B / Soul", sw: ["0E1F2B", "D9822B", "FFCF99"],
      desc: "Dark teal and orange with highlight bloom and a deep vignette.",
      set: { grade: "Teal & Orange", gradeInt: 90, glowThr: 165, glowInt: 55, vigAmt: 80, vigSoft: 70 },
      steps: ["grade", "clarity", "glow", "vignette", "grain"] },
    { id: "golden-soul", name: "Golden Hour Soul", genre: "R&B / Soul", sw: ["3B2410", "FFA940", "FFE7B3"],
      desc: "Sunset warmth, a warm leak from the corner, soft grain.",
      set: { grade: "Golden Hour", leakStyle: "warm", leakCorner: "tl", leakOp: 55, grainAmt: 14 },
      steps: ["grade", "leak", "glow", "grain"] },
    { id: "lofi-tape", name: "Lo-Fi Tape", genre: "Lo-Fi / Indie", sw: ["2B2F3A", "A89F91", "EDE3D1"],
      desc: "Faded and slightly posterized, with VHS lines, dust and big grain.",
      set: { grade: "Lo-Fi Fade", vhsOp: 28, dustAmt: 55, grainAmt: 22, grainSize: 3, texOp: 30 },
      steps: ["grade", "vhs", "texture", "grain", "dust"] },
    { id: "dusty-vinyl", name: "Dusty Vinyl", genre: "Lo-Fi / Indie", sw: ["120A06", "96643E", "F8E8CD"],
      desc: "Sepia sleeve with heavy dust, scratches and paper texture.",
      set: { grade: "Sepia Dust", dustAmt: 80, texOp: 45, vigAmt: 60, grainAmt: 18 },
      steps: ["grade", "texture", "vignette", "grain", "dust"] },
    { id: "polaroid-fade", name: "Polaroid Fade", genre: "Lo-Fi / Indie", sw: ["4A4440", "FF8A50", "F5E6D0"],
      desc: "Lifted blacks, warm leak and soft grain, like an old instant photo.",
      set: { grade: "Faded Film", leakStyle: "warm", leakCorner: "random", leakOp: 45, grainAmt: 12, vigAmt: 40 },
      steps: ["grade", "leak", "vignette", "grain"] },
    { id: "xerox-punk", name: "Xerox Punk", genre: "Rock / Punk", sw: ["111111", "F1EBDD", "E8282B"],
      desc: "Photocopied black and white on paper, chewed type, heavy texture.",
      set: { grade: "Photocopy", gradeInt: 100, texOp: 60, grainAmt: 30, dustAmt: 70, erosion: 60, rough: 45 },
      steps: ["grade", "texture", "grain", "dust"], type: ["grunge"] },
    { id: "bleach-riot", name: "Bleach Riot", genre: "Rock / Punk", sw: ["111111", "8C8C84", "EEEEE6"],
      desc: "Bleach bypass contrast, crisp detail, grit and scratches.",
      set: { grade: "Bleach Bypass", sharpen: 4, clarity: 55, grainAmt: 26, dustAmt: 60 },
      steps: ["grade", "clarity", "crisp", "vignette", "grain", "dust"], type: ["grunge"] },
    { id: "cinema-teal", name: "Cinema Teal", genre: "Cinematic", sw: ["0E3B43", "D9822B", "F3D9B1"],
      desc: "Clean blockbuster teal and orange with clarity and fine grain.",
      set: { grade: "Teal & Orange", gradeInt: 75, clarity: 35, grainAmt: 10, grainSize: 0, vigAmt: 45 },
      steps: ["grade", "clarity", "vignette", "grain"] },
    { id: "neon-noir", name: "Neon Noir", genre: "Cinematic", sw: ["000000", "FF28B4", "00F0FF"],
      desc: "Mono base with neon soft light, glow, chroma and tape lines.",
      set: { grade: "Cyber Neon", gradeInt: 85, glowThr: 150, glowInt: 60, ca: 6, vhsOp: 18 },
      steps: ["grade", "glow", "chroma", "vhs", "vignette", "grain"] },
    { id: "infrared-dream", name: "Infrared Dream", genre: "Cinematic", sw: ["000000", "C8005A", "FFE6F0"],
      desc: "Infrared pink map with halation and bloom.",
      set: { grade: "Infrared", halColor: "FF2A6A", halOp: 45, glowInt: 45 },
      steps: ["grade", "halation", "glow", "grain"] },
    { id: "lagos-heat", name: "Lagos Heat", genre: "Afro / Pop", sw: ["2A1405", "FF8A00", "FFD66B"],
      desc: "Rich, saturated warmth with glow and a light grain.",
      set: { grade: "Lagos Heat", glowThr: 175, glowInt: 45, grainAmt: 12 },
      steps: ["grade", "clarity", "glow", "grain"] },
    { id: "toxic-waste", name: "Toxic Waste", genre: "Phonk / Rage", sw: ["0A1A00", "3CFF28", "E6FF50"],
      desc: "Acid green leak over a crunchy acid grade.",
      set: { grade: "Acid Rave", leakStyle: "toxic", leakOp: 55, ca: 8, grainAmt: 24, texOp: 35 },
      steps: ["grade", "leak", "chroma", "texture", "grain"], type: ["grunge"] },
    { id: "red-duotone", name: "Red Room", genre: "Afro / Pop", sw: ["0A0000", "E6141E", "FFF0E6"],
      desc: "Bold red duotone, clean and graphic.",
      set: { grade: "Duotone Red", gradeInt: 100, grainAmt: 12, sharpen: 3 },
      steps: ["grade", "crisp", "grain"] },
    { id: "blue-duotone", name: "Ice Duotone", genre: "Afro / Pop", sw: ["000519", "1E5AFF", "E6F5FF"],
      desc: "Electric blue duotone with glow.",
      set: { grade: "Duotone Blue", gradeInt: 100, glowInt: 45, grainAmt: 12 },
      steps: ["grade", "glow", "grain"] },
    { id: "mono-grit", name: "Mono Grit", genre: "Rock / Punk", sw: ["000000", "7A7A7A", "FFFFFF"],
      desc: "Hard black and white, crisp, dirty and dusty.",
      set: { grade: "Mono Noir", sharpen: 3, grainAmt: 28, dustAmt: 65, vigAmt: 65 },
      steps: ["grade", "crisp", "vignette", "grain", "dust"], type: ["grunge"] }
  ];
})();
