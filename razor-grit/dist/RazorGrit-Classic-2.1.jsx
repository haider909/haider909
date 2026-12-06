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
   Auto-Fit Type \u2022 Smart Layout \u2022 Looks \u2022 Grunge \u2022 Kinetic \u2022 Finish \u2022 Grade
   Designed & named for HAIDER RAZA, album cover designer and music producer

   For Photoshop CC 2015.5 \u2192 2026 (including Photoshop 2019), Win + Mac.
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
RG.GRADES = {
 "Teal & Orange": {
  "sw": [
   "0E3B43",
   "D9822B",
   "F3D9B1"
  ],
  "layers": [
   {
    "t": "curves",
    "name": "Contrast",
    "c": [
     [
      0,
      10
     ],
     [
      64,
      55
     ],
     [
      128,
      128
     ],
     [
      192,
      205
     ],
     [
      255,
      248
     ]
    ]
   },
   {
    "t": "cb",
    "name": "Teal Shadows / Warm Highs",
    "sh": [
     -18,
     0,
     22
    ],
    "md": [
     6,
     0,
     -6
    ],
    "hl": [
     16,
     4,
     -18
    ]
   },
   {
    "t": "vib",
    "name": "Vibrance",
    "v": 15,
    "s": 0
   }
  ]
 },
 "Faded Film": {
  "sw": [
   "4A4440",
   "C9B59A",
   "F5DCC0"
  ],
  "layers": [
   {
    "t": "curves",
    "name": "Lifted Blacks",
    "c": [
     [
      0,
      38
     ],
     [
      70,
      72
     ],
     [
      190,
      196
     ],
     [
      255,
      238
     ]
    ]
   },
   {
    "t": "hs",
    "name": "Desat",
    "s": -22
   },
   {
    "t": "solid",
    "name": "Warm Cast",
    "color": [
     245,
     220,
     192
    ],
    "blend": "softLight",
    "op": 25
   }
  ]
 },
 "Midnight Blue": {
  "sw": [
   "05081E",
   "285AAA",
   "D2EBFF"
  ],
  "layers": [
   {
    "t": "gm",
    "name": "Night Map",
    "stops": [
     [
      [
       5,
       8,
       30
      ],
      0
     ],
     [
      [
       40,
       90,
       170
      ],
      0.55
     ],
     [
      [
       210,
       235,
       255
      ],
      1
     ]
    ],
    "blend": "softLight",
    "op": 70
   },
   {
    "t": "cb",
    "name": "Blue Shadows",
    "sh": [
     -10,
     0,
     25
    ],
    "md": [
     -5,
     0,
     10
    ]
   },
   {
    "t": "curves",
    "name": "Contrast",
    "c": [
     [
      0,
      0
     ],
     [
      70,
      55
     ],
     [
      190,
      200
     ],
     [
      255,
      255
     ]
    ]
   }
  ]
 },
 "Blood Noir": {
  "sw": [
   "000000",
   "78080C",
   "FFEBE1"
  ],
  "layers": [
   {
    "t": "gm",
    "name": "Blood Map",
    "stops": [
     [
      [
       0,
       0,
       0
      ],
      0
     ],
     [
      [
       120,
       8,
       12
      ],
      0.5
     ],
     [
      [
       255,
       235,
       225
      ],
      1
     ]
    ],
    "op": 85
   },
   {
    "t": "curves",
    "name": "Crush",
    "c": [
     [
      0,
      0
     ],
     [
      60,
      40
     ],
     [
      190,
      210
     ],
     [
      255,
      255
     ]
    ]
   }
  ]
 },
 "Sepia Dust": {
  "sw": [
   "120A06",
   "96643E",
   "F8E8CD"
  ],
  "layers": [
   {
    "t": "gm",
    "name": "Sepia Map",
    "stops": [
     [
      [
       18,
       10,
       6
      ],
      0
     ],
     [
      [
       150,
       100,
       62
      ],
      0.5
     ],
     [
      [
       248,
       232,
       205
      ],
      1
     ]
    ],
    "op": 80
   },
   {
    "t": "curves",
    "name": "Fade",
    "c": [
     [
      0,
      20
     ],
     [
      128,
      130
     ],
     [
      255,
      245
     ]
    ]
   }
  ]
 },
 "Acid Rave": {
  "sw": [
   "280050",
   "FF0096",
   "AAFF00"
  ],
  "layers": [
   {
    "t": "gm",
    "name": "Acid Map",
    "stops": [
     [
      [
       40,
       0,
       80
      ],
      0
     ],
     [
      [
       255,
       0,
       150
      ],
      0.5
     ],
     [
      [
       170,
       255,
       0
      ],
      1
     ]
    ],
    "blend": "color",
    "op": 55
   },
   {
    "t": "vib",
    "name": "Punch",
    "v": 30,
    "s": 10
   },
   {
    "t": "curves",
    "name": "Contrast",
    "c": [
     [
      0,
      0
     ],
     [
      64,
      52
     ],
     [
      128,
      128
     ],
     [
      192,
      206
     ],
     [
      255,
      255
     ]
    ]
   }
  ]
 },
 "Mono Noir": {
  "sw": [
   "000000",
   "7A7A7A",
   "FFFFFF"
  ],
  "layers": [
   {
    "t": "hs",
    "name": "Mono",
    "s": -100
   },
   {
    "t": "curves",
    "name": "Hard Contrast",
    "c": [
     [
      0,
      0
     ],
     [
      50,
      25
     ],
     [
      128,
      128
     ],
     [
      200,
      225
     ],
     [
      255,
      255
     ]
    ]
   }
  ]
 },
 "Golden Hour": {
  "sw": [
   "3B2410",
   "FFA940",
   "FFE7B3"
  ],
  "layers": [
   {
    "t": "cb",
    "name": "Golden Balance",
    "sh": [
     8,
     0,
     -10
    ],
    "md": [
     18,
     6,
     -24
    ],
    "hl": [
     10,
     6,
     -14
    ]
   },
   {
    "t": "solid",
    "name": "Sun Cast",
    "color": [
     255,
     169,
     64
    ],
    "blend": "softLight",
    "op": 25
   },
   {
    "t": "curves",
    "name": "Soft S",
    "c": [
     [
      0,
      8
     ],
     [
      64,
      58
     ],
     [
      192,
      200
     ],
     [
      255,
      250
     ]
    ]
   }
  ]
 },
 "Cyber Neon": {
  "sw": [
   "0A003C",
   "FF28B4",
   "00F0FF"
  ],
  "layers": [
   {
    "t": "gm",
    "name": "Neon Map",
    "stops": [
     [
      [
       10,
       0,
       60
      ],
      0
     ],
     [
      [
       255,
       40,
       180
      ],
      0.5
     ],
     [
      [
       0,
       240,
       255
      ],
      1
     ]
    ],
    "blend": "softLight",
    "op": 75
   },
   {
    "t": "vib",
    "name": "Neon Vibrance",
    "v": 25,
    "s": 5
   }
  ]
 },
 "Cold Steel": {
  "sw": [
   "1B232B",
   "6D7E8C",
   "DDE6EE"
  ],
  "layers": [
   {
    "t": "hs",
    "name": "Steel Desat",
    "s": -40
   },
   {
    "t": "cb",
    "name": "Cold Balance",
    "sh": [
     -12,
     0,
     16
    ],
    "md": [
     -6,
     0,
     8
    ],
    "hl": [
     -4,
     0,
     6
    ]
   },
   {
    "t": "curves",
    "name": "Contrast",
    "c": [
     [
      0,
      0
     ],
     [
      64,
      52
     ],
     [
      128,
      128
     ],
     [
      192,
      206
     ],
     [
      255,
      255
     ]
    ]
   }
  ]
 },
 "Bleach Bypass": {
  "sw": [
   "111111",
   "8C8C84",
   "EEEEE6"
  ],
  "layers": [
   {
    "t": "hs",
    "name": "Bleach",
    "s": -55
   },
   {
    "t": "curves",
    "name": "Silver Contrast",
    "c": [
     [
      0,
      0
     ],
     [
      55,
      30
     ],
     [
      128,
      128
     ],
     [
      200,
      228
     ],
     [
      255,
      255
     ]
    ]
   }
  ]
 },
 "Purple Haze": {
  "sw": [
   "140028",
   "8C28C8",
   "FFC8F0"
  ],
  "layers": [
   {
    "t": "gm",
    "name": "Haze Map",
    "stops": [
     [
      [
       20,
       0,
       40
      ],
      0
     ],
     [
      [
       140,
       40,
       200
      ],
      0.5
     ],
     [
      [
       255,
       200,
       240
      ],
      1
     ]
    ],
    "blend": "softLight",
    "op": 70
   },
   {
    "t": "curves",
    "name": "Lift",
    "c": [
     [
      0,
      25
     ],
     [
      128,
      125
     ],
     [
      255,
      250
     ]
    ]
   },
   {
    "t": "cb",
    "name": "Violet",
    "sh": [
     10,
     0,
     18
    ],
    "md": [
     6,
     0,
     8
    ]
   }
  ]
 },
 "Photocopy": {
  "sw": [
   "111111",
   "F1EBDD",
   "F1EBDD"
  ],
  "layers": [
   {
    "t": "hs",
    "name": "Mono",
    "s": -100
   },
   {
    "t": "thr",
    "name": "Xerox Threshold",
    "level": 118,
    "op": 85
   },
   {
    "t": "solid",
    "name": "Paper",
    "color": [
     241,
     235,
     221
    ],
    "blend": "multiply",
    "op": 100
   }
  ]
 },
 "Lagos Heat": {
  "sw": [
   "2A1405",
   "FF8A00",
   "FFD66B"
  ],
  "layers": [
   {
    "t": "cb",
    "name": "Heat Balance",
    "sh": [
     6,
     -2,
     -8
    ],
    "md": [
     16,
     4,
     -20
    ],
    "hl": [
     8,
     4,
     -10
    ]
   },
   {
    "t": "vib",
    "name": "Vibrance",
    "v": 35,
    "s": 5
   },
   {
    "t": "solid",
    "name": "Heat Cast",
    "color": [
     255,
     138,
     0
    ],
    "blend": "softLight",
    "op": 20
   },
   {
    "t": "curves",
    "name": "Contrast",
    "c": [
     [
      0,
      0
     ],
     [
      64,
      52
     ],
     [
      128,
      128
     ],
     [
      192,
      206
     ],
     [
      255,
      255
     ]
    ]
   }
  ]
 },
 "Infrared": {
  "sw": [
   "000000",
   "C8005A",
   "FFE6F0"
  ],
  "layers": [
   {
    "t": "gm",
    "name": "IR Map",
    "stops": [
     [
      [
       0,
       0,
       0
      ],
      0
     ],
     [
      [
       200,
       0,
       90
      ],
      0.45
     ],
     [
      [
       255,
       230,
       240
      ],
      1
     ]
    ],
    "op": 70
   },
   {
    "t": "vib",
    "name": "Vibrance",
    "v": 10
   }
  ]
 },
 "Duotone Red": {
  "sw": [
   "0A0000",
   "E6141E",
   "FFF0E6"
  ],
  "layers": [
   {
    "t": "gm",
    "name": "Red Duotone",
    "stops": [
     [
      [
       10,
       0,
       0
      ],
      0
     ],
     [
      [
       230,
       20,
       30
      ],
      0.55
     ],
     [
      [
       255,
       240,
       230
      ],
      1
     ]
    ]
   }
  ]
 },
 "Duotone Blue": {
  "sw": [
   "000519",
   "1E5AFF",
   "E6F5FF"
  ],
  "layers": [
   {
    "t": "gm",
    "name": "Blue Duotone",
    "stops": [
     [
      [
       0,
       5,
       25
      ],
      0
     ],
     [
      [
       30,
       90,
       255
      ],
      0.55
     ],
     [
      [
       230,
       245,
       255
      ],
      1
     ]
    ]
   }
  ]
 },
 "Lo-Fi Fade": {
  "sw": [
   "2B2F3A",
   "A89F91",
   "EDE3D1"
  ],
  "layers": [
   {
    "t": "curves",
    "name": "Fade + Cool Shadows",
    "c": [
     [
      0,
      30
     ],
     [
      128,
      126
     ],
     [
      255,
      240
     ]
    ],
    "b": [
     [
      0,
      30
     ],
     [
      255,
      235
     ]
    ]
   },
   {
    "t": "hs",
    "name": "Desat",
    "s": -30
   },
   {
    "t": "post",
    "name": "Posterize",
    "levels": 24,
    "op": 35
   }
  ]
 }
};
RG.GRADE_NAMES = [
 "Teal & Orange",
 "Faded Film",
 "Midnight Blue",
 "Blood Noir",
 "Sepia Dust",
 "Acid Rave",
 "Mono Noir",
 "Golden Hour",
 "Cyber Neon",
 "Cold Steel",
 "Bleach Bypass",
 "Purple Haze",
 "Photocopy",
 "Lagos Heat",
 "Infrared",
 "Duotone Red",
 "Duotone Blue",
 "Lo-Fi Fade"
];
RG.LOOKS = [
 {
  "name": "Concrete Drill",
  "genre": "Trap / Drill",
  "desc": "Cold steel grade, hard grain, scratches and a heavy vignette. Built for UK and NY drill.",
  "set": {
   "grade": "Cold Steel",
   "gradeInt": 90,
   "grainAmt": 26,
   "grainOp": 70,
   "dustAmt": 60,
   "vigAmt": 75,
   "sharpen": 3
  },
  "steps": [
   "grade",
   "crisp",
   "vignette",
   "grain",
   "dust"
  ],
  "type": [
   "grunge"
  ]
 },
 {
  "name": "Midnight Trap",
  "genre": "Trap / Drill",
  "desc": "Deep blue night grade with soft glow, a touch of chroma and fine grain.",
  "set": {
   "grade": "Midnight Blue",
   "glowThr": 160,
   "glowRadius": 45,
   "glowInt": 50,
   "ca": 4,
   "grainAmt": 14
  },
  "steps": [
   "grade",
   "glow",
   "chroma",
   "vignette",
   "grain"
  ],
  "type": [
   "echo"
  ]
 },
 {
  "name": "Blood Money",
  "genre": "Trap / Drill",
  "desc": "Black and red noir, red halation on the highlights, gritty grain and dust.",
  "set": {
   "grade": "Blood Noir",
   "halColor": "FF1E10",
   "halOp": 55,
   "grainAmt": 24,
   "dustAmt": 45,
   "vigAmt": 70
  },
  "steps": [
   "grade",
   "halation",
   "vignette",
   "grain",
   "dust"
  ],
  "type": [
   "grunge",
   "rgbSplit"
  ]
 },
 {
  "name": "Rage Static",
  "genre": "Phonk / Rage",
  "desc": "Acid colors, strong chromatic split, VHS streaks and color grain. Loud on purpose.",
  "set": {
   "grade": "Acid Rave",
   "gradeInt": 70,
   "ca": 12,
   "vhsOp": 35,
   "grainColor": true,
   "grainAmt": 22
  },
  "steps": [
   "grade",
   "chroma",
   "vhs",
   "grain"
  ],
  "type": [
   "slice",
   "rgbSplit"
  ]
 },
 {
  "name": "Phonk Drift",
  "genre": "Phonk / Rage",
  "desc": "Purple haze, magenta light leak, tape lines and a grimy texture.",
  "set": {
   "grade": "Purple Haze",
   "leakStyle": 1,
   "leakCorner": 4,
   "leakOp": 50,
   "vhsOp": 25,
   "texOp": 40,
   "grainAmt": 24
  },
  "steps": [
   "grade",
   "leak",
   "vhs",
   "texture",
   "grain"
  ],
  "type": [
   "smear"
  ]
 },
 {
  "name": "Hyperpop Candy",
  "genre": "Phonk / Rage",
  "desc": "Neon grade, big bloom, chroma and a violet leak.",
  "set": {
   "grade": "Cyber Neon",
   "glowThr": 140,
   "glowRadius": 60,
   "glowInt": 70,
   "ca": 7,
   "leakStyle": 5,
   "leakOp": 40
  },
  "steps": [
   "grade",
   "glow",
   "chroma",
   "leak",
   "grain"
  ],
  "type": [
   "neon"
  ]
 },
 {
  "name": "Velvet R&B",
  "genre": "R&B / Soul",
  "desc": "Soft faded film, warm cast, gentle glow and fine grain.",
  "set": {
   "grade": "Faded Film",
   "gradeInt": 85,
   "glowThr": 180,
   "glowRadius": 50,
   "glowInt": 40,
   "grainAmt": 10,
   "grainSize": 0
  },
  "steps": [
   "grade",
   "glow",
   "vignette",
   "grain"
  ],
  "type": []
 },
 {
  "name": "After Hours",
  "genre": "R&B / Soul",
  "desc": "Dark teal and orange with highlight bloom and a deep vignette.",
  "set": {
   "grade": "Teal & Orange",
   "gradeInt": 90,
   "glowThr": 165,
   "glowInt": 55,
   "vigAmt": 80,
   "vigSoft": 70
  },
  "steps": [
   "grade",
   "clarity",
   "glow",
   "vignette",
   "grain"
  ],
  "type": []
 },
 {
  "name": "Golden Hour Soul",
  "genre": "R&B / Soul",
  "desc": "Sunset warmth, a warm leak from the corner, soft grain.",
  "set": {
   "grade": "Golden Hour",
   "leakStyle": 0,
   "leakCorner": 0,
   "leakOp": 55,
   "grainAmt": 14
  },
  "steps": [
   "grade",
   "leak",
   "glow",
   "grain"
  ],
  "type": []
 },
 {
  "name": "Lo-Fi Tape",
  "genre": "Lo-Fi / Indie",
  "desc": "Faded and slightly posterized, with VHS lines, dust and big grain.",
  "set": {
   "grade": "Lo-Fi Fade",
   "vhsOp": 28,
   "dustAmt": 55,
   "grainAmt": 22,
   "grainSize": 3,
   "texOp": 30
  },
  "steps": [
   "grade",
   "vhs",
   "texture",
   "grain",
   "dust"
  ],
  "type": []
 },
 {
  "name": "Dusty Vinyl",
  "genre": "Lo-Fi / Indie",
  "desc": "Sepia sleeve with heavy dust, scratches and paper texture.",
  "set": {
   "grade": "Sepia Dust",
   "dustAmt": 80,
   "texOp": 45,
   "vigAmt": 60,
   "grainAmt": 18
  },
  "steps": [
   "grade",
   "texture",
   "vignette",
   "grain",
   "dust"
  ],
  "type": []
 },
 {
  "name": "Polaroid Fade",
  "genre": "Lo-Fi / Indie",
  "desc": "Lifted blacks, warm leak and soft grain, like an old instant photo.",
  "set": {
   "grade": "Faded Film",
   "leakStyle": 0,
   "leakCorner": 4,
   "leakOp": 45,
   "grainAmt": 12,
   "vigAmt": 40
  },
  "steps": [
   "grade",
   "leak",
   "vignette",
   "grain"
  ],
  "type": []
 },
 {
  "name": "Xerox Punk",
  "genre": "Rock / Punk",
  "desc": "Photocopied black and white on paper, chewed type, heavy texture.",
  "set": {
   "grade": "Photocopy",
   "gradeInt": 100,
   "texOp": 60,
   "grainAmt": 30,
   "dustAmt": 70,
   "erosion": 60,
   "rough": 45
  },
  "steps": [
   "grade",
   "texture",
   "grain",
   "dust"
  ],
  "type": [
   "grunge"
  ]
 },
 {
  "name": "Bleach Riot",
  "genre": "Rock / Punk",
  "desc": "Bleach bypass contrast, crisp detail, grit and scratches.",
  "set": {
   "grade": "Bleach Bypass",
   "sharpen": 4,
   "clarity": 55,
   "grainAmt": 26,
   "dustAmt": 60
  },
  "steps": [
   "grade",
   "clarity",
   "crisp",
   "vignette",
   "grain",
   "dust"
  ],
  "type": [
   "grunge"
  ]
 },
 {
  "name": "Cinema Teal",
  "genre": "Cinematic",
  "desc": "Clean blockbuster teal and orange with clarity and fine grain.",
  "set": {
   "grade": "Teal & Orange",
   "gradeInt": 75,
   "clarity": 35,
   "grainAmt": 10,
   "grainSize": 0,
   "vigAmt": 45
  },
  "steps": [
   "grade",
   "clarity",
   "vignette",
   "grain"
  ],
  "type": []
 },
 {
  "name": "Neon Noir",
  "genre": "Cinematic",
  "desc": "Mono base with neon soft light, glow, chroma and tape lines.",
  "set": {
   "grade": "Cyber Neon",
   "gradeInt": 85,
   "glowThr": 150,
   "glowInt": 60,
   "ca": 6,
   "vhsOp": 18
  },
  "steps": [
   "grade",
   "glow",
   "chroma",
   "vhs",
   "vignette",
   "grain"
  ],
  "type": []
 },
 {
  "name": "Infrared Dream",
  "genre": "Cinematic",
  "desc": "Infrared pink map with halation and bloom.",
  "set": {
   "grade": "Infrared",
   "halColor": "FF2A6A",
   "halOp": 45,
   "glowInt": 45
  },
  "steps": [
   "grade",
   "halation",
   "glow",
   "grain"
  ],
  "type": []
 },
 {
  "name": "Lagos Heat",
  "genre": "Afro / Pop",
  "desc": "Rich, saturated warmth with glow and a light grain.",
  "set": {
   "grade": "Lagos Heat",
   "glowThr": 175,
   "glowInt": 45,
   "grainAmt": 12
  },
  "steps": [
   "grade",
   "clarity",
   "glow",
   "grain"
  ],
  "type": []
 },
 {
  "name": "Toxic Waste",
  "genre": "Phonk / Rage",
  "desc": "Acid green leak over a crunchy acid grade.",
  "set": {
   "grade": "Acid Rave",
   "leakStyle": 4,
   "leakOp": 55,
   "ca": 8,
   "grainAmt": 24,
   "texOp": 35
  },
  "steps": [
   "grade",
   "leak",
   "chroma",
   "texture",
   "grain"
  ],
  "type": [
   "grunge"
  ]
 },
 {
  "name": "Red Room",
  "genre": "Afro / Pop",
  "desc": "Bold red duotone, clean and graphic.",
  "set": {
   "grade": "Duotone Red",
   "gradeInt": 100,
   "grainAmt": 12,
   "sharpen": 3
  },
  "steps": [
   "grade",
   "crisp",
   "grain"
  ],
  "type": []
 },
 {
  "name": "Ice Duotone",
  "genre": "Afro / Pop",
  "desc": "Electric blue duotone with glow.",
  "set": {
   "grade": "Duotone Blue",
   "gradeInt": 100,
   "glowInt": 45,
   "grainAmt": 12
  },
  "steps": [
   "grade",
   "glow",
   "grain"
  ],
  "type": []
 },
 {
  "name": "Mono Grit",
  "genre": "Rock / Punk",
  "desc": "Hard black and white, crisp, dirty and dusty.",
  "set": {
   "grade": "Mono Noir",
   "sharpen": 3,
   "grainAmt": 28,
   "dustAmt": 65,
   "vigAmt": 65
  },
  "steps": [
   "grade",
   "crisp",
   "vignette",
   "grain",
   "dust"
  ],
  "type": [
   "grunge"
  ]
 }
];
RG.LAYOUTS = [
 {
  "id": "behind",
  "name": "Behind Head",
  "tag": "SIGNATURE",
  "desc": "Haider's go-to: a tall, worn title set behind the subject's head, artist and producer pinned to its top corners.",
  "items": [
   {
    "role": "title",
    "box": [
     0.2,
     0.1,
     0.8,
     0.47
    ],
    "mode": "fill",
    "behind": true,
    "grit": 40
   },
   {
    "role": "artist",
    "anchor": {
     "pos": "tl",
     "h": 0.045,
     "w": 0.32,
     "gap": 0.03
    },
    "mode": "fit",
    "tracking": 120
   },
   {
    "role": "sub",
    "anchor": {
     "pos": "tr",
     "h": 0.045,
     "w": 0.32,
     "gap": 0.03
    },
    "mode": "fit",
    "tracking": 120
   },
   {
    "role": "extra",
    "box": [
     0.05,
     0.925,
     0.4,
     0.955
    ],
    "mode": "fit",
    "align": "left",
    "valign": "bottom"
   }
  ]
 },
 {
  "id": "bigbehind",
  "name": "Big Behind",
  "tag": "RAP / DRILL",
  "desc": "A huge stacked title fills the top half behind the subject, labels pinned to its corners.",
  "items": [
   {
    "role": "title",
    "box": [
     0.05,
     0.08,
     0.95,
     0.56
    ],
    "mode": "stack",
    "behind": true,
    "grit": 30
   },
   {
    "role": "artist",
    "anchor": {
     "pos": "tl",
     "h": 0.04,
     "w": 0.3,
     "gap": 0.03
    },
    "mode": "fit",
    "tracking": 120
   },
   {
    "role": "sub",
    "anchor": {
     "pos": "tr",
     "h": 0.04,
     "w": 0.3,
     "gap": 0.03
    },
    "mode": "fit",
    "tracking": 120
   }
  ]
 },
 {
  "id": "bottom",
  "name": "Stretch Bottom",
  "tag": "TRAP / PHONK",
  "desc": "The title stretched across the bottom over the subject, worn texture, labels on its top corners.",
  "items": [
   {
    "role": "title",
    "box": [
     0.03,
     0.72,
     0.97,
     0.965
    ],
    "mode": "fill",
    "line": true,
    "grit": 35
   },
   {
    "role": "artist",
    "anchor": {
     "pos": "tl",
     "h": 0.1,
     "w": 0.32,
     "gap": 0.08
    },
    "mode": "fit"
   },
   {
    "role": "sub",
    "anchor": {
     "pos": "tr",
     "h": 0.1,
     "w": 0.32,
     "gap": 0.08
    },
    "mode": "fit"
   },
   {
    "role": "extra",
    "box": [
     0.3,
     0.045,
     0.7,
     0.075
    ],
    "mode": "fit"
   }
  ]
 },
 {
  "id": "wall",
  "name": "Repeat Wall",
  "tag": "RAGE / HYPERPOP",
  "desc": "The title repeated edge to edge in hollow outline behind the subject, one row solid, the artist on an accent strip.",
  "items": [
   {
    "role": "title",
    "box": [
     0.03,
     0.03,
     0.97,
     0.9
    ],
    "mode": "fill",
    "line": true,
    "repeat": 7,
    "solid": 3,
    "outline": 4,
    "behind": true
   },
   {
    "shape": "rect",
    "box": [
     0,
     0.915,
     1,
     0.975
    ],
    "color": "accent"
   },
   {
    "role": "artist",
    "box": [
     0.3,
     0.922,
     0.7,
     0.968
    ],
    "mode": "fit",
    "color": "dark"
   }
  ]
 },
 {
  "id": "echo",
  "name": "Outline Echo",
  "tag": "KINETIC",
  "desc": "A solid title with hollow copies above and below it, set behind the subject like a motion echo.",
  "items": [
   {
    "role": "title",
    "box": [
     0.05,
     0.12,
     0.95,
     0.62
    ],
    "mode": "fit",
    "line": true,
    "repeat": 5,
    "solid": 2,
    "outline": 4,
    "behind": true
   },
   {
    "role": "artist",
    "box": [
     0.25,
     0.05,
     0.75,
     0.095
    ],
    "mode": "fit"
   },
   {
    "role": "sub",
    "box": [
     0.3,
     0.92,
     0.7,
     0.95
    ],
    "mode": "fit"
   }
  ]
 },
 {
  "id": "mixtape",
  "name": "Mixtape",
  "tag": "TRAP / DRILL",
  "desc": "Mixtape front: artist and volume across the top, a huge left-aligned title block with a credit and accent rule pinned above it.",
  "items": [
   {
    "role": "title",
    "box": [
     0.06,
     0.58,
     0.86,
     0.945
    ],
    "mode": "stack",
    "align": "left",
    "valign": "bottom",
    "grit": 25
   },
   {
    "shape": "rect",
    "anchor": {
     "pos": "tl",
     "h": 0.022,
     "w": 0.3,
     "gap": 0.05
    },
    "color": "accent"
   },
   {
    "role": "sub",
    "anchor": {
     "pos": "tl",
     "h": 0.07,
     "w": 0.6,
     "gap": 0.1
    },
    "mode": "fit"
   },
   {
    "role": "artist",
    "box": [
     0.06,
     0.05,
     0.52,
     0.1
    ],
    "mode": "fit",
    "align": "left",
    "valign": "top"
   },
   {
    "role": "extra",
    "box": [
     0.6,
     0.055,
     0.94,
     0.09
    ],
    "mode": "fit",
    "align": "right",
    "valign": "top"
   }
  ]
 },
 {
  "id": "ghost",
  "name": "Ghost Title",
  "tag": "DARK / AMBIENT",
  "desc": "A giant hollow title behind the subject and a solid title at the bottom, artist pinned above it.",
  "items": [
   {
    "role": "title",
    "box": [
     0.02,
     0.02,
     0.98,
     0.98
    ],
    "mode": "fill",
    "outline": 4,
    "op": 45,
    "behind": true
   },
   {
    "role": "title",
    "box": [
     0.2,
     0.74,
     0.8,
     0.93
    ],
    "mode": "fit",
    "line": true
   },
   {
    "role": "artist",
    "anchor": {
     "pos": "tc",
     "h": 0.22,
     "w": 0.6,
     "gap": 0.12
    },
    "mode": "fit"
   }
  ]
 },
 {
  "id": "redbar",
  "name": "Red Bar",
  "tag": "DRILL / PUNK",
  "desc": "A solid accent bar across the middle with the title knocked out of it in black.",
  "items": [
   {
    "shape": "rect",
    "box": [
     0,
     0.4,
     1,
     0.6
    ],
    "color": "accent"
   },
   {
    "role": "title",
    "box": [
     0.04,
     0.42,
     0.96,
     0.58
    ],
    "mode": "fill",
    "line": true,
    "color": "dark"
   },
   {
    "role": "artist",
    "box": [
     0.06,
     0.33,
     0.55,
     0.38
    ],
    "mode": "fit",
    "align": "left",
    "valign": "bottom"
   },
   {
    "role": "sub",
    "box": [
     0.45,
     0.62,
     0.94,
     0.655
    ],
    "mode": "fit",
    "align": "right",
    "valign": "top"
   }
  ]
 },
 {
  "id": "spine",
  "name": "Spine",
  "tag": "PHONK / RAGE",
  "desc": "An accent spine down the left edge with the title running up it, the artist vertical on the right.",
  "items": [
   {
    "shape": "rect",
    "box": [
     0,
     0,
     0.2,
     1
    ],
    "color": "accent"
   },
   {
    "role": "title",
    "box": [
     0.02,
     0.03,
     0.18,
     0.97
    ],
    "mode": "fill",
    "line": true,
    "rotate": -90,
    "color": "dark"
   },
   {
    "role": "artist",
    "box": [
     0.925,
     0.2,
     0.965,
     0.8
    ],
    "mode": "fit",
    "rotate": 90
   },
   {
    "role": "extra",
    "box": [
     0.6,
     0.92,
     0.9,
     0.95
    ],
    "mode": "fit",
    "align": "right",
    "valign": "bottom"
   }
  ]
 },
 {
  "id": "credits",
  "name": "Film Credits",
  "tag": "CINEMATIC",
  "desc": "Film-poster billing: a wide title low on the cover, the artist above it and a credits line under it.",
  "items": [
   {
    "role": "title",
    "box": [
     0.08,
     0.685,
     0.92,
     0.835
    ],
    "mode": "fit",
    "line": true
   },
   {
    "role": "artist",
    "anchor": {
     "pos": "tc",
     "h": 0.3,
     "w": 0.6,
     "gap": 0.18
    },
    "mode": "fit"
   },
   {
    "role": "sub",
    "anchor": {
     "pos": "bc",
     "h": 0.18,
     "w": 0.8,
     "gap": 0.2
    },
    "mode": "fit"
   },
   {
    "role": "extra",
    "box": [
     0.3,
     0.06,
     0.7,
     0.085
    ],
    "mode": "fit"
   }
  ]
 },
 {
  "id": "tape",
  "name": "Tape Labels",
  "tag": "PUNK / LO-FI",
  "desc": "Label-maker strips that hug the words: the artist on accent tape, the title on paper tape, lower left.",
  "items": [
   {
    "role": "artist",
    "box": [
     0.075,
     0.64,
     0.42,
     0.675
    ],
    "mode": "fit",
    "align": "left",
    "valign": "bottom",
    "color": "dark",
    "tape": "accent"
   },
   {
    "role": "title",
    "box": [
     0.075,
     0.71,
     0.8,
     0.83
    ],
    "mode": "fit",
    "line": true,
    "align": "left",
    "valign": "top",
    "color": "dark",
    "tape": "paper"
   },
   {
    "role": "sub",
    "box": [
     0.06,
     0.875,
     0.55,
     0.905
    ],
    "mode": "fit",
    "align": "left",
    "valign": "top"
   }
  ]
 },
 {
  "id": "swiss",
  "name": "Swiss Grid",
  "tag": "INDIE / ELECTRONIC",
  "desc": "Clean editorial grid: hairline rules, small labels in the corners, title flush left at the bottom.",
  "items": [
   {
    "role": "artist",
    "box": [
     0.05,
     0.035,
     0.5,
     0.068
    ],
    "mode": "fit",
    "align": "left",
    "valign": "bottom"
   },
   {
    "role": "extra",
    "box": [
     0.5,
     0.04,
     0.95,
     0.068
    ],
    "mode": "fit",
    "align": "right",
    "valign": "bottom"
   },
   {
    "shape": "rect",
    "box": [
     0.05,
     0.08,
     0.95,
     0.0835
    ],
    "color": "main"
   },
   {
    "role": "title",
    "box": [
     0.05,
     0.66,
     0.95,
     0.9
    ],
    "mode": "fit",
    "align": "left",
    "valign": "bottom"
   },
   {
    "shape": "rect",
    "box": [
     0.05,
     0.915,
     0.95,
     0.9185
    ],
    "color": "main"
   },
   {
    "role": "sub",
    "box": [
     0.05,
     0.93,
     0.5,
     0.96
    ],
    "mode": "fit",
    "align": "left",
    "valign": "top"
   }
  ]
 },
 {
  "id": "framed",
  "name": "Framed",
  "tag": "R&B / SOUL",
  "desc": "A thin frame around the art, artist centered at the top, title and credit at the bottom.",
  "items": [
   {
    "shape": "frame",
    "box": [
     0.04,
     0.04,
     0.96,
     0.96
    ],
    "color": "main",
    "w": 8
   },
   {
    "role": "artist",
    "box": [
     0.25,
     0.08,
     0.75,
     0.12
    ],
    "mode": "fit"
   },
   {
    "role": "title",
    "box": [
     0.12,
     0.63,
     0.88,
     0.86
    ],
    "mode": "stack",
    "valign": "bottom"
   },
   {
    "role": "sub",
    "box": [
     0.3,
     0.885,
     0.7,
     0.915
    ],
    "mode": "fit"
   }
  ]
 },
 {
  "id": "mirror",
  "name": "Mirror",
  "tag": "PHONK / DARK",
  "desc": "The title with a faded upside-down reflection under it.",
  "items": [
   {
    "role": "artist",
    "box": [
     0.3,
     0.08,
     0.7,
     0.12
    ],
    "mode": "fit"
   },
   {
    "role": "title",
    "box": [
     0.06,
     0.2,
     0.94,
     0.49
    ],
    "mode": "fit",
    "line": true,
    "valign": "bottom"
   },
   {
    "role": "title",
    "box": [
     0.06,
     0.51,
     0.94,
     0.8
    ],
    "mode": "fit",
    "line": true,
    "valign": "top",
    "flip": true,
    "op": 30
   },
   {
    "role": "sub",
    "box": [
     0.3,
     0.88,
     0.7,
     0.91
    ],
    "mode": "fit"
   }
  ]
 },
 {
  "id": "corners",
  "name": "Four Corners",
  "tag": "EDITORIAL",
  "desc": "A label in each corner with the title stacked big at the bottom right.",
  "items": [
   {
    "role": "artist",
    "box": [
     0.05,
     0.05,
     0.45,
     0.1
    ],
    "mode": "fit",
    "align": "left",
    "valign": "top"
   },
   {
    "role": "extra",
    "box": [
     0.6,
     0.05,
     0.95,
     0.08
    ],
    "mode": "fit",
    "align": "right",
    "valign": "top"
   },
   {
    "role": "sub",
    "box": [
     0.05,
     0.915,
     0.4,
     0.945
    ],
    "mode": "fit",
    "align": "left",
    "valign": "bottom"
   },
   {
    "role": "title",
    "box": [
     0.45,
     0.62,
     0.95,
     0.945
    ],
    "mode": "stack",
    "align": "right",
    "valign": "bottom"
   }
  ]
 },
 {
  "id": "classic",
  "name": "Classic",
  "tag": "ANY",
  "desc": "Artist small on top, title stacked big at the bottom, credit underneath.",
  "items": [
   {
    "role": "artist",
    "box": [
     0.12,
     0.05,
     0.88,
     0.1
    ],
    "mode": "fit"
   },
   {
    "role": "title",
    "box": [
     0.06,
     0.6,
     0.94,
     0.89
    ],
    "mode": "stack"
   },
   {
    "role": "sub",
    "box": [
     0.3,
     0.915,
     0.7,
     0.95
    ],
    "mode": "fit"
   }
  ]
 }
];
RG.LOGO = "\x89PNG\x0d\x0a\x1a\x0a\x00\x00\x00\x0dIHDR\x00\x00\x01@\x00\x00\x00<\x08\x02\x00\x00\x00\x98e\xf4\xf3\x00\x00X\x00IDATx\xda\xed\xbdu`\\\xc7\xd5\x07zf\xe6\xc2\xf2jWLf\xcb\x8c2C\x0cI\xec8\x8c\x0d6\xd00'M\xd3`\xdb\xb4i\xd2\xafi\x1af\xe6\xa6i\x18\x1c\xb2\x1d;\xb6cff\xc9\x16\xc3\xf2^\xbe3\xef\x8f\xd1\xaeW\xbb\x92\xec|\xed\xd7\xe6\xbd\xd7\x1brV\xab\x0bs\xe7\xd0\xef\xfc\xce9\xc8\xe7\xf3\xc3?w\x10B(\xa5\x8c1\xf8\xff\xc4\x81\x10\x02\x80\x9e\x1f\x07c\x0c\x00\x94\xd2\x1eN\x82\x10\xea\xe1\x0b\xe9\xaf\x11B\xb2\xaeE)\xe5\xe7g\x8c1\xc6\xf8\x9f\xd3\xb7\xc4?\xfcg\x9f\x11\x80\x01\x94`|\xa2\xd3\xa5\x03P\xc6(\x00\x03\x86\x01-\xd3\xb5:\xdb\xe6_8\x9a\xb5\xe2G\xd6\xe7,u\xc0\x7f\x8f\xff\xe3C\xe0\xdb\x91Rz\xe2\xbc9\xa7\x9ev\xba\xaei\x00@\x19\xb3mJ)%\x04\xeb\xba\x0a\xc0\\\xb23\x1a\x8d\xea\xbaA\xa9m\x18z$\x16oll\xda\xb1sWMM\xadm\xdb\xff\xeb\xcb\x8f\x1c9\xa2 ?\xdf0MF\x19\xa3\x942J)\xb5)c\x94\xda\x94R\xdbf\xc0Z\x9a\x9b[Z\xdb\x10B=l\x08\x8c\xb1\xd3\xe9`\xacc\xeb \xc4\x18C\x8c\xff?\xdf\xfa\xd9\xfft+\xa2G\x14]\xc6\x18\x97\xcc\x82\xfc\xe0\x80\x01\x03\x06\x0e\xec\x1f\x0a\x85w\xee\xdaSWWw\xde\xb9g\x7f\xf6\xd9\x17\xb1x\xc2\xb2,.{=\xefc\xc6\x98eY\xb9\x9fg.i\xee\xf2\x1eQ}\x1c\xa5\x00\xf7\x12\xc5\x87\xf3\x0bUjs\xf9\xa3\xc0\xbcX\xb8\xa0\xb5\xb9NU0Bv\x8f\xeb\x80\x10\xc2\x18\xd9vO\x8a\x9b\xeb\xa6\x1fu\x9f\\\xa3\x010`\xddj\x90\xa3\xd7\x0ei\xdd\x97\xfbz\xf9\x7frU\xcf\x8f>\xfe\xd3ZJ\x00\x00\xfe\x14\xc3\x86\x0e9\xff\xfc\x0bL5*\x08\" @\x00\x80\xf0\xb2e+\xa6M\x9fb\xea\xea\x07\x1f}z\xde\xb9g;\xbdn\xb0,\xc6\x98m\xdb\x9a\xa6'\x12\x89\xed\xdbw\xfd\xe3\xc3\x8f>\xf8\xe0c\xcb\xb6\xbb\xdcm\xdd\xbd'\xc6\x98\xdb\xed|\xe6\xa9\xc7\x86\x0e\x1df\xe8:\xc2(%Y\x87Ob\xdb\xb6\xd3\xe9x\xff\xfd\xf7\xaf\xbb\xe1\xd6n_\x12B\x94\xb1\xd2\xd2\x92\x7f\xfc\xfdm\xaf\xcb\xa9\x19:0`\x94R\x06\x8c\xd9\x8c2\xc6\x90\xcd,f3@@\x81\"\x9bY\x94Q\xc4(c\xd4\x06fS\xca\x18e\x94\xda\x8cRj3fY\x16!\xf8\xa9'\x9eZ\xba\xfc\x07BH\xe6\x13qM\x07\x00S\xa7L>\xf7ggO\x9f:\xa9\xb8\xa4X$\x04\x0b\xc2\xae\x9d{V\xafY}\xd9\x15\xd7\xb4\xb4\xb4}\xf9\xd5\xd7\x15\x95\x15\xc5\x85\x85\xeb\xd6o\xc8\xfc\xad\xdc\x15())\x9e=s\x86\xa2(\\}QJ)e\x9b6m\x1e1b\x18!Bcc\xd3\xee=\xbb'O\x9al\x18\x86MmC\xd7#\xd1p\xdd\xa1zM7\xb2\xee\xe7G\xef:\x00\x008\xdf\xe56\x19m7M\x91\x10\x00\xb0\x01\x04D-\xfeCv\x04\xc1\xe0\xda\xd5\xe9t\x0c\x1d:t\xd8\xd0!\x03\xfa\xf5\xf6\xf8\xfc\x08P<\x16mln\xd9\xb4i\xf3\xae]{\xdaC\xa1\xb4\xca;\xa2Z\xe4\x0f\xd2\x9dF\xebN\x93\xf6|\xda#.\xce\xbf\\\xfaz63\xffW\x02\xcc\x0fU\xd3\xf4d\xb8\xad\xb5M\x10\x85\xd4kfe\xa5E\xa1\xb6\xd6\xfa\xc6\x96W_{k@\xd5\xa0\xfe}zi\xaa\xc2\x15\x1bBH\x92\xa4\x89\x13\xc6\xcd\x9es\xec\xe4I\x13o\xbc\xf9\xb6\xa3\xdfR\x18#\xdbf\x83\xaa\x06U\x94\x95\xb4\xb76\x010\x840\x02\x00\x04\x8c1I\x92\x00\xc00LJ\xa9D`\xf8\xb0an\xb7;\x99Lv\xbd:\x08\x01c\x84\x90`0\xcf\xe7\xf1X\xa6\x89R\xb7\x87\x10\xb2m\x0b\x00\xb9\xdd.\x00\xd04\x9d\x10\xc2\xed\x0f \x94\xfa\x0f\x00\xa0\x8e\xbf\x00\x10\x02\xd34]\xbe\x82O?\xfa\xb8\xcbM\xd6\xbf_\x9f\xbb\xef\xbac\xde\x09s\x1d\xb2\x98H$\xd4d2\xc9\x180VYY6p\xe0y\x91\xb6\xfa\xdb\x7fus\xdf>\x95g\x9cq\xfa\xd0\xc1U\xaf\xbc\xf6\xc6cO<\xd3\xde\x1e\xcaR\x04\xfcl\xb6m\x8f\x18>\xf4\x99g\x9f\xb5\x8c\x04\xc6\x84\x010\x86(\xa5\x07\xf6\xef\xeb\xd5\xbb\x8f \x08-M\xcd\xbb\xf6\xec\x9d:uJ\x87\xc5\xa1V,\x16\xa9=\xd4\xb4y\xd3\xa6\x8f?\xf9t\xf9\x0f+\xb9\xb3\xfd\xbf\x93a\x04P!\x89\x06 \xbf h\x8cq\x9b\x8c\x8e$\xba\xe9\xd0\xa0\xb4\xb4\xf8\xbcs\x7fv\xe2\x09s\x07\x0d\xae\xf2\xb8\\\x181\x841w\xf1\x9b[Z\xdb\xda\xc3\xbbv\xedimo\x7f\xee\xb9\x17\x0e\x1c\xa8\xe9ac\x08\x82`Y\x16\xff\x91 \x08%\xc5\xc5s\x8e\x9f\xa5\xa9\x06\x03\xca:\x94\x1a\xa3\xd4\xb6\x19c\x94\x99\xa6\xa9$\x95\xc6\xa6\xa6\x9a\xdaZ\xc30{\x0e\xdf0\xc6\xfd\xfb\xf5\x13%\x89\xda\x1d\xe7\xb0S:\xd2\xb6\xed\xb6\xb66\xc30\x9cN\xa7\xd3\xe9\xb0,\x8b\xda\x942\xc6\x18E\x08y\xdc\x9ex\"N)\x05@\x1d:\xa2\xd3?\xc0\xfd\xbc\x9f\x88=\x16\x00\x80_\x94\x10\"\x8a\"\x11\x04A8,\xd5\xc1\xa0\xc3\xb2\xac\xca\xf2\x92\x8f\xfe\xf1\xb6a\x9a\x96er\xe9\xea\xb0\x90\x94&\x92\xc9\x84\xa2\x9cz\xca\x89\xed\xedmK\x96,\xffn\xc9\xf7\xdc$\x1e\xcd\xb5'\x8c\x1f\xe7\xf7\xfb[ZZEQH\x07x\x92$77\xb70\x80\x92\xe2\"]7\x92\x8a\xd2\xab\xb2b\xc8\xe0\xaa\xb5\xeb6\xf0M\xdf\xddv\xb4-K7\x0c\xcb4\xd3~\x11\xa5v0\x18\xa4\x94m\xde\xb2\x0da\xd2\xb7O/EQR\xcf\x9by\x87\x881\x8a\x10\x0f;\xa9\xc3\xe1\xdc\xb7e\xc3\xfe\x9a\xda\xcc\xf7\xc1%\xf0\xa4\x13Ox\xf8/\x7f*)*lmmM\xc4\x01c\x8c\x10\"\x18\x03\x80\xae\xeb\xaa\xaa!\x04\xa3F\x0c\xab\x1e?)\x19iSU\xf5\x86k\xaf9f\xfa\xd4[~y\xc7\x86\x8d\x9bse\x18\x00l\xdb\x9a\xff\xc5\xa7c\xc7\x8c\xc6(C\xae\xca\xcb\x12\xb1\x08c\xd4\xe3qN\x9b21\x1anC\x18s\x1d\xe7r\xbaF\x0e\x1f<\xa1z\xd4\xcf/\xba\xe0\xf3/\xe6\xff\xe5\xaf\x8f\xee\xda\xb5\xe7\xc7\xca0\x06\xa0\x00\xc7:\x1cu\x869\xbe\xb5\xedf\x9f\xffR\xaf\xb7\xdd\xb2\x82\x84\xacQ\xf5\xa5\xba\xc6\xdd\xe9\xee\xcc\x0bc\xec\xdcs\xce\xba\xef\xf7\xbf++\xef\x05`\x86[\x9a[[\x13\x00\x18!\xc6\xbf\xb4m\xdb\xf6!C\x06\xcf<fJ0\x98\x7f\xfa\xa9\xf3\xdez\xf3\xdd'\x9f~.\x12\x8d\xe6\xde'\x7fS\xd7]w\xd5\xf7K\x96m\xdf\xb1\xd3\xb2\xac\xca\xca\xcaG\x1f\x7f\xca\xd6c\x08u\xa8X\x00`\x08q\xb9\xa1\x94Z\x86\x11\x8e\x86\xeb\x1aZW\xadZ\xf5\x97\x87\x1f\x8dFc\xb9\xda\x81\xdf\xa7,I\xcf=\xfb\xd4\x90!\x83u]\xc7\x183\xc6\xe5\x9c2J\x89 \x9c\xfd\xb3\x0b\xd7\xacYw\xd5\x15\x97\xde\xfe\xab[[\x9a\x9b\x10\xc6\xd4\xa6\x08!E36\xac\xdf0|\xf80\xa7S\xb6M\x8bu\\6\xa5B\x81\x02e6\xe3\x01\x1fc\x94\xd96w\xe5\xa8\xcd(\x00$\xe2\xb1\xbb\xee\xfaMSs\xf3\xbf\xcd\x14\x1f\x96U\x82\xbb@.,\xcbB\x08\x99\xa6\x99\x0e\xea\xb2\xdcW,\x10\xc6\x98i\x1a7\\w\xcd\xf5\xd7^}\xf9\x95\xd7}\xfa\xf9\xfc#n)\xfe\xd3\x09\x13\xc6\xda\x96\xc5\xdfb\x1a:\xc2\x04k\x86\xc1\x18\xc3\x84 \x04\xb6e\x07\x03ycF\x8dZ\xbbnCO\x96\x01c\x84\xb8@\xa14\x02\xe4\xf1x\xdf\xfb\xe0\xd3\x11\xc3\x87\x16\x16\x16(\x8a\x82\xd1\xe1\x9ffm#\xa7\xc3\x91H$(cyyy\xeb7l\xf9\xd9\xf9\x17\xc6\xe3\x894\x0aE0\xb6m\xfb\xc2\xf3\x7f\xf6\xc8#\x0f\x99\xba\xde\xdc\xdc\x9c\xa9\xc52\xc2-\xdb\xe5\xf6,\xfa\xee{\x9b\xd2Q#\x87\x0b\x82\xd0\xd2\xda2hP\xd5\xbb\xef\xbc~\xd557-\xf9~i\x97;x\xee\xf1\xc7\xb6\xb7\x87\x04\x81\xa4?T\x14\x85\x10\x02@L\xd3\xd4\xf5\x88 p\xed\x86\x00\xc00\x0c]\xd3b\x0c0Fg\x9e~\xca\xac\x993\x7f\xf9\xcb\xdb?\xf9\xfc\x0bB\xb0m\x1f\xad\x0cS\x00\x0c\xb0Z\xd7\xbf\xd34\x0apW$4P\x14'I2\x05H\x00Sr\xd4[\xa6\x03\x12\x0c\xe4\xfd\xe6\xde\xbb\xcf8\xe3T\x81\x90\x1b\xae\xbb\x86\x10r\xcf\xddw\x8a\xa2H)\xc5\xb8\xe3\x11\xa6L\x9e\xa4\xa9*e\xac\xb9\xb9I\x92\xa4_\xfd\xea\x96\xd9\xb3\x8f\xb9\xf6\xfa[v\xe6\xe8\x1a\x84\x90eY\xc3\x87\x0e\xbd\xe7\xae;\x16/^\xfc\xd9\xe7_\x9eu\xc6\xa9\xb1PS2\x99D\x98\xf0\xbb@9q\xb5\xdb\xe5\x1e:8o\xc2\xc4\xc9\x85\x05\x85\x8b\x97,]\xb9j\xd5\x81\x035\xb9kK\x19c\xcc\xc2\xcc\xb2\x0c\x85\x10!\xe5y\x010\x101B\xc0\x00@\x96%\xaf\xd7\xa3\xab~Q\x92(\xa5.\x97\xab\xf6P\xdd\x0b/\xbf\xfa\xc2\xf3O\x0f\xec\xdfOQ\x92\x18\x93\xf4\xfeDi\x97-\xd3}\xe3\xff\x02\xc4\x18\x13E!\x14\x0e;d9\xe5\x17\xfe;,0\xce\x94\xc6\xee Y.\x19]A\x02)<\x03\xe1\xb6\xf6\xf6d2\xf9\xd8#\x7f\x19;vt\x1aG\xed>N\x80\x92\xc2\xc2aC\x87\xa8\x9a\x9ayY\x8c\xb1\xa6j}{\xf7\xea\xdf\xb7\xb7\xa6\xaa\x18c@\x882\x980~\xcc\x91Q_\xdci\xdf!\x04\x14\xc8\x1bo\xbe\xdd\xda\xd6V^VVTXh\x18FW\xd2\x0b\xa6E\xf7\xec\xdb\xe7ty\xf8y\x0c\xd3H$\x92i\xf3\x8b1\xb6)\x9dw\xc2\x9cG\x1ey(\x19O$\x92IY\x96\xbb\xd1J\xcc\xe1t}\xbbp\xf1\x92%\xcb\x0e\x1e\xac\xa7\x94I\x92\x14\x8dD=n\xd7\x8b\xcf=1f\xcc\xa8\xdce\xc1\x08\xdb\xb6\x9d\x85\xd7p?\x9f_\x9a\x0bv\x1a\xec\xc5\x18\x13A\x10E\x81\x10\xd2\xdc\xd2\"\x0a\xe8\xb9\xe7\x9f\xfa\xd9Yg\xd8vO\x0b\xde\x85\xdaF\xe8V\x9f\xbf\x8c\x08\x00P@\x88\x1fa\x1b\x18\x03\xf8[2\xdeiOd,/\xa5\xb4\xa0 \xff\xcd7^\xbe\xf4\x92\x0b\xbdn\xd77\xdf.z\xf3\xedw_{\xe3\xed\x15\xab\xd6\xe4\xe5\xe5e\xaa\x8fx<\xce]0Q\x14-\xdbnlh\x186d\xc8\xc7\x1f\xbc;m\xea\xa4\xac\x15\xe0+\xack\x9a\xc7\xe5\x98>u\xca3O>2u\xcad\xc30$I\x12\x05\"\x0a\x82(t:\x08!6\xa5\x86a*\xc9d\xe3\xa1\x03\xa7\x9c|\xc23O?\xfe\x8fw\xdf\x1c1|X\xee\xdar\x1bnS\xca\xe1L\x962\x9b\x942\xcb\xa2\xe9\x1b\xb6L\xcb\xb4,\xc30,\xcb\x8aF\xa3\x05\xc1\xc0\xdf\xde|\xb9\xa4\xb0 \x14\x0ai\x9a\xa1(J2\x99L&\x93\x89D\"\x1eO\xc4\xe3\xf1h,\x1e\x8dF\xa3\x91h4\x12\x89D\"\x91p$\x12\x8e\x84\xc3\xe1H$\x1c\x0e\x87b\x91\xa8\xc9c\xf8\x7f\x97+\x8d3\x8d\xd8?sUI\x14UU\xf3\xfb<w\xfd\xfa\x97\x92(\xf5\x8c\x18\x03\xc0\xe0\xa1C\x06\xf4\xef\xaf(j\x16\x12\x881\xd64MU\xb5T\xa4\x0d\xba\xae\x0f\x1b><\x90\x97\xc7\x18\xeb\x0e6\xcc\xf4\xb8\xd2\x9f\xa9\xc9\xf8\xf3O?6\xa1zL[[\x9bm\xdb\xb9\xbfk\xdb\xb6\xd3\xe9llj<\xfd\xac\xf3\x96\xfe\xb0\xd2\xe5vG\xc2\xe1\xea1\xa3\xe6\x7f\xf1\xe9\xe8Q\xa3xTF)\xed\xdb\xa7\xf7\xa3\x0f\xff\xc9\xd4u\xc30$I\xec\xee\xd1\x04A\x88\x86Cw\xdf\xf1\xcb;n\xbfe\xf8\xb0\xc1\xb2$ \x84\x04A\x88\xc5\x93y~\xff\xe3\x8f\xfc9\x10\x08d?\x02\xd7\x9a\xff\xabe\x97eYUUCS\x1f}\xf4\xcf\x13'\x8c\xebYif\x1d\x06c\x13\x1d\x8e7\xf3\x0b\xcer\xb9^\x0a\xe4\x8f\x92\xc4\x18\xa5\x0e\x8c\xc3\x94\xe6\x1a=\xae;\x9cN\xc7\xd3O>2m\xda\x94P{[,\x16\x9b8\xa1\xfa\xd8cg\x1fw\xec\xec\xea1\xa3b\xb1\x18!8W\x01q\xe7E\x96\xe5P8\xec\xf7\xfb_x\xf6\xc9\x81\x03\xfb\xe7\xde'\x11\x88i\x9a\xc9\xa4\xd2\xd6\x16\xe2HG\x0f;\xc7\xe7\xf5`\x8c\x09!\x92$&\x13\x89\xa6\x86\xba^\x95\xe5\xef\xfd\xfd\xad1\xa3Gf\x9d\x19\x01B\x98\xdbM\x86:\x1d\x00\x08(\xe3\xbb\x1fc\x8c\x00\x10\xc6\x98\x9f\x96R\xea\xf5\xfa(\xa5\x84\x10B0\xc99\x04\x81di\x15\xfe7\xc6X\x10D\x9cZ\x87\x7f[(\x8c;\xcb\x15K\xbb\xb8\x94\xb2L\x8f\xd7\xce8\xba\xb3\x84\xb2,\xb5\x87\xc23\xa6O\x9b1c*c,\xf3\xa5\xe6\x06\xfa\x13&\x8c\xadol\x09\xe6\xe7KR\xb6\xb4\xf3\xd5L\xef\x06M\xd3*\xca\xcb\x07V\xf5\xe7\xe8W\xf7\xe0\x0ady-\x84\xe0@ O\xd34BH\x97\xdb\x82\x10\x12\x8f'\xfa\xf7\xed\xf7\xc4c\x8f^w\xfd\x8d\xb5\x07\x0fy\xbd\xdeD\">e\xea\xf4\x8a\x8a\xf24\xde\xf6\xc0\xfd\xf7\x15\x17\x17\xc7bqY\x96z~3\x1cw\xb1m[\xd34%\xa9*\xaaJ\x08\x91D\xa1=\x14\x1a5r\xc4\xafo\xbb9\xfbI\x01C\x8e\xe29\xfa\x04\x86$I\xaa\xa2\xca\xa2\xf4\xbb\xdf\xde\xedp8zPp\x99`\x01\x00\xf4\x12\x04\x17\xa0!\x92\xf4T\xb0`\x8c,\xb7R\xdb\x8dq\x8di6R;w\xf3q\xf3{\xdb\xad7\x9f0on}]}K[\xc8\xa6\xd4\xebq\xbf\xfd\xc6+o\xbd\xf1\xb2\xd7\xeb\xb6m\xbb\x07\xdd\xc1\x18\x93e9\x1a\x8d\x16\x16\x14<\xf5\xf8#^\xaf'\xfb>\x19w\xf1\xb0 \x90L\xe1\xcf}\xc5\x86i\xef\xdc\xbd/\xbd1\x09!\x82 (\x8a\xda\xde\xd6\xfe\xcb[o\xe9UY\xd1)\xcaC\xdd/-c\x8c\xda\\\x81\xe6^\xc5\xcc\x80Q~,\xb0O)PF\xe1\xdfx\xe0N\x9em\xea\xe9$I\xcc\x04\x96DQt\xb9\\\xce\xd4!\x8abwb\xcc\x18\x15%\xe9\xf4\xd3O\xed\x01\x91\xa3\x94\xba]\xae\xd2\xe2\x92\xb9\xf3N\xba\xe4\x17W'\x95$\xd7|\xdd\xbd6\xcb\xb2\xbc^\xcf\xd81c\x8e\x00\xdfSf\xd96\xa5,S\xd7h\x9a\xce\x93^YG\xa6\x0c\x9b\xa66m\xda\xe4O?\xfaGIq\x91\xaai\x84\xe0d,\xaci\x1a\x87\x00\xce<\xfd\xb4\x83\x07\xeb\xd6\xae\xdb\x10\x08\xf8\xbb\xcb\xd9Z\x96mY\x96e\xd9\x1c\xeeHGS\xcd\xad\xad<\x17*\x8ab[[\xfb\xcf/\xba\xa0z\xech\xc6Xz\x9br\xe8\xbd\xbbmF\x0f\x1f\xddb\x9e\x92,\xb5\xb6\x85&O\x9ax\xca\xc9\xf3rA\x8a\xae\xde7\x02\x80\x81\x820J\x92[m;L\xa9\xc2\x180\xf0`\xbc\xcb4\xf7\x98&\x02\xa09\xd9\x9a\xa9S&]s\xcd\x15\x89h\xac\xa9\xb9\xf5\xe4S\xcfnmk\xc7\x18\xc7\xa2\xa1d\"f\xe8\xfa\x11\xb7;\xcf,\xb4\xb5\xb7O\x9a4\xe1\x96\x9bn\xc8\x12`\x8f\xd7\x8d\xd1\x11\xd4\x18\xf7\x95\x1a\x1a\x1b\xcf8\xfb\xfc\x96\xd6V\x87\xc3\xc1_\"_\xde`\x9e\x7f\xde\xbc\xb9\xd7]se\xe6\x96C\x08\xe5\xc2:\x8cR@\x88\x01c\x8c\xf2\x10&W#\xff\xa8`$S\x82\x11B\xc0(P\xf6\x9f\x11\xe0\x8e\x94\x0a0A\x10\xda\xdaC\x91HL\x10\x04\xdb\xb6\x09!\xcd\xcd\xcd\x9b6n\xde\xbec\xe7\xce\x9d\xbb\xf6\xee\xdd\x1f\x8bF}>\xaf$\x89]r\x0c\xe2\xf1\xf8\xb4\xc9\x13KKK(\xed\xc2 \xf0\xd5),*<\xfe\xb8\xe3\x9e{\xe6)Y\x125\xdd\xc8\xd4\xbb\xdd\xa4L\xe9\xf8j\x1e\x06\xb3\xee\x9c+\x97\xdb\xed\xf1x<\x1e\x97\xc7}\xf8\xf0x\\nW\xc6\xe1t\xb9\\.\xb7\xdb\x9d\xd6V\x1c\x94\xb6\x0c\xbd\x7f\xbf>\x08\x801f\xdbTv\xc8\x84 \x00\x90$\xe9\xd2\x8b/<\xf3\xec3+*\xca\xd2Y\xa8,\xc7\xc4\xe1p\x04\x02y\x05\xf9\xf9\x81@\x9e,K|\xc5TU\x1d;fT\xaf\xf2rB\x04\xeeP\x18\x86\xe9t9\xae\xbe\xea\x8a\xccg\xec\x99\xf5E\x08\xc1\x1d\x07J+\x88\xaeM\x93\xae\x9f\x7f\xde\xcf\xf8\xfb:\x1aC1R\x944F\x05\x84\x04\x00\x02\x80\x00\xd9\x0c\xb6\x99&\xcaQ&<z\xbc\xf2\x8a\xcb\\\x0eG\"\x11//+{\xff\xbd\xb7\x0b\x0b\x0aL\xc3 D\xe0\xce'\xa5\x94\xdf\x9eiZ\x96eww\x0f\x82 \xb4\xb7\xb5]v\xc9\x85U\x03\x07p\x1f\x95?\xfe\xd6\xad;\x12I\xadK\xd7\x8a\xa5\xb4\x18B(\x99LV\x96\x97\x7f\xfe\xe9?\x8a\x8b\x8b\xb8Wu\xd8\xc2;\xe4x,\xfc\xb3\x9f\x9d\xc3\xcf\x8c\xd3\xb0h.E,\xf5\xc6m\x9b\x01\x00\xc2\xffz\x89\xa2\xff\xa9<0\x02d\xdb\xb6eY.\x8f\xe7\xb3\xf9\xdf\xe4\xe5\xf9\xe6\x1e7[I&\x83\x05\xc5\x8f=\xf5\xfcSO=\xc3\xb5\x1dF\xc8\xe3\xf5\x9c4o\xce/o\xbd)\x90\x97\xa7\xeb\x9d\xb65\xf7x\x8b\x8b\x8b\x86\x0d\x19\xd4\xd8\xd8\x94K\xe8\xe1\xefl\xe4\x88aEE\xc1\xfc\xfc\xc0\xcc\x19\xd3\"\x91H\x1a^b\x0cDQ0\x0c+\xd3\xfdF\x08)\x8a2z\xd4\xc8\xc2\x82\x82\xd6\xb6lJV\x0a\x08\xd17n\xd8$;$`@\x04\x821F\x98\x08)\xe8\x0da\x8c\x80`\xd2\x11\xce\x19\x86\x15\x0c\x06dI\xe2;\x83_\"\x91H\x10B,\xcb\xf6\xf9|;w\xed\xd8\xb0q\x13Bh\xca\x94I\xd5\xd5cTU\x15e9K\xccl\xdb\x16\x04\xc1\xe9t\xec\xdc\xb1{\xcd\xbau\xa1P\xb8\xb0\xa0p\xe2\xa4q\x03\xfa\xf7\x8fF\xa3>_\xde\x9f\x1f~\xec\x95W_\xbf\xe7\xce__r\xc9\xf9\xd1HD\x14\x85H8r\xfc\xb1\xb3\x07W\x0d\xdc\xb9{\x0fF\xc8\xee^\xd9\xf3p\x0e#\x8c\x097\xd1\xc8\xeb\xf5b\x8c\xe2\xf1\xb8iZYzD\x14I\"\x91\x1c3z\xd4\xc0\x01\xfdw\xec\xdc\xd5C\x0a\x00\xa5\xf2Cs\x9dN\x9e\xe7\x07@\x0c\x80 \xb0\x00>W\x12\xac\xb3\x00s\xb8\xd1\xe7\xf3UU\x0dJ$\xe2\x18\x13A C\x06\x0dT\x14\x85\xa5^\xa5eY\xa2(z\xbd\x1eA\x10\xf9\xa5\x0d\xc3H&\x93\xb9\xa6\x8c\x10\xa2\xebFii\xf1\xc5\x17\x9d\x7f\xef\xef\xeeO\xaf\xe7G\x9f|v\xd5\x95\x97\x05\x03\x81H$\x92\x99\xc2\xe4\x10\x01\x12\x04\x06\x0cq\xdd\xcdh\xaf\xf2r\xd34sU\x98\xae\xea%ee\xe7\x9c}\xe6\x03\x7fz\xe80n\x0c\x88\xe5 \xd9\xdc(\xa7\xc5\xcc\xb2-\xc6h\xae\xd2\xe9\x01\xb5Ms\x8d:\x13])g\x0f\xfe\xc7\x88\x1cn\x8fKr\x05\xf2\xf3\xa9\xa9\xebs\x8f\x9f%Kb\"\x91\xe0\xd9QJm\xaeZ\xf9\xcdi\xba\xfe\xfa\x9b\x7f\xdb\xbdg\xdf\xeb\xaf>/\x0a\xa2eY\x08q\xd7\x0c\xb8\x11\x13%\xb9j\xd0\xa0\x05\x8b\x96t\x97@\x9a8~\x1c\xc1\xa4\xbd\xbd5\x1e\x8b#\xc4\x88 0`\x04aE\xd7ZZ\xa2\xa5%%6\xed\x849aL\xa2\xf1\xa4\xc7\xe3nko\xef2\xa2>x\xe8\xd0\xd9\xe7^\x04\x08\xa5\xf0r\xd4\xf9\xaf\x8e\x1f\x10Bt\xc3\x187v\xcc\x0b\xcf=A;\xe7]\xb8\x1b\x8f\x11\xc2D\xb8\xe7\xde?\xb4\xb4\xb4\x01\xc0)'\xcd\x93e)\x1a\x8dI\x92\xc8\xaf\xc5\xef\x8a\x9bY\x84\xe0\xfe\x07\x1ez\xed\x8d\xb7\xf9~\x05\x80\xbc<\xffUW\\v\xc3uWY\x14\xbe\xfc\xea\xebH$\xf2\xed\xc2\x05W\\~1c@\x086\x0c\xb3\xb4\xb4\xe0\xb4\xd3N\xda\xf9\x97\xc7\xf8yHW&\xc0\xb2\xec@\xc0\xbfh\xf1\xf7\x7f~\xe8\xaf\x92(\x03\x00&\xd8\xeb\xf3N\x9f<\xe5\xbc\xf3\xce\x96$\xc90:\xf9,\x08!\xd34\x0a\x02%\xd5\xd5cw\xec\xdcu\xc4WN\x10\xd2Y\x8an\x95J\xb5R\x84\x1c\x98\x00\x98\xb9V\xf0\x7f\xfe\xf4\x87AU\xfd[[Z9\x80\x17\x8f\xc7\xd3W\xb7,\xcb\xeb\xf5*\x8a\xf2\xcd\xb7\x8b\xd6o\xd8\x18\x0eG\x82\x81\xbc)\x93'O\x9c8\xce\xb6m\xc30\xb2\x04R\x10H4\x1a\x9b;\xe7\xb8G\x1e\x7f*\x14\x0a\xf3\xdd\x7f\xe7\xafoki\x0b\xd7\xd57\x0e\x1a8@\xd7\xb5L\x1e8\x8f\xe1\x08\xc6\x0c\x80\x08\x82\xd3\xe7G\xcc\xd6u=\x97\x80\x8d\x09Q\x92\x89Y\xb3g>\xf2\xd8\x13\xaa\xaau\xe4z\x100\xc6r\x9ds\x06\x8c1\x1b\x00\x9c\x0e\x87\xe4\xf2\xba\xdd\x9a(\x8a\xa9\x9f\x00\xd7M\x9cV\x80\xbaI\xcd8\x9dN\x0e\xb3\x1bF\x07+\x8e\xda\xb6$90\x11\x00\xfd\xdb\x05\x98\xaf\xd3\xee]\xfb\x16\x7f\xb7 \x16\x09\x95\x95\x96\x8e\xab\x1e\xd3\xd0\xd8\xc8u\xa8iY<\xc7\x9dIE\x10\x04\xb2b\xe5\xeaw\xdf}\xff\xca+.UU&IR\x8a\x1e\xc1\x10\x80 \xcb\xbd++\xbb\x84C8\xa41\xb6z\xb4a\x1a\x18\x0b\xa2$\xc8\xb2\xac\xaa\x9aeQ\xa7\xd7Y\xd7\xd0\xf8\xe1\x87\x1f\xdfz\xcb\x8d\x96a\xa5\xa3\"\x0e5\x0d\xaa\x1a0w\xce\xf1\xcf\xbd\xf0\x12\x8f\xcar\xc5\xd80\xcd\xa3y`\x8f\xc7s\xdb\xad7\xca\x92\x9cH$\xb2\xb6\x97i\x98e\x15\xe5O>\xfd\xfc\xe2\xc5K\x10Byy\xfei\xd3&%\x93\x0aw\x07(\xa5\x92$\x99\xa6\xc9\xb3>\x1e\x8f\xe7\x86\x9bn{\xef\xfd\x0f\xd3i6\xc6X$\x12}\xe8\xe1\xc7\"\x91\xc8\x83\x0f>\xf8\xe0\x03\xbf\x9f?\xff\xab\x0b\xce=GI&\xf9\xa6\xc4\x18+\x8a2k\xf6\xcc\xc7\x9ex\xc64\xad\xc31p\xce\xb3\x88\xa2\x18\x0e\x87\xd6o\xd8\x9c\xf9\xf9\xd7_/\xf8\xee\xfb%\xcf>\xf5\x84 \x904\x07+\xb5\xdd\x11\x02:j\xe4\xf0\xb7\xde\xee1^B\xc8fl\xba$\x8d\x14\xa5\x18\xa5\x02WF\x8c\xe5\x13a\x81\xa6l4\xf4\xcc\x90\xb1\x83y\xd6\xbf\xef\x09\xc7\x1f\x1b\x8dD\xd2\x99\xea\xb4\xf4\x9a\xa6\x19\xc8\xcb\xdb\xb0q\xf3\xdd\xbf\xb9o\xdd\xfa\x8d\xe9\xab<\xfa\xc43g\x9cv\xf2\x03\xf7\xff\xd6\xe9t\x99\xa6\x99\x0688\xcc\xab\xebz\xaf\xde\xbd\xc7\x8c\x19\xb5p\xe1b.\x1e\xf9\xf9\x85\xaf\xbc\xfc\xaa,K\x0f\xfd\xcf\x1f\x9b\x9b;x~\xb6m\xfb\x03\x81\xdf\xff\xfe\xc1\xaf\xbf\xf9\xd6\xe9pRF\x05A((\xc8?\xe7\xac3\xce8\xfd\xe4D\"\xc9\xbd\xa7\x0c\xb0\x13\xab\xaa:\xa0_\x9f\xde\xbdz\xed\xdc\xb5;\x85k\xe2.\x10\x06\x84\x10c<\x8dTS{p\xf5\x8a\x1fb\xf1\xb8,K\x02F\x98\x10\x8c\x08\x16\x08\xb3\xa9\xd7\xe7-,(\xc8\xc2\xe7\xf8\x82\x1b\xa6\x11\x89D\x00AKK\xa8\xac\xb4\x882\xce\x8da\x0e\x87\x11\x8b\xc5\xa9\xfd\x1f\xb2\xc0\xd1Xl\xfb\x8e\xddJR\xd9\xbcu\xe7\xb7\x0b\xbf[\xb7a\xd3\xb4)\x13o\xb9\xf9\x06 .Q\x10\xb2\x18\xe4<\xbe]\xb2t\xd9\xcd\xb7\xdc\xd8\xd4\xd2j\x98&\xc1\"\x0f;(e\xba\xd5 JRnt\xc7\x19\x94\x03\xfb\xf7\xeb\xd7\xb7\x8f\xaaj\xa2\x88M\x8b66\x1f*/-\x96DA\x12\xc5\x86\xba\x86\xc5\xdf/\xbf\xf1\xc6k1\xc2\x99Y\x01\xc6\x98\xd3!M\x992\xe1\xf9\x17_\xee\xceE9\"\x94B\x08\xb1,\xeb7w\xffz\xe2\x84\xf1\xcd\xcd-\xdc\xa8\x1e\x96^\xd3\xca\x0b\xe4m\xd9\xba\xed/\x0f?\xcaU\xd5\x98\xd1#+\xca\xca\x15E\xe1\x1c:A\x94\x96|\xbfl\xfa\xb4\xc9\x9af\x14\x14\x16\xbc\xf4\xca\xeb\xef\xbd\xff\xa1 \x10\xce\xd0Koz\x84\xd0\x0b/\xbd6e\xca\xc43N=e\xfa\xe4\x89\xaa\xa6i\xba\xce\x1f\x84\x10\xac\xa8\xea\xe0\x81\x03\xfb\xf5\xed\xb3c'\xdfd8\xcdVH\xef\xf2\xb4o\xc6\x0fJ)\xf7\x081F\x0b\x17-y\xe1\xc5\x97\xef\xf8\xf5/\xb9\xf9r:\x9d\x9a\xae\xf1P\x8f2ZQQq4l\xbe\x01\xa2\x18\x14\xa5C\xa6!\x1d\x16l\x08Qj2\x863\x10,\xbe\x9e\xb3f\x1c\xe3\xf7\xfb[[\xdb\xb2\x96\xcb\xb2,\x7f \xb0e\xeb\xb6\x0b/\xbe\xbc\xad\xbd\x1d\xa5h4<\xe1\xfa\xe1\xc7\x9f!\x8c\x1f\x7f\xe4!\xd34\xa9m\xcb\xb2L\x19\xe3\xa4 \xc6\x98$\x8a\x13'\x8c_\xb8p1?U,\x12~\xf0\xfe\xdfF\xa2\xd1p8\x9cV\xa9\x0c\x00\x13\xa1\xa1\xb1i\xdf\xfe\x03\x99\xd7]\xf4\xdd\x92];w\xddy\xc7m\\_\xa7\x11c\x84\xb0a\xe8>_\xde\x90!\x83S\x02\x8c\xbbD\xc6\xb87Nm\x1b\x00^y\xed\xadW^{+\xe5\xb0u\xe4\xdaEQ\xd04\xfd\xd4\x93Ox\xe6\xa9\xc7\"\x91hg\x01f>\x9f{\xe1\xa2%\xbf\xfc\xd5]\x82@ZZZK\xcbJ\xd2yzB\x90m\xd3p$\xf2\xef\xe4T\x0ai\xc38}\xda\xe4+\xaf\xbe\xce\xd6\xe3\xaa\xa6\x1d\xack\xb8\xec\xb2_\xec\xda\xb5\xeb\xee{\xef\xcb\xcb\xcb\xffa\xe5\xca,x\x89\xfb\xfa\xdbw\xec\xfc\xf3C\x8f\xda\xb6e\x9a:g\x961\x06\xb6m\x8b\x92\xb8\x7f\x7fMW\x8f\x81\x00`\xf4\xe8\x91\xc1@\xa0\xad=\x94\xe7\xf7\xaf\xdf\xb0\xf9\xaak\xae\xff\xf8\x83\xbf\xc7\xe3\xb1\xb1c\xc7\xec\xdb\xbf\x7f\xef\xbe}m\xadm%%%\x1c\x07N\xeb\xd7\xa4\xa2\x0c\x1b<(??\xd8\xd6\xd6\xde%O\xed\x88ty\xcb\xb2N9\xe9\xc4K~~A[[{&\xf3)\xa5Y\x11`r\xcf\xbd\xf7E\xa3Q\x0e\xb3\x8f\x1d3Z\x96\xe5X,^\\\\\xa8\xeb\xc6\xce]\xbb\xc6O\x18\x87\x009\x9d\x8e\xf6p\xf8\xc9\xa7\x9fG\x08q\x92]\xe6y\xb8\x81z\xfe\x85\xd7f\xcd\x98\xa1i\x1a7;\x87\xd1&\xc3\xf0\x15\x14\x8d\x1a5\x92\x0b0!\x18\xa5J\x8b\x9cN'\x0f \xb9\"\xe2\xe0M\xa7eg\x18c\xfc\xf9\xfc\xaf\xaf\xbc\xe2\x17\xb2,\x99\xa6\xb9o\xff\x81\xca\x8ar\xc6\x18\xc2\xc84\xcd@\x9e_\x96$\xee\xf8\xe5\xae\x06\x02\xb0\x19\x13\x10R\x18\xfb\"\x99\x98\"\xcb*e\x18\x01AHc\xec\xbdD\xa2\xcb0o\xea\xd4\xc9\xb4S\x0a\x9d\x01 L\x04\xb0\xcc\x05\xdf,z\xec\xc9'\xdb\xda\xdb9\x9f9\xed\x9dqg\xed\x83\x0f?9\xf7\x9c\xb3'O\x1aO)\xdd\xb8y\x9b\xd7\xeb\xee\xdb\xa7\xb7\xa6\xe9\x94R\xd3\xd4\xab\x06\xf4\x87\x8c\x02IY\x96y\xca=\xc7\x13\x11\xf8\x02\xf2\x93su\xf6\xd8S\xcf\xce<vfey\xa5e\xebe%\xa5z\x87~d\x00\x80\x89\xd0\xabW\xaf\xc3)v\x9c\xcd\x87\xe2)\x09I\x92Xg\xa8?\xf3;\xaa\x0a\x00\xa0i\x06\xca\xf1\x86\x19c\x18aM\xd5\x1b\x9b\x9a\xf8'55\x07\xe1?z\x1c\xb6\xc0\xc9DR\x89\xb5\x85\xc3aY\x96+\xcb\x8a\x81\xc1\xe0\xaa\xfe\x85E\xe7;\x9d\xfe\xda\xda\xdaU\xab\xd6dR\x91;\xca\x89\\\x9e\x09\xd5\xa3\xc6\x8c\x19\xedt:\xa9ms|\xc04M_~\xc1\xe7\x1f\x7f\xf6\xe9g\x9fw\x19\x00O\x9a0\x1e#\x8c\x11\xc6\x18\xf5\xed\xdb\xe7\x9d\xb7_\xcb\x0b\xe4\xd5753\x84\xb6l\xdf\x11\x8b\xc5kj\x0f\x95\x97\x97S\xca\xd2\x81\x1e\xc6HS\xb5\xe2\x92\x92!\x83\x07-]\xf6\xc3\x8f%\x9a\xf2\x17_YY\xf1\x87\xfb\xee1M\x93R;\x15\xf3\x1c6\xbfe\xe5eO<\xf9\xcc\x92\xef\x97qC\x0d\x00C\x06\x0f\xb6L3/\xe0\x7f\xfe\x85W\xbcyy\xfd\xfb\xf5\xcf\x0f\x04\xbe_\xb6\xa2_\xbf\xde{v\xefi\xac\xaf\xef\x123\xe7K\xb4z\xcd\xda\xcd[\xb7\x8f\x1b;:\x1eOdI\x91@`\xd8\xd0!\x87\xb7\x8bf\x000\xa7\xd3\xb9k\xef~\x8f\xcbQZR\xa2(\x0a \xb0s\xce\xcc\x09\xb9\x07\x0f\x1dlln\x1a4\xb0\xbf\xa2\x1b\xa1p\xa4w\xaf\x0a\x0e\xa82\xca\x9c.\xa7\xec\x90\xf5TT\xd6%\x00k1\xf6N2\xf9N2\xf9MQ\xc9\x10QJ0J\x00,@\xcd\xd4\xce\x0dv\x02\x81\xc0\xa0\xaa*ESy\x10aYV \x90\xf7\xfd\xf2\x95[7o\xb9\xf1\xe6\x9b\x9bZ\xbfY\xbbn#!8+\xbb\x96~5\x0b\xbf\xfbn\xee\x89'$\xa3\x91a\xc3\x06\x0b\x848\x9d\x0e\x87\xc3\xc1(\x95\xdd\x9e\x81UU.\xa7SQU\x1eGX\x96\x95\xf5>9:\xcf\xb3\x95iN+\xa5T \x84\x02|\xfa\xc9\xe7\xd7\xdfp-5\xb2\xf1Q\x82i0\xcf\x97N\xd1u\xc4\xc0\x99\x19iI\x92\x1d\xf2\xae={\xd3\xb1k\xae\xe3\xc6\xf5EVx\xd5i\x19\x11g\x1f\"\xdaU\xe2\xfd\x9f)\xf3\xfc\xa7\x04X\x10\x05Q\x10\x08\x11\x11B\xban\xf0lpIAA\xb0\xb8\xd4\xe3vuE\x9c@\x95\x95\xe5S\xa7L\x8eD\xa3\x9a\xa6\xa7)\x16\xb6M\x9d\xceD8\x12\x82\xce\xd5U\xfc\xcf~\xbf\x7f\xc4\xa8\x11\x86i0`\x1b7o\x192\xa8*\xe0\xef\xa7\xa8\xda\xa4\xf1\xd5\xe1\xf6\xb6\xdd{\xf6\x02\xc0\xfe\xfd5s\xe6\xcd\x8d\xc6\xe2\x99\xae\x8beYN\xa7s\xec\x98\xd1K\x97\xfd\xf0\xa3\x9e\xb0\x83\x0dJ\xc8\x1f~wweEyk{H\xcev\x9e\xcd@\xc0\xbfi\xf3\xe6\x87\x1fy\"\xcd\xd7\x97e\xb9\xbc\xbc\xd40MIv\xec\xab9X5\x80L\x99:\xb1\xa5\xa1\xb1j\xe0\x80\x82\xa2\xe2g\x9e{\x892\xd6e}\x02\xa4*\x8dV\xad^3y\xe2x\xc6(@\x86\xb5G\xd84\xad>}\xfbp\xae,et\xe5\xaaUcG\x8f\xa4\x94\xca\x02N\x17\xf7#@\xb4\x1bn\xb3\xae\x1b\xd4\xb4\x18\x03\x89\xa0I\x13\xc6\xa5\xa9Ki'\xb6\x07\x0a\x07\x03\x18!\x8a\xad6\xf5\"\x94\x87\x90\x05\x8c2\x16$\xc2g\xaa\xb2\xdf\xb22\x03`\xbe\x0e\xbd{U\x96\x94\x14Y<\\G\xc8\xe3\xf1\xc4\xe3\x89\x91#\x86\x0d\x19\\e\x99\xfa\x97_}\xd3Ak\xea\x86\xab\xf3\xed\x82E\xf7\xdfw\xbfeY\x92$c\x821\x02\x81\x08\x98`\x87\xc3\x99H\xc4\xf1a\xc7\x84 \x8c\xbb:O\xba\x968;\xe9\xb0s\xd7\xee\xca\xb2RUUS\xe6\xf7\xb0\x8es{=\x99[4\xd3\xd2\xca\xb2\\_\xdfXs\xb0v\xd5\xea\xf5\x0d\x0dM\xdd\xc1\xf5\x1d%\xe5\xdd\x97UR\x9b\xf2<\xf2O\xa1i\x81\x90\x81p\xe04)7]5f\x18\xa6\xa6\xa8\xa6ef\xf6^@\xa9hv\xd6\xacc,\xcb\xa2\x94\x89\xa9\x0aD\xdb\xb6)\xb5\xb1(\xb6\x87\xc2Y\x02\xcc\xb7\xf5\xe0\xc1\x83zWVh\x9a\x8e\x10f\x0c\xd96\xd5\xb4\x04\xcfd657\xed\xdd\xbb\x0f\x00\x16}\xb7x\xe2\xa4\xf1\x95\xe5e\x96e\x0b\x02a\x8cy\xbd\x1eN\x0c\x1eW=\xfah:]\xe4\x8a\xd3\xc5??\xff\xe4\x93Nl\x0b\x85\xc5\xce\xce\xb3mS\x8c\x09c\xe8\xde{\xff\x10\x8dF\xd3\x08Y0\x10(..\xa6\x94\xc5\xa2\xd1?\xfd\xf1>`\xb4\xb9\xaeN\x10E\xb7SF\xd4\xda\xb8aS\x0fN;_\xa5\x8d\x1b7\xf3\x84G&o\x01cdZVIQ\x89\xcb\xe5N&\x93\x0e\xd91c\xfa\xd4\xb6\xb66Ji\x9f>\xbdm\x9b\xa6\x83\xba.\x05\x18!TPP\xe0\xf3{m\xdbf\x0c2\x01a\x00\xd0T\xd54\xcc\x1e\xc0g\x8b\xb1!\xa2\xf4\xf7\x82\xbc$e\x05\x02\xd1\x19C\x00\x02B\x0a\x03\x8b1\x92\x91\xf3\xe3\xf7\xd0\xbbW\xa5\xd3!\xc7b\x09Y\x16u\x9d66\x1d,-.\xc2\x8c\xf9<\xde\x9a\x9a\xda\x8d\x1b7vW\xaf\xcf?\xdc\xbf\xbf\xe6\xe1G\x9f82*\xce\x1d]\xd4u\x12\xb8K?\x02\x00\x12\x8abuF\xe3\xb9\xf0\xe1\x8c\xfd\x9c\x89\x11r\xfeL(\x12-.*\xbc\xed\x96\xeb\xde{\xef\xfd\xfa\x86\x86\x1e*\xe7Pw\xcc\xff\x7f\xbb\x8d=Z\"\x07\xe6\\h\x94u\xbb\x0ccl\x98\x16\xaf\xb4N\x93\xc2M\xd3\x9a:u\xf29g\x9d\x91i{)\xa5\x1e\x8f'\x18\x0c\x9a\xa6U{\xf0P\x97\xd7\x9b0n\xac\xc7\xe36\x0cS\x12\x85Q#\x86QJ\x05A\xa0\x94\xb9=\xae\x1d\xdb\xf7D\xa31\x84\xd0\x96m\xdb\x0f\x1d:\x14\x08\x04dY\xb2,\xcb\xe5r}\xf9\xd5\xb7\xbf\xbc\xfd\xee\x9d\xbbv\x8f\x1a9\xbc\xb00\x1f\x8e\xba\x97\x02\x97\xde\xaa\x81\xfd\xef\xba\xe3\xb6D\"\x81Qvr\xd24\x8d\xa2\xa2\x82\xe7_|\xf9\xfbe\xcb9^\xca\xcf\x1c\x0c\x06\\N\x99R\x9b\x10\x1c\x09\x87\"\x91\x88 \x8a\x94R\x84q\xa8=\xd4\xdc\xd2\x02G\xea\xe9\xd1\xda\xda\xaa\x19\x86@\x84\xac\x94\x0f\xb5\xed@\x9e\xc7\xedr\xf2\xdd IbaQ\x91(\x8a\x8a\xa2\x1a\x19y\x0b\x9b\xda9D\x08\xc2\x18\x1b=zDII\x89\xaa\xaa\x9c\x9a\x9b\xe6\xa2\x10\x8c#\x91\xa8\xa6\xeb\xd0\x95\xe1\xe0\x19`\x020\\\x14\x0b\x89\x90G\xb0\xce\x18\x06@\x08\xa9\x8cn\xb1\xf4.\x1f\xa7\xb2\xb2B\x12%Jm\x87\xc3\xb5e\xdb\xb6\x0b.\xba,\xca\xab(\x09\xde\xb7\xaf\xa6\xbd=\x94\x15\xcb\xf0x\x95\x1f\x18cA\x10$\xb1\x9bC\x10\xd2O\xca\xed$\xcaV\x01\xcc2\xad.\"y\x84\x10B\x81@\xc0)K\xb9\xdb\x00!\x9cT\xd4\x94\x04v\xa2R\x12B\x14E\x195|\xc8\xe0A\x83\xe2\xd1\x18\xff\xbd\x1e\xac'\x02\xdc=U\xe3'$\xc0Bf&-s\x1d;b{\x84(\xa3n\xa7\xd3\xe3qK\x92l\x9a\x86m\xd3\xfc\xfc\xfc\x13\x8e?\xf6\xda\xeb\xaep9\x9d\xe9\x9c$\xa5\xd4\xe5\xf1\xac]\xb7\xb1\xa1\xa1\xf1\xac3N\xd9\xbau[\x97\xc1\xe1\x84\xf1\xd5\xe9$8\xe7N\xf0\xfd\x871\xd9\xb0is\x07\xaaA\xd9\x84\xf1\xe3\xb6m\xdb\xe1t:JJ\x8a4\xc3\xfa\xe5\xedw\x87\xc3aUU_y\xe5\xe5\x81\xfd\x07\xb4\xb4\xb4\x1dM\x18\xcc\xdf\xae$I\x7f\xfc\xc3\xef\x82\x81@$\x12K{\x0ai(\xb5\xbc\xa2r\xc3\xfa\x0d\x8f<\xf6d\xda\xa1\xe2\xaf6/\xcf/\xcb\x87\xf9z\x19\xb0\x8aT\xdb\xde\x14\x09Gzd\x0e\x02\x00\xb4\x87\xc2J<!\xc9\x0e5\x9et{\x9c\xe9\x9b\xb5,\xcb\xe7\xf59\x1dN\x00p8\x1d\x07\xeb\x9a\xbe_\xba\xfc\x849\xb3\xb2xT\x8cux\xc5\xdc\x803\xc6L\xd3\x92$\xe9\x9a+~\xd1\x95\xe3\xca$Ilhl\xec\xa1\xc4\x9fs\xd8f\xc8\xce\x04\xa3&\x80\xc0\x91^\x00\x0a\xf0uR\xe9R\x07\x95\x94\x14S\xc6$I\x8aF\xc3\xf1x\xecoo\xbf\xee\xf7x\x0d\xd3t\xe4\xf9\x0f\x1e\xac\x81\x9c\x06\x14\xd9\x05}Gg\xa9r\xeb9(\xa5\x1e\x8f\xdb\xe3\xcb3-\x0b\xe5H/cl\xe6\x8ci\x18\x93\xac\xf7\xcf\x18\xa3\x0c\xda\xdbC)\xd3\x94M\x9c'\x84$\x92\x8a(\x0a\xbcx\xf0H9\x8bn-\x04\xa3\xec\xa7%\xc0\xa9\xba\xb9\xc3\xeb\xc8\x83@\x97\xd3\x19\x8d\xc5\xe2\x91\xd0\xad7_w\xed5\x973\x06\x94Z\xb6\xcdDQ(.*2\x0c#\x8bQ\x00\x94z\xdcN]Wjjj9\x94\x9f\x15\x00\x97\x96\x14\x0f\x1d2X\xd54\xbe\xb4\xe9\xdf\x15E\x92L&7n\xda\x92Nh\xfd\xf5\xd1'\xdfx\xf3\x9d^\x95\x15\xef\xbe\xf3ZYy\xf9\xf9\xe7\x9f\xfb\xe9'\x9f\x1d\x7f\xec,\x00\x18[=f\xf9\x8a\x95Go~\xaf\xbc\xfc\x92\xd93\x8fim\x0b\xc9\xb2\xd89\x92\xb1\x1d\x0e\xc7\xe3O>\xfb\xea\xab\xaf\xc5b\xf1\x1c\x82\x17\xfc\xb0r\xd5\xb4)\x93\x8dN\xd9|\x86\x10RT\xd5\xec\x06(\xcat\xf4\x14U5L\x93\x88\xc2\xd6\xed\xdb\xa6N\x9e\xa4g\x143\x0a\x92\xc8\xdb\x9e\x08\x82p\xd9eW\xac\xdb\xb0\xf1\x86\xeb\xaf\xfe\xfdo\xefno\x0fc\x0c\x8c\x01\xc2(\xa9$\xd3\xfde\xf8\x8d\xf5\xef\xd7\xf7\x8e;n\x9d<yb4\x16\x13;C,\x0c\xc0f\xb0u\xdb\xce\xb4\x02\xea&\x00\x96|\x04\xa3\x94\xdfE\x01\\\x08\xed0\x8d$\xb0,\xd20\xbfb~~\x80W\xaf\x10\"\xcc8f\x9aC\x964]c\x0c\x00\x93\xfa\x86\xc6L\x03\xc8Wo\xde\xdc\xe3\xa7N\x9f\xa2&\x92\x9a\xae\xef\xd8\xb1k\xc4\xb0\xa1\x9a\xae\xd9\x94Y\x96mS\xce\x17\xb7)\xb5m\xca\x80\xc1\xa2\xef\x167\xb7\xb4\"\x00\xa7\xd3\xc9(K_\xdf\xb6m\x8f\xc7\xb3v\xc3\xa6\xa4b8d\x99e\x94\xa8\xf0\x05\x197v\xf4i\xa7\x9c\x9cH$p\xe7j\x19\x04`\x9av\xcd\xc1\xba\x0cq\xc7\xe9RjHuh\x02\x80C\x0d\x0dV\xf7\x9cS\x942\xe6\xdd\xe8\x1a0\x0c\xf3\xa7h\x81I\xaa\x9c\x90R\xeap8jjk\x17~\xb7\xe4\xc2\xf3\xce\xe5F\xcc\xe9p\xa4\xd9s\x94\xd2x<\x9e\xea?vXZTU\xed\xd3\xbb\xd7\xd8\xf1\x93\x1f}\xf8\xa1X,\x9ei\x0a\xb8,\x0d\x1f1\xbc\xa4\xb88\xa9$3!>\xdb\xb6eYnlj\xde\xb5kw\xdaEY\xbbv\xbd\xa6i\xb5\xb5\x07\x0d\xc3\xb4\x0c\xfd\x9e;o\xbb\xed\xd6\x9be\x11\x1bj|\xfc\xb81G\xa3\xdd\xf9\x15G\x8d\x1aq\xeb-7Ec1A\xc8~\x1f\x96m\x17x=+V\xfcp\xa0\xa6\x96'B2\xdf\xa0\xcf\xef\x9b<i\xb2\xaek\xbc\x16<\xb5\x81\x10\xc6X\xd5T\xc3:\xf2+4LC7\xf4\xfc\xfc\xe0\xe4I\x13\x0d\xd3\xec\\\xe9\xc6\xb8\x04\x12\"\xe4\x05\xf2\x10B\x01\x7f^\xda{'\x04G#\xb1\xe3f\xce\xa8|\xb9\x12\x13b\xdb\x94\xef\xbc1#\x86\x17\x15\x15F\xa2Q!\x87\x92\x8d\x11\x8e\xc7\x93\xabW\xaf\x01\xe8\xba\x8e\x9c\x07{\x13%\xa9\x82\x08\x87l\xd3\x8b0\x03\xb0\x19\xf3\x0b\xe2z%\xd9n\xdb\x02BV\x0eA\xd5\xe1pv\x90\xfe1F\x8c&\x93I\"\x10\x00\xa06\xa8\xaa\x9a\x8bZ\xcf\x9a9\xf3\xea\xeb\xae\xb7\xf5\x18\xc6D\xd3\x0d\xa7CJw\xa4\xe1\xa0\x9dm\xdb\xc0\x18\xef\x7f6\xf3\xd8y\xcd-\xad\x80\xd0\xbe\xfd\x07\x8e9f\x0ac\x9dt\x81\xcb!\x1d8p@\xd7\xf5\xccw-\xcb\xf2q\xb3g\xde\xf7\xdb\xbb].'\x0f\"2oX\x10\xa5d2\xbe{W\x07\x17\x0d\x11\x840\xb2m;\x9d\x96C\x08\xd9\x94\xdet\xcb\xed\x0b\x16.\xe2B\xd8S\xd1kwuQ\x089]\x8e\x9f\xae\x0b\x0d\xa9j\xa4\x86\xe6\x96\x15+W\x9f\xff\xb3\xb3\\.\xb7i\x9aY<\xa7.Av\x1e!7\xd6\x1f\xf8\xdb{\xefw\xe9\x92M\x9e8\xce\xe9t$\x95d\x96\xc3)K\xd2\xee\xdd{9MR DS\xb5!\x83\xaa\xae\xbd\xf6\x9a\x82\xfc\xbc^\x95\x15\xc9d\x12\x01\x08\x82\xa0(\x1acl\xc8\xe0AEE\x85--\xad=\x91~\x11\x02\x00\x97\xcb\xf5\xe0\xfd\xbfs\xca\x12w\x9c\xb2\xf2F~\xbf\x7f\xcd\xba\x8d\xeb7l\xec\xb2S\x0fF \x8a\xd84\xbaR\xd0G\x07<r\\\x95Q\xaa\xe70\x0a\x19e\xe9\xfe\x10/\xbf\xf4\xdc\xa6M\x1bG\x8f\x1c\x19\x8f'x\xb6\x06c\xa2\xebze\xef\xde\x83\x87\x0c\x81\x0eb\x1fP\xca\x12\x89D8\x87-\xcc\xb7f0\x18\xfc\xe1\x87U;w\xed:bd\x91dt\xbbnLq8\x0c\x00\x82P\x82\xda\xdb\x8c\xec\x0a\xa4t7\x09\xa7\xc3\xc1\x18\xa4\xc3EB\x080@\x08,\xdbV:B\xcdN\xd7R\xd4d\"\xd2\x1a\x8dF\x08\x110F\xd1H'j\x0a\xa5\xcc\xebq\xdb\x94\xaa\xaaF\xc1nko\xe3\x9f\xef\xde\xb3\x9b\x10\x81\x03\xc6\xe9R\x90AU\x03G\x8e\x18>dP\xd5\x95W\\\x0a\xbc\x16\xdff\x81\xbc\xbca\xc3\x06Sj+\x8a\x92\xb5\x0e\xb6M\xddn\xd7\xd6\xed;\xf7\xef?\xc0\x17\x81\xd3T%I2\x0d\x832f\xdbvIy\xf9\xc3\x7f}\xec\xb3\xcf\xe7\xf3<\x7fO\xeeS\xb7.4\xb3)l\xdd\xbe\x0b\xfe\x13\xfd\xeb\x8e$\xc0\xa9&&\x84\x90x,1y\xfc\xf8\x19\xd3\xa6\x02\xa3?\xacXS^ZRZV\xcc\xd9\x7f=\x1c\xa6i\x96\x96\x96\xfc\xe5\xaf\x8fg5j\xe2\xb8\xb1 \x08\x13\xc6\x8fO*Jf\xfc\xc6\x13\x80\x82 l\xd8\xb8\x81\xe3\x84\x1c\x09\xdf\xb6c\xe7_\xff\xfag`,\x1e\x8b\x12A\x00\x00\x9bRA\x104M++-\x1dTU\xd5\xd2\xd2\xdas\xf4K)\xbd\xe5\xa6\xeb'\x8c\xaf\x0e\x85\xc2YY_\x1e(\x9a\x96u\xe7=\xbfknn\xed\x92\x9bi\x9a\xb6m\xd9\xd9\x90\x1eb\x0c\x98(\xc9\x84\x90\x1eZ\xd8p\x01p:]\x92,\xd3\xce%~\x8cu\xb4WS4\x15\x00,j\xf9\xdc\xce\xf1\xd5\xd5\x99\xac\x15\xcb\xb2\xfc~\xef\xf7K\x97\x97\x14\x17W\x94\x97\x19\xa6\xc9W\x8c\x10\x9c+\xbd\x84\x90H,\xbaw\xdf\x81\x8f?\xfdT\xd7\x8d\xae;`\x02X\x8cI\x08\x9d\xe3t#\x80\xc9\x0e\x07?#\x01P(\x9d\xaf&Yw\x86\xbb+\xa0\x07c\xect\xb9\xba\x8c\x03EA\x14E\x81\x10\x81\xd7\xa2\xca\xb2\x0c\x08\xa9\x8a\xc2\x18\x93e\xc9\xe9r/\\\xf4]0\x18\x189|\xb8\xa2(\x85\x05\x85\xcd\xcd\xad\x18\xa1\xd93g\x18\xba\x0e\x80(\xa5n\xb7\xdb4-\xdb6UUS\x92\xca\xd0!\x83\x01aQ <Qf[V<\x91\xe8\xd2~p\x01^\xb0`\x81\xa6\xeb\xdc\x9fb\x00\x1e\xb7g\xc3\x86M\xf9\x05\xc1^\x95\x15\xb6\xcd\x92\xb1\xe8\x94\xc9\x93\x82\xc1`(\x14:\x0al<\xdb\x02[\x96UPT\xf4\xca+\xaf?\xfe\xc4\x93\x84\x10\xfaOtS\xfe?B\xa1\x0f\xa3\x02\x08#]\xd7b\xd1\xa8\xa2\xa8\x83\x06\xf6\xcb\x0b\xf8-\xeb\x08\xb7kYVQQ\xd1\xb2e+\x9ex\xea\xb9,\xe5\xc4\xed\xe1\x80\x01\xfd\xfa\xf7\xeb\x831IW\xf0\xf3\xa4\x88 \x0a\xba\xa1o\xdd\xb6\x93C\x97\x08aBp]}\xfd\x8em\xdb\x14%\x09\x19QV\xda\xbd\xaf\x1e;\xea\x88\xb4\x8d\x993\xa6_y\xc5\xa5\xd1h,\xb7F\xdc\xb2\xac\xc2\xc2\x82\xc7\x1f\x7fj\xdd\xba\xf5\xdd\x95\"\x9b\x86A)\xcd\xed\xf2\xc1(u8\x84\xdc\xb7\x9b\x1bF\xb9\xdd.\xa7\xc3\x99yr\xc6\x98\xc3\xe1\x0c\xe6\x17\xda\xb6\xc5%V \xa2aZ\xd1h43\xa0@\x08\x92Ie\xcc\x981\xa5e\xa5\x0c\x80\x83\xb6\x9c\x93\xd4UZX+.,RT\xed\xef\xef}\xd8\xb3M\x90\x01\xf9\x05l\x03\x18\xa9\x90\x18\x01\xd8\x18\xa4\x9c`\xef0\xde\x96C/\xc7\x18\xeb\x9a\xb6w\xefn\x87C\xca\x08\x18\x0fo\x1b.\xf0\\_7661\x06W]{\xd3ig\x9eG)`\x84\x0c\xc38x\xf0P&\xdaO\x04\xc1\xedvS\xc68\x9be\xd3\xd6\xedm\xedm\x84\x08\x92$\x05\xf3\xf3[\xdb\xda\x17.\\\xac(\xc9P$\x12\x0eGb\x89D&\xf6\x9e\xb9h\x0e\x87\xd4\xd8\xd4\xf4\x8f\xf7?N\xbb{\x82 \x18\x866\xb0jP~~\x81iZ\x82\x80\x13\x89\xe4\xf8\xb1c\xdez\xfd\x95\xeb\xaf\xbb\xda\xe5r\x1eA\x80\x05\x81u\x95\x1e\xe3Q4\xfc\x1b{n\x1c\xad\x00s\xff\x8d1\xca\xebNyJ\x801\xe6\xf6\xb8{v9\xb8Hx<\x9e\xcd[\xb6^w\xc3\xad<<\xce\x15\xe0\xb1\xa3G\x15\x96\x94l\xde\xb2-\x12\x8d\x0a\x82\xc0+\xf5?\xfe\xf4\x0b\xdb\xb2\xea\xeb\x1b\x96,\xf9\xde\xb6m\xb3\xa3\xa2\x94\xb6\xb5\xb5\xef\xd9\xbf\xdf\xe5re\x13t\x10\xe2,\xe5\xee6+\xb7\xbd\x08\xa1\xbb\xef\xbc]\x12EJ\xb3k\xdc\x0d\xc3\xcc\xcb\xcb[\xbal\xf9S\xcf\xbe\xd8\xa5\xbd\xe2\xa7\x8d%\xe2\x941\x84QN\x1363?/\xcf\xeb\xf1\x1cqe\x8b\x0a\x0b\xddnWF\x8fk\xea\xf5x\x96,\xfb\xe1\x8a\xab\xae\x0f\x87:\x1a\x06\x10\x82\x08\xc6\x08\x91\xf4\xfe\xf0z}>\x9f\xcf0L\x04,\xdd\x0b\xb5\xbbK\xd8\xb6-\x0a\xa2e\x99\x8f<\xf2xRQ\xb2\x88G\x99\x19`\x008\xcd\xe9\xec%\x88\x1ac$\xc5y\xf0\x13\xf2q\"\xd9l[\x04!\xd6\x15\\\xa3\xeb\x06B\x98u\xee4f3\xd05\xc3\xd1Uc\xb0\xcc\xe0\\\x14\x85\xb6P(\x11\x8b]y\xc5/n\xba\xfe\x1aA\x14\"\x91\xc8\x89s\xe7p\xfc)\x9d\x95Hq-\x18\x00\xb2m;\xcf\xe7\x95E\x11c\xdc\x1e\x8e\xaeY\xbb!\xcf\xef\x9b>m\x92mS\x917\xaf\xe9*.\xe5\xb5\x81\x81@\xde+\xaf\xbeYS{\x90\xa4\xfc)\x821\x03\xe4t\x08\xa2\xd0A\x8f\x11E\xb1\xbd\xbd}\xfc\xb8\xd1\xb7\xddr\x03w\xca\xba.6:\x8c\xdaw\x82\xf6\x04B\x12\xd1\xd8\xd9g\x9d3{\xd6\xcc.;4\xfd\x04@,`>\xafWv\xc8\x89D2\xcd(\xb0mjY6w\x8ax\x88\x92\xeb\xbd\xb8\x9c\xce\x9d;w_p\xf1\xe5MM]\x10\\\x18\xa5\x000y\xf2\x04\xc4\x98(\x0a$C\xf6t\xd3b\x0c,\x8b]v\xc9\xc5<\x84\xb6\x19\x05\xc6\x14M\xf7z<\xb6ee\xad\x12\x87\xca\x06\x0d\x1e\xdc%)\x9a\xe7]DQ\xbc\xfd\xb6\x9bG\x8d\x18\x16\x89f\xe7\x8d(\xa5\xa2($\x15\xf5\xee{\xeeKu\x1b\xed\x9aS\x1d\x8b\xc55Eu\xba\x9c|XD\xba\x15\xb6a\x18y~_~A~K[[\x0fJ\x04\x00***$IJ&\x15\x8e\x9f!\x04\xa6e\x15\x15\x04\xc7\x8d\x1d\xd5\x16\x0e\xf3\x18\x92\x10\x92\xee\xc5l\xdb\xd4\xe3v\xad^\xbb\xde0\xf4\xe3\x8f\x9f\x1d\x8b\xc6DQ\"\x82\xa0)\xc9,\xbe\xd1a\xe9\x15EY\x92n\xfd\xd5]?\xac\\u\xc4N\xa0A\x82\x09B\x8cQ^\xc6\xce\x00\x08B\xed\xe9p\xbc+\xd0+\x12\x8b\x12B\xd2\x16\x992f\x1b\xa6\xcb\xe9\xe8\xd3\xb7oaqq\xee\xa2!\x84-\xcb\xa2\xd4\xc6\x18\xc5\xe3\x89Q#\x86k\x9a6\xe7\xb8\x99\x82 \xf2B\x85X<\xce\x18\x88\x82`\x9a\x16Ot#@\x02!<\xd26M\xb3\xa2\xbcL7t\x87\xc3\xb1~\xdd\xfa'\x9ez\xf6\x83\xf7\xde\x16\x04\xd2\x83\xa8\x08\x82\xd0\xd2\xda\xd6\xdc\xdcR[S\xfb\xccs/\xa2\x0cz#&\x04#\xccKM\xd2q8!8\x91H456\x1e\xb1}<\x91\xc4L\xb5\xc6\x18s\xc8\xf2\x9e\xfd\xb5;v,:\xfb\xac\xd3\x17}\xb7\xf8'\x17\x03#\x8c$\x87\xe3\x95\x97_\xdf\xb0q\xf3\xad7__XX`\x9a&\x07x\xf2\xf2\xfc\xa1P\x88\x10\xe2t:TUK7\x85I\xaf,\x03&\x88DU\x95\\\x91\xe0k\xea\xf1x\xaaG\x8fN\xc6\xe3\x83\xaa\x06\xf0\x06\x0e\xbc\xe1\xdb\xb9g\x9f\x1e\x8dD\xca\xca\x8a\x1f\xfcS\xba\xc2\x1bQ\xdbf\x0ctMI$\xe29\xfa\x02Y\x96UZ\\4p\xe0\x80.\x05\xd8\xb6\xed\x92\x92\xe2K/\xb90\x99L\xe66\xd0\xb2,\xab\xa4\xb8\xe8\xce{\xee\xdb\xb2m{wDH~47\xb7\xb4\x85\xc3}\xbc\x1e\x84\x90,K\x8a\xa2\xf2M \xcb\xb2?\xbfh\xcc\xa8\x91;v\xee\xeanc\xf1[\x1a7v4\xcaH\xea\xf0f}U\x03\x07L\x9c2\xfd\x9d\xb7^\xe7\x1b(\xb5\x8ci\x80\xc4v\xc8\xa2\xd3\xed\xfa\xf2\xcbE\x03\x07\xf6\xfd\xe2\x8b\xaf\x96,]\xfa\xc0\xfd\xbf\xedU^\x9e\xec\xe85{\x98\xe7\x801\xd2u\xfdWw\xfc\xe6\xfd\x0f>\xec\xb9\x88\xdfb\xcc\x8d\xd0YN7eLB\x98\x020\x00\x19\xe3z\xd3x/\x99\x84\xae\x9aH\xf0Gko\x0b#\x00\x0e\x0f3\xc6\x04BD\x87#\x91H(\x89x\x9f^\x95\xb9\xb9\x00\x9f\xd7\xe3\xf6\x078\xa8\x01\xc0l\xcb\xce\xcb\xf3'\x93\x8a\xa6EDI\x04\xd6Qt\x0d\x08\x0c\xc3\xe4ld\x8cS\xb3Tx]\xbe\xaec\x8c\x13\x89\xc4\xcc\x19\xd3\xc6\x8f\xaf\x16E\xc1\xb2\xac\x1e\x0a\xeb5M+//K$\x92\x97\\ve2\xa9t\x14oepK\xbb\x94y\x841\xed>\x97\xcb\x7f \x8bR\x96\x95r8\x1c\xdb\xb7o{\xe7o\xef\x1d;k\xe6O1\x0f\xect8\xdbZ\xdb~u\xc7=\x00\x10\x08\xe4=\xf0\xc7\xfb\x9a\x9b\x9a(e.\xb7k\xfe\x97_\xafX\xb9\xfa\xd2\x9f\x9f/9\x1c\x85\x05\x05\x0e\x87l\x18\x86iZ\xdcJs\xab8p\xe0\x809\xc7\xce\xfe\xc7\x87\x1fg\x09\x06\x97\xb1\x11#\x86UVVj:\xf7\x1bI\xba\x95L[k\x9b \x10\xcb\xb2\x9b\x1b\x1b\xd2\xe6\xda\xedq\xcb\x92\x9cH\xc4}>\x9fa\xe8\x86a\xa6\xb9\"\x1c\xc7\x0a\x06\x02cF\x8f\\\xb1bU\xa6\x08\xa5\x86\x95\x14\xdds\xd7\xaf\x09&\xb9\xd5\xe4\xban\xe4\xe7\x07\xe7\x7f\xb5\xe0\xe5W_\xefa\xc7\xf3\xd5\x88\xc7\xe3m\xad\xadC\x07\x0f\xda\xb3g\xef\xd6m\xdbO;\xf5\xa4h,\xeeq\xbb\xd7\xae]_WW\xdf\xbbWEw\xc4\xe3\xd4\xd4\x18\xd7\x84\xf1c\xb5\xce\x96\x93oP%\x16\xda\xbe}W\x86\xcf\x892\xa8B\xea\xb8\xea\xb1\x8f>\xf1\xfc\xfd\x7f\xfcceEycS\xb3eY5\x07j>\xff\xe4\xfdt\xb3\x1e~\xe7\x8cQA\x10c\xf1\xf8\x0f+V\x1cM\x0f'\x8dA\x00\xe3u\xba^\x8cq\x90\x08&G+\x19n\xb3\xed\x1e\xc2\xb9\xda\xdaZ\x9a\xc1\x84U5\xad\xa9\xb5\xbd(?`\x9a\xe6\xa0\x81\xfd\xdcnW2\xa9d\xea\xd0-\xdbw\x14~\xb3 \xa9&\x05A@\x00n\x97s\xfb\xf6\x9d\xe3\xaa\xab\x07\x0d\x1a\xa8iZzV\x1b\xc6\xd80t\xde\x05\x01a\x8c\x09I\xdfA\x86\xa9$\x81<\x7f\x97\x9d\x803}\x10\x97\xcb\xb9i\xd3\xe6k\xae\xbb\xb9\xf6\xe0\xa1\xacw\x8a\x11\xc2\x04w\xf9pY}\xd1\xbaI#u\xea\xd3%\x08$\x16\x8f\xcf\x9ey\xccq\xc7\xcdz\xfb\xed\xf7\xba\xcb\xb7\xff'c`\xc6\x98\xcf\x17\xb8\xe0\x82s\xab\xaa\xaa\xe6\xcc9NI\xf2v\x1c\x0ca\xf4\xc6[\x7f{\xed\x8d\xb7\xe7\x9dr\xf6\xac\xe3N\xfa\xd5\xedw/X\xf8\xdd\xc1\xba&\xc34\x8b\x8a\x8a\xfd>\x1f!\x98s\xbf\xe7\xcc=.W+\xf3]>i\xe2x\xb7\xdb\x95\xd9\xcf-\xbd.|-8\xc1\x8e\x10\xe2\xcf\xf3\xaf[\xbf\xf1\xe9g\x9f/((\xd8\xbam{2\x91t\xbb\xdd\xe9x\x09\x00.\xbd\xfc\x9a\xaf\xbeY0\xf3\x98i\xe9\xe4^\x9a\xa3\x831\xfe\xc3}\xbf\xbd\xf0\x82ss\xa5\xd7\xb2,\xa7\xd3\xd1\xdc\xd4|\xef\xef~\xcf\xe1\xf4\x9e\xa7r\x01\xc0\xf6\xed;\x05\x81\xc8\x0e\xb9\xb2W/\xd3\xb4\x801\x8cPsK\xeb\xaau\x1b%\xd9\xd1\xc3D\x0f\xc6\xd8\xbc\xb9\xc7\xf6\xef\xdfO\xcdh\xdd\x94\xe9\xc6\xef\xd8\xb53u!\x01!\xc4\xe00>\xb7\x7f\xff\xbe\xfb\xff\xf8G\x84\xd0\xa1\xbaz\xee\xfbI\xb2\xe4\xf1\xb81\xc6\x92$\xc9\x92\xb4r\xd5\x9ap$\"I\xa2\xa6ie\xa5e'\x9f4/\xbd\x08=\xd0\x12&\xcb\x92\x07\xe1|\x8c\x1d\x183`\x0c@\x02\xd8d\x1a\xb4\xc7H\xae\xae\xb1\x91s\xa1l\xdb\xf6\xf9\xbc_\x7f\xbd\xe0\xfa\xebo\x16\x04\xa2\xebze\xaf^\xa3G\x8e\xccl\xa3\x0f\x00O=\xfd\xdc\x99\xe7\\p\xf1%W^\xf4\xf3\xcb/\xfc\xf9\xe5\x17_v\xf5;\x7f\xff\xa0\xa1\xa1Q\x14E\xdb\xa6\x1e\x8f\xa7\xb8\xa8\x88\xcbp\"\x99\x8cD:\x86*\x10\x8c\xbb B3\xc6\xeb\"i\xc6<\x94\xb4\xf8QJm\xdbb\x0cDQlkk\xab\xa9=\x98\xab\x91\x05A`\x94\xd9v\xa7G\xec\x18\xbeu\x14\x141\x91\x08\x08:\xc8\xff\xb6e\xf1\xd7\x8d\x10..\xad\xb0M;\x17\xc0\xfb\x8fY\xe0\xb4\x06\x15\x04\x01#\xfa\x97\xffy\xc0\xb4\xa8$`EQ\x08\xc1\xbc\x05\xb6m\xdb\xba\xae\xf3\xac\xfa\xe6-[g\x1f;{\xc1\x82oM\xcb\x14%W\xbf\xbe\xbd\xab\xc7\x8e\x11\x08QUu\xd2\xf8q\xfd\xfa\xf6\xdd\x7f\xe0@\xe6jr\x9a\xc1\xd4\xc9\x13\x0d\xd38\xe233\x06\x18\xe3\xf6P\xf8\xc0\xc1\x86W^{\xf3\xae{~W=v\xcc+/<\xe3r;\xd3\xef\xef\xa6\x1b\xaf\xad\xaa\x1aHm;///\x12\x89\xa4\x05\x98Rz\xf1E\xe7\x9f~\xcaIM\x8d\x8d\xa2(2\x06\x94\xda|\x87QJ\x01!\x8f\xdb\xfd\xab_\xdf\xbd\x7f\x7f\x8d(\x08v\x8f]\x94y\xe0\xb0i\xf3V\xd3\xb4\xf2\xfc\xfe\xb2\xd2\xd2d2)I\x92n\x18'\x9e8\xf7\xb4\xd3OI$\x12\xcd--/\xbf\xfa\x06\xa4J\xa3\xd3\x92O)u\xbb]W_y\x85a\x989\xfc^*IbSS\xf3\x96-\xdb\x0e\xbbs)\x0b\xc8\x18\x18\xba>p\xc8\x88{\xee\xba\xe3\x81?\xfdY\x92$Q\x14UUu\xb9\x1c\x1f~\xf2\xe9\x89s\xe7\xb6G\xc2\xbd**'\x8e\x1fOD,\x10\x01#\xecp:\xce;\xe7\xcc7\xdf\xfa\x9b\xaa\xaa\xdd\x85d\x04!\xca\xd8\x04Y\x0e\x0a\x82a\x03\x01\xa0\x00\x94Q\x9f -\xd7U\x8dR\x11!3\xe7\x17\xf9\xeb\xdb\xbbg_{{\xd8\xe7u\xdb\xb6\x1d\x8d\xc6\x8e;v\xf6\xe8\xb1\xd5|\x80\x93(\x8a\xe7\x9e}\xe6\xf2\x15+s4\x00c\xac\xe3\xd7\x1d\xb2\xfc\xf7w\xde\xf4\xfb\xdd\x91H\xd4\xef\xf7~\xf3\xedwk\xd6\xae\xbd\xe9\xc6\xeb\x04\x8147\xb7\xf0J\x0f\x84P\xd7\xd0\x14c\x18!\x97\xcb\x85\x09\xe1E4\x9a\xaaq\xaf\xdb\xe5r\x09\x92\x13\x01\x8dG#\xb1X|\xca\xe4I\xe3\xc7\x8d]\xb3v}\x96\xeb'\x08\x02\x9f\xc8\xa1\xe7\xf4\xcd\xb4m\xfb\x88(2\xc2\xd8\xb4M^\xad\xe1\x0f\x04M\xc3P\x94\xa4$\x0a\x1b\xd7\xad\x8b\xc4b\xf0\x9f\x1fK\x98\x13\x03\x0bD\xa0\xd4N\xc4b\x92$&u;\x83\x00\xdc\x81\xeb\xf2\x05\xaa9x\xa8O\xef\x8a\xf3/<o\xf7\x8e\xed\xc9X|\xf5\xbaM\x02B\xc7\xcc\x98\x16\x8f\xc5\x8a\x8a\x8b\x8e;n\xd6\x0b/\x1e\xc8\xf2'+{U\x0c\x1d4HU\xb5\xac\xa04\x17\x12#\x04G\xa3\xb1\xd3N=y\xca\x94\xa9C\x86\x8d\"\x84\xacZ\xbd\xe6\xa5W_\xbb\xef\xf7\xbfi\xaao\xe0`\xf8q\xb3g*\x8aJ\x81\x0d\x1e\\\xb5r\xe5\xeat\xe1T\xd5\x80\xfew\xdeq[RIb\x8c\x19\x03B\x90?/\xa8\xa9\x9a\xaa*\x8c\x81\xd7\xeby\xe9\xd57\xde\xff\xf0\x13\x8c\x90y$\x00\x83\xef\xbfUk\xd6\xb4\x85\xda\x9c\xb23\x91H\x8a\xa2\xa0(\x8a\xaa\xaa\xc1` \x1e\x8b\xf9\xfd\xfe\xf3\xce;\xe7\xa5\x97_K\xbb\x06\xfcI\xf9\xff\xfe\xee\xde\xbbG\x8d\x1a\x11\x0eGs!4\xb7\xdb\xb5e\xeb\xf6\xe6\xe6V\xbe\x98D\xe0 \x16P\xc6dY\"\x84\xdcx\xd3-\xe7\x9ds\xe6'\x9f|\xf4\xd2\x8b/|\xfe\xc5W\x82 \xac[\xb7)\xd4\x1e\x197z\xcc\xe3\xcf<WPP\x90:\x17\xc3\x84\xa8J\xb2\xbc\xac\xb4\xb2\xa2|\xf7\x9e\xbd=\x14\xf1\xbb\x10\x1a!\x8aIF)c|\x84\x11A\xb8\xd5\xb2\xf6\xd8\x16t3\x06\x89\x9f\xaa\xa9\xa5\xb9\xb6\xb6f\xec\x98Q\x9c3\xeb\xf3\xb9\xf3\x83y\xbc\xd9u\"\x918\xf9\xe4y\xef\xbc\xf7\x8f\x95\xab\xd6\x88\x82`u\x0e\x9a\x04A0\x0c\xe3\xb4\xd3N)\x08\xfa\xdaBa\x81\x10\xd30+\xcbK\xe3\x89\xc1\xbc\x1b\xfa\xf6\x1d;:\xb0b\x840\xc1\xb9\xacf\x00\xb0,z\xdb\xedw\xd7\x1e<\xc4{q\xdd|\xd3\xb5\x13\xc6\x8d\xb3,k\xc7\xce\xdd\x0f\xfc\xe9/\xd3\xa6M\xbb\xe6\x8aK\xe2\x89\xb8\xdf\xef?\xfe\xb8c\xd7\xac]\x9f\xf5\xf8\x82@\x9e|\xea\x99iS\xa7\x0c\x192XU\xd5\xac\xce8G\xe43\xfb\xf3\xfcNoA$\x12\xf5\xfb|w\xdc\xfd\xbb\xe3\x8e\x9dy\xec\xac\xe9\xf1x\xc2\xe1\x94(\xfdId\x80;\x09p\xba\x01\"\xc2\x98W\xbar\xff\x0d\x01\x82\x8e\x11\x9c\x8c\x8b\xb1\xa6i\x1f}\xfc\xd9\xe8\x91#\xf2\x83\xc1\x8a\xf2\xf2\xa1\xc3\x86\xea\x86\xa1*\x0aoy1w\xce\xb1\xaf\xbd\xfeV\xbaZ\x9a\x9b\xb2\xea\xb1\xa3\xf3\x8b\x8b\"\xa1P&\xa1\x821\xe6r\xbby\xba5\xcb}\x0d\x87\xc2\x92\x88\xce;\xf7\xecw\xff\xfe~YY\xd9\xbc\x13\xe6%\xa21>z\x07!\x14\x89\xc6\xa9m\xe7\xe7\x07\xc6\x8c\x18\xber\xe5\xea4n\xf1\xeb\xdb\x7fYTX\xd0\xd6\x16\x92$\x91\xb3\xf6.\xb9\xec\xaa\x9f_t\xc1\xb1\xb3\xa6\xc7b\xf1\xa6\xe6\xa6W_{\x93\xef\x9e\x81\xfd\xfb\xb1\x94\xe5\xe4\x0f\xd61W\x98\xa6\x1b\x07\xb1\xc6\xa6\xe6C\x87\xea\xd7\xad\xdb|\xfcq\xb3\xa2\x91\x88$\xb9\xf6\xed?\xb0m\xdb\x8e\x0b/\xf8Y[[;\x00\xec\xdc\xbe\xf3\xcc\xb3\xce(-.|\xe5\xd57\xe3\x89\x04\xdf=\x03\x07\xf6\xbb\xe5\xa6\x1b\xce<\xed\xd4H4\x9a\xd5\xf4\x83\xdbXB\x84\xaf\xbe\xfa\x16R\xf3\x96x\x0c\x8c\x10\x13\x09i\x0b\x85\xc3\xed\xa1<\xafGU\xd5\xe3\xe6\x9c\xf8\xf9g\x9f\xa4\x83\xc6\xda\x83\x87\xf6\x1f\xa8y\xe4/\x0f\xb5\xb6\xb7\x0b\x98\xf0;\x05`\x8a\xa2|\xb7d\xe9\xe8\xd1#v\xef\xd9\xdbm\x17n\x00\x0ch\x9a\xecTR\xfdV\x19\x80\x84P\xd8\xb2\x17v\xcc\x82\xee6\x8e\xb0-{\xc5\x8a\xd53f\xcf5\xadF\xd3\xa2\x0c\xc0\xb4uH\xb57q\xb8\x1d\x8f>\xfc\xa7\x8b/\xbbj\xcf\xde\xfd\x99\xfa\x9a1f\x18\xc6\xf8qco\xbe\xe1\xeaX<\xc1\xe3v\xc34\x07V\x0d\x1c9rDk[\x9b\xd3!o\xd9\xba#Ex$X ,\x07F\xc2\x08\xd9\xcc^\xb1r\xf5\x81\x9a\x1a\xfeaiI\xc9\xa4\x09\x13\xdcn\xf7\xdb\xef\xbe\xfb\xdd\xe2%K\x97.\xbb\xe8\xfc\xb3%I2t\xed\xd8\xd93\x9ex\xf2\xd9D2\xd1\xa9|\x95\xe0u\x1b\xb7\x0d\x1c4h\xa4((\xca\xe1W@)\xb5\xad\x9e\xfaV\xf15\xdf\xb8q\xf3\x9bo\xbeq\xe6i'}\xf6\xf9\xfcW^}\xed\xe7??\x8fw\xff\x1e<t\x8c\xcf\xfb\x05\xfcKf\x0b\xff\x0b\x05\x18at\xb8\x93+\x02\x9e\x8c\xd1;\xc6\xf6\xd2\xac\xd2\xb6E\x8b\xbf\xbf\xe5\x96\xeb\x1d\x92\xcc\x13z\xe9RrEQF\x8e\x186b\xf8\xd0\xf5\x1b6q\xd1\xe5\xab9i\xe2D\x82;\x15\xd0\xf0\xd63\xb5\x07\xeb\xf2\xfc>I\xcc\xed\xa5\x02D\x10\xff\xe7\x81?\x8c\x1dS=\xa6z\xf4\x98\x11CC\xa1P:\xa6\x15\x086)\xa56\xad\xae\xae\x86\x17_\xe1\x9a\xe5\xba\xab\xae8\xeb\xac\xd3\x9a\x9b\xd2\x9d\xae\x18\x00\x1a?nliqa,\xaeh\xba^R\\<y\xd2\x84]\xbb\xf7x\xdc\x9e\xf7\xfe\xfe&\xc1\xb8\xe3\xa1x+>\xda\xd1\x8f\x902\x8606L\xe3\xc2\x9f_\xbe}\xc7\xce/>\x9f?o\xeeq\x8c1M\xd3\xfa\xf4\xe9\xdd\xb7O_\xdepGQ\x94SN9\xf1\xcc3O\xc3\x18\x9ds\xceY\xdb\xb6nO*\xc9\xe2\x92\xe21#G\x04\x83\xc1X,\x96;\x0b\xc2\xb6mY\x96jk\x0f.X\xf4]:\x0c#i\xc2\x1eB\x04!I\x92\xee\x7f\xe0\x0f\xe1\xd6V%\xd6\xa2\xa9Z&\xb4\xfe\xc5\x97_\x9dt\xe2\x9c<\x8f\x93\xb3\x91y\xb7\x97`\x9e\xe7\x86\x1b\xae\xdd\xb6q\xc3\xfc/\xbfI$\xba\x18\xbf\xca\xf3\x98\xd3dYDHK\xfd\x88\x01\x88\x00\x9b-]\x00\xa0\xdd\xbb\x92\x1c\xa7\xfd\xf8\xb3/*\xfb\xf4=T[\xdb\xdc\xd2J\x08\xf6\xf9\xbc\xd7]}9\xb7\xb1JR\xe9\xdd\xbb\xf7?\xde}\xeb\xcf\x7fyl\xe1w\x8bZZ\xda\xb8\xdf[T\\x\xf2\x89'\xdcv\xebM^\xafGQ5\x81\x10\x840\x00\xb5,\xb3=\xa4\xc8\xb2\xdc\xdc\xd2\xb6f\xcd\xbaT\xf2\x12!\x84!\xc7\x04\x03\xc6\x8c1\xa7\xd3\xc1\xe7\x9b\xd8\x96\xfd\xfd\xb2\xe5MMM%%\xc5\xe7\x9ds\xf6\x81\xfd\x07\xa7M\x9b\xea\xf1\xb8\x15EQl\xbbj\xe0\x80I\x93\xc6-\\\xb4$\x93\x15K\x10y\xeb\xf5\x97\x12\x89x8\x1c\xc1\x98\xf0\x0ajQ\x14\xbc^\xaf$J\xdd\xcf\x0f\xef\x00V>\xf8\xe8\x93\x0f>\xfaDK&\xaa\xabG\xff\xf5\xa1\x07G\x0c\x1d\x1a\x0e\x87\x04Ax\xff\xfd\x7f\xec;\xc0\xd9\x9a\xf4\xa7$\xc0\x08\xa1\x14\x17\x9a`\x92\x88\xc7\x15U-..6\x0c\x832\x06\x19\x01-\x02\xb4o\xdf\xbe\xb5\xab\xd7\x9dp\xc2\x9cP(\x9c\xf6\x12\x11B\xb6M\x03\x81\xbc\xb9s\x8e[\xb7~#/\x82\xa3\x94\xca\x924~\xfc\x18]\xd32\xcb\x86\x09\x11T]\xb9\xe4\xb2+\x1e|\xe0\xfe9sO\xd0\x12a\xc2\xaf\x9e\xded\x94\x01\x82\xab\xaf\xbdVO\x86\xdb\xdb\xdb\xb3\xb8\x90\x18#\xdd0\x86\x0d\x1b\xe2\xf5z\xe3\xf18\x00L\x9a2\xc92\xad\xcc\xe2\x18\x84\xd0uW_\x01\x08\xbe\xf9v\xe1\x94\xc9\x93]\xbe\xbcK/\xb90\x1c\x8e\x1cs\xcc\xf4`0\xa8$\x922\x91\xb3\x90\xb6\x8ed\x89 \xe8\x9a\xc67\xf6W_\x7f\xbb{\xcf\x9e\xca\x8a\x0aUU\x05\x81o\xf8\x8e\x90[UUEQ\x18c}zU\x0e\x194\x10!l\x9a\xa6\xaa\xaa\xb1X\x9c\xeb\x1an\xe13:\xb0\xdayy\x81\x17^x\xb5\xad\xbd\x9d\x90\x14\xd9 \xa3?k^\x9e\xbf\xa0 \xbf\xa9\xae\x0e!p\xbb\x9d\x94u\xf2'\x17/^ZS{0\x18\x0cr\xbedz%\x1b\x0e\xd6TTVL\x9c0~\xe1\xa2\xc5\xb9\xa4n\x9e\xce\x9d\xe9p\xe4aRg\x99R\x0a\xfcw\x10\xb2@U5\xc6\xb2j\x18:\x0b\x11\x05\x80\x1d;vn\xdd\xba\xe5\xfcs\xcf-**L1\x1bh\x1a4I$\x12\xf9\xf9\x81\xa7\x9f\xfckMM\xcd\xde\x03\x07\x93\x09\xd5\xe3uT\x0d\x18PQV\x1aO$TU\xe3\xf1\xade\x99\x17_v\xd5M7^;\xf3\x98\xe9\xb6m\xad[\xb7\xae\xae\xbe>\xed:\xe1nhm\xcc\x06\xce\xea\xe1\xe5\x10\xf5\xf5\x0d+V\xad=\xf3\x8cS\x86\x0c\x1e\xf4\xf7w\xdf\x02F\x93\x898!\xc44M\xb7\xdb}\xfa\xa9'/X\xb88S\x7f\x09\x92\x18\x0e\x85\"\x91pEy\x99iY\x08\x81 \x88\x87\xea\xea\xf6\xee\xdb\xb7o_M\xcf\x84v\xde8\x16#\x14\x08\xfa\xc7\x8e\xab\x1e<\xa8\xaa\xbd\xbd\xad\xa0\xa0\xe0\x8f\x7f\xfa\xf3\xa3\x8f=\xcd\xb5\xf3O\xa4\xac_8\x8c\xb9\xa3\x0e*%\xc1X\xd5\xf5P$VQ^\xae\xeb:\x03fg\xb8Y\x98 \xdb\xa6_}\xb3`\xde\x09s2\xd57\x97\x19\xd30\x8e\x9b5\xf3\xc9\xa7\x9f\x8b\xc7\x13<\xcc\x1b<xP\xff\xbe}5M\xcf\xe8J\x81m\xdbv\x88\xf2[\xaf\xbf\xbay\xdb\xd6{\xef\xbe\xd3\xe9t\xf1J\xbd\xd4\x18DD\x10\xc6\x04\xab\x9a>}\xda\xd4Q#Gd\x95\x9epBEii\xd1\xc8\xe1\xc3xi\xa1i[Y-Z)\xa5\xa6m)\xaay\xca\xe9g\xbd\xfe\xea\xcb+W\xaf{\xfa\xf1\x87_~\xf1iJY,\x16\x83\xae*\xe6\xf9\xe6\xb6l[\xd7t\xcb\xb6\x00 \x12\x8b=\xff\xe2\xabO<\xf2\xe7D\"\x99E\xbfMK\x91\xaajIEE\xbc\xdb\x1bF\xdcs\xe6\xc3D\x08!<\xf2\xe7\xe5Du\x0d\xf5\xaf\xbf\xfd\x0e\xef\x96\x9e\xd6D\x1d\xfd\xb4\x11\xb2,\xcb4MQ\x148k5U5\xcex\xc3\xbd\xa6\x96\x96\xe5+V\x9e\xf7\xb3\xb3\xdbC\x91\xb4\xd9\xe6\x91\x8e\xcb\xe5<i\xde\xdc\x85\x8b\x16w\x8d\x8a\x03P@vg\xfc\x902\x90\xe1\xc8\xc9\xa7\x8e\xac\xbeMG\x8e\x1e\xd1\\w\xc8\xe1\x90\x19c\x94\xe2L\xa0H\xd3\x0cUm+**\xaa\xac\xec\x85\x09\xa6\xb6\xad\xaaj{(\x94\xee\xe6\xc7\xb5\xd8\x15\x97_\xda\xbf_\x7fM\xd3dY\xfe\xf0\xe3\xcf\xd3\x8cW\x84\xb1\x90\xc3\x03\xa3\x94a\x02\x8c\xd9\xe9E\xe0{\xe6\xcb\xaf\xbe9\xeb\x8c\xd3TU\xe3x*\x7f|I\x14\xeb\xea\x1a\x06\x0f\x1e2xP\xd5\xce]\xbb1\xeepC\xea\xea\xea\xef\xbb\xffO\x91ht@\xff\xbe\x86a`\x8c$Q\xdc\xb9kOu\xf5\x98\xe6\xc6\xc6\x1e\xf2\xc0\xfc\xa9o\xbc\xee\xaa\xf3.</\xdf\xefooi\xb6m\x8a\x10\xa1\x94\xfa|>\x9e\x0e0\x8ePO\xfa\xef\x07\xb1\x10t\xc4\xc0\x08\x0c\xd3,.**/+K&\x93\x84\x10\xa0,3\xe2\xe7\x9bd\xc9\xd2\xe5\xf5\xf5\x0d\x81@\x9e\x9eQ\x12\xcc\xdb\xa6VU\xf5\x9f2i\xc2\xd7\xdf.\xe2\x02<u\xd2\x04\xaf\xd7\xd3\xd2\xd2.I\x99\x85\x13\xc84\xcd\x81\x03\xfb\xde}\xefo\x17.Z\xdc\xc3\xfd56\xb5L\x9a<)\x99Hf\x95.\x9a\xa6\xe5\xf7\xf9F\x8e\x1c\xc1\x05\x98 !s\xf7\xda\xb6\xed\xf5x\xbe\xfaf\xc1\xef\xfe\xf0\xe0y\xe7\x9d;q\xfc\xd8\xc1\x91\x88\xaa\xaa\xf1x\"\xc5\x1c\xe8\xd6}\x12\x086p\x07{\x0cc\xfc\xde{\x1f\x9c}\xf6\x19\x13\xc6U\x87C\xe1\xac\xd6\xaa\xe9\xa7&9'\x91e\xb9\xa1\xa1\xb1=\x14\x1e=jD2\x99\xb4m\x9a\x1f\xf4>\xf0\xe0\x9f\xeb\xeb\x1b2\xfb9\x13r\xf8\xb6\xb3\x9a\x95\xb3N\xb0\x10\x06\xb0\xe7\x7f\xf9\xed9g\x9d\xd9E\x91z\"9\xe3\x98i%%EMM-\x9djH\x00,\xc6\xca09\xdd\xe9\x0c\xdb\x16\xef\x02M\x01\x9c\x18\xef5\xf5\x0f5\x05\x00\xec\x1e\x0d\x11\x0fh_~\xed\x8d3N?e\xc4\x88\xe1\xd1h6,\x97b\xe0bUU\x15E\xe5n\x17\xc6(3\x87\xc7\x1f\xea\xd4\x93OL$\x12\x92$m\xdc\xb8\xf1\xdb\x05\x8b\xd2H!w\xfd\xa0s%\xa3\xd7\xeb\xd1\x0d\xc3\x02\x96\xee\xb1\xcc\xbf\xfc\xfd\xd2\xe5\xfb\x0f\xd4T\x96\x97\xaa\x9a\x9e\x11\xf1!\x01\xa3M[\xb6\x84\xa3\x11L0\xa3,U|^\xf2\xeb\xdb\x7f\xc9\xe7c!\x0c\xc0\x98m\x99n\xa7\xab\xb2_\xff\xf5kV>\xf7\xe2\xab=\xc0\xc8\x8c\xb1\x82\x82\xc2~\xfd\xfa6\x1e\xaac\x08\x8b\x02\x110\x8a\xc7\xe3\x17_x\xfe\xd4\xa9\xd3_~\xe9\x95\xf7\xde\xff\xe0\xc7\xceU\xff\xbf\xcd\x03#\x84\xd3\x83\x9e\xb8}K\xa6\xda\x91\xb3\xce\xc6\x8a\xbb=uu\xf5\xcb\x7fX\xe9r\xb9\xb28\x1b\xb6\xcdd\xd9q\xc2\xbc9\x90\x1a\x0e>q\xd2x\xcb\xb2\xb3R6\xbc\xb5g\xcd\x81\x9a]\xbb\xf7rU\x8ds\x0e\xfe\xe1\x9e=\xfb\x94D\x92\x08]L\xe5\xb6)\x9d8\xb1:\x93\xc8\x9d\xa9ed\x87\xfc\xf9\xfc\xafjk\x0f>\xfb\xec\x0bS\xa7N\xbd\xf9\xd6[TU\xe5\x93u\x8f\xb4&\x88\xd1\x8e\xa0\x81\xb3\x17\xee\xbd\xf7\xf7\xaa\xa2\xc8\xb2\xd4C=V\xe6:ps\xe1\xf7\xfb\x8aK\x0a-\xd3\xb4,\xbb\xb0 \xff\xab\xaf\xbe}\xfd\xadw\xd3L\xb5\x0e\xee!\xc6\x18\xa3.6\x12c4\xa3\xa9\x1a\xdf(\xcb\x97\xaf\xd8\xb7w\xbf\xbb\xf3\x9ac\x8c5M\xaf\xac\xac\x98>}Z\x16\xb2\xc2\xff\xe4#8\x8f\x08v&>\x04`0\x94<\x8a,\x08\x87st]\xff\xf3\xc3\x8f\xf01\x9c\xddmY>wS\x14\x05>h3\xf7\x0b\xa1P\xd84M\x04\xf0\xe8\x13\xcff\x92X1B<\xb6B\x19\\\xd7\xd5k7h\xbaI\x00\xf1\xf9\x09\xdc\x85\xc6\x18G\xa3\xd1E\x8b\x978]\xae4\x0e\x8c16M\xb3\xa8\xa4\xb80?8d\xd0 \x07\x9f\x80\x83\x00\x00\x9c\x0e\xb9\xa8 \xe0qJ%E\x81\x92\x82`Ia~yY\xa9\xdb\xe3\x8a\xb45\x87\xdaCGL\x029\x9c\x0e[\xd3EQ\xd8\xb0~\xa3\x91\"\xe4X\x96=qB\xb5\xdf\xef;\x9aA\x90\xffV\x01\xc6\x88W0\x1f\xa6\xdd\xa46:\x82\x9c\xd6{\xfca>\x9f\xff5&$k?\x11\x82\x92\x8a:}\xea\xd4\xb2\xb2R>\x12z\xf8\x88\xe1\xaa\xa6eM\x0fg\x8c9\x1c\x8e\x9a\x9aCuuu\xb4\xc7c\xef\x9e=\xa1pH\x14\xa5\xac\x16\x0a\x08\x81a\xe8\x83\xaa\xaa\xf2\xf3\x83\x90S~\x8d1J$\x927\\{\xf5\xf9\xe7\x9e\xf3\xf0C\x7f\x04j-\xf8f\x81a\xd9\x19\xad3m\xdb\xeeV\x1a)\xa3\x9c\x81\xc4M\xe5\xa6\xcd[~}\xe7o|^\x9f \x90.9\xb4\xa6iy\xbd\xde\xac\x1e\x88\x96e\xe5\x07\x82IE)(\x08n\xdf\xb1\xebWw\xde\xcb\xfd\xaeNq\x1a\xc1\x8af\xa5\x91\xaa\xc3R\x86:BP\x96!H\xb1x|\xc1\xa2\xef\\nw.U\x861\xb8\xf8\xc2\x0b\x04!\x9b\x1c\x8a\x00Nt8\x0fX\xa6\x88\x10M\x9dJ\xc2\xf8\x0d%n1\x96\xeb\xbbv\x09ea\x8c\x17,\\\xfc\xe2\xcb\xaf\x94\x94\x95X\x96\xf9\xbf\xc8\x7f2\xc6\x00XA~\xfe;\xef\xbc\xf7\xed\x82E\x9dKM1B\x98e0\x9b(e~\xbfG \xc8f\x9db7.0_\xce\xff\x9a'\xbd3\xdd\xf8\xf6\xf6\xf6\xb9s\x8f\x7f\xe3\xb5\x97{UT\xa0\x0eV?\x00B\xbc\x8e\x9d\xdaL\xd3u\xcd04M3L[\x14E\x8c\x11;R\x1ex\xed\xba\x8d\x86e[\x965m\xea$\x87\xc3\x91\xae\x1eMD#\xba\xa6\xfft\xd2H\x87\xfd\x10\x00f\xd9v\xc60\xce\xd4\xacL\x96\xdd!\x91\xaf\xfe\xdau\xeb\xbe_\xba|\xf7\xde\x03\x92,S\xfe]\xc6\x10\xc2\xba\xae\xf7\xeeU1k\xc61\x08\xa1Q\xa3G\x96\x95\x96\xe8\x9a\x860\xce\x9c\xed\xc0;\xf4\xae\xdb\xb0\xfep\xa0\xd5\xd5[G\x08\x85\xc2\x91={\xf6\xbb=n>\x1d\"S\x89\xe8\xbaQZR2t\xc8`\x00\x10\xb0\x90\xa5bL\xd3\xec\xd7\xaf\xcfS\x8f\xff\xe5\xd4\x93\xe7%\x12\xf1\xa2\x82 I\xd9:Ji \x10\x08\x04\x0bX7\xc3\xfe\x18\x03\x96ID\xc1\xf8\xbd\xf7?\xbc\xf3\xae\xdf\xf8|^\x87\xc3a\x9afV\xf3\x9d\x92\xd2\xe2O?\xfb\"\x9eT\x05B\xf83\x0a\x82\xb0y\xdb\xf6H4QRR\xbcg\xef\xbe\xcb\xaf\xba\xb6\xa1\xb11\xd7\xe9\x92$y\xfd\xfau\xdcU\xe1* m'\xb3\xd6\x9c\xff\xe0\x8b/\xbf\x8e%\x128\xd5\x0b\xfe0\xcb/\x16]\xfe\xc3\x8a` \x90\xe9\x87s\x85\xe2'\xb8B\x10\x0c>\xde\x01\x80\x018\x10\xd8\xec\xe8\xab\xe1:RY\x7f|\xf0\xe1\xaf\xbe\xfe\xa6\xb4\xac\xdc0\x8c\x1f%\xc3\x8c1\xd34\xf3\x83\xc1\xef\x97-\xbf\xff\x7f\x1eJC\xe5(\xa5j1A\x99\x96\xc3\xb6\xed\x01\xfd\xfa\x89\xa2Hm\x9b\xd1\xec\x86[k\xd6\xad\xdf\xb1s\xb7\xd7\xeb\xcd\xd4\xa4\xa2(\x86\xda\xdbe\x89\xcc\x99{\x1cK\xad\x16\xc2(\xa5\xf8b\x84\x10\xcc\x11\x16\xa0\x00`\x1f\x06\xdfY\x97a\x14\xc6\xf8\xf57\xde|\xe7\xdd\x7f\x14\x97\x94d\xf5\x1e!\x82\xf0\x93jj\x97\x1a-\x83\x89\xd3\xe5\xf6\xb8\x0f\xcf\xe2t:\x1dN\x87\xecp8rg\xd23\xc60F\xadm\xedk\xd7\xae\xab\xaa\xea\xcf\xad+\xc1\x88\xbbC\xdcd\x9fr\xca\x09\x8c\xb1\x09\xd5c\x9d\xb2L)_\xb0\x8el+\xef\xab\xa2\xeb\xda\xba\x0d\x9bz\xce\xa7a\x8c,\xdb\xde\xbd{W\"\x91\xac\xab\xafG\x18\xf3zC>\x07\xc04MY\x96F\x0c\x1b\x0a\x00\x0c\x98\xa1\x1b\x96m\x99\xa6e\x99\x16\x07\x84L\xd3H(\xbanRA\x10+++\x801\xce\xa1w\xb9\\/\xbf\xf2\xda\xbd\xbf\xf9\xbd\xd3\xed6M\xd3\xb2\xec\xf4\xdf\xb6M;\xce\x9e\xd1\x91\x98\xbf\xd1\x17_}\xfd\xaako\x8c\xc7\x13\xf9\x05\xf9\xdc\xc0rsgY\xd6\x8b/\xbe\x9aT5\xd9!S\xdb\xe6i-EQg\xcf8\xa6o\x9f\x8a\x05\x0b\xbf;\xe7\xdc\x9f\xef\xde\xb3\xaf\xcb\x90\xc9\xb6\xed\xa9S'\x8b\xa2\x00\xc0\xd6n\xd8l\x98vG\xa3\x0e\x96M\xf4\xe1\xc1\xea\xc6M[\xb6m\xdb\xe6q\xbbM\xd3r:\x9d(uo\x9a\xaa\xed\xdc\xb5g\xd2\xa4I\x87\x9b\x90\x010\x80\"B&I\x0e\x09\x10M\xf5\xaf\x93\x10\xaa7\xadm\xa6\x01G=\x08\x93\xab$UU\xaf\xbd\xf6\xe6o\xbe]XVQa\xdb\xf6\x11\xc90it\xdd\xb2\xec\xc2\xc2\xc2\x15\xabV_s\xfdM\xd1h\x06\x87\x09u\x10\x10P\xe7!\xbd\x08!EQm\xcb\x02\xd6\xa9\xff#\x07\xc3t]\x9f\xff\xd5\xd7\x0e\xa7#\x0b\x85\xc2\x988\x1c\x8e\x8b.8\xd7\x97\x92mQ\x14\xdd\xfeB\x84\xd0\xe5W]\xbfe\xebN\xd9\xe1\xb0,\x8bS2\x0f\x0b?\xeb\x1a\x82\x06\x00\xaf\xd7[QV\xa6\xebf\xba9\x96m\xdb\xfcg?%\xf9M\x090e\xf4\xc0\xbe\xfd;v\xee\xda\xb3g\xef\xde}\xfb\xf7\x1d8p\xa0\xa6\xf6\xe0\xc1Cu\xf5\xf5\x0d\x0d\x8dF\x17\xade\x10cl\xd9\x8aU\xf1d\xf2\xae{\xee3)\xc2\x82\x03\x092\x11\x1d\xb2\xcb\xa3\x9bl\xc2\x84\xc9c\xc7\x8c\xaa\x1eWm\x03q\xb9}N\xb7\xdf\xe5\xf1\xbb\xbcy\x1e_\xc0\xeb\x0f\x04\x0b\x8b\x93\xaa\xb1}\xdbN8Bw+\x04\x00\x9b\xb6\xec@X$\x82\x9c_TT\x90\x9f_XPPXXPTXX\\T\xec\xf2\x15\x9ct\xe2\\\x84\x90\xcf\xef\xf7\xe4\x15\x96\x16\x17\x95\x94\x14\x17\x97\x14\x17\x16\x15\x96\x94\x96:\\\xeeK\x7fq\xd5\x89'\x9f\x11\x8a\xc6\x03\xf9\xf9\xc1\xfc\xfc\xc2\xc2\xc2\x82\x82\x02\xb7\xbf\xa0\xa2\xa2\xa2_\xff\xfen_A \x10\x0c\x06\x83\x81` \x10\x08\x04\x02y~\xbf?\x18\x0c\xfa|~\xd4\x95V\xfe\xe8\xe3\xcfO?\xfb\xbc\x0f>\xfcT\x92\xa4`0\xc8\x07\x82X\x86\xf1\xe1\xc7\x9f\x0d\x1f1\xdc\xe7v\x1a\xa6%\x10\xe2\xf5x\x8a\x8b\x0a\x9b\x9a\x9a\xee\xba\xe7\xbe\xf3/\xfaE}Ccw\x80\x07\xc6\x18\xa8E\x19e\x8c\xc9\"F`\x03e\x8c\xa6:\xbfu\x16#B\x88a\x18\xf3\xbf\xfcVv\xca\x8c\xd9\xbb\xf7\xec\xd6\x0d\x9310MSr\xc8\xaf\xbe\xf2\xdc\x8d\xd7_-\x89b\xda\xbeQ\xc6\xbc\x08\x8f\x90\xe4(\xb5I\x8a\xc2\xe1@\xb8\xd5\xb2\xd7qg\xfe\xc7XQ\x84P(\x1c\xbe\xe4\xb2\xab^x\xfe\xa5\xfc`~\x9e\xdfgY\x96i\xd9\xb9\x15\xcb<\xf6\xe1\x0a\xd1\xedv\x07\x02\xfew\xdf{\xff\xe2\xcb\xaejj\xcaj~\xd2!\xc1i\x9b\xdcQOJ\xa9\xc3!\xbb\xdcn\x9b\xda\xb9\x96\x03\x00\xbe\xfc\xf2\xebp8*\x8ab&]\xd7\xebu?\xf6\xe4\xb3[\xb6\xee(+-\xe6O\x16\x0eG\x96,^\xb0a\xe3\xa6cg\xcf*\xc8\x0f\xba]N\x9f\xd7\xeb\xf7\xfb|\xc1\xa0\xcb\xed\xec^~;h\xb9w\xfe\xea\x96\xb9'\xce\x09\x87\xda\xd3i\x05\xaf\xd7\x8b:\x14\xfaO\x89\x89\xc5\x17EQ\xd4\xcb.\xbf\x9a\xf7+M\xb3\x8bS\x81\x09\xe2\xc1[\xd6l$\x00X\xbat\xf9\x94\xa9\xb3#\x91\xc8\xb2\x1fVb\x841\xe1\xe0\x13\x02\xc0\xa2(455\xde\xfb\x9b\xdf\xbb\x9c.\x84Q\xc7\xb4[N]GH\x10DEU\xea\xea\xeb{\xe6\x94\xf2\xab,\\\xb4\xe8\x81\x07\xff\x04\x0cLS\x17\x88\x80\xb87\x840B\xe0t:b\xd1\x98@\xc8\xdbo\xbf\xb3v\xddzf\x19\x82$`B\x10 It\xd6\xd5\x1f\xfcn\xf1\x12\x00\xf8\xcb\xc3\x8f\xce\x981\xc32MA\x14y\x9e\xca\xebr\xf7\xef\xd7\xff\xd3O>B\x98O\xe0\xe6\xbe\x03\x92\x1d\xce\xda\xda\x9a\xc6\xa6\x06\xde\xc7'\xf3\xd6\xb8\x0c\xef\xd9\xb3\xef\xeako\x9c8a\xfc\xe9\xa7\x9d<u\xca\xa4\xe2\xc2\x82\x82\xc2\x82/\xbf\xfa\x94\x1a\x86\xae\xeb.\x973\x91Ln\xda\xbc\xed\xebo\x16|\xf0\xf1\xc7\xcd\xcd\xad\xe9|I\x97\\EIv\x02\x96\\\xee<Q$\xe3'L\xd2\xb4\x8e\xfe\xccN\x97S\xcc\xe9\x1a\xc3\x7f\xe5\xab\xaf\xbe\xb9\xf3\xd7\xb7\x95VT\xd67\xb5\xe6\x05\x02\x0eI\xa4\x8c1FMM\x9f0y\xc2\xec\xd93\xbe\xfaz\x01!\x84\xd96\x02\x98&;l\xe8\xd4\xed\x1b!Xk\xea\x02B?v\x8e-\x97aEQn\xbf\xf3\xde\x05\x0b\xbf\xbb\xe5\x96\xeb\xab\xc7\x8c\xc6\x98\xe8\xba\xc6\xeb\xd2x\xffG\x0eA\x13BdYb\x0c\xb6l\xdd\xfe\xf4s/|\xf4\xd1\xa7\xdd\xadC\xc7H\xc0\xd4d1\xc6\xa8C\x96\xea\xea\xeau\x93\x06\x03~\xda\xd9\xces\x00u\xcf\x9e}\xab\xd7\xac\x9by\xcc\xd4p8$\x10\x81\x010\xca\x0c\xc3\xec\xd3\xbbwMm\xdd\xd4i\xd3v\xee\xde\x0b\x00\xf5\xf5\x0d\x1b6l\xa6\x8cy|\xbe\xcf\xe7\xcf\x7f\xef\x83\x0f\xb8C.\xcb\x8e\xda\x835G|\xde\x82\x82|5\x9e`\x8cY\xa6\x05\x88aBV\xac\\\xd3\xaf\x7f_O\xa6\x01\xff\x09\x1c\xc8\xe7\xf3\xc3\xffw\x8f\xacp\xf1G\xacK7\xb5\x018\x15\xcc\x03\x80\xcb\xe9\xac\xaa\x1a\xd8\xb7O\xaf<\xbf_\x10\x04E\xd3\x9b\x1b\x9bv\xef\xdbw0\xd5\xd4\x9e\x10\x9c5\xfd,\xeb\xe8\xdf\xbf_0\x10`\x80\x04\x013\xd61y\x04#,\x88\xc2\xb6m[\x9b\x9aZ\xba W!4\xe7\xb8\xd9\xc1\xfc|Y\x96\x0c\xc3\xc0\x80\x10\xc1\xbc\xa3\xa8\xcb\xe3^\xbbv\xed\xea5\xeb1F\xdc\xfb|2\x98\x7f\x8e\xdb\xd3l\x9a\x02\x02\x04\xc8\x04(#\xc2\x95\xed\xad\x1f\xabJ\x0f\x14\x8e\x9e\x97%\xdd\xe1\xec\xd8cg\x9e2\xef\x841cF\x06\x83A\x9f\xcf'K\x12\x03\xd0u=\x1eOD\xa2\xd1M\x9b\xb6|\xf9\xf5\xb7_\x7f\xf3m\x9a\x02\x90\x0b\x85RJ\xfb\xf7\xeb\xfb\xd9\xa7\x1f\xb8=^jw\xa4\xd6\x04Ah\x0f\xb5\xdb\x16u8\xc5Y\xb3\xe665wZ\x04\x9e\x9b\xbc\xf0\x82s\x9fy\xf6Y5\x19\xe5\xd5 \x08\x01\xa5Tt\xf8\x00P2\xda6y\xfa\xec\xda\xda\x83\xe7\x9cs\xe6K/\xbd\xd2\x91\xabOD\xa2\xf18\x06\xb0-\xdd\xe1\xf2.Y\xbc\xf8\x92_\\\xdd\xc3\x9e\xa1\x94\xbe\xfd\xda\xcb'\x9fqV\"\xd2\xeap8\xf8\xec\xc2\x035\xb5\xa5%%No\xdeu\xd7\\\xf7\xf6\xdf\xde\xed\xb9\x9e\xfc? \xc0=\xc4\xa2=lA\xbe\xb8]f\x0er\xa1v\x94\x016v7\x95\xa3\xcbK\xf4\x94\xfba\xcc\xea\x18\xb7\xdd\x81\x85d\xb6\x11>\x9cl\xcc\xa9)\xeb\xee\x01\xbb\xdcm?V/p\x8e\xc1\x7f\xaa`\x85?j9!\x1f\x17\x95\x0e\x94D\x93R\x0c\x88\x01\x08\x08\"\xb6}ZK\xf3F\xd3\xc0\x9d;Q\xfe\xa8\x83\x10\x9cFe\xddnW\xff~}KJK\xbd\x1e7\x02H$\x95\x86\x86\xc6\x035\xb5\x9c!\x97\x16\xb9\xeeN%\x8abii\x89 \x88\xa9\xdc!\x02@\x92$\x09\x82\xa0\xa9\xda\x9e\xbd{\xb3(\x13\xa9rk\xf7\x94\xc9\x131\xe7a\xa2\x8e\xbc#\x7fg.\xa7c\xf9\x8aUuu\xf5\xbd{\xf7:f\xdaT\xc30\x88@\x9c\x0eY\x14%\xbe\x0b\\.\xf7\x81\x9a\x9a\x0f>\xfc\xa4\xe7-}\xe9%\x17\x8f\xad\xae^\xb6\xec\xfb\xf1\xe3'\xb8].@\xc8\xe5r\x19\x86!\x89\xe2\xcb\xaf\xbc\xb2t\xe9\xf2\x9fH\x1e\xb8\x93\x05\xc6\xa9\x0d\xccRDO\x94\x9a\x0a\x0d\x00\xdc\xef\xa2\xddo\x9a\xf47\x09 \x96\x11\xea\x13\x00\x00dgD\x1c\xb8\x03\xd4\x02\x94\xfa3dN\xa6\xcdp\xf9\xd2\x0d\xbf\xd3_cG\xb1ws\xbf\x86:\x7f\x98]\x02\x97)\xbd\x1d\x93\xca\x8f\xd6\x1cej\x87TI\xc4\xd1\xd6\x9a\xe1\xce\x14qt8!\x0a=\xc8\x7f\x86\xb6\xeab4\x1e\x9f'\xcc\x00\xca\x09\xb9\xd0\xe3Q)\x95\x01a\x84\x08 'F\x07-\xeb\xa5D\xfc_\xb0oRu\x9a=\x0c\x88\xea\xf9\x0b\xff=\xfe\xdf\xe1B\xa7S\x04\xe8HRq\x946\xe1_\xfb\xb5\xeeT\xc0\xff\xd1\xa6\xe3D\xa5L\xbf:\xd3'\xcf\xd4\x0b\xd0y\xf8\xdd\xe1\xecKF\xeb\xbaLg\xe1h\x1c\x87\x7frez\xd6bY\xa8\xf5\xd1\xcb-F\xa8\xbb\xf6\x16=\xf4\xfd\xc6\xdd\x0f\x1f\xb3;\x8a\xef\xbbu\xdc\xd2\x85\x9f=;Y=\x8c\xa1\xfe\xe9h%\"\xcb\x87\xdb\xcc_\xe9\xf5]\xe1\xf3\x9d\xect\x89\x88\xed4-\x00\x18/\xcb\x17\xba\xbd\xabt\x8d\x01\\\xed\xf1\x11\x80z\xdb\xce\xeaS\xc2\xd7\xbe\x82\x08\xc7;\x9d{,\x0b!t\xbc\xc3\x89\x01B\x94\xf2\xea\xd3)\xb2c\xa0(\x1e\xc8\x08\xfd\xab%I\x00\x14c\xd4\x8f\xf1\x04I\x1e \x8a\"\x82\xb6T\xae\xd2\x85\xd0\x10I\xaa$\xa4\x94\x08&\x80\xc2\x98\x0c\xa8\x97 \x16\x12\x02\x80\x94\x1e\xd7NF\xc8\x81\x10\x06\xb0r\xde+\xea\xc6V\xff\x9b\x8f.\x91\xd5.37\xf0\xcf\xd5\xac\xf1\xc9\x83$e\xd6\x09\xea\x80\x8ahN\xca\xe4\xe8e\xb5\x8b]\x0e\xbc_6KQ\x01\x18B\x87\x0b\xa43\xe5-\xb7\xfd`\x07\xf52U\x84\x98F\x80\xd3\xc1W\x96j\xc8]\xa2\xdc\x83v\x9e\xd5\xd4\xe5\xc1\x8e\x8e\x85\xd6\xe5\xf1S\xb3\xc0\x1d\x02\xcc\x17\xe9\xf7\x81`\x83e.\xd3\xd4\xc7\x02\x05?\xe8z\xbdm#\x80\xc7\xf2\xf3w\x9bF>\xc6\x8f\x05\x82\xcf'\x12\xe1\x94\x87\x96\xe5\x0fOt8\xee\x0a\x04_\x8a\xc7\x18\xc0_\x0b\x0a\x0d\xca\xd6\x1b\x06 \xe4\xc7\xf8\xad\x82\xc2\x9f\xb9<\x1f)\xc9\x18c\xbc\x83\xe9\xb3\x85\xc5\xc0\xd8:C\x9f,;\xde(*)\x15\x84K\xdd\x9e<\x84\x7f0t\x00\x98(;\xde.)\xad\xc4x\x96\xd3\xd9lY{-k\xb2\xec\xf8\xa0\xb8x\xa2$]\xee\xf6\xb6Q{\x97e\xe2n\x9c\xe4G\x03\xf9\xf7\xfa\xfd\xe7:\xbd\x15\x02Ye\x18\xe9@\xe0\xb9`\xfe\xcf\xdd\x9eO\x14\x85\x7f2A\x92_,,:\xdd\xe9>\xd7\xed\x99\xecp|\x93\x91\xac\xff}^\xf0t\xb7{\x81\xaa\xd2\xff\xed\xb6\xee\xe1k^\xafg\xf2\xc4\xeah,\x9e\x86v\x06\x0f\x1a\x881N*J\xfa<\xbd*+\xfa\xf7\xebS\\T\x94H&\xd3=(\xcaJ\x8by\x12\xb5\xb4\xb4\x98S#$I*).\xa2\xb4c\"i \x90'\xcb\x92\xaew\"\x09Q\x00\xca{\xad\x10b\xd9\x1d\xfc\x05^\x0c(\x10\x92\xd9Y&]\xff\xf8\xa3D\x9a\xef\xe8N\x92\x09\xa8\xcb\xbd\xde\x03\xee\xc0rF\xbad\xc9\xcf\x7f\xfd\xe4\xa3\x15\xe0S\\\xee$\xa56c\x08\xd8\xdb\xaa\xa21\x16c\xac\xc9\xb6\xae\xf5\xf8\xa69\x1c\xcf'\x13\x8b45\xd7\x01\xe3\xf2\\I\x84\xb9N\x87\xce\xd8`Q\x9c.;\x96\xea\xdav\xd3\x04\x80\x93\x9c\xce\xde\x82PG-\x11\xd0:\xc3 \x08Q\x803\xdc\xae\x1d\x86\xb1\xc94\x06\x8a\xe2`Q:\xb5\xb9q\x99\xa6=\x18\x08\xac6\xf5\x06\xdb\xae\x92\xa4jI\xba-\xd4\xb6HU\xb7\x99\xa6\x01P%\x89\xc3$\xe9\x84\xe6&\x8c\xe1z\x9f\xff\x95D\x9cu\xe3\xfa^\xe5\xf7\xbf\x99L\xde\x1f\x0b?\x1e,\xd8cY{,\x13\x00FJ\xd2\x95\x1eo\x11\x11\xb6\x9bF\x8dmc\x80$c;\x0ds\x81\xa6^\xed\xf1-\xd5\xb4\x1f\x0c]@\x88\x02\x0c\x16\xc4\xbb\xfdyC\x04q\x8d\xae\xd7\xd96\x01\xf4\xaf\xda>\xdc\xe0L\x9d4\xe1\x8a\xcb.J&\x95]\xbb\xf7\xf2\xb6\xdbW]~\xb1\xaa\x1b\xb5\xb5\x07I\xca'\xbc\xe2\xb2\x0b\x87\x0c\x1e\x94\x1f\x0c\xcc\x986e\xd7\xee\xbd\x8a\xa2\x0e\x1d\\\xf5\xf3\x8b\xce]\xb4x)\x00\xfc\xea\x96\xebc\xb1X}Cc\xbf\xbe}\xfe\xf0\x9b;<n\xd7\x86M[\xcb\xcbJ\x7f{\xcf\xed\xbd\xcaKW\xadY\x9f\x9d'\x14\xc8uW\xfe\xe2\x98\xa9\x93\xd6\xae\xdb\xc8\xfd\xc6\xbe\xbd{\xddx\xed\x15\xd5\xa3GN\xa8\x1eS\xd7\xd0\x18\x8b\xc7\x9dN\xc7%\x17\x9e{\xdc\xacc\xaaG\x8f\x9a5s\xbae\x99u\xf5\x8diIv8\x1c\x17]p\xce\xcciSG\x8e\x1c6s\xc6T\xcb\xb4\x1a\x1a\x9b:Z\x9dM\x18w\xf2\x89sJ\x8a\x0bk\x0e\xd6\xa5\x9d\xd2Q#\x86\xcd9nV0\x108TW\xdf1\xe5\xb0\xb8h\xe2\x84\xb1\x07j\x0e\xa6\x15DA~\xfe\xe8Q#\x0e\xd5\xd5;\x1c\xf2\x8ciS\"\x91\xa8\xa6\xe9\xc1@`\xc8\xe0\xaa\xc6\xa6f\x81\x08\xe3\xc7\x8d\xe9\xd3\xbbWA~pP\xd5\x00j\xd3X<\xfe\x13\xe1\x1e\xff\xe4\xf2,\x9dd\x80\x81\x08\x88\x02\x88\x18\x17a\xcc[\x07\xbf\xaf(&c\x0e\x84\xdeH\xc4\xbbl\xf2\x97^W\x1f&\xe3ei\xbc,\x17c\x92NQ\x9c\xe2t/\xd1\xb4\xf9I\xe5D\x97\x0bR\x8c\"\xc2::\xb9\x11\x86\x10 \x02h\xa7e\xee\xb4\xed\x01\x82\xc4\xbfS\x81\xf1_\xf3\x82\xcf\x04\x0a\x06\x8b\"\x00\xd8\x0c\xca\x91\xf0+\xafw\x9e\xec\xf8VQzp\x80u\xca\xaaEq\x96\xc3\x11\xb2i(\xb5\xa5Nw9\xe7k\xda\x9b\xc9\xf8\xe9.\x0f\xff\xdd0\xa5\xcbu\xedD\x87k\x93i<\x1c\x8f\xa6\x9f\xebT\x97\xeb+M}#\x918\xc3\xe5:\x9aHX\x10\x84~}{\xe7\xd6\xe8t\x19\xce\x11B\x86\x0f\x1f\xfc\xd9\xfco\x06\xf4\xef+\xcb2\xdf\xf1\x9a\xae\x9b\x9di\x15\x8c\xc2\x0f+W\x7f\xf6\xe57\x9c]\xc4\x7fWSU\xeeO\xea\xba\xc1k*DQ\xa8oh\x08\x06\x83~\xbfo\xe8\xe0\xaaX,nt\xae\xb5\xe0Qb\xdf\xde\xbd\xbd^\x8f(I\x83\xaa\x06\xf0\xcf\xbd^7!\xe4\xb1g^\xa89Xw\xc1yg\x01\x80iZ\x1f\x7f\xf6\xe5\xfaM[\xf3\x0b\x82\x7f{\xef\xc3\x9d\xbb\xf7d\x1aC\xcb4\xbf_\xfaCm\xed\xc1>\x15\x15\x0b\x16.9XW\xd71\xcal\xc6\xf4\x93N8n\xfb\x8e\x9d\xfd\xfa\xf6\xbe\xec\xe2\xf3\xf9;\x99>e\xd2\xd9g\x9c\xd2\xdc\xdc2v\xcc\xc8\x9f\x9f\x7f6?Cqq\xd1\xf1\xb3fdz\"\xe5\xe5\xa5'\xcd;\x1e\x00~q\xc9\x85\xfd\xfb\xf7K&\x15\x00\xa8\xa8(?\xeb\x8c\x939\xca]ZR<e\xe2\xb8\xf3~v\xe6\xe0\xaa\xaa\x82\x82\xe0\x7f\x05\xf5\x08\x02\xcc\xdf\x95O\xc0\x9b-\xe3\xcddr\xa8(\x8f\x97\x1d\xac\x03@\x86\x1d\xa6\xb1\xd90\xecn\xd1\x1d\x04\x00N\x84\xf6\xdb\xd6M\xa1\xd0\xed\xe1\xd0\x16\xcbt \x0c\x00E\x08\x8f\x16\x85\xd3\x9d\xae\xf3\xdd\x9eAD\xac$\xe9\xe6)\x1d\xa04F`\x80m\x03\xeb#\x08\x03\x089`\x9a\x00 c\xb4\xd5\xb6Nik9\xb6\xb5i\x8da\xf0 +\x0a\xd4\x87\xc8PQz6\x1e\xefA\x80\x19\x83\x02A\xf8\x8d?o\xb1\xae\xac2t\x1e\xfaN\x97\x9ce\x08\x95#2A\x96$\x00\xfe \xb3d\xc7\xc9N\xd75\xed\x1d3\x96\xb8f\x99\xe5t\xf2Xm\x8a\xec\x14\x11\xa2\xc0zv\x89=n\xd7\xec\x99\xd3\xbd\x1e/\x1c\x81\x13\x8a\xb9o\x1c\xcc\xcb\xfb\xee\xfb\xe5.\xa7k@\xff\xbe\x19?\xea\xe4L\x9a\xa69v\xf4\xc8\xb3N?\xa9\xa9\xa5\xb9\xb5\xad\x0d\x000&\xb6\x9d\xf6';\xc0gY\x92\x9a\x9b\xdb\xe2\xb1\xf8\xe8\x91\xc3+\xca\xcbv\xef\xda\x93\xdb\x07\x1b\x00\xc6\x8d\x1d\xb5a\xf3\xd6\xe5+V\x8f\x1d3\xb2\xe3I)\xc5\x98\x8c\x186\xd8\xedv\x86\xdb\xc3\\A\xb4\xb6\xb57\xb74'\x95dM\xedA\xde/2}\xd8\x8c\xed?P\xbb\xe7\xc0\x81H<\xb6i\xcb6\xceN\x01\x80)\x93\xc6\x7f:\xff\xeb\xef\x97\xad|\xfd\xed\xf7JK\x8a*\xcaK\x01`\xc61\x93\xe7\x7f\xb3\xf0\x9b\x85\x8b\xdfx\xeb\xdd\xbe\xbd\xfb\x94\x97\x95\x00\x00c4\x1aKt~M\xb4\xb5\xad\xfd\xd4\x93O\xc0\x00/\xbd\xfa&\x1f\x9d\xc7\xa8\xad$\x14\x00\xd0\x0d\xe3\xe3\xcf\xe6\xcf\xffzA\xa8=\xf4\xfc\xcb\xafm\xd8\xb4\xe5'\x85\x1b\xfdt-\xf0n\xc3\xb8\xd4\xe9\xf9\xa8\xb0\xe8+5\xf9\x99\xa2\xa0\xd4\xb6V\x01\x12G\\>\x04\x02B\x04\x10A\xc8\x99B\xffNq\xb9u\x84o\x0d\x87n\x8f\x84C\xc0\xcev\xbb\xf9\xe7.\x82\x85\x0e\xd4\x14\x86\x8b\xf2K\xf9Eo\x16\x14~\xa8$W\x19:7A\xa3E\xf1\xafy\x81g\xf2\xf3'K2\x00\xe4ab\x02\xfc6\x16Yk\x99w\xfb\xbb\x86\xcd\xf9\xfd\x95\x8a\xe2\xab\x89\xf8\xb5\xed\xed'\xb9<\xa5\x980\x80Y\x0eG?Q\x8c2\xaa\x03+%\xe2\x09N\x17\x00\xf4\"\xc2\xb3\xf9\x05_iJ\xb5\xec\x98\x98\x82\xf1&J\xf2@\"\x14\x13\xb1\xbf(\x94\x0a\xc2t\xd9\xc1Sb=`Q\x91h\xec\xe5\xd7\xde\x0e\x85\xc3G\xb3\xc3\x86\x0c\xaa\xf2\xfb\xfc\xa7\xcc\x9b\x93\xe7\xf7\x0f\x1a8 \xe5\xf5 \xd3\xb02\x11W\xd9!\x7f\xb7d\xf9\x13O\xbf\xd8\xb7O\xef\x89\xe3\xc6\x02\x80m\x9b\x1e\x8f\x9b\x10\"\x08\x82\xc7\xed\xe1\xed\xb5\xb9\x19\\\xb3a\xe31\xd3&\xeb\x86\xbe\xbf\xb6V\x94\xe4,\x9b/\x08B\xdf\xbe\xbd\xcbJKz\xf7*\xef\xdd\xabR\x92$\xbeR\x8c\xd1\xb1\xa3G\x8e\x1c1\xec\xef\x1f~\x92\xc6\x8aDA\xa4\xac\x0b\xdc\x88\xb3\xf3\x1c\xb2\x848\xa1.\x85Na\x84\x0c\xdd\x00\x00\xdb\xb2m\x8br\xc8\x17c\x92\x8c'\x00@\xd54\xd32%I\x06Nx\xc6\x87g\x00\x00\x80iX\xe5e%\xe3\xc6\x8e\x8e\xc4\x13\xdc7\x01\x00\x841C|>#\xc6\x18\xbb\\N\xdc1.\xeb\xbf\xces\xf7>`\xe6{\xba=\x14\xc2\xc0\x10 ==m\x19\x00\x00\xfe\x14\x8b\xa6A\x91\xdc\x83\xdb\xd2\xef5uK\x8ba\x03\x03\x067\xb6\xb6D\xa8\x0d\x00\x0b4\xf5;C\xdbo\x9a\x00pI[\x8b\x98\xda\xe1\xbf\x09\xb56X6\x00\xac5\xf5k\xdbZ\xdd\x18=\x177\xd7\x1a\x06\x0f\xa77\x19\xfa\x9d\xed!\x17\x02\xb7\x8d#\x94\x02\xc0&\xddx*\x1a!\x08\xfd!\x1c\x9a\xeap\xa0\xee\x13!o%\xe2!j\xaf3\x8c\xf7\x92J\xa5@\x1a\x0d\xdb\x8b\xc93\xc9\xf8_#\x11\x00h\x07\xc8'\x18\x00\xca\x05\xb2\xd62+\x05\xe1\x1a\x87\xbc\xdb0W\xeb\x1a\x00\xf4\x17\xc4\x8f4\xed\xf6P\x1b\x00<\x14\xc8\x1f,\x8a\x8b4\xf5\x88j\xffh,\x03\xef\xc3:a\xfc\x98/\xbf]\xb8b\xd5\x9a\xf1\xe3\xc6\x1c?k\xc6W\xdf.T\x14\x15!8\xf9\xc4\xe3\xa7N\x99p\xa0\xe6\xe0'\x9f\x7f\x09\x00\x04\xe3\x93N<v\xc2\xb81\xa6a\xd5\xd4\x1e\x02\x80=\xfb\x0e\xd4\x1e<t\xdb\xcd\xd7#\x04\xb5\xb5\x87\xf6\xed;\x00\x00\x02\xc1y\x01\xff\xae\x9d{\xae\xb8\xf4\xa2%\xcbVh\x9a\x919\xb1\x89\xe7`G\x0c\x1b\x1a\x0c\xe4\xad\\\xbd\x9616b\xd8\x90\xea\xd1\xa3V\xac^\xe3\xf5z\x18\xa3/\xbd\xf6\xf6\x9d\xb7\xdd8u\xf2\x84/\xbf^\xc83S\xa2$y\xdc\xae\xeePqA\x10\x1d\x1du)\x1d'\xdf\xb4u\xdb\x89\xf3\x8eO&\x95)\x93\xc6'\x93\x89\xba\xfa\x06\x00\xd8\xbec\xd7\x9c\xe3f\xb5\xb6\xb7O\x9b4I7\x8c\xfa\x86\x06\x00@\x08\x0b\x02\xe1T-J\xa9E-Q\x145M\x7f\xfc\xe9\xe7\xaf\xbd\xf2\x17\xd3\xa6N\\\xb6|UG>\x09\x0eW\xf0\xf3\xc6\xc0?\x91\xce5?u\x10+-\x9f6\x80\x9d\x93t\xb1S\x92\xdc\xc3a\x02\xc4S\xdc\x8d\x08\xa5\xbc\x85Z\x94\xd10\xa5|Rn;\xa5m\xa9\x97\xd1h\xdb\xdc\xa4+\x8c\xed\xb1\xcc\xed\xa6\xd9`\xdb\xe9\xb7\x97`l\x8bi\xac7\x8dU\x86\xce\x7f%L\xe9v\xd3d\x00\xed\x94n\xec\xb1\x9b\xc9zCo\xb4m\x00X\xaa\xab\xf5\xb6\x0d\x00\xbbLs\x85\xa6a\x00\x0ch\xb9\xae\xf1_\xaf\xb3\xed\x0f\x93\xc9\xcfT\xe5\xfdd\xf2;\xad\x03\x82\xdej\x1a\xdf\xa8\x0a\xe7\x96|\xa3\xa9\xeb\x0d\x9d\xfd\xeb\x12\xc2\x08\xa1m\xdbwn\xdf\xb1K\xd7\xf5C\x87\xeaw\xec\xdc\x9dH$l\x9b\xee\xaf\xa9\xd9\xb5g_\xed\xa1\xba\x83\x87\xea8\xce|\xf0P\xfd\xc1C\x0dMMM_/\xfc\xae\xa9\xb9\x05\x00l\xdb\xde\xb0yK2\x99\xdc\xbb\xaf\xe6\xcbo\x17r.\xaen\x18\x8d\x8dM\x87\xea\x1b\x1a\x1a\x1bw\xee\xd8\x9dT\x92\xcd--\x8dM\xcd\x99\x17\xf5\xfb\xbd5\x07\x0f-]\xb6\xb2\xa6\xf6\x90\xa2h\x9a\xae765\x13\"PJw\xef\xdd\xd7\xde\x1e.).\xde\xb9k\x0f\x97Y\x97\xd3\x89\x11\xda\xbesW\x97\xf7\xef\xf3\xf9]N\xc7\xa6TGk\x00\xd8\xb7\xbf\xc6\xe3r\xcf\x9a9-\x99T\xde\xfd\xe0\x13>\xedi\xdf\x81\xda\xa2\x82\x82cg\x1f\x03\x00\x7f\xff\xe0\xe3X,\x0e\x00~\xbfo\xec\xc8\x11\x83\x07\x0d\x986y\xe2\xc1C\xf5\xd1X\xac\xbc\xac\xacWe\xd9\xb7\x0b\x97\x84\xda\xc3g\x9cz\xf2\xd6m;\x92\x8aRQ^6x\xd0\xc0%K\x7f\xe0F\xbeW\xaf\x8a\xaa\x01\x03\xbe_\xf6\xc3\x7f\xa5\xb4\xa7}\x95I\xe48J\x1aSwYG\xc8\xe0l@*VK[K\x9ca\xc3;1\xb1R\x0c\x84L&\x16\xcf6q\x1f\x9ee\xd0\xbc0\x00\xee\x91\xc4KR4\xfd\xf4\x1f\xb2\xee\x81\xe5\xdc\xe4\xbf{\xc5\x7f\xccP\xac\x7f\xc9\x04\xad\xff5!\xfc\x7fo\x16R\xf4\xc94\xd3V\x14EB0BH\xd3\xf4\x8e\xb1l\xb2\x94L*\x8c\xb1` \xa0j\x9a\xaa\xaaN\x87\xc3\xe3q\xb7\xa6F^y\xdcn\x9f\xcf\xd3\xd0\xd8\xfc_)=Z\x01\xfe\xef\xf1o\x13\xddLfU\x9a\x0bq\xf8\x93\x1c&V\xae\x1c\xa6\xeb\x0a\xd2\x1c\x89\xdcV\x89\xe9\xef@\x06\xe5+\xfd!\xbf\x0c\xcd\xb8\xa5\x1f\x8b\x15\xf1\xa7\xe8\x8e\x10v4\xda\xe7'2\xe3\xef\xbf\x02\xfc\xdf\xe3\xbf\xc7\x11\x04\x95\xbb\\]\xaa\xb0\xdc\x0f!\xc5\x0c\xff\xafx\x1f-\x88\xf5\xdf\xe3\xbf\xc7\xff\xdd\x91\x92\xc3\xaeIW]\"\x82G]T\xf2\xff\xeb\xe3\xff\x01-\xf3?C\x88\x985\x9b\x00\x00\x00\x00IEND\xaeB`\x82";

RG.FIT_MODES = ["STACK - every line the same width", "FIT - as big as it fits", "STRETCH - fill the box exactly"];
RG.FIT_AREAS = ["Whole canvas", "My marquee selection", "Top third", "Middle third", "Bottom third", "Top half", "Bottom half"];
RG.ALIGNS = ["Left", "Center", "Right"];
RG.VALIGNS = ["Top", "Middle", "Bottom"];

/* ES3 helpers (ExtendScript has no trim / indexOf on arrays) */
function trim(s) { return String(s).replace(/^\s+|\s+$/g, ""); }
function inArr(a, v) { for (var i = 0; i < a.length; i++) if (a[i] == v) return true; return false; }


/* ---------------------------------------------------------------------
   SMALL HELPERS
   --------------------------------------------------------------------- */
function cTID(s) { return app.charIDToTypeID(s); }
function sTID(s) { return app.stringIDToTypeID(s); }
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function rnd(a, b) { return a + Math.random() * (b - a); }

function rgbColor(r, g, b) {
    var c = new SolidColor();
    c.rgb.red = clamp(Math.round(r), 0, 255);
    c.rgb.green = clamp(Math.round(g), 0, 255);
    c.rgb.blue = clamp(Math.round(b), 0, 255);
    return c;
}
function hexToRgb(h) {
    h = String(h).replace(/[^0-9a-fA-F]/g, "");
    if (h.length == 3) h = h.charAt(0) + h.charAt(0) + h.charAt(1) + h.charAt(1) + h.charAt(2) + h.charAt(2);
    if (h.length != 6) h = "FFFFFF";
    return [parseInt(h.substr(0, 2), 16), parseInt(h.substr(2, 2), 16), parseInt(h.substr(4, 2), 16)];
}
function hexColor(h) { var c = hexToRgb(h); return rgbColor(c[0], c[1], c[2]); }

function W(doc) { return doc.width.as("px"); }
function H(doc) { return doc.height.as("px"); }
/* scale factor so pixel-based finish effects look the same on any size (3000px = 1.0) */
function SF(doc) { return Math.max(0.25, Math.min(W(doc), H(doc)) / 3000); }

function requireLayer(doc) {
    var l = doc.activeLayer;
    if (l.typename == "LayerSet") throw new Error("Select a single text or pixel layer (not a group).");
    if (l.isBackgroundLayer) throw new Error("Select your TYPE layer first - the Background layer can't be used for this effect.");
    return l;
}
function rasterizeIfNeeded(l) {
    try {
        if (l.kind == LayerKind.TEXT || l.kind == LayerKind.SMARTOBJECT) l.rasterize(RasterizeType.ENTIRELAYER);
    } catch (e) {}
}
function newLayer(doc, name) { var l = doc.artLayers.add(); l.name = name; return l; }
function fillAll(doc, color) { doc.selection.selectAll(); doc.selection.fill(color); doc.selection.deselect(); }
function setBW() { app.foregroundColor = rgbColor(0, 0, 0); app.backgroundColor = rgbColor(255, 255, 255); }
function topActive(doc) { doc.activeLayer = doc.layers[0]; }

function groupAbove(doc, layer, name) {
    var g = doc.layerSets.add();
    g.name = name;
    g.move(layer, ElementPlacement.PLACEBEFORE);
    return g;
}
function groupBelow(doc, layer, name) {
    var g = doc.layerSets.add();
    g.name = name;
    g.move(layer, ElementPlacement.PLACEAFTER);
    return g;
}

/* Ctrl/Cmd+Alt+Shift+E \u2014 stamp everything visible into a new layer */
function stampVisible(doc, name) {
    var tmp = newLayer(doc, "__rg_tmp__");
    var d = new ActionDescriptor();
    d.putBoolean(cTID("Dplc"), true);
    executeAction(cTID("MrgV"), d, DialogModes.NO);
    var res = doc.activeLayer;
    if (res.name != "__rg_tmp__") {
        try { tmp.remove(); } catch (e) {}
        doc.activeLayer = res;
    }
    res.name = name;
    return res;
}

/* Ctrl/Cmd-click a layer thumbnail */
function loadTransparency() {
    var d = new ActionDescriptor();
    var r = new ActionReference(); r.putProperty(cTID("Chnl"), cTID("fsel"));
    d.putReference(cTID("null"), r);
    var r2 = new ActionReference(); r2.putEnumerated(cTID("Chnl"), cTID("Chnl"), cTID("Trsp"));
    d.putReference(cTID("T   "), r2);
    executeAction(cTID("setd"), d, DialogModes.NO);
}

function selectEllipse(left, top, right, bottom) {
    var d = new ActionDescriptor();
    var r = new ActionReference(); r.putProperty(cTID("Chnl"), cTID("fsel"));
    d.putReference(cTID("null"), r);
    var e = new ActionDescriptor();
    e.putUnitDouble(cTID("Top "), cTID("#Pxl"), top);
    e.putUnitDouble(cTID("Left"), cTID("#Pxl"), left);
    e.putUnitDouble(cTID("Btom"), cTID("#Pxl"), bottom);
    e.putUnitDouble(cTID("Rght"), cTID("#Pxl"), right);
    d.putObject(cTID("T   "), cTID("Elps"), e);
    d.putBoolean(cTID("AntA"), true);
    executeAction(cTID("setd"), d, DialogModes.NO);
}

/* add a white "reveal all" layer mask (mask becomes the edit target) */
function addRevealMask() {
    var d = new ActionDescriptor();
    d.putClass(cTID("Nw  "), cTID("Chnl"));
    var r = new ActionReference(); r.putEnumerated(cTID("Chnl"), cTID("Chnl"), cTID("Msk "));
    d.putReference(cTID("At  "), r);
    d.putEnumerated(cTID("Usng"), cTID("UsrM"), cTID("RvlA"));
    executeAction(cTID("Mk  "), d, DialogModes.NO);
}
/* go back to editing the layer pixels instead of the mask */
function targetRGB() {
    var d = new ActionDescriptor();
    var r = new ActionReference(); r.putEnumerated(cTID("Chnl"), cTID("Chnl"), cTID("RGB "));
    d.putReference(cTID("null"), r);
    d.putBoolean(cTID("MkVs"), false);
    executeAction(cTID("slct"), d, DialogModes.NO);
}

/* Blending Options > Advanced > Channels R / G / B */
function restrictChannels(list) {
    var map = { red: "Rd  ", green: "Grn ", blue: "Bl  " };
    var d = new ActionDescriptor();
    var r = new ActionReference(); r.putEnumerated(cTID("Lyr "), cTID("Ordn"), cTID("Trgt"));
    d.putReference(cTID("null"), r);
    var l = new ActionDescriptor();
    var al = new ActionList();
    for (var i = 0; i < list.length; i++) al.putEnumerated(cTID("Chnl"), cTID("Chnl"), cTID(map[list[i]]));
    l.putList(sTID("channelRestrictions"), al);
    d.putObject(cTID("T   "), cTID("Lyr "), l);
    executeAction(cTID("setd"), d, DialogModes.NO);
}
/* fallback if channel restriction isn't available: tint copy + Screen */
function tintScreen(doc, layer, ch) {
    var c = ch == "red" ? [255, 0, 0] : (ch == "green" ? [0, 255, 0] : [0, 0, 255]);
    rasterizeIfNeeded(layer);
    doc.activeLayer = layer;
    layer.transparentPixelsLocked = true;
    fillAll(doc, rgbColor(c[0], c[1], c[2]));
    layer.transparentPixelsLocked = false;
    layer.blendMode = BlendMode.SCREEN;
}
function splitChannel(doc, layer, ch) {
    doc.activeLayer = layer;
    try { restrictChannels([ch]); } catch (e) { tintScreen(doc, layer, ch); }
}

/* ---------------------------------------------------------------------
   FINISH GROUP \u2014 always kept on top of the stack
   --------------------------------------------------------------------- */
function finishGroup(doc) {
    var g = null;
    for (var i = 0; i < doc.layerSets.length; i++) {
        if (doc.layerSets[i].name == RG.FINISH) { g = doc.layerSets[i]; break; }
    }
    if (!g) {
        topActive(doc);
        g = doc.layerSets.add();
        g.name = RG.FINISH;
    }
    var top = doc.layers[0];
    if (!(top.typename == "LayerSet" && top.name == RG.FINISH)) g.move(top, ElementPlacement.PLACEBEFORE);
    return g;
}
function toFinish(doc, layer) {
    var g = finishGroup(doc);
    layer.move(g, ElementPlacement.PLACEATBEGINNING);
    doc.activeLayer = layer;
    return layer;
}
function existingFinish(doc) {
    for (var i = 0; i < doc.layerSets.length; i++) if (doc.layerSets[i].name == RG.FINISH) return doc.layerSets[i];
    return null;
}

/* ---------------------------------------------------------------------
   ADJUSTMENT / FILL LAYER BUILDERS (Action Manager)
   --------------------------------------------------------------------- */
function rgbDesc(c) {
    var d = new ActionDescriptor();
    d.putDouble(cTID("Rd  "), c[0]); d.putDouble(cTID("Grn "), c[1]); d.putDouble(cTID("Bl  "), c[2]);
    return d;
}
function makeAdjLayer(typeID, typeDesc) {
    var d = new ActionDescriptor();
    var r = new ActionReference(); r.putClass(cTID("AdjL"));
    d.putReference(cTID("null"), r);
    var l = new ActionDescriptor();
    l.putObject(cTID("Type"), typeID, typeDesc);
    d.putObject(cTID("Usng"), cTID("AdjL"), l);
    executeAction(cTID("Mk  "), d, DialogModes.NO);
}
function setAdjLayer(typeID, desc) {
    var d = new ActionDescriptor();
    var r = new ActionReference(); r.putEnumerated(cTID("AdjL"), cTID("Ordn"), cTID("Trgt"));
    d.putReference(cTID("null"), r);
    d.putObject(cTID("T   "), typeID, desc);
    executeAction(cTID("setd"), d, DialogModes.NO);
}
function finishAdj(doc, name, blend, opacity) {
    var L = doc.activeLayer;
    L.name = name;
    if (blend) L.blendMode = blend;
    if (opacity != undefined) L.opacity = opacity;
    return L;
}

/* channels: { c:[[x,y]...], r:[...], g:[...], b:[...] } */
function addCurves(doc, name, channels, blend, opacity) {
    var t = new ActionDescriptor();
    try { t.putEnumerated(sTID("presetKind"), sTID("presetKindType"), sTID("presetKindDefault")); } catch (e) {}
    makeAdjLayer(cTID("Crvs"), t);
    var cv = new ActionDescriptor();
    try { cv.putEnumerated(sTID("presetKind"), sTID("presetKindType"), sTID("presetKindCustom")); } catch (e) {}
    var adjs = new ActionList();
    var keys = { c: "Cmps", r: "Rd  ", g: "Grn ", b: "Bl  " };
    for (var k in keys) {
        if (!channels[k]) continue;
        var ch = new ActionDescriptor();
        var cr = new ActionReference(); cr.putEnumerated(cTID("Chnl"), cTID("Chnl"), cTID(keys[k]));
        ch.putReference(cTID("Chnl"), cr);
        var pts = new ActionList();
        for (var i = 0; i < channels[k].length; i++) {
            var p = new ActionDescriptor();
            p.putDouble(cTID("Hrzn"), channels[k][i][0]);
            p.putDouble(cTID("Vrtc"), channels[k][i][1]);
            pts.putObject(cTID("Pnt "), p);
        }
        ch.putList(cTID("Crv "), pts);
        adjs.putObject(cTID("CrvA"), ch);
    }
    cv.putList(cTID("Adjs"), adjs);
    setAdjLayer(cTID("Crvs"), cv);
    return finishAdj(doc, name, blend, opacity);
}

function addHueSat(doc, name, hue, sat, light, blend, opacity) {
    var t = new ActionDescriptor();
    try { t.putEnumerated(sTID("presetKind"), sTID("presetKindType"), sTID("presetKindDefault")); } catch (e) {}
    t.putBoolean(cTID("Clrz"), false);
    makeAdjLayer(cTID("HStr"), t);
    var hs = new ActionDescriptor();
    try { hs.putEnumerated(sTID("presetKind"), sTID("presetKindType"), sTID("presetKindCustom")); } catch (e) {}
    var list = new ActionList();
    var a = new ActionDescriptor();
    a.putInteger(cTID("H   "), hue);
    a.putInteger(cTID("Strt"), sat);
    a.putInteger(cTID("Lght"), light);
    list.putObject(cTID("Hst2"), a);
    hs.putList(cTID("Adjs"), list);
    setAdjLayer(cTID("HStr"), hs);
    return finishAdj(doc, name, blend, opacity);
}

function cbDesc(sh, md, hl) {
    var d = new ActionDescriptor();
    var names = ["ShdL", "MdtL", "HghL"], vals = [sh, md, hl];
    for (var i = 0; i < 3; i++) {
        var l = new ActionList();
        for (var j = 0; j < 3; j++) l.putInteger(vals[i][j]);
        d.putList(cTID(names[i]), l);
    }
    d.putBoolean(cTID("PrsL"), true);
    return d;
}
function addColorBalance(doc, name, sh, md, hl, blend, opacity) {
    makeAdjLayer(cTID("ClrB"), cbDesc([0, 0, 0], [0, 0, 0], [0, 0, 0]));
    setAdjLayer(cTID("ClrB"), cbDesc(sh, md, hl));
    return finishAdj(doc, name, blend, opacity);
}

/* stops: [[ [r,g,b], location0to1 ], ...] */
function addGradientMap(doc, name, stops, blend, opacity) {
    var gm = new ActionDescriptor();
    var grad = new ActionDescriptor();
    grad.putString(cTID("Nm  "), "Razor Grit Map");
    grad.putEnumerated(cTID("GrdF"), cTID("GrdF"), cTID("CstS"));
    grad.putDouble(cTID("Intr"), 4096);
    var clrs = new ActionList();
    for (var i = 0; i < stops.length; i++) {
        var st = new ActionDescriptor();
        st.putObject(cTID("Clr "), cTID("RGBC"), rgbDesc(stops[i][0]));
        st.putEnumerated(cTID("Type"), cTID("Clry"), cTID("UsrS"));
        st.putInteger(cTID("Lctn"), Math.round(stops[i][1] * 4096));
        st.putInteger(cTID("Mdpn"), 50);
        clrs.putObject(cTID("Clrt"), st);
    }
    grad.putList(cTID("Clrs"), clrs);
    var trns = new ActionList();
    var locs = [0, 4096];
    for (var k = 0; k < 2; k++) {
        var t = new ActionDescriptor();
        t.putUnitDouble(cTID("Opct"), cTID("#Prc"), 100);
        t.putInteger(cTID("Lctn"), locs[k]);
        t.putInteger(cTID("Mdpn"), 50);
        trns.putObject(cTID("TrnS"), t);
    }
    grad.putList(cTID("Trns"), trns);
    gm.putObject(cTID("Grad"), cTID("Grdn"), grad);
    makeAdjLayer(cTID("GdMp"), gm);
    return finishAdj(doc, name, blend, opacity);
}

function addSolidFill(doc, name, rgb, blend, opacity) {
    var d = new ActionDescriptor();
    var r = new ActionReference(); r.putClass(sTID("contentLayer"));
    d.putReference(cTID("null"), r);
    var l = new ActionDescriptor();
    var solid = new ActionDescriptor();
    solid.putObject(cTID("Clr "), cTID("RGBC"), rgbDesc(rgb));
    l.putObject(cTID("Type"), sTID("solidColorLayer"), solid);
    d.putObject(cTID("Usng"), sTID("contentLayer"), l);
    executeAction(cTID("Mk  "), d, DialogModes.NO);
    return finishAdj(doc, name, blend, opacity);
}

/* =====================================================================
   TYPE  \u2014 create / grunge / neon
   ===================================================================== */
function tCreate(doc, s) {
    var l = doc.artLayers.add();
    l.kind = LayerKind.TEXT;
    var t = l.textItem;
    t.contents = String(s.text).replace(/\|/g, "\r");
    try { t.font = s.font; } catch (e) {}
    t.size = s.size;
    t.color = hexColor(s.color);
    t.tracking = s.tracking;
    t.justification = Justification.CENTER;
    if (s.caps) t.capitalization = TextCase.ALLCAPS;
    t.position = [W(doc) / 2, H(doc) / 2 + s.size * 0.35];
    l.name = "TYPE // " + String(s.text).replace(/\|/g, " ").substr(0, 28);
    var f = existingFinish(doc);
    if (f) l.move(f, ElementPlacement.PLACEAFTER);
    doc.activeLayer = l;
}

function tGrunge(doc, s) {
    var src = requireLayer(doc);
    var d = src.duplicate(src, ElementPlacement.PLACEBEFORE);
    d.name = src.name.replace(/ \(editable\)$/, "") + " // GRIT";
    d.visible = true;
    doc.activeLayer = d;
    rasterizeIfNeeded(d);
    if (!/\(editable\)$/.test(src.name)) src.name = src.name + " (editable)";
    src.visible = false;

    // 1 \u2014 chewed, rough edges
    if (s.rough > 0) d.applyRipple(Math.round(s.rough * 3), RippleSize.SMALL);

    // 2 \u2014 inner print texture
    if (s.texture > 0) {
        d.transparentPixelsLocked = true;
        d.applyAddNoise(clamp(s.texture * 0.7, 1, 400), NoiseDistribution.UNIFORM, true);
        d.transparentPixelsLocked = false;
    }

    // 3 \u2014 eroded / worn-out ink (non-destructive mask you can paint on)
    if (s.erosion > 0) {
        setBW();
        addRevealMask();
        d.applyClouds();
        d.applyAddNoise(clamp(20 + s.erosion * 0.8, 1, 400), NoiseDistribution.GAUSSIAN, true);
        d.applyMedianNoise(1);
        var lo = Math.round(clamp(s.erosion * 1.3, 1, 200));
        d.adjustLevels(lo, Math.min(255, lo + 35), 1.0, 0, 255);
        targetRGB();
    }
}

function tNeon(doc, s) {
    var src = requireLayer(doc);
    var col = hexColor(s.glowColor);
    var passes = [[s.glowRad * 3, 55, "Neon Haze"], [s.glowRad, 90, "Neon Glow"], [Math.max(1, s.glowRad * 0.25), 100, "Neon Core"]];
    var grp = groupBelow(doc, src, "TYPE // NEON " + String(s.glowColor).toUpperCase());
    for (var i = 0; i < passes.length; i++) {
        var g = src.duplicate(grp, ElementPlacement.PLACEATBEGINNING);
        g.visible = true;
        g.name = passes[i][2];
        doc.activeLayer = g;
        rasterizeIfNeeded(g);
        g.transparentPixelsLocked = true;
        fillAll(doc, col);
        g.transparentPixelsLocked = false;
        g.applyGaussianBlur(clamp(passes[i][0], 0.5, 250));
        g.blendMode = BlendMode.SCREEN;
        g.opacity = passes[i][1];
    }
    doc.activeLayer = src;
}

/* =====================================================================
   KINETIC
   ===================================================================== */
function kEcho(doc, s) {
    var src = requireLayer(doc);
    var n = Math.round(s.echoCount);
    var grp = groupBelow(doc, src, "KINETIC // ECHO x" + n);
    var col = hexColor(s.color);
    try { if (src.kind == LayerKind.TEXT) col = src.textItem.color; } catch (e) {}
    if (s.echoTintOn && s.echoTint) col = hexColor(s.echoTint);
    for (var i = 1; i <= n; i++) {
        var d = src.duplicate(grp, ElementPlacement.PLACEATEND);
        d.visible = true;
        d.name = "Echo " + i;
        doc.activeLayer = d;
        if (s.echoScale) {
            var sc = clamp(100 - s.echoScale * i, 5, 400);
            d.resize(sc, sc, AnchorPosition.MIDDLECENTER);
        }
        if (s.echoRot) d.rotate(s.echoRot * i, AnchorPosition.MIDDLECENTER);
        d.translate(s.echoX * i, s.echoY * i);
        var op = clamp(100 - (s.echoFade / n) * i, 1, 100);
        d.opacity = op;
        if (s.echoOutline) {
            loadTransparency();
            var o = doc.artLayers.add();
            o.move(d, ElementPlacement.PLACEBEFORE);
            doc.activeLayer = o;
            doc.selection.stroke(col, clamp(Math.round(s.outlineW), 1, 250), StrokeLocation.CENTER, ColorBlendMode.NORMAL, 100, false);
            doc.selection.deselect();
            o.opacity = op;
            o.name = "Echo Outline " + i;
            d.remove();
        } else if (s.echoTintOn) {
            rasterizeIfNeeded(d);
            doc.activeLayer = d;
            doc.selection.selectAll();
            doc.selection.fill(hexColor(s.echoTint), ColorBlendMode.NORMAL, 100, true);
            doc.selection.deselect();
        }
    }
    doc.activeLayer = src;
}

function kSmear(doc, s) {
    var src = requireLayer(doc);
    var a = s.smearAngle * Math.PI / 180;
    var grp = groupBelow(doc, src, "KINETIC // MOTION SMEAR");
    var passes = [[s.smearDist, 85, "Smear"], [s.smearDist * 2.2, 55, "Smear Trail"]];
    for (var i = 0; i < passes.length; i++) {
        var d = src.duplicate(grp, ElementPlacement.PLACEATEND);
        d.visible = true;
        d.name = passes[i][2];
        doc.activeLayer = d;
        rasterizeIfNeeded(d);
        var dist = clamp(Math.round(passes[i][0]), 1, 999);
        d.applyMotionBlur(s.smearAngle, dist);
        // push the trail behind the letters so it reads as movement
        d.translate(-Math.cos(a) * dist * 0.5, Math.sin(a) * dist * 0.5);
        d.opacity = passes[i][1];
    }
    doc.activeLayer = src;
}

function kWarp(doc, s) {
    var src = requireLayer(doc);
    if (src.kind == LayerKind.TEXT) {
        var ti = src.textItem;
        ti.warpStyle = WarpStyle[RG.WARPS[s.warpStyle][1]];
        ti.warpDirection = Direction.HORIZONTAL;
        ti.warpBend = clamp(s.warpBend, -100, 100);
        ti.warpHorizontalDistortion = 0;
        ti.warpVerticalDistortion = 0;
    } else {
        var d = src.duplicate(src, ElementPlacement.PLACEBEFORE);
        d.name = src.name + " // WAVE";
        d.visible = true;
        doc.activeLayer = d;
        rasterizeIfNeeded(d);
        src.visible = false;
        var amp = Math.max(2, Math.abs(Math.round(s.warpBend)));
        d.applyWave(1, 120, 360, 1, amp, 100, 100, WaveType.SINE, UndefinedAreas.REPEATEDGEPIXELS, Math.floor(Math.random() * 9999));
    }
}

function kRGB(doc, s) {
    var src = requireLayer(doc);
    var off = s.rgbOffset;
    var grp = groupAbove(doc, src, "KINETIC // RGB SPLIT");
    var defs = [["red", -off, -off * 0.15], ["green", 0, 0], ["blue", off, off * 0.15]];
    for (var i = 0; i < defs.length; i++) {
        var d = src.duplicate(grp, ElementPlacement.PLACEATEND);
        d.visible = true;
        d.name = "Split " + defs[i][0].toUpperCase();
        splitChannel(doc, d, defs[i][0]);
        d.translate(defs[i][1], defs[i][2]);
    }
    src.visible = false;
    doc.activeLayer = grp;
}

function kSlice(doc, s) {
    var src = requireLayer(doc);
    var d = src.duplicate(src, ElementPlacement.PLACEBEFORE);
    d.name = src.name + " // SLICE GLITCH";
    d.visible = true;
    doc.activeLayer = d;
    rasterizeIfNeeded(d);
    src.visible = false;
    var b = d.bounds;
    var top = b[1].as("px"), bottom = b[3].as("px"), w = W(doc);
    var span = Math.max(4, bottom - top);
    for (var i = 0; i < s.slices; i++) {
        var y = top + Math.random() * span;
        var hh = 2 + Math.random() * Math.max(4, span / 9);
        var dx = Math.round((Math.random() * 2 - 1) * s.sliceShift);
        if (!dx) continue;
        doc.selection.select([[0, y], [w, y], [w, y + hh], [0, y + hh]]);
        try { doc.selection.translate(dx, 0); } catch (e) {}
    }
    doc.selection.deselect();
}

function kZoom(doc, s) {
    var src = requireLayer(doc);
    var grp = groupBelow(doc, src, "KINETIC // ZOOM BURST");
    var passes = [[s.zoom, 80], [Math.min(100, s.zoom * 1.8), 50]];
    for (var i = 0; i < passes.length; i++) {
        var d = src.duplicate(grp, ElementPlacement.PLACEATEND);
        d.visible = true;
        d.name = "Zoom " + (i + 1);
        doc.activeLayer = d;
        rasterizeIfNeeded(d);
        d.applyRadialBlur(clamp(Math.round(passes[i][0]), 1, 100), RadialBlurMethod.ZOOM, RadialBlurBest.GOOD);
        d.opacity = passes[i][1];
    }
    doc.activeLayer = src;
}

/* =====================================================================
   FINISH \u2014 overlays for the final touch
   ===================================================================== */
function fGrain(doc, s) {
    topActive(doc);
    var l = newLayer(doc, "FINISH // Film Grain");
    fillAll(doc, rgbColor(128, 128, 128));
    l.applyAddNoise(clamp(s.grainAmt, 1, 400), NoiseDistribution.GAUSSIAN, !s.grainColor);
    if (s.grainSize > 0) {
        l.applyGaussianBlur(clamp(s.grainSize * 0.6 * SF(doc), 0.1, 250));
        l.adjustLevels(95, 160, 1.0, 0, 255);
    }
    l.blendMode = BlendMode.OVERLAY;
    l.opacity = s.grainOp;
    toFinish(doc, l);
}

function fGlow(doc, s) {
    topActive(doc);
    var r = clamp(s.glowRadius * SF(doc), 1, 250);
    var l = stampVisible(doc, "FINISH // Glow");
    l.adjustLevels(clamp(Math.round(s.glowThr), 0, 253), 255, 1.0, 0, 255);
    var l2 = l.duplicate();
    l.applyGaussianBlur(r);
    l.blendMode = BlendMode.SCREEN;
    l.opacity = s.glowInt;
    l2.name = "FINISH // Bloom";
    l2.applyGaussianBlur(clamp(r * 3, 1, 250));
    l2.blendMode = BlendMode.SCREEN;
    l2.opacity = clamp(s.glowInt * 0.6, 0, 100);
    toFinish(doc, l);
    toFinish(doc, l2);
}

function fVignette(doc, s) {
    topActive(doc);
    var w = W(doc), h = H(doc);
    var l = newLayer(doc, "FINISH // Vignette");
    var m = (s.vigAmt / 100) * Math.min(w, h) * 0.12;
    selectEllipse(m - w * 0.08, m - h * 0.08, w - m + w * 0.08, h - m + h * 0.08);
    doc.selection.invert();
    doc.selection.fill(rgbColor(0, 0, 0));
    doc.selection.deselect();
    var blur = clamp((s.vigSoft / 100) * Math.min(w, h) * 0.12, 1, 250);
    l.applyGaussianBlur(blur);
    if (s.vigSoft > 50) l.applyGaussianBlur(blur);
    l.blendMode = BlendMode.MULTIPLY;
    l.opacity = clamp(s.vigAmt + 20, 0, 100);
    toFinish(doc, l);
}

function fLeak(doc, s) {
    topActive(doc);
    var w = W(doc), h = H(doc);
    var st = RG.LEAKS[s.leakStyle];
    var corner = s.leakCorner == 4 ? Math.floor(Math.random() * 4) : s.leakCorner;
    var cx = (corner % 2 == 0) ? 0 : w;
    var cy = (corner < 2) ? 0 : h;
    var R = Math.min(w, h) * 0.55;
    var l = newLayer(doc, "FINISH // Light Leak (" + st[0] + ")");
    selectEllipse(cx - R, cy - R, cx + R, cy + R);
    doc.selection.fill(rgbColor(st[1][0], st[1][1], st[1][2]));
    var R2 = R * 0.45;
    var ix = cx == 0 ? R2 * 0.3 : -R2 * 0.3, iy = cy == 0 ? R2 * 0.3 : -R2 * 0.3;
    selectEllipse(cx + ix - R2, cy + iy - R2, cx + ix + R2, cy + iy + R2);
    doc.selection.fill(rgbColor(st[2][0], st[2][1], st[2][2]));
    // diagonal streak
    var sx = cx == 0 ? 1 : -1, sy = cy == 0 ? 1 : -1;
    var L = Math.min(w, h) * 0.9, T = Math.min(w, h) * 0.06;
    doc.selection.select([[cx, cy], [cx + sx * L, cy + sy * (L * 0.55)], [cx + sx * L, cy + sy * (L * 0.55 + T)], [cx, cy + sy * T * 3]]);
    doc.selection.fill(rgbColor(st[2][0], st[2][1], st[2][2]), ColorBlendMode.NORMAL, 45);
    doc.selection.deselect();
    var blur = clamp(R * 0.3, 2, 250);
    l.applyGaussianBlur(blur);
    l.applyGaussianBlur(blur);
    l.blendMode = BlendMode.SCREEN;
    l.opacity = s.leakOp;
    toFinish(doc, l);
}

function fDust(doc, s) {
    topActive(doc);
    var h = H(doc);
    // specks
    var l = newLayer(doc, "FINISH // Dust");
    fillAll(doc, rgbColor(0, 0, 0));
    l.applyAddNoise(clamp(30 + s.dustAmt * 0.7, 1, 400), NoiseDistribution.GAUSSIAN, true);
    var lo = Math.round(clamp(252 - s.dustAmt * 0.35, 200, 253));
    l.adjustLevels(lo, 255, 1.0, 0, 255);
    l.applyGaussianBlur(clamp(0.5 * SF(doc) + 0.2, 0.1, 5));
    l.adjustLevels(0, 140, 1.0, 0, 255);
    l.blendMode = BlendMode.SCREEN;
    l.opacity = 85;
    // scratches
    var sc = newLayer(doc, "FINISH // Scratches");
    fillAll(doc, rgbColor(0, 0, 0));
    sc.applyAddNoise(60, NoiseDistribution.GAUSSIAN, true);
    sc.adjustLevels(253, 255, 1.0, 0, 255);
    sc.applyMotionBlur(90, clamp(Math.round(h * 0.18), 10, 999));
    sc.adjustLevels(0, clamp(Math.round(40 - s.dustAmt * 0.2), 4, 60), 1.0, 0, 255);
    sc.blendMode = BlendMode.SCREEN;
    sc.opacity = clamp(30 + s.dustAmt * 0.5, 0, 100);
    toFinish(doc, l);
    toFinish(doc, sc);
}

function fVHS(doc, s) {
    topActive(doc);
    var l = newLayer(doc, "FINISH // VHS Lines");
    fillAll(doc, rgbColor(128, 128, 128));
    l.applyAddNoise(60, NoiseDistribution.GAUSSIAN, true);
    l.applyMotionBlur(0, clamp(Math.round(W(doc) * 0.3), 10, 999));
    l.adjustLevels(112, 144, 1.0, 0, 255);
    l.blendMode = BlendMode.OVERLAY;
    l.opacity = s.vhsOp;
    toFinish(doc, l);
}

function fCA(doc, s) {
    topActive(doc);
    var base = stampVisible(doc, "CA Base");
    var k = s.ca * 0.12;
    var r = base.duplicate(); r.name = "CA Red";
    splitChannel(doc, r, "red");
    r.resize(100 + k, 100 + k, AnchorPosition.MIDDLECENTER);
    var b = base.duplicate(); b.name = "CA Blue";
    splitChannel(doc, b, "blue");
    b.resize(100 - k, 100 - k, AnchorPosition.MIDDLECENTER);
    var g = doc.layerSets.add();
    g.name = "CA";
    g.move(base, ElementPlacement.PLACEBEFORE);
    b.move(g, ElementPlacement.PLACEATEND);
    r.move(g, ElementPlacement.PLACEATEND);
    base.move(g, ElementPlacement.PLACEATEND);
    var m;
    try { m = g.merge(); m.name = "FINISH // Chromatic Aberration"; toFinish(doc, m); }
    catch (e) { g.name = "FINISH // Chromatic Aberration"; toFinish(doc, g); }
}

function fSharpen(doc, s) {
    topActive(doc);
    var l = stampVisible(doc, "FINISH // Crisp (High Pass)");
    l.applyHighPass(clamp(s.sharpen * SF(doc), 0.1, 250));
    l.desaturate();
    l.blendMode = BlendMode.OVERLAY;
    l.opacity = 70;
    toFinish(doc, l);
}

function fTexture(doc, s) {
    topActive(doc);
    var l = newLayer(doc, "FINISH // Grunge Texture");
    setBW();
    fillAll(doc, rgbColor(128, 128, 128));
    l.applyClouds();
    l.applyDifferenceClouds();
    l.applyAddNoise(12, NoiseDistribution.UNIFORM, true);
    l.adjustLevels(0, 255, 1.0, 80, 175);
    l.blendMode = BlendMode.OVERLAY;
    l.opacity = s.texOp;
    toFinish(doc, l);
}


/* =====================================================================
   EXTRA ADJUSTMENT LAYERS
   ===================================================================== */
function addVibrance(doc, name, vib, sat, blend, opacity) {
    var t = new ActionDescriptor();
    t.putInteger(sTID("vibrance"), vib || 0);
    t.putInteger(cTID("Strt"), sat || 0);
    makeAdjLayer(sTID("vibrance"), t);
    return finishAdj(doc, name, blend, opacity);
}
function addThreshold(doc, name, level, blend, opacity) {
    var t = new ActionDescriptor();
    t.putInteger(cTID("Lvl "), level || 128);
    makeAdjLayer(cTID("Thrs"), t);
    return finishAdj(doc, name, blend, opacity);
}
function addPosterize(doc, name, levels, blend, opacity) {
    var t = new ActionDescriptor();
    t.putInteger(cTID("Lvls"), levels || 6);
    makeAdjLayer(cTID("Pstr"), t);
    return finishAdj(doc, name, blend, opacity);
}

function blendOf(name) {
    if (!name) return null;
    var m = {
        normal: BlendMode.NORMAL, screen: BlendMode.SCREEN, overlay: BlendMode.OVERLAY, softLight: BlendMode.SOFTLIGHT,
        hardLight: BlendMode.HARDLIGHT, multiply: BlendMode.MULTIPLY, color: BlendMode.COLORBLEND, luminosity: BlendMode.LUMINOSITY
    };
    return m[name] || null;
}

/* build one adjustment layer from a grade spec (same format as the 2.1 panel) */
function buildAdj(doc, sp) {
    var b = blendOf(sp.blend), op = sp.op;
    var z = [0, 0, 0];
    switch (sp.t) {
        case "curves": return addCurves(doc, sp.name, { c: sp.c, r: sp.r, g: sp.g, b: sp.b }, b, op);
        case "hs": return addHueSat(doc, sp.name, sp.h || 0, sp.s || 0, sp.l || 0, b, op);
        case "cb": return addColorBalance(doc, sp.name, sp.sh || z, sp.md || z, sp.hl || z, b, op);
        case "vib": return addVibrance(doc, sp.name, sp.v, sp.s, b, op);
        case "gm": return addGradientMap(doc, sp.name, sp.stops, b, op);
        case "thr": return addThreshold(doc, sp.name, sp.level, b, op);
        case "post": return addPosterize(doc, sp.name, sp.levels, b, op);
        case "solid": return addSolidFill(doc, sp.name, sp.color, b, op);
    }
    return null;
}

/* =====================================================================
   COLOR GRADE (data driven: 18 grades)
   ===================================================================== */
function fGrade(doc, s) {
    var name = s.grade;
    var spec = RG.GRADES[name];
    if (!spec) throw new Error("Unknown grade: " + name);
    var fg = finishGroup(doc);
    if (s.replacePrev !== false) removeNamed(fg, /^GRADE \/\//);
    var sub = fg.layerSets.add();
    sub.name = "GRADE // " + name;
    try { sub.move(fg, ElementPlacement.PLACEATBEGINNING); } catch (e) {}
    var made = [];
    for (var i = 0; i < spec.layers.length; i++) {
        doc.activeLayer = made.length ? made[made.length - 1] : sub;
        try { var L = buildAdj(doc, spec.layers[i]); if (L) made.push(L); } catch (e) {}
    }
    if (!made.length) { try { sub.remove(); } catch (e) {} throw new Error("Photoshop refused the grade layers."); }
    // adjustment layers may already have landed inside the group; only move the ones that didn't
    for (var j = made.length - 1; j >= 0; j--) {
        var inside = false;
        try { inside = made[j].parent == sub || made[j].parent.name == sub.name; } catch (e) {}
        if (!inside) { try { made[j].move(sub, ElementPlacement.PLACEATBEGINNING); } catch (e) {} }
    }
    sub.opacity = s.gradeInt;
    doc.activeLayer = sub;
}

/* =====================================================================
   HALATION + CLARITY
   ===================================================================== */
function fHalation(doc, s) {
    topActive(doc);
    var l = stampVisible(doc, "FINISH // Halation");
    l.adjustLevels(clamp(Math.round(s.glowThr + 20), 0, 253), 255, 1.0, 0, 255);
    l.applyGaussianBlur(clamp(s.halRadius * SF(doc), 1, 250));
    doc.selection.selectAll();
    doc.selection.fill(hexColor(s.halColor), ColorBlendMode.MULTIPLY, 100, false);
    doc.selection.deselect();
    l.blendMode = BlendMode.SCREEN;
    l.opacity = s.halOp;
    toFinish(doc, l);
}
function fClarity(doc, s) {
    topActive(doc);
    var l = stampVisible(doc, "FINISH // Clarity");
    l.applyHighPass(clamp(30 * SF(doc), 1, 250));
    l.desaturate();
    l.blendMode = BlendMode.SOFTLIGHT;
    l.opacity = s.clarity;
    toFinish(doc, l);
}

/* =====================================================================
   AUTO-FIT TYPE: type anything, it sizes and sets itself
   ===================================================================== */
function box(l, t, r, b) { return { l: l, t: t, r: r, b: b, w: r - l, h: b - t }; }
function lb(layer) {
    var b = null;
    try { b = layer.boundsNoEffects; } catch (e) {}
    if (!b) b = layer.bounds;
    return box(b[0].as("px"), b[1].as("px"), b[2].as("px"), b[3].as("px"));
}
function selectionBox(doc) {
    try {
        var b = doc.selection.bounds;
        var bx = box(b[0].as("px"), b[1].as("px"), b[2].as("px"), b[3].as("px"));
        return (bx.w > 2 && bx.h > 2) ? bx : null;
    } catch (e) { return null; }
}
function areaBox(doc, area, marginPct) {
    var w = W(doc), h = H(doc);
    var m = Math.min(w, h) * (clamp(marginPct, 0, 40) / 100);
    if (area == 1) {
        var sb = selectionBox(doc);
        if (!sb) throw new Error("Draw a marquee selection first (M), or pick another 'Fit into' area.");
        return sb;
    }
    var F = [[0, 0, 1, 1], null, [0, 0, 1, 1 / 3], [0, 1 / 3, 1, 2 / 3], [0, 2 / 3, 1, 1], [0, 0, 1, 0.5], [0, 0.5, 1, 1]][area] || [0, 0, 1, 1];
    return box(F[0] * w + m, F[1] * h + m, F[2] * w - m, F[3] * h - m);
}
function fracBox(doc, fr) { return box(fr[0] * W(doc), fr[1] * H(doc), fr[2] * W(doc), fr[3] * H(doc)); }
function splitLines(t) {
    var parts = String(t || "").split(/\r\n|\r|\n|\|/), out = [];
    for (var i = 0; i < parts.length; i++) { var x = trim(parts[i]); if (x) out.push(x); }
    return out;
}

function makeText(doc, txt, o) {
    var l = doc.artLayers.add();
    l.kind = LayerKind.TEXT;
    var t = l.textItem;
    t.contents = txt;
    try { t.font = o.font; } catch (e) {}
    var sz = o.sizePx || 200;
    t.size = sz;
    t.color = hexColor(o.color || "FFFFFF");
    t.tracking = Math.round(o.tracking || 0);
    t.justification = o.align == "left" ? Justification.LEFT : (o.align == "right" ? Justification.RIGHT : Justification.CENTER);
    if (o.caps) t.capitalization = TextCase.ALLCAPS;
    try { t.useAutoLeading = false; t.leading = sz * (o.leading || 0.95); } catch (e) {}
    t.position = [W(doc) / 2, H(doc) / 2];
    if (o.name) l.name = o.name;
    return l;
}

/* Photoshop caps type at 1296 pt: if a text layer can't grow far enough
   it's wrapped in a Smart Object (still editable) and scaled the rest of the way. */
function scaleBy(doc, l, fx, fy) {
    var b0 = lb(l);
    var ok = true;
    try { l.resize(fx * 100, fy * 100, AnchorPosition.MIDDLECENTER); } catch (e) { ok = false; }
    var b1 = lb(l);
    var gx = b1.w / b0.w, gy = b1.h / b0.h;
    if (!ok || Math.abs(gx / fx - 1) > 0.02 || Math.abs(gy / fy - 1) > 0.02) {
        var nm = l.name;
        doc.activeLayer = l;
        executeAction(sTID("newPlacedLayer"), undefined, DialogModes.NO);
        var so = doc.activeLayer;
        so.name = nm;
        so.resize((fx / gx) * 100, (fy / gy) * 100, AnchorPosition.MIDDLECENTER);
        return so;
    }
    return l;
}
function placeIn(l, bx, align, valign) {
    var b = lb(l);
    var dx = align == "left" ? bx.l - b.l : (align == "right" ? bx.r - b.r : (bx.l + bx.r) / 2 - (b.l + b.r) / 2);
    var dy = valign == "top" ? bx.t - b.t : (valign == "bottom" ? bx.b - b.b : (bx.t + bx.b) / 2 - (b.t + b.b) / 2);
    if (Math.abs(dx) > 0.01 || Math.abs(dy) > 0.01) l.translate(dx, dy);
}
function fitLayer(doc, l, bx, o) {
    var b = lb(l);
    if (b.w < 1 || b.h < 1) throw new Error("That layer is empty.");
    if (o.mode == "fill") l = scaleBy(doc, l, bx.w / b.w, bx.h / b.h);
    else { var f = Math.min(bx.w / b.w, bx.h / b.h); l = scaleBy(doc, l, f, f); }
    placeIn(l, bx, o.align, o.valign);
    return l;
}
function stackLayers(doc, layers, bx, o) {
    var gapF = clamp(o.gap == null ? 3 : o.gap, 0, 40) / 100, i, b, f;
    for (i = 0; i < layers.length; i++) { b = lb(layers[i]); f = bx.w / b.w; layers[i] = scaleBy(doc, layers[i], f, f); }
    var gap = bx.w * gapF;
    function total() { var t = 0; for (var k = 0; k < layers.length; k++) t += lb(layers[k]).h; return t + gap * (layers.length - 1); }
    var tot = total();
    if (tot > bx.h) {
        f = bx.h / tot;
        for (i = 0; i < layers.length; i++) layers[i] = scaleBy(doc, layers[i], f, f);
        gap *= f;
        tot = total();
    }
    var y = o.valign == "top" ? bx.t : (o.valign == "bottom" ? bx.b - tot : bx.t + (bx.h - tot) / 2);
    for (i = 0; i < layers.length; i++) {
        b = lb(layers[i]);
        var dx = o.align == "left" ? bx.l - b.l : (o.align == "right" ? bx.r - b.r : (bx.l + bx.r) / 2 - (b.l + b.r) / 2);
        layers[i].translate(dx, y - b.t);
        y += b.h + gap;
    }
    return layers;
}
function styleFrom(s, role) {
    return role == "title"
        ? { font: s.font, color: s.color, tracking: s.tracking, caps: s.caps }
        : { font: s.font2, color: s.color2, tracking: s.tracking2, caps: s.caps };
}
function withStyle(st, extra) { var o = {}, k; for (k in st) o[k] = st[k]; for (k in extra) o[k] = extra[k]; return o; }
function groupOf(doc, layers, name) {
    var g = doc.layerSets.add();
    g.name = name;
    g.move(layers[0], ElementPlacement.PLACEBEFORE);
    for (var i = 0; i < layers.length; i++) layers[i].move(g, ElementPlacement.PLACEATEND);
    return g;
}
function setText(doc, text, bx, o, style, name) {
    var lines = splitLines(text);
    if (!lines.length) throw new Error("Type something first.");
    if (o.mode == "stack") {
        var made = [];
        for (var i = 0; i < lines.length; i++) made.push(makeText(doc, lines[i], withStyle(style, { sizePx: 200, align: o.align, name: lines[i] })));
        made = stackLayers(doc, made, bx, o);
        return groupOf(doc, made, name);
    }
    var l = makeText(doc, lines.join("\r"), withStyle(style, { sizePx: 200, align: o.align, name: name }));
    if (o.rotate) l.rotate(o.rotate, AnchorPosition.MIDDLECENTER);
    return fitLayer(doc, l, bx, o);
}
function keepUnderFinish(doc, l) {
    var f = existingFinish(doc);
    if (f && l) l.move(f, ElementPlacement.PLACEAFTER);
}
var MODE_KEYS = ["stack", "fit", "fill"], ALIGN_KEYS = ["left", "center", "right"], VALIGN_KEYS = ["top", "middle", "bottom"];
function fitOpts(s) {
    return { mode: MODE_KEYS[s.fitMode], align: ALIGN_KEYS[s.fitAlign], valign: VALIGN_KEYS[s.fitVAlign], gap: s.fitGap, rotate: s.fitVertical ? -90 : 0 };
}

function tAutoFit(doc, s) {
    var bx = areaBox(doc, s.fitArea, s.fitMargin);
    try { doc.selection.deselect(); } catch (e) {}
    var name = "AUTO-FIT // " + splitLines(s.fitText).join(" ").substr(0, 30);
    var out = setText(doc, s.fitText, bx, fitOpts(s), styleFrom(s, "title"), name);
    keepUnderFinish(doc, out);
    doc.activeLayer = out;
}

/* re-fit the selected text layer / AUTO-FIT group into the chosen area */
function tRefit(doc, s) {
    var l = doc.activeLayer;
    var bx = areaBox(doc, s.fitArea, s.fitMargin);
    try { doc.selection.deselect(); } catch (e) {}
    var o = fitOpts(s);
    if (l.typename == "LayerSet") {
        var kids = [];
        for (var i = 0; i < l.artLayers.length; i++) {
            var k = l.artLayers[i];
            if (k.kind == LayerKind.TEXT || k.kind == LayerKind.SMARTOBJECT) kids.push(k);
        }
        if (!kids.length) throw new Error("That group has no text layers.");
        kids.sort(function (a, b) { return lb(a).t - lb(b).t; });
        stackLayers(doc, kids, bx, o);
        return;
    }
    if (l.isBackgroundLayer) throw new Error("Select a text layer or an AUTO-FIT group.");
    if (o.mode == "stack") o.mode = "fit";
    fitLayer(doc, l, bx, o);
}

/* =====================================================================
   SMART LAYOUT: artist + title + credit in one click
   ===================================================================== */
var LAY_COLORS = { dark: "0A0A0A", paper: "F1EBDD" };
var ROLE_NAME = { title: "TITLE", artist: "ARTIST", sub: "CREDIT", extra: "EXTRA" };
function layColor(s, c, role) {
    c = c || (role == "title" ? "main" : "other");
    if (c == "main") return s.color;
    if (c == "other") return s.color2;
    if (c == "accent") return s.layAccent || "E8282B";
    return LAY_COLORS[c] || c;
}
/* layer-effect stroke via Action Manager (outside, solid color) */
function strokeFX(l, w, hexc) {
    var st = new ActionDescriptor();
    st.putBoolean(cTID("enab"), true);
    st.putEnumerated(cTID("Styl"), cTID("FStl"), cTID("OutF"));
    st.putEnumerated(cTID("PntT"), cTID("FrFl"), cTID("SClr"));
    st.putEnumerated(cTID("Md  "), cTID("BlnM"), cTID("Nrml"));
    st.putUnitDouble(cTID("Opct"), cTID("#Prc"), 100);
    st.putUnitDouble(cTID("Sz  "), cTID("#Pxl"), Math.max(1, Math.round(w)));
    st.putObject(cTID("Clr "), cTID("RGBC"), rgbDesc(hexToRgb(hexc)));
    var fx = new ActionDescriptor();
    fx.putUnitDouble(cTID("Scl "), cTID("#Prc"), 100);
    fx.putObject(cTID("FrFX"), cTID("FrFX"), st);
    var d = new ActionDescriptor();
    var r = new ActionReference();
    r.putProperty(cTID("Prpr"), cTID("Lefx"));
    r.putEnumerated(cTID("Lyr "), cTID("Ordn"), cTID("Trgt"));
    d.putReference(cTID("null"), r);
    d.putObject(cTID("T   "), cTID("Lefx"), fx);
    executeAction(cTID("setd"), d, DialogModes.NO);
}
function outlineLayer(doc, l, w, hexc) {
    var list = [];
    if (l.typename == "LayerSet") { for (var i = 0; i < l.artLayers.length; i++) list.push(l.artLayers[i]); }
    else list.push(l);
    for (var j = 0; j < list.length; j++) {
        doc.activeLayer = list[j];
        strokeFX(list[j], w * SF(doc), hexc);
        list[j].fillOpacity = 0;
    }
}
function rectSel(doc, bx) { doc.selection.select([[bx.l, bx.t], [bx.r, bx.t], [bx.r, bx.b], [bx.l, bx.b]]); }
function layRect(doc, bx, hexc, op, name) {
    var l = newLayer(doc, name);
    rectSel(doc, bx);
    doc.selection.fill(hexColor(hexc));
    doc.selection.deselect();
    l.opacity = op == null ? 100 : op;
    return l;
}
function layFrame(doc, bx, w, hexc, name) {
    var l = newLayer(doc, name);
    var k = Math.max(1, w * SF(doc));
    rectSel(doc, box(bx.l + k / 2, bx.t + k / 2, bx.r - k / 2, bx.b - k / 2));
    doc.selection.stroke(hexColor(hexc), Math.round(k), StrokeLocation.CENTER, ColorBlendMode.NORMAL, 100, false);
    doc.selection.deselect();
    return l;
}
function layText(doc, s, it, txt, bx, name, outline) {
    var st = styleFrom(s, it.role == "title" ? "title" : "other");
    st.color = layColor(s, it.color, it.role);
    if (it.tracking != null) st.tracking = it.tracking;
    var o = { mode: it.mode, align: it.align || "center", valign: it.valign || "middle", gap: s.fitGap, rotate: it.rotate || 0 };
    var l = setText(doc, txt, bx, o, st, name);
    if (it.flip) l.resize(100, -100, AnchorPosition.MIDDLECENTER);
    if (outline) outlineLayer(doc, l, outline, st.color);
    if (it.op != null) l.opacity = it.op;
    if (it.grit && s.layGrit > 0) distressMask(doc, l, Math.round(it.grit * s.layGrit / 50));
    if (!it.tape) return [l];
    var b = lb(l), px = b.h * 0.32, py = b.h * 0.2;
    var tape = layRect(doc, box(b.l - px, b.t - py, b.r + px, b.b + py), layColor(s, it.tape), null, "TAPE // " + it.tape);
    tape.move(l, ElementPlacement.PLACEAFTER);
    return [tape, l];
}
function pushAll(a, b) { for (var i = 0; i < b.length; i++) a.push(b[i]); }
/* labels that sit on the title's real edges (above-left, above-right, below...) */
function anchorBox(doc, T, an) {
    var h = T.h * (an.h || 0.09), g = T.h * (an.gap == null ? 0.05 : an.gap), w = T.w * (an.w || 0.62);
    var top = /^t/.test(an.pos) ? T.t - g - h : T.b + g;
    var l = /l$/.test(an.pos) ? T.l : (/r$/.test(an.pos) ? T.r - w : T.l + (T.w - w) / 2);
    return box(l, top, l + w, top + h);
}
/* Type size: shrink a text box toward the side it is aligned to */
function scaleBox(bx, it, k) {
    if (k >= 0.999) return bx;
    var w = bx.w * k, h = bx.h * k;
    var l = it.align == "left" ? bx.l : (it.align == "right" ? bx.r - w : bx.l + (bx.w - w) / 2);
    var t = it.valign == "top" ? bx.t : (it.valign == "bottom" ? bx.b - h : bx.t + (bx.h - h) / 2);
    return box(l, t, l + w, t + h);
}
function isPhoto(l) {
    return l && l.typename == "ArtLayer" && l.kind != LayerKind.TEXT && l.visible && !/^(LAYOUT|TITLE|ARTIST|CREDIT|EXTRA|SHAPE|SUBJECT|old subject|RAZOR)/.test(l.name);
}
/* the selected layer if it is a photo, else the top-most photo-like layer */
function pickPhoto(doc) {
    if (isPhoto(doc.activeLayer)) return doc.activeLayer;
    for (var i = 0; i < doc.layers.length; i++) if (isPhoto(doc.layers[i])) return doc.layers[i];
    return null;
}
function layHasBehind(lay) { for (var i = 0; i < lay.items.length; i++) if (lay.items[i].behind) return true; return false; }
function tLayout(doc, s) {
    var lay = RG.LAYOUTS[s.layout] || RG.LAYOUTS[0];
    var k = clamp((Number(s.layScale) || 80) / 100, 0.4, 1.3);
    var texts = { artist: s.layArtist, title: s.layTitle, sub: s.laySub, extra: s.layExtra };
    if (!splitLines(texts.title).length) throw new Error("Type a title first.");
    if (s.layReplace !== false) removeNamed(doc, /^LAYOUT \/\//);
    var subject = s.layBehind !== false ? findSubject(doc) : null;
    /* remove background: cut the subject out first so the title never covers it */
    if (!subject && s.layBehind !== false && s.layCutout !== false && layHasBehind(lay)) {
        var photo = pickPhoto(doc);
        if (photo) { try { doc.activeLayer = photo; fSubject(doc, s); subject = findSubject(doc); } catch (e) {} }
    }
    var front = [], back = [], T = null;
    for (var i = 0; i < lay.items.length; i++) {
        var it = lay.items[i];
        var dest = (it.behind && subject) ? back : front;
        var bx;
        if (it.anchor) {
            if (!T) continue;
            var an = it.anchor;
            if (!it.shape) an = withStyle(an, { h: (an.h || 0.09) * k, w: (an.w || 0.62) * k });
            var ab = anchorBox(doc, T, an);
            bx = ab;
            it = withStyle(it, { align: /l$/.test(it.anchor.pos) ? "left" : (/r$/.test(it.anchor.pos) ? "right" : "center"), valign: /^t/.test(it.anchor.pos) ? "bottom" : "top" });
        } else bx = fracBox(doc, it.box);
        if (!it.shape && !it.anchor) bx = scaleBox(bx, it, k);
        if (it.shape == "rect") { dest.push(layRect(doc, bx, layColor(s, it.color), it.op, "SHAPE // " + (it.color || "bar"))); continue; }
        if (it.shape == "frame") { dest.push(layFrame(doc, bx, it.w || 8, layColor(s, it.color), "SHAPE // frame")); continue; }
        var t = texts[it.role];
        if (!splitLines(t).length) continue;
        if (it.line) t = splitLines(t).join(" ");
        var nm = ROLE_NAME[it.role] + " // " + splitLines(t).join(" ").substr(0, 24);
        var made = [];
        if (it.repeat) {
            var n = it.repeat, rh = bx.h / n, pad = rh * 0.04;
            for (var k = 0; k < n; k++) {
                var rb = box(bx.l, bx.t + k * rh + pad, bx.r, bx.t + (k + 1) * rh - pad);
                var solid = (k == it.solid);
                pushAll(made, layText(doc, s, it, t, rb, nm + (solid ? "" : " (outline " + (k + 1) + ")"), solid ? 0 : it.outline));
            }
        } else pushAll(made, layText(doc, s, it, t, bx, nm, it.outline || 0));
        if (it.role == "title" && !T && made.length) {
            var tl = made[made.length - 1];
            T = it.repeat ? bx : lb(tl);
        }
        pushAll(dest, made);
    }
    var g = null, gb = null;
    if (back.length) {
        gb = groupOf(doc, back, "LAYOUT // " + lay.name + " (behind subject)");
        gb.move(subject, ElementPlacement.PLACEAFTER);
    }
    if (front.length) {
        g = groupOf(doc, front, "LAYOUT // " + lay.name);
        keepUnderFinish(doc, g);
    }
    doc.activeLayer = g || gb;
}

/* =====================================================================
   LOOKS: one-click recipes (same 22 looks as the 2.1 panel)
   ===================================================================== */
RG.STEPS = {
    grade: function (d, s) { fGrade(d, s); }, clarity: fClarity, crisp: fSharpen, glow: fGlow, halation: fHalation,
    chroma: fCA, leak: fLeak, vignette: fVignette, texture: fTexture, grain: fGrain, dust: fDust, vhs: fVHS
};
RG.TYPE_STEPS = { grunge: tGrunge, neon: tNeon, echo: kEcho, smear: kSmear, rgbSplit: kRGB, slice: kSlice, zoom: kZoom, warp: kWarp };

function mergedSettings(s, over) {
    var o = {}, k;
    for (k in s) o[k] = s[k];
    for (k in over) o[k] = over[k];
    return o;
}
function fLook(doc, s) {
    var lk = s.lookObj || RG.LOOKS[s.look];
    if (!lk) throw new Error("Pick a look first.");
    var ls = mergedSettings(s, lk.set || {});
    var i;
    if (s.lookWithType && lk.type && lk.type.length) {
        var al = doc.activeLayer;
        if (al.typename != "LayerSet" && !al.isBackgroundLayer) {
            for (i = 0; i < lk.type.length; i++) RG.TYPE_STEPS[lk.type[i]](doc, ls);
        }
    }
    var fin = finishGroup(doc);
    if (s.replacePrev !== false) { removeNamed(fin, /^LOOK \/\//); removeNamed(fin, /^GRADE \/\//); }
    var before = fin.layers.length;
    for (i = 0; i < lk.steps.length; i++) RG.STEPS[lk.steps[i]](doc, ls);
    fin = finishGroup(doc);
    var n = fin.layers.length - before;
    if (n > 0) {
        var fresh = [];
        for (i = 0; i < n; i++) fresh.push(fin.layers[i]);
        var g = fin.layerSets.add();
        g.name = "LOOK // " + lk.name;
        for (i = 0; i < fresh.length; i++) fresh[i].move(g, ElementPlacement.PLACEATEND);
        g.move(fin, ElementPlacement.PLACEATBEGINNING);
        g.opacity = s.lookStrength;
        doc.activeLayer = g;
    }
}

/* =====================================================================
   ONE-CLICK RAZOR FINISH
   ===================================================================== */
RG.CHAIN = [["grade", "Color grade"], ["clarity", "Clarity"], ["crisp", "Crisp high-pass"], ["glow", "Glow + bloom"],
    ["halation", "Halation"], ["chroma", "Chromatic aberration"], ["leak", "Light leak"], ["vignette", "Vignette"],
    ["texture", "Grunge texture"], ["grain", "Film grain"], ["dust", "Dust & scratches"], ["vhs", "VHS lines"]];
function fAll(doc, s) {
    for (var i = 0; i < RG.CHAIN.length; i++) if (s["fin_" + RG.CHAIN[i][0]]) RG.STEPS[RG.CHAIN[i][0]](doc, s);
}
function fToggle(doc, s) {
    var g = existingFinish(doc);
    if (!g) throw new Error("No RAZOR GRIT // FINISH group yet.");
    g.visible = !g.visible;
}

/* =====================================================================
   TYPE STYLES (live layer effects) \u00b7 PLACE TEXTURE FILE \u00b7 NEW COVER
   ===================================================================== */
function tStyles(doc, s) {
    var l = requireLayer(doc);
    if (!s.styStroke && !s.styShadow && !s.styGlow) throw new Error("Tick at least one style (stroke, shadow or glow).");
    var k = SF(doc);
    var fx = new ActionDescriptor();
    fx.putUnitDouble(cTID("Scl "), cTID("#Prc"), 100);
    if (s.styStroke) {
        var st = new ActionDescriptor();
        st.putBoolean(cTID("enab"), true);
        st.putEnumerated(cTID("Styl"), cTID("FStl"), cTID("OutF"));
        st.putEnumerated(cTID("PntT"), cTID("FrFl"), cTID("SClr"));
        st.putEnumerated(cTID("Md  "), cTID("BlnM"), cTID("Nrml"));
        st.putUnitDouble(cTID("Opct"), cTID("#Prc"), 100);
        st.putUnitDouble(cTID("Sz  "), cTID("#Pxl"), Math.max(1, Math.round(s.styStrokeW * k)));
        st.putObject(cTID("Clr "), cTID("RGBC"), rgbDesc(hexToRgb(s.styStrokeC)));
        fx.putObject(cTID("FrFX"), cTID("FrFX"), st);
    }
    if (s.styShadow) {
        var sh = new ActionDescriptor();
        sh.putBoolean(cTID("enab"), true);
        sh.putEnumerated(cTID("Md  "), cTID("BlnM"), cTID("Mltp"));
        sh.putObject(cTID("Clr "), cTID("RGBC"), rgbDesc([0, 0, 0]));
        sh.putUnitDouble(cTID("Opct"), cTID("#Prc"), s.styShadowOp);
        sh.putBoolean(cTID("uglg"), false);
        sh.putUnitDouble(cTID("lagl"), cTID("#Ang"), 120);
        sh.putUnitDouble(cTID("Dstn"), cTID("#Pxl"), Math.round(s.styShadowD * k));
        sh.putUnitDouble(cTID("Ckmt"), cTID("#Pxl"), 0);
        sh.putUnitDouble(cTID("blur"), cTID("#Pxl"), Math.round(s.styShadowD * 1.5 * k));
        sh.putUnitDouble(cTID("Nose"), cTID("#Prc"), 0);
        sh.putBoolean(cTID("AntA"), false);
        fx.putObject(cTID("DrSh"), cTID("DrSh"), sh);
    }
    if (s.styGlow) {
        var g = new ActionDescriptor();
        g.putBoolean(cTID("enab"), true);
        g.putEnumerated(cTID("Md  "), cTID("BlnM"), cTID("Scrn"));
        g.putObject(cTID("Clr "), cTID("RGBC"), rgbDesc(hexToRgb(s.glowColor)));
        g.putUnitDouble(cTID("Opct"), cTID("#Prc"), 75);
        g.putEnumerated(cTID("GlwT"), cTID("BETE"), cTID("SfBL"));
        g.putUnitDouble(cTID("Ckmt"), cTID("#Pxl"), 0);
        g.putUnitDouble(cTID("blur"), cTID("#Pxl"), Math.max(1, Math.round(s.glowRad * k)));
        g.putUnitDouble(cTID("Nose"), cTID("#Prc"), 0);
        g.putUnitDouble(cTID("ShdN"), cTID("#Prc"), 0);
        g.putBoolean(cTID("AntA"), false);
        g.putUnitDouble(cTID("Inpr"), cTID("#Prc"), 50);
        fx.putObject(cTID("OrGl"), cTID("OrGl"), g);
    }
    var d = new ActionDescriptor();
    var r = new ActionReference();
    r.putProperty(cTID("Prpr"), cTID("Lefx"));
    r.putEnumerated(cTID("Lyr "), cTID("Ordn"), cTID("Trgt"));
    d.putReference(cTID("null"), r);
    d.putObject(cTID("T   "), cTID("Lefx"), fx);
    executeAction(cTID("setd"), d, DialogModes.NO);
    doc.activeLayer = l;
}

var TEX_BLENDS = { overlay: "OVERLAY", softLight: "SOFTLIGHT", multiply: "MULTIPLY", screen: "SCREEN", hardLight: "HARDLIGHT" };
function fPlaceTexture(doc, s) {
    var f = s.texturePath ? new File(s.texturePath) : File.openDialog("Pick a texture image");
    if (!f) return;
    if (!f.exists) throw new Error("Texture file not found: " + f.fsName);
    var fin = finishGroup(doc);
    doc.activeLayer = fin;
    var d = new ActionDescriptor();
    d.putPath(cTID("null"), f);
    d.putEnumerated(cTID("FTcs"), cTID("QCSt"), cTID("Qcsa"));
    executeAction(cTID("Plc "), d, DialogModes.NO);
    var l = doc.activeLayer;
    var b = lb(l);
    if (b.w > 0 && b.h > 0) {
        var sc = Math.max(W(doc) / b.w, H(doc) / b.h) * 100;
        l.resize(sc, sc, AnchorPosition.MIDDLECENTER);
        b = lb(l);
        l.translate(W(doc) / 2 - (b.l + b.w / 2), H(doc) / 2 - (b.t + b.h / 2));
    }
    l.name = "TEXTURE // " + decodeURI(f.name).replace(/\.[^.]+$/, "");
    l.blendMode = BlendMode[TEX_BLENDS[s.texFileBlend] || "OVERLAY"];
    l.opacity = s.texFileOp;
    toFinish(doc, l);
}

function newCover(s) {
    var n = Number(s.newSize) || 3000;
    var doc = app.documents.add(UnitValue(n, "px"), UnitValue(n, "px"), 300, "Razor Grit Cover " + n,
        NewDocumentMode.RGB, DocumentFill.WHITE);
    fillAll(doc, rgbColor(10, 10, 10));
    return doc;
}

function stepBack() {
    var d = new ActionDescriptor();
    var r = new ActionReference();
    r.putEnumerated(cTID("HstS"), cTID("Ordn"), cTID("Prvs"));
    d.putReference(cTID("null"), r);
    executeAction(cTID("slct"), d, DialogModes.NO);
}

/* =====================================================================
   SUBJECT CUTOUT \u00b7 DISTRESS MASK \u00b7 REPLACE HELPERS
   ===================================================================== */
function loadLuminosity() {
    var d = new ActionDescriptor();
    var r = new ActionReference(); r.putProperty(cTID("Chnl"), cTID("fsel"));
    d.putReference(cTID("null"), r);
    var r2 = new ActionReference(); r2.putEnumerated(cTID("Chnl"), cTID("Chnl"), cTID("RGB "));
    d.putReference(cTID("T   "), r2);
    executeAction(cTID("setd"), d, DialogModes.NO);
}
function revealSelectionMask() {
    var d = new ActionDescriptor();
    d.putClass(cTID("Nw  "), cTID("Chnl"));
    var r = new ActionReference(); r.putEnumerated(cTID("Chnl"), cTID("Chnl"), cTID("Msk "));
    d.putReference(cTID("At  "), r);
    d.putEnumerated(cTID("Usng"), cTID("UsrM"), cTID("RvlS"));
    executeAction(cTID("Mk  "), d, DialogModes.NO);
}
/* worn print texture as a layer mask on any layer or group (text stays editable) */
function distressMask(doc, target, amt) {
    if (!amt) return;
    var t = doc.artLayers.add();
    t.name = "__rg_grit__";
    try { t.move(doc.layers[0], ElementPlacement.PLACEBEFORE); } catch (e) {}
    doc.activeLayer = t;
    setBW();
    fillAll(doc, rgbColor(255, 255, 255));
    t.applyClouds();
    t.applyAddNoise(clamp(20 + amt * 0.8, 1, 400), NoiseDistribution.GAUSSIAN, true);
    t.applyMedianNoise(1);
    var lo = Math.round(clamp(amt * 1.3, 1, 200));
    t.adjustLevels(lo, Math.min(255, lo + 35), 1.0, 0, 255);
    loadLuminosity();
    t.remove();
    doc.activeLayer = target;
    try { revealSelectionMask(); } catch (e) {}
    try { doc.selection.deselect(); } catch (e) {}
}

/* the cut-out subject: the top-most layer whose name starts with SUBJECT */
function findSubject(parent) {
    for (var i = 0; i < parent.layers.length; i++) {
        var l = parent.layers[i];
        if (/^SUBJECT/.test(l.name)) return l;
        if (l.typename == "LayerSet" && l.name != RG.FINISH) { var f = findSubject(l); if (f) return f; }
    }
    return null;
}
/* Select Subject (or your own selection) -> masked copy above the photo, works on Smart Objects */
function fSubject(doc, s) {
    var src = doc.activeLayer;
    if (src.typename == "LayerSet") throw new Error("Select your photo layer (not a group), then click again.");
    if (!selectionBox(doc)) {
        try {
            var d = new ActionDescriptor();
            d.putBoolean(sTID("sampleAllLayers"), false);
            executeAction(sTID("autoCutout"), d, DialogModes.NO);
        } catch (e) {
            throw new Error("Select Subject isn't available here. Make a selection around your subject (Quick Selection, Pen...) and click again.");
        }
        if (!selectionBox(doc)) throw new Error("No subject found. Make a selection around your subject and click again.");
    }
    var old = findSubject(doc);
    if (old && old != src) { try { old.name = old.name.replace(/^SUBJECT/, "old subject"); } catch (e) {} }
    var cut = src.duplicate(src, ElementPlacement.PLACEBEFORE);
    cut.name = "SUBJECT // cutout";
    cut.visible = true;
    doc.activeLayer = cut;
    revealSelectionMask();
    try { doc.selection.deselect(); } catch (e) {}
}

/* remove earlier results so a new look / grade / layout replaces the last one */
function removeNamed(parent, re) {
    for (var i = parent.layers.length - 1; i >= 0; i--) {
        var l = parent.layers[i];
        if (re.test(l.name)) { try { l.remove(); } catch (e) {} }
    }
}

/* live sliders: set the opacity of the newest look / grade group */
function fOpacity(doc, s) {
    var fin = existingFinish(doc);
    if (!fin) throw new Error("Nothing to adjust yet.");
    var re = s.opTarget == "look" ? /^LOOK \/\// : /^GRADE \/\//;
    for (var i = 0; i < fin.layers.length; i++) {
        if (re.test(fin.layers[i].name)) { fin.layers[i].opacity = s.opTarget == "look" ? s.lookStrength : s.gradeInt; return; }
    }
    throw new Error("Nothing to adjust yet.");
}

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
    styles:   { label: "Type Styles",        fn: tStyles },
    placetex: { label: "Place Texture",      fn: fPlaceTexture },
    subject:  { label: "Cut Out Subject",    fn: fSubject },
    opacity:  { label: "Strength",           fn: fOpacity },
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
    check(pF, "Vertical text (rotate 90\u00b0)", "fitVertical", "FIT / STRETCH only.");
    var bSet = button(pF, "SET TYPE", "autofit", "Create the text and fit it into the area.");
    bSet.preferredSize = [-1, 34];
    button(pF, "RE-FIT SELECTED", "refit", "After editing the words: select the text layer or AUTO-FIT group and re-fit it into the area above.");
    hint(pF, "Tip: draw a marquee anywhere, choose 'My marquee\nselection', and SET TYPE fills exactly that box.");

    var pY = panel(a2, "02  SMART LAYOUT: artist + title + credit");
    textField(pY, "Artist", "layArtist", 22);
    textField(pY, "Title", "layTitle", 22, "One line per row.", true);
    textField(pY, "Credit", "laySub", 22, "Optional, e.g. PROD. HAIDER RAZA");
    textField(pY, "Extra", "layExtra", 22, "Small label some layouts use, e.g. VOL. 01 / 2026 or a catalog number. Empty = skip.");
    textField(pY, "Accent hex", "layAccent", 8, "Color of the bars, spines and tapes some layouts draw.");
    var layNames = []; for (var li = 0; li < RG.LAYOUTS.length; li++) layNames.push(RG.LAYOUTS[li].name + (RG.LAYOUTS[li].tag ? "   (" + RG.LAYOUTS[li].tag + ")" : ""));
    var layHint = null;
    drop(pY, "Layout", "layout", layNames, "Cover layout.", function (i) { if (layHint) layHint.text = RG.LAYOUTS[i].desc; });
    layHint = hint(pY, (RG.LAYOUTS[s.layout] || RG.LAYOUTS[0]).desc);
    layHint.preferredSize = [300, 30];
    slider(pY, "Type size", "layScale", 50, 120, "How big title and credits are set (100 = edge to edge).");
    slider(pY, "Title texture", "layGrit", 0, 100, "Worn-print texture on the title.");
    check(pY, "Remove background (cut out subject first)", "layCutout", "Select your photo before building: BEHIND layouts run Select Subject so the title never covers the subject.");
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
