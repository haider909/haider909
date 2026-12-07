// Tests the install wizards that can run here.
// Mac: unpacks the real "HR COLOR LAB Installer.app" from dist/ and drives its
// wizard end to end with stand-ins for osascript (dialogs answered from a script,
// "administrator" commands run through /bin/sh), Adobe's plugin installer, pgrep
// and open, against a fake /Applications holding Photoshop 2022, 2025 and 2026.
// Windows: checks the built Setup.exe holds everything it needs (7-Zip listing),
// since Wine isn't available in every build environment.
// Usage: node tools/test_installers.js
const { spawnSync, execFileSync } = require("child_process");
const fs = require("fs"), path = require("path"), os = require("os");
const ROOT = path.join(__dirname, "..");
const V = require(path.join(ROOT, "plugin/manifest.json")).version;
const DIST = path.join(ROOT, "dist");

let passes = 0, fails = 0;
const ok = (c, m, extra) => { if (c) passes++; else { fails++; console.log("  ✗ " + m + (extra ? "\n" + extra : "")); } };

/* ---------------- Mac ---------------- */
const T = fs.mkdtempSync(path.join(os.tmpdir(), "hrcl-mac-"));
execFileSync("unzip", ["-q", path.join(DIST, "HR-COLOR-LAB-" + V + "-Mac-Installer.zip"), "-d", T]);
const APP = path.join(T, "HR COLOR LAB Installer.app");
const EXE = path.join(APP, "Contents/MacOS/install-wizard");
const STUB = path.join(T, "stubs");
fs.mkdirSync(STUB);
const w = (f, s) => { fs.writeFileSync(path.join(STUB, f), s); fs.chmodSync(path.join(STUB, f), 0o755); };
// osascript: logs each call, answers dialogs from $ANSWERS (one per line), runs "admin" commands
w("osascript", `#!/bin/bash
cat >/dev/null
kind="$2"
shift 2; [ "$kind" = dialog ] && shift 2; [ "$kind" = choose ] && shift 1
printf '%s\\t%s\\n' "$kind" "$(echo "$*" | tr '\\n' ' ')" >> "$TRANSCRIPT"
set -- "-" "$kind" "$@"
case "$kind" in
  admin) [ -f "$DENY_ADMIN" ] && exit 1; /bin/sh -c "$3" || exit 1; echo ok ;;
  *) a=$(head -n 1 "$ANSWERS"); tail -n +2 "$ANSWERS" > "$ANSWERS.t"; mv "$ANSWERS.t" "$ANSWERS"; echo "$a" ;;
esac
`);
// Adobe's plugin installer
w("upia", `#!/bin/bash
echo "$*" >> "$UPIA_LOG"
case "$1" in
  --list) [ -f "$UPIA_STATE" ] && echo "HR COLOR LAB  $(cat "$UPIA_STATE")"; exit 0 ;;
  --install) [ -f "$UPIA_FAIL" ] && exit 3; echo installed > "$UPIA_STATE"; exit 0 ;;
  --remove) [ -f "$UPIA_STATE" ] || exit 1; rm -f "$UPIA_STATE"; exit 0 ;;
esac
`);
// pgrep: "Photoshop is running" for the first $PS_RUNNING calls
w("pgrep", `#!/bin/bash
n=$(cat "$PS_COUNT" 2>/dev/null || echo 0); echo $((n+1)) > "$PS_COUNT"
[ "$n" -lt "\${PS_RUNNING:-0}" ] && exit 0; exit 1
`);
w("open", `#!/bin/bash\necho "$*" >> "$OPEN_LOG"\n`);

const APPS = path.join(T, "Test Apps");
function freshApps(years) {
  fs.rmSync(APPS, { recursive: true, force: true });
  for (const y of years) fs.mkdirSync(path.join(APPS, "Adobe Photoshop " + y, "Plug-ins"), { recursive: true });
}
const F = (n) => path.join(T, n);
function run(answers, opt) {
  opt = opt || {};
  for (const f of ["transcript", "upia.log", "open.log", "pscount", "install.log"]) fs.rmSync(F(f), { force: true });
  fs.writeFileSync(F("answers"), answers.join("\n") + "\n");
  for (const [f, on] of [["upia.fail", opt.upiaFail], ["deny.admin", opt.denyAdmin]]) { if (on) fs.writeFileSync(F(f), "1"); else fs.rmSync(F(f), { force: true }); }
  const env = Object.assign({}, process.env, {
    HOME: T, HRCL_APPS: APPS, HRCL_OSASCRIPT: path.join(STUB, "osascript"), HRCL_PGREP: path.join(STUB, "pgrep"),
    HRCL_OPEN: path.join(STUB, "open"), HRCL_LOG: F("install.log"),
    HRCL_UPIA: opt.noUpia ? F("no-upia-here") : path.join(STUB, "upia"),
    TRANSCRIPT: F("transcript"), ANSWERS: F("answers"), UPIA_LOG: F("upia.log"), UPIA_STATE: F("upia.state"), UPIA_FAIL: F("upia.fail"),
    DENY_ADMIN: F("deny.admin"), PS_COUNT: F("pscount"), PS_RUNNING: String(opt.psRunning || 0), OPEN_LOG: F("open.log")
  });
  const r = spawnSync("/bin/bash", [EXE], { env, encoding: "utf8", timeout: 20000 });
  const rd = (f) => (fs.existsSync(F(f)) ? fs.readFileSync(F(f), "utf8") : "");
  return { code: r.status, err: r.stderr, steps: rd("transcript").trim().split("\n").filter(Boolean).map((l) => l.split("\t")), upia: rd("upia.log"), open: rd("open.log"), log: rd("install.log"), left: rd("answers").trim() };
}
const copied = (y) => fs.existsSync(path.join(APPS, "Adobe Photoshop " + y, "Plug-ins/HR COLOR LAB/manifest.json"));
const kinds = (r) => r.steps.map((s) => s[0]).join(",");
const said = (r, re) => r.steps.some((s) => re.test(s[1] || ""));

ok(fs.statSync(EXE).mode & 0o100, "the app's executable keeps its exec bit through the zip");
ok(/<string>install-wizard<\/string>/.test(fs.readFileSync(path.join(APP, "Contents/Info.plist"), "utf8")) && fs.existsSync(path.join(APP, "Contents/Resources/AppIcon.icns")), "Info.plist and icon");
ok(fs.existsSync(path.join(APP, "Contents/Resources/HR-COLOR-LAB-" + V + ".ccx")) && fs.existsSync(path.join(APP, "Contents/Resources/plugin/manifest.json")), "app carries the .ccx and the plugin");
ok(spawnSync("/bin/bash", ["-n", EXE]).status === 0, "wizard script parses");
try { execFileSync("python3", ["-c", "import plistlib,sys; plistlib.load(open(sys.argv[1],'rb'))", path.join(APP, "Contents/Info.plist")]); ok(true); } catch (e) { ok(false, "Info.plist is a valid plist", e.message); }

// 1. recommended: Adobe's plugin installer
freshApps([2022, 2025, 2026]);
fs.rmSync(F("upia.state"), { force: true });
let r = run(["Continue", "Adobe's plugin installer   (recommended)", "Done"]);
ok(r.code === 0 && kinds(r) === "dialog,choose,dialog", "adobe: welcome, choose, done", JSON.stringify(r.steps) + r.err);
ok(/--install .*HR-COLOR-LAB-1\.2\.0\.ccx/.test(r.upia) && fs.existsSync(F("upia.state")), "adobe: ran --install with the bundled .ccx", r.upia);
ok(said(r, /Adobe Photoshop 2025/) && said(r, /Adobe Photoshop 2026/) && !said(r, /Photoshop 2022/), "lists Photoshop 2025 and 2026, not 2022");
ok(!copied(2025) && !copied(2026), "adobe: nothing copied");

// 2. already installed -> reinstall by copying: removes the Creative Cloud copy, copies into both
r = run(["Continue", "Copy into Photoshop's Plug-ins folder", "Open Guide"]);
ok(r.code === 0 && said(r, /already installed/), "detects the existing install", JSON.stringify(r.steps));
ok(copied(2025) && copied(2026) && !copied(2022), "copy: into 2025 and 2026 only");
ok(/--remove HR COLOR LAB/.test(r.upia) && !fs.existsSync(F("upia.state")), "copy: removes the Creative Cloud copy so it can't load twice", r.upia);
ok(/-e .*HOW TO INSTALL\.txt/.test(r.open), "Open Guide opens the guide", r.open);
const man = JSON.parse(fs.readFileSync(path.join(APPS, "Adobe Photoshop 2026/Plug-ins/HR COLOR LAB/manifest.json"), "utf8"));
ok(man.id === "com.haiderraza.hrcolorlab" && man.version === V, "copied plugin is this version");

// 3. back to adobe: the copied installs are removed (as administrator)
r = run(["Continue", "Adobe's plugin installer   (recommended)", "Done"]);
ok(r.code === 0 && fs.existsSync(F("upia.state")) && !copied(2025) && !copied(2026), "adobe after copy: copies removed", JSON.stringify(r.steps));
ok(r.steps.some((s) => s[0] === "admin" && /rm -rf/.test(s[1])), "removal used the administrator prompt");

// 4. Photoshop open: Try Again until it's closed
r = run(["Continue", "Adobe's plugin installer   (recommended)", "Try Again", "Try Again", "Done"], { psRunning: 2 });
ok(r.code === 0 && r.steps.filter((s) => /Photoshop is open/.test(s[1])).length === 2, "waits for Photoshop to quit", JSON.stringify(r.steps));
r = run(["Continue", "Adobe's plugin installer   (recommended)", "Cancel"], { psRunning: 5 });
ok(r.code === 0 && !/--install/.test(r.upia), "cancel while Photoshop is open installs nothing", r.upia);

// 5. Adobe's installer fails -> offer to copy instead
fs.rmSync(F("upia.state"), { force: true });
r = run(["Continue", "Adobe's plugin installer   (recommended)", "Copy Instead", "Done"], { upiaFail: true });
ok(r.code === 0 && said(r, /didn't finish/) && copied(2025) && copied(2026), "fallback: copies when Adobe's installer fails", JSON.stringify(r.steps));

// 6. password cancelled -> clear failure, nothing half-done reported as success
freshApps([2025]);
r = run(["Continue", "Copy into Photoshop's Plug-ins folder", "Close"], { denyAdmin: true });
ok(r.code === 1 && said(r, /couldn't be installed/) && !copied(2025), "password cancelled: failure dialog", JSON.stringify(r.steps));

// 7. no Creative Cloud: straight to copying, with a confirmation
freshApps([2024]);
r = run(["Continue", "Install", "Done"], { noUpia: true });
ok(r.code === 0 && kinds(r) === "dialog,dialog,admin,dialog" && copied(2024), "no Creative Cloud: confirm, then copy", JSON.stringify(r.steps));

// 8. uninstall from the welcome screen
r = run(["Uninstall", "Remove", "Done"], { noUpia: true });
ok(r.code === 0 && !copied(2024) && said(r, /has been removed/), "uninstall removes the copy", JSON.stringify(r.steps));

// 9. nothing to install into
freshApps([2022]);
r = run(["Continue", "Close"], { noUpia: true });
ok(r.code === 1 && said(r, /wasn't found/), "no Photoshop 2023+ and no Creative Cloud: explains", JSON.stringify(r.steps));

// 10. cancel at the start does nothing
freshApps([2025]);
r = run([""]);
ok(r.code === 0 && kinds(r) === "dialog" && !copied(2025) && !/--install|--remove/.test(r.upia), "cancel at welcome changes nothing", r.upia);
fs.rmSync(T, { recursive: true, force: true });

/* ---------------- Windows ---------------- */
const exe = path.join(DIST, "HR-COLOR-LAB-" + V + "-Setup.exe");
if (!fs.existsSync(exe)) console.log("  (no Setup.exe: makensis missing, skipped)");
else {
  ok(fs.readFileSync(exe).slice(0, 2).toString() === "MZ", "Setup.exe is a Windows executable");
  let list = "";
  try { list = execFileSync("7z", ["l", exe], { encoding: "utf8" }); } catch (e) { console.log("  (7z not installed: Setup.exe contents not checked)"); }
  if (list) {
    ok(/Type = Nsis/.test(list), "Setup.exe is an NSIS installer");
    for (const f of ["HR-COLOR-LAB-" + V + ".ccx", "HOW TO INSTALL.txt", "icon.ico", "plugin/manifest.json", "plugin/js/engine.js", "plugin/img/logo.png", "modern-wizard.bmp", "modern-header.bmp", "nsDialogs.dll", "nsExec.dll"])
      ok(list.indexOf(f) >= 0, "Setup.exe contains " + f);
    const n = (list.match(/ plugin\//g) || []).length;
    const want = (function count(d) { return fs.readdirSync(d, { withFileTypes: true }).reduce((a, e) => a + (e.isDirectory() ? count(path.join(d, e.name)) : 1), 0); })(path.join(ROOT, "plugin"));
    ok(n === want, "Setup.exe holds the whole plugin (" + n + "/" + want + " files)");
  }
}

console.log(fails ? "\n" + passes + " installer checks passed, " + fails + " FAILED" : passes + " installer checks passed, 0 failed");
process.exit(fails ? 1 : 0);
