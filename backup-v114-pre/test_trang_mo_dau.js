/* Test jsdom trang mo dau (landing/first screen) — 26/10/2026, THU TU CHOT:
   man 1: Dang nhap / Dang ky / Bo qua (khach)  ->  man 2: chon ngon ngu  ->  man chinh.
   Cach chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_trang_mo_dau.js
   Khong hoan doi file that. */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/english-web-standalone/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/english-web-standalone/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g;
let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);
if (!inlines.length) { console.log("FAIL: không tách được script inline"); process.exit(1); }

function loadWindow() {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n"));
  return { dom, w };
}
function click(w, sel) {
  const el = w.document.querySelector(sel);
  if (!el) throw new Error("không thấy " + sel);
  el.click();
  return el;
}
function qa(w, sel) { return [...w.document.querySelectorAll(sel)]; }
function txt(w, sel) { const el = w.document.querySelector(sel); return el ? el.textContent : ""; }
let pass = 0, fail = 0;
const failures = [];
function check(name, cond, extra) {
  if (cond) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}

/* ============ Suite A: man 1 la auth (Dang nhap / Dang ky / Bo qua) ============ */
console.log("\n== Suite A: man auth truoc ==");
{
  const { w } = loadWindow();
  check("A1 nguoi moi thay man auth truoc, chua thay man chon ngon ngu", !!w.document.querySelector("#landingAuth") && !w.document.querySelector("#landingScreen"));
  check("A2 man auth co du 3 nut: Dang nhap, Dang ky, Bo qua", !!w.document.querySelector("#landLogin") && !!w.document.querySelector("#landSignup") && !!w.document.querySelector("#landGuest"));
  check("A3 3 nut nam cung 1 hang (cung .row)", (() => { const g = w.document.querySelector("#landGuest"); const row = g && g.closest(".row"); return !!row && !!row.querySelector("#landLogin") && !!row.querySelector("#landSignup"); })());
  check("A4 nhan nut Bo qua du nghia 'hoc voi tu cach khach'", txt(w, "#landGuest").indexOf("học với tư cách khách") >= 0);
  check("A5 linh vat 2812 co tren man auth", !!w.document.querySelector("#landingAuth .mascots"));
  check("A6 man auth khong co nut chinh nao (3 duong ngang nhau)", qa(w, "#landingAuth .btn-primary").length === 0);
  check("A7 tabBar an khi o man mo dau", w.document.body.classList.contains("landing-on"));
  check("A8 ghi ro khach thi tien trinh chi luu tren may", txt(w, "#landingAuth").indexOf("chỉ lưu trên máy này") >= 0);
  check("A9 ghi ro dang nhap sau van lam duoc tu tab Tai khoan", txt(w, "#landingAuth").indexOf("Của tôi") >= 0);
  check("A10 khong co chu 'Tôi không biết' tren man auth", txt(w, "#landingAuth").indexOf("Tôi không biết") < 0);
}

/* ============ Suite B: Bo qua -> chon ngon ngu -> man chinh ============ */
console.log("\n== Suite B: Bo qua -> chon ngon ngu -> man chinh ==");
{
  const { w } = loadWindow();
  click(w, "#landGuest");
  check("B1 bam Bo qua thi toi man chon ngon ngu (het man auth)", !!w.document.querySelector("#landingScreen") && !w.document.querySelector("#landingAuth"));
  check("B2 co authSkipped luu lai", w.eval("state.authSkipped") === true);
  check("B3 man chon ngon ngu co 2 the + 1 dong mo ta moi the", !!w.document.querySelector("#landEn") && !!w.document.querySelector("#landZh")
    && txt(w, "#landEn").indexOf("Band 0") >= 0 && txt(w, "#landZh").indexOf("6 cấp HSK") >= 0);
  check("B4 man chon ngon ngu khong co nut chinh nao", qa(w, "#landingScreen .btn-primary").length === 0);
  w.eval("render();");
  check("B5 render lai trong cung phien: van man chon ngon ngu, khong hoi dang nhap lai", !!w.document.querySelector("#landingScreen") && !w.document.querySelector("#landingAuth"));
  click(w, "#landEn");
  check("B6 chon Tieng Anh thi het man mo dau, vao man chinh", !w.document.querySelector("#landingScreen") && !w.document.querySelector("#landingAuth"));
  check("B7 track en + trackChosen luu", w.eval("state.track") === "en" && w.eval("state.trackChosen") === true);
  check("B8 man chinh Tieng Anh co dung 1 nut chinh", qa(w, "#app .btn-primary").length === 1);
  check("B9 tabBar hien lai sau khi chon", !w.document.body.classList.contains("landing-on"));
}
{
  const { w } = loadWindow();
  click(w, "#landGuest");
  click(w, "#landZh");
  check("B10 luong khach + Tieng Trung: vao man chinh, 1 nut chinh (kiem tra dau vao) + nut xem chang thuong (SUA 02/11 A2: het 2 nut chinh)", !w.document.querySelector("#landingScreen") && w.eval("state.track") === "zh" && qa(w, "#app .btn-primary").length === 1 && !!w.document.querySelector("#zhEntryStartBtn") && !!w.document.querySelector("#zhHomeStageBtn"));
}
{
  const { w } = loadWindow();
  click(w, "#landGuest");
  click(w, "#landEn");
  w.eval("render();");
  check("B11 khach da chon track: render lai van man chinh, khong hien lai man mo dau", !w.document.querySelector("#landingScreen") && !w.document.querySelector("#landingAuth"));
}

/* ============ Suite C: quy tac khong hien lai ============ */
console.log("\n== Suite C: khong hien lai ==");
{
  const { w } = loadWindow();
  w.eval("state.trackChosen = true; saveState(); render();");
  check("C1 nguoi da chon track thi khong thay man mo dau nao", !w.document.querySelector("#landingScreen") && !w.document.querySelector("#landingAuth"));
}
{
  const { w } = loadWindow();
  w.eval("state.entryPlaced = {band: 'Band 5,0'}; saveState(); render();");
  check("C2 nguoi cu co tien trinh (chua tung qua trang mo dau) thi khong thay man mo dau", !w.document.querySelector("#landingScreen") && !w.document.querySelector("#landingAuth"));
}
{
  const { w } = loadWindow();
  w.eval("state.zhDone = {'zhPh:0': true}; saveState(); render();");
  check("C3 nguoi cu chi hoc track Trung thi khong thay man mo dau", !w.document.querySelector("#landingScreen") && !w.document.querySelector("#landingAuth"));
}
{
  const { w } = loadWindow();
  w.eval("state.authSkipped = true; saveState(); render();");
  check("C4 nguoi da bo qua nhung chua chon ngon ngu: lan sau chi hien man chon ngon ngu, khong hoi dang nhap lai", !!w.document.querySelector("#landingScreen") && !w.document.querySelector("#landingAuth"));
}
{
  const { w } = loadWindow();
  w.eval("authState.user = {email: 'a@b.c'}; render();");
  check("C5 nguoi da dang nhap nhung chua chon track: chi hien man chon ngon ngu, khong hien man auth", !!w.document.querySelector("#landingScreen") && !w.document.querySelector("#landingAuth"));
}
{
  const { w } = loadWindow();
  w.eval("state.trackChosen = true; saveState(); render();");
  click(w, '[data-track-switch="zh"]');
  check("C6 bo chuyen track tren man chinh van doi duoc + giu trackChosen", w.eval("state.track") === "zh" && w.eval("state.trackChosen") === true);
  check("C7 doi track xong khong quay lai man mo dau", !w.document.querySelector("#landingScreen") && !w.document.querySelector("#landingAuth"));
}

/* ============ Suite D: Dang nhap/Dang ky toi dung man auth + hoc ngay voi tu cach khach ============ */
console.log("\n== Suite D: dang nhap + hoc khach ==");
{
  const { w } = loadWindow();
  click(w, "#landLogin");
  check("D1 nut Dang nhap mo the Tai khoan san co (co o nhap email + nut Dang nhap)", !!w.document.querySelector("#accEmail") && !!w.document.querySelector("#accLogin"));
  check("D2 dang o the Tai khoan thi khong bi man mo dau chan", !w.document.querySelector("#landingScreen") && !w.document.querySelector("#landingAuth"));
}
{
  const { w } = loadWindow();
  click(w, "#landSignup");
  check("D3 nut Dang ky mo the Tai khoan san co (co nut Dang ky)", !!w.document.querySelector("#accEmail") && !!w.document.querySelector("#accSignup"));
}
{
  const { w } = loadWindow();
  click(w, "#landLogin");
  w.eval("authState.user = {email: 'a@b.c'}; render();");
  check("D4 dang nhap xong (gia lap): toi man chon ngon ngu, khong quay lai man auth", !!w.document.querySelector("#landingScreen") && !w.document.querySelector("#landingAuth"));
  click(w, "#landEn");
  check("D5 chon ngon ngu xong vao man chinh", !w.document.querySelector("#landingScreen") && qa(w, "#app .btn-primary").length === 1);
}
{
  const { w } = loadWindow();
  click(w, "#landGuest");
  click(w, "#landEn");
  const user = w.eval("typeof authState !== 'undefined' ? authState.user : null");
  const startBtn = w.document.querySelector("#entryStartBtn") || w.document.querySelector("#nextBtn");
  check("D6 khach bo qua + chon ngon ngu: hoc ngay duoc ma khong can dang nhap (chua dang nhap, co nut bat dau)", !user && !!startBtn);
  if (startBtn) startBtn.click();
  check("D7 bam nut bat dau mo duoc bai hoc dau tien ma khong hoi dang nhap", w.eval("curLesson") !== null);
}

console.log("\nTỔNG: PASS " + pass + " / FAIL " + fail);
if (fail) { console.log("FAILURES: " + failures.join(", ")); process.exit(1); }
