// Drives the real panel in Chromium (Photoshop mocked): clicks every tab,
// drags sliders and wheels, uses undo/redo, runs the tour, and fails on any
// console error. Saves screenshots to docs/.
// Usage: node tools/build_preview.js && node tools/shots.js
const { chromium } = require("playwright");
const path = require("path"), fs = require("fs");
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 700, height: 960 }, deviceScaleFactor: 2 });
  const errs = [];
  p.on("pageerror", (e) => errs.push("pageerror: " + e.message));
  p.on("console", (m) => { if (m.type() === "error") errs.push("console: " + m.text()); });
  await p.goto("file://" + path.join(__dirname, "preview.html"));
  await p.waitForTimeout(300);
  const out = path.join(__dirname, "../docs");
  fs.mkdirSync(out, { recursive: true });
  const panel = p.locator(".preview-panel");
  const shot = (name) => panel.screenshot({ path: path.join(out, name + ".png") });
  const fail = [];
  const check = (c, m) => { if (!c) fail.push(m); };
  const idle = () => p.evaluate(() => CR.whenIdle());

  // first run: the tour opens by itself
  await p.waitForTimeout(900);
  check(await p.locator(".tour").isVisible(), "tour auto-starts on first run");
  await shot("tour-1-welcome");
  await p.click(".tour-b.pri"); await p.waitForTimeout(120);
  await shot("tour-2-smart-source");
  for (let i = 0; i < 3; i++) { await p.click(".tour-b.pri"); await p.waitForTimeout(120); }
  await shot("tour-5-sliders");
  await p.keyboard.press("ArrowRight"); await p.waitForTimeout(80);
  await p.keyboard.press("ArrowRight"); await p.waitForTimeout(120);
  await shot("tour-7-auto-wb");
  await p.keyboard.press("ArrowRight"); await p.waitForTimeout(120);
  await shot("tour-8-wheels");
  await p.keyboard.press("Escape");
  check(!(await p.locator(".tour").isVisible()), "Esc closes the tour");

  // GRADE: drag the contrast slider (one history state for the whole drag)
  await p.evaluate(() => CR.ui.showTab("grade"));
  const h0 = await p.evaluate(() => MOCK.doc.states.length);
  const tr = p.locator('.sl[data-key="tone_contrast"] .sl-track');
  const bb = await tr.boundingBox();
  await p.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2);
  await p.mouse.down();
  for (let i = 1; i <= 12; i++) { await p.mouse.move(bb.x + bb.width / 2 + i * 5, bb.y + bb.height / 2); await p.waitForTimeout(25); }
  await p.mouse.up();
  await idle();
  const st = await p.evaluate(() => ({ v: CR.engine.state().tone_contrast, h: MOCK.doc.states.length, src: MOCK.doc.layers.map((l) => l.name) }));
  check(st.v > 20, "contrast slider drag changes the value (" + st.v + ")");
  check(st.h - h0 <= 3, "drag made at most 3 history states (" + (st.h - h0) + ")");
  check(st.src.indexOf("◉ SOURCE · Image") >= 0, "source converted to a smart object: " + st.src.join());
  // exposure via typing
  await p.click('.sl[data-key="exp_ev"] .sl-v');
  await p.fill('.sl[data-key="exp_ev"] .sl-in', "0.35");
  await p.keyboard.press("Enter");
  await idle();
  check((await p.evaluate(() => CR.engine.state().exp_ev)) === 0.35, "typed value applied");
  // AUTO white balance: reads the Smart Source, sets Temperature/Tint, one undoable state
  await p.evaluate(() => CR.ui.open("wb"));
  const a0 = await p.evaluate(() => ({ h: MOCK.doc.states.length, reads: MOCK.api.pixelReads.length }));
  await p.click('#autowb .chip:has-text("NEUTRAL")');
  await p.waitForTimeout(150); await idle();
  const a1 = await p.evaluate(() => {
    const s = CR.engine.state(), src = MOCK.find("◉ SOURCE · Image"), rd = MOCK.api.pixelReads[MOCK.api.pixelReads.length - 1];
    return { t: s.wb_temp, g: s.wb_tint, h: MOCK.doc.states.length, reads: MOCK.api.pixelReads.length, fromSource: rd && src && rd.layerID === src.id,
      wb: !!MOCK.find("White Balance"), last: MOCK.doc.states[MOCK.doc.states.length - 1].name, ui: document.querySelector('.sl[data-key="wb_temp"] .sl-v').textContent };
  });
  check(a1.reads === a0.reads + 1 && a1.fromSource, "auto WB read the Smart Source's pixels");
  check(a1.t < -20 && Math.abs(a1.g) < 15, "auto WB cools the warm test light (" + a1.t + ", " + a1.g + ")");
  check(a1.wb && a1.h === a0.h + 1 && /Auto neutral/.test(a1.last), "auto WB is one history state: " + a1.last);
  check(a1.ui.indexOf(String(Math.abs(a1.t))) >= 0, "the Temperature slider shows the result (" + a1.ui + ")");
  await p.locator('.card[data-sec="wb"]').screenshot({ path: path.join(out, "panel-auto-wb.png") });
  await p.click('#autowb .chip:has-text("KEEP MOOD")');
  await p.waitForTimeout(150); await idle();
  const a2 = await p.evaluate(() => CR.engine.state().wb_temp);
  check(a2 > a1.t && a2 < 0, "keep mood corrects about half (" + a2 + " vs " + a1.t + ")");
  await p.evaluate(() => CR.engine.undo()); await idle();
  check((await p.evaluate(() => CR.engine.state().wb_temp)) === a1.t, "undo goes back to the neutral result");
  await p.evaluate(() => { const s = CR.engine.state(); s.wb_temp = 0; s.wb_tint = 0; CR.engine.request("reset wb"); }); await idle();
  // wheels
  await p.evaluate(() => CR.ui.open("wheels"));
  const disc = p.locator(".wh-disc").first();
  await disc.scrollIntoViewIfNeeded();
  const db = await disc.boundingBox();
  await p.mouse.move(db.x + db.width / 2, db.y + db.height / 2);
  await p.mouse.down();
  await p.mouse.move(db.x + db.width * 0.2, db.y + db.height * 0.62, { steps: 6 });
  await p.mouse.up();
  await idle();
  const lift = await p.evaluate(() => [CR.engine.state().lift_h, CR.engine.state().lift_a]);
  check(lift[1] > 30 && lift[0] > 150 && lift[0] < 230, "lift wheel dragged toward teal: " + lift);
  // split + temperature
  await p.evaluate(() => { const s = CR.engine.state(); Object.assign(s, { split_sh_a: 30, split_hl_a: 25, wb_temp: 12, col_vib: 15 }); CR.engine.request("demo"); });
  await idle();
  await p.evaluate(() => CR.ui.paintAll());
  await p.evaluate(() => { document.getElementById("body").scrollTop = 0; });
  await p.mouse.move(0, 0);
  await shot("panel-grade");
  await p.evaluate(() => { const c = document.querySelector('.card[data-sec="wheels"]'); document.getElementById("body").scrollTop = c.offsetTop - 8; });
  await shot("panel-wheels");

  // undo / redo buttons keep the sliders in sync
  const before = await p.evaluate(() => CR.engine.state().col_vib);
  await p.click("#bUndo"); await idle(); await p.waitForTimeout(50);
  const afterUndo = await p.evaluate(() => CR.engine.state().col_vib);
  await p.click("#bRedo"); await idle(); await p.waitForTimeout(50);
  const afterRedo = await p.evaluate(() => CR.engine.state().col_vib);
  check(before === 15 && afterUndo === 0 && afterRedo === 15, "undo/redo buttons sync the sliders: " + [before, afterUndo, afterRedo]);
  // keyboard
  await p.locator(".chart").click();
  await p.keyboard.press("Control+z"); await idle(); await p.waitForTimeout(50);
  check((await p.evaluate(() => CR.engine.state().col_vib)) === 0, "Ctrl+Z in the panel undoes");
  await p.keyboard.press("Control+Shift+z"); await idle(); await p.waitForTimeout(50);
  check((await p.evaluate(() => CR.engine.state().col_vib)) === 15, "Ctrl+Shift+Z in the panel redoes");
  // double-click resets
  await p.dblclick('.sl[data-key="exp_ev"] .sl-l');
  await idle();
  check((await p.evaluate(() => CR.engine.state().exp_ev)) === 0, "double-click resets a slider");

  // OPTICS
  await p.click('.tab[data-tab="optics"]');
  await p.evaluate(() => { const s = CR.engine.state(); Object.assign(s, { hal_amt: 35, glow_amt: 25, dream_amt: 30 }); CR.engine.request("optics"); });
  await idle(); await p.evaluate(() => CR.ui.paintAll());
  await p.mouse.move(0, 0);
  await shot("panel-optics");
  check((await p.evaluate(() => !!MOCK.find("Halation"))), "halation built from the UI");
  // bypass
  await p.click('.card[data-sec="halation"] .pw'); await idle();
  check((await p.evaluate(() => MOCK.find("Halation").visible)) === false, "power button bypasses the module");
  await p.click('.card[data-sec="halation"] .pw'); await idle();

  // FILM
  await p.click('.tab[data-tab="film"]');
  await p.evaluate(() => { CR.ui.open("vignette"); CR.ui.open("letterbox"); });
  await p.click('.chip:has-text("Super 16")'); await idle();
  await p.click('.chip:has-text("2.39")'); await idle();
  await p.evaluate(() => { CR.engine.state().vig_amt = 30; CR.engine.request("vig"); });
  await idle(); await p.evaluate(() => CR.ui.paintAll());
  await p.mouse.move(0, 0);
  await shot("panel-film");
  check((await p.evaluate(() => !!MOCK.find("Cinema Bars") && !!MOCK.find("Film Grain"))), "grain + bars built");

  // SURREAL
  await p.click('.tab[data-tab="fx"]');
  await p.click('.tile:has-text("Aerochrome")'); await idle();
  check((await p.evaluate(() => !!MOCK.find("Surreal · Aerochrome"))), "aerochrome built");
  await p.mouse.move(0, 0);
  await shot("panel-surreal");
  await p.click('.tile:has-text("Mirror Realm")'); await idle();
  check((await p.evaluate(() => !!MOCK.find("Surreal · Mirror Realm") && !MOCK.find("Surreal · Aerochrome"))), "switching filters replaces the previous one");

  // LOOKS
  await p.click('.tab[data-tab="looks"]');
  await p.hover('.tile.look >> nth=1');
  await p.waitForTimeout(80);
  check((await p.locator(".chart-tag").textContent()).indexOf("Scope") >= 0, "hovering a look previews it on the chart");
  await p.click('.tile.look >> nth=0'); await idle();
  check((await p.evaluate(() => CR.engine.state().tone_contrast)) === 28, "look applied");
  await p.click('.btn:has-text("GRAB STILL")');
  await p.mouse.move(0, 0);
  await p.evaluate(() => CR.ui.paintAll());
  await shot("panel-looks");
  await p.click('.btn:has-text("RESET ALL")'); await idle();
  check((await p.evaluate(() => MOCK.doc.layers.length === 1 && MOCK.doc.layers[0].kind === "smartObject")), "reset all leaves only the smart source");
  await p.click(".still-a"); await idle();
  check((await p.evaluate(() => CR.engine.state().tone_contrast)) === 28, "still re-applies the grade");

  // narrow panel
  await p.evaluate(() => { document.querySelector(".preview-panel").style.setProperty("--pw", "300px"); CR.ui.showTab("grade"); document.getElementById("body").scrollTop = 0; });
  await p.waitForTimeout(100);
  const overflow = await p.evaluate(() => { const b = document.getElementById("body"); return b.scrollWidth - b.clientWidth; });
  check(overflow <= 0, "no sideways scroll at 300 px (" + overflow + ")");
  await shot("panel-narrow");
  // full page with simulated layers
  await p.evaluate(() => { document.querySelector(".preview-panel").style.setProperty("--pw", "340px"); CR.ui.showTab("grade"); });
  await p.screenshot({ path: path.join(out, "preview-with-layers.png"), fullPage: true });

  console.log(errs.length ? "ERRORS:\n" + errs.join("\n") : "no console errors");
  console.log(fail.length ? "FAILED:\n - " + fail.join("\n - ") : "all UI checks passed");
  await b.close();
  process.exit(errs.length || fail.length ? 1 : 0);
})();
