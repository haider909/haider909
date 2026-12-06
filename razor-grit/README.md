# RAZOR GRIT 2.0 — by Haider Raza

**Looks · Grunge Type · Kinetic Type · Final Touch · Color Grade · Export**

A Photoshop panel plugin for album cover design, designed and named for **Haider Raza**, album cover designer and music producer.

![Razor Grit panel](docs/panel-looks.png)

---

## What's new in 2.0
| | |
|---|---|
| **Modern Photoshop plugin** | Rebuilt on **UXP**, Adobe's current plugin platform. It's a dockable panel that stays open next to Layers, and it installs as a `.ccx` file. |
| **22 one-click LOOKS** | Preset recipes, sorted by genre: Trap/Drill, R&B, Lo-Fi, Phonk/Rage, Cinematic, Rock/Punk and Afro/Pop. |
| **Save and share your own looks** | Save your current settings as a look. Export and import looks as `.json` to share them or sell them as a pack. |
| **One undo step per action** | Each button or look is a single history state. If something fails partway, it rolls back so you never get half an effect. |
| **Non-destructive** | Grades are real adjustment layers, grain uses editable Smart Filters, erosion is a real layer mask, text warps stay live, and originals are kept as `(editable)`. |
| **Organized layers** | Everything lands in named groups. The `RAZOR GRIT // FINISH` group is color-coded red and always sits on top, with a Before/After toggle. |
| **Resolution aware** | Effects are tuned on a 3000 px cover and scale to any canvas size. |
| **Delivery** | New-cover presets (3000, 4000, 1400, 1080) and export of a flattened 8-bit sRGB JPG/PNG at the size streaming platforms ask for. |

---

## Install

**Requires Photoshop 2023 (v24) or newer.** For older versions, use the classic script in [`legacy/`](legacy/RazorGrit.jsx).

### Option A: double-click install
1. Double-click **`dist/RazorGrit-2.0.0.ccx`**. Creative Cloud opens and installs it.
2. In Photoshop: **Plugins › Razor Grit › Razor Grit**. Dock the panel wherever you like.

> If Creative Cloud refuses an unsigned package, use Option B, or open the `plugin/` folder in UXP Developer Tool and choose **Package**, which produces a `.ccx` Creative Cloud accepts.

### Option B: UXP Developer Tool (also for editing the plugin)
1. Install **UXP Developer Tool** from the Creative Cloud app.
2. Click **Add Plugin** and select `plugin/manifest.json`.
3. With Photoshop open, click **Load**.

---

## The panel

| Tab | Tools |
|---|---|
| **LOOKS** | 22 built-in looks plus your own. Click a look to see its recipe, double-click to apply. **Strength** sets the look group's opacity. **Also style the selected type layer** adds the look's type FX, such as grunge or RGB split. **Load settings** copies a look into the sliders so you can tweak it. |
| **TYPE** | Create Type (PostScript font name, px size, tracking, hex color, caps, `\|` for a new line) · **Grunge** (erosion mask, rough edges, ink texture) · **Neon Glow** · **Type Styles** (live stroke, drop shadow, outer glow) |
| **MOTION** | **Echo trail** (copies, offset, shrink, rotate, fade, hollow outlines, tint, long shadow) · Motion Smear · Warp (12 styles, live) · RGB Split · Slice Glitch · Zoom Burst |
| **FINISH** | Film Grain (Smart Filter) · Glow + Bloom · Halation · Clarity · Crisp (High Pass) · Chromatic Aberration · Vignette · Light Leak (6 colors, any corner) · Dust & Scratches · VHS Lines · Grunge Texture · **Place my texture file…** (your own texture packs, scaled to cover the canvas) |
| **GRADE** | 18 color grades built from adjustment layers · **RAZOR FINISH** (a 12-step chain you choose) · **Before / After** |
| **OUTPUT** | New cover canvas · Export JPG/PNG, sRGB, 3000/1400/1080 px or original size |

### Built-in looks
| Genre | Looks |
|---|---|
| Trap / Drill | Concrete Drill · Midnight Trap · Blood Money |
| Phonk / Rage | Rage Static · Phonk Drift · Hyperpop Candy · Toxic Waste |
| R&B / Soul | Velvet R&B · After Hours · Golden Hour Soul |
| Lo-Fi / Indie | Lo-Fi Tape · Dusty Vinyl · Polaroid Fade |
| Rock / Punk | Xerox Punk · Bleach Riot · Mono Grit |
| Cinematic | Cinema Teal · Neon Noir · Infrared Dream |
| Afro / Pop | Lagos Heat · Red Room · Ice Duotone |

### Color grades
Teal & Orange · Faded Film · Midnight Blue · Blood Noir · Sepia Dust · Acid Rave · Mono Noir · Golden Hour · Cyber Neon · Cold Steel · Bleach Bypass · Purple Haze · Photocopy · Lagos Heat · Infrared · Duotone Red · Duotone Blue · Lo-Fi Fade

---

## Typical workflow
1. **OUTPUT › Create new cover** at 3000 × 3000, then build the artwork.
2. **TYPE › Create type layer**, then **Grunge it**.
3. With the type selected, **MOTION › Echo** with hollow outlines, then a little **RGB split**.
4. **LOOKS ›** pick a look, double-click it, and adjust **Strength**.
5. **OUTPUT › Export cover**.

---

## Project layout
```
razor-grit/
├── plugin/                 UXP plugin (load this folder in UXP Developer Tool)
│   ├── manifest.json
│   ├── index.html, styles.css
│   ├── icons/
│   └── js/
│       ├── looks.js        defaults, grades, light leaks, LOOKS library
│       ├── ps.js           Photoshop engine (batchPlay, modal runner, history)
│       ├── effects.js      all effects, the look runner, export
│       └── ui.js           panel UI, saved settings, user looks
├── dist/RazorGrit-2.0.0.ccx
├── legacy/RazorGrit.jsx    v1 ScriptUI version for Photoshop CS6–2022
├── tools/                  build.sh, smoke.js (mocked test run), preview.html, make_icons.py
└── docs/                   panel screenshots
```

**Adding your own built-in look:** add an entry to `RG.LOOKS` in `plugin/js/looks.js`, then run `tools/build.sh`.

```js
{ id: "my-look", name: "My Look", genre: "Trap / Drill", sw: ["000000", "E8282B", "FFFFFF"],
  desc: "What it does.", set: { grade: "Blood Noir", grainAmt: 25 },
  steps: ["grade", "glow", "vignette", "grain"], type: ["grunge"] }
```

## Notes
- The plugin works in RGB documents at 8 or 16 bits per channel.
- Use the font's **PostScript name**, for example `BebasNeue-Regular`.
- The looks are original recipes in the style of popular album-cover preset packs. They are not copies of anyone's paid presets.

© Haider Raza: RAZOR GRIT
