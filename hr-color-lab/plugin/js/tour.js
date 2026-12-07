/* ======================================================================
   HR COLOR LAB: guided tour (spotlight + coach card)
   Runs by itself the first time, and from the ? button any time.
   ====================================================================== */
(function () {
  "use strict";
  const CR = window.CR;
  const { el, setCls } = CR.W;
  const app = document.getElementById("app");
  const body = document.getElementById("body");

  const STEPS = [
    { title: "Welcome to HR COLOR LAB", text: "A colorist's lab inside Photoshop, made by Haider Raza. This 60-second tour shows you around. Use ← → on your keyboard, or the buttons below." },
    { target: "#ctx", title: "1 · Smart Source first", text: "Before anything is added, your image becomes a Smart Object named ◉ SOURCE. Every grade, glow and grain layer stacks above it, so your original pixels are never touched. Click MAKE SMART now, or just start grading." },
    { target: "#tabs", title: "2 · Five rooms", text: "GRADE for color, OPTICS for halation, glow and diffusion, FILM for grain and bars, SURREAL for dream filters, and LOOKS for one-click grades and your saved stills." },
    { tab: "grade", target: "#chart", title: "3 · Look Chart", text: "A live preview of your grade on a grey ramp and on memory colors: skin, sky, foliage, neon. Each swatch's left half is the original and its right half is graded." },
    { tab: "grade", open: "tone", target: '.sl[data-key="tone_contrast"]', title: "4 · Sliders", text: "Drag for a live preview in Photoshop. Shift-drag for fine control, double-click to reset, and click the number to type a value. A whole drag is one undo step." },
    { tab: "grade", open: "tone", target: '.card[data-sec="tone"] .card-h', title: "5 · Modules", text: "The power button bypasses a module so you can compare, and ↺ resets it. The amber dot means a module has changes." },
    { tab: "grade", open: "wb", target: "#autowb", title: "6 · Auto white balance", text: "AUTO measures your original image and finds the color of the light. NEUTRAL removes the cast; KEEP MOOD removes half, so golden hour stays golden. It just sets Temperature and Tint, so you can fine-tune or undo it." },
    { tab: "grade", open: "wheels", target: '.card[data-sec="wheels"] .wheels', title: "7 · Color wheels", text: "Lift, Gamma, Gain and Offset, as in a grading suite. Drag from the center toward a color; further out is stronger. Level moves brightness." },
    { tab: "optics", open: "halation", target: '.card[data-sec="halation"]', title: "8 · Optics", text: "Halation, Glow, Dreamy Diffusion and Anamorphic Streaks are built from your image's highlights. Sliders marked ◆ render when you let go; the rest update live." },
    { tab: "film", open: "grain", target: '.card[data-sec="grain"]', title: "9 · Film", text: "Real film grain with size, roughness, color and highlight protection, plus a vignette and cinema bars (2.39 scope and more)." },
    { tab: "fx", open: "fx", target: "#fxgrid", title: "10 · Surreal FX", text: "Dream filters in three families. COLOR: Aerochrome infrared, Day for Night, Sabattier. INVERSE: Antimatter, Film Negative, Eclipse, X-Ray, Channel Flip. SCENE filters change the image itself, so glow and halation follow them." },
    { tab: "looks", target: "#lookgrid", title: "11 · Looks", text: "Hover a look to preview it on the Look Chart, then click to apply. Every slider stays editable afterwards." },
    { tab: "looks", target: "#stills", title: "12 · Stills & presets", text: "Grab a still to save a grade and use it on any image. Export and import stills as .json preset packs." },
    { target: "#hdr-tools", title: "13 · Undo, Redo, Before/After", text: "Undo and Redo use Photoshop's own history, so Ctrl/Cmd+Z, the History panel and these buttons always agree, and the sliders follow. A|B hides the whole grade." },
    { title: "You're ready", text: "Everything lives in the ◆ HR COLOR LAB group: SCENE, OPTICS, GRADE, FX and FILM, all editable. Have fun grading. ✦ Haider Raza" }
  ];

  const root = el("div", "tour");
  root.style.display = "none";
  const shades = [0, 1, 2, 3].map(() => { const s = el("div", "tour-sh"); root.appendChild(s); return s; });
  const ring = el("div", "tour-ring");
  root.appendChild(ring);
  const card = el("div", "tour-card");
  const tTitle = el("div", "tour-t");
  const tText = el("div", "tour-x");
  const foot = el("div", "tour-f");
  const dots = el("div", "tour-dots");
  const bSkip = el("div", "tour-b ghost", "Skip");
  const bBack = el("div", "tour-b ghost", "Back");
  const bNext = el("div", "tour-b pri", "Next");
  foot.appendChild(dots); foot.appendChild(bSkip); foot.appendChild(bBack); foot.appendChild(bNext);
  card.appendChild(tTitle); card.appendChild(tText); card.appendChild(foot);
  root.appendChild(card);
  app.appendChild(root);
  const dotNodes = STEPS.map(() => { const d = el("div", "tour-dot"); dots.appendChild(d); return d; });

  let i = -1;
  const within = (a, b) => { try { if (a.contains) return a.contains(b); } catch (e) {} for (let n = b; n; n = n.parentNode) if (n === a) return true; return false; };
  function rectIn(node) {
    const a = app.getBoundingClientRect(), r = node.getBoundingClientRect();
    return { x: r.left - a.left, y: r.top - a.top, w: r.width, h: r.height };
  }
  function place(x, y, w, h, n) { n.style.left = x + "px"; n.style.top = y + "px"; n.style.width = Math.max(0, w) + "px"; n.style.height = Math.max(0, h) + "px"; }
  function show(k) {
    i = Math.max(0, Math.min(STEPS.length - 1, k));
    const st = STEPS[i];
    if (st.tab) CR.ui.showTab(st.tab);
    if (st.open) CR.ui.open(st.open);
    tTitle.textContent = st.title;
    tText.textContent = st.text;
    bBack.style.visibility = i === 0 ? "hidden" : "visible";
    bNext.textContent = i === STEPS.length - 1 ? "Start grading" : "Next";
    dotNodes.forEach((d, j) => setCls(d, "on", j === i));
    root.style.display = "block";
    setTimeout(layout, 30);
  }
  function layout() {
    if (i < 0) return;
    const st = STEPS[i];
    const A = app.getBoundingClientRect();
    const AW = A.width, AH = A.height;
    const node = st.target ? document.querySelector(st.target) : null;
    card.style.left = "10px";
    card.style.width = AW - 20 + "px";
    if (!node) {
      for (const s of shades) place(0, 0, 0, 0, s);
      place(0, 0, AW, AH, shades[0]);
      ring.style.display = "none";
      card.style.top = Math.max(10, AH / 2 - 90) + "px";
      return;
    }
    /* scroll the target into view inside the panel body */
    const b = body.getBoundingClientRect(), r0 = node.getBoundingClientRect();
    if (within(body, node) && (r0.top < b.top + 8 || r0.bottom > b.bottom - 8)) {
      body.scrollTop += r0.top - b.top - 12;
    }
    let r = rectIn(node);
    const pad = 4;
    let x = Math.max(2, r.x - pad), y = Math.max(2, r.y - pad);
    let w = Math.min(AW - 4, r.w + pad * 2), h = Math.min(AH - 4 - y, r.h + pad * 2);
    if (within(body, node)) {
      const bb = rectIn(body);
      const y2 = Math.min(y + h, bb.y + bb.h);
      y = Math.max(y, bb.y); h = Math.max(20, y2 - y);
    }
    place(0, 0, AW, y, shades[0]);
    place(0, y + h, AW, AH - y - h, shades[1]);
    place(0, y, x, h, shades[2]);
    place(x + w, y, AW - x - w, h, shades[3]);
    ring.style.display = "block";
    place(x, y, w, h, ring);
    const ch = card.getBoundingClientRect().height || 150;
    let cy = y + h + 10;
    if (cy + ch > AH - 8) cy = y - ch - 10;
    if (cy < 8) cy = Math.max(8, AH - ch - 8);
    card.style.top = cy + "px";
  }
  function end(done) {
    root.style.display = "none";
    i = -1;
    CR.LS.set("toured", true);
    if (done) CR.ui.showTab("grade");
  }
  bNext.addEventListener("click", () => (i >= STEPS.length - 1 ? end(true) : show(i + 1)));
  bBack.addEventListener("click", () => show(i - 1));
  bSkip.addEventListener("click", () => end(false));
  for (const s of shades) s.addEventListener("click", () => {});
  document.addEventListener("keydown", (e) => {
    if (i < 0) return;
    if (e.key === "ArrowRight" || e.key === "Enter") { e.preventDefault(); i >= STEPS.length - 1 ? end(true) : show(i + 1); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); show(i - 1); }
    else if (e.key === "Escape") end(false);
  });
  window.addEventListener("resize", () => setTimeout(layout, 30));

  CR.tour = { start: () => show(0), show, steps: STEPS, active: () => i >= 0 };
  if (!CR.LS.get("toured", false)) setTimeout(() => { if (i < 0) show(0); }, 700);
})();
