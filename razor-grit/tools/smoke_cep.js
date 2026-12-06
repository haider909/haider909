// End-to-end check of the CEP panel: loads the built panel in Chromium with a fake
// __adobe_cep__ whose evalScript runs the real host.jsx inside the ExtendScript mock.
// Clicks every button on every tab and every look card, and reports engine errors.
// Use --shots to also save screenshots into docs/cep-*.png, -v to list every click.
const fs = require("fs"), path = require("path"), vm = require("vm");
const { chromium } = require("playwright");
const M = require("./es_mock");
const root = path.join(__dirname, "..");
const EXT = path.join(root, "dist/RazorGrit-Panel-2.1/RazorGrit");
M.load(fs.readFileSync(path.join(EXT, "jsx/host.jsx"), "utf8"), "host.jsx");
M.newDoc(true);

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 340, height: 900 }, deviceScaleFactor: 2 });
  const calls = [], errors = [];
  let lastRun = "";
  page.on("pageerror", (e) => errors.push("pageerror: " + e.message));
  await page.exposeFunction("__es", (code) => {
    if (/^RG_run/.test(code)) { M.newDoc(true); calls.push(code); }
    let r;
    try { r = String(vm.runInContext(code, M.ctx)); } catch (e) { r = "EvalScript error: " + e.message; }
    if (/^RG_run/.test(code)) { lastRun = code.slice(7, code.indexOf(",")) + " => " + r; M.newDoc(true); }
    return r;
  });
  await page.addInitScript(() => {
    window.__adobe_cep__ = { evalScript: (c, cb) => window.__es(c).then(cb) };
    window.cep = { fs: {
      showSaveDialogEx: (t, d, types, name) => ({ err: 0, data: "/tmp/" + name }),
      showOpenDialogEx: (a, b, t, d, types) => ({ err: 0, data: [types && types[0] === "json" ? "/tmp/looks.json" : "/tmp/paper.jpg"] }),
      writeFile: () => ({ err: 0 }), readFile: () => ({ err: 0, data: '{"looks":[]}' }) } };
  });
  await page.goto("file://" + EXT + "/index.html");
  await page.waitForTimeout(1500);
  const results = [];
  const status = () => page.$eval("#status", (e) => e.className + " | " + e.textContent);
  const idle = async () => { await page.waitForFunction(() => !window.RG.busy, null, { timeout: 15000 }); await page.waitForTimeout(120); };
  const tabs = await page.$$eval("#tabs > *", (n) => n.length);
  for (let t = 0; t < tabs; t++) {
    await page.click("#tabs > :nth-child(" + (t + 1) + ")");
    await page.waitForTimeout(200);
    // accordion: open each section in turn (also the "more" toggles) and click its buttons
    const heads = page.locator("#body .page.on .sec-h");
    const nh = await heads.count();
    const groups = nh ? [] : [null];
    for (let h = 0; h < nh; h++) groups.push(h);
    for (const h of groups) {
     if (h != null) {
      const sec = page.locator("#body .page.on .sec").nth(h);
      if (/closed/.test(await sec.getAttribute("class"))) await heads.nth(h).click();
      const mores = sec.locator(".more");
      for (let m = 0; m < await mores.count(); m++) await mores.nth(m).click();
     }
     const btns = page.locator("#body .page.on .btn:visible");
     const n = await btns.count();
     for (let i = 0; i < n; i++) {
      const b = btns.nth(i);
      const lab = (await b.textContent()).trim();
      if (/DELETE|RESET|^SAVE CURRENT|TOUR/.test(lab)) continue;
      lastRun = "";
      await b.click();
      await idle();
      results.push({ tab: t, lab, msg: await status(), run: lastRun });
      if (/IMPORT/.test(lab)) await page.selectOption(".gsel", "All");
     }
    }
  }
  await page.click("#tabs > :nth-child(1)");
  await page.waitForTimeout(200);
  await page.selectOption(".gsel", "All"); // IMPORT switched the filter to "My looks"
  await page.waitForTimeout(150);
  const cards = page.locator("#body .card:visible");
  const nc = await cards.count();
  for (let i = 0; i < nc; i++) {
    lastRun = "";
    await cards.nth(i).dblclick();
    await idle();
    results.push({ tab: "look", lab: "card " + i, msg: await status(), run: lastRun, need: true });
  }
  let fails = 0;
  for (const r of results) {
    const expected = /Pick a look first|No RAZOR GRIT \/\/ FINISH group yet/.test(r.msg);
    const bad = (!expected && /\berr\b/.test(r.msg.split(" | ")[0])) || (r.need && !/OK$/.test(r.run)) || (r.run && !/OK$/.test(r.run) && !expected);
    if (bad) fails++;
    if (bad || process.argv.includes("-v")) console.log((bad ? "FAIL " : "ok   ") + r.tab + " " + r.lab + " -> " + r.msg + (r.run ? "   [" + r.run + "]" : ""));
  }
  for (const e of errors) { fails++; console.log(e); }
  console.log(results.length + " panel clicks, " + calls.length + " engine calls, " + fails + " failures");
  if (process.argv.includes("--shots")) {
    const names = ["looks", "type", "motion", "finish", "grade", "output"];
    for (let i = 0; i < names.length; i++) {
      await page.click("#tabs > :nth-child(" + (i + 1) + ")");
      await page.waitForTimeout(250);
      await page.evaluate(() => { document.querySelector("#body").scrollTop = 0; });
      await page.screenshot({ path: path.join(root, "docs/cep-" + names[i] + ".png") });
    }
  }
  await browser.close();
  process.exit(fails ? 1 : 0);
})();
