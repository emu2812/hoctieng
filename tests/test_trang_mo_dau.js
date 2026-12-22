/* Test jsdom trang mo dau (landing/first screen) — v313 QT-49: WIZARD 3 MAN.
   TRUOC v313 (v304 S1): 1 man duy nhat #onbOneCard — 4 nhom (ngon ngu /
   nganh / chu de / bat dau tu dau) + hang auth + nut "Bắt đầu học →".
   SAU v313: wizard 1 cau/man — man 1 chi chon ngon ngu (5 vien + nut chinh
   "Tiếp tục →" + "Để sau" = 7); man 2 cach bat dau; man 3 khach/dang nhap
   (Dang nhap/Dang ky o man cuoi); nganh/so thich KHONG o wizard nua (goi y
   1 lan sau bai hoc dau tien). Nut chinh LUON bam duoc; thieu lua chon thi
   bao ro o #onbOneHint, khong im lang, khong cho di tiep.
   Cach chay: PROBE_BASE=.../dryrun-S1 NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_trang_mo_dau.js
   (mac dinh PROBE_BASE = cay that ~/workspace/ielts-rebuild).
   Khong hoan doi file that. */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = process.env.PROBE_BASE || "/home/hatch/workspace/ielts-rebuild";
const htmlSrc = fs.readFileSync(BASE + "/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/content-new.js", "utf8");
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
  w.eval("render();");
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
/* Hoan thanh wizard 3 man (v313): chon track -> Tiep tuc (man 2) -> chon cach
   bat dau -> Tiep tuc (man 3) -> Hoc ngay voi tu cach khach -> bai dau. */
function completeOne(w, track, start) {
  click(w, '[data-onb1-track="' + track + '"]');
  click(w, "#onbOneGo");
  click(w, '[data-onb1-start="' + start + '"]');
  click(w, "#onbOneGo");
  click(w, "#onbOneGo");
}

/* ============ Suite A: man dau la onboarding 1 man duy nhat ============ */
console.log("\n== Suite A: man onboarding 1 man ==");
{
  const { w } = loadWindow();
  check("A1 nguoi moi thay dung 1 man onboarding, khong con man auth/chon ngon ngu rieng", !!w.document.querySelector("#onbOneCard") && !w.document.querySelector("#landingAuth") && !w.document.querySelector("#landingScreen"));
  check("A2 man 1 wizard: 1 cau (chon ngon ngu) + 5 vien + 0 nganh + 0 chu de = 7 dieu khien", qa(w, "#onbOneCard [data-onb1-track]").length === 5 && qa(w, "#onbOneCard [data-onb-ind]").length === 0 && qa(w, "#onbOneCard [data-onb-int]").length === 0 && qa(w, "#onbOneCard [data-onb1-track]").length + (w.document.querySelector("#onbOneGo") ? 1 : 0) + (w.document.querySelector("#onbOneSkip") ? 1 : 0) === 7 && txt(w, "#onbOneCard").indexOf("Bạn muốn học ngôn ngữ nào?") >= 0);
  check("A3 man 1 chua co lua chon bat dau (moi man 1 cau) + nhac chon ngon ngu truoc", qa(w, "#onbOneCard [data-onb1-start]").length === 0 && txt(w, "#onbOneCard").indexOf("Chọn 1 ngôn ngữ") >= 0);
  check("A4 nut chinh 'Tiếp tục →' co san, LUON bam duoc (khong disabled)", !!w.document.querySelector("#onbOneGo") && w.document.querySelector("#onbOneGo").disabled === false && txt(w, "#onbOneGo").indexOf("Tiếp tục") >= 0);
  check("A5 man 1 khong co Dang nhap/Dang ky (chi o man cuoi wizard)", !w.document.querySelector("#onbOneLogin") && !w.document.querySelector("#onbOneSignup"));
  check("A6 linh vat 2812 co tren man onboarding", !!w.document.querySelector("#onbOneCard .mascots"));
  check("A7 man onboarding co dung 1 nut chinh", qa(w, "#onbOneCard .btn-primary").length === 1);
  check("A8 tabBar an khi o man mo dau", w.document.body.classList.contains("landing-on"));
  check("A9 khong co chu 'Tôi không biết' tren man mo dau", txt(w, "#onbOneCard").indexOf("Tôi không biết") < 0);
  check("A10 man mo dau (chua chon track) CO link 'Để sau' (SUA v311 ONB-1, Linh 08:47 21/12: hien LUON, khong dieu kien trackChosen — bo qua an toan qua onbFinish(true) dat onboardingDone=true nen khong vong lap)", !!w.document.querySelector("#onbOneSkip") && txt(w, "#onbOneSkip") === "Để sau" && (w.document.querySelector("#onbOneSkip").className || "").indexOf("dimlink") >= 0);
}

/* ============ Suite B: bao ro khi thieu + hoan thanh 1 man ============ */
console.log("\n== Suite B: bao ro khi thieu + hoan thanh ==");
{
  const { w } = loadWindow();
  click(w, "#onbOneGo");
  check("B1 bam nut chinh khi chua chon gi: bao ro thieu ngon ngu, khong di tiep, khong doi state", txt(w, "#onbOneHint").indexOf("ngôn ngữ") >= 0 && !!w.document.querySelector("#onbOneCard") && w.eval("state.trackChosen") === false && w.eval("curLesson") === null);
  click(w, '[data-onb1-track="en"]');
  click(w, "#onbOneGo");
  check("B2 chon Tieng Anh + Tiep tuc: sang man 2, hien 3 lua chon bat dau", qa(w, "#onbOneCard [data-onb1-start]").length === 3 && txt(w, "#onbOneCard").indexOf("Bạn muốn bắt đầu từ đâu?") >= 0);
  click(w, "#onbOneGo");
  check("B3 man 2 chua chon cach bat dau: bao ro thieu cach bat dau, van o wizard", txt(w, "#onbOneHint").indexOf("cách bắt đầu") >= 0 && !!w.document.querySelector("#onbOneCard"));
  click(w, '[data-onb1-start="fresh"]');
  click(w, "#onbOneGo");
  check("B3b man 3: co Dang nhap/Dang ky + ghi ro khach chi luu tren may + dang nhap sau o Ho so", !!w.document.querySelector("#onbOneLogin") && !!w.document.querySelector("#onbOneSignup") && txt(w, "#onbOneCard").indexOf("chỉ lưu trên máy này") >= 0 && txt(w, "#onbOneCard").indexOf("Hồ sơ của tôi") >= 0);
  click(w, "#onbOneGo");
  check("B4 chon du (EN + hoc tu dau, khach): vao bai hoc dau, luu dung state, profile nganh null", w.eval("state.track") === "en" && w.eval("state.trackChosen") === true && w.eval("state.onboardingDone") === true && w.eval("state.onboardingProfile && state.onboardingProfile.industry") === null && w.eval("curLesson") !== null);
  check("B5 render lai trong cung phien: khong hien lai man onboarding, ve hero trang chu (fresh da dat entrySkipped nen khong con #entryWelcome)", (function () { w.eval("curLesson=null; go('home');"); return !w.document.querySelector("#onbOneCard") && !!w.document.querySelector("#nextCard"); })());
  check("B6 sau onboarding, trang chu co dung 1 nut chinh", qa(w, "#app .btn-primary").length === 1);
  check("B7 tabBar hien lai sau khi xong onboarding", !w.document.body.classList.contains("landing-on"));
}
{
  const { w } = loadWindow();
  completeOne(w, "en", "four");
  check("B8 EN + kiem tra 4 ky nang: mo bai entryFour", w.eval("curLesson && curLesson.type") === "entryFour");
}
{
  const { w } = loadWindow();
  completeOne(w, "en", "quick");
  check("B9 EN + kiem tra nhanh: mo bai entryPlace", w.eval("curLesson && curLesson.type") === "entryPlace");
}
{
  const { w } = loadWindow();
  completeOne(w, "zh", "fresh");
  check("B10 ZH + hoc tu dau: mo bai Pinyin dau (zhPh idx 0)", w.eval("curLesson && curLesson.type") === "zhPh" && w.eval("curLesson && curLesson.idx") === 0);
}
{
  const { w } = loadWindow();
  /* SUA v311 ONB-1 (Linh 08:47 21/12): nut "De sau" hien LUON, ke ca chua chon track — gia lap phien cu (trackChosen) chua xong onboarding van thay link bo qua nhu may moi. */
  w.eval("state.trackChosen = true; state.track = 'en'; saveState(); render();");
  check("B11 nguoi da chon track nhung chua xong onboarding: man 1 man CO link 'Để sau'", !!w.document.querySelector("#onbOneCard") && !!w.document.querySelector("#onbOneSkip"));
  click(w, "#onbOneSkip");
  check("B12 bam 'Để sau': vao the CHAO BAN MOI, onboardingDone=true, profile null", !!w.document.querySelector("#entryWelcome") && !w.document.querySelector("#onbOneCard") && w.eval("state.onboardingDone") === true && w.eval("state.onboardingProfile") === null);
}

/* ============ Suite C: quy tac khong hien lai ============ */
console.log("\n== Suite C: khong hien lai ==");
{
  const { w } = loadWindow();
  w.eval("state.trackChosen = true; state.onboardingDone = true; saveState(); render();");
  check("C1 nguoi da chon track va da xong onboarding thi khong thay man mo dau nao", !w.document.querySelector("#onbOneCard") && !w.document.querySelector("#landingScreen") && !w.document.querySelector("#landingAuth"));
}
{
  const { w } = loadWindow();
  w.eval("state.entryPlaced = {band: 'Band 5,0'}; saveState(); render();");
  check("C2 nguoi cu co tien trinh (chua tung qua trang mo dau) thi khong thay man mo dau", !w.document.querySelector("#onbOneCard") && !w.document.querySelector("#landingScreen") && !w.document.querySelector("#landingAuth"));
}
{
  const { w } = loadWindow();
  w.eval("state.zhDone = {'zhPh:0': true}; state.xp = 1; saveState(); render();");
  check("C3 nguoi cu chi hoc track Trung (co tien trinh + XP) thi khong thay man mo dau", !w.document.querySelector("#onbOneCard") && !w.document.querySelector("#landingScreen") && !w.document.querySelector("#landingAuth"));
}
{
  const { w } = loadWindow();
  w.eval("state.authSkipped = true; saveState(); render();");
  check("C4 nguoi da bo qua nhung chua chon ngon ngu: lan sau chi hien man onboarding 1 man, khong hoi dang nhap lai", !!w.document.querySelector("#onbOneCard") && !w.document.querySelector("#landingAuth"));
}
{
  const { w } = loadWindow();
  w.eval("authState.user = {email: 'a@b.c'}; render();");
  check("C5 nguoi da dang nhap nhung chua chon track: chi hien man onboarding 1 man, khong hien man auth", !!w.document.querySelector("#onbOneCard") && !w.document.querySelector("#landingAuth"));
}
{
  const { w } = loadWindow();
  w.eval("state.trackChosen = true; state.onboardingDone = true; saveState(); render();");
  click(w, '[data-track-switch="zh"]');
  check("C6 bo chuyen track tren man chinh van doi duoc + giu trackChosen", w.eval("state.track") === "zh" && w.eval("state.trackChosen") === true);
  check("C7 doi track xong khong quay lai man mo dau", !w.document.querySelector("#onbOneCard") && !w.document.querySelector("#landingScreen") && !w.document.querySelector("#landingAuth"));
}

/* ============ Suite D: Dang nhap/Dang ky toi dung man auth + hoc ngay voi tu cach khach ============ */
console.log("\n== Suite D: dang nhap + hoc khach ==");
/* v313: Dang nhap/Dang ky o man 3 wizard — di het man 1 + man 2 truoc khi bam. */
function toStep3(w, track, start) {
  click(w, '[data-onb1-track="' + (track || "en") + '"]');
  click(w, "#onbOneGo");
  click(w, '[data-onb1-start="' + (start || "fresh") + '"]');
  click(w, "#onbOneGo");
}
{
  const { w } = loadWindow();
  toStep3(w, "en", "fresh");
  click(w, "#onbOneLogin");
  check("D1 nut Dang nhap (man 3) mo the Tai khoan san co (co o nhap email + nut Dang nhap)", !!w.document.querySelector("#accEmail") && !!w.document.querySelector("#accLogin"));
  check("D2 dang o the Tai khoan thi khong bi man mo dau chan", !w.document.querySelector("#onbOneCard") && !w.document.querySelector("#landingAuth"));
}
{
  const { w } = loadWindow();
  toStep3(w, "en", "fresh");
  click(w, "#onbOneSignup");
  check("D3 nut Dang ky (man 3) mo the Tai khoan san co (co nut Dang ky)", !!w.document.querySelector("#accEmail") && !!w.document.querySelector("#accSignup"));
}
{
  const { w } = loadWindow();
  toStep3(w, "en", "fresh");
  click(w, "#onbOneLogin");
  w.eval("authState.user = {email: 'a@b.c'}; render();");
  w.eval("go('home');");
  check("D4 dang nhap xong (gia lap): ve man chinh thi wizard hien lai o man 3, khong quay lai man auth", !!w.document.querySelector("#onbOneCard") && !w.document.querySelector("#landingAuth") && !w.document.querySelector("#onbOneLogin"));
  click(w, "#onbOneGo");
  check("D5 chon du xong vao bai hoc dau, het man onboarding", w.eval("curLesson") !== null && !w.document.querySelector("#onbOneCard"));
}
{
  const { w } = loadWindow();
  completeOne(w, "en", "fresh");
  const user = w.eval("typeof authState !== 'undefined' ? authState.user : null");
  check("D6 khach hoan thanh 1 man: hoc ngay duoc ma khong can dang nhap (chua dang nhap, bai hoc dau da mo)", !user && w.eval("curLesson") !== null);
}
{
  const { w } = loadWindow();
  w.eval("state.trackChosen = true; state.track = 'en'; saveState(); render();");
  click(w, "#onbOneSkip");
  const startBtn = w.document.querySelector("#entryWelcome .btn-primary");
  check("D7 khach bo qua (De sau): the CHAO BAN MOI co nut chinh 'Học tiếp: ...'", !!startBtn && txt(w, "#entryWelcome .btn-primary").indexOf("Học tiếp: ") === 0);
  if (startBtn) startBtn.click();
  check("D8 bam nut chinh o the chao mo duoc bai hoc dau tien ma khong hoi dang nhap", w.eval("curLesson") !== null && !w.eval("authState.user"));
}

console.log("\nTỔNG: PASS " + pass + " / FAIL " + fail);
if (failures.length) console.log("FAILURES: " + failures.join(" | "));
process.exit(fail ? 1 : 0);
