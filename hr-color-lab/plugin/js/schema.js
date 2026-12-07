/* ======================================================================
   HR COLOR LAB: cinematic color lab for Photoshop, by Haider Raza
   schema.js: every parameter, its range and default, the UI sections,
   the Surreal FX list and the built-in looks.
   ====================================================================== */
(function (root) {
  "use strict";
  const CR = (root.CR = root.CR || {});
  CR.VERSION = "1.1.0";
  CR.NAME = "HR COLOR LAB";

  /* ---------- parameters ----------
     build: true  -> the layer is re-rendered when you let go of the slider (blur, threshold…)
     build: false -> updated live while you drag (curves, colors, opacity…) */
  const P = {};
  function p(key, label, min, max, def, o) {
    P[key] = Object.assign({ key, label, min, max, def, step: 1, unit: "", build: false, tip: "" }, o || {});
  }
  const bi = { bipolar: true };

  /* GRADE: exposure & tone */
  p("exp_ev", "Exposure", -3, 3, 0, { step: 0.05, unit: " EV", bipolar: true, decimals: 2, tip: "Overall brightness in camera stops (an Exposure adjustment layer)." });
  p("tone_contrast", "Contrast", -100, 100, 0, Object.assign({ tip: "Filmic S-curve contrast around the pivot. Negative values flatten the image." }, bi));
  p("tone_pivot", "Pivot", 20, 80, 50, { unit: "%", tip: "The grey level contrast turns around. Lower it for a brighter, airier image; raise it for a darker, moodier one." });
  p("tone_highlights", "Highlights", -100, 100, 0, Object.assign({ tip: "Brighten or recover the upper tones without moving pure white." }, bi));
  p("tone_shadows", "Shadows", -100, 100, 0, Object.assign({ tip: "Open up or deepen the lower tones without moving pure black." }, bi));
  p("tone_whites", "Whites", -100, 100, 0, Object.assign({ tip: "Moves the white point. Pull it down for a soft, printed top end." }, bi));
  p("tone_blacks", "Blacks", -100, 100, 0, Object.assign({ tip: "Moves the black point. Push it down for deep, inky blacks." }, bi));
  p("tone_fade", "Film Fade", 0, 100, 0, { tip: "Lifts the blacks into a matte, faded-print toe." });
  p("tone_rolloff", "Roll-off", 0, 100, 0, { tip: "Film shoulder: compresses the brightest highlights so they roll off softly instead of clipping." });

  /* GRADE: white balance */
  p("wb_temp", "Temperature", -100, 100, 0, { bipolar: true, track: "temp", tip: "Cool (blue) to warm (amber), like a camera's white balance." });
  p("wb_tint", "Tint", -100, 100, 0, { bipolar: true, track: "tint", tip: "Green to magenta. Use it to remove a fluorescent cast or add a pink cast." });

  /* GRADE: color wheels (lift / gamma / gain / offset) */
  CR.WHEELS = [
    { id: "lift", label: "Lift", sub: "Shadows" },
    { id: "gamma", label: "Gamma", sub: "Midtones" },
    { id: "gain", label: "Gain", sub: "Highlights" },
    { id: "off", label: "Offset", sub: "Everything" }
  ];
  for (const w of CR.WHEELS) {
    p(w.id + "_h", w.label + " Hue", 0, 359, 0, { track: "hue", unit: "°", tip: w.label + " wheel: the hue pushed into the " + w.sub.toLowerCase() + "." });
    p(w.id + "_a", w.label + " Color", 0, 100, 0, { tip: "How strongly the " + w.label + " hue is pushed into the " + w.sub.toLowerCase() + "." });
    p(w.id + "_l", w.label + " Level", -100, 100, 0, { bipolar: true, tip: "Brightness of the " + w.sub.toLowerCase() + " (" + w.label + " master)." });
  }

  /* GRADE: split toning */
  p("split_sh_h", "Shadow Hue", 0, 359, 195, { track: "hue", unit: "°", tip: "Hue added to the shadows. Teal (around 190°) is the classic blockbuster choice." });
  p("split_sh_a", "Shadow Amount", 0, 100, 0, { tip: "How much of the shadow hue is added." });
  p("split_hl_h", "Highlight Hue", 0, 359, 35, { track: "hue", unit: "°", tip: "Hue added to the highlights. Amber (around 35°) flatters skin." });
  p("split_hl_a", "Highlight Amount", 0, 100, 0, { tip: "How much of the highlight hue is added." });
  p("split_bal", "Balance", -100, 100, 0, { bipolar: true, tip: "Favor the shadow tone (left) or the highlight tone (right)." });

  /* GRADE: HSL color mixer */
  CR.HSL = [
    { id: "red", label: "Reds", color: "#ff4d4d", range: 1 },
    { id: "yellow", label: "Yellows", color: "#ffd84d", range: 2 },
    { id: "green", label: "Greens", color: "#5be36b", range: 3 },
    { id: "cyan", label: "Cyans", color: "#4de3e3", range: 4 },
    { id: "blue", label: "Blues", color: "#4d79ff", range: 5 },
    { id: "magenta", label: "Magentas", color: "#e34de3", range: 6 }
  ];
  for (const c of CR.HSL) {
    p("hsl_" + c.id + "_h", "Hue", -90, 90, 0, { bipolar: true, tip: "Shift the hue of the " + c.label.toLowerCase() + " only." });
    p("hsl_" + c.id + "_s", "Saturation", -100, 100, 0, { bipolar: true, tip: "Saturation of the " + c.label.toLowerCase() + " only." });
    p("hsl_" + c.id + "_l", "Lightness", -100, 100, 0, { bipolar: true, tip: "Lightness of the " + c.label.toLowerCase() + " only." });
  }

  /* GRADE: color & density */
  p("col_vib", "Vibrance", -100, 100, 0, { bipolar: true, tip: "Smart saturation: boosts muted colors and protects skin and colors that are already strong." });
  p("col_sat", "Saturation", -100, 100, 0, { bipolar: true, tip: "Saturation of every color." });
  p("bleach", "Bleach Bypass", 0, 100, 0, { tip: "Lab look of skipping the bleach bath: silvery, desaturated and contrasty." });
  p("mix_grade", "Grade Strength", 0, 100, 100, { unit: "%", tip: "Blend the whole GRADE group with the original. 100% is the full grade." });

  /* OPTICS */
  p("hal_amt", "Amount", 0, 100, 0, { unit: "%", tip: "Strength of the red-orange glow film produces around bright highlights." });
  p("hal_radius", "Spread", 0, 100, 35, { build: true, tip: "How far the halation spreads from each highlight." });
  p("hal_thr", "Threshold", 0, 100, 55, { build: true, tip: "How bright a highlight must be to halate. Lower it and more of the image glows." });
  p("hal_hue", "Hue", 0, 60, 12, { track: "warm", unit: "°", tip: "Color of the halation, from deep red to amber." });
  p("hal_sat", "Saturation", 0, 100, 85, { tip: "How colored the halation is." });

  p("glow_amt", "Amount", 0, 100, 0, { unit: "%", tip: "Strength of the bloom around the bright areas." });
  p("glow_radius", "Radius", 0, 100, 40, { build: true, tip: "Size of the bloom." });
  p("glow_thr", "Threshold", 0, 100, 50, { build: true, tip: "Which brightness starts to bloom." });
  p("glow_warm", "Warmth", -100, 100, 10, { bipolar: true, track: "temp", tip: "Cool, neutral or warm bloom." });

  p("dream_amt", "Amount", 0, 100, 0, { unit: "%", tip: "Strength of the diffusion, like a mist filter in front of the lens." });
  p("dream_soft", "Softness", 0, 100, 45, { build: true, tip: "How soft and wide the diffusion is." });
  p("dream_haze", "Haze", 0, 100, 20, { tip: "Milky veil in the shadows of the diffusion layer." });
  p("dream_mode", "Filter", 0, 0, "mist", {
    choices: [["mist", "Mist"], ["black", "Black Mist"], ["orton", "Orton"], ["velvet", "Velvet"]],
    tip: "Mist: soft white haze. Black Mist: blooms highlights only, keeps blacks. Orton: saturated dream glow. Velvet: soft contrast."
  });

  p("ana_amt", "Amount", 0, 100, 0, { unit: "%", tip: "Horizontal anamorphic streaks from bright lights." });
  p("ana_len", "Length", 0, 100, 50, { build: true, tip: "How long the streaks are." });
  p("ana_thr", "Threshold", 0, 100, 60, { build: true, tip: "Only lights brighter than this streak." });
  p("ana_hue", "Hue", 0, 359, 205, { track: "hue", unit: "°", tip: "Streak color. Blue is the classic anamorphic flare." });

  /* FILM */
  p("grain_amt", "Amount", 0, 100, 0, { unit: "%", tip: "Strength of the film grain." });
  p("grain_size", "Size", 0, 100, 30, { build: true, tip: "Grain size: fine 35 mm (left) to chunky 8 mm (right)." });
  p("grain_rough", "Roughness", 0, 100, 50, { build: true, tip: "Smooth, even grain (left) or rough, clumpy grain (right)." });
  p("grain_chroma", "Color", 0, 100, 15, { tip: "Monochrome grain (0) or colored dye grain." });
  p("grain_shadow", "Shadow Protect", 0, 100, 0, { tip: "Keeps grain out of the deepest shadows." });
  p("grain_hl", "Highlight Protect", 0, 100, 30, { tip: "Keeps grain out of the brightest highlights, as on real negative film." });

  p("vig_amt", "Amount", -100, 100, 0, { bipolar: true, tip: "Darken (right) or brighten (left) the edges of the frame." });
  p("vig_size", "Size", 0, 100, 50, { build: true, tip: "How far the vignette reaches into the frame." });
  p("vig_feather", "Feather", 0, 100, 60, { build: true, tip: "Softness of the vignette edge." });
  p("vig_round", "Roundness", 0, 100, 30, { build: true, tip: "0 follows the frame's shape; 100 is a perfect circle." });

  p("lb_aspect", "Aspect", 0, 0, "off", {
    build: true,
    choices: [["off", "Off"], ["1.85", "1.85"], ["2.00", "2.00"], ["2.39", "2.39"], ["2.76", "2.76"]],
    tip: "Cinema bars for a widescreen aspect ratio. 2.39 is anamorphic scope."
  });
  p("lb_op", "Opacity", 0, 100, 100, { unit: "%", tip: "Opacity of the bars." });

  /* SURREAL FX */
  p("fx_id", "Filter", 0, 0, "none", { tip: "Surreal filter." });
  p("fx_amt", "Amount", 0, 100, 80, { unit: "%", tip: "Strength of the surreal filter." });
  p("fx_p", "Character", 0, 100, 50, { tip: "The filter's own control." });

  /* bypass switches (one per section) */
  CR.SECTIONS = [
    { id: "tone", tab: "grade", title: "Exposure & Tone", keys: ["exp_ev", "tone_contrast", "tone_pivot", "tone_highlights", "tone_shadows", "tone_whites", "tone_blacks", "tone_fade", "tone_rolloff"] },
    { id: "wb", tab: "grade", title: "White Balance", keys: ["wb_temp", "wb_tint"] },
    { id: "wheels", tab: "grade", title: "Color Wheels", keys: [].concat.apply([], CR.WHEELS.map((w) => [w.id + "_h", w.id + "_a", w.id + "_l"])) },
    { id: "split", tab: "grade", title: "Split Toning", keys: ["split_sh_h", "split_sh_a", "split_hl_h", "split_hl_a", "split_bal"] },
    { id: "hsl", tab: "grade", title: "Color Mixer", keys: [].concat.apply([], CR.HSL.map((c) => ["_h", "_s", "_l"].map((s) => "hsl_" + c.id + s))) },
    { id: "sat", tab: "grade", title: "Color & Density", keys: ["col_vib", "col_sat", "bleach"] },
    { id: "halation", tab: "optics", title: "Halation", keys: ["hal_amt", "hal_radius", "hal_thr", "hal_hue", "hal_sat"] },
    { id: "glow", tab: "optics", title: "Glow & Bloom", keys: ["glow_amt", "glow_radius", "glow_thr", "glow_warm"] },
    { id: "dreamy", tab: "optics", title: "Dreamy Diffusion", keys: ["dream_amt", "dream_soft", "dream_haze", "dream_mode"] },
    { id: "anamorphic", tab: "optics", title: "Anamorphic Streak", keys: ["ana_amt", "ana_len", "ana_thr", "ana_hue"] },
    { id: "grain", tab: "film", title: "Film Grain", keys: ["grain_amt", "grain_size", "grain_rough", "grain_chroma", "grain_shadow", "grain_hl"] },
    { id: "vignette", tab: "film", title: "Vignette", keys: ["vig_amt", "vig_size", "vig_feather", "vig_round"] },
    { id: "letterbox", tab: "film", title: "Cinema Bars", keys: ["lb_aspect", "lb_op"] },
    { id: "fx", tab: "fx", title: "Surreal FX", keys: ["fx_id", "fx_amt", "fx_p"] }
  ];
  for (const s of CR.SECTIONS) P["on_" + s.id] = { key: "on_" + s.id, def: true, bool: true, label: s.title };
  P.mix_grade.section = null;

  CR.P = P;
  CR.KEYS = Object.keys(P);
  CR.DEFAULTS = {};
  for (const k of CR.KEYS) CR.DEFAULTS[k] = P[k].def;

  /* ---------- Surreal FX ----------
     kind "color": adjustment layers above the grade (they act like a filter on the graded image)
     kind "scene": copies of your Smart Source below the optics (they change the scene itself)
     fam groups the tiles in the panel: color, inverse (built on inversion), scene */
  CR.FX = [
    { id: "aerochrome", name: "Aerochrome", kind: "color", p: "Hue Drift", pLive: true, pDef: 50, desc: "Infrared false color: foliage turns crimson and pink, skies go deep." },
    { id: "daynight", name: "Day for Night", kind: "color", p: "Moonlight", pLive: true, pDef: 50, desc: "The Hollywood trick: daylight footage turned into blue moonlight." },
    { id: "sabattier", name: "Sabattier", kind: "color", p: "Reversal", pLive: true, pDef: 55, desc: "Darkroom solarization: the brightest tones flip into eerie dark halos." },
    { id: "drift", name: "Chroma Drift", kind: "color", p: "Hue Spin", pLive: true, pDef: 70, desc: "Rotates the whole color wheel for an otherworldly palette." },
    { id: "thermal", name: "Heat Vision", kind: "color", p: "Palette Shift", pLive: true, pDef: 50, desc: "Thermal camera palette mapped from the image's brightness." },
    { id: "neon", name: "Neon Dream", kind: "color", p: "Palette Shift", pLive: true, pDef: 50, desc: "Ultraviolet duotone: violet shadows, hot-pink mids, cyan highlights." },
    { id: "inverse", name: "Inverse Cosmos", kind: "color", fam: "inverse", p: "Hue Spin", pLive: true, pDef: 50, desc: "Every color becomes its opposite while the light stays the same." },
    { id: "antimatter", name: "Antimatter", kind: "color", fam: "inverse", p: "Color Charge", pLive: true, pDef: 60, desc: "Light and dark trade places but every color stays true: glowing shadows, ink-black skies." },
    { id: "negative", name: "Film Negative", kind: "color", fam: "inverse", p: "Orange Mask", pLive: true, pDef: 55, desc: "The image as an uncut camera negative, with the amber mask of color film." },
    { id: "eclipse", name: "Eclipse", kind: "color", fam: "inverse", p: "Threshold", pLive: true, pDef: 45, desc: "Only the shadows turn negative and glow; a black ring of night separates them from the light." },
    { id: "xray", name: "X-Ray", kind: "color", fam: "inverse", p: "Tint", pLive: true, pDef: 50, desc: "A luminous radiograph: dense areas burn white, light falls away into cyan-black." },
    { id: "chanflip", name: "Channel Flip", kind: "color", fam: "inverse", p: "Channel R·G·B", pLive: true, pDef: 100, desc: "Inverts a single color channel; sweep red, green and blue for alien palettes." },
    { id: "prism", name: "Prism Split", kind: "scene", p: "Split", pLive: false, pDef: 45, desc: "Red and blue drift apart into a dream-like prismatic double." },
    { id: "mirror", name: "Mirror Realm", kind: "scene", p: "Fold Position", pLive: false, pDef: 50, desc: "Folds the frame into a perfect symmetrical mirror world." },
    { id: "ghost", name: "Ghost Echo", kind: "scene", p: "Echo Scale", pLive: false, pDef: 40, desc: "A larger, glowing echo of the scene floats over itself." },
    { id: "liquid", name: "Liquid Dream", kind: "scene", p: "Ripple", pLive: false, pDef: 45, desc: "The scene melts into slow liquid ripples." }
  ];
  for (const f of CR.FX) f.fam = f.fam || f.kind;
  CR.FX_FAMS = [["color", "COLOR"], ["inverse", "INVERSE"], ["scene", "SCENE"]];
  CR.fxById = (id) => CR.FX.find((f) => f.id === id) || null;

  /* ---------- built-in looks (original recipes) ---------- */
  CR.LOOK_GROUPS = ["Cinematic", "Film Print", "Moody", "Dream", "Surreal"];
  CR.LOOKS = [
    { id: "blockbuster", name: "Blockbuster", group: "Cinematic", desc: "Teal shadows, amber skin, punchy contrast.",
      set: { tone_contrast: 28, tone_highlights: -12, tone_shadows: 8, tone_rolloff: 30, lift_h: 190, lift_a: 42, lift_l: -6, gain_h: 32, gain_a: 30, split_sh_h: 188, split_sh_a: 22, split_hl_h: 30, split_hl_a: 18, col_vib: 14, hsl_blue_h: -8, hsl_green_h: 25, hsl_green_s: -30, hal_amt: 18, grain_amt: 16 } },
    { id: "scope", name: "Scope Drama", group: "Cinematic", desc: "2.39 bars, deep blacks, cold steel shadows.",
      set: { lb_aspect: "2.39", tone_contrast: 34, tone_blacks: -14, tone_rolloff: 40, wb_temp: -8, lift_h: 205, lift_a: 35, gamma_h: 200, gamma_a: 10, col_sat: -12, vig_amt: 30, grain_amt: 14, ana_amt: 25 } },
    { id: "golden", name: "Golden Epic", group: "Cinematic", desc: "Low-sun gold with a warm, blooming top end.",
      set: { exp_ev: 0.1, wb_temp: 30, tone_contrast: 16, tone_fade: 8, tone_rolloff: 35, gain_h: 38, gain_a: 40, lift_h: 25, lift_a: 15, col_vib: 18, glow_amt: 30, glow_warm: 45, hal_amt: 20, grain_amt: 14 } },
    { id: "arctic", name: "Arctic Thriller", group: "Cinematic", desc: "Cold, green-tinged, clinical tension.",
      set: { wb_temp: -32, wb_tint: -12, tone_contrast: 22, tone_highlights: -10, col_sat: -24, lift_h: 170, lift_a: 30, gamma_h: 160, gamma_a: 14, hsl_red_s: -25, grain_amt: 12, vig_amt: 22 } },
    { id: "print", name: "Warm Print", group: "Film Print", desc: "Motion-picture print density: rich reds, creamy highlights.",
      set: { tone_contrast: 20, tone_fade: 10, tone_rolloff: 55, wb_temp: 10, lift_h: 200, lift_a: 18, gain_h: 45, gain_a: 22, hsl_red_s: 15, hsl_blue_s: -15, col_vib: 6, hal_amt: 26, grain_amt: 22, grain_size: 35 } },
    { id: "super8", name: "Super 8 Memory", group: "Film Print", desc: "Home-movie warmth, chunky grain and soft edges.",
      set: { tone_fade: 30, tone_contrast: 12, tone_rolloff: 40, wb_temp: 26, wb_tint: 8, gain_h: 40, gain_a: 30, col_sat: -12, hal_amt: 32, dream_amt: 16, grain_amt: 55, grain_size: 70, grain_rough: 70, grain_chroma: 35, vig_amt: 45, vig_feather: 75 } },
    { id: "bleach", name: "Silver Bleach", group: "Film Print", desc: "Bleach bypass: silvery, gritty, war-film contrast.",
      set: { bleach: 65, tone_contrast: 18, col_sat: -30, tone_blacks: -10, wb_temp: -6, grain_amt: 28, grain_rough: 65, vig_amt: 25 } },
    { id: "pastel", name: "Pastel Fable", group: "Film Print", desc: "Storybook pastels, lifted blacks, pink highlights.",
      set: { tone_fade: 28, tone_contrast: -14, tone_highlights: 8, gain_h: 345, gain_a: 22, lift_h: 175, lift_a: 18, col_vib: 22, hsl_yellow_h: -10, hsl_yellow_s: 18, dream_amt: 18, grain_amt: 10 } },
    { id: "noir", name: "Nocturne Noir", group: "Moody", desc: "Night streets: cold, desaturated, crushed.",
      set: { exp_ev: -0.25, tone_contrast: 38, tone_blacks: -18, wb_temp: -18, col_sat: -38, lift_h: 215, lift_a: 32, bleach: 25, vig_amt: 42, grain_amt: 26, hal_amt: 16 } },
    { id: "neonrain", name: "Neon Rain", group: "Moody", desc: "Magenta and cyan city lights with streaks and halation.",
      set: { tone_contrast: 24, tone_blacks: -10, split_sh_h: 190, split_sh_a: 30, split_hl_h: 315, split_hl_a: 28, col_vib: 20, hal_amt: 36, hal_hue: 5, ana_amt: 40, glow_amt: 22, glow_warm: -20, grain_amt: 18 } },
    { id: "codegreen", name: "Code Green", group: "Moody", desc: "Digital-world green cast with sharp contrast.",
      set: { wb_tint: -35, tone_contrast: 30, gamma_h: 120, gamma_a: 26, lift_h: 140, lift_a: 30, col_sat: -18, hsl_red_s: -30, grain_amt: 12, vig_amt: 28 } },
    { id: "desert", name: "Desert Saga", group: "Moody", desc: "Bleached ochre heat and sand-colored skies.",
      set: { wb_temp: 38, tone_contrast: 18, tone_fade: 12, tone_rolloff: 45, gamma_h: 32, gamma_a: 26, hsl_blue_s: -45, hsl_blue_h: -20, col_sat: -8, glow_amt: 14, glow_warm: 60, grain_amt: 20 } },
    { id: "dreamseq", name: "Dream Sequence", group: "Dream", desc: "Soft mist, glowing highlights, gentle fade.",
      set: { tone_fade: 16, tone_contrast: -6, tone_rolloff: 30, gain_h: 40, gain_a: 18, dream_amt: 45, dream_haze: 30, glow_amt: 32, glow_warm: 25, grain_amt: 12 } },
    { id: "velvet", name: "Velvet Haze", group: "Dream", desc: "Black-mist bloom with a warm, silky glow.",
      set: { tone_contrast: 12, dream_amt: 55, dream_mode: "black", dream_soft: 60, hal_amt: 22, glow_amt: 20, glow_warm: 30, wb_temp: 12, grain_amt: 14, vig_amt: 18 } },
    { id: "orton", name: "Orton Bloom", group: "Dream", desc: "Saturated, luminous fairy-tale glow.",
      set: { dream_amt: 60, dream_mode: "orton", dream_soft: 55, col_vib: 16, tone_contrast: 8, glow_amt: 18, gain_h: 45, gain_a: 15 } },
    { id: "infra", name: "Infrared Dream", group: "Surreal", desc: "Crimson foliage and glowing skin, false-color infrared.",
      set: { fx_id: "aerochrome", fx_amt: 85, fx_p: 50, tone_contrast: 16, glow_amt: 22, dream_amt: 18, grain_amt: 18 } },
    { id: "moon", name: "Moonlit", group: "Surreal", desc: "Day for night, with cool halation on the lights.",
      set: { fx_id: "daynight", fx_amt: 90, fx_p: 55, hal_amt: 24, hal_hue: 40, glow_amt: 12, glow_warm: -60, grain_amt: 22, vig_amt: 35 } },
    { id: "fever", name: "Fever Dream", group: "Surreal", desc: "Spun colors, prismatic split and soft bloom.",
      set: { fx_id: "drift", fx_amt: 75, fx_p: 72, dream_amt: 30, glow_amt: 30, tone_fade: 14, grain_amt: 16 } },
    { id: "mirrorworld", name: "Mirror World", group: "Surreal", desc: "Perfect symmetry, soft and dreamy.",
      set: { fx_id: "mirror", fx_amt: 100, fx_p: 50, dream_amt: 26, tone_contrast: 14, split_hl_h: 300, split_hl_a: 18, split_sh_h: 200, split_sh_a: 20, grain_amt: 12 } },
    { id: "ultraviolet", name: "Ultraviolet", group: "Surreal", desc: "Neon duotone with streaks and glow.",
      set: { fx_id: "neon", fx_amt: 80, fx_p: 50, ana_amt: 30, glow_amt: 30, glow_warm: -30, grain_amt: 16 } },
    { id: "antimatter", name: "Antimatter", group: "Surreal", desc: "Inverted light, true colors, a glowing negative world.",
      set: { fx_id: "antimatter", fx_amt: 90, fx_p: 62, tone_contrast: 14, glow_amt: 26, glow_warm: -15, hal_amt: 18, grain_amt: 18, vig_amt: 20 } },
    { id: "eclipselook", name: "Total Eclipse", group: "Surreal", desc: "Shadows flip into light behind a ring of black.",
      set: { fx_id: "eclipse", fx_amt: 85, fx_p: 45, tone_contrast: 10, split_hl_h: 35, split_hl_a: 16, glow_amt: 24, dream_amt: 16, grain_amt: 16 } }
  ];

  /* ---------- helpers ---------- */
  CR.clone = (o) => JSON.parse(JSON.stringify(o));
  /* a complete state object: defaults + only known keys of the right type */
  CR.sanitize = function (o) {
    const s = CR.clone(CR.DEFAULTS);
    if (!o || typeof o !== "object") return s;
    for (const k of CR.KEYS) {
      if (!(k in o)) continue;
      const def = P[k];
      const v = o[k];
      if (def.bool) { s[k] = !!v; continue; }
      if (def.choices) { if (def.choices.some((c) => c[0] === v)) s[k] = v; continue; }
      if (k === "fx_id") { if (v === "none" || CR.fxById(v)) s[k] = v; continue; }
      const n = Number(v);
      if (isFinite(n)) s[k] = Math.max(def.min, Math.min(def.max, n));
    }
    return s;
  };
  CR.lookState = (look) => CR.sanitize(Object.assign({}, CR.DEFAULTS, look.set || {}));
  CR.sectionOf = (key) => CR.SECTIONS.find((s) => s.keys.indexOf(key) >= 0) || null;
  CR.sectionDirty = (s, sec) => sec.keys.some((k) => s[k] !== CR.DEFAULTS[k]);
})(typeof window !== "undefined" ? window : globalThis);
