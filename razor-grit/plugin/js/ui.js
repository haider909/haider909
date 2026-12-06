/* ======================================================================
   RAZOR GRIT — panel UI / UX
   (c) Haider Raza
   ====================================================================== */
(function () {
  "use strict";
  const RG = window.RG;
  const KEY = "razorgrit.settings.v2";
  const UKEY = "razorgrit.userLooks.v2";
  const FKEY = "razorgrit.favs";
  const HKEY = "razorgrit.help";
  const CKEY = "razorgrit.closed";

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
  RG.getS = () => S;
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const jget = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || "null") || d; } catch (e) { return d; } };
  const jset = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const userLooks = () => jget(UKEY, []);
  const setUserLooks = (a) => jset(UKEY, a);
  let favs = new Set(jget(FKEY, []));
  let closed = new Set(jget(CKEY, []));

  /* ---------- footer: tips, status, progress ---------- */
  const tipEl = document.getElementById("status");
  const bar = document.getElementById("bar");
  const IDLE = "Hover any control to see what it does.";
  let statusLock = 0;
  function tip(t) { if (Date.now() < statusLock) return; tipEl.className = "tip"; tipEl.textContent = t || IDLE; }
  RG.toast = (msg, err) => {
    tipEl.textContent = msg;
    tipEl.className = "tip " + (err ? "err" : "ok");
    statusLock = Date.now() + (err ? 8000 : 2500);
  };
  RG.setBusy = (on, label) => {
    document.getElementById("app").className = on ? "busy" + helpCls() : helpCls().trim();
    bar.style.width = on ? "35%" : "0";
    if (on) { statusLock = 0; tipEl.className = "tip"; tipEl.textContent = "Working: " + label + "…"; }
  };
  const oldProgress = RG.ps.progress;
  RG.ps.progress = (v, label) => { bar.style.width = Math.round(15 + v * 85) + "%"; oldProgress(v, label); };
  document.getElementById("ver").textContent = "v" + RG.VERSION;
  function hover(node, text) {
    if (!text) return;
    node.addEventListener("mouseenter", () => tip(text));
    node.addEventListener("mouseleave", () => tip(IDLE));
  }
  Array.from(document.querySelectorAll("[data-tip]")).forEach((n) => hover(n, n.getAttribute("data-tip")));

  /* ---------- help toggle ---------- */
  let helpOn = localStorage.getItem(HKEY) === "1"; // simple by default: hover tips only
  const helpCls = () => (helpOn ? "" : " helpoff");
  const helpBtn = document.getElementById("help");
  function applyHelp() {
    document.getElementById("app").className = helpCls().trim();
    helpBtn.className = "ibtn" + (helpOn ? " on" : "");
  }
  helpBtn.addEventListener("click", () => { helpOn = !helpOn; localStorage.setItem(HKEY, helpOn ? "1" : "0"); applyHelp(); });

  /* ---------- context bar (what's selected in Photoshop) ---------- */
  const ctxDot = document.getElementById("ctxdot");
  const ctxTxt = document.getElementById("ctxtxt");
  let CTX = { doc: false, layer: null, kind: "" };
  const needBtns = [];
  function readContext() {
    const out = { doc: false, layer: null, kind: "" };
    try {
      const d = RG.ps.app.activeDocument;
      if (!d) return out;
      out.doc = true;
      const l = d.activeLayers && d.activeLayers[0];
      if (l) {
        out.layer = l;
        out.kind = RG.ps.isText(l) ? "text" : RG.ps.isGroup(l) ? "group" : RG.ps.isSmart(l) ? "smart" : l.isBackgroundLayer ? "background" : "pixel";
      }
    } catch (e) {}
    return out;
  }
  const KIND = { text: "Text layer", group: "Group", smart: "Smart Object", background: "Background", pixel: "Pixel layer" };
  function updateContext() {
    CTX = readContext();
    if (!CTX.doc) { ctxDot.className = "dot"; ctxTxt.textContent = "No document open"; }
    else if (!CTX.layer) { ctxDot.className = "dot warn"; ctxTxt.textContent = "No layer selected"; }
    else {
      const usable = CTX.kind !== "group" && CTX.kind !== "background";
      ctxDot.className = "dot " + (usable ? "ok" : "warn");
      ctxTxt.textContent = String(CTX.layer.name).slice(0, 34) + "  ·  " + KIND[CTX.kind];
    }
    for (const b of needBtns) b.node.className = b.base + (meets(b.need) ? "" : " off");
    if (typeof paintSubject === "function") try { paintSubject(); } catch (e) {}
  }
  function meets(need) {
    if (!need) return true;
    if (need === "doc") return CTX.doc;
    if (need === "layer") return CTX.doc && CTX.layer && CTX.kind !== "group" && CTX.kind !== "background";
    if (need === "fit") return CTX.doc && CTX.layer && (CTX.kind === "text" || CTX.kind === "group" || CTX.kind === "smart");
    return true;
  }
  const NEED_MSG = {
    doc: "Open a document first.",
    layer: "Select a text or pixel layer first (not a group or the Background).",
    fit: "Select a text layer or an AUTO-FIT group first."
  };
  let ctxTimer = null;
  const queueContext = () => { clearTimeout(ctxTimer); ctxTimer = setTimeout(updateContext, 120); };
  try { RG.ps.action.addNotificationListener(["select", "make", "delete", "open", "close", "set", "duplicate", "historyStateChanged"], queueContext); } catch (e) {}
  // no timer: Photoshop tells us about changes, and we re-check when the mouse comes into the panel
  document.documentElement.addEventListener("mouseenter", queueContext);
  window.addEventListener("focus", queueContext);

  /* ---------- undo ---------- */
  document.getElementById("undo").addEventListener("click", () =>
    RG.ps.run("Undo", () => RG.ps.bp({ _obj: "select", _target: [{ _ref: "historyState", _enum: "ordinal", _value: "previous" }] }), { noHistory: true, quiet: true })
  );

  /* ---------- DOM helpers ---------- */
  function el(tag, cls, txt) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }
  const controls = {};
  let secCount = {};

  function pageHead() {} // removed: the tab already says where you are
  /* accordion: one section open per tab, so each tab reads as a short list */
  const OKEY = "razorgrit.open";
  const openMap = jget(OKEY, {});
  function section(page, title, opts) {
    opts = opts || {};
    const pg = page._name;
    page._secs = page._secs || [];
    const first = page._secs.length === 0;
    const isOpen = openMap[pg] != null ? openMap[pg] === title : first && !opts.closed;
    const cls = (open) => "sec" + (opts.hero ? " hero" : "") + (open ? "" : " closed");
    const sec = el("div", cls(isOpen));
    const h = el("div", "sec-h");
    h.appendChild(el("span", "sec-t", title));
    const chev = el("span", "chev", isOpen ? "–" : "+");
    h.appendChild(chev);
    hover(h, opts.tip);
    const rec = { sec, chev, cls };
    page._secs.push(rec);
    h.addEventListener("click", () => {
      const open = sec.className.indexOf("closed") >= 0;
      for (const r of page._secs) { r.sec.className = r.cls(false); r.chev.textContent = "+"; }
      if (open) { sec.className = cls(true); chev.textContent = "–"; try { sec.scrollIntoView({ block: "nearest" }); } catch (e) {} }
      openMap[pg] = open ? title : "";
      jset(OKEY, openMap);
    });
    const b = el("div", "sec-b");
    sec.appendChild(h);
    sec.appendChild(b);
    page.appendChild(sec);
    return b;
  }
  /* advanced controls hidden behind a toggle */
  function more(p, label) {
    const t = el("div", "more", "+ " + (label || "MORE OPTIONS"));
    const box = el("div", "more-b");
    box.style.display = "none";
    t.addEventListener("click", () => {
      const on = box.style.display === "none";
      box.style.display = on ? "block" : "none";
      t.textContent = (on ? "– " : "+ ") + (label || "MORE OPTIONS");
    });
    p.appendChild(t);
    p.appendChild(box);
    return box;
  }
  function row(p, label, tipText) {
    const r = el("div", "row");
    r.appendChild(el("div", "lbl", label));
    const c = el("div", "ctl");
    r.appendChild(c);
    p.appendChild(r);
    hover(r, tipText);
    return c;
  }
  function slider(p, label, key, min, max, tipText, step, onLive) {
    const c = row(p, label, tipText);
    let lt = null;
    const live = () => { if (!onLive) return; clearTimeout(lt); lt = setTimeout(onLive, 150); };
    const rng = el("input");
    rng.type = "range"; rng.min = min; rng.max = max; rng.step = step || 1; rng.value = S[key];
    const num = el("input", "num");
    num.type = "text"; num.value = S[key];
    // live preview runs when you let go of the slider, not on every pixel of the drag
    rng.addEventListener("input", () => { S[key] = Number(rng.value); num.value = S[key]; save(); });
    rng.addEventListener("change", () => { S[key] = Number(rng.value); num.value = S[key]; save(); live(); });
    num.addEventListener("change", () => {
      let v = Number(num.value);
      if (isNaN(v)) v = S[key];
      v = Math.max(min, Math.min(max, v));
      S[key] = v; rng.value = v; num.value = v; save(); live();
    });
    c.appendChild(rng); c.appendChild(num);
    controls[key] = () => { rng.value = S[key]; num.value = S[key]; };
  }
  function text(p, label, key, tipText, isColor) {
    const c = row(p, label, tipText);
    const t = el("input", "txt");
    t.type = "text"; t.value = S[key];
    let sw = null;
    const paint = () => { if (sw) sw.style.backgroundColor = "#" + String(S[key]).replace("#", ""); };
    t.addEventListener("input", () => { S[key] = isColor ? t.value.replace("#", "") : t.value; paint(); save(); });
    c.appendChild(t);
    if (isColor) { sw = el("div", "swatch"); c.appendChild(sw); paint(); }
    controls[key] = () => { t.value = S[key]; paint(); };
  }
  const color = (p, label, key, tipText) => text(p, label, key, tipText, true);
  function area(p, key, placeholder, tipText) {
    const t = el("textarea", "area");
    t.value = S[key];
    t.placeholder = placeholder;
    t.addEventListener("input", () => { S[key] = t.value; save(); });
    p.appendChild(t);
    hover(t, tipText);
    controls[key] = () => { t.value = S[key]; };
  }
  function check(p, label, key, tipText) {
    const l = el("label", "chk");
    const cb = el("input");
    cb.type = "checkbox"; cb.checked = !!S[key];
    cb.addEventListener("change", () => { S[key] = cb.checked; save(); });
    l.appendChild(cb); l.appendChild(el("span", "", label)); p.appendChild(l);
    hover(l, tipText);
    controls[key] = () => { cb.checked = !!S[key]; };
  }
  function select(p, label, key, items, tipText) {
    const c = row(p, label, tipText);
    const sel = el("select", "sel");
    for (const it of items) { const o = el("option", "", it[1]); o.value = it[0]; sel.appendChild(o); }
    sel.value = S[key];
    sel.addEventListener("change", () => { S[key] = sel.value; save(); });
    c.appendChild(sel);
    controls[key] = () => { sel.value = S[key]; };
  }
  function seg(p, label, key, items, tipText, onChange) {
    const c = row(p, label, tipText);
    const g = el("div", "seg");
    const nodes = [];
    items.forEach((it, i) => {
      const d = el("div", i === 0 ? "first" : "", it[1]);
      d.addEventListener("click", () => { S[key] = it[0]; save(); paint(); if (onChange) onChange(); });
      if (it[2]) hover(d, it[2]);
      nodes.push([it[0], d, i]);
      g.appendChild(d);
    });
    function paint() { for (const n of nodes) n[1].className = (n[2] === 0 ? "first" : "") + (S[key] === n[0] ? " on" : ""); }
    paint();
    c.appendChild(g);
    controls[key] = paint;
  }
  const hint = (p, t) => p.appendChild(el("div", "hint help", t));
  const note = (p, t) => p.appendChild(el("div", "note", t));
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  /* TOUR: steps through presets on your artwork, each one replacing the last */
  let touring = null;
  // tour buttons can be re-rendered mid-tour, so their text is painted from the tour state
  function paintTours() {
    for (const n of Array.from(document.querySelectorAll(".tourbtn"))) n.textContent = touring ? "■ STOP TOUR" : n.getAttribute("data-label");
  }
  async function tour(list, applyOne, startAt) {
    if (touring) { touring.stop = true; return; }
    if (!meets("doc")) return RG.toast(NEED_MSG.doc, true);
    touring = { stop: false };
    paintTours();
    let i = Math.max(0, startAt || 0);
    try {
      for (let n = 0; n < list.length && !touring.stop; n++, i = (i + 1) % list.length) {
        await applyOne(list[i], n + 1, list.length);
        for (let w = 0; w < 12 && !touring.stop; w++) await sleep(150);
      }
    } finally {
      touring = null;
      paintTours();
      RG.toast("Tour finished. Keep the one you like, or press UNDO.");
    }
  }
  const subhead = (p, t) => p.appendChild(el("div", "sub", t));
  function buttons(p, list) {
    const g = el("div", "btns");
    for (const b of list) {
      const base = "btn" + (b.cls ? " " + b.cls : "");
      const bt = el("div", base, b.cls && b.cls.indexOf("tourbtn") >= 0 && touring ? "■ STOP TOUR" : b.label);
      bt.setAttribute("data-label", b.label);
      bt.addEventListener("click", () => {
        if (RG.busy && !(touring && /tourbtn/.test(base))) return;
        if (b.need && !meets(b.need)) { updateContext(); if (!meets(b.need)) return RG.toast(NEED_MSG[b.need], true); }
        lastTool = b.liveId || null;
        b.fn();
      });
      hover(bt, b.tip);
      if (b.need) needBtns.push({ node: bt, base, need: b.need });
      g.appendChild(bt);
    }
    p.appendChild(g);
    return g;
  }
  /* ---------- live preview: after a tool has run once, its sliders re-run it in place ---------- */
  let lastTool = null;
  function liveRerun(id, fn) {
    if (lastTool !== id || !meets("doc")) return;
    if (RG.busy) { setTimeout(() => liveRerun(id, fn), 250); return; }
    RG.replaceNext = true; // the runner undoes our own last step first, so it replaces instead of stacking
    fn();
  }
  /* one effect = one tool: a button, one main slider, the rest tucked under + */
  function tool(p, o) {
    const id = o.id || o.label;
    const go = () => run(o.title || o.label, o.fn, o.opts);
    const wrap = el("div", "tool");
    p.appendChild(wrap);
    if (o.select) select(wrap, o.select[0], o.select[1], o.select[2], o.select[3]);
    if (o.main) slider(wrap, o.main[0], o.main[1], o.main[2], o.main[3], o.main[4], o.main[5], () => liveRerun(id, go));
    buttons(wrap, [{ label: o.label, cls: o.cls || "", need: o.need || "doc", tip: o.tip, fn: go, liveId: id }]);
    if (o.more) { const m = more(wrap, "SETTINGS"); o.more(m, () => liveRerun(id, go)); }
    return wrap;
  }
  function refreshAll() { for (const k in controls) controls[k](); }
  function strip(cols) {
    const s = el("div", "strip");
    for (const c of cols) { const d = el("div"); d.style.backgroundColor = "#" + c; s.appendChild(d); }
    return s;
  }

  const run = (label, fn, opts) => RG.ps.run(label, () => fn(S), opts);
  const fs = () => require("uxp").storage.localFileSystem;

  /* ---------- tabs ---------- */
  const tabsEl = document.getElementById("tabs");
  const body = document.getElementById("body");
  const pages = {};
  const TABS = [
    ["LOOKS", "looks", "One-click finishing looks"],
    ["TYPE", "type", "Auto-fit type, layouts, grunge and neon"],
    ["MOTION", "motion", "Kinetic type: echo, smear, warp, glitch"],
    ["FINISH", "finish", "Grain, glow, leaks, dust: the final touch"],
    ["GRADE", "grade", "Color grades and the one-click RAZOR FINISH"],
    ["EXPORT", "output", "New cover canvas and delivery export"]
  ];
  let current = localStorage.getItem("razorgrit.tab") || "TYPE";
  function show(name) {
    current = name;
    localStorage.setItem("razorgrit.tab", name);
    for (const t of TABS) {
      const on = t[0] === name;
      pages[t[0]].className = "page" + (on ? " on" : "");
      pages[t[0]]._tab.className = "tab" + (on ? " on" : "");
      pages[t[0]]._img.src = "img/tab-" + t[1] + (on ? "-on" : "") + ".png";
    }
    body.scrollTop = 0;
  }
  for (const t of TABS) {
    const tb = el("div", "tab");
    const img = el("img");
    img.src = "img/tab-" + t[1] + ".png";
    tb.appendChild(img);
    tb.appendChild(el("span", "", t[0]));
    tb.addEventListener("click", () => show(t[0]));
    hover(tb, t[2]);
    tabsEl.appendChild(tb);
    const pg = el("div", "page");
    pg._tab = tb; pg._img = img; pg._name = t[0];
    body.appendChild(pg);
    pages[t[0]] = pg;
  }

  /* ================================================================
     TYPE
     ================================================================ */
  const TP = pages.TYPE;
  pageHead(TP, "TYPE", "Type anything. Razor Grit sizes it and sets it in place for you.");

  let b = section(TP, "AUTO-FIT TYPE", { hero: true, tip: "Type, choose where it goes, and the text sizes itself to fill that space exactly." });
  area(b, "fitText", "Type anything…\nOne line per row", "Your text. Press Enter for a new line. In STACK mode every line becomes the same width.");
  seg(b, "Mode", "fitMode", [
    ["stack", "STACK", "Every line scaled to the same width and stacked tight: the classic album title block."],
    ["fit", "FIT", "The whole text block scaled as large as it can go without distortion."],
    ["fill", "STRETCH", "Stretched to fill the box exactly. Condensed, aggressive, grungy."]
  ], "How the text fills the space.", () => paintModeHints());
  select(b, "Fit into", "fitArea", RG.FIT_AREAS, "The space the text fills. 'My marquee selection' uses whatever you've drawn with the Marquee tool (M).");
  const modeHint = el("div", "hint help");
  b.appendChild(modeHint);
  function paintModeHints() {
    modeHint.textContent = {
      stack: "STACK: each line becomes its own layer, all the same width, stacked into one group.",
      fit: "FIT: one editable text layer, as big as fits, proportions kept.",
      fill: "STRETCH: one editable text layer stretched to the box. Great for full-bleed and band layouts."
    }[S.fitMode];
  }
  paintModeHints();
  buttons(b, RG.CEP ? [
    { label: "SET TYPE", cls: "primary big", need: "doc", tip: "Create the text and fit it into the chosen area.", fn: () => run("Auto-Fit Type", RG.fit.autoFit) },
    { label: "RE-FIT SELECTED", need: "fit", tip: "Re-fit the selected text layer or AUTO-FIT group into the area, mode and alignment chosen above, for example after editing the words.", fn: () => run("Re-Fit", (s) => RG.fit.refit(s, true)) }
  ] : [
    { label: "SET TYPE", cls: "primary big", need: "doc", tip: "Create the text and fit it into the chosen area.", fn: () => run("Auto-Fit Type", RG.fit.autoFit) },
    { label: "RE-FIT SELECTED", need: "fit", tip: "Re-fit the selected text layer or AUTO-FIT group to its original box, for example after editing the words.", fn: () => run("Re-Fit", (s) => RG.fit.refit(s, false)) },
    { label: "MOVE TO AREA", need: "fit", tip: "Re-fit the selected text into the area, mode and alignment chosen above.", fn: () => run("Fit to Area", (s) => RG.fit.refit(s, true)) }
  ]);
  hint(b, "Tip: draw a marquee anywhere, choose 'My marquee selection', and SET TYPE fills it exactly.");
  { const b2 = more(b, "ALIGN, MARGIN, SPACING");
  slider(b2, "Margin %", "fitMargin", 0, 30, "Breathing room between the text and the edge of the area.");
  seg(b2, "Align", "fitAlign", [["left", "LEFT"], ["center", "CENTER"], ["right", "RIGHT"]], "Horizontal alignment inside the area.");
  seg(b2, "Vertical", "fitVAlign", [["top", "TOP"], ["middle", "MIDDLE"], ["bottom", "BOTTOM"]], "Vertical alignment inside the area.");
  slider(b2, "Line gap %", "fitGap", 0, 20, "STACK mode: the space between lines, as a percentage of the width.");
  check(b2, "Vertical text (rotate 90°)", "fitVertical", "FIT/STRETCH: rotates the text to run up the side before fitting it.");
  if (!RG.CEP) check(b2, "Live: re-fit automatically after I edit the text", "fitLive", "Edit the text in Photoshop with the Type tool and Razor Grit re-fits it to the same box when you commit.");
  }

  b = section(TP, "SMART LAYOUT", { tip: "Your artist, title and credit set into a finished cover layout. Click a layout to put it on your art; click another to swap it." });
  text(b, "Artist", "layArtist", "The artist name.");
  area(b, "layTitle", "TITLE\nOne line per row", "The release title. Usually the big one.");
  text(b, "Credit", "laySub", "e.g. PROD. HAIDER RAZA.");
  // subject cut-out: lets layouts tuck the title behind the person
  const subRow = el("div", "subrow");
  const subTxt = el("div", "subtxt");
  subRow.appendChild(subTxt);
  b.appendChild(subRow);
  buttons(subRow, [{ label: "CUT OUT SUBJECT", cls: "small", need: "layer", tip: "Select your photo layer (a Smart Object is fine) and click: Razor Grit runs Select Subject and makes a masked SUBJECT copy above it. If you already have a selection, that is used instead. Layouts marked BEHIND then go behind the person.", fn: () => run("Cut Out Subject", RG.fx.subject) }]);
  function paintSubject() {
    let has = false;
    try { has = RG.hasSubject ? RG.hasSubject() : !!(RG.fit.findSubject && RG.fit.findSubject()); } catch (e) {}
    subTxt.className = "subtxt" + (has ? " ok" : "");
    subTxt.textContent = has ? "✓ Subject found: titles go behind it" : "No subject yet: titles sit on top";
  }
  paintSubject();
  const lgrid = el("div", "lgrid");
  b.appendChild(lgrid);
  const layHint = el("div", "hint");
  b.appendChild(layHint);
  function buildCurrent(label) {
    lastTool = "layout";
    return run(label || "Smart Layout", RG.fit.buildLayout);
  }
  function renderLayouts() {
    lgrid.innerHTML = "";
    for (const L of RG.LAYOUTS) {
      const t = el("div", "lay" + (S.layout === L.id ? " on" : ""));
      const mini = el("div", "mini");
      const img = el("img", "thumb");
      img.src = "img/layouts/" + L.id + ".jpg";
      mini.appendChild(img);
      if (L.items.some((it) => it.behind)) mini.appendChild(el("div", "behind", "BEHIND"));
      t.appendChild(mini);
      t.appendChild(el("div", "ln", L.name));
      if (L.tag) t.appendChild(el("div", "lt", L.tag));
      t.addEventListener("click", () => {
        if (RG.busy) return;
        S.layout = L.id; save(); renderLayouts();
        if (meets("doc")) buildCurrent("Layout: " + L.name);
      });
      hover(t, L.name + " (" + (L.tag || "any") + "): " + L.desc + "  Click to put it on your art.");
      lgrid.appendChild(t);
    }
    const cur = RG.LAYOUTS.find((x) => x.id === S.layout) || RG.LAYOUTS[0];
    layHint.textContent = cur.name + ": " + cur.desc;
  }
  renderLayouts();
  controls.layout = renderLayouts;
  { const nav = buttons(b, [
      { label: "◀", cls: "nav", tip: "Previous layout (replaces the current one).", fn: () => { const i = RG.LAYOUTS.findIndex((x) => x.id === S.layout); S.layout = RG.LAYOUTS[(i - 1 + RG.LAYOUTS.length) % RG.LAYOUTS.length].id; save(); renderLayouts(); if (meets("doc")) buildCurrent(); } },
      { label: "BUILD LAYOUT", cls: "primary", need: "doc", tip: "Set your texts into the chosen layout. It replaces the last layout.", fn: () => buildCurrent() },
      { label: "▶", cls: "nav", tip: "Next layout (replaces the current one).", fn: () => { const i = RG.LAYOUTS.findIndex((x) => x.id === S.layout); S.layout = RG.LAYOUTS[(i + 1) % RG.LAYOUTS.length].id; save(); renderLayouts(); if (meets("doc")) buildCurrent(); } }
    ]);
    nav.className += " navrow"; }
  slider(b, "Type size", "layScale", 50, 120, "How big the title and credits are set (100 = edge to edge). Updates the layout live.", 1, () => liveRerun("layout", () => { RG.replaceNext = true; return buildCurrent(); }));
  check(b, "Remove background (cut out subject)", "layCutout", "For BEHIND layouts with no SUBJECT layer yet: select your photo and the layout runs Select Subject first, so the title sits behind the person and never covers them.");
  slider(b, "Title texture", "layGrit", 0, 100, "Worn-print texture on the title (a layer mask; the text stays editable). Updates the layout live.", 1, () => liveRerun("layout", () => { RG.replaceNext = true; return buildCurrent(); }));
  { const b2 = more(b, "EXTRA LABEL · ACCENT · OPTIONS");
    text(b2, "Extra", "layExtra", "Small label some layouts use, e.g. VOL. 01 / 2026, a catalog number or a record label. Leave it empty to skip.");
    color(b2, "Accent", "layAccent", "Color of the bars, spines and tapes some layouts draw. Text on them is set in black.");
    check(b2, "Put titles behind my subject", "layBehind", "Layouts marked BEHIND go under your SUBJECT layer when there is one.");
    check(b2, "Replace the last layout", "layReplace", "Turn off to stack several layouts.");
  }

  b = section(TP, "FONTS & COLOR", { tip: "Shared type settings for Auto-Fit, Smart Layout and Create Type." });
  subhead(b, "TITLE / MAIN TEXT");
  text(b, "Font", "font", "Use the font's PostScript name: Impact, Arial-Black, BebasNeue-Regular, Futura-Bold…");
  color(b, "Color", "color", "Hex color, e.g. F2EDE4.");
  slider(b, "Tracking", "tracking", -200, 1000, "Letter spacing. Tight (0 to 50) for grunge titles.");
  check(b, "ALL CAPS", "caps", "Force capitals.");
  subhead(b, "ARTIST / CREDIT TEXT");
  text(b, "Font", "font2", "Font for the artist and credit lines in Smart Layout.");
  color(b, "Color", "color2", "Color for the artist and credit lines.");
  slider(b, "Tracking", "tracking2", -200, 1500, "Wide tracking (300 to 600) gives that spaced-out label look.");
  hint(b, "Font names must be PostScript names. In Photoshop, the Character panel's font menu shows the family. Search the font's file name if unsure.");

  b = section(TP, "CREATE TYPE (MANUAL SIZE)", { closed: true, tip: "A centered text layer at an exact pixel size, when you don't want auto-fit." });
  text(b, "Text", "text", "Use | for a new line.");
  slider(b, "Size (px)", "size", 10, 1500, "Font size in pixels, whatever the document resolution.");
  buttons(b, [{ label: "CREATE TYPE LAYER", need: "doc", tip: "Create a centered text layer.", fn: () => run("Create Type", RG.fx.createType) }]);

  b = section(TP, "GRUNGE", { tip: "Distress the selected type: chewed edges, ink texture, worn-out print." });
  slider(b, "Erosion", "erosion", 0, 100, "How much of the ink is worn away. It's a real layer mask, so you can paint it back.");
  slider(b, "Rough edges", "rough", 0, 100, "Chewed, uneven letter edges.");
  slider(b, "Ink texture", "texture", 0, 100, "Speckled print texture inside the letters.");
  hint(b, "The original stays hidden as (editable). Paint the mask white to restore letters, black to wear them more.");
  buttons(b, [{ label: "GRUNGE IT", cls: "primary", need: "layer", tip: "Distress a copy of the selected layer.", fn: () => run("Grunge Type", RG.fx.grunge) }]);

  b = section(TP, "NEON GLOW", { closed: true, tip: "A three-layer neon glow under the selected type." });
  color(b, "Glow color", "glowColor", "Neon color.");
  slider(b, "Radius", "glowRad", 1, 150, "Glow size.");
  buttons(b, [{ label: "ADD NEON GLOW", need: "layer", tip: "Add haze, glow and core layers under the selected type.", fn: () => run("Neon Glow", RG.fx.neon) }]);

  b = section(TP, "TYPE STYLES", { closed: true, tip: "Live layer effects. They stay editable in the Layers panel." });
  check(b, "Stroke", "styStroke", "An outside stroke.");
  slider(b, "Stroke size", "styStrokeW", 1, 60, "Stroke width in pixels.");
  color(b, "Stroke color", "styStrokeC", "Stroke color.");
  check(b, "Drop shadow", "styShadow", "A soft drop shadow.");
  slider(b, "Distance", "styShadowD", 0, 200, "Shadow distance.");
  slider(b, "Opacity", "styShadowOp", 0, 100, "Shadow opacity.");
  check(b, "Outer glow (neon color and radius)", "styGlow", "Uses the Neon Glow color and radius.");
  buttons(b, [{ label: "APPLY STYLES", need: "layer", tip: "Apply the ticked effects to the selected layer.", fn: () => run("Type Styles", RG.fx.typeStyles) }]);

  /* ================================================================
     LOOKS
     ================================================================ */
  const LP = pages.LOOKS;
  pageHead(LP, "LOOKS", "One-click finishing recipes. Each look lands in its own group, so you can dial it back later.");
  let genre = "All";
  let query = "";
  let selected = null;
  const sr = el("div", "search");
  const q = el("input", "txt");
  q.type = "text";
  q.placeholder = "Search…";
  q.addEventListener("input", () => { query = q.value.toLowerCase(); renderGrid(); });
  const chips = el("select", "sel gsel");
  chips.addEventListener("change", () => { genre = chips.value; renderGrid(); });
  hover(chips, "Show looks for one genre, your favorites or your own saved looks.");
  sr.appendChild(chips);
  sr.appendChild(q);
  LP.appendChild(sr);
  const lookbox = el("div", "lookbox");
  const grid = el("div", "grid");
  LP.appendChild(lookbox);
  LP.appendChild(grid);

  const allLooks = () => RG.LOOKS.concat(userLooks().map((u) => Object.assign({ genre: "Mine", user: true }, u)));
  function renderChips() {
    chips.innerHTML = "";
    for (const g of RG.GENRES.slice(0, 1).concat(["★ Favs"], RG.GENRES.slice(1))) {
      const o = el("option", "", g === "All" ? "All genres" : g === "Mine" ? "My looks" : g);
      o.value = g;
      chips.appendChild(o);
    }
    chips.value = genre;
  }
  function matches(lk) {
    if (genre === "★ Favs" && !favs.has(lk.id)) return false;
    if (genre !== "All" && genre !== "★ Favs" && lk.genre !== genre) return false;
    if (!query) return true;
    return (lk.name + " " + lk.genre + " " + (lk.desc || "") + " " + ((lk.set && lk.set.grade) || "")).toLowerCase().indexOf(query) >= 0;
  }
  function renderGrid() {
    grid.innerHTML = "";
    const list = allLooks().filter(matches);
    if (!list.length) grid.appendChild(el("div", "hint", genre === "★ Favs" ? "Tap ☆ on any look to keep it here." : "No looks match."));
    for (const lk of list) {
      const c = el("div", "card" + (selected && selected.id === lk.id ? " on" : ""));
      c.appendChild(strip(lk.sw || ["333333", "777777", "BBBBBB"]));
      const r = el("div", "card-row");
      r.appendChild(el("div", "card-n", lk.name));
      const st = el("div", "star" + (favs.has(lk.id) ? " on" : ""), favs.has(lk.id) ? "★" : "☆");
      st.addEventListener("click", (e) => {
        e.stopPropagation();
        if (favs.has(lk.id)) favs.delete(lk.id); else favs.add(lk.id);
        jset(FKEY, Array.from(favs));
        renderGrid();
      });
      hover(st, "Add to or remove from favorites.");
      r.appendChild(st);
      c.appendChild(r);
      c.appendChild(el("div", "card-g", lk.genre));
      // update in place: re-rendering here would swap the card out from under a double-click
      c.addEventListener("click", () => { selected = lk; Array.from(grid.children).forEach((x) => x.classList.remove("on")); c.classList.add("on"); renderBox(); });
      c.addEventListener("dblclick", () => { selected = lk; applySelected(); });
      hover(c, lk.desc + "  (double-click to apply)");
      grid.appendChild(c);
    }
  }
  const NICE = { grade: "Grade", crisp: "Crisp", clarity: "Clarity", glow: "Glow", halation: "Halation", chroma: "Chroma", leak: "Light leak", vignette: "Vignette", texture: "Texture", grain: "Grain", dust: "Dust", vhs: "VHS" };
  const TNICE = { grunge: "Grunge", neon: "Neon", echo: "Echo", smear: "Smear", rgbSplit: "RGB split", slice: "Slice glitch", zoom: "Zoom burst", warp: "Warp", typeStyles: "Styles" };
  function applySelected() {
    if (!selected) return RG.toast("Pick a look first.", true);
    if (!meets("doc")) return RG.toast(NEED_MSG.doc, true);
    const lk = selected;
    lastTool = "look";
    return run("Look: " + lk.name, () => RG.fx.applyLook(S, lk, { strength: S.lookStrength, withType: S.lookWithType }));
  }
  /* step to the previous / next look in the list and apply it (it replaces the last look) */
  function stepLook(dir) {
    const list = allLooks().filter(matches);
    if (!list.length) return;
    const i = selected ? list.findIndex((l) => l.id === selected.id) : -1;
    selected = list[(i + dir + list.length) % list.length];
    renderGrid(); renderBox();
    if (meets("doc")) applySelected();
  }
  function syncChain(steps) { for (const k in S) if (k.indexOf("fin_") === 0) S[k] = steps.indexOf(k.slice(4)) >= 0; }
  function renderBox() {
    lookbox.innerHTML = "";
    if (!selected) {
      lookbox.appendChild(el("div", "h", "PICK A LOOK"));
      lookbox.appendChild(el("div", "recipe", "Click a look, then APPLY. Or double-click it."));
    } else {
      lookbox.appendChild(el("div", "h", selected.name.toUpperCase()));
      lookbox.appendChild(strip(selected.sw || ["333333", "777777", "BBBBBB"]));
      lookbox.appendChild(el("div", "recipe", selected.desc || "Your saved look."));
      const rc = el("div", "help");
      lookbox.appendChild(rc);
      const g = (selected.set && selected.set.grade) || S.grade;
      rc.appendChild(el("div", "recipe", "Recipe: " + selected.steps.map((x) => (x === "grade" ? "Grade (" + g + ")" : NICE[x] || x)).join(" › ")));
      if (selected.type && selected.type.length) rc.appendChild(el("div", "recipe", "Type FX (optional): " + selected.type.map((t) => TNICE[t] || t).join(", ")));
    }
    slider(lookbox, "Strength", "lookStrength", 1, 100, "Strength of the look. Updates live after you apply it.", 1, () => {
      if (lastTool !== "look" && lastTool !== "lookStrength") return;
      lastTool = "lookStrength";
      liveRerun("lookStrength", () => run("Strength", (s) => RG.fx.setStrength(Object.assign({}, s, { opTarget: "look" })), { quiet: true }));
    });
    const nav = buttons(lookbox, [
      { label: "◀", cls: "nav", tip: "Previous look: applies it in place of the current one.", fn: () => stepLook(-1) },
      { label: "APPLY LOOK", cls: "primary", need: "doc", tip: "Apply this look. It replaces the last look you applied.", fn: applySelected },
      { label: "▶", cls: "nav", tip: "Next look: applies it in place of the current one.", fn: () => stepLook(1) }
    ]);
    nav.className += " navrow";
    buttons(lookbox, [{ label: "▶ TOUR ALL LOOKS", cls: "tourbtn", tip: "Plays through every look on your artwork, one after another. Press again to stop on the one you like.", need: "doc", fn: () => {
      const list = allLooks().filter(matches);
      const start = selected ? list.findIndex((l) => l.id === selected.id) + 1 : 0;
      tour(list, async (lk, n, of) => { selected = lk; renderGrid(); renderBox(); lastTool = "look"; await run("Look: " + lk.name + "  (" + n + "/" + of + ")", () => RG.fx.applyLook(S, lk, { strength: S.lookStrength, withType: false })); }, start);
    } }]);
    const m = more(lookbox, "SETTINGS");
    check(m, "Also style the selected type layer", "lookWithType", "Also apply the look's type FX, such as grunge or RGB split, to the selected layer.");
    const list = [];
    if (selected) list.push({ label: "LOAD SETTINGS", tip: "Copy this look's settings into the sliders so you can tweak them and save your own version.", fn: () => { Object.assign(S, selected.set || {}); syncChain(selected.steps || []); save(); refreshAll(); RG.toast("Settings loaded. Tweak them in FINISH and GRADE."); } });
    if (selected && selected.user) list.push({ label: "DELETE", tip: "Delete this saved look.", fn: () => { setUserLooks(userLooks().filter((u) => u.id !== selected.id)); selected = null; renderGrid(); renderBox(); } });
    if (list.length) buttons(m, list);
  }

  b = section(LP, "MY LOOKS  ·  SAVE & SHARE", { closed: true, tip: "Save your own looks and share them as .json files." });
  hint(b, "Saves your current settings plus the RAZOR FINISH steps ticked in GRADE as a reusable look.");
  const nameRow = el("div", "row");
  const nameIn = el("input", "txt");
  nameIn.type = "text";
  nameIn.placeholder = "Look name, e.g. Haider Night Drive";
  nameRow.appendChild(nameIn);
  b.appendChild(nameRow);
  const ORDER = ["grade", "clarity", "crisp", "glow", "halation", "chroma", "leak", "vignette", "texture", "grain", "dust", "vhs"];
  buttons(b, [
    { label: "SAVE CURRENT AS LOOK", cls: "primary", tip: "Save the current settings as a look.", fn: () => {
      const nm = (nameIn.value || "").trim() || "My Look " + (userLooks().length + 1);
      const steps = ORDER.filter((k) => S["fin_" + k]);
      if (!steps.length) return RG.toast("Tick some RAZOR FINISH steps in GRADE first.", true);
      const g = RG.GRADES[S.grade];
      const lk = { id: "u" + Date.now(), name: nm, sw: g ? g.sw : null, desc: "Saved by you.", set: Object.assign({}, S), steps };
      setUserLooks(userLooks().concat([lk]));
      nameIn.value = "";
      genre = "Mine"; selected = Object.assign({ genre: "Mine", user: true }, lk);
      renderChips(); renderGrid(); renderBox();
      RG.toast("Saved look: " + nm);
    } },
    { label: "EXPORT .JSON", tip: "Export your looks to share or sell as a preset pack.", fn: async () => {
      try {
        const f = await fs().getFileForSaving("RazorGrit-Looks.json", { types: ["json"] });
        if (!f) return;
        await f.write(JSON.stringify({ app: "RazorGrit", version: RG.VERSION, looks: userLooks() }, null, 2));
        RG.toast("Exported " + userLooks().length + " looks");
      } catch (e) { RG.toast("Export failed: " + e.message, true); }
    } },
    { label: "IMPORT .JSON", tip: "Import a Razor Grit looks file.", fn: async () => {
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
    } }
  ]);

  /* ================================================================
     MOTION
     ================================================================ */
  const MP = pages.MOTION;
  pageHead(MP, "MOTION", "Kinetic type. Select your type layer, then add movement.");
  note(MP, "Select your type layer, set the slider, press the button. After that, moving the slider updates the effect live.");
  b = section(MP, "ECHO TRAIL", { tip: "Repeat the selected layer into a trail of copies." });
  tool(b, { label: "BUILD ECHO", title: "Echo", cls: "primary", need: "layer", fn: RG.fx.echo, tip: "Build the echo trail behind the selected layer.",
    main: ["Copies", "echoCount", 1, 30, "Number of echoes."],
    more: (m, live) => {
      slider(m, "Offset X", "echoX", -400, 400, "Horizontal step per copy, in pixels.", 1, live);
      slider(m, "Offset Y", "echoY", -400, 400, "Vertical step per copy, in pixels.", 1, live);
      slider(m, "Shrink %", "echoScale", -20, 20, "Each copy shrinks (or grows, if negative) by this much.", 1, live);
      slider(m, "Rotate°", "echoRot", -45, 45, "Each copy rotates by this many degrees.", 1, live);
      slider(m, "Fade", "echoFade", 0, 100, "How much the trail fades out.", 1, live);
      check(m, "Hollow outline echoes", "echoOutline", "Turn echoes into outlines: the classic kinetic poster look.");
      slider(m, "Outline", "outlineW", 1, 40, "Outline stroke width.", 1, live);
      check(m, "Tint echoes", "echoTintOn", "Color the echoes with the tint color.");
      color(m, "Tint", "echoTint", "Echo color.");
    } });

  b = section(MP, "SMEAR · WARP", { tip: "A speed trail behind the letters, or bend live text." });
  tool(b, { label: "MOTION SMEAR", title: "Motion Smear", need: "layer", fn: RG.fx.smear, tip: "Add a directional motion trail.",
    main: ["Distance", "smearDist", 5, 800, "Length of the trail."],
    more: (m, live) => slider(m, "Angle", "smearAngle", -180, 180, "Direction of motion. 0 means moving right.", 1, live) });
  tool(b, { label: "WARP", title: "Warp", need: "layer", fn: RG.fx.warp, tip: "Warp the selected layer. Text stays editable.",
    select: ["Style", "warpStyle", RG.WARPS, "Warp shape."],
    main: ["Bend", "warpBend", -100, 100, "Warp amount."] });

  b = section(MP, "GLITCH", { tip: "RGB split, slice glitch and zoom burst." });
  tool(b, { label: "RGB SPLIT", title: "RGB Split", need: "layer", fn: RG.fx.rgbSplit, tip: "Split into red, green and blue copies.",
    main: ["Offset", "rgbOffset", 1, 150, "Distance between the red and blue copies."] });
  tool(b, { label: "SLICE GLITCH", title: "Slice Glitch", need: "layer", fn: RG.fx.slice, tip: "Shift random slices sideways.",
    main: ["Shift", "sliceShift", 2, 800, "Furthest a slice can move sideways."],
    more: (m, live) => slider(m, "Slices", "slices", 1, 60, "Number of horizontal slices.", 1, live) });
  tool(b, { label: "ZOOM BURST", title: "Zoom Burst", need: "layer", fn: RG.fx.zoom, tip: "Radial zoom trails for a speed or explosion feel.",
    main: ["Zoom", "zoom", 1, 100, "Strength of the zoom blur."] });

  /* ================================================================
     FINISH
     ================================================================ */
  const FP = pages.FINISH;
  note(FP, "Press a button to add the effect. Then move its slider: the result updates live in Photoshop.");
  b = section(FP, "GRAIN · GLOW · HALATION", { tip: "Film grain and light that blooms from the brightest parts." });
  tool(b, { label: "FILM GRAIN", title: "Film Grain", cls: "primary", fn: RG.fx.grain, tip: "Film grain on an Overlay layer.",
    main: ["Amount", "grainAmt", 1, 100, "Grain strength."],
    more: (m, live) => {
      slider(m, "Size", "grainSize", 0, 5, "Grain clump size.", 1, live);
      slider(m, "Opacity", "grainOp", 1, 100, "Layer opacity.", 1, live);
      check(m, "Color grain", "grainColor", "RGB grain instead of mono.");
      if (!RG.CEP) check(m, "Smart Filters (editable later)", "smart", "Double-click Add Noise in the Layers panel later to change it.");
    } });
  tool(b, { label: "GLOW + BLOOM", title: "Glow", fn: RG.fx.glow, tip: "A tight glow plus a wide bloom.",
    main: ["Glow", "glowInt", 1, 100, "Glow strength."],
    more: (m, live) => {
      slider(m, "Threshold", "glowThr", 0, 250, "Only parts brighter than this glow.", 1, live);
      slider(m, "Radius", "glowRadius", 1, 300, "Glow size (scaled to a 3000 px cover).", 1, live);
    } });
  tool(b, { label: "HALATION", title: "Halation", fn: RG.fx.halation, tip: "The red-orange fringe film gets around bright light.",
    main: ["Halation", "halOp", 1, 100, "Halation strength."],
    more: (m, live) => {
      color(m, "Color", "halColor", "Halation color.");
      slider(m, "Radius", "halRadius", 1, 200, "Halation size.", 1, live);
    } });

  b = section(FP, "VIGNETTE · LIGHT LEAK", { tip: "Darken the edges, or burn light in from a corner." });
  tool(b, { label: "VIGNETTE", title: "Vignette", fn: RG.fx.vignette, tip: "Darken the edges.",
    main: ["Vignette", "vigAmt", 1, 100, "Vignette strength."],
    more: (m, live) => slider(m, "Softness", "vigSoft", 1, 100, "Vignette feather.", 1, live) });
  tool(b, { label: "LIGHT LEAK", title: "Light Leak", fn: RG.fx.leak, tip: "Burn light in from a corner.",
    select: ["Leak", "leakStyle", RG.LEAKS.map((l) => [l.id, l.name]), "Light leak color."],
    main: ["Leak", "leakOp", 1, 100, "Leak strength."],
    more: (m) => select(m, "Corner", "leakCorner", RG.CORNERS, "Where the light comes in.") });

  b = section(FP, "DETAIL", { tip: "Clarity, sharpening and lens chroma." });
  tool(b, { label: "CLARITY", title: "Clarity", fn: RG.fx.clarity, tip: "Midtone punch.", main: ["Clarity", "clarity", 1, 100, "Midtone punch."] });
  tool(b, { label: "CRISP", title: "Crisp", fn: RG.fx.crisp, tip: "High-pass sharpening.", main: ["Crisp", "sharpen", 1, 15, "High-pass sharpening radius."] });
  tool(b, { label: "CHROMATIC ABERRATION", title: "Chromatic Aberration", fn: RG.fx.chroma, tip: "Red/blue lens fringing toward the edges.", main: ["Chroma", "ca", 1, 20, "Strength of the fringing."] });

  b = section(FP, "DIRT · TAPE · TEXTURE", { tip: "Dust, scratches, VHS lines and textures." });
  tool(b, { label: "DUST & SCRATCHES", title: "Dust & Scratches", fn: RG.fx.dust, tip: "Add dust and scratches.", main: ["Dust", "dustAmt", 1, 100, "Amount of dust and scratches."] });
  tool(b, { label: "VHS LINES", title: "VHS Lines", fn: RG.fx.vhs, tip: "Horizontal tape-noise streaks.", main: ["VHS", "vhsOp", 1, 100, "Strength of the tape lines."] });
  tool(b, { label: "GRUNGE TEXTURE", title: "Grunge Texture", fn: RG.fx.texture, tip: "A generated paper/concrete texture.", main: ["Texture", "texOp", 1, 100, "Texture strength."] });
  { const m = more(b, "YOUR OWN TEXTURE FILE");
    select(m, "Blend", "texFileBlend", [["overlay", "Overlay"], ["softLight", "Soft Light"], ["multiply", "Multiply"], ["screen", "Screen"], ["hardLight", "Hard Light"]], "How the texture mixes with the art.");
    slider(m, "Opacity", "texFileOp", 1, 100, "Texture opacity.");
    buttons(m, [{ label: "PLACE TEXTURE FILE…", need: "doc", tip: "Pick any image (paper, film burn, scan). It's placed as a Smart Object and scaled to cover the canvas.", fn: async () => {
      try {
        const f = await fs().getFileForOpening({ types: ["jpg", "jpeg", "png", "tif", "tiff", "psd", "webp"] });
        if (!f) return;
        const token = await fs().createSessionToken(f);
        run("Place Texture", (s) => RG.fx.placeTexture(s, token));
      } catch (e) { RG.toast("Place failed: " + e.message, true); }
    } }]); }

  /* ================================================================
     GRADE
     ================================================================ */
  const GP = pages.GRADE;
  pageHead(GP, "GRADE", "Color grades built from real adjustment layers, plus the one-click RAZOR FINISH.");
  note(GP, "Click a grade to try it. Each click replaces the last one, so you can flick through them.");
  b = section(GP, "COLOR GRADE", { tip: "Pick a grade. It's built from Curves, Gradient Map, Color Balance, Vibrance and similar layers." });
  const glist = el("div", "glist");
  b.appendChild(glist);
  function renderGrades() {
    glist.innerHTML = "";
    for (const name in RG.GRADES) {
      const it = el("div", "gitem" + (S.grade === name ? " on" : ""));
      it.appendChild(strip(RG.GRADES[name].sw));
      it.appendChild(el("div", "gn", name));
      it.addEventListener("click", () => { S.grade = name; save(); renderGrades(); if (meets("doc")) { lastTool = "grade"; run("Grade: " + name, (s) => RG.fx.grade(s)); } });
      hover(it, name + ": " + RG.GRADES[name].layers.map((l) => l.name).join(", ") + "  (click to try it; it replaces the last grade)");
      glist.appendChild(it);
    }
  }
  renderGrades();
  controls.grade = renderGrades;
  slider(b, "Intensity", "gradeInt", 1, 100, "Strength of the grade. Updates live.", 1, () => {
    if (lastTool !== "grade" && lastTool !== "gradeStrength") return;
    lastTool = "gradeStrength";
    liveRerun("gradeStrength", () => run("Strength", (s) => RG.fx.setStrength(Object.assign({}, s, { opTarget: "grade" })), { quiet: true }));
  });
  { buttons(b, [{ label: "▶ TOUR ALL GRADES", cls: "tourbtn", tip: "Tries every grade on your artwork, one after another. Press again to stop on the one you like.", need: "doc", fn: () => {
      const names = Object.keys(RG.GRADES);
      tour(names, async (name, n, of) => { S.grade = name; save(); renderGrades(); lastTool = "grade"; await run("Grade: " + name + "  (" + n + "/" + of + ")", (s) => RG.fx.grade(s)); }, names.indexOf(S.grade) + 1);
    } }]); }

  b = section(GP, "RAZOR FINISH", { hero: true, badge: "1-CLICK", tip: "Run the whole finishing chain in one step." });
  const chain = [["grade", "Color grade"], ["clarity", "Clarity"], ["crisp", "Crisp high-pass"], ["glow", "Glow + bloom"], ["halation", "Halation"], ["chroma", "Chromatic aberration"], ["leak", "Light leak"], ["vignette", "Vignette"], ["texture", "Grunge texture"], ["grain", "Film grain"], ["dust", "Dust & scratches"], ["vhs", "VHS lines"]];
  chain.forEach((c, i) => check(b, String(i + 1).padStart(2, "0") + "   " + c[1], "fin_" + c[0], "Include " + c[1].toLowerCase() + " in the chain. It uses the FINISH tab settings."));
  buttons(b, [
    { label: "RAZOR FINISH", cls: "primary big", need: "doc", tip: "Run every ticked step as one undo step.", fn: () => run("RAZOR FINISH", RG.fx.razorFinish) },
    { label: "BEFORE / AFTER", need: "doc", tip: "Toggle the whole FINISH group on and off.", fn: () => run("Before / After", RG.fx.toggleFinish, { noHistory: true, quiet: true }) }
  ]);

  /* ================================================================
     EXPORT
     ================================================================ */
  const OP = pages.EXPORT;
  pageHead(OP, "EXPORT", "Start a new cover at the right size and export it ready for delivery.");
  b = section(OP, "NEW COVER", { tip: "A new square canvas at 300 ppi." });
  select(b, "Canvas", "newSize", [["3000", "3000 × 3000 (streaming)"], ["4000", "4000 × 4000 (print / vinyl)"], ["1400", "1400 × 1400 (podcast)"], ["1080", "1080 × 1080 (social)"]], "Canvas size.");
  buttons(b, [{ label: "CREATE NEW COVER", tip: "Create the new document.", fn: () => run("New Cover", RG.fx.newCover, { noDoc: true }) }]);

  b = section(OP, "EXPORT COVER", { hero: true, tip: "A flattened 8-bit sRGB copy. Your PSD is not touched." });
  select(b, "Size", "exportSize", [["3000", "3000 px (Spotify / Apple Music / DistroKid)"], ["1400", "1400 px"], ["1080", "1080 px (Instagram)"], ["0", "Original size"]], "Output width.");
  select(b, "Format", "exportFmt", [["jpg", "JPG, max quality"], ["png", "PNG"]], "File format.");
  buttons(b, [{ label: "EXPORT", cls: "primary big", need: "doc", tip: "Choose where to save, then export.", fn: async () => {
    try {
      const ext = S.exportFmt === "png" ? "png" : "jpg";
      const f = await fs().getFileForSaving("cover_" + (S.exportSize === "0" ? "full" : S.exportSize) + "." + ext, { types: [ext] });
      if (!f) return;
      run("Export", (s) => RG.fx.exportCover(s, f), { noHistory: true });
    } catch (e) { RG.toast("Export failed: " + e.message, true); }
  } }]);

  b = section(OP, "ABOUT", { closed: true });
  hint(b, "RAZOR GRIT v" + RG.VERSION + ". Auto-fit type, grunge, kinetic type, finishing overlays and color grades for album art. Designed for Haider Raza.");
  buttons(b, [{ label: "RESET ALL SETTINGS", cls: "small", tip: "Restore every slider to its default.", fn: () => { S = Object.assign({}, RG.DEFAULTS); save(); refreshAll(); paintModeHints(); RG.toast("Settings reset"); } }]);

  /* ---------- boot ---------- */
  renderChips();
  renderGrid();
  renderBox();
  applyHelp();
  show(TABS.some((t) => t[0] === current) ? current : "TYPE");
  updateContext();
})();
