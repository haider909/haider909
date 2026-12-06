// Smoke test: runs every effect and look against a mocked Photoshop to catch
// JS runtime errors (typos, bad references). It does NOT validate descriptors.
const vm = require("vm"), fs = require("fs"), path = require("path");
let nextId = 1, calls = [];
function mkLayer(name, kind) {
  const l = { id: nextId++, name, kind: kind || "pixel", visible: true, opacity: 100, blendMode: "normal",
    isBackgroundLayer: false, layers: kind === "group" ? [] : undefined,
    bounds: { left: 100, top: 100, right: 900, bottom: 400 },
    async move() {},
    async translate(dx, dy) { const b = l.bounds; l.bounds = { left: b.left + dx, right: b.right + dx, top: b.top + dy, bottom: b.bottom + dy }; },
    async scale(fx, fy) { const b = l.bounds, cx = (b.left + b.right) / 2, cy = (b.top + b.bottom) / 2, w = (b.right - b.left) * fx / 200, h = (b.bottom - b.top) * fy / 200;
      l.bounds = { left: cx - w, right: cx + w, top: cy - h, bottom: cy + h }; },
    async rotate() {}, async delete() { doc.layers = doc.layers.filter(x => x !== l); },
    async rasterize() { l.kind = "pixel"; } };
  return l;
}
const doc = { id: 1, width: 3000, height: 3000, resolution: 300, layers: [], activeLayers: [],
  async createLayerGroup(o) { const g = mkLayer(o.name, "group"); doc.layers.unshift(g); return g; },
  async duplicate() { return Object.assign({}, doc, { async flatten() {}, async resizeImage() {}, saveAs: { async jpg() {}, async png() {} }, async closeWithoutSaving() {} }); } };
const text = mkLayer("TYPE", "text"); doc.layers.push(text); doc.activeLayers = [text];
const bg = mkLayer("Background"); bg.isBackgroundLayer = true; doc.layers.push(bg);
const ps = { app: { activeDocument: doc, async createDocument() {} },
  core: { async executeAsModal(f) { return f({ hostControl: { async suspendHistory() { return 1; }, async resumeHistory() {} }, reportProgress() {} }); } },
  action: { addNotificationListener() {}, async batchPlay(list) { for (const d of list) {
      calls.push(d._obj);
      if (d._obj === "make" || d._obj === "duplicate" || d._obj === "placeEvent" || d._obj === "mergeLayersNew") {
        const isGroup = d._target && d._target[0] && d._target[0]._ref === "layerSection";
        const l = mkLayer((d.using && d.using.name) || d.name || d._obj, isGroup ? "group" : "pixel"); doc.layers.unshift(l); doc.activeLayers = [l]; }
      if (d._obj === "select") { const l = doc.layers.find(x => x.id === d._target[0]._id); if (l) doc.activeLayers = [l]; }
    } return list.map(() => ({})); } },
  constants: { LayerKind: { GROUP: "group", TEXT: "text", SMARTOBJECT: "smartObject" }, ElementPlacement: {}, BlendMode: {}, AnchorPosition: {}, RasterizeType: {}, ResampleMethod: {} } };
const win = {}; const toasts = [];
const ctx = vm.createContext({ window: win, console, require: (m) => m === "photoshop" ? ps : {}, setTimeout, Set });
const dir = path.join(__dirname, "../plugin/js");
for (const f of ["looks.js", "ps.js", "effects.js", "autofit.js"]) vm.runInContext(fs.readFileSync(path.join(dir, f), "utf8"), ctx, { filename: f });
const RG = win.RG; RG.toast = (m, e) => toasts.push([m, !!e]);
(async () => {
  const S = Object.assign({}, RG.DEFAULTS);
  const fx = RG.fx; let fails = 0;
  const tests = Object.entries({ createType: fx.createType, grunge: fx.grunge, neon: fx.neon, typeStyles: fx.typeStyles, echo: fx.echo,
    echoTint: (s) => fx.echo(Object.assign({}, s, { echoOutline: false, echoTintOn: true })), smear: fx.smear, warp: fx.warp, rgbSplit: fx.rgbSplit,
    slice: fx.slice, zoom: fx.zoom, grain: fx.grain, glow: fx.glow, halation: fx.halation, clarity: fx.clarity, crisp: fx.crisp, chroma: fx.chroma,
    vignette: fx.vignette, leak: fx.leak, dust: fx.dust, vhs: fx.vhs, texture: fx.texture, placeTexture: (s) => fx.placeTexture(s, "tok"),
    razorFinish: fx.razorFinish, newCover: fx.newCover, exportCover: (s) => fx.exportCover(s, {}) });
  for (const mode of ["stack", "fit", "fill"]) for (const area of ["canvas", "top", "bottomhalf"])
    tests.push([`autoFit:${mode}:${area}`, (s) => RG.fit.autoFit(Object.assign({}, s, { fitMode: mode, fitArea: area, fitVertical: mode === "fit" }))]);
  tests.push(["refit", (s) => RG.fit.refit(s, false)]);
  tests.push(["refitToArea", (s) => RG.fit.refit(s, true)]);
  for (const L of RG.LAYOUTS) tests.push(["layout:" + L.id, (s) => RG.fit.buildLayout(Object.assign({}, s, { layout: L.id }))]);
  for (const g of Object.keys(RG.GRADES)) tests.push(["grade:" + g, (s) => fx.grade(s, g)]);
  for (const lk of RG.LOOKS) tests.push(["look:" + lk.name, (s) => fx.applyLook(s, lk, { withType: true, strength: 80 })]);
  for (const [name, fn] of tests) {
    doc.activeLayers = [text]; text.kind = "text"; toasts.length = 0;
    await RG.ps.run(name, () => fn(S));
    const err = toasts.find(t => t[1]);
    if (err) { fails++; console.log("FAIL", name, "->", err[0]); }
  }
  for (const lk of RG.LOOKS) {
    if (!RG.GRADES[lk.set.grade]) { fails++; console.log("FAIL look grade missing", lk.name); }
    for (const st of lk.steps) if (!["grade","clarity","crisp","glow","halation","chroma","leak","vignette","texture","grain","dust","vhs"].includes(st)) { fails++; console.log("FAIL step", lk.name, st); }
  }
  console.log(`${tests.length} effects/looks/grades run, ${fails} failures, ${calls.length} batchPlay calls`);
  if (fails) process.exit(1);
})();

// geometry check: STACK lines end up exactly box-wide and inside the box
(async () => {
  await new Promise((r) => setTimeout(r, 50));
  const RG = win.RG;
  doc.layers = []; nextId = 1000;
  const S = Object.assign({}, RG.DEFAULTS, { fitText: "NIGHT\nDRIVE\nFOREVER", fitMode: "stack", fitArea: "canvas", fitMargin: 8, fitGap: 3 });
  await RG.ps.run("geom", () => RG.fit.autoFit(S));
  const lines = doc.layers.filter((l) => ["NIGHT", "DRIVE", "FOREVER"].includes(l.name));
  const m = 3000 * 0.08, bw = 3000 - 2 * m;
  const w = lines.map((l) => l.bounds.right - l.bounds.left);
  const top = Math.min(...lines.map((l) => l.bounds.top)), bot = Math.max(...lines.map((l) => l.bounds.bottom));
  const sameWidth = w.every((x) => Math.abs(x - w[0]) < 0.5);
  const fillsBox = Math.abs(w[0] - bw) < 0.5 || (Math.abs(top - m) < 0.5 && Math.abs(bot - (3000 - m)) < 0.5);
  const ok = lines.length === 3 && sameWidth && fillsBox && top >= m - 0.5 && bot <= 3000 - m + 0.5;
  if (!ok) process.exitCode = 1;
  console.log("stack geometry:", ok ? "OK" : "WRONG", lines.map((l) => [l.name, Math.round(l.bounds.left), Math.round(l.bounds.top), Math.round(l.bounds.right), Math.round(l.bounds.bottom)]));
})();
