// Test jsdom dot NOI DUNG MOI THEO NGHIEN CUU SACH - 25/10/2026
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_content_books.js
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }
function txt(w, sel) { const el = w.document.querySelector(sel); return (el && el.textContent || "").replace(/\s+/g, " "); }
function appTxt(w) { return txt(w, "#app"); }


function openAllLazy(w, tr) {
  /* v170 N3: ban do nap luoi — mo het than chuong/chang chua nap truoc khi dem.
     EN: bam nut [data-chapter] cua section chua [data-lazy-body];
     ZH: bam summary cua details[data-zhlazy]; TC/TP: bam nut [data-stage-node]
     cua section chua [data-lazy-stage]. Nap dong bo ngay khi bam. */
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

function loadWindow(seed) {
  const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", seed || JSON.stringify({ xp: 0, hard: {}, progress: {}, cards: {}, checkin: {}, studyLog: {}, savedWords: {}, goal: 30, pos: {}, skipped: [], phDone: {}, testDone: false, xpClaimed: {}, migrated: false }));
  class FakeSR { constructor() { this.started = false; } start() { this.started = true; } stop() {} }
  w.SpeechRecognition = FakeSR; w.webkitSpeechRecognition = FakeSR;
  class FakeUtterance { constructor(text) { this.text = text; } }
  w.SpeechSynthesisUtterance = FakeUtterance;
  w.speechSynthesis = { speak: () => {}, cancel: () => {}, getVoices: () => [] };
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "Hi" }) });
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const contentJs = fs.readFileSync(path.join(DIR, "..", "ielts-rebuild", "content.js"), "utf8");
  const contentNew = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
  const configJs = fs.readFileSync(path.join(DIR, "..", "ielts-rebuild", "config.js"), "utf8");
  w.eval(configJs + "\n" + contentJs + "\n" + contentNew + "\n" + inlines);
  w.__supabaseReady = Promise.resolve(null);
  /* (v304 S1) #landGuest/#landEn da bo; onboarding moi 1 man #onbOneCard.
     Dat entry moi: da chon track + xong onboarding. */
  try { w.eval("state.trackChosen=true; state.onboardingDone=true; saveState(); render();"); } catch (e) {}
  return w;
}
function click(w, sel) { const el = w.document.querySelector(sel); if (!el) throw new Error("không thấy " + sel); el.click(); return el; }
function saved(w) { return JSON.parse(w.localStorage.getItem("ielts_rebuild_v1") || "{}"); }
function quizOpt(w, i) { const el = w.document.querySelector('#quizBox .q-opt[data-i="' + i + '"]'); if (!el) throw new Error("không thấy đáp án " + i); el.click(); } /* v169 (a): quizOpt nay hieu i la chi so goc (data-i), khong phai vi tri DOM — vi tri hien thi nay da xao tron */
function countOcc(w, sel, needle) { const el = w.document.querySelector(sel); if (!el) return 0; return (el.textContent.match(new RegExp(needle, "g")) || []).length; }

// ---- Suite A: du lieu du 4 nhom, gan dung chang ----
console.log("\n== A: du lieu 4 nhom ==");
{
  const w = loadWindow();
  const bands = w.eval("RB_CHAPTER_MAP.map(function(c){return c.band;})");
  const errs = w.eval("BK_VIET_ERRORS"), life = w.eval("BK_LIFE"), tone = w.eval("BK_TONE"), fmt = w.eval("BK_FORMAT");
  check("A1 du 12 loi nguoi Viet", errs.length === 12, "found " + errs.length);
  check("A2 moi loi co wrong khac right, co rule, co dist", errs.every(function (e) { return e.wrong && e.right && e.wrong !== e.right && e.rule && e.rule.length > 20 && e.dist; }));
  check("A3 moi loi gan dung chang trong ban do 13 chang", errs.every(function (e) { return bands.indexOf(e.band) >= 0; }), errs.map(function (e) { return e.band; }).join(","));
  check("A4 loi chi tu Band 0 toi Band 6,5 (khong co 7,0/7,5+)", errs.every(function (e) { return ["Band 0", "Band 2,0", "Band 2,5", "Band 3,0", "Band 3,5", "Band 4,0", "Band 4,5", "Band 5,0", "Band 6,0", "Band 6,5"].indexOf(e.band) >= 0; }));
  check("A5 du 8 bai doi song, du 4 boi canh", life.length === 8 && ["Chợ", "Trường học", "Bệnh viện", "Gia đình"].every(function (s) { return life.some(function (it) { return it.scene === s; }); }));
  check("A6 moi bai doi song gan dung chang, du 4 ky nang", life.every(function (it) { return bands.indexOf(it.band) >= 0; }) && ["Đọc", "Nghe", "Nói", "Viết"].every(function (sk) { return life.some(function (it) { return it.skill === sk; }); }));
  check("A7 du 6 muc sac thai, khong muc nao mang nhan chang thap", tone.length === 6 && tone.every(function (t) { return !t.band || t.band === "Band 7,5+"; }));
  check("A8 du 6 dong doi chieu format, moi dong co old + now", fmt.length === 6 && fmt.every(function (f) { return f.old && f.now; }));
}

// ---- Suite B: tab Luyen tap co du nut + the format ----
console.log("\n== B: tab Luyen tap ==");
{
  const w = loadWindow();
  click(w, '#appSidebarNav [data-tab="practice"]');
  /* SUA 13/12 v300 N4: cum Luyen tap bi park luc mo tab — mo het 6 cum truoc roi moi dem nut/doc nhan ben trong. */
  ["G1","G2","G3","G4","G5"] /* (v304 S2) G6 da bo */.forEach(function(g6){ var c = w.document.querySelector('#app details.g1-cluster[data-g6="'+g6+'"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } });
  /* v113 T9: hop Sach tach theo ky nang vao cum K — ruot sach con nguyen, chi
     doi nha: Loi Viet -> K2, Vi du doi song -> K3/K4/K5/K6 theo ky nang,
     Sac thai -> K6, Format -> K7. */
  check("B1 loi Viet (12 nut) o muc Viet G3 #practiceGrpWrite (v304 S2: details loi Viet doi vao ky nang Viet; 'On diem yeu' da doi sang tab On tap #s2WeakRow; v267 WB T2: doi khoi G2 Ngu phap)", w.document.querySelectorAll("#practiceGrpWrite [data-bkerr]").length === 12, "found " + w.document.querySelectorAll("#practiceGrpWrite [data-bkerr]").length);
  check("B1b loi Viet KHONG con trong nhom G2 Ngu phap (v267 WB T2)", w.document.querySelectorAll("#practiceG2 [data-bkerr]").length === 0, "found " + w.document.querySelectorAll("#practiceG2 [data-bkerr]").length);
  check("B2 du 12 nut loi", w.document.querySelectorAll("[data-bkerr]").length === 12, "found " + w.document.querySelectorAll("[data-bkerr]").length);
  check("B3 du 8 nut doi song", w.document.querySelectorAll("[data-bklife]").length === 8, "found " + w.document.querySelectorAll("[data-bklife]").length);
  check("B4 du 6 nut sac thai", w.document.querySelectorAll("[data-bktone]").length === 6, "found " + w.document.querySelectorAll("[data-bktone]").length);
  check("B5 tat ca nut sac thai nam trong nhom G3 Viet", [...w.document.querySelectorAll("[data-bktone]")].every(function (b) { return b.closest("#practiceG3"); }));
  check("B6 nhom G3 ghi ro sac thai chi chang 7,5+", txt(w, "#practiceG3").includes("chỉ chặng 7,5+"));
  check("B7 G2 giu nhan chang theo sach (Band 0 · … loi)", txt(w, "#practiceG2").includes("Band 0") && txt(w, "#practiceG2").includes("lỗi"));
  /* (v304 S3) Format thi doi khoi G4 Luyen tap sang trang Chuan tham chieu #stdFormat (6 .qblock);
     G4 chi con 1 .qblock ghi chu "Thi thử đúng format". Sang trang Chuan tham chieu de kiem B8/B10. */
  click(w, '#appSidebarNav [data-tab="guide"]');
  click(w, "#guideStandardsLink");
  check("B8 du 29 dong format hien tai o trang Chuan tham chieu #stdFormat (4 track x 6 dong + 5 dong GT; SUA 19/12 v308: 6->24 do A3 them Format HSK/TOEIC/TOPIK; v304 S3: doi khoi G4; SUA W1-D U9: +5 khoi BK_FORMAT_GT — 24->29)", countOcc(w, "#stdFormat", "Format hiện tại") === 29, "found " + countOcc(w, "#stdFormat", "Format hiện tại"));
  check("B10 the format o trang Chuan tham chieu co so lieu that 40 cau / 60 phut / 250 tu / 11-14 phut", txt(w, "#stdFormat").includes("40 câu") && txt(w, "#stdFormat").includes("60 phút") && txt(w, "#stdFormat").includes("250 từ") && txt(w, "#stdFormat").includes("11-14 phút"));
}
{
  /* B9 (sua 27/10, tien le G4e): ghi chu nguon nghien cuu chuan 23/10 da dời
     khoi the luyen tap ve muc "Nguon noi dung" trong Cai dat theo luat Bui
     11:17 26/10 (gom moi ghi chu nguon ve mot muc rieng) — noi dung con
     nguyen, chi doi cho; kiem tra o cho moi tren cua so rieng de khong pha
     luong tab cua suite B. */
  const w2 = loadWindow();
  click(w2, '#appSidebarNav [data-tab="guide"]');
  click(w2, "#guideStandardsLink");
  check("B9 the format ghi ro nguon nghien cuu chuan 23/10 (v304 S3: o trang Chuan tham chieu muc Ky thi #stdExams; SUA 13/12 v300 N6: doi khoi Ho so #mineGrpSources; noi dung con nguyen)", txt(w2, "#stdExams").includes("nghiên cứu chuẩn IELTS chính thống 23/10"));
}

// ---- Suite C: bai loi - xem cap truoc, quiz sau, xong ghi skillDone ----
console.log("\n== C: bai loi ==");
{
  const w = loadWindow();
  click(w, '#appSidebarNav [data-tab="practice"]');
  /* SUA 13/12 v300 N4: cum Luyen tap bi park luc mo tab — mo het 6 cum truoc roi moi bam nut ben trong. */
  ["G1","G2","G3","G4","G5"] /* (v304 S2) G6 da bo */.forEach(function(g6){ var c = w.document.querySelector('#app details.g1-cluster[data-g6="'+g6+'"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } });
  click(w, '[data-bkerr="2"]');
  check("C1 man loi hien ca cau sai lan cau dung", appTxt(w).includes("He go to school every day.") && appTxt(w).includes("He goes to school every day."));
  check("C2 man loi hien quy tac sau vi du", appTxt(w).includes("ngôi thứ ba số ít") || appTxt(w).includes("thêm -s"));
  click(w, "#bkErrStart");
  check("C3 quiz loi hoi chon cau dung", appTxt(w).includes("Chọn câu đúng:"));
  quizOpt(w, 0);
  check("C4 chon dung hien 'Dung roi!'", txt(w, "#quizWhy").includes("Đúng rồi!"));
  click(w, "#quizNext");
  check("C5 xong bai loi hien tong ket", appTxt(w).includes("Hoàn thành bài luyện!"));
  check("C6 skillDone bkErr:2 da ghi", !!(saved(w).skillDone && saved(w).skillDone["bkErr:2"]));
}

// ---- Suite D: bai doi song Doc - doan + quiz 2 cau ----
console.log("\n== D: bai doi song Doc ==");
{
  const w = loadWindow();
  click(w, '#appSidebarNav [data-tab="practice"]');
  /* SUA 13/12 v300 N4: cum Luyen tap bi park luc mo tab — mo het 6 cum truoc roi moi bam nut ben trong. */
  ["G1","G2","G3","G4","G5"] /* (v304 S2) G6 da bo */.forEach(function(g6){ var c = w.document.querySelector('#app details.g1-cluster[data-g6="'+g6+'"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } });
  click(w, '[data-bklife="0"]');
  check("D1 man doi song hien doan + nghia Viet", appTxt(w).includes("How much are these oranges?") && appTxt(w).includes("30.000 đồng"));
  click(w, "#bkLifeStart");
  quizOpt(w, 1);
  check("D2 cau 1 doi song chon dung", txt(w, "#quizWhy").includes("Đúng rồi!"));
  click(w, "#quizNext");
  quizOpt(w, 1);
  click(w, "#quizNext");
  check("D3 xong bai doi song ghi skillDone", !!(saved(w).skillDone && saved(w).skillDone["bkLife:0"]));
}

// ---- Suite E: bai doi song Noi - de + dan y + bai mau + nut ghi nhan ----
console.log("\n== E: bai doi song Noi ==");
{
  const w = loadWindow();
  click(w, '#appSidebarNav [data-tab="practice"]');
  /* SUA 13/12 v300 N4: cum Luyen tap bi park luc mo tab — mo het 6 cum truoc roi moi bam nut ben trong. */
  ["G1","G2","G3","G4","G5"] /* (v304 S2) G6 da bo */.forEach(function(g6){ var c = w.document.querySelector('#app details.g1-cluster[data-g6="'+g6+'"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } });
  click(w, '[data-bklife="5"]');
  check("E1 man noi hien de + dan y", appTxt(w).includes("cuối tuần") && appTxt(w).includes("Dàn ý gợi ý"));
  check("E2 man noi ghi ro tu luyen, khong cham diem", appTxt(w).includes("không chấm điểm"));
  check("E3 man noi co nut Da luyen xong", !!w.document.querySelector("#bkLifeDone"));
  click(w, "#bkLifeDone");
  check("E4 bam xong ghi nhan skillDone, khong tinh band", appTxt(w).includes("Đã ghi nhận") && !!(saved(w).skillDone && saved(w).skillDone["bkLife:5"]));
}

// ---- Suite F: bai sac thai - chi 7,5+, doi chieu truoc quiz sau ----
console.log("\n== F: bai sac thai ==");
{
  const w = loadWindow();
  click(w, '#appSidebarNav [data-tab="practice"]');
  /* SUA 13/12 v300 N4: cum Luyen tap bi park luc mo tab — mo het 6 cum truoc roi moi bam nut ben trong. */
  ["G1","G2","G3","G4","G5"] /* (v304 S2) G6 da bo */.forEach(function(g6){ var c = w.document.querySelector('#app details.g1-cluster[data-g6="'+g6+'"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } });
  click(w, '[data-bktone="0"]');
  check("F1 man sac thai ghi ro chi chang 7,5+", appTxt(w).includes("Band 7,5+"));
  check("F2 man sac thai hien ca cau than mat lan hoc thuat", appTxt(w).includes("Researchers got the data") && appTxt(w).includes("Researchers obtained the data"));
  click(w, "#bkToneStart");
  quizOpt(w, 1);
  check("F3 quiz sac thai chon dung", txt(w, "#quizWhy").includes("Đúng rồi!"));
  click(w, "#quizNext");
  check("F4 xong bai sac thai ghi skillDone", !!(saved(w).skillDone && saved(w).skillDone["bkTone:0"]));
}

// ---- Suite G: Ban do co luong vao Luyen tap ----
console.log("\n== G: Ban do -> Luyen tap ==");
{
  const w = loadWindow();
  click(w, '#appSidebarNav [data-tab="guide"]'); /* v170 L5: bkRoadmapCard chuyen sang tab Huong dan */
  check("G1 Huong dan KHONG con the noi dung moi (v267 D-D12: bo bkRoadmapCard, chi giu link)", !w.document.querySelector("#bkRoadmapCard") && !w.document.querySelector("#bkRoadmapGo"));
  check("G1b Huong dan co link 'Noi dung moi theo nghien cuu sach' ve Luyen tap (v267 D-D12)", !!w.document.querySelector("#guideBkGo"));
  click(w, "#guideBkGo");
  /* SUA 13/12 v300 N4: cum Luyen tap bi park luc mo tab — mo het 6 cum truoc roi moi bam nut ben trong. */
  ["G1","G2","G3","G4","G5"] /* (v304 S2) G6 da bo */.forEach(function(g6){ var c = w.document.querySelector('#app details.g1-cluster[data-g6="'+g6+'"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } });
  check("G2 link mo sang tab Luyen tap, ghi ro sac thai chi o 7,5+ (o nhom G3)", txt(w, "#practiceG3").includes("chỉ ở chặng 7,5+"));
  check("G3 bam link mo sang tab Luyen tap (ruot sach o muc Viet G3 #practiceGrpWrite, v304 S2; v267 WB T2)", w.document.querySelectorAll("#practiceGrpWrite [data-bkerr]").length === 12);
}

console.log("\nTOTAL " + total + " FAIL " + fails);
process.exit(fails ? 1 : 0);
