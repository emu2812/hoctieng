/* Test jsdom trang gioi thieu — 01/11/2026, DOT GIOI-THIEU:
   - Man mo dau lan dau (landingAuth) nay la trang gioi thieu day du: 4 track,
     cach hoc 3 buoc, mien phi, tu soan; van giu nguyen 3 nut loi vao cung hang,
     khong nut chinh, luong khach -> chon ngon ngu khong doi.
   - ?intro=1: nguoi cu (da chon track) thay man gioi thieu mo lai (#introPage),
     bam Vao hoc tiep thi ve man chinh, khong hien lai.
   - Nut o Cua toi mo lai trang gioi thieu; nut Dang nhap/Dang ky tu man mo lai
     toi the Tai khoan san co.
   Cach chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_intro_20261101.js
   Khong hoan doi file that. */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8"); /* (v304 A3) nap tu cay that — truoc do nap ban cu 16/11 o english-web-standalone, do nham cay v303 */
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g;
let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);
if (!inlines.length) { console.log("FAIL: không tách được script inline"); process.exit(1); }

function loadWindow(url) {
  const dom = new JSDOM(htmlSrc, { url: url || "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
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
function txt(w, sel) { const el = w.document.querySelector(sel); return el ? el.textContent : ""; }
function qa(w, sel) { return [...w.document.querySelectorAll(sel)]; }
let pass = 0, fail = 0;
const failures = [];
function check(name, cond, extra) {
  if (cond) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}

/* ============ Suite A: man mo dau lan dau nay la onboarding 1 man (v304 S1) ============
   5 man cu (auth -> chon track -> nganh -> chu de -> bat dau) gop thanh 1 man
   #onbOneCard: 4 muc (ngon ngu / nganh / chu de / cach bat dau) + nut chinh
   "Bắt đầu học". Noi dung gioi thieu day du (5 duong hoc, 3 buoc, mien phi,
   tu soan) van con nguyen trong introContentHTML — hien o man gioi thieu mo
   lai #introPage (Suite B/C), khong con tren man mo dau. */
console.log("\n== Suite A: onboarding 1 man (v304 S1) ==");
{
  const { w } = loadWindow();
  const t = txt(w, "#onbOneCard");
  check("A1 nguoi moi thay onboarding 1 man (#onbOneCard), khong con man auth/track cu", !!w.document.querySelector("#onbOneCard") && !w.document.querySelector("#landingAuth") && !w.document.querySelector("#landingScreen"));
  check("A2 onboarding noi ro 5 lua chon ngon ngu (4 track + Lop IELTS 0-3)", t.indexOf("Tiếng Anh · IELTS") >= 0 && t.indexOf("Tiếng Trung · HSK") >= 0 && t.indexOf("TOEIC") >= 0 && t.indexOf("Tiếng Hàn · TOPIK") >= 0 && t.indexOf("Lớp IELTS 0–3") >= 0);
  check("A3 onboarding hoi du 4 muc: ngon ngu, nganh, chu de, cach bat dau", t.indexOf("Bạn muốn học ngôn ngữ nào?") >= 0 && t.indexOf("Bạn học ngoại ngữ để làm gì?") >= 0 && t.indexOf("Bạn thích chủ đề nào?") >= 0 && t.indexOf("Bạn muốn bắt đầu từ đâu?") >= 0);
  const ic = w.eval("introContentHTML()");
  check("A4 noi dung gioi thieu day du van con (5 duong + 3 buoc + mien phi + tu soan, khong sao chep de that) — o man mo lai #introPage", ic.indexOf("Tiếng Anh · IELTS") >= 0 && ic.indexOf("Học lý thuyết") >= 0 && ic.indexOf("Thực hành") >= 0 && ic.indexOf("Kiểm tra") >= 0 && ic.indexOf("miễn phí") >= 0 && ic.indexOf("tự soạn") >= 0 && ic.indexOf("không sao chép đề thi thật") >= 0);
  check("A5 1 nut chinh duy nhat 'Bắt đầu học' + Dang nhap/Dang ky phu dang dimlink", qa(w, "#onbOneCard .btn-primary").length === 1 && !!w.document.querySelector("#onbOneGo") && !!w.document.querySelector("#onbOneLogin") && !!w.document.querySelector("#onbOneSignup"));
  check("A6 van ghi ro khach chi luu tren may + dang nhap sau tu Ho so cua toi", t.indexOf("chỉ lưu trên máy này") >= 0 && t.indexOf("Hồ sơ của tôi") >= 0);
  check("A7 linh vat van co tren man onboarding mo dau", !!w.document.querySelector("#onbOneCard svg.dragon") && !!w.document.querySelector("#onbOneCard svg.snake"));
}
{
  const { w } = loadWindow();
  click(w, '[data-onb1-track="en"]');
  click(w, '[data-onb-ind="y-te"]');
  click(w, '[data-onb1-start="fresh"]');
  click(w, "#onbOneGo");
  check("A8 chon du 3 muc bat buoc + bam Bat dau hoc thi het onboarding, vao bai dau (track en, onboardingDone)", !w.document.querySelector("#onbOneCard") && w.eval("state.track") === "en" && w.eval("state.onboardingDone") === true);
  w.eval("go('home')");
  check("A9 ve man chinh van dung 1 nut chinh", qa(w, "#app .btn-primary").length === 1);
}

/* ============ Suite B: ?intro=1 mo lai trang gioi thieu cho nguoi cu ============ */
console.log("\n== Suite B: ?intro=1 ==");
{
  const { w } = loadWindow("http://localhost/?intro=1");
  w.eval("state.trackChosen = true; state.track = 'en'; saveState(); render();");
  check("B1 nguoi cu mo ?intro=1 thay man gioi thieu mo lai (id introPage)", !!w.document.querySelector("#introPage"));
  const t = txt(w, "#introPage");
  check("B2 man mo lai co du noi dung gioi thieu (4 track + 3 buoc + mien phi)", t.indexOf("Tiếng Anh · IELTS") >= 0 && t.indexOf("Học lý thuyết") >= 0 && t.indexOf("miễn phí") >= 0);
  check("B3 man mo lai co nut chinh duy nhat Vao hoc tiep", qa(w, "#introPage .btn-primary").length === 1 && !!w.document.querySelector("#introEnter"));
  click(w, "#introEnter");
  check("B4 bam Vao hoc tiep thi het man gioi thieu, ve man chinh", !w.document.querySelector("#introPage") && !w.document.querySelector("#landingAuth"));
  w.eval("render();");
  check("B5 render lai trong cung phien: khong hien lai trang gioi thieu", !w.document.querySelector("#introPage"));
}
{
  const { w } = loadWindow("http://localhost/?intro=1");
  check("B6 nguoi moi mo ?intro=1 van thay man mo dau binh thuong (onboarding 1 man, khong them man mo lai)", !!w.document.querySelector("#onbOneCard") && !w.document.querySelector("#introPage"));
}
{
  const { w } = loadWindow("http://localhost/?intro=1");
  w.eval("state.trackChosen = true; state.track = 'en'; saveState(); render();");
  check("B7 man mo lai khi chua dang nhap co hang Dang nhap / Dang ky phu", !!w.document.querySelector("#introLogin") && !!w.document.querySelector("#introSignup"));
  click(w, "#introLogin");
  check("B8 nut Dang nhap tu man mo lai mo the Tai khoan san co", !!w.document.querySelector("#accEmail") && !!w.document.querySelector("#accLogin") && !w.document.querySelector("#introPage"));
  w.eval("render();");
  check("B9 tu the Tai khoan render lai khong quay ve man gioi thieu", !w.document.querySelector("#introPage"));
}

/* ============ Suite C: nut Xem lai o Cua toi ============ */
console.log("\n== Suite C: mo lai tu Cua toi ==");
{
  const { w } = loadWindow();
  w.eval("state.trackChosen = true; state.track = 'en'; saveState(); go('mine');");
  check("C1 (v267 D-D08) man Cua toi co link Xem lai trang gioi thieu (#mineIntroLink, thay nut #mineIntro)", !w.document.querySelector("#mineIntro") && !!w.document.querySelector("#mineIntroLink"));
  click(w, "#mineIntroLink");
  check("C2 bam nut thi thay man gioi thieu mo lai", !!w.document.querySelector("#introPage"));
  click(w, "#introEnter");
  check("C3 bam Vao hoc tiep thi ve lai man Cua toi, khong hien lai gioi thieu", !w.document.querySelector("#introPage") && !!w.document.querySelector("#mineIntroLink"));
}
{
  const { w } = loadWindow();
  w.eval("state.trackChosen = true; state.track = 'en'; saveState(); go('mine');");
  click(w, "#mineIntroLink");
  check("C4 tabBar an khi o man gioi thieu mo lai", w.document.body.classList.contains("landing-on"));
  click(w, "#introEnter");
  check("C5 tabBar hien lai sau khi ve hoc", !w.document.body.classList.contains("landing-on"));
}

console.log("\nTỔNG: PASS " + pass + " / FAIL " + fail);
if (fail) { console.log("FAILURES: " + failures.join(", ")); process.exit(1); }
