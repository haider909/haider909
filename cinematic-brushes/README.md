# Cinematic Atmosphere: Photoshop Brush Bundle

**72 high-resolution brushes** (up to 2400 px) for skies, weather, light and cinematic finishing:
clouds, fog, smoke, grass, rain, lightning, moon, sun rays, dust, particles, lens flares, bokeh, film grain and more.

![Demo scene painted with the brushes](previews/Demo%20Scene%20-%20made%20with%20the%20brushes.jpg)
*Every element above (moon, halo, clouds, lightning, fog, mist, grass, rain, dust, flare, vignette, grain) is a stamp from this bundle.*

![All brushes](previews/00%20All%20Brushes.png)

---

## Download
**`dist/Cinematic-Atmosphere-Brushes.zip`** contains everything below. Unzip it anywhere.

| In the zip | What it is |
|---|---|
| `Photoshop-Brushes/*.abr` | **Start here.** 9 brush sets, one per category, with names, spacing and scatter/jitter dynamics. |
| `Photoshop-Brushes/Compatibility/*.abr` | Same brushes in the older ABR format (name and spacing only). Use these if a main file won't load. |
| `Install-Brushes.jsx` | One-click backup installer. It builds every brush from the PNG tips using Photoshop's own *Define Brush Preset*. |
| `Brush-Tips-PNG/` | All 72 tips as black-on-white PNGs, for manual *Edit › Define Brush Preset* or for other apps. |
| `previews/` | Contact sheet for each category, plus the demo scene. |

## Install (Photoshop CC 2018 to 2026)
1. **Double-click** any `.abr` file in `Photoshop-Brushes`, or drag it onto the Photoshop window.
   You can also open **Window › Brushes**, then **☰ menu › Import Brushes…** and pick the files.
2. Each set appears as its own group in the Brushes panel. Every brush name starts with `CA <Category> - …`.

**If a set won't import:** try the matching file in `Photoshop-Brushes/Compatibility`.
**Still nothing?** Go to **File › Scripts › Browse…** and run `Install-Brushes.jsx`. Tick the categories you want and click Install.
Photoshop creates every brush itself, so this works in any version (CS3 to 2026). Afterwards, select the new brushes,
right-click › **New Brush Group**, and, if you like, use **☰ › Export Selected Brushes…** to save your own `.abr`.

## The brushes
**Clouds**: Cumulus Puff · Cumulus Bank · Towering Cumulus · Storm Cloud · Cloud Edge Detail · Soft Cloud Dab · Cloud Wisp · Cirrus Streaks · Stratus Layer

**Fog & Smoke**: Fog Bank · Ground Mist · Mist Patch · Soft Haze · Fog Texture · Smoke Wisp · Smoke Plume

**Grass**: Grass Clump · Tall Grass Line · Single Blade (scatter) · Grass Tuft · Wild Weeds & Seeds · Reeds & Wheat · Dry Grass

**Rain**: Rain Streaks · Heavy Rain (angled) · Drizzle · Rain Curtain · Drops on Glass · Rain Splash

**Lightning**: Lightning Bolt · Forked Lightning · Spider Lightning · Thin Strike · Bolt Core (no glow) · Lightning Flash Glow · Electric Arcs

**Moon**: Full Moon · Gibbous Moon · Half Moon · Crescent Moon · Moon Glow · Moon Halo Ring

**Sun & Light Rays**: God Rays · Rays Through Clouds · Parallel Light Beams · Window Light Shafts · Spotlight Cone · Sun Starburst · Radial Light Burst · Sun Disc Glow · Glint Star

**Dust & Particles**: Dust Specks · Floating Dust Motes · Dust Storm · Dust Kick-up · Sparkles · Fireflies · Snow · Embers · Ash & Debris

**Cinematic FX**: Anamorphic Flare Streak · Lens Flare Orbs · Bokeh Round · Bokeh Hexagon · Light Leak · Film Grain · Film Scratches & Dust · Star Field · Milky Way · Bird Flock · Spark Burst · Soft Vignette

## How to get the cinematic look
- **Always paint on a new layer**, so you can change the blend mode, opacity and color afterwards.
- **Lights** (rays, sun, moon glow, lightning, flares, bokeh, sparks, fireflies, dust motes) look best on a layer set to **Screen**, **Linear Dodge (Add)** or **Color Dodge**.
  Paint them in a tinted color (warm orange for sunset, cold blue for night), not pure white.
- **Clouds, fog and smoke**: one or two clicks at 40–70 % brush opacity. Use a lighter color than the sky for lit clouds and a darker one for storm clouds.
  Stack several stamps at different sizes for depth, then add a little Gaussian Blur to the farthest layer.
- **Grass and reeds**: paint in near-black for silhouettes. *Single Blade (scatter)* and *Grass Tuft* already have scatter and size jitter, so just drag along the ground.
- **Rain and particles**: stamp once, then press **Ctrl/Cmd+T** to stretch or rotate. Add **Filter › Blur › Motion Blur** for extra speed.
- **Lightning**: stamp *Lightning Flash Glow* first (Screen, low opacity), then the bolt. *Bolt Core (no glow)* lets you build your own glow with an Outer Glow layer style.
- **Moon**: the moon brushes paint the surface detail. Put *Moon Glow* or *Moon Halo Ring* behind it on a Screen layer.
- Press **[ ]** to resize, and use **Brush Settings (F5) › Flip X** to mirror a stamp.
- Most "stamp" brushes (moon, rays, lightning, flares) are set to 1000 % spacing, so dragging gives one clean stamp instead of a smear.

## Rebuilding / editing (for developers)
Every tip is generated procedurally, and the build is seeded, so it reproduces exactly:
```
pip install numpy scipy pillow
python3 tools/build.py        # renders the tips, writes the .abr + PNGs + previews, then verifies every file
python3 tools/demo.py         # renders the demo scene from the tips
python3 tools/build.py --only Clouds   # re-render one category after editing tools/tips.py
```
`tools/abrfile.py` writes ABR 6.1 (sampled tips plus brush-preset descriptors) and ABR 2, and includes a reader used to check the output.
All 144 brushes were also loaded in GIMP 2.10's independent `.abr` importer with matching names and sizes.

## License
Free for personal and commercial artwork (album covers, posters, thumbnails, film/VFX stills, prints).
Please don't resell or redistribute the brushes themselves as a brush pack.
