// Screenshot every tab of the panel preview (UI check only, Photoshop is mocked).
const { chromium } = require("playwright");
const path = require("path"), fs = require("fs");
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 340, height: 980 }, deviceScaleFactor: 2 });
  const errs = [];
  p.on("pageerror", (e) => errs.push(e.message));
  p.on("console", (m) => m.type() === "error" && errs.push(m.text()));
  await p.goto("file://" + path.join(__dirname, "preview.html"));
  const out = path.join(__dirname, "../docs");
  fs.mkdirSync(out, { recursive: true });
  for (const t of ["TYPE", "LOOKS", "MOTION", "FINISH", "GRADE", "EXPORT"]) {
    await p.click(`.tab:has-text("${t}")`);
    if (t === "LOOKS") await p.click(".card >> nth=2");
    await p.mouse.move(0, 0);
    await p.screenshot({ path: path.join(out, `panel-${t.toLowerCase()}.png`) });
  }
  console.log("errors:", JSON.stringify(errs));
  await b.close();
})();
