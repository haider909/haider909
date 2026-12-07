// Builds tools/preview.html from plugin/index.html: the real panel running in a
// browser on the stateful Photoshop mock, with a simulated Layers + History
// view on the right (for testing and screenshots only).
const fs = require("fs"), path = require("path");
const src = fs.readFileSync(path.join(__dirname, "../plugin/index.html"), "utf8");
const inject = `
  <base href="../plugin/">
  <script src="../tools/mockps.js"></script>
  <script>
    /* Browser preview only: fake Photoshop so the panel runs outside Photoshop. */
    window.MOCK = makeMockPS({ width: 4000, height: 2250, title: "Dusk.jpg" });
    window.require = (m) => (m === "photoshop" ? MOCK.api : { storage: { localFileSystem: {} } });
  </script>
  <style>
    html.preview, html.preview body { height: auto; overflow: visible; background: #2b2b2b; }
    .preview-wrap { display: flex; gap: 16px; padding: 16px; align-items: flex-start; font-family: Inter, sans-serif; }
    .preview-panel { width: var(--pw, 340px); height: var(--ph, 900px); border: 1px solid #000; position: relative; }
    .preview-side { width: 300px; color: #ddd; font: 11px/1.45 "DejaVu Sans Mono", monospace; white-space: pre; background: #1e1e1e; border: 1px solid #000; padding: 10px; }
    .preview-side b { color: #ff8a4c; font-family: Inter, sans-serif; letter-spacing: 1px; }
  </style>`;
let html = src.replace("<head>", "<head>" + inject).replace('<html>', '<html class="preview">');
html = html.replace('<body>', '<body><div class="preview-wrap"><div class="preview-panel">').replace('</body>',
  `</div><div class="preview-side" id="side"></div></div>
  <script>
    function side() { const d = MOCK.doc; document.getElementById("side").innerHTML = "<b>LAYERS (simulated)</b>\\n" + MOCK.tree().replace(/</g, "&lt;") + "\\n\\n<b>HISTORY</b>\\n" + d.states.map((s, i) => (i === d.hsIdx ? "▶ " : "  ") + s.name).join("\\n"); }
    setInterval(side, 150); side();
  </script></body>`);
fs.writeFileSync(path.join(__dirname, "preview.html"), html);
console.log("wrote tools/preview.html");
