/* ======================================================================
   RAZOR GRIT — panel UI
   (c) Haider Raza
   ====================================================================== */
(function () {
  "use strict";
  const RG = window.RG;
  const KEY = "razorgrit.settings.v2";
  const UKEY = "razorgrit.userLooks.v2";

  /* ---------- state ---------- */
  function load() {
    const s = Object.assign({}, RG.DEFAULTS);
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || "{}");
      for (const k in saved) if (k in RG.DEFAULTS && typeof saved[k] === typeof RG.DEFAULTS[k]) s[k] = saved[k];
    } catch (e) {}
    return s;
  }
  let S = load();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const userLooks = () => { try { return JSON.parse(localStorage.getItem(UKEY) || "[]"); } catch (e) { return []; } };
  const setUserLooks = (a) => localStorage.setItem(UKEY, JSON.stringify(a));

  /* ---------- status ---------- */
  const status = document.getElementById("status");
  let tmr = null;
  RG.toast = (msg, err) => {
    status.textContent = msg;
    status.className = "status " + (err ? "err" : "ok");
    clearTimeout(tmr);
    tmr = setTimeout(() => { status.className = "status"; status.textContent = "Ready. Every effect is one undo step."; }, err ? 9000 : 3500);
  };
  RG.setBusy = (on, label) => {
    document.getElementById("app").className = on ? "busy" : "";
    if (on) { status.className = "status"; status.textContent = "Working: " + label + "…"; }
  };
  document.getElementById("ver").textContent = "v" + RG.VERSION;

  /* ---------- tiny DOM helpers ---------- */
  function el(tag, cls, txt) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }
  const controls = {}; // key -> refresh fn

  function section(page, title, open) {
    const sec = el("div", "sec" + (open === false ? " closed" : ""));
    const h = el("div", "sec-h");
    h.appendChild(el("span", "", title));
    const chev = el("span", "chev", open === false ? "+" : "–");
    h.appendChild(chev);
    h.addEventListener("click", () => {
      const closed = sec.className.indexOf("closed") < 0;
      sec.className = "sec" + (closed ? " closed" : "");
      chev.textContent = closed ? "+" : "–";
    });
    const b = el("div", "sec-b");
    sec.appendChild(h);
    sec.appendChild(b);
    page.appendChild(sec);
    return b;
  }
  function slider(p, label, key, min, max, step) {
    const r = el("div", "row");
    r.appendChild(el("div", "lbl", label));
    const c = el("div", "ctl");
    const rng = el("input");
    rng.type = "range"; rng.min = min; rng.max = max; rng.step = step || 1; rng.value = S[key];
    const num = el("input", "num");
    num.type = "text"; num.value = S[key];
    rng.addEventListener("input", () => { S[key] = Number(rng.value); num.value = S[key]; save(); });
    num.addEventListener("change", () => {
      let v = Number(num.value);
      if (isNaN(v)) v = S[key];
      v = Math.max(min, Math.min(max, v));
      S[key] = v; rng.value = v; num.value = v; save();
    });
    c.appendChild(rng); c.appendChild(num); r.appendChild(c); p.appendChild(r);
    controls[key] = () => { rng.value = S[key]; num.value = S[key]; };
  }
  function text(p, label, key, isColor) {
    const r = el("div", "row");
    r.appendChild(el("div", "lbl", label));
    const c = el("div", "ctl");
    const t = el("input", "txt");
    t.type = "text"; t.value = S[key];
    let sw = null;
    const paint = () => { if (sw) sw.style.backgroundColor = "#" + String(S[key]).replace("#", ""); };
    t.addEventListener("input", () => { S[key] = isColor ? t.value.replace("#", "") : t.value; paint(); save(); });
    c.appendChild(t);
    if (isColor) { sw = el("div", "swatch"); c.appendChild(sw); paint(); }
    r.appendChild(c); p.appendChild(r);
    controls[key] = () => { t.value = S[key]; paint(); };
  }
  function check(p, label, key) {
    const l = el("label", "chk");
    const cb = el("input");
    cb.type = "checkbox"; cb.checked = !!S[key];
    cb.addEventListener("change", () => { S[key] = cb.checked; save(); });
    l.appendChild(cb); l.appendChild(el("span", "", label)); p.appendChild(l);
    controls[key] = () => { cb.checked = !!S[key]; };
  }
  function select(p, label, key, items) {
    const r = el("div", "row");
    r.appendChild(el("div", "lbl", label));
    const c = el("div", "ctl");
    const sel = el("select", "sel");
    for (const it of items) {
      const o = el("option", "", it[1]);
      o.value = it[0];
      sel.appendChild(o);
    }
    sel.value = S[key];
    sel.addEventListener("change", () => { S[key] = sel.value; save(); });
    c.appendChild(sel); r.appendChild(c); p.appendChild(r);
    controls[key] = () => { sel.value = S[key]; };
  }
  function hint(p, t) { p.appendChild(el("div", "hint", t)); }
  function buttons(p, list) {
    const g = el("div", "btns");
    for (const b of list) {
      const bt = el("div", "btn" + (b.cls ? " " + b.cls : ""), b.label);
      bt.addEventListener("click", () => { if (!RG.busy) b.fn(); });
      g.appendChild(bt);
    }
    p.appendChild(g);
    return g;
  }
  function refreshAll() { for (const k in controls) controls[k](); }
  const strip = (cols) => {
    const s = el("div", "strip");
    for (const c of cols) { const d = el("div"); d.style.backgroundColor = "#" + c; s.appendChild(d); }
    return s;
  };

  /* ---------- action wrappers ---------- */
  const run = (label, fn, opts) => RG.ps.run(label, () => fn(S), opts);
  function fs() { return require("uxp").storage.localFileSystem; }

  /* ---------- tabs ---------- */
  const tabsEl = document.getElementById("tabs");
  const body = document.getElementById("body");
  const pages = {};
  const TABS = ["LOOKS", "TYPE", "MOTION", "FINISH", "GRADE", "OUTPUT"];
  let current = localStorage.getItem("razorgrit.tab") || "LOOKS";
  function show(name) {
    current = name;
    localStorage.setItem("razorgrit.tab", name);
    for (const t of TABS) {
      pages[t].className = "page" + (t === name ? " on" : "");
      pages[t]._tab.className = "tab" + (t === name ? " on" : "");
    }
  }
  for (const t of TABS) {
    const tb = el("div", "tab", t);
    tb.addEventListener("click", () => show(t));
    tabsEl.appendChild(tb);
    const pg = el("div", "page");
    pg._tab = tb;
    body.appendChild(pg);
    pages[t] = pg;
  }

  /* ================================================================
     LOOKS
     ================================================================ */
  let genre = "All";
  let selected = null;
  const LP = pages.LOOKS;
  const chips = el("div", "chips");
  const grid = el("div", "grid");
  const box = el("div", "lookbox");
  LP.appendChild(chips);
  LP.appendChild(box);
  LP.appendChild(grid);

  function allLooks() {
    return RG.LOOKS.concat(userLooks().map((u) => Object.assign({ genre: "Mine", user: true }, u)));
  }
  function renderChips() {
    chips.innerHTML = "";
    for (const g of RG.GENRES) {
      const c = el("div", "chip" + (g === genre ? " on" : ""), g);
      c.addEventListener("click", () => { genre = g; renderChips(); renderGrid(); });
      chips.appendChild(c);
    }
  }
  function renderGrid() {
    grid.innerHTML = "";
    const list = allLooks().filter((l) => genre === "All" || l.genre === genre);
    if (!list.length) grid.appendChild(el("div", "hint", "No looks here yet. Save your own from the box above."));
    for (const lk of list) {
      const c = el("div", "card" + (selected && selected.id === lk.id ? " on" : ""));
      c.appendChild(strip(lk.sw || ["333333", "777777", "BBBBBB"]));
      c.appendChild(el("div", "card-n", lk.name));
      c.appendChild(el("div", "card-g", lk.genre));
      c.addEventListener("click", () => { selected = lk; renderGrid(); renderBox(); });
      c.addEventListener("dblclick", () => { selected = lk; renderGrid(); renderBox(); applySelected(); });
      grid.appendChild(c);
    }
  }
  function stepNames(lk) {
    const nice = { grade: "Grade (" + ((lk.set && lk.set.grade) || S.grade) + ")", crisp: "Crisp", clarity: "Clarity", glow: "Glow", halation: "Halation", chroma: "Chroma", leak: "Light leak", vignette: "Vignette", texture: "Texture", grain: "Grain", dust: "Dust", vhs: "VHS" };
    return lk.steps.map((s) => nice[s] || s).join("  ›  ");
  }
  function applySelected() {
    if (!selected) return RG.toast("Pick a look first.", true);
    const lk = selected;
    run("Look: " + lk.name, () => RG.fx.applyLook(S, lk, { strength: S.lookStrength, withType: S.lookWithType }));
  }
  function renderBox() {
    box.innerHTML = "";
    if (!selected) {
      box.appendChild(el("h3", "", "LOOKS"));
      hint(box, "One-click finishing recipes for album covers. Pick a look, double-click to apply. Each look lands in its own group, so you can change its strength later.");
    } else {
      box.appendChild(el("h3", "", selected.name.toUpperCase()));
      box.appendChild(strip(selected.sw || ["333333", "777777", "BBBBBB"]));
      hint(box, selected.desc || "Your saved look.");
      box.appendChild(el("div", "recipe", stepNames(selected)));
      if (selected.type && selected.type.length) {
        const tn = { grunge: "Grunge", neon: "Neon", echo: "Echo", smear: "Smear", rgbSplit: "RGB split", slice: "Slice glitch", zoom: "Zoom burst", warp: "Warp", typeStyles: "Styles" };
        box.appendChild(el("div", "recipe", "Type FX (optional): " + selected.type.map((t) => tn[t] || t).join(", ")));
      }
    }
    slider(box, "Strength", "lookStrength", 1, 100);
    check(box, "Also style the selected type layer", "lookWithType");
    const list = [{ label: "APPLY LOOK", cls: "primary big", fn: applySelected }];
    if (selected) list.push({ label: "LOAD SETTINGS", fn: () => { Object.assign(S, selected.set || {}); if (selected.steps) syncChain(selected.steps); save(); refreshAll(); RG.toast("Settings loaded. Tweak them in the other tabs."); } });
    if (selected && selected.user) list.push({ label: "DELETE", fn: () => { setUserLooks(userLooks().filter((u) => u.id !== selected.id)); selected = null; renderGrid(); renderBox(); } });
    buttons(box, list);
  }
  function syncChain(steps) {
    for (const k in S) if (k.indexOf("fin_") === 0) S[k] = steps.indexOf(k.slice(4)) >= 0;
  }

  // save / import / export user looks
  const mine = section(LP, "MY LOOKS  ·  SAVE / SHARE", false);
  hint(mine, "Saves your current settings and the RAZOR FINISH steps from the GRADE tab as a look you can reuse.");
  const nameRow = el("div", "row");
  const nameIn = el("input", "txt");
  nameIn.type = "text";
  nameIn.placeholder = "Look name, e.g. Haider Night Drive";
  nameRow.appendChild(nameIn);
  mine.appendChild(nameRow);
  buttons(mine, [
    {
      label: "SAVE CURRENT AS LOOK", cls: "primary", fn: () => {
        const nm = (nameIn.value || "").trim() || "My Look " + (userLooks().length + 1);
        const order = ["grade", "clarity", "crisp", "glow", "halation", "chroma", "leak", "vignette", "texture", "grain", "dust", "vhs"];
        const steps = order.filter((k) => S["fin_" + k]);
        if (!steps.length) return RG.toast("Tick some RAZOR FINISH steps in the GRADE tab first.", true);
        const g = RG.GRADES[S.grade];
        const set = Object.assign({}, S);
        const lk = { id: "u" + Date.now(), name: nm, sw: g ? g.sw : null, desc: "Saved by you.", set, steps };
        setUserLooks(userLooks().concat([lk]));
        nameIn.value = "";
        genre = "Mine"; selected = Object.assign({ genre: "Mine", user: true }, lk);
        renderChips(); renderGrid(); renderBox();
        RG.toast("Saved look: " + nm);
      }
    },
    {
      label: "EXPORT .JSON", fn: async () => {
        try {
          const f = await fs().getFileForSaving("RazorGrit-Looks.json", { types: ["json"] });
          if (!f) return;
          await f.write(JSON.stringify({ app: "RazorGrit", version: RG.VERSION, looks: userLooks() }, null, 2));
          RG.toast("Exported " + userLooks().length + " looks");
        } catch (e) { RG.toast("Export failed: " + e.message, true); }
      }
    },
    {
      label: "IMPORT .JSON", fn: async () => {
        try {
          const f = await fs().getFileForOpening({ types: ["json"] });
          if (!f) return;
          const data = JSON.parse(await f.read());
          const incoming = (data.looks || []).filter((l) => l && l.name && Array.isArray(l.steps));
          const have = userLooks();
          const ids = new Set(have.map((l) => l.id));
          incoming.forEach((l) => { if (!l.id || ids.has(l.id)) l.id = "u" + Date.now() + Math.floor(Math.random() * 1e4); });
          setUserLooks(have.concat(incoming));
          genre = "Mine"; renderChips(); renderGrid();
          RG.toast("Imported " + incoming.length + " looks");
        } catch (e) { RG.toast("Import failed: " + e.message, true); }
      }
    }
  ]);

  /* ================================================================
     TYPE
     ================================================================ */
  const TP = pages.TYPE;
  let b = section(TP, "CREATE TYPE");
  text(b, "Text", "text");
  hint(b, "Use | for a new line, e.g. NIGHT|DRIVE");
  text(b, "Font", "font");
  hint(b, "Use the PostScript name: Impact, Arial-Black, BebasNeue-Regular, Futura-Bold…");
  slider(b, "Size (px)", "size", 10, 1500);
  slider(b, "Tracking", "tracking", -200, 1000);
  text(b, "Color", "color", true);
  check(b, "ALL CAPS", "caps");
  buttons(b, [{ label: "CREATE TYPE LAYER", cls: "primary", fn: () => run("Create Type", RG.fx.createType) }]);

  b = section(TP, "GRUNGE");
  slider(b, "Erosion", "erosion", 0, 100);
  slider(b, "Rough edges", "rough", 0, 100);
  slider(b, "Ink texture", "texture", 0, 100);
  hint(b, "The original stays hidden as (editable). Erosion is a real layer mask: paint white to restore letters, black to wear more.");
  buttons(b, [{ label: "GRUNGE IT", cls: "primary", fn: () => run("Grunge Type", RG.fx.grunge) }]);

  b = section(TP, "NEON GLOW");
  text(b, "Glow color", "glowColor", true);
  slider(b, "Radius", "glowRad", 1, 150);
  buttons(b, [{ label: "ADD NEON GLOW", fn: () => run("Neon Glow", RG.fx.neon) }]);

  b = section(TP, "TYPE STYLES  (live layer effects)", false);
  check(b, "Stroke", "styStroke");
  slider(b, "Stroke size", "styStrokeW", 1, 60);
  text(b, "Stroke color", "styStrokeC", true);
  check(b, "Drop shadow", "styShadow");
  slider(b, "Distance", "styShadowD", 0, 200);
  slider(b, "Opacity", "styShadowOp", 0, 100);
  check(b, "Outer glow (uses neon color/radius)", "styGlow");
  buttons(b, [{ label: "APPLY STYLES", fn: () => run("Type Styles", RG.fx.typeStyles) }]);

  /* ================================================================
     MOTION
     ================================================================ */
  const MP = pages.MOTION;
  b = section(MP, "ECHO / REPEAT TRAIL");
  slider(b, "Copies", "echoCount", 1, 30);
  slider(b, "Offset X", "echoX", -400, 400);
  slider(b, "Offset Y", "echoY", -400, 400);
  slider(b, "Shrink %", "echoScale", -20, 20);
  slider(b, "Rotate°", "echoRot", -45, 45);
  slider(b, "Fade", "echoFade", 0, 100);
  check(b, "Hollow outline echoes", "echoOutline");
  slider(b, "Outline width", "outlineW", 1, 40);
  check(b, "Tint echoes", "echoTintOn");
  text(b, "Tint color", "echoTint", true);
  hint(b, "Long shadow: 30 copies, offset 4/4, fade 0, tint black, outline off.");
  buttons(b, [{ label: "BUILD ECHO", cls: "primary", fn: () => run("Echo", RG.fx.echo) }]);

  b = section(MP, "MOTION SMEAR");
  slider(b, "Angle", "smearAngle", -180, 180);
  slider(b, "Distance", "smearDist", 5, 800);
  buttons(b, [{ label: "SMEAR", fn: () => run("Motion Smear", RG.fx.smear) }]);

  b = section(MP, "WARP");
  select(b, "Style", "warpStyle", RG.WARPS);
  slider(b, "Bend", "warpBend", -100, 100);
  hint(b, "Live text stays editable.");
  buttons(b, [{ label: "WARP", fn: () => run("Warp", RG.fx.warp) }]);

  b = section(MP, "GLITCH");
  slider(b, "RGB offset", "rgbOffset", 1, 150);
  buttons(b, [{ label: "RGB SPLIT", fn: () => run("RGB Split", RG.fx.rgbSplit) }]);
  slider(b, "Slices", "slices", 1, 60);
  slider(b, "Max shift", "sliceShift", 2, 800);
  buttons(b, [{ label: "SLICE GLITCH", fn: () => run("Slice Glitch", RG.fx.slice) }]);
  slider(b, "Zoom", "zoom", 1, 100);
  buttons(b, [{ label: "ZOOM BURST", fn: () => run("Zoom Burst", RG.fx.zoom) }]);

  /* ================================================================
     FINISH
     ================================================================ */
  const FP = pages.FINISH;
  b = section(FP, "FILM GRAIN");
  slider(b, "Amount", "grainAmt", 1, 100);
  slider(b, "Size", "grainSize", 0, 5);
  slider(b, "Opacity", "grainOp", 1, 100);
  check(b, "Color grain", "grainColor");
  check(b, "Smart Filters (editable later)", "smart");
  buttons(b, [{ label: "ADD GRAIN", cls: "primary", fn: () => run("Film Grain", RG.fx.grain) }]);

  b = section(FP, "GLOW · BLOOM · HALATION");
  slider(b, "Threshold", "glowThr", 0, 250);
  slider(b, "Radius", "glowRadius", 1, 300);
  slider(b, "Intensity", "glowInt", 1, 100);
  buttons(b, [{ label: "ADD GLOW + BLOOM", fn: () => run("Glow", RG.fx.glow) }]);
  text(b, "Halation", "halColor", true);
  slider(b, "Hal. radius", "halRadius", 1, 200);
  slider(b, "Hal. opacity", "halOp", 1, 100);
  buttons(b, [{ label: "ADD HALATION", fn: () => run("Halation", RG.fx.halation) }]);

  b = section(FP, "DETAIL");
  slider(b, "Clarity", "clarity", 1, 100);
  buttons(b, [{ label: "CLARITY", fn: () => run("Clarity", RG.fx.clarity) }]);
  slider(b, "Crispness", "sharpen", 1, 15);
  buttons(b, [{ label: "CRISP (HIGH PASS)", fn: () => run("Crisp", RG.fx.crisp) }]);
  slider(b, "Chroma shift", "ca", 1, 20);
  buttons(b, [{ label: "CHROMATIC ABERRATION", fn: () => run("Chromatic Aberration", RG.fx.chroma) }]);

  b = section(FP, "VIGNETTE · LIGHT LEAK");
  slider(b, "Vignette", "vigAmt", 1, 100);
  slider(b, "Softness", "vigSoft", 1, 100);
  buttons(b, [{ label: "ADD VIGNETTE", fn: () => run("Vignette", RG.fx.vignette) }]);
  select(b, "Leak", "leakStyle", RG.LEAKS.map((l) => [l.id, l.name]));
  select(b, "Corner", "leakCorner", RG.CORNERS);
  slider(b, "Opacity", "leakOp", 1, 100);
  buttons(b, [{ label: "ADD LIGHT LEAK", fn: () => run("Light Leak", RG.fx.leak) }]);

  b = section(FP, "DIRT · TAPE · TEXTURE");
  slider(b, "Dust", "dustAmt", 1, 100);
  buttons(b, [{ label: "ADD DUST & SCRATCHES", fn: () => run("Dust & Scratches", RG.fx.dust) }]);
  slider(b, "VHS lines", "vhsOp", 1, 100);
  buttons(b, [{ label: "ADD VHS LINES", fn: () => run("VHS Lines", RG.fx.vhs) }]);
  slider(b, "Texture", "texOp", 1, 100);
  buttons(b, [{ label: "ADD GRUNGE TEXTURE", fn: () => run("Grunge Texture", RG.fx.texture) }]);
  select(b, "File blend", "texFileBlend", [["overlay", "Overlay"], ["softLight", "Soft Light"], ["multiply", "Multiply"], ["screen", "Screen"], ["hardLight", "Hard Light"]]);
  slider(b, "File opacity", "texFileOp", 1, 100);
  buttons(b, [{
    label: "PLACE MY TEXTURE FILE…", fn: async () => {
      try {
        const f = await fs().getFileForOpening({ types: ["jpg", "jpeg", "png", "tif", "tiff", "psd", "webp"] });
        if (!f) return;
        const token = await fs().createSessionToken(f);
        run("Place Texture", (s) => RG.fx.placeTexture(s, token));
      } catch (e) { RG.toast("Place failed: " + e.message, true); }
    }
  }]);

  /* ================================================================
     GRADE
     ================================================================ */
  const GP = pages.GRADE;
  b = section(GP, "COLOR GRADE");
  const glist = el("div", "glist");
  b.appendChild(glist);
  function renderGrades() {
    glist.innerHTML = "";
    for (const name in RG.GRADES) {
      const it = el("div", "gitem" + (S.grade === name ? " on" : ""));
      it.appendChild(strip(RG.GRADES[name].sw));
      it.appendChild(el("div", "gn", name));
      it.addEventListener("click", () => { S.grade = name; save(); renderGrades(); });
      glist.appendChild(it);
    }
  }
  renderGrades();
  controls.grade = renderGrades;
  slider(b, "Intensity", "gradeInt", 1, 100);
  hint(b, "Built from real adjustment layers (Curves, Gradient Map, Color Balance, Vibrance…). Open the group to fine-tune.");
  buttons(b, [{ label: "APPLY GRADE", cls: "primary", fn: () => run("Grade", (s) => RG.fx.grade(s)) }]);

  b = section(GP, "RAZOR FINISH  ·  ONE CLICK");
  const chain = [["grade", "Color grade"], ["clarity", "Clarity"], ["crisp", "Crisp high-pass"], ["glow", "Glow + bloom"], ["halation", "Halation"], ["chroma", "Chromatic aberration"], ["leak", "Light leak"], ["vignette", "Vignette"], ["texture", "Grunge texture"], ["grain", "Film grain"], ["dust", "Dust & scratches"], ["vhs", "VHS lines"]];
  chain.forEach((c, i) => check(b, (i + 1) + ".  " + c[1], "fin_" + c[0]));
  hint(b, "Runs in this order, using the FINISH tab settings.");
  buttons(b, [
    { label: "RAZOR FINISH", cls: "primary big", fn: () => run("RAZOR FINISH", RG.fx.razorFinish) },
    { label: "BEFORE / AFTER", fn: () => run("Before / After", RG.fx.toggleFinish, { noHistory: true }) }
  ]);

  /* ================================================================
     OUTPUT
     ================================================================ */
  const OP = pages.OUTPUT;
  b = section(OP, "NEW COVER");
  select(b, "Canvas", "newSize", [["3000", "3000 × 3000 (streaming)"], ["4000", "4000 × 4000 (print / vinyl)"], ["1400", "1400 × 1400 (podcast)"], ["1080", "1080 × 1080 (social)"]]);
  buttons(b, [{ label: "CREATE NEW COVER", fn: () => run("New Cover", RG.fx.newCover, { noDoc: true }) }]);

  b = section(OP, "EXPORT");
  select(b, "Size", "exportSize", [["3000", "3000 px (Spotify / Apple Music / DistroKid)"], ["1400", "1400 px"], ["1080", "1080 px (Instagram)"], ["0", "Original size"]]);
  select(b, "Format", "exportFmt", [["jpg", "JPG, max quality"], ["png", "PNG"]]);
  hint(b, "Exports a flattened 8-bit sRGB copy. Your PSD is not changed.");
  buttons(b, [{
    label: "EXPORT COVER", cls: "primary", fn: async () => {
      try {
        const ext = S.exportFmt === "png" ? "png" : "jpg";
        const f = await fs().getFileForSaving("cover_" + (S.exportSize === "0" ? "full" : S.exportSize) + "." + ext, { types: [ext] });
        if (!f) return;
        run("Export", (s) => RG.fx.exportCover(s, f), { noHistory: true });
      } catch (e) { RG.toast("Export failed: " + e.message, true); }
    }
  }]);

  b = section(OP, "ABOUT");
  hint(b, "RAZOR GRIT v" + RG.VERSION + ". Grunge type, kinetic type, final-touch overlays and color grades for album art. Designed for Haider Raza.");
  buttons(b, [{ label: "RESET ALL SETTINGS", cls: "small", fn: () => { S = Object.assign({}, RG.DEFAULTS); save(); refreshAll(); RG.toast("Settings reset"); } }]);

  /* ---------- boot ---------- */
  renderChips();
  renderGrid();
  renderBox();
  show(TABS.indexOf(current) >= 0 ? current : "LOOKS");
})();
