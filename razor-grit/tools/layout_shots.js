// Renders every Smart Layout (tools/layout_preview.html) and writes:
//   docs/layouts.png                 contact sheet of all layouts
//   plugin/img/layouts/<id>.jpg      the 192 px thumbnails shown in the panel
// Run after tools/build_cep.js (it reads the generated data.js), then rebuild.
const fs = require("fs"), path = require("path");
const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1 });
  await p.goto("file://" + path.join(__dirname, "layout_preview.html"));
  await p.waitForFunction(() => document.title === "done", null, { timeout: 60000 });
  await p.screenshot({ path: path.join(__dirname, "../docs/layouts.png"), fullPage: true });
  const thumbs = await p.evaluate(() => Array.from(document.querySelectorAll("canvas")).map((c, i) => {
    const t = document.createElement("canvas"); t.width = t.height = 192;
    const x = t.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(c, 0, 0, 192, 192);
    return [RG.LAYOUTS[i].id, t.toDataURL("image/jpeg", 0.85).split(",")[1]];
  }));
  const dir = path.join(__dirname, "../plugin/img/layouts");
  fs.mkdirSync(dir, { recursive: true });
  for (const [id, data] of thumbs) fs.writeFileSync(path.join(dir, id + ".jpg"), Buffer.from(data, "base64"));
  console.log("layouts:", thumbs.length, "thumbnails");
  await b.close();
})();
