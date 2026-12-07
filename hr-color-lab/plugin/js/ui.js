/* ======================================================================
   HR COLOR LAB: panel UI
   ====================================================================== */
(function () {
  "use strict";
  const CR = window.CR;
  const E = CR.engine, M = CR.math, W = CR.W;
  const { el, img, setCls } = W;

  const LS = {
    get(k, d) { try { const v = JSON.parse(localStorage.getItem("hrcolorlab." + k)); return v == null ? d : v; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem("hrcolorlab." + k, JSON.stringify(v)); } catch (e) {} }
  };
  CR.LS = LS;

  /* ---------- footer: tips, toasts, progress ---------- */
  const statusEl = document.getElementById("status");
  const barEl = document.getElementById("bar");
  const IDLE = "Hover any control to learn what it does.";
  let lockUntil = 0;
  function tip(t) { if (Date.now() < lockUntil) return; statusEl.className = "tip"; statusEl.textContent = t || IDLE; }
  function toast(msg, err) {
    statusEl.textContent = msg;
    statusEl.className = "tip " + (err ? "err" : "ok");
    lockUntil = Date.now() + (err ? 7000 : 3200);
  }
  CR.toast = toast;
  document.getElementById("app").addEventListener("mouseleave", () => tip(IDLE));

  /* ---------- shared widget context ---------- */
  const painters = [];
  const S = () => E.state();
  function labelFor(key) {
    const sec = CR.sectionOf(key);
    const def = CR.P[key];
    return sec ? sec.title + (def && def.label && sec.keys.length > 1 ? " · " + def.label : "") : def ? def.label : key;
  }
  const ctx = {
    get: S,
    set(key, v) { const s = S(); if (s) s[key] = v; afterChange(key); },
    live(key, g) { E.request(labelFor(key), g); },
    commit(key, g) { E.request(labelFor(key), g); },
    tip,
    needDoc() { toast("Open an image in Photoshop first.", true); }
  };
  const afterChangeHooks = [];
  function afterChange(key) { for (const f of afterChangeHooks) f(key); }
  const reg = (w) => { painters.push(w.paint); return w; };
  const slider = (p, k, o) => reg(W.slider(p, k, ctx, o));
  const chips = (p, k, o) => reg(W.chips(p, k, ctx, o));
  function paintAll() { for (const f of painters) { try { f(); } catch (e) { console.error(e); } } }

  /* ---------- tabs ---------- */
  const TABS = [
    { id: "grade", label: "GRADE", icon: "img/ic-grade.png", tip: "Exposure, tone, white balance, color wheels, split toning, HSL." },
    { id: "optics", label: "OPTICS", icon: "img/ic-optics.png", tip: "Halation, glow, dreamy diffusion and anamorphic streaks." },
    { id: "film", label: "FILM", icon: "img/ic-film.png", tip: "Film grain, vignette and cinema bars." },
    { id: "fx", label: "SURREAL", icon: "img/ic-fx.png", tip: "Surreal filters: infrared, day for night, inverse worlds, mirror realms and more." },
    { id: "looks", label: "LOOKS", icon: "img/ic-looks.png", tip: "One-click cinematic looks, your saved stills and presets." }
  ];
  const tabsEl = document.getElementById("tabs");
  const body = document.getElementById("body");
  const pages = {}, tabNodes = {};
  let curTab = LS.get("tab", "grade");
  if (!TABS.some((t) => t.id === curTab)) curTab = "grade";
  for (const t of TABS) {
    const n = el("div", "tab");
    n.setAttribute("data-tab", t.id);
    n.appendChild(img(t.icon, "tab-i"));
    n.appendChild(el("div", "tab-l", t.label));
    n.addEventListener("click", () => showTab(t.id));
    n.addEventListener("mouseenter", () => tip(t.tip));
    tabsEl.appendChild(n);
    tabNodes[t.id] = n;
    const pg = el("div", "page");
    pg.setAttribute("data-page", t.id);
    body.appendChild(pg);
    pages[t.id] = pg;
  }
  let chartNode = null;
  function showTab(id) {
    curTab = id;
    if (chartNode) { const pg = id === "looks" ? pages.looks : pages.grade; pg.insertBefore(chartNode, pg.firstChild); }
    LS.set("tab", id);
    for (const t of TABS) {
      setCls(tabNodes[t.id], "on", t.id === id);
      pages[t.id].style.display = t.id === id ? "block" : "none";
    }
    body.scrollTop = 0;
  }
  CR.showTab = showTab;

  /* ---------- section cards ---------- */
  const openState = LS.get("open", { tone: true, halation: true, grain: true, fx: true });
  const sectionPainters = [];
  const openers = {};
  function section(secId, opts) {
    opts = opts || {};
    const sec = CR.SECTIONS.find((s) => s.id === secId);
    const card = el("div", "card");
    card.setAttribute("data-sec", secId);
    const head = el("div", "card-h");
    const pw = el("div", "pw");
    pw.appendChild(img("img/ic-power.png", "pw-i"));
    const title = el("div", "card-t", sec.title);
    const dot = el("div", "card-dot");
    const rs = el("div", "card-r");
    rs.appendChild(img("img/ic-reset.png", "rs-i"));
    const chev = el("div", "chev", "›");
    head.appendChild(pw); head.appendChild(title); head.appendChild(dot); head.appendChild(rs); head.appendChild(chev);
    const bd = el("div", "card-b");
    card.appendChild(head); card.appendChild(bd);
    pages[sec.tab].appendChild(card);
    const bk = "on_" + secId;
    function paint() {
      const s = S() || CR.DEFAULTS;
      const open = !!openState[secId];
      setCls(card, "open", open);
      bd.style.display = open ? "block" : "none";
      setCls(card, "off", s[bk] === false);
      setCls(card, "dirty", CR.sectionDirty(s, sec));
    }
    title.addEventListener("click", toggle);
    chev.addEventListener("click", toggle);
    function toggle() { openState[secId] = !openState[secId]; LS.set("open", openState); paint(); }
    openers[secId] = () => { if (!openState[secId]) toggle(); };
    pw.addEventListener("click", () => {
      const s = S();
      if (!s) return ctx.needDoc();
      s[bk] = s[bk] === false;
      paint();
      E.request(sec.title + (s[bk] ? " on" : " bypassed"));
    });
    rs.addEventListener("click", () => {
      const s = S();
      if (!s) return ctx.needDoc();
      if (!CR.sectionDirty(s, sec)) return;
      for (const k of sec.keys) s[k] = CR.DEFAULTS[k];
      afterChange(sec.keys[0]);
      paintAll();
      E.request("Reset " + sec.title);
    });
    pw.addEventListener("mouseenter", () => tip("Bypass " + sec.title + " to compare with and without it. Settings are kept."));
    rs.addEventListener("mouseenter", () => tip("Reset " + sec.title + " to its defaults."));
    head.addEventListener("mouseenter", () => { if (opts.tip) tip(opts.tip); });
    if (opts.tip) title.addEventListener("mouseenter", () => tip(opts.tip));
    painters.push(paint);
    sectionPainters.push(paint);
    paint();
    return bd;
  }
  afterChangeHooks.push(() => sectionPainters.forEach((f) => f()));
  const hint = (p, t) => p.appendChild(el("div", "hint", t));

  /* =====================================================================
     GRADE
     ===================================================================== */
  const G = pages.grade;
  /* Look Chart: the current grade emulated on a tone ramp and memory colors */
  const chart = el("div", "chart");
  chart.setAttribute("id", "chart");
  const chartHead = el("div", "chart-h");
  chartHead.appendChild(el("div", "chart-t", "LOOK CHART"));
  const chartTag = el("div", "chart-tag", "current grade");
  chartHead.appendChild(chartTag);
  chart.appendChild(chartHead);
  const ramp = el("div", "ramp");
  const rampCells = [];
  for (let i = 0; i < 24; i++) { const c = el("div", "rc"); ramp.appendChild(c); rampCells.push(c); }
  chart.appendChild(ramp);
  const MEM = [["Skin", "d9a07f"], ["Deep skin", "8a5a3c"], ["Sky", "6fa8dc"], ["Foliage", "5f8a3a"], ["Sunset", "ff8c42"], ["Neon", "ff2e88"], ["Night", "22313f"], ["Steel", "9aa4ae"]];
  const swRow = el("div", "mem");
  const swCells = MEM.map((m) => {
    const c = el("div", "mc");
    const a = el("div", "mc-a"), b = el("div", "mc-b");
    a.style.backgroundColor = "#" + m[1];
    c.appendChild(a); c.appendChild(b);
    c.addEventListener("mouseenter", () => tip(m[0] + ": left half original, right half graded."));
    swRow.appendChild(c);
    return [M.fromHex(m[1]), b];
  });
  chart.appendChild(swRow);
  G.appendChild(chart);
  chartNode = chart;
  chart.addEventListener("mouseenter", () => tip("Look Chart: your grade on a grey ramp and on memory colors (skin, sky, foliage…). It updates as you move the sliders."));
  let chartOverride = null;
  function paintChart() {
    const s = chartOverride || S() || CR.DEFAULTS;
    const f = M.pipeline(s);
    rampCells.forEach((c, i) => { const v = i / 23; c.style.backgroundColor = M.toHex(f([v, v, v])); });
    for (const [src, n] of swCells) n.style.backgroundColor = M.toHex(f(src));
    chartTag.textContent = chartOverride ? "preview: " + chartOverride.__name : "current grade";
  }
  painters.push(paintChart);
  afterChangeHooks.push(paintChart);
  const strength = el("div", "strength");
  G.appendChild(strength);
  slider(strength, "mix_grade");

  {
    const b = section("tone", { tip: "Exposure and a filmic tone curve: contrast, highlights, shadows, black and white points, fade and roll-off." });
    slider(b, "exp_ev");
    slider(b, "tone_contrast");
    slider(b, "tone_pivot");
    slider(b, "tone_highlights");
    slider(b, "tone_shadows");
    slider(b, "tone_whites");
    slider(b, "tone_blacks");
    slider(b, "tone_fade");
    slider(b, "tone_rolloff");
  }
  {
    const b = section("wb", { tip: "Color temperature and tint. AUTO measures your image and neutralises the color of the light." });
    /* AUTO: measures the Smart Source (never the graded result) and sets Temperature / Tint */
    const row = el("div", "autowb");
    row.setAttribute("id", "autowb");
    row.appendChild(el("div", "autowb-l", "AUTO"));
    const MODES = [
      ["NEUTRAL", 1, "neutral", "Auto white balance: measures your original image and makes its neutral tones truly neutral."],
      ["KEEP MOOD", 0.5, "keep mood", "Auto white balance that removes half of the color cast, keeping the feel of golden hour, tungsten or shade."]
    ];
    let autoBusy = false;
    const sign = (v) => (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v);
    function lightWords(L) {
      const w = [];
      if (L[2] < 0.94) w.push("warm"); else if (L[2] > 1.06) w.push("cool");
      if (L[1] > 1.04 || (L[0] < 0.96 && L[2] < 0.96)) w.push("green"); else if (L[1] < 0.96) w.push("magenta");
      return w.length ? w.join(", ") + " light" : "near-neutral light";
    }
    async function runAuto(amount, name) {
      if (!S()) return ctx.needDoc();
      if (autoBusy) return;
      autoBusy = true;
      setCls(row, "busy", true);
      try {
        const r = await E.analyzeWB(amount);
        const s = S();
        if (!s) return;
        s.wb_temp = r.temp;
        s.wb_tint = r.tint;
        s.on_wb = true;
        afterChange("wb_temp");
        paintAll();
        E.request("White Balance · Auto " + name);
        let msg = "Auto white balance (" + name + "): " + lightWords(r.light) + " → Temperature " + sign(r.temp) + ", Tint " + sign(r.tint) + ".";
        if (r.clamped) msg += " The cast is stronger than the sliders reach; finish with the Offset wheel.";
        else if (r.confidence === "low") msg += " Few neutral tones in this image, so check the result.";
        toast(msg);
      } catch (e) {
        toast("Auto white balance: " + e.message, true);
      } finally {
        autoBusy = false;
        setCls(row, "busy", false);
      }
    }
    for (const [label, amount, name, t] of MODES) {
      const c = el("div", "chip", label);
      c.addEventListener("click", () => runAuto(amount, name));
      c.addEventListener("mouseenter", () => tip(t));
      row.appendChild(c);
    }
    b.appendChild(row);
    slider(b, "wb_temp");
    slider(b, "wb_tint");
  }
  {
    const b = section("wheels", { tip: "Primary color wheels, as in a grading suite: Lift (shadows), Gamma (mids), Gain (highlights) and Offset (everything)." });
    const grid = el("div", "wheels");
    b.appendChild(grid);
    CR.WHEELS.forEach((w) => reg(W.wheel(grid, w, ctx)));
    const adv = el("div", "more", "+ EXACT VALUES");
    const advB = el("div", "more-b");
    advB.style.display = "none";
    adv.addEventListener("click", () => { const on = advB.style.display === "none"; advB.style.display = on ? "block" : "none"; adv.textContent = (on ? "– " : "+ ") + "EXACT VALUES"; });
    b.appendChild(adv); b.appendChild(advB);
    for (const w of CR.WHEELS) { slider(advB, w.id + "_h"); slider(advB, w.id + "_a"); }
  }
  {
    const b = section("split", { tip: "Split toning: one color in the shadows, another in the highlights." });
    slider(b, "split_sh_h");
    slider(b, "split_sh_a");
    slider(b, "split_hl_h");
    slider(b, "split_hl_a");
    slider(b, "split_bal");
  }
  {
    const b = section("hsl", { tip: "Adjust one color family at a time: pick a color, then change its hue, saturation and lightness." });
    let cur = LS.get("hsl", "red");
    const row = el("div", "hsl-row");
    const sw = {};
    for (const c of CR.HSL) {
      const n = el("div", "hsl-c");
      const dot = el("div", "hsl-d");
      dot.style.backgroundColor = c.color;
      n.appendChild(dot);
      n.appendChild(el("div", "hsl-l", c.label));
      n.addEventListener("click", () => { cur = c.id; LS.set("hsl", cur); paintHsl(); });
      n.addEventListener("mouseenter", () => tip("Edit the " + c.label.toLowerCase() + ". A dot under the color means it has changes."));
      row.appendChild(n);
      sw[c.id] = n;
    }
    b.appendChild(row);
    const boxes = {};
    for (const c of CR.HSL) {
      const box = el("div", "hsl-b");
      slider(box, "hsl_" + c.id + "_h");
      slider(box, "hsl_" + c.id + "_s");
      slider(box, "hsl_" + c.id + "_l");
      b.appendChild(box);
      boxes[c.id] = box;
    }
    function paintHsl() {
      const s = S() || CR.DEFAULTS;
      for (const c of CR.HSL) {
        setCls(sw[c.id], "on", c.id === cur);
        setCls(sw[c.id], "dirty", ["_h", "_s", "_l"].some((x) => s["hsl_" + c.id + x] !== 0));
        boxes[c.id].style.display = c.id === cur ? "block" : "none";
      }
    }
    painters.push(paintHsl);
    afterChangeHooks.push(paintHsl);
    paintHsl();
  }
  {
    const b = section("sat", { tip: "Vibrance, saturation and the bleach-bypass lab process." });
    slider(b, "col_vib");
    slider(b, "col_sat");
    slider(b, "bleach");
  }

  /* =====================================================================
     OPTICS
     ===================================================================== */
  {
    const b = section("halation", { tip: "Halation: light bounces off the film base and comes back as a red-orange glow around bright highlights." });
    slider(b, "hal_amt"); slider(b, "hal_radius"); slider(b, "hal_thr"); slider(b, "hal_hue"); slider(b, "hal_sat");
    hint(b, "◆ Spread and Threshold render when you let go. Amount, hue and saturation update live.");
  }
  {
    const b = section("glow", { tip: "Bloom: highlights spill softly into the surrounding image." });
    slider(b, "glow_amt"); slider(b, "glow_radius"); slider(b, "glow_thr"); slider(b, "glow_warm");
  }
  {
    const b = section("dreamy", { tip: "Diffusion filters for a dreamy look: Mist, Black Mist, Orton and Velvet." });
    chips(b, "dream_mode");
    slider(b, "dream_amt"); slider(b, "dream_soft"); slider(b, "dream_haze");
  }
  {
    const b = section("anamorphic", { tip: "Horizontal anamorphic lens streaks from bright lights." });
    slider(b, "ana_amt"); slider(b, "ana_len"); slider(b, "ana_thr"); slider(b, "ana_hue");
  }

  /* =====================================================================
     FILM
     ===================================================================== */
  {
    const b = section("grain", { tip: "Film grain: real noise on its own layer, with size, roughness, color and highlight/shadow response." });
    const pre = el("div", "chips");
    const GRAINS = [
      ["Fine 35", { grain_size: 18, grain_rough: 35, grain_chroma: 10 }],
      ["Vision 35", { grain_size: 32, grain_rough: 50, grain_chroma: 18 }],
      ["Super 16", { grain_size: 55, grain_rough: 62, grain_chroma: 28 }],
      ["Super 8", { grain_size: 80, grain_rough: 78, grain_chroma: 40 }]
    ];
    for (const [name, set] of GRAINS) {
      const c = el("div", "chip", name);
      c.addEventListener("click", () => {
        const s = S();
        if (!s) return ctx.needDoc();
        Object.assign(s, set);
        if (!s.grain_amt) s.grain_amt = 30;
        afterChange("grain_amt");
        paintAll();
        E.request("Film Grain · " + name);
      });
      c.addEventListener("mouseenter", () => tip("Grain preset: " + name + ". Sets size, roughness and color."));
      pre.appendChild(c);
    }
    b.appendChild(pre);
    slider(b, "grain_amt"); slider(b, "grain_size"); slider(b, "grain_rough"); slider(b, "grain_chroma"); slider(b, "grain_shadow"); slider(b, "grain_hl");
  }
  {
    const b = section("vignette", { tip: "A darkening or brightening of the frame edges, done with an exposure-style curve so colors stay rich." });
    slider(b, "vig_amt"); slider(b, "vig_size"); slider(b, "vig_feather"); slider(b, "vig_round");
  }
  {
    const b = section("letterbox", { tip: "Cinema bars (letterbox or pillarbox) for a widescreen frame." });
    chips(b, "lb_aspect");
    slider(b, "lb_op");
  }

  /* =====================================================================
     SURREAL FX
     ===================================================================== */
  {
    const b = section("fx", { tip: "Surreal filters. One at a time; they stack with everything else." });
    const grid = el("div", "tiles");
    grid.setAttribute("id", "fxgrid");
    const tiles = {};
    const list = [];
    for (const [fam, label] of CR.FX_FAMS) {
      list.push({ head: label, fam });
      if (fam === "color") list.push({ id: "none", name: "None", desc: "No surreal filter." });
      for (const f of CR.FX) if (f.fam === fam) list.push(f);
    }
    for (const f of list) {
      if (f.head) {
        const h = el("div", "tiles-h");
        h.appendChild(el("div", "tiles-hl", f.head));
        h.appendChild(el("div", "tiles-hr"));
        grid.appendChild(h);
        continue;
      }
      const t = el("div", "tile");
      t.appendChild(img("img/fx/" + f.id + ".jpg", "tile-i"));
      const cap = el("div", "tile-n", f.name);
      t.appendChild(cap);
      t.addEventListener("click", () => {
        const s = S();
        if (!s) return ctx.needDoc();
        if (s.fx_id === f.id) return;
        s.fx_id = f.id;
        if (f.pDef != null) s.fx_p = f.pDef;
        afterChange("fx_id");
        paintAll();
        E.request(f.id === "none" ? "Surreal FX off" : "Surreal · " + f.name);
      });
      t.addEventListener("mouseenter", () => tip(f.name + ": " + f.desc + (f.kind === "scene" ? " (Changes the scene itself, so optics follow it.)" : "")));
      grid.appendChild(t);
      tiles[f.id] = t;
    }
    b.appendChild(grid);
    const ctl = el("div", "fx-ctl");
    b.appendChild(ctl);
    const desc = el("div", "hint");
    ctl.appendChild(desc);
    slider(ctl, "fx_amt");
    const pBox = el("div", "");
    ctl.appendChild(pBox);
    let pW = null, pFor = null;
    function paintFx() {
      const s = S() || CR.DEFAULTS;
      for (const id in tiles) setCls(tiles[id], "on", s.fx_id === id);
      const f = CR.fxById(s.fx_id);
      ctl.style.display = f ? "block" : "none";
      if (!f) return;
      desc.textContent = f.desc;
      const key = f.id + (f.pLive ? "L" : "B");
      if (pFor !== key) {
        pFor = key;
        CR.P.fx_p.label = f.p;
        CR.P.fx_p.build = !f.pLive;
        pBox.innerHTML = "";
        pW = W.slider(pBox, "fx_p", ctx);
      }
      pW.paint();
    }
    painters.push(paintFx);
    afterChangeHooks.push(paintFx);
    paintFx();
  }

  /* =====================================================================
     LOOKS
     ===================================================================== */
  const L = pages.looks;
  let lookFilter = "All";
  const fRow = el("div", "chips looks-f");
  L.appendChild(fRow);
  const fNodes = ["All"].concat(CR.LOOK_GROUPS).map((g) => {
    const n = el("div", "chip", g);
    n.addEventListener("click", () => { lookFilter = g; paintLooks(); });
    fRow.appendChild(n);
    return [g, n];
  });
  const lookGrid = el("div", "tiles looks");
  lookGrid.setAttribute("id", "lookgrid");
  L.appendChild(lookGrid);
  let lastLook = null;
  const lookNodes = CR.LOOKS.map((lk) => {
    const t = el("div", "tile look");
    t.appendChild(img("img/looks/" + lk.id + ".jpg", "tile-i"));
    t.appendChild(el("div", "tile-n", lk.name));
    t.addEventListener("click", () => applyState(CR.lookState(lk), "Look · " + lk.name, lk.id));
    t.addEventListener("mouseenter", () => {
      tip(lk.name + ": " + lk.desc + " Click to apply; every slider stays editable.");
      chartOverride = Object.assign(CR.lookState(lk), { __name: lk.name });
      paintChart();
    });
    t.addEventListener("mouseleave", () => { chartOverride = null; paintChart(); });
    lookGrid.appendChild(t);
    return [lk, t];
  });
  function paintLooks() {
    for (const [g, n] of fNodes) setCls(n, "on", g === lookFilter);
    for (const [lk, t] of lookNodes) {
      t.style.display = lookFilter === "All" || lk.group === lookFilter ? "block" : "none";
      setCls(t, "on", lastLook === lk.id);
    }
  }
  painters.push(paintLooks);
  function applyState(st, label, lookId) {
    const s = S();
    if (!s) return ctx.needDoc();
    E.setState(st);
    lastLook = lookId || null;
    paintAll();
    E.request(label);
  }

  /* stills: saved grades */
  const stillCard = el("div", "card open");
  stillCard.setAttribute("id", "stills");
  const stH = el("div", "card-h");
  stH.appendChild(el("div", "card-t", "Stills & Presets"));
  stillCard.appendChild(stH);
  const stB = el("div", "card-b");
  stillCard.appendChild(stB);
  L.appendChild(stillCard);
  const stBtns = el("div", "btns");
  stB.appendChild(stBtns);
  function button(p, label, tipText, fn, cls) {
    const b = el("div", "btn" + (cls ? " " + cls : ""), label);
    b.addEventListener("click", fn);
    b.addEventListener("mouseenter", () => tip(tipText));
    p.appendChild(b);
    return b;
  }
  const stillList = el("div", "stills");
  stB.appendChild(stillList);
  const stills = () => LS.get("stills", []);
  function paintStills() {
    stillList.innerHTML = "";
    const list = stills();
    if (!list.length) { stillList.appendChild(el("div", "hint", "Grab a still to save the current grade. Stills are kept between sessions and work on any image.")); return; }
    list.forEach((st, i) => {
      const row = el("div", "still");
      const sw = el("div", "still-sw");
      const f = M.pipeline(CR.sanitize(st.s));
      for (const v of [0.12, 0.3, 0.5, 0.7, 0.88]) { const c = el("div", "still-c"); c.style.backgroundColor = M.toHex(f([v, v, v])); sw.appendChild(c); }
      row.appendChild(sw);
      row.appendChild(el("div", "still-n", st.name));
      const apply = el("div", "still-a", "APPLY");
      apply.addEventListener("click", () => applyState(CR.sanitize(st.s), "Still · " + st.name));
      const del = el("div", "still-x", "×");
      del.addEventListener("click", () => { const l = stills(); l.splice(i, 1); LS.set("stills", l); paintStills(); toast("Still deleted."); });
      apply.addEventListener("mouseenter", () => tip("Apply " + st.name + " to this image."));
      del.addEventListener("mouseenter", () => tip("Delete this still."));
      row.appendChild(apply); row.appendChild(del);
      stillList.appendChild(row);
    });
  }
  button(stBtns, "GRAB STILL", "Save the current grade as a still you can apply to any image later.", () => {
    const s = S();
    if (!s) return ctx.needDoc();
    const list = stills();
    const n = list.length + 1;
    list.unshift({ name: "Still " + ("0" + n).slice(-2) + (lastLook ? " · " + CR.LOOKS.find((l) => l.id === lastLook).name : ""), s: CR.clone(s) });
    LS.set("stills", list.slice(0, 30));
    paintStills();
    toast("Still saved.");
  }, "pri");
  button(stBtns, "EXPORT", "Save your stills to a .json preset file to share or back up.", async () => {
    try {
      const fs = require("uxp").storage.localFileSystem;
      const f = await fs.getFileForSaving("HR-COLOR-LAB-presets.json", { types: ["json"] });
      if (!f) return;
      await f.write(JSON.stringify({ hrcolorlab: CR.VERSION, stills: stills() }, null, 2));
      toast("Presets exported.");
    } catch (e) { toast("Export failed: " + e.message, true); }
  });
  button(stBtns, "IMPORT", "Load stills from a HR COLOR LAB .json preset file.", async () => {
    try {
      const fs = require("uxp").storage.localFileSystem;
      const f = await fs.getFileForOpening({ types: ["json"] });
      if (!f) return;
      const data = JSON.parse(await f.read());
      const add = (data && data.stills ? data.stills : []).filter((x) => x && x.s && x.name).map((x) => ({ name: String(x.name).slice(0, 40), s: CR.sanitize(x.s) }));
      if (!add.length) throw new Error("no HR COLOR LAB stills in that file");
      LS.set("stills", add.concat(stills()).slice(0, 60));
      paintStills();
      toast(add.length + " stills imported.");
    } catch (e) { toast("Import failed: " + e.message, true); }
  });
  paintStills();

  const outCard = el("div", "card open");
  const outH = el("div", "card-h");
  outH.appendChild(el("div", "card-t", "Finish"));
  outCard.appendChild(outH);
  const outB = el("div", "card-b");
  outCard.appendChild(outB);
  L.appendChild(outCard);
  const outBtns = el("div", "btns");
  outB.appendChild(outBtns);
  button(outBtns, "STAMP FINAL", "Add a merged copy of the finished image on top. Your grade stays editable underneath.", () => E.stamp());
  button(outBtns, "RESET ALL", "Remove the whole grade (one undo step). Your Smart Source stays.", () => {
    if (!S()) return ctx.needDoc();
    applyState(CR.clone(CR.DEFAULTS), "Reset All");
  }, "warn");

  /* =====================================================================
     HEADER & CONTEXT
     ===================================================================== */
  const bUndo = document.getElementById("bUndo"), bRedo = document.getElementById("bRedo");
  const bAB = document.getElementById("bAB"), bTour = document.getElementById("bTour");
  const hdrTips = [
    [bUndo, "Undo (Ctrl/Cmd+Z). Steps back in Photoshop's history; the sliders follow."],
    [bRedo, "Redo (Shift+Ctrl/Cmd+Z). Steps forward in Photoshop's history; the sliders follow."],
    [bAB, "Before / After: hides or shows the whole grade."],
    [bTour, "Take the guided tour of HR COLOR LAB."]
  ];
  for (const [n, t] of hdrTips) n.addEventListener("mouseenter", () => tip(t));
  bUndo.addEventListener("click", () => { if (!W.hasCls(bUndo, "dis")) E.undo(); });
  bRedo.addEventListener("click", () => { if (!W.hasCls(bRedo, "dis")) E.redo(); });
  bAB.addEventListener("click", () => { if (!W.hasCls(bAB, "dis")) E.toggleBefore(); });
  bTour.addEventListener("click", () => CR.tour && CR.tour.start());

  const ctxDot = document.getElementById("ctxdot"), ctxTxt = document.getElementById("ctxtxt"), ctxBtn = document.getElementById("ctxbtn");
  let ctxAction = null;
  ctxBtn.addEventListener("click", () => ctxAction && ctxAction());
  document.getElementById("ctx").addEventListener("mouseenter", () =>
    tip("Smart Source: HR COLOR LAB first turns the selected image layer into a Smart Object (◉ SOURCE), then builds every adjustment above it. Your pixels are never touched. MAKE SMART does it now; otherwise your first change does it."));
  function paintHeader() {
    const i = E.info();
    setCls(bUndo, "dis", !i.canUndo);
    setCls(bRedo, "dis", !i.canRedo);
    setCls(bAB, "dis", !i.graded);
    setCls(bAB, "on", !!i.before);
    setCls(document.getElementById("app"), "nodoc", !i.doc);
    ctxAction = null;
    ctxBtn.style.display = "none";
    if (!i.doc) { ctxDot.className = "dot"; ctxTxt.textContent = "Open an image to start grading"; return; }
    if (i.unknown) {
      ctxDot.className = "dot warn";
      ctxTxt.textContent = "An earlier HR COLOR LAB grade is here. Your next change archives it.";
      return;
    }
    if (i.source) {
      ctxDot.className = "dot ok";
      ctxTxt.textContent = "Smart Source · " + i.source + (i.before ? "   ·   BEFORE" : "");
      ctxBtn.textContent = "EDIT";
      ctxBtn.style.display = "block";
      ctxAction = () => E.editSource();
      return;
    }
    ctxDot.className = "dot idle";
    ctxTxt.textContent = "Ready · " + (i.selected ? "“" + i.selected + "”" : "select your image");
    ctxBtn.textContent = "MAKE SMART";
    ctxBtn.style.display = "block";
    ctxAction = () => E.prepare();
  }

  /* engine events */
  let busyTimer = null;
  E.on((ev) => {
    if (ev.type === "toast") toast(ev.msg, ev.err);
    else if (ev.type === "load") { paintAll(); paintHeader(); }
    else if (ev.type === "refresh") paintHeader();
    else if (ev.type === "progress") barEl.style.width = Math.round(10 + ev.v * 90) + "%";
    else if (ev.type === "busy") {
      clearTimeout(busyTimer);
      if (ev.on) busyTimer = setTimeout(() => { setCls(document.getElementById("app"), "busy", true); barEl.style.width = "30%"; }, 160);
      else { setCls(document.getElementById("app"), "busy", false); barEl.style.width = "0"; }
    }
  });

  /* keyboard: undo / redo while the panel has focus */
  document.addEventListener("keydown", (e) => {
    const t = e.target && e.target.tagName;
    if (t === "INPUT" || t === "TEXTAREA") return;
    const mod = e.ctrlKey || e.metaKey;
    const k = String(e.key || "").toLowerCase();
    if (mod && k === "z" && !e.shiftKey) { e.preventDefault(); E.undo(); }
    else if (mod && ((k === "z" && e.shiftKey) || k === "y")) { e.preventDefault(); E.redo(); }
  });
  /* re-read Photoshop when the mouse comes back to the panel */
  document.getElementById("app").addEventListener("mouseenter", () => E.sync());
  window.addEventListener("focus", () => E.sync());

  document.getElementById("ver").textContent = "v" + CR.VERSION;
  showTab(curTab);
  paintAll();
  paintHeader();
  CR.ui = { paintAll, paintHeader, showTab, toast, tip, pages, open: (id) => openers[id] && openers[id]() };
})();
