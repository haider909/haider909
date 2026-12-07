# HR COLOR LAB 1.2: cinematic color grading for Photoshop, by Haider Raza

**HR COLOR LAB** (HR for Haider Raza) is a docked Photoshop panel for cinematic color grading. It does grading only: exposure, tone, white balance, color wheels, split toning and HSL, plus halation, glow, dreamy diffusion, anamorphic streaks, film grain, vignette, cinema bars and 16 surreal filters, including a family of inverse effects. Every control is a slider, and every change is non-destructive and undoable.

| Grade | Optics | Film | Surreal | Looks |
|---|---|---|---|---|
| ![](docs/panel-grade.png) | ![](docs/panel-optics.png) | ![](docs/panel-film.png) | ![](docs/panel-surreal.png) | ![](docs/panel-looks.png) |

---

## How it works

### 1 · Smart Source first
Before anything is added, HR COLOR LAB turns your image into a **Smart Object** named `◉ SOURCE · …`. You can do it with **MAKE SMART** in the context bar, or it happens on your first change. If you select several layers, they are combined into one Smart Object. If the layer is already a Smart Object, it is used as it is. Your original pixels are never touched. **EDIT** opens the Smart Source's contents.

### 2 · A real, editable layer stack
```
◆ HR COLOR LAB                 group (violet), directly above the source
  ├ FILM     Cinema Bars · Film Grain · Vignette
  ├ FX       surreal color and inverse filters (act on the graded image)
  ├ GRADE    Bleach Bypass · Vibrance · Color Mixer · Split Toning ·
  │          Color Wheels · White Balance · Tone Curve · Exposure
  ├ OPTICS   Dreamy Diffusion · Anamorphic Streak · Glow & Bloom · Halation
  └ SCENE    surreal scene filters (mirror, prism, ghost, liquid)
◉ SOURCE · your image          Smart Object
```
The stack follows the light path. **SCENE** changes the image itself. **OPTICS** add glow from its highlights, the way a lens and film do. **GRADE** colors all of it, **FX** filters the graded result and **FILM** finishes it.

- Grade modules are real **adjustment layers**: Exposure, Curves, Color Balance, Hue/Saturation and Vibrance.
- Optics, grain, vignette and bars are their own layers and groups, built from your image. Opacity, tint and similar settings update live.
- A module only exists while it does something. Reset a module and its layer is removed; reset everything and only the Smart Source is left.

### 3 · Live sliders, smart rebuilds
When you change a value, HR COLOR LAB compares the new settings with what is already in the document and only changes that difference:
- **Live** parameters (curves, colors, amounts, blend modes) update the existing layer **while you drag**.
- Parameters marked **◆** (blur radius, threshold, grain size…) rebuild **only their own module** when you let go.
- Changing a SCENE filter rebuilds the optics too, so the glow follows the mirrored or prismed image.

### 4 · Undo and redo
- **Each change is one Photoshop history state**, named, for example, `HR COLOR LAB: Halation · Amount`. A whole slider drag is folded into a single state, so you never get one undo per pixel of mouse movement.
- **The sliders follow history in both directions.** Use Ctrl/Cmd+Z, the History panel, or the panel's own ↶ ↷ buttons (or Ctrl/Cmd+Z and Shift+Ctrl/Cmd+Z while the panel has focus). Each HR COLOR LAB history state is mapped to the settings that produced it, so the panel always shows what's in the document.
- **If a step fails, nothing happens.** The document is rolled back to exactly where it was, the sliders snap back, and the footer says what went wrong in plain words.
- A change that alters nothing in the document (for example, a hue on a module that is switched off) creates no history state.
- Your brush strokes and other edits in between are fine. Undoing past them lands on the right settings.

### 5 · Auto white balance
In **GRADE › White Balance**, **AUTO** measures your *original* image (the Smart Source, never the graded result) and finds the color of the light:
- **NEUTRAL** removes the cast completely: grays become gray.
- **KEEP MOOD** removes half, so golden hour stays golden and tungsten stays cozy.

It reads a downscaled copy of the pixels and ignores clipped and near-black areas. It averages the whole image, then refines using only the areas that look neutral, and blends in the brightest highlights. It then sets **Temperature** and **Tint** for you, as one undoable step. Nothing is hidden: fine-tune the sliders, or undo. The footer says what it found, for example *"warm light → Temperature −42, Tint +3"*, and warns when an image has few neutral tones.

Temperature and Tint work like a camera's white balance: a gain on each color channel that keeps overall brightness, with a soft shoulder so whites stay white. That is why AUTO can neutralize a cast in the shadows, mid-tones and highlights at the same time. It needs Photoshop 2023 (v24.2) or newer.

![Auto white balance](docs/panel-auto-wb.png)

### 6 · Guided tour
On first launch a 15-step spotlight tour walks through Smart Source, the five rooms, the Look Chart, sliders, modules, auto white balance, wheels, optics, film, surreal FX, looks, stills and undo/redo. Use **← →** to step, **Esc** to leave, and the **?** button to replay it any time.

![Tour](docs/tour-2-smart-source.png)

---

## The panel

**Header:** Undo · Redo · **A|B** (Before/After: hides the whole grade) · **?** tour
**Context bar:** what will become the Smart Source, or which layer is the Smart Source (**EDIT** opens it)
**Footer:** explains whatever you hover over, and reports results and errors

Every module card has a **power button** (bypass: hides it without losing the settings), a **↺ reset**, and an amber dot when it has changes. On every slider:
- **drag** for a live preview
- **Shift-drag** for fine control
- **double-click** (or Alt-click) to reset
- **click the number** to type a value

| Room | Controls (all sliders) |
|---|---|
| **GRADE** | **Look Chart**: your grade emulated live on a grey ramp and 8 memory colors (skin, deep skin, sky, foliage, sunset, neon, night, steel), original and graded side by side. **Grade Strength.** **Exposure & Tone:** Exposure (EV), Contrast, Pivot, Highlights, Shadows, Whites, Blacks, Film Fade, Roll-off (film shoulder). **White Balance:** **AUTO** (Neutral or Keep Mood), Temperature, Tint. **Color Wheels:** Lift, Gamma, Gain and Offset (hue and amount by dragging, a Level slider under each, exact values on request). **Split Toning:** shadow hue and amount, highlight hue and amount, Balance. **Color Mixer:** hue, saturation and lightness for reds, yellows, greens, cyans, blues and magentas. **Color & Density:** Vibrance, Saturation, Bleach Bypass. |
| **OPTICS** | **Halation:** Amount, Spread◆, Threshold◆, Hue, Saturation. **Glow & Bloom:** Amount, Radius◆, Threshold◆, Warmth. **Dreamy Diffusion:** Mist / Black Mist / Orton / Velvet, Amount, Softness◆, Haze. **Anamorphic Streak:** Amount, Length◆, Threshold◆, Hue. |
| **FILM** | **Film Grain:** presets (Fine 35, Vision 35, Super 16, Super 8), Amount, Size◆, Roughness◆, Color, Shadow Protect, Highlight Protect. **Vignette:** Amount (darken or brighten), Size◆, Feather◆, Roundness◆. **Cinema Bars:** 1.85, 2.00, 2.39, 2.76, Opacity. |
| **SURREAL** | 16 filters in three families, with preview tiles, plus Amount and a per-filter Character slider. **Color:** Aerochrome (infrared false color), Day for Night, Sabattier (solarization), Chroma Drift, Heat Vision, Neon Dream. **Inverse:** Inverse Cosmos (opposite colors, same light), Antimatter (opposite light, same colors), Film Negative (an uncut negative with its amber mask), Eclipse (only the shadows turn negative, behind a ring of black), X-Ray (a glowing radiograph), Channel Flip (inverts red, green or blue alone). **Scene:** Prism Split, Mirror Realm, Ghost Echo, Liquid Dream. |
| **LOOKS** | 22 original looks in Cinematic, Film Print, Moody, Dream and Surreal groups. Hover a look to preview it on the Look Chart; click to apply. Everything stays editable. **Stills:** grab the current grade, apply it to any image, export or import `.json` preset packs. **Stamp Final:** a merged copy on top. **Reset All.** |

### Built-in looks
| Group | Looks |
|---|---|
| Cinematic | Blockbuster · Scope Drama · Golden Epic · Arctic Thriller |
| Film Print | Warm Print · Super 8 Memory · Silver Bleach · Pastel Fable |
| Moody | Nocturne Noir · Neon Rain · Code Green · Desert Saga |
| Dream | Dream Sequence · Velvet Haze · Orton Bloom |
| Surreal | Infrared Dream · Moonlit · Fever Dream · Mirror World · Ultraviolet · Antimatter · Total Eclipse |

All looks are original recipes. Film-stock names are avoided on purpose.

---

## Install (Photoshop 2023 / v24 or newer, Windows and Mac)
Close Photoshop, then:

### The install wizard (recommended)
| | Download | What it does |
|---|---|---|
| **Windows** | `dist/HR-COLOR-LAB-1.2.0-Setup.exe` | A setup wizard (Welcome › Photoshop › Install › Finish). It lists the Photoshop 2023+ versions it found and lets you pick **Adobe's plugin installer** (recommended: the same as double-clicking the .ccx) or **copy into Photoshop's Plug-ins folder** (works without Creative Cloud; **Add a Photoshop folder…** for unusual locations). It checks that Photoshop is closed and never leaves two copies. Remove it in **Settings › Apps › HR COLOR LAB**. |
| **Mac** | `dist/HR-COLOR-LAB-1.2.0-Mac-Installer.zip` → **HR COLOR LAB Installer.app** | The same steps as native macOS dialogs. Copying asks for your password through the standard macOS prompt. Run it again to **update** or **uninstall**. |

Both wizards are unsigned, so the first launch shows a warning:
- **Windows SmartScreen:** click *More info › Run anyway*.
- **macOS:** right-click › *Open*. On macOS 15 and later, go to *System Settings › Privacy & Security › Open Anyway*.

### Everything in one download
**`dist/HR-COLOR-LAB-1.2.0-Photoshop2023-2026.zip`** contains both wizards plus these other ways to install:
1. **Double-click `HR-COLOR-LAB-1.2.0.ccx`.** Creative Cloud installs it. The `.bat` and `.command` scripts do the same from a terminal window.
2. **Copy it yourself:** put `HR COLOR LAB plugin folder` into `Photoshop 202x/Plug-ins/` and rename it to `HR COLOR LAB`.
3. **UXP Developer Tool:** Add Plugin › `plugin/manifest.json` › Load.

Then in Photoshop choose **Plugins › HR COLOR LAB** and dock the panel next to Layers. Details are in `installer/HOW TO INSTALL.txt`.

Requirements:
- RGB image, 8 or 16 bits per channel. The panel tells you if the mode needs changing.
- Select the layer you want to grade. A single-layer document needs no selection.

---

## For developers
```
hr-color-lab/
├── plugin/                 the UXP plugin (load this folder in UXP Developer Tool)
│   ├── manifest.json       manifest v5, PS 24.0+
│   ├── index.html, styles.css
│   ├── img/, icons/        generated by tools/make_assets.js
│   └── js/
│       ├── schema.js       every parameter (range, default, live or ◆ rebuild), sections, FX, looks
│       ├── math.js         slider values → curve points, color balance, HSL ranges; grade emulation for the Look Chart
│       ├── ps.js           Photoshop helpers (batchPlay + DOM)
│       ├── engine.js       Smart Source, layer stack, diff/plan/execute, history sync, commit queue
│       ├── widgets.js      sliders, color wheels, chips
│       ├── ui.js           tabs, modules, Look Chart, looks, stills, header
│       └── tour.js         the guided tour
├── tools/
│   ├── mockps.js           stateful Photoshop mock: layer tree, modal scopes, history states; throws where Photoshop would refuse
│   ├── smoke.js            end-to-end engine tests (444 checks)
│   ├── build_preview.js    → preview.html: the real panel in a browser on the mock, with simulated Layers/History
│   ├── shots.js            drives the panel in Chromium (drags, wheels, undo/redo, tour, every tab) and saves docs/*.png
│   ├── make_assets.js      logo, wheel, icons, look and FX thumbnails (rendered with math.js)
│   ├── build_installers.sh → dist/…-Setup.exe and …-Mac-Installer.zip (needs makensis for Windows)
│   ├── test_installers.js  runs the Mac wizard end to end with stand-ins; checks Setup.exe's contents
│   └── build.sh            tests + screenshots + .ccx + both wizards + install bundle
├── installer/              install guide, scripts and the wizards
│   ├── windows/setup.nsi   Windows setup wizard (NSIS 3, Modern UI)
│   ├── mac/installer.sh    Mac wizard (native dialogs), packaged as an .app with mac/Info.plist
│   └── art/                wizard icon (.ico/.icns) and images, from tools/make_installer_art.js
└── dist/
```
Run `bash tools/build.sh` (needs Node, Playwright, Python with Pillow, and NSIS 3 `makensis` for the Windows wizard). Tests run against a mock: there is no Photoshop in CI, so test the `.ccx` in real Photoshop before release, and the wizards on a real Windows PC and Mac.

**Adding a look:** add an entry to `CR.LOOKS` in `plugin/js/schema.js` (only the keys that differ from the defaults), then run `node tools/make_assets.js` to render its thumbnail.

```js
{ id: "my-look", name: "My Look", group: "Cinematic", desc: "What it does.",
  set: { tone_contrast: 20, lift_h: 200, lift_a: 30, hal_amt: 20, grain_amt: 15 } }
```

© Haider Raza: HR COLOR LAB
