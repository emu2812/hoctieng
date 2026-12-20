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
const configSrc = fs.readFileSync(BASE + "/english-web-standalone/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/english-web-standalone/content.js", "utf8");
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

/* ============ Suite A: man mo dau lan dau nay la trang gioi thieu day du ============ */
console.log("\n== Suite A: intro tren man mo dau ==");
{
  const { w } = loadWindow();
  const t = txt(w, "#landingAuth");
  check("A1 nguoi moi van thay man auth truoc (id landingAuth), chua thay man chon ngon ngu", !!w.document.querySelector("#landingAuth") && !w.document.querySelector("#landingScreen"));
  check("A2 gioi thieu noi ro 4 con duong hoc", t.indexOf("Tiếng Anh · IELTS") >= 0 && t.indexOf("Tiếng Trung · HSK") >= 0 && t.indexOf("TOEIC") >= 0 && t.indexOf("Tiếng Hàn · TOPIK") >= 0);
  check("A3 gioi thieu noi ro cach hoc 3 buoc Ly thuyet -> Thuc hanh -> Kiem tra", t.indexOf("Học lý thuyết") >= 0 && t.indexOf("Thực hành") >= 0 && t.indexOf("Kiểm tra") >= 0);
  check("A4 gioi thieu noi ro mien phi + tu soan, khong sao chep de that", t.indexOf("miễn phí") >= 0 && t.indexOf("tự soạn") >= 0 && t.indexOf("không sao chép đề thi thật") >= 0);
  check("A5 van du 3 nut loi vao cung 1 hang, khong nut chinh", !!w.document.querySelector("#landLogin") && !!w.document.querySelector("#landSignup") && !!w.document.querySelector("#landGuest")
    && (() => { const g = w.document.querySelector("#landGuest"); const row = g && g.closest(".row"); return !!row && !!row.querySelector("#landLogin") && !!row.querySelector("#landSignup"); })()
    && qa(w, "#landingAuth .btn-primary").length === 0);
  check("A6 van ghi ro khach chi luu tren may + dang nhap sau tu Cua toi", t.indexOf("chỉ lưu trên máy này") >= 0 && t.indexOf("Của tôi") >= 0);
  check("A7 linh vat van co tren man gioi thieu mo dau", !!w.document.querySelector("#landingAuth .mascots"));
}
{
  const { w } = loadWindow();
  click(w, "#landGuest");
  check("A8 bam Bo qua van toi man chon ngon ngu, luong cu khong doi", !!w.document.querySelector("#landingScreen") && !w.document.querySelector("#landingAuth") && w.eval("state.authSkipped") === true);
  click(w, "#landEn");
  check("A9 chon ngon ngu xong van vao man chinh, dung 1 nut chinh", !w.document.querySelector("#landingScreen") && qa(w, "#app .btn-primary").length === 1);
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
  check("B6 nguoi moi mo ?intro=1 van thay man mo dau binh thuong (khong them man mo lai)", !!w.document.querySelector("#landingAuth") && !w.document.querySelector("#introPage"));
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
  check("C1 man Cua toi co nut Xem lai trang gioi thieu", !!w.document.querySelector("#mineIntro"));
  click(w, "#mineIntro");
  check("C2 bam nut thi thay man gioi thieu mo lai", !!w.document.querySelector("#introPage"));
  click(w, "#introEnter");
  check("C3 bam Vao hoc tiep thi ve lai man Cua toi, khong hien lai gioi thieu", !w.document.querySelector("#introPage") && !!w.document.querySelector("#mineIntro"));
}
{
  const { w } = loadWindow();
  w.eval("state.trackChosen = true; state.track = 'en'; saveState(); go('mine');");
  click(w, "#mineIntro");
  check("C4 tabBar an khi o man gioi thieu mo lai", w.document.body.classList.contains("landing-on"));
  click(w, "#introEnter");
  check("C5 tabBar hien lai sau khi ve hoc", !w.document.body.classList.contains("landing-on"));
}

console.log("\nTỔNG: PASS " + pass + " / FAIL " + fail);
if (fail) { console.log("FAILURES: " + failures.join(", ")); process.exit(1); }
