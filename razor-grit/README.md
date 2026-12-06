# RAZOR GRIT — by Haider Raza

**Grunge Type · Kinetic Type · Final Touch · Color Grade**
A Photoshop plugin for album cover work, designed and named for **Haider Raza**, album cover designer and music producer.

One panel with four tabs. Each button builds a finished, editable effect as named layers and groups, and each effect is a **single undo step**.

---

## Install (Photoshop CS6 to 2026, Windows and Mac)

**Option A: permanent menu item (recommended)**
1. Quit Photoshop.
2. Copy `RazorGrit.jsx` into the Photoshop Scripts folder:
   - **Windows:** `C:\Program Files\Adobe\Adobe Photoshop <version>\Presets\Scripts\`
   - **Mac:** `/Applications/Adobe Photoshop <version>/Presets/Scripts/`
3. Start Photoshop and open your cover. Run **File › Scripts › Razor Grit - by Haider Raza**.

**Option B: run without installing**
Open **File › Scripts › Browse…** and pick `RazorGrit.jsx`.

> Tip: to launch it with one key, go to **Edit › Keyboard Shortcuts › Application Menus › File › Scripts › Razor Grit** and assign a key such as `F9`. You can also record an Action that runs the script.

---

## What's inside

### TYPE
| Tool | What it does |
|---|---|
| **Create Type** | Adds a centered text layer with your font (PostScript name), size, tracking, hex color and ALL CAPS. Use `\|` for a new line. |
| **Grunge It** | Makes a rasterized copy and roughens the edges (ripple), adds ink/print texture and **eroded, worn ink** in a layer mask. Paint the mask white to bring letters back, black to wear them down more. The original stays hidden as `(editable)`. |
| **Neon Glow** | A three-pass neon (haze, glow, core) in any hex color, placed under your type. |

### KINETIC
| Tool | What it does |
|---|---|
| **Echo / Repeat Trail** | 1–30 copies with X/Y offset, shrink, rotation and fade. You can turn them into **hollow outline echoes**, the classic kinetic poster look. |
| **Motion Smear** | A two-pass directional motion trail behind the letters, at any angle. |
| **Warp** | Wave, Flag, Arc, Bulge, Twist, Fisheye and more. Live text stays editable. Pixel layers get a wave filter instead. |
| **RGB Split** | Splits the layer into red, green and blue channel copies with an offset, for a glitch look. |
| **Slice Glitch** | Randomly shifts horizontal slices of the letters. |
| **Zoom Burst** | Radial zoom-blur trails for a speed or explosion feel. |

### FINISH (overlays for the final touch)
All finish layers collect in a **`RAZOR GRIT // FINISH`** group that stays at the top of the stack.

| Tool | What it does |
|---|---|
| **Film Grain** | Mono or color grain with amount, size and opacity, on an Overlay layer. |
| **Glow + Bloom** | Stamps the visible image, isolates the highlights and adds a tight glow plus a wide bloom in Screen mode. |
| **Dust & Scratches** | White specks and vertical scratches, like an old record sleeve. |
| **Vignette** | Amount and softness controls. |
| **Light Leak** | Warm Burn, Magenta Haze, Cold Leak, Red Room or Toxic, placed in any corner or a random one. |
| **Chromatic Aberration** | Radial red/blue fringing toward the edges, like a real lens. |
| **Crisp (High Pass)** | Sharpening on an Overlay layer. |
| **VHS Lines** | Horizontal tape-noise streaks. |
| **Grunge Texture** | A paper/concrete texture overlay. |

### GRADE / ONE-CLICK
- **12 color grades** built from real adjustment layers (Curves, Gradient Map, Color Balance, Hue/Sat, Solid Fill): Teal & Orange, Faded Film, Midnight Blue, Blood Noir, Sepia Dust, Acid Rave, Mono Noir, Golden Hour, Cyber Neon, Cold Steel, Bleach Bypass and Purple Haze. Intensity sets the group opacity. Open the group to fine-tune.
- **RAZOR FINISH:** one click runs grade, crisp, glow, chromatic aberration, light leak, vignette, texture, grain and dust. Tick the steps you want.
- **Export sRGB JPG:** flattens a copy, can resize to **3000 px** (the Spotify / Apple Music / DistroKid spec), converts to sRGB and saves a maximum-quality JPG. Your PSD is left as it is.

---

## Workflow that works well
1. Build the background and artwork.
2. **TYPE › Create Type**, then **Grunge It**.
3. Select the type layer and add movement in **KINETIC**: Echo with outlines, then a light RGB Split.
4. **GRADE › pick a look › RAZOR FINISH**.
5. **Export sRGB JPG**.

## Notes
- The plugin works in RGB at 8 or 16 bits per channel. It offers to convert CMYK or Grayscale files.
- Finish effects scale to the document size, using 3000 px as the reference, so they look the same on drafts and final files.
- Your slider settings are saved between sessions.
- If a font name doesn't apply, Photoshop falls back to its default font. Use the font's **PostScript name**, for example `BebasNeue-Regular` rather than `Bebas Neue`.

© Haider Raza: RAZOR GRIT v1.0
