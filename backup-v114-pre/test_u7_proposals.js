/* Test jsdom dot U7 - 5 de xuat (25/10):
   1. Why 523 cau Doc/Nghe viet lai: vi du truoc, quy tac sau, tieng Viet don gian.
   2. Man chao (nguoi moi): the Vi sao + FAQ thu/mo, khong che nut bat dau.
   3. Nut Choi thu ngay o Luyen tap K0 (v113: doi khoi man chinh): khach van choi duoc van mau.
   4. Dong vi tri buoc/bai/chang o moi man mau.
   5. The ghi chu Lo trinh thu/mo o moi chuong.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_u7_proposals.js */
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
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n;globalThis.U7CONTENT = CONTENT;");
  /* (dot trang mo dau 26/10) nguoi moi qua man mo dau truoc: Bo qua auth + chon Tieng Anh.
     Chi tac dung khi cua so dang o man mo dau; cua so da co tien trinh thi khong co 2 nut nay. */
  try { var __lg = w.document.querySelector("#landGuest"); if (__lg) __lg.click(); var __le = w.document.querySelector("#landEn"); if (__le) __le.click(); } catch (e) {}
  return { dom, w };
}
function click(w, sel) {
  const el = w.document.querySelector(sel);
  if (!el) throw new Error("không thấy " + sel);
  el.click();
  return el;
}
function txt(el) { return el ? el.textContent : ""; }
let pass = 0, fail = 0;
const failures = [];
function check(name, cond, extra) {
  if (cond) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}

/* ============ Suite W: why 378 cau ============ */
console.log("\n== Suite W: why Doc/Nghe ==");
{
  const { w } = loadWindow();
  const C = w.U7CONTENT;
  let total = 0, ok = 0;
  const bad = [];
  function chkQ(q, tag) {
    total++;
    const opts = q.options || q.o;
    const ans = (opts && opts[q.a] !== undefined) ? opts[q.a] : (typeof q.answer === "string" ? q.answer.split("|")[0] : (typeof q.a === "string" ? q.a : ""));
    const why = q.why || "";
    const good = why.indexOf("Ví dụ:") === 0 && why.indexOf("Vì vậy đáp án") >= 0 && why.indexOf("Cách làm:") >= 0
      && why.indexOf("→") < 0 && why.indexOf(".”.") < 0 && (!ans || why.indexOf(ans) >= 0)
      && !!q.whyOrig && q.whyU7 === true;
    if (good) ok++; else if (bad.length < 5) bad.push(tag + " type=" + q.type + " why=" + JSON.stringify(why).slice(0, 160));
  }
  C.reading.forEach((b) => b.questions.forEach((q) => chkQ(q, "read")));
  C.listeningPlus.forEach((b) => b.questions.forEach((q) => chkQ(q, "lp")));
  /* SUA 28/10 (dot trung): pin 918 loi thoi truoc dot (lo trinh chuan them 3 bai Doc = 15 cau; do lai tren backup truoc dot cung la 933) — cap nhat ve so that: doc 618 + nghe dai 315. W2 nay da xanh nho quet U7 o dot trung. */
  check("W1 du 1488 cau Doc/Nghe (SUA 31/10 dot expand15: doc 808 + nghe dai 360; SUA 31/10 dot expand18: nghe dai 360->640; SUA 31/10 dot expand19: doc 808->848 do +8 bai Doc Band 0 x 5 cau)", total === 1488, "got " + total);
  check("W2 tat ca why dung dinh dang moi", ok === total, "ok " + ok + "/" + total + " :: " + bad.join(" | "));
  const mc = C.reading[0].questions[0];
  check("W3 why MC mau: vi du truoc, dap an trong vi du", mc.why.indexOf("reduces the distance food travels") >= 0 && mc.why.indexOf("Cách làm:") > mc.why.indexOf("Ví dụ:"));
  const ng = C.reading.flatMap((b) => b.questions).find((q) => (q.options || [])[q.a] === "Not Given");
  check("W4 why Not Given noi ro khong co thong tin", !!ng && ng.why.indexOf("không thấy câu nào nói tới ý này") >= 0);
  const fill = C.reading.flatMap((b) => b.questions).find((q) => q.type === "TCOMP");
  check("W5 why dien tu co dap an dung", !!fill && fill.why.indexOf(fill.answer.split("|")[0]) >= 0);
}

/* ============ Suite C: man chao ============ */
console.log("\n== Suite C: man chao ==");
{
  const { w } = loadWindow();
  const d = w.document;
  check("C1 man chao co the Vi sao + FAQ", !!d.querySelector("#u7Welcome") && !!d.querySelector("#u7WhyCard") && !!d.querySelector("#u7Faq"));
  check("C2 the Vi sao noi ro on gian cach + dang bai + chan doan", txt(d.querySelector("#u7WhyCard")).indexOf("1-3-7-14-30") >= 0 && txt(d.querySelector("#u7WhyCard")).indexOf("dạng bài") >= 0);
  /* C3 (sua 27/10): nua "mat phi" cua C3 cu bi luat don chu 26/10 thay the —
     test_don_chu_thua A-home bat buoc man chinh KHONG con FAQ phi; hai assert
     khong the cung dung. Giua lai nua band (noi dung con nguyen). */
  check("C3 FAQ co band uoc luong (cau phi da dời khỏi màn chính theo đợt dọn chữ 26/10)", txt(d.querySelector("#u7Faq")).indexOf("Band ước lượng") >= 0);
  const whyCard = d.querySelector("#u7WhyCard");
  check("C4 the thu/mo mac dinh thu gon, mo duoc", whyCard && whyCard.open === false);
  if (whyCard) { whyCard.open = true; check("C4b mo the Vi sao", whyCard.open === true); }
  const nextBtn = d.querySelector("#nextBtn");
  const welcome = d.querySelector("#u7Welcome");
  /* Đổi thứ tự theo fix audit 28/10 (hành động trước giải thích): thẻ vào học
     (chứa #nextBtn) đứng TRƯỚC thẻ giải thích #u7Welcome. */
  check("C5 nut bat dau van con, the vao hoc nam truoc the giai thich", !!nextBtn && !!welcome && (nextBtn.compareDocumentPosition(welcome) & 4) !== 0);
}

/* ============ Suite P: Choi thu ngay ============ */
console.log("\n== Suite P: Choi thu ngay ==");
{
  const { w } = loadWindow();
  const d = w.document;
  /* v113: nut Choi thu ngay doi khoi man chinh sang Luyen tap K0 (nut #u7PlayNowPractice) — man chinh chi giu 1 CTA. */
  click(w, '.tab[data-tab="practice"]');
  check("P1 Luyen tap K0 co nut Choi thu ngay", !!d.querySelector("#u7PlayNowPractice"));
  click(w, "#u7PlayNowPractice");
  check("P2 khach choi duoc van mau (co cau hoi + nut chon)", !!d.querySelector(".u7trial-opt") && txt(d.body).indexOf("Chơi thử ngay") >= 0);
  check("P3 ghi ro van thu khong luu len tai khoan", txt(d.body).indexOf("không lưu lên tài khoản") >= 0);
  const qs = w.u7TrialQs();
  check("P4 du 5 cau thu", qs.length === 5);
  for (let i = 0; i < 5; i++) {
    const q = w.u7TrialQs()[i];
    const btns = Array.from(d.querySelectorAll(".u7trial-opt"));
    const b = btns.find((x) => +x.dataset.i === q.a);
    if (!b) throw new Error("không thấy đáp án đúng câu " + i);
    b.click();
    const nx = d.querySelector("#u7trialNext");
    if (!nx) throw new Error("không thấy nút tiếp theo câu " + i);
    nx.click();
  }
  check("P5 choi het 5 cau dung thi ket qua 5/5", txt(d.body).indexOf("Kết quả chơi thử: 5/5") >= 0);
  click(w, "#u7trialHome");
  check("P6 ve man chinh sau khi choi thu", !!d.querySelector("#homeGreet"));
  click(w, '.tab[data-tab="practice"]');
  w.eval("if (typeof practiceEntFlush === 'function') practiceEntFlush();"); // SUA 04/11 dot v59: tai luoi -> flush dong bo truoc khi assert
  /* GỠ GAME 04/11 (lệnh Bùi 21:51): thẻ link sang tab Giải trí đã gỡ cùng tab;
     chơi thử ván mẫu vẫn được kiểm đầy đủ ở P1-P6; P7/P8 giờ kiểm vắng mặt. */
  check("P7 tab Luyện tập không còn thẻ link sang tab Giải trí", !d.querySelector("#entGoTabBtn") && !d.querySelector("#entGameGrid"));
  check("P8 tab Luyện tập vẫn còn khối video (video không phải game, giữ lại)", !!d.querySelector("#entVideoBlock"));
}

/* ============ Suite V: dong vi tri ============ */
console.log("\n== Suite V: dong vi tri ==");
{
  const { w } = loadWindow();
  const d = w.document;
  function pos() { return txt(d.querySelector("#u7Position")); }
  check("V1 man chinh co dong vi tri chuong + buoc (track Anh: Chuong 1) (SUA 05/11 v76: bo tien to 'Vi tri: ')", pos().indexOf("Chương 1") === 0 && pos().indexOf("bước") >= 0, pos());
  click(w, '.tab[data-tab="roadmap"]');
  check("V2 Ban do co dong vi tri tien do chuong (SUA 05/11 v76: dong chi con tien do, ten tab o H1 + chip)", pos().indexOf("Chương 1") >= 0 && pos().indexOf("bước") >= 0 && pos().indexOf("Bản đồ") < 0, pos());
  click(w, '.tab[data-tab="practice"]');
  check("V3 Luyen tap co dong vi tri tien do chuong (SUA 05/11 v76: dong chi con tien do, ten tab o H1 + chip)", pos().indexOf("Chương 1") >= 0 && pos().indexOf("bước") >= 0 && pos().indexOf("Luyện tập") < 0, pos());
  const sr = d.querySelector('[data-skillread="0"]');
  if (sr) { sr.click(); check("V4 bai Doc co dong vi tri Bai Doc", pos().indexOf("Bài Đọc") >= 0, pos()); }
  else check("V4 bai Doc co dong vi tri Bai Doc", false, "không thấy nút đọc 0");
  click(w, '.tab[data-tab="roadmap"]');
  click(w, '[data-step="classroom"]');
  const nudge = d.querySelector("#nudgeModal");
  if (nudge && nudge.style.display === "flex") click(w, "#nudgeGo");
  check("V5 buoc lo trinh co dong vi tri Buoc 1/", pos().indexOf("Bước 1/") >= 0, pos());
  click(w, '.tab[data-tab="review"]');
  check("V6 On tap co dong vi tri tien do chuong (SUA 05/11 v76: dong chi con tien do, ten tab o H1 + chip)", pos().indexOf("Chương 1") >= 0 && pos().indexOf("bước") >= 0 && pos().indexOf("Ôn tập") < 0, pos());
  click(w, '.tab[data-tab="mine"]');
  check("V7 Cua toi co dong vi tri tien do chuong (SUA 05/11 v76: dong chi con tien do, ten tab o H1 + chip)", pos().indexOf("Chương 1") >= 0 && pos().indexOf("bước") >= 0 && pos().indexOf("Của tôi") < 0, pos());
}

/* ============ Suite R: ghi chu lo trinh ============ */
console.log("\n== Suite R: ghi chu lo trinh ==");
{
  const { w } = loadWindow();
  const d = w.document;
  click(w, '.tab[data-tab="roadmap"]');
  const notes = d.querySelectorAll(".u7RoadNote");
  check("R1 du 13 the ghi chu cho 13 chuong", notes.length === 13, "got " + notes.length);
  const first = notes[0];
  check("R2 the mac dinh thu gon", first && first.open === false);
  if (first) { first.open = true; check("R2b mo duoc the ghi chu", first.open === true); }
  check("R3 ghi chu co ly do + dang bai yeu", txt(first).indexOf("Lý do xếp chương này") >= 0 && txt(first).indexOf("Dạng bài yếu cần chú ý") >= 0);
  const soon = notes[1];
  check("R4 (dot don lon xon 25/10: cac chuong da mo) khong the ghi chu nao con ghi sap mo", [...notes].every(n => txt(n).indexOf("sắp mở") < 0));
}

console.log("\n== TỔNG U7: " + pass + " PASS / " + fail + " FAIL / " + (pass + fail) + " ==");
if (fail) { console.log("FAILURES: " + failures.join(" | ")); process.exit(1); }
