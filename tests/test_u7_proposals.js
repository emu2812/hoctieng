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
// SUA 07/12 v286: doi duong nap config.js/content.js tu cay cu sang cay nhap
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g;
let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);
if (!inlines.length) { console.log("FAIL: không tách được script inline"); process.exit(1); }
function openAllLazy(w, tr) {
  var guard = 0;
  if (tr === "en") {
    while (w.document.querySelector("#app [data-lazy-body]") && guard++ < 20) {
      var sec = w.document.querySelector("#app [data-lazy-body]").closest("section");
      var btn = sec && sec.querySelector("[data-chapter]");
      if (!btn) break;
      btn.click();
    }
  } else if (tr === "zh") {
    while (w.document.querySelector("#app [data-zhlazy]") && guard++ < 10) {
      var det = w.document.querySelector("#app [data-zhlazy]");
      var sum = det && det.querySelector("summary");
      if (!sum) break;
      sum.click();
      if (det.open && det.hasAttribute("data-zhlazy")) det.dispatchEvent(new w.Event("toggle"));
    }
  } else {
    while (w.document.querySelector("#app [data-lazy-stage]") && guard++ < 10) {
      var sec2 = w.document.querySelector("#app [data-lazy-stage]").closest("section");
      var btn2 = sec2 && sec2.querySelector("[data-stage-node]");
      if (!btn2) break;
      btn2.click();
    }
  }
}

function loadWindow() {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n;globalThis.U7CONTENT = CONTENT;");
  /* (dot trang mo dau 26/10) nguoi moi qua man mo dau truoc: Bo qua auth + chon Tieng Anh.
     Chi tac dung khi cua so dang o man mo dau; cua so da co tien trinh thi khong co 2 nut nay. */
  /* (v304 S1) #landGuest/#landEn da bo; onboarding moi 1 man #onbOneCard.
     Dat entry moi: da chon track + xong onboarding. */
  try { w.eval("state.trackChosen=true; state.onboardingDone=true; saveState(); render();"); } catch (e) {}
  /* v183: nguoi moi thay onboarding truoc trang chu — bam Bo qua de toi dung man nhu truoc (giu nguyen y do). */ try { var __sk183 = w.document.querySelector("#onbSkip"); if (__sk183) __sk183.click(); } catch (e) {}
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
  /* SUA 07/12 v286: 6 cau W2 chi sai o no-ans-in-why do dap an va why trich dan cung
     cum tu nhung khac kieu dau ngoac: dap an dung dau ngoac kep cong “…” trong khi
     why dung dau ngoac don '…' (read[183] q1/q2/q3, read[185] q1/q2, read[186] q2)
     — bo het dau ngoac kep/don (cong/thang) ca 2 phia truoc khi doi chieu dap an
     trong why; noi dung cum tu van phai khop nguyen ven. */
  function normQ(s) { return (s || "").replace(/[“”"‘’']/g, ""); }
  function chkQ(q, tag) {
    total++;
    const opts = q.options || q.o;
    const ans = (opts && opts[q.a] !== undefined) ? opts[q.a] : (typeof q.answer === "string" ? q.answer.split("|")[0] : (typeof q.a === "string" ? q.a : ""));
    const why = q.why || "";
    const good = why.indexOf("Ví dụ:") === 0 && why.indexOf("Vì vậy đáp án") >= 0 && why.indexOf("Cách làm:") >= 0
      && why.indexOf("→") < 0 && why.indexOf(".”.") < 0 && (!ans || normQ(why).indexOf(normQ(ans)) >= 0)
      && !!q.whyOrig && q.whyU7 === true;
    if (good) ok++; else if (bad.length < 5) bad.push(tag + " type=" + q.type + " why=" + JSON.stringify(why).slice(0, 160));
  }
  C.reading.forEach((b) => b.questions.forEach((q) => chkQ(q, "read")));
  C.listeningPlus.forEach((b) => b.questions.forEach((q) => chkQ(q, "lp")));
  /* SUA 28/10 (dot trung): pin 918 loi thoi truoc dot (lo trinh chuan them 3 bai Doc = 15 cau; do lai tren backup truoc dot cung la 933) — cap nhat ve so that: doc 618 + nghe dai 315. W2 nay da xanh nho quet U7 o dot trung. */
  check("W1 du 1884 cau Doc/Nghe (SUA 19/12 v308: 1784 -> 1884 do Đợt A them 10 bai Doc (50 cau: 1024-974) + 10 bai Nghe dai (50 cau: 860-810); SUA 14/12 v301 DU-EN-08: +3 bài đọc Band 5,0 (read:191-193) x 4 câu, 1772->1784; SUA 05/12 v284: 1686->1756 do +30 cau Doc + 40 cau Nghe dai S4; SUA 05/12 v282: 1636->1686 do V5+L4 +10 cau diagram + L1 +40 cau S1; SUA 29/11 v268 V5: 1626->1636 (+2 bo Nghe moi x 5 cau); SUA 29/11 v266: 1518->1626 do W1 +13 bai Doc x 4-5 cau + W6 +4 bai Doc van hoa x 4 cau + W1 nghe dai labelling; SUA 28/11 v265: nghe dai 640->670 do +6 bo labelling x 5 cau; SUA 31/10 dot expand15: doc 808 + nghe dai 360; SUA 31/10 dot expand18: nghe dai 360->640; SUA 31/10 dot expand19: doc 808->848 do +8 bai Doc Band 0 x 5 cau); SUA 06/12 v285: 1756->1772 do +16 cau Doc/Nghe van hoa v285-012 (4 bai Doc x 4 cau)", total === 1884, "got " + total);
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
  /* SUA v267 TRIAGE-B (A11): khoi Chao/Vi sao/FAQ (#u7Welcome/#u7WhyCard/#u7Faq)
     bo khoi trang chu; noi dung goc doi ve #guideWhy o Tro giup, giu nguyen
     (da doi chieu: #guideWhy co du 1-3-7-14-30, dang bai, chan doan, Band uoc luong). */
  check("C1 man chao khong con the Vi sao + FAQ (A11: doi ve Tro giup)", !d.querySelector("#u7Welcome") && !d.querySelector("#u7WhyCard") && !d.querySelector("#u7Faq"));
  click(w, '#appSidebarNav [data-tab="guide"]');
  /* (v304 S3) #guideWhy da gop vao #guideHow ("Cach hoc") — noi dung Vi sao/FAQ nguyen ven o day. */
  const gw = d.querySelector("#guideHow");
  check("C1b Tro giup co muc Vi sao + FAQ (#guideHow, S3 gop #guideWhy vao day)", !!gw);
  check("C2 muc Vi sao noi ro on gian cach + dang bai + chan doan (SUA 13/12 v300 N11: bo chuoi '1-3-7-14-30' o text huong dan, viet lai 'lịch ôn giãn cách')", txt(gw).indexOf("lịch ôn giãn cách") >= 0 && txt(gw).indexOf("dạng bài") >= 0 && txt(gw).indexOf("Chẩn đoán") >= 0);
  /* C3 (sua 27/10): nua "mat phi" cua C3 cu bi luat don chu 26/10 thay the —
     test_don_chu_thua A-home bat buoc man chinh KHONG con FAQ phi; hai assert
     khong the cung dung. Giua lai nua band (noi dung con nguyen). */
  check("C3 FAQ co band uoc luong (cau phi da dời khỏi màn chính theo đợt dọn chữ 26/10)", txt(gw).indexOf("Band ước lượng") >= 0);
  check("C4 muc thu/mo mac dinh thu gon, mo duoc", gw && gw.open === false);
  if (gw) { gw.open = true; check("C4b mo muc Vi sao", gw.open === true); }
  click(w, '#appSidebarNav [data-tab="home"]');
  const nextBtn = d.querySelector("#nextBtn");
  /* C5 cu: the vao hoc nam truoc the giai thich — the giai thich (#u7Welcome)
     da bo theo A11 nen chi con kiem nut bat dau van con. */
  check("C5 nut bat dau van con, the chao/giai thich da bo khoi man chinh", !!nextBtn && !d.querySelector("#u7Welcome"));
}

/* ============ Suite P: Choi thu ngay ============ */
console.log("\n== Suite P: Choi thu ngay ==");
{
  const { w } = loadWindow();
  const d = w.document;
  /* v113: nut Choi thu ngay doi khoi man chinh sang Luyen tap K0 (nut #u7PlayNowPractice) — man chinh chi giu 1 CTA. */
  click(w, '#appSidebarNav [data-tab="practice"]');
  /* SUA 13/12 v300 N4: nut Choi thu ngay o cum Giai tri (G5) bi park luc mo tab — mo het 6 cum truoc roi moi tim nut. */
  ["G1", "G2", "G3", "G4", "G5", "G6"].forEach(function (g6) { var c = d.querySelector('#app details.g1-cluster[data-g6="' + g6 + '"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } });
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
  click(w, '#appSidebarNav [data-tab="practice"]');
  w.eval("if (typeof practiceEntFlush === 'function') practiceEntFlush();"); // SUA 04/11 dot v59: tai luoi -> flush dong bo truoc khi assert
  /* SUA 13/12 v300 N4: khoi video o cum Giai tri (G5) bi park khi ve lai tab — mo het 6 cum truoc roi moi kiem P7/P8. */
  ["G1", "G2", "G3", "G4", "G5", "G6"].forEach(function (g6) { var c = d.querySelector('#app details.g1-cluster[data-g6="' + g6 + '"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } });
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
  /* SUA v267 TRIAGE-B (S-10): dai vi tri #u7Position chi hien o The gioi cap do
     + trong bai hoc; an o man chinh/Luyen tap/On tap/Ho so. V2 (Ban do) va V4
     (trong bai Doc) van kiem duong hien. */
  check("V1 man chinh khong con dong vi tri (S-10)", pos() === "", pos());
  click(w, '#appSidebarNav [data-tab="roadmap"]');
  check("V2 Ban do co dong vi tri tien do chuong (SUA 05/11 v76: dong chi con tien do, ten tab o H1 + chip)", pos().indexOf("Chương 1") >= 0 && pos().indexOf("bước") >= 0 && pos().indexOf("Bản đồ") < 0, pos());
  click(w, '#appSidebarNav [data-tab="practice"]');
  /* SUA 13/12 v300 N4: nut ky nang Doc [data-skillread] o cum Luyen nghe-noi-doc-viet (G3) bi park luc mo tab — mo het 6 cum truoc khi tim nut. */
  ["G1", "G2", "G3", "G4", "G5", "G6"].forEach(function (g6) { var c = d.querySelector('#app details.g1-cluster[data-g6="' + g6 + '"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } });
  check("V3 Luyen tap khong con dong vi tri (S-10)", pos() === "", pos());
  const sr = d.querySelector('[data-skillread="0"]');
  if (sr) { sr.click(); check("V4 bai Doc co dong vi tri Bai Doc", pos().indexOf("Bài Đọc") >= 0, pos()); }
  else check("V4 bai Doc co dong vi tri Bai Doc", false, "không thấy nút đọc 0");
  click(w, '#appSidebarNav [data-tab="roadmap"]');
  click(w, '[data-step="classroom"]');
  const nudge = d.querySelector("#nudgeModal");
  if (nudge && nudge.style.display === "flex") click(w, "#nudgeGo");
  check("V5 (v120) buoc lo trinh la the tu: dong vi tri AN; tien do o thanh tren .vk-progress 1/20 + bo dem 'Thẻ 1/20 · Bước 1/5' (v170 N4)", pos() === "" && ((txt(d.querySelector("#app")) || "").includes("Thẻ 1/21 · Bước 1/5")) /* SUA 31/12 v332: EN 1/20->1/21 do bo 24 +1 the like A12 */ && !!d.querySelector(".vk-progress") && (d.querySelector(".vk-progress") || {}).getAttribute("aria-valuenow") === "5", pos());
  click(w, '#appSidebarNav [data-tab="review"]');
  check("V6 On tap khong con dong vi tri (S-10)", pos() === "", pos());
  click(w, '#appSidebarNav [data-tab="mine"]');
  check("V7 Cua toi khong con dong vi tri (S-10)", pos() === "", pos());
}

/* ============ Suite R: ghi chu lo trinh ============ */
console.log("\n== Suite R: ghi chu lo trinh ==");
{
  const { w } = loadWindow();
  const d = w.document;
  click(w, '#appSidebarNav [data-tab="roadmap"]');
  openAllLazy(w, "en"); /* v170 N3: the ghi chu o than chuong nap luoi */
  const notes = d.querySelectorAll(".u7RoadNote");
  check("R1 du 18 the ghi chu cho 18 chuong (SUA 23/12 v315 G3-B2: 14->18 do F5b +4 chuong; SUA 20/11 v225: +1 chuong Band 8,5 moi)", notes.length === 18, "got " + notes.length);
  const first = notes[0];
  check("R2 the mac dinh thu gon", first && first.open === false);
  if (first) { first.open = true; check("R2b mo duoc the ghi chu", first.open === true); }
  check("R3 ghi chu co ly do + dang bai yeu", txt(first).indexOf("Lý do xếp chương này") >= 0 && txt(first).indexOf("Dạng bài yếu cần chú ý") >= 0);
  const soon = notes[1];
  check("R4 (dot don lon xon 25/10: cac chuong da mo) khong the ghi chu nao con ghi sap mo", [...notes].every(n => txt(n).indexOf("sắp mở") < 0));
}

console.log("\n== TỔNG U7: " + pass + " PASS / " + fail + " FAIL / " + (pass + fail) + " ==");
if (fail) { console.log("FAILURES: " + failures.join(" | ")); process.exit(1); }
