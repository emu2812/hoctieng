/* Probe (CHI DOC): muc "Tai app Android" trong tab "Cua toi" — nhap v316.
   Nap file cua chinh nhap (config.js + content.js + content-new.js + g71_common.js
   + inline <script> trong index.html), mo tab "Cua toi" (go("mine")) roi kiem:
   muc tai app hien, href dung app/HocTieng.apk, hien dung v1.2, file APK ton tai
   trong cay nhap dung md5. Khong sua file nhap; chi doc + danh gia. */
const fs = require("fs");
const crypto = require("crypto");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace/ielts-rebuild";

const htmlSrc = fs.readFileSync(BASE + "/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/content-new.js", "utf8");
const g71Src = fs.readFileSync(BASE + "/g71_common.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g;
let mm; while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);

const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.innerWidth = 360; w.innerHeight = 800;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
w.SpeechSynthesisUtterance = function (t) { this.text = t; this.lang = ""; this.rate = 1; this.onend = null; };
w.Element.prototype.scrollIntoView = function () {};
w.fetch = () => Promise.reject(new Error("no network in probe"));
w.Audio = function () { this.play = () => Promise.resolve(); };
if (!w.matchMedia) w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {} });

const R = [];
function log(name, ok, detail) { R.push((ok ? "PASS" : "FAIL") + " | " + name + " | " + (detail || "")); }
function md5File(p) { return crypto.createHash("md5").update(fs.readFileSync(p)).digest("hex"); }

let loadErr = null;
try {
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + g71Src + "\n" + inlines.join("\n") + "\n;window.CONTENT = (typeof CONTENT !== 'undefined' ? CONTENT : undefined);");
} catch (e) { loadErr = e; }
log("A0 load sources (config+content+content-new+g71+inline)", !loadErr, loadErr ? String(loadErr && loadErr.stack || loadErr).slice(0, 300) : "eval OK");

async function main() {
  if (!loadErr) {
    try {
      // PIN-B3 v304 S1 (nhu test_v179): bo qua onboarding 1 man roi moi mo tab
      w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; state.onboardingDone=true; render();");
      w.eval("state.track='en'; go('mine');");
      const app = w.document.getElementById("app");
      const sec = w.document.getElementById("mineAppDownload");
      log("A1 tab Cua toi render + co #mineAppDownload", !!app && !!sec, sec ? "co muc" : "THIEU #mineAppDownload");
      if (sec) {
        const txt = sec.textContent || "";
        log("A2 tieu de 'Tai app Android'", /Tải app Android/.test(txt), txt.slice(0, 80));
        log("A3 ten app 'Hoc tieng Anh tu dau'", /Học tiếng Anh từ đầu/.test(txt), "");
        log("A4 hien thi dung v1.2", /v1\.2/.test(txt), "");
        const a = sec.querySelector("a");
        log("A5 co 1 link tai duy nhat", !!a && sec.querySelectorAll("a").length === 1, a ? "href=" + a.getAttribute("href") : "khong co <a>");
        if (a) {
          log("A6 href dung 'app/HocTieng.apk' (tuong doi, khong phai host ngoai)", a.getAttribute("href") === "app/HocTieng.apk", "href=" + a.getAttribute("href"));
          log("A7 co thuoc tinh download", a.hasAttribute("download"), "download=" + a.getAttribute("download"));
          log("A8 nut ghi dung ten + version", /Tải app Android \(v1\.2\)/.test(a.textContent || ""), (a.textContent || "").trim());
        }
        log("A9 cau giai thich: bai hoc tu cap nhat theo web, chi cai lai khi co ban app moi", /tự cập nhật theo web/.test(txt) && /chỉ cần cài lại app khi có bản app mới/.test(txt), "");
        log("A10 chi 1 muc duy nhat trong DOM (khong trung)", w.document.querySelectorAll("#mineAppDownload").length === 1, "count=" + w.document.querySelectorAll("#mineAppDownload").length);
      }
      // Hoi quy: cac pin cu ve tab Cua toi / Ho so van dung
      const nHoSo = (htmlSrc.match(/Hồ sơ học của tôi/g) || []).length;
      log("A11 pin v196: 'Ho so hoc cua toi' van dung 2 cho", nHoSo === 2, "count=" + nHoSo);
      log("A12 pin v179/v182: #adaptiveProfile khong con trong tab Cua toi", !w.document.getElementById("adaptiveProfile"), "");
      // Chi 1 cho duy nhat: man Cai dat khong co muc tai app
      w.eval("go('mineSettings');");
      log("A13 muc tai app chi o man Ho so hoc tap, khong lap lai o man Cai dat", !w.document.getElementById("mineAppDownload"), "");
    } catch (e) { log("A render tab Cua toi", false, "ERR " + (e && e.message)); }
  }
  // File APK trong cay nhap
  const apkPath = BASE + "/app/HocTieng.apk";
  const apkExists = fs.existsSync(apkPath);
  log("B1 file app/HocTieng.apk ton tai trong cay nhap", apkExists, apkExists ? "" : "THIEU FILE");
  if (apkExists) {
    const st = fs.statSync(apkPath);
    log("B2 kich thuoc 123857 byte", st.size === 123857, "size=" + st.size);
    log("B3 md5 dung 79802094b2096509ead882479bb1f532", md5File(apkPath) === "79802094b2096509ead882479bb1f532", md5File(apkPath));
    const head = fs.readFileSync(apkPath).slice(0, 4);
    log("B4 dau file PK (ZIP/APK hop le)", head[0] === 0x50 && head[1] === 0x4b, head.toString("hex"));
  }
  // Tinh toan ket qua
  const fails = R.filter(x => x.startsWith("FAIL")).length;
  console.log(R.join("\n"));
  console.log("TONG " + R.length + " FAIL " + fails);
  process.exit(fails ? 1 : 0);
}
main();
