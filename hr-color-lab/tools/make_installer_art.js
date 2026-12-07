// Artwork for the install wizards (Windows Setup.exe and the Mac Installer app):
// app icon at every size, the wizard's side panel and its header image.
// Renders PNGs with headless Chromium canvas into installer/art/src, then
// tools/art_convert.py turns them into icon.ico, icon.icns and the .bmp files.
// Usage: node tools/make_installer_art.js
const { chromium } = require("playwright");
const fs = require("fs"), path = require("path");
const OUT = path.join(__dirname, "../installer/art/src");

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.setContent("<html><body style='margin:0;background:#000'><span style='font-family:Inter;font-weight:300'>.</span><span style='font-family:Inter;font-weight:700'>.</span></body></html>");
  await p.evaluate(() => document.fonts.ready);
  const files = await p.evaluate(() => {
    const out = {};
    const AMBER = "#ff8a4c", TEAL = "#43d1c2", INKBG = "#0e1016";
    const cv = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")]; };
    const save = (name, c) => { out[name] = c.toDataURL("image/png"); };
    const rr = (x, X, Y, W, H, R) => { x.beginPath(); x.moveTo(X + R, Y); x.arcTo(X + W, Y, X + W, Y + H, R); x.arcTo(X + W, Y + H, X, Y + H, R); x.arcTo(X, Y + H, X, Y, R); x.arcTo(X, Y, X + W, Y, R); x.closePath(); };
    // anamorphic streak with a light point at (cx, y)
    function streak(x, w, y, cx, thick, glow) {
      const g = x.createLinearGradient(0, 0, w, 0);
      g.addColorStop(0, "rgba(67,209,194,0)"); g.addColorStop(Math.max(0.01, cx / w * 0.55), "rgba(67,209,194,.55)");
      g.addColorStop(cx / w, "rgba(255,190,140,1)"); g.addColorStop(Math.min(0.99, cx / w + (1 - cx / w) * 0.5), "rgba(255,138,76,.6)"); g.addColorStop(1, "rgba(255,138,76,0)");
      x.fillStyle = g; x.fillRect(0, y - thick / 2, w, thick);
      const rg = x.createRadialGradient(cx, y, 0, cx, y, glow);
      rg.addColorStop(0, "rgba(255,236,215,1)"); rg.addColorStop(0.3, "rgba(255,160,110,.75)"); rg.addColorStop(1, "rgba(255,138,76,0)");
      x.fillStyle = rg; x.fillRect(cx - glow, y - glow, glow * 2, glow * 2);
    }

    /* ---------- app icon: "HR" monogram on dark glass, streak + light point ---------- */
    function icon(S) {
      const [c, x] = cv(S, S), u = S / 1024;
      const pad = S <= 32 ? 0 : 60 * u, R = S <= 32 ? 6 * u * 8 : 200 * u;
      const bg = x.createLinearGradient(0, pad, 0, S - pad);
      bg.addColorStop(0, "#1b1e27"); bg.addColorStop(1, "#08090c");
      rr(x, pad, pad, S - 2 * pad, S - 2 * pad, R); x.fillStyle = bg; x.fill();
      x.save(); rr(x, pad, pad, S - 2 * pad, S - 2 * pad, R); x.clip();
      // a soft amber bloom behind the letters
      const bl = x.createRadialGradient(S * 0.5, S * 0.56, 0, S * 0.5, S * 0.56, S * 0.5);
      bl.addColorStop(0, "rgba(255,138,76,.20)"); bl.addColorStop(1, "rgba(255,138,76,0)");
      x.fillStyle = bl; x.fillRect(0, 0, S, S);
      streak(x, S, S * 0.66, S * 0.5, Math.max(1, 10 * u), 90 * u);
      x.restore();
      x.fillStyle = AMBER; x.textAlign = "center"; x.textBaseline = "alphabetic";
      x.font = "700 " + Math.round(430 * u) + "px Inter";
      x.fillText("HR", S / 2, S * 0.6);
      if (S >= 128) {
        x.fillStyle = "#e9ebf1"; x.font = "300 " + Math.round(92 * u) + "px Inter";
        const word = "COLOR LAB", sp = 20 * u;
        let wsum = 0; for (const ch of word) wsum += x.measureText(ch).width + sp; wsum -= sp;
        let px = S / 2 - wsum / 2; x.textAlign = "left";
        for (const ch of word) { x.fillText(ch, px, S * 0.82); px += x.measureText(ch).width + sp; }
      }
      // inner edge highlight
      if (S >= 64) { rr(x, pad + 1.5 * u, pad + 1.5 * u, S - 2 * pad - 3 * u, S - 2 * pad - 3 * u, R); x.strokeStyle = "rgba(255,255,255,.08)"; x.lineWidth = Math.max(1, 4 * u); x.stroke(); }
      return c;
    }
    for (const s of [16, 24, 32, 48, 64, 128, 256, 512, 1024]) save("icon-" + s + ".png", icon(s));

    /* ---------- wizard side panel (welcome / finish pages): 164 x 314, drawn at 2x then scaled ---------- */
    {
      const W = 164, H = 314, k = 2;
      const [c, x] = cv(W * k, H * k);
      x.scale(k, k);
      const bg = x.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, "#161922"); bg.addColorStop(1, "#08090c");
      x.fillStyle = bg; x.fillRect(0, 0, W, H);
      const bl = x.createRadialGradient(W * 0.5, 120, 0, W * 0.5, 120, 120);
      bl.addColorStop(0, "rgba(255,138,76,.16)"); bl.addColorStop(1, "rgba(255,138,76,0)");
      x.fillStyle = bl; x.fillRect(0, 0, W, H);
      x.fillStyle = AMBER; x.textAlign = "center"; x.font = "700 64px Inter"; x.fillText("HR", W / 2, 128);
      streak(x, W, 146, W / 2, 1.4, 16);
      x.fillStyle = "#eef0f4"; x.font = "300 15px Inter";
      const word = "COLOR LAB", sp = 3.2;
      let wsum = 0; for (const ch of word) wsum += x.measureText(ch).width + sp; wsum -= sp;
      let px = W / 2 - wsum / 2; x.textAlign = "left";
      for (const ch of word) { x.fillText(ch, px, 172); px += x.measureText(ch).width + sp; }
      x.textAlign = "center"; x.fillStyle = "#8b91a1"; x.font = "500 8px Inter";
      x.fillText("CINEMATIC GRADING", W / 2, 192);
      x.fillStyle = AMBER; x.font = "700 8px Inter"; x.fillText("BY HAIDER RAZA", W / 2, 205);
      // the Look Chart motif: a grey ramp and memory colors along the bottom
      const sw = ["#d49b7a", "#8a5a3c", "#6fa7d8", "#4f8a3e", "#ff8a4c", "#ff2e88", "#1c2b44", "#9aa3ad"];
      for (let i = 0; i < 16; i++) { const v = Math.round(12 + i * 15); x.fillStyle = "rgb(" + v + "," + v + "," + (v + 4) + ")"; x.fillRect(14 + i * 8.5, 262, 8.5, 9); }
      sw.forEach((s, i) => { x.fillStyle = s; x.fillRect(14 + i * 17, 275, 15.5, 9); });
      x.fillStyle = "rgba(67,209,194,.9)"; x.fillRect(14, 292, 22, 1.5);
      const [c2, x2] = cv(W, H); x2.imageSmoothingQuality = "high"; x2.drawImage(c, 0, 0, W, H);
      save("wizard.png", c2);
    }

    /* ---------- wizard header image: 150 x 57 (top right of the inner pages) ---------- */
    {
      const W = 150, H = 57, k = 2;
      const [c, x] = cv(W * k, H * k);
      x.scale(k, k);
      x.fillStyle = INKBG; x.fillRect(0, 0, W, H);
      streak(x, W, 30, 44, 1, 9);
      x.fillStyle = AMBER; x.font = "700 20px Inter"; x.textBaseline = "middle"; x.fillText("HR", 12, 30);
      x.fillStyle = "#eef0f4"; x.font = "300 12px Inter";
      let px = 56; for (const ch of "COLOR LAB") { x.fillText(ch, px, 30.5); px += x.measureText(ch).width + 1.6; }
      const [c2, x2] = cv(W, H); x2.imageSmoothingQuality = "high"; x2.drawImage(c, 0, 0, W, H);
      save("header.png", c2);
    }
    void TEAL;
    return out;
  });
  fs.mkdirSync(OUT, { recursive: true });
  for (const [name, url] of Object.entries(files)) fs.writeFileSync(path.join(OUT, name), Buffer.from(url.split(",")[1], "base64"));
  console.log("wrote", Object.keys(files).length, "installer images");
  await b.close();
})();
