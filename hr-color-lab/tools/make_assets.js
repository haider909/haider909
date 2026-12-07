// Generates every image the panel uses (logo, wheel, slider tracks, icons,
// look and Surreal FX thumbnails) with headless Chromium canvas.
// Thumbnails are the real grade math (plugin/js/math.js) run on a procedural
// dusk scene, plus simple emulations of the optics and film layers.
// Usage: node tools/make_assets.js
const { chromium } = require("playwright");
const fs = require("fs"), path = require("path");
const PLUG = path.join(__dirname, "../plugin");

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.setContent("<html><body style='margin:0;background:#000'><span style='font-family:Inter;font-weight:300'>.</span></body></html>");
  await p.addScriptTag({ path: path.join(PLUG, "js/schema.js") });
  await p.addScriptTag({ path: path.join(PLUG, "js/math.js") });
  await p.evaluate(() => document.fonts.ready);
  const files = await p.evaluate(() => {
    const out = {};
    const CR = window.CR, M = CR.math;
    const cv = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")]; };
    const save = (name, c, type, q) => { out[name] = c.toDataURL(type || "image/png", q); };
    const INK = "#cfd4df", AMBER = "#ff8a4c", TEAL = "#43d1c2";

    /* ---------- logo: "HR" monogram, a light point, "COLOR LAB"; an anamorphic streak runs through ---------- */
    {
      const [c, x] = cv(300, 40);
      x.textBaseline = "middle";
      const parts = [["HR", "600", AMBER], [null, 30], ["COLOR LAB", "300", "#f1f2f6"]];
      let fs = 27, sp = 4.2;
      // layout pass: fit the wordmark in front of the diamond, remember each glyph's x
      const layout = () => {
        const out = []; let px = 2, mid = 0;
        for (const [t, wt, col] of parts) { if (t === null) { mid = px - sp + (wt + sp) / 2; px += wt; continue; } x.font = wt + " " + fs + "px Inter"; for (const ch of t) { out.push([ch, px, wt, col]); px += x.measureText(ch).width + sp; } }
        return { glyphs: out, end: px - sp, mid };
      };
      let L = layout();
      while (L.end > 278 && fs > 16) { fs -= 0.5; sp = fs * 0.155; L = layout(); }
      const gx = L.mid; // the light point sits between HR and COLOR
      // the streak: teal -> amber, brightest at the light point
      const g = x.createLinearGradient(0, 0, 300, 0);
      g.addColorStop(0, "rgba(67,209,194,0)"); g.addColorStop(gx / 300, "rgba(255,170,120,.95)");
      g.addColorStop(0.62, "rgba(67,209,194,.45)"); g.addColorStop(1, "rgba(255,138,76,.0)");
      x.fillStyle = g; x.fillRect(0, 19.5, 300, 1.5);
      const rg = x.createRadialGradient(gx, 20, 0, gx, 20, 7);
      rg.addColorStop(0, "rgba(255,226,200,1)"); rg.addColorStop(0.35, "rgba(255,160,110,.7)"); rg.addColorStop(1, "rgba(255,138,76,0)");
      x.fillStyle = rg; x.fillRect(gx - 12, 8, 24, 24);
      for (const [ch, px, wt, col] of L.glyphs) { x.font = wt + " " + fs + "px Inter"; x.fillStyle = col; x.fillText(ch, px, 21); }
      // the diamond (the brand mark) closes the streak
      x.fillStyle = AMBER; x.save(); x.translate(292, 20); x.rotate(Math.PI / 4); x.fillRect(-3, -3, 6, 6); x.restore();
      save("img/logo.png", c);
    }

    /* ---------- hue wheel: angle = hue (counter-clockwise from 3 o'clock), radius = color ---------- */
    {
      const S = 224, [c, x] = cv(S, S), id = x.createImageData(S, S), R = S / 2 - 3, r0 = R * 0.92;
      for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
        const dx = i + 0.5 - S / 2, dy = S / 2 - (j + 0.5), d = Math.sqrt(dx * dx + dy * dy);
        const k = (j * S + i) * 4;
        if (d > R + 1) { id.data[k + 3] = 0; continue; }
        const h = (Math.atan2(dy, dx) * 180) / Math.PI;
        const t = Math.min(1, d / r0);
        let col = M.hsv2rgb(h, Math.pow(t, 0.9) * 0.85, 0.42 + 0.3 * t);
        if (d > r0) col = M.hsv2rgb(h, 0.95, 0.85); // outer hue ring
        if (d > r0 - 1.2 && d < r0 + 0.6) col = [0.05, 0.05, 0.07];
        const a = Math.max(0, Math.min(1, R + 1 - d));
        id.data[k] = col[0] * 255; id.data[k + 1] = col[1] * 255; id.data[k + 2] = col[2] * 255; id.data[k + 3] = a * 255;
      }
      x.putImageData(id, 0, 0);
      x.strokeStyle = "rgba(0,0,0,.35)"; x.lineWidth = 1;
      x.beginPath(); x.moveTo(S / 2, 14); x.lineTo(S / 2, S - 14); x.moveTo(14, S / 2); x.lineTo(S - 14, S / 2); x.stroke();
      x.beginPath(); x.arc(S / 2, S / 2, r0 * 0.5, 0, Math.PI * 2); x.stroke();
      save("img/wheel.png", c);
    }

    /* ---------- slider tracks ---------- */
    const track = (name, fn) => { const [c, x] = cv(400, 6); for (let i = 0; i < 400; i++) { x.fillStyle = M.toHex(fn(i / 399)); x.fillRect(i, 0, 1, 6); } save(name, c); };
    track("img/trk-hue.png", (t) => M.hsv2rgb(t * 359, 0.75, 0.9));
    track("img/trk-warm.png", (t) => M.hsv2rgb(t * 60, 0.85, 0.95));
    track("img/trk-temp.png", (t) => (t < 0.5 ? M.hsv2rgb(212, 0.75 * (1 - t * 2) + 0.05, 0.92) : M.hsv2rgb(34, 0.8 * (t * 2 - 1) + 0.05, 0.95)));
    track("img/trk-tint.png", (t) => (t < 0.5 ? M.hsv2rgb(120, 0.7 * (1 - t * 2) + 0.05, 0.85) : M.hsv2rgb(305, 0.7 * (t * 2 - 1) + 0.05, 0.92)));

    /* ---------- line icons (32 px, shown at 14-16 px) ---------- */
    function icon(name, draw, color) {
      const [c, x] = cv(32, 32);
      x.strokeStyle = color || INK; x.fillStyle = color || INK; x.lineWidth = 2.4; x.lineCap = "round"; x.lineJoin = "round";
      draw(x);
      save(name, c);
    }
    const arrowArc = (x, dir) => {
      x.beginPath(); x.arc(16, 18, 9, dir < 0 ? Math.PI * 1.05 : -Math.PI * 0.05, dir < 0 ? Math.PI * 2.0 : -Math.PI * 1.0, dir < 0 ? false : true); x.stroke();
      const ax = dir < 0 ? 7.3 : 24.7;
      x.beginPath(); x.moveTo(ax - 5, 13); x.lineTo(ax, 19.5); x.lineTo(ax + 5, 13); x.stroke();
    };
    icon("img/ic-undo.png", (x) => arrowArc(x, -1));
    icon("img/ic-redo.png", (x) => arrowArc(x, 1));
    icon("img/ic-ab.png", (x) => {
      x.beginPath(); x.arc(16, 16, 11, 0, Math.PI * 2); x.stroke();
      x.beginPath(); x.moveTo(16, 5); x.arc(16, 16, 11, -Math.PI / 2, Math.PI / 2); x.closePath(); x.fill();
    });
    icon("img/ic-help.png", (x) => {
      x.beginPath(); x.arc(16, 12, 6, Math.PI * 1.05, Math.PI * 0.45, false); x.stroke();
      x.beginPath(); x.moveTo(16.5, 17.5); x.lineTo(16, 20.5); x.stroke();
      x.beginPath(); x.arc(16, 26, 1.8, 0, Math.PI * 2); x.fill();
    });
    icon("img/ic-power.png", (x) => {
      x.lineWidth = 3;
      x.beginPath(); x.arc(16, 17, 10, -Math.PI * 0.32, Math.PI * 1.32); x.stroke();
      x.beginPath(); x.moveTo(16, 4); x.lineTo(16, 15); x.stroke();
    }, AMBER);
    icon("img/ic-reset.png", (x) => {
      x.beginPath(); x.arc(16, 16, 9, -Math.PI * 0.6, Math.PI * 1.3); x.stroke();
      x.beginPath(); x.moveTo(6, 6); x.lineTo(8.5, 11.8); x.lineTo(14, 9); x.stroke();
    });
    icon("img/ic-grade.png", (x) => {
      x.beginPath(); x.arc(16, 16, 12, 0, Math.PI * 2); x.stroke();
      for (const [a, c] of [[0, "#ff6a5c"], [2.1, "#5be36b"], [4.2, "#4d79ff"]]) { x.fillStyle = c; x.beginPath(); x.arc(16 + Math.cos(a) * 6, 16 + Math.sin(a) * 6, 3.3, 0, Math.PI * 2); x.fill(); }
    });
    icon("img/ic-optics.png", (x) => {
      x.beginPath(); x.arc(16, 16, 12, 0, Math.PI * 2); x.stroke();
      for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3; x.beginPath(); x.moveTo(16 + Math.cos(a) * 12, 16 + Math.sin(a) * 12); x.lineTo(16 + Math.cos(a + 1.9) * 5, 16 + Math.sin(a + 1.9) * 5); x.stroke(); }
    });
    icon("img/ic-film.png", (x) => {
      x.strokeRect(6, 3, 20, 26);
      x.beginPath(); x.moveTo(11, 3); x.lineTo(11, 29); x.moveTo(21, 3); x.lineTo(21, 29); x.stroke();
      for (let i = 0; i < 4; i++) { x.fillRect(7.3, 6 + i * 6, 2.2, 2.6); x.fillRect(22.5, 6 + i * 6, 2.2, 2.6); }
    });
    icon("img/ic-fx.png", (x) => {
      const star = (cx, cy, r) => { x.beginPath(); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, rr = i % 2 ? r * 0.28 : r; x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } x.closePath(); x.fill(); };
      star(13, 17, 11); star(25, 7, 5);
    });
    icon("img/ic-looks.png", (x) => {
      x.lineWidth = 2;
      x.strokeRect(3, 6, 12, 9); x.strokeRect(17, 6, 12, 9); x.strokeRect(3, 18, 12, 9); x.strokeRect(17, 18, 12, 9);
      x.fillStyle = AMBER; x.fillRect(5, 8, 8, 5);
    });

    /* ---------- plugin & panel icons ---------- */
    function mark(size, bg) {
      const [c, x] = cv(size, size), s = size / 48;
      if (bg) {
        x.fillStyle = "#0e1016"; x.beginPath();
        const r = 10 * s; x.moveTo(r, 0); x.arcTo(size, 0, size, size, r); x.arcTo(size, size, 0, size, r); x.arcTo(0, size, 0, 0, r); x.arcTo(0, 0, size, 0, r); x.fill();
      }
      const g = x.createLinearGradient(0, 0, size, 0);
      g.addColorStop(0, "rgba(67,209,194,0)"); g.addColorStop(0.45, TEAL); g.addColorStop(0.55, AMBER); g.addColorStop(1, "rgba(255,138,76,0)");
      x.fillStyle = g; x.fillRect(0, size / 2 - 1.2 * s, size, 2.4 * s);
      x.strokeStyle = bg ? "#ffffff" : "#d8dce6"; x.lineWidth = 3.4 * s;
      x.beginPath(); x.arc(size / 2, size / 2, 13 * s, Math.PI * 0.22, Math.PI * 1.78); x.stroke();
      x.fillStyle = AMBER; x.save(); x.translate(size / 2, size / 2); x.rotate(Math.PI / 4); x.fillRect(-3.6 * s, -3.6 * s, 7.2 * s, 7.2 * s); x.restore();
      return c;
    }
    save("icons/plugin.png", mark(48, true)); save("icons/plugin@2x.png", mark(96, true));
    save("icons/panel.png", mark(23, false)); save("icons/panel@2x.png", mark(46, false));

    /* ---------- the sample scene for thumbnails ---------- */
    function scene(w, h) {
      const [c, x] = cv(w, h), u = w / 320;
      const sky = x.createLinearGradient(0, 0, 0, h * 0.62);
      sky.addColorStop(0, "#1a2747"); sky.addColorStop(0.55, "#7a5a7a"); sky.addColorStop(0.85, "#e68a5a"); sky.addColorStop(1, "#f6c27a");
      x.fillStyle = sky; x.fillRect(0, 0, w, h);
      const sun = x.createRadialGradient(w * 0.68, h * 0.55, 0, w * 0.68, h * 0.55, 46 * u);
      sun.addColorStop(0, "#fffbea"); sun.addColorStop(0.18, "#fff1c8"); sun.addColorStop(0.4, "rgba(255,190,120,.55)"); sun.addColorStop(1, "rgba(255,160,90,0)");
      x.fillStyle = sun; x.fillRect(0, 0, w, h);
      const hill = (col, base, amp, f, ph) => { x.fillStyle = col; x.beginPath(); x.moveTo(0, h); for (let i = 0; i <= w; i += 2) x.lineTo(i, h * base - Math.sin(i / w * f + ph) * amp * h - Math.sin(i / w * f * 2.7) * amp * 0.4 * h); x.lineTo(w, h); x.fill(); };
      hill("#5c5a86", 0.6, 0.05, 5, 1); hill("#3b4a5e", 0.63, 0.035, 8, 2);
      // far-shore city with lit windows
      for (let i = 0; i < 22; i++) {
        const bx = w * (0.08 + i * 0.026), bw = w * 0.02, bh = h * (0.04 + ((i * 37) % 9) / 100);
        x.fillStyle = "#1e2433"; x.fillRect(bx, h * 0.64 - bh, bw, bh);
        for (let k = 0; k < 4; k++) if ((i * 7 + k * 3) % 4 !== 0) { x.fillStyle = (i + k) % 3 ? "#ffd27a" : "#fff4d6"; x.fillRect(bx + bw * 0.3, h * 0.64 - bh + 2 * u + k * 3.2 * u, 1.6 * u, 1.4 * u); }
      }
      // water
      const wa = x.createLinearGradient(0, h * 0.64, 0, h);
      wa.addColorStop(0, "#c98a68"); wa.addColorStop(0.3, "#4c5c78"); wa.addColorStop(1, "#16202f");
      x.fillStyle = wa; x.fillRect(0, h * 0.64, w, h * 0.36);
      x.fillStyle = "rgba(255,236,190,.75)";
      for (let i = 0; i < 9; i++) x.fillRect(w * 0.68 - (14 - i) * u * 1.6, h * (0.67 + i * 0.03), (28 - i * 2) * u * 1.6, 1.2 * u);
      // foliage on the left
      for (let i = 0; i < 9; i++) {
        x.fillStyle = ["#2f5a2a", "#4d7d33", "#3d6a2c", "#6b9440"][i % 4];
        x.beginPath(); x.arc(w * (0.02 + i * 0.03), h * (0.78 - (i % 3) * 0.05), (26 - i * 1.5) * u, 0, Math.PI * 2); x.fill();
      }
      x.fillStyle = "#17201a"; x.fillRect(0, h * 0.9, w * 0.34, h * 0.1);
      // a figure in a red coat
      const fx = w * 0.42, fy = h * 0.58;
      x.fillStyle = "#b8282f"; x.beginPath(); x.moveTo(fx - 13 * u, h); x.lineTo(fx - 9 * u, fy + 14 * u); x.quadraticCurveTo(fx, fy + 6 * u, fx + 9 * u, fy + 14 * u); x.lineTo(fx + 13 * u, h); x.fill();
      x.fillStyle = "#d9a07f"; x.beginPath(); x.arc(fx, fy + 2 * u, 7.5 * u, 0, Math.PI * 2); x.fill();
      x.fillStyle = "#2a1a14"; x.beginPath(); x.arc(fx - 1 * u, fy - 1.5 * u, 7.8 * u, Math.PI * 0.95, Math.PI * 2.05); x.fill();
      return c;
    }

    /* ---------- emulate a full HR COLOR LAB state on the scene ---------- */
    const getData = (c) => c.getContext("2d").getImageData(0, 0, c.width, c.height);
    function brightPass(src, thr, w, h, blurPx, tint, streak) {
      const [c, x] = cv(w, h), id = getData(src), o = x.createImageData(w, h);
      for (let i = 0; i < id.data.length; i += 4) {
        const l = (0.3 * id.data[i] + 0.59 * id.data[i + 1] + 0.11 * id.data[i + 2]);
        const v = Math.max(0, (l - thr) / (255 - thr));
        o.data[i] = v * tint[0]; o.data[i + 1] = v * tint[1]; o.data[i + 2] = v * tint[2]; o.data[i + 3] = 255;
      }
      x.putImageData(o, 0, 0);
      const [c2, x2] = cv(w, h);
      if (streak) { x2.filter = "blur(" + blurPx * 0.15 + "px)"; for (let k = -8; k <= 8; k++) { x2.globalAlpha = 0.35; x2.globalCompositeOperation = "lighter"; x2.drawImage(c, k * blurPx * 0.5, 0); } }
      else { x2.filter = "blur(" + blurPx + "px)"; x2.drawImage(c, 0, 0); x2.globalCompositeOperation = "lighter"; x2.drawImage(c, 0, 0); }
      return c2;
    }
    function render(s, w, h) {
      const u = w / 320;
      let [c, x] = cv(w, h);
      x.drawImage(scene(w, h), 0, 0);
      const f = CR.fxById(s.fx_id);
      if (f && f.kind === "scene") {
        const base = cv(w, h); base[1].drawImage(c, 0, 0);
        const a = s.fx_amt / 100;
        if (f.id === "mirror") { x.save(); x.beginPath(); x.rect(w / 2, 0, w / 2, h); x.clip(); x.globalAlpha = a; x.translate(w, 0); x.scale(-1, 1); x.drawImage(base[0], 0, 0); x.restore(); }
        if (f.id === "ghost") { x.globalAlpha = a * 0.8; x.globalCompositeOperation = "screen"; const k = 1.3; x.filter = "blur(1px)"; x.drawImage(base[0], -w * (k - 1) / 2, -h * (k - 1) / 2, w * k, h * k); x.filter = "none"; x.globalCompositeOperation = "source-over"; x.globalAlpha = 1; }
        if (f.id === "liquid") { for (let j = 0; j < h; j++) x.drawImage(base[0], 0, j, w, 1, Math.sin(j / (6 * u)) * 6 * u, j, w, 1); }
        if (f.id === "prism") {
          const d = 7 * u, id = getData(base[0]), o = x.createImageData(w, h);
          for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
            const k = (j * w + i) * 4, kr = (j * w + Math.min(w - 1, Math.max(0, Math.round(i + d)))) * 4, kb = (j * w + Math.min(w - 1, Math.max(0, Math.round(i - d)))) * 4;
            o.data[k] = id.data[kr]; o.data[k + 1] = id.data[k + 1]; o.data[k + 2] = id.data[kb + 2]; o.data[k + 3] = 255;
          }
          x.putImageData(o, 0, 0);
        }
      }
      // optics (below the grade)
      const lights = [];
      if (s.hal_amt > 0) lights.push([140 + s.hal_thr * 1.1, (3 + s.hal_radius * 0.5) * u * 0.5, M.hsv2rgb(s.hal_hue, s.hal_sat / 100, 1).map((v) => v * 255), s.hal_amt / 100, "screen"]);
      if (s.glow_amt > 0) { const t = s.glow_warm >= 0 ? M.hsv2rgb(36, s.glow_warm / 100 * 0.55, 1) : M.hsv2rgb(210, -s.glow_warm / 100 * 0.55, 1); lights.push([130 + s.glow_thr * 1.15, (6 + s.glow_radius * 1.6) * u * 0.25, t.map((v) => v * 255), s.glow_amt / 100, "screen"]); }
      if (s.ana_amt > 0) lights.push([170 + s.ana_thr * 0.8, 10 * u, M.hsv2rgb(s.ana_hue, 0.8, 1).map((v) => v * 255), s.ana_amt / 100, "screen", true]);
      const pre = cv(w, h); pre[1].drawImage(c, 0, 0);
      for (const L of lights) { const g = brightPass(pre[0], L[0], w, h, L[1], L[2], L[5]); x.globalAlpha = L[3]; x.globalCompositeOperation = L[4]; x.drawImage(g, 0, 0); x.drawImage(g, 0, 0); }
      x.globalAlpha = 1; x.globalCompositeOperation = "source-over";
      if (s.dream_amt > 0) {
        const [dc, dx] = cv(w, h); dx.filter = "blur(" + (4 + s.dream_soft * 0.9) * u * 0.12 + "px)"; dx.drawImage(pre[0], 0, 0);
        const mode = { mist: "screen", black: "lighten", orton: "soft-light", velvet: "overlay" }[s.dream_mode];
        x.globalAlpha = s.dream_amt / 100; x.globalCompositeOperation = mode; x.drawImage(dc, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = "source-over";
      }
      // grade + color FX, per pixel
      const fn = M.pipeline(s), id = getData(c);
      for (let i = 0; i < id.data.length; i += 4) {
        const o = fn([id.data[i] / 255, id.data[i + 1] / 255, id.data[i + 2] / 255]);
        id.data[i] = o[0] * 255; id.data[i + 1] = o[1] * 255; id.data[i + 2] = o[2] * 255;
      }
      x.putImageData(id, 0, 0);
      // film
      if (s.vig_amt) {
        const v = x.createRadialGradient(w / 2, h / 2, h * 0.3, w / 2, h / 2, w * 0.62);
        const a = Math.abs(s.vig_amt) / 100 * 0.6;
        v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, s.vig_amt > 0 ? "rgba(0,0,0," + a + ")" : "rgba(255,255,255," + a * 0.6 + ")");
        x.fillStyle = v; x.fillRect(0, 0, w, h);
      }
      if (s.grain_amt > 0) {
        const g = x.getImageData(0, 0, w, h), a = s.grain_amt / 100 * (0.35 + s.grain_rough / 200) * 70;
        let seed = 7;
        for (let i = 0; i < g.data.length; i += 4) { seed = (seed * 16807) % 2147483647; const n = ((seed / 2147483647) - 0.5) * a; g.data[i] += n; g.data[i + 1] += n; g.data[i + 2] += n; }
        x.putImageData(g, 0, 0);
      }
      if (s.lb_aspect !== "off") {
        const asp = Number(s.lb_aspect), bh = Math.max(0, (h - w / asp) / 2);
        x.globalAlpha = s.lb_op / 100; x.fillStyle = "#000"; x.fillRect(0, 0, w, bh); x.fillRect(0, h - bh, w, bh); x.globalAlpha = 1;
      }
      return c;
    }

    for (const lk of CR.LOOKS) save("img/looks/" + lk.id + ".jpg", render(CR.lookState(lk), 320, 140), "image/jpeg", 0.86);
    save("img/fx/none.jpg", render(CR.sanitize({}), 216, 112), "image/jpeg", 0.86);
    for (const f of CR.FX) save("img/fx/" + f.id + ".jpg", render(CR.sanitize({ fx_id: f.id, fx_p: f.pDef, fx_amt: 100 }), 216, 112), "image/jpeg", 0.86);
    // a large before/after for the README
    save("../docs/sample-before.jpg", render(CR.sanitize({}), 960, 420), "image/jpeg", 0.9);
    save("../docs/sample-blockbuster.jpg", render(CR.lookState(CR.LOOKS[0]), 960, 420), "image/jpeg", 0.9);
    return out;
  });
  for (const [name, url] of Object.entries(files)) {
    const f = path.join(PLUG, name);
    fs.mkdirSync(path.dirname(f), { recursive: true });
    fs.writeFileSync(f, Buffer.from(url.split(",")[1], "base64"));
  }
  console.log("wrote", Object.keys(files).length, "assets");
  await b.close();
})();
