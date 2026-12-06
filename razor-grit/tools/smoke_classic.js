// Smoke test for the Classic (ExtendScript) build: runs every action, look, grade and
// layout against a mocked Photoshop DOM to catch JS errors (bad names, typos, wrong
// arguments). It cannot validate Action Manager descriptors; only Photoshop can.
const fs = require("fs"), path = require("path"), vm = require("vm");
const file = path.join(__dirname, "../dist/RazorGrit-Classic-2.1.jsx");
let code = fs.readFileSync(file, "utf8").replace(/^#target.*$/m, "").replace(/\nmain\(\);\s*$/, "\n");

const M = require("./es_mock");
const { ctx, newDoc, exp } = M;
M.load(code, "RazorGrit-Classic-2.1.jsx");
const RG = ctx.RG;

// ---------- run ----------
let fails = 0, runs = 0;
function runOne(label, act, over, withSel) {
  newDoc(withSel);
  exp.alerts = [];
  vm.runInContext("RG.s = cloneDefaults();", ctx);
  Object.assign(RG.s, over || {});
  ctx.__act = act;
  vm.runInContext("runAction(__act);", ctx);
  runs++;
  const err = exp.alerts.find((a) => /RAZOR GRIT -/.test(a));
  if (err) { fails++; console.log("FAIL", label, "->", err.replace(/\n+/g, " | ")); }
}
for (const act of Object.keys(RG.ACTIONS)) if (act !== "exportjpg" && act !== "toggle") runOne(act, act, act === "refit" ? {} : null);
for (let m = 0; m < 3; m++) for (const a of [0, 2, 6]) runOne(`autofit mode${m} area${a}`, "autofit", { fitMode: m, fitArea: a, fitVertical: m === 1 });
runOne("autofit selection", "autofit", { fitArea: 1 }, true);
for (let i = 0; i < RG.LAYOUTS.length; i++) runOne("layout " + RG.LAYOUTS[i].name, "layout", { layout: i });
for (const g of RG.GRADE_NAMES) runOne("grade " + g, "grade", { grade: g });
for (let i = 0; i < RG.LOOKS.length; i++) runOne("look " + RG.LOOKS[i].name, "look", { look: i, lookWithType: true });

// UI construction (every control builder runs once)
try { vm.runInContext("RG.s = cloneDefaults(); showUI();", ctx); console.log("UI build: OK"); }
catch (e) { fails++; console.log("FAIL UI build ->", e.message); }

// geometry: STACK into the selection box
newDoc(true); exp.alerts = [];
vm.runInContext("RG.s = cloneDefaults();", ctx);
Object.assign(RG.s, { fitText: "NIGHT|DRIVE", fitMode: 0, fitArea: 1 });
vm.runInContext('runAction("autofit");', ctx);
const g = exp.doc.children.find((c) => /AUTO-FIT/.test(c.name));
const L = g ? g.children : [];
const inBox = L.length === 2 && L.every((l) => l._b[0] >= 299.5 && l._b[2] <= 2700.5 && l._b[1] >= 1799.5 && l._b[3] <= 2800.5);
const sameW = L.length === 2 && Math.abs((L[0]._b[2] - L[0]._b[0]) - (L[1]._b[2] - L[1]._b[0])) < 0.5;
console.log("stack geometry:", inBox && sameW ? "OK" : "WRONG", L.map((l) => l.name + " " + l._b.map(Math.round).join(",")));
if (!(inBox && sameW)) fails++;

console.log(`${runs} classic runs, ${fails} failures`);
process.exit(fails ? 1 : 0);
