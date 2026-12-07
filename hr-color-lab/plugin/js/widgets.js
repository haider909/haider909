/* ======================================================================
   HR COLOR LAB: UI widgets (custom sliders, color wheels, chips)
   Built from plain divs so they look the same in every Photoshop version.
   ====================================================================== */
(function () {
  "use strict";
  const CR = window.CR;
  const M = CR.math;

  /* ---------- DOM helpers (className strings only: safest in UXP) ---------- */
  function el(tag, cls, txt) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }
  function img(src, cls) { const i = el("img", cls); i.src = src; i.setAttribute("draggable", "false"); return i; }
  function hasCls(e, c) { return (" " + e.className + " ").indexOf(" " + c + " ") >= 0; }
  function setCls(e, c, on) {
    const has = hasCls(e, c);
    if (on && !has) e.className = (e.className + " " + c).trim();
    else if (!on && has) e.className = (" " + e.className + " ").replace(" " + c + " ", " ").trim();
  }

  /* ---------- drag: pointer events with mouse fallback, one gesture at a time ---------- */
  function drag(node, h) {
    let on = false, pid = null, lastPointerDown = 0;
    function down(e) {
      if (e.type === "mousedown" && Date.now() - lastPointerDown < 400) return;
      if (e.type === "pointerdown") lastPointerDown = Date.now();
      if ((e.button != null && e.button !== 0) || on) return;
      on = true;
      pid = e.pointerId;
      try { if (pid != null && node.setPointerCapture) node.setPointerCapture(pid); } catch (x) {}
      try { e.preventDefault(); } catch (x) {}
      h.start(e);
    }
    function move(e) {
      if (!on) return;
      if (e.type === "mousemove" && e.buttons === 0) return up(e);
      h.move(e);
    }
    function up(e) {
      if (!on) return;
      on = false;
      try { if (pid != null && node.releasePointerCapture) node.releasePointerCapture(pid); } catch (x) {}
      h.end(e);
    }
    node.addEventListener("pointerdown", down);
    node.addEventListener("mousedown", down);
    for (const t of ["pointermove", "mousemove"]) { node.addEventListener(t, move); document.addEventListener(t, move); }
    for (const t of ["pointerup", "mouseup", "pointercancel", "lostpointercapture"]) { node.addEventListener(t, up); document.addEventListener(t, up); }
  }
  /* double-click (and Alt+click) */
  function onReset(node, fn) {
    let last = 0;
    node.addEventListener("dblclick", (e) => { last = Date.now(); fn(e); });
    node.addEventListener("mousedown", (e) => {
      if (e.altKey) { fn(e); return; }
      const now = Date.now();
      if (now - last < 320 && now - last > 40) { last = 0; fn(e); } // dblclick fallback
    });
  }

  /* ---------- value text ---------- */
  function fmt(def, v) {
    if (def.choices) return (def.choices.find((c) => c[0] === v) || [v, v])[1];
    const d = def.decimals || (def.step < 1 ? 2 : 0);
    let s = Number(v).toFixed(d);
    if (def.bipolar && v > 0) s = "+" + s;
    return s + (def.unit || "");
  }

  /* ---------- slider ----------
     ctx: { get(): state, set(key, v), live(key, gesture), commit(key, gesture), tip(text) } */
  const TRACKS = { temp: "img/trk-temp.png", tint: "img/trk-tint.png", hue: "img/trk-hue.png", warm: "img/trk-warm.png" };
  function slider(parent, key, ctx, o) {
    o = o || {};
    const def = CR.P[key];
    const root = el("div", "sl" + (def.bipolar ? " bi" : "") + (def.build ? " build" : "") + (def.track ? " trk" : ""));
    root.setAttribute("data-key", key);
    const top = el("div", "sl-top");
    const lab = el("div", "sl-l", o.label || def.label);
    if (def.build) lab.appendChild(el("span", "sl-b", "◆"));
    const val = el("div", "sl-v");
    const inp = el("input", "sl-in");
    inp.type = "text";
    inp.style.display = "none";
    top.appendChild(lab); top.appendChild(val); top.appendChild(inp);
    const track = el("div", "sl-track");
    if (def.track) track.appendChild(img(TRACKS[def.track], "sl-img"));
    const rail = el("div", "sl-rail");
    const fill = el("div", "sl-fill");
    const zero = el("div", "sl-zero");
    const thumb = el("div", "sl-thumb");
    track.appendChild(rail); track.appendChild(fill);
    if (def.bipolar) track.appendChild(zero);
    track.appendChild(thumb);
    root.appendChild(top); root.appendChild(track);
    parent.appendChild(root);

    const span = def.max - def.min;
    const toT = (v) => (v - def.min) / span;
    const snap = (v) => { const st = def.step || 1; v = Math.round(v / st) * st; return Math.max(def.min, Math.min(def.max, Number(v.toFixed(4)))); };
    function paint() {
      const s = ctx.get();
      const v = s ? s[key] : def.def;
      const t = toT(v);
      thumb.style.left = (t * 100).toFixed(2) + "%";
      const z = def.bipolar ? toT(0) : 0;
      fill.style.left = (Math.min(t, z) * 100).toFixed(2) + "%";
      fill.style.width = (Math.abs(t - z) * 100).toFixed(2) + "%";
      val.textContent = fmt(def, v);
      setCls(root, "dirty", v !== def.def);
    }
    let g = null, startX = 0, startV = 0, rectW = 1, moved = false;
    function valueAt(e, rel) {
      const r = track.getBoundingClientRect();
      rectW = Math.max(1, r.width);
      if (!rel) return def.min + M.c01((e.clientX - r.left) / rectW) * span;
      const fine = e.shiftKey ? 0.15 : 1;
      return startV + ((e.clientX - startX) / rectW) * span * fine;
    }
    function apply(v, gesture) {
      const s = ctx.get();
      if (!s) return false;
      v = snap(v);
      if (s[key] === v) return false;
      ctx.set(key, v);
      paint();
      if (!def.build) ctx.live(key, gesture);
      return true;
    }
    drag(track, {
      start(e) {
        if (!ctx.get()) { ctx.needDoc(); return; }
        g = { hsId: null, liveOnly: false };
        moved = false;
        setCls(root, "drag", true);
        const onThumb = e.target === thumb;
        if (!onThumb) apply(valueAt(e, false), g);
        startX = e.clientX; startV = ctx.get()[key];
      },
      move(e) { if (!g) return; moved = true; apply(valueAt(e, true), g); },
      end() {
        if (!g) return;
        setCls(root, "drag", false);
        const gg = g; g = null;
        ctx.commit(key, gg);
      }
    });
    onReset(track, () => reset());
    onReset(lab, () => reset());
    function reset() {
      const s = ctx.get();
      if (!s || s[key] === def.def) return;
      ctx.set(key, def.def);
      paint();
      ctx.commit(key, null);
    }
    /* type a value */
    val.addEventListener("click", () => {
      if (!ctx.get()) return ctx.needDoc();
      inp.value = String(ctx.get()[key]);
      val.style.display = "none";
      inp.style.display = "block";
      try { inp.focus(); inp.select(); } catch (e) {}
    });
    let editing = true;
    function finish(ok) {
      if (inp.style.display === "none") return;
      inp.style.display = "none";
      val.style.display = "block";
      if (!ok) return paint();
      const n = parseFloat(String(inp.value).replace(",", "."));
      if (isFinite(n) && apply(n, null)) ctx.commit(key, null);
      else paint();
    }
    inp.addEventListener("keydown", (e) => {
      if (e.key === "Enter") finish(true);
      else if (e.key === "Escape") finish(false);
      e.stopPropagation();
    });
    inp.addEventListener("blur", () => finish(editing));
    const tip = (def.tip || "") + (def.build ? "  ◆ Renders when you let go." : "") + "  Double-click to reset, Shift-drag for fine control.";
    root.addEventListener("mouseenter", () => ctx.tip(tip));
    paint();
    return { root, paint };
  }

  /* ---------- color wheel (hue + amount) with a level slider ---------- */
  function wheel(parent, w, ctx) {
    const hk = w.id + "_h", ak = w.id + "_a", lk = w.id + "_l";
    const box = el("div", "wh");
    const head = el("div", "wh-t");
    head.appendChild(el("span", "wh-n", w.label));
    head.appendChild(el("span", "wh-s", w.sub));
    const disc = el("div", "wh-disc");
    disc.appendChild(img("img/wheel.png", "wh-img"));
    const cross = el("div", "wh-c");
    const puck = el("div", "wh-p");
    disc.appendChild(cross);
    disc.appendChild(puck);
    const read = el("div", "wh-v");
    box.appendChild(head); box.appendChild(disc); box.appendChild(read);
    parent.appendChild(box);
    const lvl = slider(box, lk, ctx, { label: "Level" });
    function paint() {
      const s = ctx.get() || CR.DEFAULTS;
      const h = s[hk], a = s[ak] / 100;
      const rad = (h * Math.PI) / 180;
      puck.style.left = (50 + Math.cos(rad) * a * 46).toFixed(2) + "%";
      puck.style.top = (50 - Math.sin(rad) * a * 46).toFixed(2) + "%";
      puck.style.backgroundColor = M.toHex(M.hsv2rgb(h, Math.min(1, a * 1.4), 1));
      read.textContent = a > 0 ? Math.round(h) + "°  ·  " + Math.round(a * 100) : "neutral";
      setCls(box, "dirty", a > 0 || s[lk] !== 0);
      lvl.paint();
    }
    let g = null, sx = 0, sy = 0, sh = 0, sa = 0, rel = false;
    function polar(e) {
      const r = disc.getBoundingClientRect();
      const R = (r.width / 2) * 0.92;
      const x = e.clientX - (r.left + r.width / 2), y = (r.top + r.height / 2) - e.clientY;
      return { x, y, R };
    }
    function setHA(h, a) {
      const s = ctx.get();
      h = Math.round(((h % 360) + 360) % 360);
      a = Math.round(M.clamp(a, 0, 100));
      if (s[hk] === h && s[ak] === a) return;
      ctx.set(hk, h); ctx.set(ak, a);
      paint();
      ctx.live(ak, g);
    }
    drag(disc, {
      start(e) {
        if (!ctx.get()) { ctx.needDoc(); return; }
        g = { hsId: null, liveOnly: false };
        setCls(box, "drag", true);
        const s = ctx.get();
        rel = e.target === puck || e.shiftKey;
        sx = e.clientX; sy = e.clientY;
        const rad = (s[hk] * Math.PI) / 180;
        sh = Math.cos(rad) * s[ak]; sa = Math.sin(rad) * s[ak];
        if (!rel) {
          const p = polar(e);
          setHA((Math.atan2(p.y, p.x) * 180) / Math.PI, (Math.sqrt(p.x * p.x + p.y * p.y) / p.R) * 100);
        }
      },
      move(e) {
        if (!g) return;
        const p = polar(e);
        if (rel) {
          const k = (e.shiftKey ? 0.2 : 1) * (100 / p.R);
          const x = sh + (e.clientX - sx) * k, y = sa - (e.clientY - sy) * k;
          setHA((Math.atan2(y, x) * 180) / Math.PI, Math.sqrt(x * x + y * y));
        } else setHA((Math.atan2(p.y, p.x) * 180) / Math.PI, (Math.sqrt(p.x * p.x + p.y * p.y) / p.R) * 100);
      },
      end() {
        if (!g) return;
        setCls(box, "drag", false);
        const gg = g; g = null;
        ctx.commit(ak, gg);
      }
    });
    onReset(disc, () => {
      const s = ctx.get();
      if (!s || (s[ak] === 0 && s[hk] === CR.DEFAULTS[hk])) return;
      ctx.set(hk, CR.DEFAULTS[hk]); ctx.set(ak, 0);
      paint();
      ctx.commit(ak, null);
    });
    disc.addEventListener("mouseenter", () => ctx.tip(w.label + " wheel (" + w.sub.toLowerCase() + "): drag from the center toward a hue. Further out = stronger. Drag the dot for fine moves, double-click to reset."));
    paint();
    return { root: box, paint };
  }

  /* ---------- segmented chips ---------- */
  function chips(parent, key, ctx, o) {
    o = o || {};
    const def = CR.P[key];
    const row = el("div", "chips" + (o.cls ? " " + o.cls : ""));
    const nodes = def.choices.map((c) => {
      const n = el("div", "chip", c[1]);
      n.addEventListener("click", () => {
        const s = ctx.get();
        if (!s) return ctx.needDoc();
        if (s[key] === c[0]) return;
        ctx.set(key, c[0]);
        paint();
        ctx.commit(key, null);
      });
      row.appendChild(n);
      return [c[0], n];
    });
    row.addEventListener("mouseenter", () => ctx.tip(def.tip));
    function paint() {
      const s = ctx.get() || CR.DEFAULTS;
      for (const [v, n] of nodes) setCls(n, "on", s[key] === v);
    }
    parent.appendChild(row);
    paint();
    return { root: row, paint };
  }

  CR.W = { el, img, hasCls, setCls, drag, onReset, fmt, slider, wheel, chips };
})();
