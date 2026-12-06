// Builds dist/RazorGrit-Classic-2.1.jsx (Photoshop CC 2015.5+ / 2019) from classic/parts/*.jsx,
// pulling GRADES, LOOKS and LAYOUTS from the UXP plugin so both versions share one data source.
const fs = require("fs"), path = require("path"), vm = require("vm");
const root = path.join(__dirname, "..");
const win = {};
const ps = { app: {}, core: {}, action: { addNotificationListener() {}, batchPlay: async () => [] }, constants: {} };
const ctx = vm.createContext({ window: win, console, require: () => ps, setTimeout, Set });
for (const f of ["looks.js", "ps.js", "autofit.js"]) vm.runInContext(fs.readFileSync(path.join(root, "plugin/js", f), "utf8"), ctx, { filename: f });
const RG = win.RG;

const leakIdx = Object.fromEntries(RG.LEAKS.map((l, i) => [l.id, i]));
const cornerIdx = { tl: 0, tr: 1, bl: 2, br: 3, random: 4 };
const looks = RG.LOOKS.map((lk) => {
  const set = Object.assign({}, lk.set);
  if (set.leakStyle != null) set.leakStyle = leakIdx[set.leakStyle] || 0;
  if (set.leakCorner != null) set.leakCorner = cornerIdx[set.leakCorner] == null ? 1 : cornerIdx[set.leakCorner];
  if (!RG.GRADES[set.grade]) throw new Error("look " + lk.name + " has unknown grade " + set.grade);
  return { name: lk.name, genre: lk.genre, desc: lk.desc, set, steps: lk.steps, type: lk.type || [] };
});

// ES3/ExtendScript-safe string literal for binary data
function binLiteral(buf) {
  let s = '"';
  for (const b of buf) {
    if (b === 0x22) s += '\\"';
    else if (b === 0x5c) s += "\\\\";
    else if (b >= 0x20 && b <= 0x7e) s += String.fromCharCode(b);
    else s += "\\x" + b.toString(16).padStart(2, "0");
  }
  return s + '"';
}

const J = (o) => JSON.stringify(o, null, 1);
function assemble(files, logo) {
  let src = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
  src = src
    .replace("/*@@GRADES@@*/", () => J(RG.GRADES))
    .replace("/*@@GRADE_NAMES@@*/", () => J(Object.keys(RG.GRADES)))
    .replace("/*@@LOOKS@@*/", () => J(looks))
    .replace("/*@@LAYOUTS@@*/", () => J(RG.LAYOUTS))
    .replace("/*@@LOGO@@*/", () => (logo ? binLiteral(fs.readFileSync(path.join(root, "classic/logo-1x.png"))) : '""'));
  if (/\/\*@@\w+@@\*\//.test(src)) throw new Error("unfilled placeholder");
  if (/[^\x00-\x7f]/.test(src)) src = src.replace(/[^\x00-\x7f]/g, (c) => "\\u" + c.charCodeAt(0).toString(16).padStart(4, "0"));
  return src;
}
const parts = fs.readdirSync(path.join(root, "classic/parts")).filter((f) => f.endsWith(".jsx")).sort().map((f) => path.join(root, "classic/parts", f));
const src = assemble(parts, true);

// CEP panel host: the same engine without the ScriptUI dialog, plus the evalScript bridge
let host = assemble(parts.filter((f) => !/_ui\.jsx$/.test(f)).concat([path.join(root, "cep/jsx/bridge.jsx")]), false);
host = host.replace(/^#target.*\n/m, "").replace("app.bringToFront();", "");
fs.mkdirSync(path.join(root, "dist"), { recursive: true });
fs.writeFileSync(path.join(root, "dist/host.jsx"), host);
const out = path.join(root, "dist/RazorGrit-Classic-2.1.jsx");
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, src);
console.log("Built", path.relative(root, out), (src.length / 1024).toFixed(0) + " KB,", looks.length, "looks,", Object.keys(RG.GRADES).length, "grades,", RG.LAYOUTS.length, "layouts");
