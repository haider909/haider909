/* ======================================================================
   RAZOR GRIT — CEP bridge (Photoshop CC 2015.5 → 2022, incl. 2019)
   The same panel UI as the 2.1 UXP plugin, driving the Classic engine
   (jsx/host.jsx) through evalScript. Loaded after looks.js / data.js,
   before ui.js.
   (c) Haider Raza
   ====================================================================== */
(function () {
  "use strict";
  const RG = (window.RG = window.RG || {});
  RG.CEP = true;
  const CEP = window.__adobe_cep__;

  function evalScript(code) {
    return new Promise((resolve) => {
      if (!CEP) return resolve("ERR:Not running inside Photoshop.");
      CEP.evalScript(code, (r) => resolve(r == null ? "" : String(r)));
    });
  }
  RG.evalScript = evalScript;

  /* ---------- settings: panel (UXP style) -> Classic engine ---------- */
  const idx = (list, v, key) => { const i = list.findIndex((x) => (key ? x[key] : x[0]) === v); return i < 0 ? 0 : i; };
  const MODES = { stack: 0, fit: 1, fill: 2 };
  const ALIGN = { left: 0, center: 1, right: 2 };
  const VALIGN = { top: 0, middle: 1, bottom: 2 };
  const CORNER = { tl: 0, tr: 1, bl: 2, br: 3, random: 4 };
  const lines = (t) => String(t == null ? "" : t).replace(/\r\n|\r|\n/g, "|");
  function toClassic(src) {
    const o = Object.assign({}, src);
    if ("fitText" in o) o.fitText = lines(o.fitText);
    if ("layTitle" in o) o.layTitle = lines(o.layTitle);
    if ("layArtist" in o) o.layArtist = lines(o.layArtist);
    if ("laySub" in o) o.laySub = lines(o.laySub);
    if ("layExtra" in o) o.layExtra = lines(o.layExtra);
    if ("text" in o) o.text = lines(o.text);
    if ("fitMode" in o) o.fitMode = MODES[o.fitMode] || 0;
    if ("fitArea" in o) o.fitArea = idx(RG.FIT_AREAS, o.fitArea);
    if ("fitAlign" in o) o.fitAlign = ALIGN[o.fitAlign] == null ? 1 : ALIGN[o.fitAlign];
    if ("fitVAlign" in o) o.fitVAlign = VALIGN[o.fitVAlign] == null ? 1 : VALIGN[o.fitVAlign];
    if ("layout" in o) o.layout = idx(RG.LAYOUTS, o.layout, "id");
    if ("warpStyle" in o) o.warpStyle = idx(RG.WARPS, o.warpStyle);
    if ("leakStyle" in o) o.leakStyle = idx(RG.LEAKS, o.leakStyle, "id");
    if ("leakCorner" in o) o.leakCorner = CORNER[o.leakCorner] == null ? 1 : CORNER[o.leakCorner];
    if ("newSize" in o) o.newSize = Number(o.newSize) || 3000;
    if ("exportSize" in o) { o.exportW = Number(o.exportSize) || 0; delete o.exportSize; }
    if ("exportFmt" in o) { o.exportPng = o.exportFmt === "png"; delete o.exportFmt; }
    for (const k of ["fitLive", "smart", "tab"]) delete o[k];
    return o;
  }
  RG.toClassic = toClassic;

  /* ---------- engine calls: each returns a request the runner sends ---------- */
  const req = (act, extra) => (s) => ({ act, s: Object.assign(toClassic(s || RG.getS()), extra || {}) });
  RG.fx = {
    createType: req("create"), grunge: req("grunge"), neon: req("neon"), typeStyles: req("styles"),
    echo: req("echo"), smear: req("smear"), warp: req("warp"), rgbSplit: req("rgb"), slice: req("slice"), zoom: req("zoom"),
    grain: req("grain"), glow: req("glow"), halation: req("halation"), clarity: req("clarity"), crisp: req("sharpen"),
    chroma: req("ca"), vignette: req("vignette"), leak: req("leak"), dust: req("dust"), vhs: req("vhs"), texture: req("texture"),
    grade: req("grade"), razorFinish: req("all"), subject: req("subject"), setStrength: req("opacity"), toggleFinish: req("toggle"), newCover: req("newcover"),
    placeTexture: (s, token) => req("placetex", { texturePath: token })(s),
    exportCover: (s, f) => req("exportjpg", { exportPath: f.nativePath })(s),
    applyLook: (s, look, opts) => {
      opts = opts || {};
      const lookObj = { name: look.name, steps: look.steps || [], type: look.type || [], set: toClassic(look.set || {}) };
      return req("look", { lookObj, lookStrength: opts.strength == null ? 100 : opts.strength, lookWithType: !!opts.withType })(s);
    }
  };
  RG.fit = { autoFit: req("autofit"), refit: (s) => req("refit")(s), buildLayout: req("layout") };

  /* ---------- context (polled from Photoshop) ---------- */
  let ctx = { doc: false, kind: "", name: "", subject: false };
  const listeners = [];
  const notify = () => listeners.forEach((f) => { try { f(); } catch (e) {} });
  async function poll() {
    if (RG.busy) return;
    const r = await evalScript("RG_context()");
    const next = !r || /^ERR|EvalScript error/.test(r) ? { doc: false, kind: "", name: "" } : { doc: true, kind: r.split("\t")[0], name: r.split("\t")[1] || "", subject: r.split("\t")[2] === "1" };
    const changed = next.doc !== ctx.doc || next.kind !== ctx.kind || next.name !== ctx.name || next.subject !== ctx.subject;
    ctx = next;
    if (changed) notify();
  }
  /* No background timer: asking Photoshop while you type, transform or run a filter can crash
     PS 2019. The panel only checks when the mouse comes into it, or after one of its own actions. */
  let lastPoll = 0;
  const pollSoon = () => { const t = Date.now(); if (t - lastPoll < 800) return; lastPoll = t; poll(); };
  document.documentElement.addEventListener("mouseenter", pollSoon);
  window.addEventListener("focus", pollSoon);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) pollSoon(); });
  /* first check happens when you first point at the panel, never during Photoshop start-up */

  /* ---------- runner: one undo step per click, errors shown in the footer ---------- */
  RG.busy = false;
  async function run(label, fn, opts) {
    opts = opts || {};
    if (RG.busy) return;
    const replace = !!(opts.replace || RG.replaceNext);
    RG.replaceNext = false;
    let r;
    try { r = await fn(); } catch (e) { RG.toast(label + ": " + (e.message || e), true); return; }
    if (!r || !r.act) return;
    if (!ctx.doc && !opts.noDoc && r.act !== "newcover") await poll();
    if (!ctx.doc && !opts.noDoc && r.act !== "newcover") { RG.toast("Open your album art document first.", true); return; }
    RG.busy = true;
    RG.setBusy && RG.setBusy(true, label);
    try {
      const res = await evalScript("RG_run(" + JSON.stringify(r.act) + "," + JSON.stringify(r.s || {}) + "," + (replace ? "true" : "false") + ")");
      if (res === "OK") { if (!opts.quiet) RG.toast(label + " applied"); }
      else if (/^EvalScript error/.test(res) || res === "") RG.toast(label + ": the engine didn't load. Restart Photoshop, then reopen the panel.", true);
      else RG.toast(label + ": " + res.replace(/^ERR:/, ""), true);
    } finally {
      RG.busy = false;
      RG.setBusy && RG.setBusy(false);
      await poll();
      notify();
    }
  }

  const layerOf = () => (ctx.doc && ctx.kind && ctx.kind !== "none" ? { name: ctx.name, _kind: ctx.kind, isBackgroundLayer: ctx.kind === "background" } : null);
  RG.hasSubject = () => ctx.subject;
  RG.ps = {
    app: { get activeDocument() { if (!ctx.doc) return null; const l = layerOf(); return { activeLayers: l ? [l] : [] }; } },
    isText: (l) => l._kind === "text", isGroup: (l) => l._kind === "group", isSmart: (l) => l._kind === "smart",
    action: { addNotificationListener: (ev, cb) => listeners.push(cb) },
    bp: () => ({ act: "undo", s: {} }),
    progress: () => {},
    run
  };

  /* ---------- file dialogs: the bits of uxp.storage.localFileSystem the UI uses ---------- */
  const cfs = () => (window.cep && window.cep.fs) || null;
  const pick = (r) => (r && !r.err && r.data ? r.data : null);
  function fileObj(path) {
    return {
      nativePath: path, name: path.split(/[\\/]/).pop(),
      write: async (txt) => { const r = cfs().writeFile(path, txt); if (r.err) throw new Error("Couldn't write the file (" + r.err + ")"); },
      read: async () => { const r = cfs().readFile(path); if (r.err) throw new Error("Couldn't read the file (" + r.err + ")"); return r.data; }
    };
  }
  const localFileSystem = {
    async getFileForSaving(name, o) {
      if (!cfs()) throw new Error("File dialogs need Photoshop.");
      const p = pick(cfs().showSaveDialogEx("Save as", "", (o && o.types) || [], name));
      return p ? fileObj(p) : null;
    },
    async getFileForOpening(o) {
      if (!cfs()) throw new Error("File dialogs need Photoshop.");
      const p = pick(cfs().showOpenDialogEx(false, false, "Open", "", (o && o.types) || []));
      return p && p.length ? fileObj(p[0]) : null;
    },
    async createSessionToken(f) { return f.nativePath; }
  };
  window.require = (m) => {
    if (m === "uxp") return { storage: { localFileSystem } };
    throw new Error("Module " + m + " isn't available in the CEP panel.");
  };
})();
