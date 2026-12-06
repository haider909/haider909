// Mocked ExtendScript / Photoshop DOM used by smoke_classic.js and smoke_cep.js.
// It catches JS errors (bad names, typos, wrong arguments); it cannot validate
// Action Manager descriptors, which only Photoshop can.
const vm = require("vm");
// ---------- generic mocks ----------
const anyProxy = () => {
  const f = function () { return anyProxy(); };
  return new Proxy(f, {
    get: (t, k) => (k === Symbol.toPrimitive ? () => 0 : k === "length" ? 0 : k === "text" ? "" : anyProxy()),
    set: () => true, apply: () => anyProxy(), construct: () => anyProxy()
  });
};
const enumProxy = (name) => new Proxy({}, { get: (t, k) => (typeof k === "string" ? name + "." + k : undefined) });
const UV = (v) => ({ value: v, as: () => v });
class Desc { constructor() { this.calls = []; } }
const descProxy = () => new Proxy(new Desc(), { get: (t, k) => (k in t ? t[k] : (...a) => { t.calls.push([k, a]); }) });

// ---------- layer tree ----------
let nid = 1;
function node(name, type, kind) {
  const n = {
    id: nid++, name, typename: type, kind: kind || "LayerKind.NORMAL", visible: true, opacity: 100, blendMode: "BlendMode.NORMAL",
    isBackgroundLayer: false, transparentPixelsLocked: false, parent: null, children: type === "LayerSet" ? [] : null,
    _b: [1100, 1350, 1900, 1650], textItem: {},
    get bounds() { return this._b.map(UV); }, get boundsNoEffects() { return this._b.map(UV); },
    get layers() { return this.children; },
    get artLayers() { return collection(this, "ArtLayer"); }, get layerSets() { return collection(this, "LayerSet"); },
    duplicate(rel, place) { const d = node(this.name + " copy", this.typename, this.kind); d._b = this._b.slice(); insert(d, rel || this, place || "ElementPlacement.PLACEBEFORE"); doc.activeLayer = d; return d; },
    move(rel, place) { detach(this); insert(this, rel, place); },
    translate(dx, dy) { const b = this._b; this._b = [b[0] + dx, b[1] + dy, b[2] + dx, b[3] + dy]; },
    resize(fx, fy) { const b = this._b, cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2, w = (b[2] - b[0]) * fx / 200, h = (b[3] - b[1]) * fy / 200; this._b = [cx - w, cy - h, cx + w, cy + h]; },
    rotate() { const b = this._b, cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2, w = (b[2] - b[0]) / 2, h = (b[3] - b[1]) / 2; this._b = [cx - h, cy - w, cx + h, cy + w]; },
    remove() { detach(this); }, rasterize() { this.kind = "LayerKind.NORMAL"; },
    merge() { const m = node(this.name, "ArtLayer"); insert(m, this, "ElementPlacement.PLACEBEFORE"); detach(this); return m; }
  };
  return new Proxy(n, { get: (t, k) => (k in t ? t[k] : typeof k === "string" && /^(apply|adjust)/.test(k) ? () => {} : k === "desaturate" ? () => {} : t[k]), set: (t, k, v) => { t[k] = v; return true; } });
}
function collection(parent, type) {
  const list = parent.children.filter((c) => c.typename === type);
  return Object.assign(list, {
    add() { const n = node(type === "LayerSet" ? "Group" : "Layer", type); const a = doc.activeLayer; if (a && a.parent === parent && parent !== doc) insert(n, a, "ElementPlacement.PLACEBEFORE"); else insertAt(parent, 0, n); doc.activeLayer = n; return n; },
    getByName(nm) { const f = list.find((x) => x.name === nm); if (!f) throw new Error("No such element"); return f; }
  });
}
function detach(n) { if (n.parent) { const a = n.parent.children; const i = a.indexOf(n); if (i >= 0) a.splice(i, 1); n.parent = null; } }
function insertAt(parent, i, n) { parent.children.splice(i, 0, n); n.parent = parent; }
function insert(n, rel, place) {
  if (/PLACEATBEGINNING|INSIDE/.test(place)) return insertAt(rel, 0, n);
  if (/PLACEATEND/.test(place)) return insertAt(rel, rel.children.length, n);
  const p = rel.parent || doc, i = p.children.indexOf(rel);
  insertAt(p, /PLACEAFTER/.test(place) ? i + 1 : i, n);
}

// ---------- document ----------
let doc, alerts = [];
const exp = { get doc() { return doc; }, get alerts() { return alerts; }, set alerts(v) { alerts = v; } };
function newDoc(withSelection) {
  nid = 1;
  doc = {
    typename: "Document", width: UV(3000), height: UV(3000), resolution: 300, mode: "DocumentMode.RGB", bitsPerChannel: "BitsPerChannelType.EIGHT",
    children: [], activeLayer: null,
    get layers() { return this.children; }, get artLayers() { return collection(this, "ArtLayer"); }, get layerSets() { return collection(this, "LayerSet"); },
    selection: {
      selectAll() {}, deselect() {}, fill() {}, select() {}, invert() {}, translate() {}, stroke() {}, feather() {},
      get bounds() { if (!withSelection) throw new Error("no selection"); return [UV(300), UV(1800), UV(2700), UV(2800)]; }
    },
    suspendHistory(n, c) { vm.runInContext(c, ctx); },
    duplicate() { return Object.assign(anyProxy(), { width: UV(3000), height: UV(3000) }); }
  };
  const bg = node("Background", "ArtLayer"); bg.isBackgroundLayer = true; insertAt(doc, 0, bg);
  const tx = node("TYPE", "ArtLayer", "LayerKind.TEXT"); insertAt(doc, 0, tx);
  doc.activeLayer = tx;
  app.activeDocument = doc;
  return doc;
}
const app = {
  documents: { length: 1, add() { const d = newDoc(); d.name = "new"; return d; } }, activeDocument: null, preferences: {}, foregroundColor: {}, backgroundColor: {}, displayDialogs: 0,
  charIDToTypeID: (s) => "c:" + s, stringIDToTypeID: (s) => "s:" + s, refresh() {}, bringToFront() {}
};
function executeAction(id, desc) {
  const calls = desc ? desc.calls : [];
  const isMaskOrChannel = calls.some((c) => c[0] === "putClass" && c[1][1] === "c:Chnl");
  if (id === "c:Plc ") { const n = node("Placed", "ArtLayer", "LayerKind.SMARTOBJECT"); n._b = [0, 0, 1200, 800]; const a = doc.activeLayer; if (a) insert(n, a, "ElementPlacement.PLACEBEFORE"); else insertAt(doc, 0, n); doc.activeLayer = n; return; }
  if (id === "c:MrgV" || id === "s:newPlacedLayer" || (id === "c:Mk  " && !isMaskOrChannel)) {
    if (id === "s:newPlacedLayer") { doc.activeLayer.kind = "LayerKind.SMARTOBJECT"; return; }
    const n = node(id === "c:MrgV" ? "Stamp" : "Adjustment", "ArtLayer");
    const a = doc.activeLayer;
    if (a && a.typename === "LayerSet" && id === "c:Mk  ") insertAt(a, 0, n); else if (a) insert(n, a, "ElementPlacement.PLACEBEFORE"); else insertAt(doc, 0, n);
    doc.activeLayer = n;
  }
}
const ctx = vm.createContext({
  executeActionGet(ref) {
    const c = ref.calls, has = (k, v) => c.some((x) => x[0] === k && (v == null || x[1].includes(v)));
    const flat = []; (function walk(p) { for (const l of p.children) { flat.push(l); if (l.children) walk(l); } })(doc);
    const d = (o) => ({ hasKey: (k) => k in o, getString: (k) => o[k], getInteger: (k) => o[k], getBoolean: (k) => o[k], getEnumerationValue: (k) => o[k] });
    if (has("putProperty", "c:NmbL")) return d({ "c:NmbL": flat.length });
    const idx = c.find((x) => x[0] === "putIndex");
    if (idx) return d({ "c:Nm  ": flat[flat.length - idx[1][1]].name });
    const l = doc.activeLayer; if (!l) throw new Error("no target");
    const o = { "c:Nm  ": l.name };
    if (l.typename === "LayerSet") o["s:layerSection"] = "s:layerSectionStart";
    if (l.isBackgroundLayer) o["c:Bckg"] = true;
    if (l.kind === "LayerKind.TEXT") o["c:Txt "] = {};
    if (l.kind === "LayerKind.SMARTOBJECT") o["s:smartObject"] = {};
    return d(o);
  },
  typeIDToStringID: (id) => String(id).replace(/^s:/, ""),
  app, executeAction, alert: (m) => alerts.push(String(m)), confirm: () => true, $: {},
  ActionDescriptor: function () { return descProxy(); }, ActionReference: function () { return descProxy(); }, ActionList: function () { return descProxy(); },
  SolidColor: function () { this.rgb = {}; }, UnitValue: (v) => UV(v),
  File: Object.assign(function (p) { return { exists: /\.(png|jpe?g)$/i.test(String(p || "")), name: String(p || "").split("/").pop(), fsName: String(p || ""), open() {}, read() { return ""; }, write() {}, close() {} }; }, { saveDialog: () => null, openDialog: () => null }),
  Folder: { userData: "/tmp" }, Window: function () { return anyProxy(); }, ScriptUI: anyProxy(),
  ...Object.fromEntries(["LayerKind", "ElementPlacement", "BlendMode", "AnchorPosition", "RasterizeType", "NoiseDistribution", "RippleSize",
    "Justification", "TextCase", "WarpStyle", "Direction", "WaveType", "UndefinedAreas", "RadialBlurMethod", "RadialBlurBest", "StrokeLocation",
    "ColorBlendMode", "DialogModes", "Units", "TypeUnits", "DocumentMode", "ChangeMode", "BitsPerChannelType", "SaveOptions", "ResampleMethod",
    "Intent", "FormatOptions", "Extension", "NewDocumentMode", "DocumentFill"].map((n) => [n, enumProxy(n)])),
  JPEGSaveOptions: function () {}, PNGSaveOptions: function () {}, console
});
module.exports = { ctx, app, newDoc, exp, load(code, filename) { vm.runInContext(code, ctx, { filename }); return ctx; } };
