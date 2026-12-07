// End-to-end engine tests against the stateful Photoshop mock (tools/mockps.js).
// Covers: Smart Source conversion, layer stack order, live updates vs rebuilds,
// one history state per drag, undo/redo sync in both directions, bypass,
// errors rolling back cleanly, archive of unknown grades, every look and FX.
// Usage: node tools/smoke.js
const vm = require("vm"), fs = require("fs"), path = require("path");
const makeMockPS = require("./mockps.js");
const JS = path.join(__dirname, "../plugin/js");

function boot(opts, reuse) {
  const mock = reuse ? reuse.mock : makeMockPS(opts);
  const store = reuse ? Object.assign({}, reuse.store) : {};
  if (reuse) mock.reopen();
  const win = {};
  const ctx = vm.createContext({
    window: win, console, setTimeout, clearTimeout, JSON, Math,
    require: (m) => (m === "photoshop" ? mock.api : {}),
    localStorage: { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } }
  });
  for (const f of ["schema.js", "math.js", "ps.js", "engine.js"]) vm.runInContext(fs.readFileSync(path.join(JS, f), "utf8"), ctx, { filename: f });
  const CR = win.CR;
  const toasts = [];
  CR.engine.on((e) => { if (e.type === "toast") toasts.push(e); });
  return { mock, CR, E: CR.engine, toasts, store };
}

let fails = 0, passes = 0;
function ok(cond, msg, extra) {
  if (cond) { passes++; return; }
  fails++;
  console.log("  ✗ " + msg + (extra ? "\n" + extra : ""));
}
async function set(t, label, kv, gesture) {
  Object.assign(t.E.state(), kv);
  t.E.request(label, gesture);
  await t.CR.whenIdle();
}
const states = (t) => t.mock.doc.states.length;
const errs = (t) => t.toasts.filter((x) => x.err).map((x) => x.msg);
const names = (g) => (g && g.layers ? g.layers.map((l) => l.name) : []);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const tests = {
  async "first change converts the image to a Smart Object, then stacks above it"() {
    const t = boot();
    await set(t, "Exposure", { exp_ev: 0.5 });
    ok(!errs(t).length, "no errors", errs(t).join("\n"));
    const d = t.mock.doc;
    ok(d.layers.length === 2, "two top-level layers", t.mock.tree());
    const [root, src] = d.layers;
    ok(root.name === "◆ HR COLOR LAB" && root.kind === "group", "root group on top");
    ok(src.kind === "smartObject" && src.name === "◉ SOURCE · Image", "source is a Smart Object", src.name + " " + src.kind);
    ok(!t.mock.find("Background"), "Background is inside the smart object now");
    const grade = t.mock.find("GRADE");
    ok(grade && names(grade).join() === "Exposure", "GRADE holds Exposure", t.mock.tree());
    ok(t.mock.find("Exposure").settings.exposure === 0.5, "exposure value set");
    ok(states(t) === 2 && d.states[1].name === "HR COLOR LAB: Exposure", "exactly one history state", d.states.map((s) => s.name).join(", "));
    ok(t.toasts.some((x) => /Smart Object/.test(x.msg)), "user is told about the conversion");
  },

  async "a drag is one history state, and live sliders update in place"() {
    const t = boot();
    await set(t, "Exposure", { exp_ev: 0.3 });
    const before = states(t);
    const g = { hsId: null, liveOnly: false };
    for (let v = 5; v <= 50; v += 5) await set(t, "Contrast", { tone_contrast: v }, g);
    ok(states(t) === before + 2, "creation + one live state for the whole drag (" + (states(t) - before) + ")");
    const tone = t.mock.find("Tone Curve");
    const id = tone.id;
    const g2 = { hsId: null, liveOnly: false };
    for (let v = 10; v <= 40; v += 10) await set(t, "Contrast", { tone_contrast: v }, g2);
    ok(states(t) === before + 3, "second drag on an existing layer = one state");
    ok(t.mock.find("Tone Curve").id === id, "live change kept the same layer");
    const exp = JSON.stringify(t.CR.math.toneCurve(t.E.state()));
    const got = JSON.stringify(t.mock.find("Tone Curve").settings.adjustment[0].curve.map((p) => [p.horizontal, p.vertical]));
    ok(exp === got, "curve matches the math", exp + "\n" + got);
  },

  async "panel undo/redo and Photoshop's own undo keep the sliders in sync"() {
    const t = boot();
    await set(t, "Exposure", { exp_ev: 0.5 });
    await set(t, "Contrast", { tone_contrast: 30 });
    await set(t, "Halation", { hal_amt: 40 });
    ok(!!t.mock.find("Halation"), "halation built");
    await t.E.undo();
    ok(t.E.state().hal_amt === 0 && t.E.state().tone_contrast === 30, "undo restores the sliders", JSON.stringify([t.E.state().hal_amt, t.E.state().tone_contrast]));
    ok(!t.mock.find("Halation"), "undo removed halation from the document");
    await t.E.undo();
    ok(t.E.state().tone_contrast === 0 && t.E.state().exp_ev === 0.5, "second undo");
    await t.E.redo();
    ok(t.E.state().tone_contrast === 30, "redo brings contrast back");
    // Photoshop-side undo (Ctrl+Z / History panel)
    t.mock.userUndo();
    t.E.sync();
    ok(t.E.state().tone_contrast === 0, "Ctrl+Z in Photoshop syncs the panel");
    t.mock.userRedo();
    t.E.sync();
    ok(t.E.state().tone_contrast === 30, "Ctrl+Shift+Z in Photoshop syncs the panel");
    // all the way back to the original image
    t.mock.userUndo(); t.mock.userUndo(); t.E.sync();
    ok(t.E.state().exp_ev === 0 && t.mock.doc.layers[0].name === "Background", "back to the untouched image and default sliders", t.mock.tree());
    // after undo, a new change works from the restored state
    await set(t, "Glow", { glow_amt: 25 });
    ok(!errs(t).length && t.mock.find("Glow & Bloom") && t.mock.find("◉ SOURCE · Image"), "new change after undo re-creates the source", errs(t).join("\n") + "\n" + t.mock.tree());
    ok(!t.mock.find("Exposure"), "exposure (undone) is not resurrected");
  },

  async "user edits between changes don't confuse the history map"() {
    const t = boot({ extraTop: true });
    await set(t, "Vibrance", { col_vib: 20 });
    t.mock.userDo("Brush Tool", () => {});
    t.E.sync();
    ok(t.E.state().col_vib === 20, "a brush stroke keeps the panel state");
    await set(t, "Vibrance", { col_vib: 40 });
    t.mock.userUndo(); t.E.sync();
    ok(t.E.state().col_vib === 20, "undo past our change lands on the right settings");
    ok(t.mock.doc.layers[0].name === "Title", "the user's layer above stays on top", t.mock.tree());
  },

  async "optics build from the scene; build params rebuild only their module"() {
    const t = boot();
    await set(t, "Optics", { hal_amt: 30, glow_amt: 20, dream_amt: 25, ana_amt: 35, exp_ev: 0.2 });
    ok(!errs(t).length, "no errors", errs(t).join("\n"));
    const optics = t.mock.find("OPTICS");
    ok(names(optics).join("|") === "Dreamy Diffusion|Anamorphic Streak|Glow & Bloom|Halation", "optics order", names(optics).join("|"));
    const hal = t.mock.find("Halation");
    ok(hal.blendMode === "screen" && hal.opacity === 30, "halation group is Screen at amount");
    ok(names(hal).join() === "Halation · color,Halation · light", "halation = tint over light", names(hal).join());
    ok(t.mock.find("Halation · light").pixels.join() === "merged".replace("merged", "levels,gaussianBlur") || t.mock.find("Halation · light").pixels.indexOf("gaussianBlur") >= 0, "bright pass then blur");
    ok(!t.mock.all().some((l) => /^cr · /.test(l.name)), "no temporary layers left", t.mock.tree());
    const glowId = t.mock.find("Glow & Bloom").id, halId = hal.id;
    await set(t, "Halation · Spread", { hal_radius: 70 });
    ok(t.mock.find("Halation").id !== halId, "halation rebuilt");
    ok(t.mock.find("Glow & Bloom").id === glowId, "glow untouched");
    const st = states(t);
    await set(t, "Halation · Hue", { hal_hue: 40 });
    ok(t.mock.find("Halation").id !== halId && states(t) === st + 1, "hue is live");
    ok(t.mock.find("Dreamy Diffusion").blendMode === "screen", "mist = screen");
    await set(t, "Dreamy", { dream_mode: "black" });
    ok(t.mock.find("Dreamy Diffusion").blendMode === "lighten", "black mist = lighten (live)");
  },

  async "scene filters feed the optics"() {
    const t = boot();
    await set(t, "Halation", { hal_amt: 30 });
    const id = t.mock.find("Halation").id;
    await set(t, "Mirror", { fx_id: "mirror", fx_p: 50 });
    ok(!errs(t).length, "no errors", errs(t).join("\n"));
    const sc = t.mock.find("SCENE");
    ok(sc && names(sc)[0] === "Surreal · Mirror Realm", "mirror in SCENE", t.mock.tree());
    ok(t.mock.find("Halation").id !== id, "halation rebuilt from the mirrored scene");
    ok(t.mock.find("Mirror · fold").flipped && t.mock.find("Mirror · fold").mask, "mirror copy is flipped and masked");
    const id2 = t.mock.find("Halation").id;
    await set(t, "FX amount", { fx_amt: 60 });
    ok(t.mock.find("Halation").id === id2 && t.mock.find("Surreal · Mirror Realm").opacity === 60, "fx amount is live and doesn't rebuild optics");
    await set(t, "Drift", { fx_id: "drift", fx_p: 70 });
    ok(!t.mock.find("SCENE") && t.mock.find("FX") && names(t.mock.find("FX"))[0] === "Surreal · Chroma Drift", "switching to a color filter moves it to FX and drops SCENE", t.mock.tree());
  },

  async "auto white balance: measures the source, read-only, then one undoable change"() {
    const C = boot().CR, M = C.math;
    // the solver: a gray lit by each light comes out neutral through the real WB curves
    for (const L of [[1.25, 1, 0.72], [0.82, 1, 1.25], [0.9, 1.12, 0.9], [1.1, 0.88, 1.1], [1.7, 1, 0.58], [1, 1, 1]]) {
      const r = M.solveWB(L), f = M.wbFns({ wb_temp: r.temp, wb_tint: r.tint });
      for (const lv of [0.03, 0.18, 0.5]) {
        const g = L.map((v, i) => f[i](Math.pow((lv * v) / Math.max(...L), 1 / 2.2)));
        ok((Math.max(...g) - Math.min(...g)) * 255 < 1.5, "solveWB neutralises " + L.join("/") + " at " + lv, JSON.stringify([r, g]));
      }
    }
    // gains keep white white and black black, and zero is exactly no change
    const f0 = M.wbFns({ wb_temp: 0, wb_tint: 0 }), fw = M.wbFns({ wb_temp: 80, wb_tint: -40 });
    ok([0, 0.3, 0.7, 1].every((x) => f0.every((f) => Math.abs(f(x) - x) < 1e-9)), "Temperature 0 / Tint 0 is identity");
    ok(fw.every((f) => f(1) === 1 && f(0) === 0), "white stays white, black stays black");
    ok(fw.every((f) => { let last = -1; for (let x = 0; x <= 1.0001; x += 0.01) { const y = f(x); if (y < last - 1e-9) return false; last = y; } return true; }), "WB curves are monotonic");
    ok(M.autoWB(new Uint8Array(3000).fill(255), 3, 255, 1) === null, "an all-white image has nothing to measure");

    // before the Smart Source exists: reads the selected layer, changes nothing
    const t = boot({ light: [1.2, 1, 0.78] });
    const n0 = states(t), layers0 = t.mock.tree();
    const r = await t.E.analyzeWB(1);
    ok(r && r.temp < -20 && Math.abs(r.tint) < 12 && r.confidence === "high", "warm light measured: cool the image", JSON.stringify(r));
    ok(states(t) === n0 && t.mock.tree() === layers0, "analysis is read-only: no history state, no layers");
    ok(t.mock.api.pixelReads[0].inModal && t.mock.api.pixelReads[0].layerID === t.mock.doc.layers[0].id, "reads the selected photo layer inside a modal scope");
    // after: reads the Smart Source, never the graded composite
    await set(t, "Grade", { tone_contrast: 30, fx_id: "negative" });
    const half = await t.E.analyzeWB(0.5);
    const src = t.mock.doc.layers.find((l) => String(l.name).indexOf("◉ SOURCE") === 0);
    ok(t.mock.api.pixelReads[1].layerID === src.id, "reads the Smart Source once it exists");
    ok(half.temp > r.temp && half.temp < 0, "keep mood corrects about half", JSON.stringify([half.temp, r.temp]));
    // the UI then commits it as a normal change: one state, undoable
    const n1 = states(t);
    await set(t, "White Balance · Auto neutral", { wb_temp: r.temp, wb_tint: r.tint });
    ok(states(t) === n1 + 1 && t.mock.find("White Balance"), "applying it is one history state");
    await t.E.undo();
    ok(t.E.state().wb_temp === 0 && !t.mock.find("White Balance"), "undo removes it");
    // no imaging API (old Photoshop): a clear message, nothing changed
    const t2 = boot({ noImaging: true });
    let msg = "";
    try { await t2.E.analyzeWB(1); } catch (e) { msg = e.message; }
    ok(/2023|24\\.2/.test(msg) && states(t2) === 1, "older Photoshop: clear message", msg);
  },

  async "inverse filters: real layers, live character, undoable"() {
    const t = boot();
    const C = t.CR, M = C.math;
    await set(t, "Negative", { fx_id: "negative", fx_p: 55, fx_amt: 80 });
    ok(!errs(t).length, "negative builds", errs(t).join("\n"));
    const g = t.mock.find("Surreal · Film Negative");
    ok(g && names(g).join("|") === "Negative · mask|Negative · invert", "negative = invert + amber mask", t.mock.tree());
    ok(t.mock.find("Negative · invert").kind === "invert" && t.mock.find("Negative · mask").blendMode === "multiply" && t.mock.find("Negative · mask").opacity === 55, "mask multiplies at the character value");
    const gid = g.id, n0 = states(t);
    await set(t, "Mask", { fx_p: 30 });
    ok(t.mock.find("Surreal · Film Negative").id === gid && t.mock.find("Negative · mask").opacity === 30 && states(t) === n0 + 1, "character is live: no rebuild, one state");
    await t.E.undo();
    ok(t.E.state().fx_p === 55 && t.mock.find("Negative · mask").opacity === 55, "undo restores the mask");

    await set(t, "Antimatter", { fx_id: "antimatter", fx_p: 60 });
    ok(!t.mock.find("Surreal · Film Negative") && t.mock.find("Antimatter · invert").blendMode === "luminosity", "antimatter = invert in luminosity, replaces the previous filter", t.mock.tree());
    ok(t.mock.find("Antimatter · charge").settings.adjustment[0].saturation === 16, "antimatter color charge");

    await set(t, "Eclipse", { fx_id: "eclipse", fx_p: 45 });
    const ec = t.mock.find("Eclipse · curve").settings.adjustment[0].curve;
    ok(ec.length === 5 && ec[0].vertical > 200 && ec[2].vertical < 20 && ec[4].vertical === 255, "eclipse folds the shadows over", JSON.stringify(ec));

    await set(t, "Flip", { fx_id: "chanflip", fx_p: 100 });
    const adj = t.mock.find("Channel Flip · curves").settings.adjustment;
    const by = (ch) => adj.find((a) => a.channel._value === ch).curve;
    ok(by("blue")[0].vertical === 255 && by("blue")[1].vertical === 0 && by("red")[0].vertical === 0 && by("red")[1].vertical === 255, "p=100 inverts only blue", JSON.stringify(adj));
    await set(t, "Flip", { fx_p: 0 });
    ok(t.mock.find("Channel Flip · curves").settings.adjustment.find((a) => a.channel._value === "red").curve[0].vertical === 255, "p=0 inverts red");

    await set(t, "X-Ray", { fx_id: "xray", fx_p: 50 });
    ok(t.mock.find("X-Ray · map").kind === "gradientMap", "x-ray is a gradient map", t.mock.tree());

    // the emulation agrees: negative of white is the mask color, eclipse keeps white, antimatter flips light
    const neg = M.pipeline(C.sanitize({ fx_id: "negative", fx_p: 100, fx_amt: 100 }))([0, 0, 0]).map((v) => Math.round(v * 255));
    ok(neg.join() === M.NEG_MASK.join(), "negative of black = the amber base", neg.join());
    const ecl = M.pipeline(C.sanitize({ fx_id: "eclipse", fx_p: 45, fx_amt: 100 }));
    ok(ecl([1, 1, 1])[0] > 0.99 && ecl([0, 0, 0])[0] > 0.85, "eclipse: white stays, black glows");
    const am = M.pipeline(C.sanitize({ fx_id: "antimatter", fx_p: 50, fx_amt: 100 }));
    ok(am([0.1, 0.1, 0.1])[0] > 0.85 && am([0.9, 0.9, 0.9])[0] < 0.15, "antimatter flips the light");
  },

  async "every module, look and surreal filter builds cleanly"() {
    const t = boot();
    const C = t.CR;
    for (const lk of C.LOOKS) {
      t.E.setState(C.lookState(lk));
      t.E.request("Look · " + lk.name);
      await C.whenIdle();
      ok(!errs(t).length, "look " + lk.name, errs(t).join("\n"));
      t.toasts.length = 0;
      checkOrder(t, "look " + lk.name);
    }
    for (const f of C.FX) {
      t.E.setState(C.sanitize({ fx_id: f.id, fx_p: f.pDef, fx_amt: 70, grain_amt: 20, vig_amt: 30, lb_aspect: "2.39" }));
      t.E.request("FX " + f.name);
      await C.whenIdle();
      ok(!errs(t).length, "fx " + f.name, errs(t).join("\n"));
      t.toasts.length = 0;
      checkOrder(t, "fx " + f.name);
      t.E.state().fx_p = Math.min(100, f.pDef + 10);
      t.E.request("FX p");
      await C.whenIdle();
      ok(!errs(t).length, "fx param " + f.name, errs(t).join("\n"));
    }
    // HSL, split, wheels, wb, bleach, letterbox, vignette, grain
    await set(t, "All", C.sanitize({ hsl_red_s: 30, hsl_blue_h: -20, split_sh_a: 40, split_hl_a: 30, lift_a: 40, gamma_a: 20, gain_a: 30, off_l: 10, wb_temp: 30, wb_tint: -10, bleach: 50, lb_aspect: "1.85", vig_amt: -40, grain_amt: 40, grain_hl: 60, grain_shadow: 20, col_vib: 10, mix_grade: 70 }));
    ok(!errs(t).length, "kitchen sink", errs(t).join("\n"));
    ok(t.mock.find("GRADE").opacity === 70, "grade strength = GRADE group opacity");
    const gr = t.mock.find("Film Grain");
    ok(gr.blendMode === "overlay" && gr.blendIf && gr.blendIf.destWhiteMax < 255 && gr.blendIf.destBlackMin > 0, "grain overlay with blend-if protection");
    ok(t.mock.find("Vignette").mask && t.mock.find("Cinema Bars").mask, "vignette and bars are masked");
    const hs = t.mock.find("Color Mixer").settings.adjustment;
    ok(hs.length === 7 && hs[1].localRange === 1 && hs[1].saturation === 30, "HSL ranges");
    checkOrder(t, "kitchen sink");
  },

  async "bypass hides without rebuilding; reset all removes the grade but keeps the source"() {
    const t = boot();
    await set(t, "Grain", { grain_amt: 30, hal_amt: 20 });
    const id = t.mock.find("Film Grain").id;
    await set(t, "Grain off", { on_grain: false });
    ok(!t.mock.find("Film Grain").visible && t.mock.find("Film Grain").id === id, "bypass = hidden, same layer");
    await set(t, "Grain on", { on_grain: true });
    ok(t.mock.find("Film Grain").visible, "bypass off = visible");
    t.E.setState(t.CR.clone(t.CR.DEFAULTS));
    t.E.request("Reset All");
    await t.CR.whenIdle();
    ok(t.mock.doc.layers.length === 1 && t.mock.doc.layers[0].kind === "smartObject", "only the Smart Source remains", t.mock.tree());
  },

  async "errors roll back the document and the sliders"() {
    const t = boot({ width: 2390, height: 1000 });
    await set(t, "Exposure", { exp_ev: 0.4 });
    const st = states(t), tree = t.mock.tree();
    await set(t, "Bars", { lb_aspect: "2.39" });
    ok(errs(t).length === 1 && /already 2.39/.test(errs(t)[0]), "friendly error", errs(t).join());
    ok(states(t) === st && t.mock.tree() === tree, "document unchanged");
    ok(t.E.state().lb_aspect === "off" && t.E.state().exp_ev === 0.4, "sliders rolled back to what is applied");
  },

  async "nothing to do creates no history state"() {
    const t = boot();
    await set(t, "Exposure", { exp_ev: 0.4 });
    const st = states(t);
    await set(t, "Halation hue", { hal_hue: 30 }); // halation is off: no layer to change
    ok(states(t) === st, "inert change = no history state");
    await set(t, "Exposure", { exp_ev: 0.4 });
    ok(states(t) === st, "same value = no history state");
  },

  async "before/after hides the grade; the next change shows it again"() {
    const t = boot();
    await set(t, "Exposure", { exp_ev: 0.4 });
    await t.E.toggleBefore();
    ok(!t.mock.doc.layers[0].visible, "grade hidden");
    ok(t.E.state().exp_ev === 0.4, "sliders kept");
    await set(t, "Exposure", { exp_ev: 0.6 });
    ok(t.mock.doc.layers[0].visible, "grade visible again after a change");
  },

  async "an earlier, unknown grade is archived, not destroyed"() {
    const t = boot();
    await set(t, "Exposure", { exp_ev: 0.4 });
    // simulate reopening in a new session that has no memory of this document
    const t2 = boot(null, { mock: t.mock, store: {} });
    ok(t2.E.info().unknown === true, "panel warns about the unknown grade");
    await set(t2, "Contrast", { tone_contrast: 20 });
    ok(!errs(t2).length, "no errors", errs(t2).join());
    ok(t2.mock.find("HR COLOR LAB · archived") && !t2.mock.find("HR COLOR LAB · archived").visible, "old grade archived and hidden", t2.mock.tree());
    ok(t2.mock.find("◆ HR COLOR LAB") && t2.mock.find("Tone Curve"), "new grade built");
  },

  async "saved state is recovered for a reopened document"() {
    const t = boot();
    await set(t, "Exposure", { exp_ev: 0.7, hal_amt: 10 });
    const t2 = boot(null, t);
    ok(t2.E.state().exp_ev === 0.7 && t2.E.state().hal_amt === 10, "settings recovered from the last session");
    ok(!t2.E.info().unknown, "no archive warning");
    await set(t2, "Exposure", { exp_ev: 0.9 });
    ok(!errs(t2).length && t2.mock.find("Exposure").settings.exposure === 0.9 && !t2.mock.find("HR COLOR LAB · archived"), "keeps editing the same grade", errs(t2).join() + t2.mock.tree());
  },

  async "nothing selected: clear message, nothing changed"() {
    const t = boot({ extraTop: true });
    t.mock.doc._active = [];
    await set(t, "Exposure", { exp_ev: 0.4 });
    ok(errs(t).length === 1 && /Select the photo layer/.test(errs(t)[0]), "asks to select the photo", errs(t).join());
    ok(t.mock.doc.states.length === 1, "no history");
  },

  async "an existing Smart Object is used as the source as-is"() {
    const t = boot();
    await t.mock.api.core.executeAsModal(async () => { await t.mock.api.action.batchPlay([{ _obj: "newPlacedLayer" }]); });
    const so = t.mock.doc.layers[0], id = so.id;
    await set(t, "Vibrance", { col_vib: 25 });
    ok(t.mock.find("◉ SOURCE · Layer 0") && t.mock.find("◉ SOURCE · Layer 0").id === id, "same smart object, renamed", t.mock.tree());
  },

  async "Make Smart button and Stamp Final"() {
    const t = boot();
    await t.E.prepare();
    ok(t.mock.doc.layers[0].kind === "smartObject" && states(t) === 2, "prepare converts in one step");
    await set(t, "Exposure", { exp_ev: 0.2 });
    await t.E.stamp();
    ok(t.mock.doc.layers[0].name === "HR COLOR LAB · Final Stamp", "stamp on top", t.mock.tree());
  },

  async "a burst of requests is coalesced; latest values win"() {
    const t = boot();
    const g = { hsId: null, liveOnly: false };
    for (let v = 1; v <= 30; v++) { t.E.state().col_sat = v; t.E.request("Sat", g); }
    await t.CR.whenIdle();
    ok(t.mock.find("Vibrance").settings.saturation === 30, "final value applied");
    ok(states(t) <= 3, "few history states (" + states(t) + ")");
  }
};

function checkOrder(t, label) {
  const root = t.mock.find("◆ HR COLOR LAB");
  if (!root) return;
  const SUBS = ["FILM", "FX", "GRADE", "OPTICS", "SCENE"];
  const subs = names(root);
  ok(subs.every((s) => SUBS.indexOf(s) >= 0), label + ": only known groups in root", subs.join());
  ok(subs.slice().sort((a, b) => SUBS.indexOf(a) - SUBS.indexOf(b)).join() === subs.join(), label + ": group order", subs.join());
  const ORDER = { GRADE: ["Bleach Bypass", "Vibrance", "Color Mixer", "Split Toning", "Color Wheels", "White Balance", "Tone Curve", "Exposure"], FILM: ["Cinema Bars", "Film Grain", "Vignette"], OPTICS: ["Dreamy Diffusion", "Anamorphic Streak", "Glow & Bloom", "Halation"] };
  for (const s of Object.keys(ORDER)) {
    const n = names(t.mock.find(s));
    ok(n.slice().sort((a, b) => ORDER[s].indexOf(a) - ORDER[s].indexOf(b)).join() === n.join() && n.every((x) => ORDER[s].indexOf(x) >= 0), label + ": " + s + " order", n.join());
  }
  ok(t.mock.doc.layers[t.mock.doc.layers.length - 1].kind === "smartObject", label + ": source at the bottom");
  ok(!t.mock.all().some((l) => /^cr · /.test(l.name)), label + ": no temp layers");
}

(async () => {
  for (const [name, fn] of Object.entries(tests)) {
    const before = fails;
    try { await fn(); } catch (e) { fails++; console.log("  ✗ threw: " + (e.stack || e)); }
    console.log((fails === before ? "✓ " : "✗ ") + name);
  }
  console.log(`\n${passes} checks passed, ${fails} failed`);
  process.exit(fails ? 1 : 0);
})();
