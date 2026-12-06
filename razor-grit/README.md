# RAZOR GRIT 2.1 — by Haider Raza

**Looks · Grunge Type · Kinetic Type · Final Touch · Color Grade · Export**

A Photoshop panel plugin for album cover design, designed and named for **Haider Raza**, album cover designer and music producer.

![Razor Grit panel](docs/panel-type.png)

---

## What's new in 2.1
| | |
|---|---|
| **AUTO-FIT TYPE** | Type anything and it sizes itself into the area you choose: the whole canvas, a third, a half or **your own marquee selection**. **STACK** makes every line the same width (the classic album title block), **FIT** scales the text as large as it goes, and **STRETCH** fills the box exactly. Margin, alignment, line gap and vertical text are all adjustable. |
| **Live re-fit** | Edit the words with the Type tool. When you commit, the text re-fits to the same box. |
| **SMART LAYOUT** | 16 cover compositions, each with a preview tile. Click a tile and it builds on your art. **Behind Head** (signature) is the JUNE-style cover: a huge, worn title stretched **behind the subject's head**, with the artist top-left and PROD. top-right pinned to the title's corners. Also Big Behind, Stretch Bottom, Repeat Wall, Outline Echo, Mixtape, Ghost Title, Red Bar, Spine, Film Credits, Tape Labels, Swiss Grid, Framed, Mirror, Four Corners and Classic. **Type size** (default 80) and **Title texture** are live sliders, so titles and credits are never blown up edge to edge unless you want them to be. See `docs/layouts.png`. |
| **CUT OUT SUBJECT** | Select your photo layer (a Smart Object works too) and click. It uses Select Subject, or your own selection if you already made one, and puts a masked copy named `SUBJECT // cutout` above the photo. Layouts marked BEHIND put the title between the photo and the cutout. With **Remove background** ticked (on by default), building a BEHIND layout does the cutout for you if there is no SUBJECT layer yet. |
| **Replace, not stack** | A new look, grade or layout replaces the previous one, so you can flick through them. **◀ ▶** steps to the previous or next preset and applies it. **▶ TOUR** auto-plays every look or grade; click again to stop. |
| **Live sliders** | Each tool has one main slider. After you apply it once, dragging the slider redoes the result in place, replacing its own history step. Extra settings are under **+ SETTINGS**. |
| **New UI** | A dark, grungy theme with a distressed logo, grain texture and icon tabs. A context bar shows which layer is selected, and buttons dim when they can't run on it. Every control explains itself when you hover over it. You also get a help toggle, an Undo button, look search, favorites and section open/closed states that are remembered. |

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

## Which file do I use?
| Your Photoshop | File | How it opens |
|---|---|---|
| **2023 (v24) or newer** | `dist/RazorGrit-2.1.0.ccx` | Docked panel: **Plugins › Razor Grit** |
| **CC 2015.5 to 2022, including 2019** | `dist/RazorGrit-Panel-2.1.zip` | **Docked panel** (like Properties): **Window › Extensions › Razor Grit** |
| CC 2015.5 to 2022 (no install) | `dist/RazorGrit-Classic-2.1.jsx` | Dialog: **File › Scripts › Razor Grit Classic** |
| CS6 / CC | `legacy/RazorGrit.jsx` (v1) | **File › Scripts** |

### Photoshop 2019: install the docked panel (recommended)
The same panel as the 2023+ plugin (LOOKS, TYPE, MOTION, FINISH, GRADE, EXPORT tabs), running on the Classic engine.
**Windows, easiest:** run **`RazorGrit-Setup-2.1.0.exe`**. The wizard finds your Photoshop versions, ticks the right parts (panel for 2015.5–2022, `.ccx` for 2023+, optional Classic script), waits for Photoshop to be closed and installs for your user only (no admin rights). Remove it from **Settings › Apps › Razor Grit**; the uninstaller removes everything it added. Built by `tools/build.sh` from `installer/razorgrit.nsi` (needs `makensis`).

Or by hand:
1. **Unzip** `RazorGrit-Panel-2.1.zip`, then **quit Photoshop**.
2. **Windows:** double-click **`Install Razor Grit (Windows).bat`**. If SmartScreen appears, click *More info › Run anyway*.
   **Mac:** right-click **`Install Razor Grit (Mac).command`**, choose **Open**, then **Open** again.
   The installer copies the panel to `%APPDATA%\Adobe\CEP\extensions\RazorGrit` (Mac: `~/Library/Application Support/Adobe/CEP/extensions/RazorGrit`) and allows unsigned panels (`PlayerDebugMode`).
3. Start Photoshop: **Window › Extensions › Razor Grit**. Drag the panel's tab next to **Properties** to dock it.

If the menu item is greyed out or the panel is blank, restart the computer once and check that the folder above exists.

**Panel vs. plugin:** everything works the same except live re-fit and Smart Filter grain, which need Photoshop 2023. **RE-FIT SELECTED** re-fits into the area chosen above it.

### Photoshop 2019: or run the Classic script (dialog)
1. **Quit Photoshop.**
2. Copy `RazorGrit-Classic-2.1.jsx` into the Scripts folder:
   - **Windows:** `C:\Program Files\Adobe\Adobe Photoshop CC 2019\Presets\Scripts\`
     (Windows asks for admin permission. Click **Continue**.)
   - **Mac:** `/Applications/Adobe Photoshop CC 2019/Presets/Scripts/`
3. Start Photoshop and **open your cover**. The script needs an open RGB document.
4. Go to **File › Scripts › Razor Grit Classic - by Haider Raza**.
5. Optional one-key launch: **Edit › Keyboard Shortcuts › Application Menus › File › Scripts**, then give *Razor Grit Classic* a key such as `F9`.

To try it without installing, open **File › Scripts › Browse…** and pick the `.jsx`.

**How the Classic version works:** it opens as a dialog. Set the sliders and click a button. The dialog closes, the effect runs as **one undo step**, and the dialog opens again with your settings kept. Click **Done** to close it. Hover over any control for help.

**What's in Classic 2.1:** everything except live re-fit, the dockable panel, saving your own looks, Smart Filter grain and placing texture files. Those need the newer plugin system in Photoshop 2023 or later. Everything else is included: Auto-Fit (stack, fit, stretch, marquee selection), **Re-Fit Selected**, Smart Layout, all 22 looks, 18 grades, grunge, neon, echo, smear, warp, RGB split, slice, zoom, grain, glow, halation, clarity, chroma, vignette, leaks, dust, VHS, texture, RAZOR FINISH and export.

## Install (Photoshop 2023 or newer)

**Requires Photoshop 2023 (v24) or newer.** For older versions, use the classic script in [`legacy/`](legacy/RazorGrit.jsx).

### Option A: double-click install
1. Double-click **`dist/RazorGrit-2.1.0.ccx`**. Creative Cloud opens and installs it.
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
| **TYPE** | **Auto-Fit Type** (stack / fit / stretch into canvas, thirds, halves or your selection; live re-fit) · **Smart Layout** (15 cover compositions) · Fonts & Color (title + artist/credit fonts) · Create Type (PostScript font name, px size, tracking, hex color, caps, `\|` for a new line) · **Grunge** (erosion mask, rough edges, ink texture) · **Neon Glow** · **Type Styles** (live stroke, drop shadow, outer glow) |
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
2. **TYPE › Smart Layout**: select your photo and press **CUT OUT SUBJECT**, type artist, title and credit, then click **Behind Head**. Use ◀ ▶ to try the others and the Title texture slider for wear. Or use **Auto-Fit Type** for a single title.
3. With the type selected, **MOTION › Echo** with hollow outlines, then a little **RGB split**.
4. **LOOKS ›** pick a look and press APPLY (or ▶ TOUR ALL LOOKS), then drag **Strength**. Each new look replaces the last.
5. **OUTPUT › Export cover**.

---

## Project layout
```
razor-grit/
├── plugin/                 UXP plugin (load this folder in UXP Developer Tool)
│   ├── manifest.json
│   ├── index.html, styles.css
│   ├── icons/, img/        plugin icons; logo, grain, tab icons
│   └── js/
│       ├── looks.js        defaults, grades, light leaks, LOOKS library
│       ├── ps.js           Photoshop engine (batchPlay, modal runner, history)
│       ├── effects.js      all effects, the look runner, export
│       ├── autofit.js      auto-fit type engine, smart layouts, live re-fit
│       └── ui.js           panel UI, saved settings, user looks
├── dist/RazorGrit-2.1.0.ccx
├── dist/RazorGrit-Classic-2.1.jsx  Classic build for Photoshop CC 2015.5–2022 (incl. 2019)
├── dist/RazorGrit-Panel-2.1.zip     CEP docked panel for Photoshop CC 2015.5–2022 (incl. 2019) + installers
├── classic/parts/          Classic engine source (data is pulled from plugin/js by tools/build_classic.js)
├── cep/                    CEP panel: CSXS/manifest.xml, js/cep-bridge.js (UI → engine), jsx/bridge.jsx, installer/
├── legacy/RazorGrit.jsx    v1 ScriptUI version for Photoshop CS6
├── tools/                  build.sh (builds + tests all three), smoke*.js (mocked test runs), preview.html + shots.js, make_icons.py, make_assets.py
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
