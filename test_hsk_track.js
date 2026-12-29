/* Test jsdom đợt khung track tiếng Trung HSK (26/10/2026).
   Cách chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_hsk_track.js
   Không hoán đổi file thật. */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g;
let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);
if (!inlines.length) { console.log("FAIL: không tách được script inline"); process.exit(1); }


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
    /* SUA 13/12 v300 N5: 6 chang + 6 details phan xa (far:N) = 12 details can mo (cu: guard 10 chi du mo chang, phan xa chua mo). */
    while (w.document.querySelector("#app [data-zhlazy]") && guard++ < 20) {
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
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n;window.__TEST_CONTENT = CONTENT;window.__ZH = { stages: ZH_STAGES, ph: ZH_PH_STEPS, starter: ZH_STARTER, entry: ZH_ENTRY_QS, hskk: ZH_HSKK_SENTENCES };");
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
function txt(w, sel) {
  const el = w.document.querySelector(sel);
  return el ? el.textContent : null;
}
function qa(w, sel) { return [...w.document.querySelectorAll(sel)]; }
let pass = 0, fail = 0;
const failures = [];
function check(name, cond, extra) {
  if (cond) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}
/* SUA 28/10 (dot trung T-V1): quiz Trung xao dap an luc render — data-zhq nay la
   vi tri HIEN THI, khong phai chi so goc; bam theo TEXT dap an dung. */
function answerQuizAll(w, quizExpr) {
  for (let step = 0; step < 30; step++) {
    const qi = w.eval("curLesson.qi");
    if (qi == null || qi >= w.eval(quizExpr + ".length")) break;
    const q = w.eval(quizExpr + "[" + qi + "]");
    const correct = q.o[q.a];
    const btn = [...w.document.querySelectorAll("[data-zhq]")].find((x) => (x.textContent || "") === correct);
    if (!btn) throw new Error("khong thay nut dap an dung cau " + (qi + 1));
    btn.click();
    const nx = w.document.querySelector("#zhQuizNext");
    if (nx) nx.click();
  }
}
function toZh(w) {
  click(w, '[data-track-switch="zh"]');
}

/* ============ Suite A: dữ liệu ============ */
console.log("\n== Suite A: dữ liệu HSK ==");
{
  const { w } = loadWindow();
  const stages = w.eval("ZH_STAGES");
  check("A1 7 chặng, thang cũ 150/300/600/1200/2500/5000/5000 (SUA 29/12 v327: +chang 7 HSK 7-9, oldCum 5000)", stages.length === 7
    && stages.map(s => s.oldCum).join(",") === "150,300,600,1200,2500,5000,5000");
  check("A2 hệ E 300/500/1000/2000/3600/5400/11000 (SUA 29/12 v327: +chang 7 eCum 11000)", stages.map(s => s.eCum).join(",") === "300,500,1000,2000,3600,5400,11000");
  const zv = w.eval("__TEST_CONTENT.zhVocab");
  /* Dot 2b (26/10/2026) cap nhat co ly do: them 8 bo HSK2/HSK3 that nen tong
     tu 8 len 16 bo; phan bo them HSK2=4, HSK3=4, cac nhan cu giu nguyen. */
  /* PHA 3 (27/10/2026) cap nhat co ly do: them 9 bo that (HSK1 5 + HSK2 2 + HSK3 2,
     probe: 27 bo/540 the, moi bo 20 the du 6 truong); phan bo moi: HSK1 5, HSK2 6,
     HSK3 6, HSK4 4, HSK5 3, HSK6 3. */
  check("A3 đủ 561 bộ zhVocab (SUA 31/10 dot expand12: +41 bo; truoc do dot expand11: 187 bo; SUA 02/11 dot (e1): +9 bo; SUA 03/11 dot (e2): +34 bo, bo cuoi cap 4 co 18 the; SUA v213 17/11: +10 bo HSK6; SUA v213: 271 -> 281; SUA v214: 281 -> 289 (dedup HSK6 -530 the + 500 tu moi, 100->108 bo; SUA 18/11 v219: 289 -> 303 do +14 bo tu vung HSK1 chang 1 (zhvocab:289-302, 280 the); SUA 19/11 v220: 303 -> 330 do +27 bo tu vung HSK2 chang 2 (zhvocab:303-329, 528 the); SUA 19/11 v221: 330 -> 364 do +34 bo tu vung HSK3 chang 3 (zhvocab:330-363, 675 the); SUA 19/11 v223: 364 -> 401 -> 444 do +43 bo tu vung HSK5 chang 5 (zhvocab:401-443, 844 the); SUA 19/11 v224: 444 -> 467 do +23 bo tu vung HSK6 chang 6 (zhvocab:444-466, 451 the); 28 bo HSK6 con <20 the, nho nhat 5 the; SUA v216 (1): dedup HSK1-5 them 5 bo <5 the (bo#187 HSK5 1 the, #161 2 the, #167 3 the, #190/#196 4 the), nho nhat 1 the)), đủ trường han/pinyin/vi/col/ex/exv", zv.length === 561 /* SUA 19/11 v224: 444 -> 467 bo (+23 bo HSK6 moi, zhvocab:444-466); SUA 19/11 v223: 401 -> 444 bo (+43 bo HSK5 moi, zhvocab:401-443); SUA 19/11 v222: 364 -> 401 bo (+37 bo HSK4 moi, zhvocab:364-400) */ /* SUA 29/12 v327: HSK7 */
    && zv.every(s => (s.cards.length >= 1 && s.cards.length <= 43 /* SUA 23/11 v243: bo lon nhat 43 the (bo#326 HSK3, +23 the GF moi; SUA 21/11 v230: gop bo — bo gop lon nhat 29 the) */) /* SUA 16/11 v201: +26 the HSK1 chang 1 chen vao cuoi 9 bo (bo 21-23 the); SUA v214: HSK6 cu sau dedup + 500: 28 bo <20 the, nho nhat 5 the, thieu 190; SUA v216 (1): dedup HSK1-5 — runtime moi co 1-23 deu xuat hien (co 7/9 moi xuat hien, 5 bo <5 the) */ && s.cards.every(c => c.han && c.pinyin && c.vi && c.col && c.ex && c.exv)));
  const dist = {};
  zv.forEach(s => { dist[s.hsk] = (dist[s.hsk] || 0) + 1; });
  check("A4 phân bố nhãn HSK (SUA 30/10 dot expand11; SUA 02/11 dot (e1); SUA 03/11 dot (e2); SUA v213 17/11: HSK6 90 -> 100 do +10 bo HSK6; SUA v214: HSK6 100 -> 108 do +8 bo (b); SUA 18/11 v219: HSK1 16 -> 30 do +14 bo HSK1; SUA 19/11 v220: HSK2 10 -> 37 do +27 bo HSK2; SUA 19/11 v221: HSK3 25 -> 59 do +34 bo HSK3; SUA 19/11 v222: HSK4 50 -> 87 do +37 bo HSK4 moi; SUA 19/11 v223: HSK5 80 -> 123 do +43 bo HSK5 moi; SUA 19/11 v224: HSK6 108 -> 131 do +23 bo HSK6 moi): HSK1=31, HSK2=37, HSK3=54, HSK4=79, HSK5=108, HSK6=132 (SUA 21/11 v230: gop bo)", dist.HSK1 === 31 && dist.HSK2 === 37 && dist.HSK3 === 54 && dist.HSK4 === 79 && dist.HSK5 === 108 && dist.HSK6 === 132 && dist.HSK7 === 120 /* SUA 29/12 v327: +HSK7 120 bo */ /* SUA 21/11 v230: gop bo */, JSON.stringify(dist)); /* SUA 19/11 v224: HSK6 108 -> 131 bo (+23 bo HSK6 moi); SUA 19/11 v223: HSK5 80 -> 123 bo (+43 bo HSK5 moi); SUA 19/11 v222: HSK4 50 -> 87 bo */
  check("A5 mọi bộ đều có hskNote (ghi rõ nhãn là mức đặt chủ đề)", zv.every(s => typeof s.hskNote === "string" && s.hskNote.length > 10));
  const ph = w.eval("ZH_PH_STEPS");
  check("A6 mạch pinyin 7 bước đúng thứ tự initials/finals/tones/rules/sandhi33/sandhiBu/sandhiYi (SUA v137 M5; SUA v172 F5: +sandhi; SUA v180: tach sandhi thanh 3 bai rieng)", ph.length === 7
    && ph.map(s => s.id).join(",") === "initials,finals,tones,rules,sandhi33,sandhiBu,sandhiYi"
    && ph.every(s => s.hook && s.rule && s.tip && s.examples.length >= 3 && s.quiz.length >= 4));
  const st = w.eval("ZH_STARTER");
  check("A7 bộ khởi động chặng 1: 20 thẻ đủ trường", st.cards.length === 20
    && st.cards.every(c => c.han && c.pinyin && c.vi));
  check("A8 kiểm tra đầu vào 16 câu + HSKK 10 câu", w.eval("ZH_ENTRY_QS").length === 16 && w.eval("ZH_HSKK_SENTENCES").length === 10);
  check("A9 ánh xạ điểm → chặng: 0→1, 4→2, 7→3, 10→4, 13→5, 15→6, 16→7 (SUA 29/12 v327: 16/16 -> chang 7)", w.eval("zhEntryStageFor(0,16)") === 1 && w.eval("zhEntryStageFor(4,16)") === 2
    && w.eval("zhEntryStageFor(7,16)") === 3 && w.eval("zhEntryStageFor(10,16)") === 4
    && w.eval("zhEntryStageFor(13,16)") === 5 && w.eval("zhEntryStageFor(15,16)") === 6 && w.eval("zhEntryStageFor(16,16)") === 7);
}

/* ============ Suite B: chọn track + màn chính track Trung ============ */
console.log("\n== Suite B: chọn track ==");
{
  const { w } = loadWindow();
  check("B1 màn chính tiếng Anh vẫn đúng 1 nút chính (switcher không thêm nút chính)", qa(w, ".btn-primary").length === 1, "found " + qa(w, ".btn-primary").length);
  check("B2 switcher có đủ 2 nút EN/HSK trên màn chính", !!w.document.querySelector('[data-track-switch="en"]') && !!w.document.querySelector('[data-track-switch="zh"]'));
  toZh(w);
  check("B3 bấm HSK → state.track = zh, màn chính Trung hiện thẻ người mới 2 đường", w.eval("state.track") === "zh"
    && !!w.document.querySelector("#zhEntryWelcome") && !!w.document.querySelector("#zhEntryStartBtn")
    && txt(w, "#zhNextBtn") === "Học tiếp: Phát âm: Thanh mẫu cơ bản →"); /* (v304 S1) nút chính ghi tên bài đầu, không còn "Bỏ qua, học từ chặng 1" */
  check("B4 (v182) màn chính Trung người mới: 1 nút chính (kiểm tra đầu vào) + xem chặng qua tab Bản đồ (SUA 02/11 A2: het 2 nut chinh)", qa(w, ".btn-primary").length === 1 && !!w.document.querySelector("#zhEntryStartBtn") && !!w.document.querySelector('#appSidebarNav [data-tab="roadmap"]'), "found " + qa(w, ".btn-primary").length);
  check("B5 màn chính Trung có cặp 2812 + dải trạng thái", !!w.document.querySelector("#zhEntryWelcome svg.dragon")
    && !!w.document.querySelector("#zhEntryWelcome svg.snake") && !!w.document.querySelector("#homeStatusStrip"));
  w.eval("go('roadmap')");
  check("SUA 29/12 v327: chang 1 149->152 (+3 muc ngu phap moi; ban do hien tong seq = 152, khac cong 80% = 151); SUA 25/12 GĐ2 B-S3-03: chang 1 148->149 (+1 buoc Viet chu zhStroke; ban do hien tong seq = 149, khac cong 80% = 148); SUA 21/12 v311: chang 1 138->148 (+10 muc L-08: 6 bai Doc + 4 bai Nghe); B6 (v182) bản đồ chặng 1 ở tab Bản đồ: ghi Chặng 1 + số bước học (SUA 13/12 v300: 0/135->0/136 — pin sot tu dot v283; SUA 19/12 v308: 0/136->0/148 (+2 buoc zhRad chang 1): AGENT_v283_PIN_STATUS.md ghi 'chặng 1 135 → 136' + '0/135 → 0/136' o cac file khac; do that zhStageSeq(1).length = 136, zhPositionProgress(1).total = 136; SUA 29/11 v266: 0/127->0/129; SUA 01/12 v270 V13: 0/132->0/135 do +2 bai tranh chuyen the chang 1; SUA 29/11 v268: 0/129->0/132 (+3 muc van hoa L11 chang 1); SUA 15/11 v192: 0/76->0/82 do +6 muc ngu phap chang 1; SUA 15/11 v194: 0/82->0/87 do +5 muc ngu phap chang 1; SUA v218: 0/87->0/112 do +25 muc ngu phap chang 1; SUA 18/11 v219: 0/112->0/126 do +14 bo tu vung HSK1 chang 1)", (txt(w, "#app") || "").includes("Chặng 1")
    && (txt(w, "#app") || "").includes("0/152")); /* SUA 29/12 v327: 0/149->0/152 (zhStageSeq(1)=152); SUA 25/12 GĐ2 B-S3-03: 0/148->0/149 (zhStageSeq(1)=149); SUA 29/11 v266: chang 1 127->129 (+1 kiem tra cuoi chang W3 +1 Doc W1) */
  w.eval("go('roadmap')");
  /* (v304 S1) the HSKK + bang he E da roi khoi man chinh — nay o tab The gioi cap do (zhHskkHTML + zhSystemEHTML, S1 comment index.html:33127); man chinh khong con link gon #zhHomeHskkLink. */
  check("B7 thẻ HSKK đầy đủ + bảng hệ E hiện ở Thế giới cấp độ", !!w.document.querySelector("#zhHskkCard") && !!w.document.querySelector("#zhSystemE"));
  const eTxt = txt(w, "#zhSystemE") || "";
  check("B8 bảng hệ E nêu đúng số hệ E, không dùng số hệ F làm nhãn", eTxt.includes("3600") && eTxt.includes("5400") && !eTxt.includes("3245") && !eTxt.includes("1272"));
  check("B10 màn chính Trung không có nút/chữ 'Tôi không biết'", !w.document.body.textContent.includes("Tôi không biết"));
  check("B11 không ghi 'nói tích hợp' lên web", !w.document.body.textContent.includes("tích hợp hoàn toàn"));
  w.eval("go('roadmap')");
  const hskkTxt = txt(w, "#zhHskkCard") || "";
  check("B9 thẻ HSKK đầy đủ ở Bản đồ ghi rõ thi riêng 3 cấp + Sơ cấp 27 câu + ghi chú kiểm tra lại sau 13/12/2026 (SUA 31/10 dot expand18: thẻ viết lại theo từng phần, không còn dòng '20 phút')",
    hskkTxt.includes("27 câu") && hskkTxt.includes("13/12/2026") && hskkTxt.includes("3 cấp"));
}

/* ============ Suite C: khóa tuần tự pinyin + lý thuyết trước thực hành ============ */
console.log("\n== Suite C: pinyin tuần tự + 2 pha ==");
{
  const { w } = loadWindow();
  toZh(w);
  click(w, "#zhNextBtn"); // bỏ qua kiểm tra → mở bước pinyin đầu
  check("C1 bỏ qua kiểm tra: mở đúng bước pinyin 1, không hỏi lại", w.eval("curLesson.type") === "zhPh" && w.eval("curLesson.idx") === 0
    && w.eval("state.zhEntrySkipped") === true);
  check("C2 màn lý thuyết có chỉ báo pha 1 + nút 'Đã học xong bước này →' (SUA 11/12 v294: quiz chu ZH_PH da bo)", (w.document.body.textContent.includes("1. Lý thuyết"))
    && !!w.document.querySelector("#zhPhStart") && txt(w, "#zhPhStart") === "Đã học xong bước này →");
  check("C3 nút Bỏ qua bước hiện ở màn lý thuyết", !!w.document.querySelector("#zhPhSkip"));
  click(w, "#zhPhSkip");
  check("C4 bấm Bỏ qua: bước vào danh sách bỏ qua, tự sang bước kế tiếp nhưng KHÔNG tính đạt",
    w.eval("state.zhPhSkipped").includes("initials") && !w.eval("state.zhPhDone.initials")
    && w.eval("curLesson.type") === "zhPh" && w.eval("curLesson.idx") === 1);
  w.eval("go('roadmap')"); // SUA 01/11: duong dan pinyin o man chinh da thu gon (khong con nut [data-zhph]) — bam nut pinyin o Ban do, khoa tuan tu giu nguyen.
  const futureNode = w.document.querySelector('[data-zhph="3"]');
  futureNode.click();
  check("C5 bấm nấc pinyin chưa tới: không mở bài (giữ khóa tuần tự)", w.eval("curLesson") === null);
  const curNode = w.document.querySelector('[data-zhph="1"]');
  curNode.click();
  check("C6 bấm nấc đang học: mở đúng bài lý thuyết bước 2", w.eval("curLesson.type") === "zhPh" && w.eval("curLesson.idx") === 1);
  click(w, "#zhPhStart");
  check("C7 (SUA 11/12 v294: quiz chu da bo) hoc xong buoc 2: sang buoc 3, khong quiz Cau 1/6", !w.document.body.textContent.includes("Câu 1/6") && w.eval("curLesson.idx") === 2);
  check("C8 hoc xong buoc 2: tinh dat + mo khoa buoc 3", w.eval("state.zhPhDone.finals") === true
    && w.eval("zhPhCurrent().idx") === 2);
}

/* ============ Suite D: thẻ từ + đánh dấu khó + ôn tập ============ */
console.log("\n== Suite D: thẻ từ Trung ==");
{
  const { w } = loadWindow();
  toZh(w);
  w.eval("go('roadmap')"); // SUA 01/11: bo chao hoi o man chinh da thu gon (khong con nut [data-zhset]) — mo bo tu Ban do, luong the/kho/on giu nguyen.
  /* SUA 21/12 v311 L-09/L-10: bo 'starter' doi ve vi tri 6 chang 1 (sau zhPh/zhRad/zhRad/zhGram/zhGram/zhListen) nen roi khoi vung hien san cua Ban do, nam trong muc gap "Con (142) buoc" — mo het lazy truoc khi bam (mau openAllLazy v170 N3); probe so v310: Ban do chua mo lazy co 3 nut [starter,v18,v19], v311 co 0 nut, mo xong ca 2 deu 442 nut, starter dung dau. San pham khong mat nut, chi can mo muc gap nhu nguoi that. */
  openAllLazy(w, "zh");
  click(w, '[data-zhset="starter"]');
  check("D1 mở bộ chào hỏi: thẻ đầu là 你 (nǐ — bạn)", txt(w, "#zhCardHan") === "你"
    && w.document.body.textContent.includes("nǐ"));
  check("D2 thẻ có đủ chữ Hán + pinyin + nghĩa + cụm + ví dụ", w.document.body.textContent.includes("你好")
    && w.document.body.textContent.includes("Bạn có khỏe không?"));
  check("D3 (v120) nut 'Đánh dấu khó' DA BO khoi the tu (khoi 'Them' da bo han) — khong con cach danh dau kho tu the", !w.document.querySelector("#zhHardBtn"));
  /* v120: de kiem luong on the kho (D5-D7), danh dau truc tiep qua state (du lieu zhHard + tab On tap van chay binh thuong). */
  w.eval("if (!state.zhHard) state.zhHard = {}; state.zhHard['starter:0'] = {kind:'card', han:'\u4f60', pinyin:'n\u01d0', vi:'b\u1ea1n', setKey:'starter', idx:0, fails:1, streak:0, level:0, due:''}; saveState();");
  check("D3b the kho vao zhHard (qua state)", !!w.eval("state.zhHard['starter:0']"));
  /* SUA 28/10 (L5): danh dau kho chi dua vao SRS on, KHONG mo nut qua the.
     (SUA v113: nut qua the that la #zhMultiFinish — chi hien khi xong tron 5 buoc;
     #zhNext khong ton tai trong code. Sau khi danh dau kho, nut nay van chua co.) */
  check("D4 danh dau kho xong: nut qua the KHONG mo, van o the 你", txt(w, "#zhCardHan") === "你" && !w.document.querySelector("#zhMultiFinish"));
  w.eval("go('review')");
  check("D5 tab Ôn tập track Trung hiện thẻ khó 你", w.document.body.textContent.includes("你"));
  const doneBtn = w.document.querySelector('[data-zhhard-done="starter:0"]');
  check("D6 có nút 'Đã nhớ rồi' cho thẻ khó", !!doneBtn);
  if (doneBtn) doneBtn.click();
  /* SUA 29/11 v267 D-S04: nut "Đã nhớ rồi" gio xac nhan 2 buoc — bam lan 1 chi
     hien "Bạn đã nhớ chưa?", chua doi due; bam "Đã nhớ ✓" moi doi ngay. */
  check("D6b bấm lần 1 chỉ hỏi 'Bạn đã nhớ chưa?', chưa dời due",
    w.document.body.textContent.includes("Bạn đã nhớ chưa?") && !!w.document.querySelector(".btn-amber") && w.eval("state.zhHard['starter:0'].due") === "");
  const yesBtn = [...w.document.querySelectorAll("button")].find(function (b) { return (b.textContent || "") === "Đã nhớ ✓"; });
  check("D6c có nút xác nhận 'Đã nhớ ✓'", !!yesBtn);
  if (yesBtn) yesBtn.click();
  // SUA 28/10 (L2): "Đã nhớ rồi" chỉ dời ngày ôn, không tính streak/on đúng, không tốt nghiệp.
  check("D7 bấm Đã nhớ rồi lần 1: thẻ KHÔNG bị xóa khỏi zhHard", !!w.eval("state.zhHard['starter:0']"));
  check("D7b lần 1 (honest): streak giữ nguyên, due được dời (chưa tốt nghiệp)", w.eval("state.zhHard['starter:0'].streak") !== 1 && !!w.eval("state.zhHard['starter:0'].due") && !w.eval("state.zhHard['starter:0'].done"));
}

/* ============ Suite E: bản đồ track — 8 bộ vào được từ chặng tương ứng ============ */
console.log("\n== Suite E: bản đồ 7 chặng ==");
{
  const { w } = loadWindow();
  toZh(w);
  w.eval("go('roadmap')");
  openAllLazy(w, "zh"); /* v170 N3: nut bo tu o chang nap luoi */
  check("E1 bản đồ Trung có 7 biểu ngữ chặng (SUA 29/12 v327: 6->7 do +chang 7)", qa(w, ".unit-banner").length === 7, "found " + qa(w, ".unit-banner").length);
  /* Dot 2b (26/10/2026) cap nhat co ly do: them 8 bo HSK2/HSK3 that nen duong
     vao tu 9 (1 khoi dong + 8) len 17 (1 + 16); E4 dao nguoc: chang 2-3 nay
     co bo that nen KHONG con khoi hoc noi / nut cau noi. */
  /* PHA 3: ban do hien 23 nut [data-zhset] (1 khoi dong + 22 bo); 5 bo HSK1 moi
     khong co nut rieng o tab Luyen tap nhung vao duoc qua 6 buoc lo trinh chang 1
     (zhStageSeq(1) = khoi dong + zhvocab:18-22, probe) — khong phai muc mo coi. */
  /* SUA 28/10 (dot trung T-V3): ban do du 28 duong vao bo tu (1 khoi dong + 27 zhVocab, gom 5 bo HSK1 chang 1 nay co nut tren ban do). */
  check("E2 bản đồ có đủ 562 đường vào bộ từ (SUA 29/12 v327: 442->562 do +120 bo HSK7; SUA 21/11 v230: 474->442 do gop) (SUA 30/10 dot expand5: 1 khởi động + 228 zhVocab; SUA 02/11 dot (e1): 1 khởi động + 237 zhVocab, gồm 16 bộ HSK1 chặng 1; SUA 03/11 dot (e2): 1 khởi động + 271 zhVocab; SUA v213 17/11: 1 khởi động + 281 zhVocab; SUA v213: 272 -> 282; SUA v214: 282 -> 290 do +8 bo HSK6; SUA 18/11 v219: 290 -> 304 do +14 bo tu vung HSK1; SUA 19/11 v220: 304 -> 331 do +27 bo tu vung HSK2; SUA 19/11 v221: 331 -> 365 do +34 bo tu vung HSK3; SUA 19/11 v223: 365 -> 402 -> 445 do +43 bo tu vung HSK5; SUA 19/11 v224: 445 -> 468 do +23 bo tu vung HSK6)", qa(w, "[data-zhset]").length === 562 /* SUA 29/12 v327: 442->562 */, "found " + qa(w, "[data-zhset]").length); /* SUA 19/11 v224: 445 -> 468 (+23 bo HSK6 moi); SUA 19/11 v223: 402 -> 445 (+43 bo HSK5 moi); SUA 19/11 v222: 365 -> 402 (+37 bo HSK4 moi) */
  const setTopics = qa(w, "[data-zhset]").map(b => b.textContent).join(" ");
  check("E3 mọi bộ zhVocab đều có mặt theo đúng chặng (Logistics/Y tế ở chặng 4-6, HSK7 ở chặng 7)", setTopics.includes("Logistics 1") && setTopics.includes("Y tế 4") && setTopics.includes("HSK 7–9"));
  const appTxt = txt(w, "#app") || "";
  check("E4 chặng 2-3 có bộ từ thật: không còn khối 'chưa có bộ từ riêng', không còn nút cầu nối, không còn chữ 'học nối'",
    !appTxt.includes("chưa có bộ từ riêng") && !w.document.querySelector("[data-zhbridge]") && !appTxt.includes("học nối")
    && setTopics.includes("Gia đình") && setTopics.includes("Sức khỏe"));
  w.eval("go('practice')");
  /* SUA 13/12 v300 N4: bo tu o cum Tu vung (G1) bi park luc mo tab — mo cum truoc roi moi dem nut (nut chinh van 2 do the Thi thu, xem F5a). */
  { const g1 = w.document.querySelector('#app details.g1-cluster[data-g6="G1"]'); if (g1) { g1.open = true; g1.dispatchEvent(new w.Event("toggle")); } }
  check("E5 tab Luyện tập track Trung có 1 nút chính + đủ nhóm chặng", qa(w, ".btn-primary").length === 1
    && qa(w, "[data-zhset]").length >= 9, "primaries " + qa(w, ".btn-primary").length + ", sets " + qa(w, "[data-zhset]").length);
  const firstSet = qa(w, "[data-zhset]")[1];
  firstSet.click();
  check("E6 bấm bộ từ chặng 4 từ tab Luyện tập: mở đúng thẻ từ Trung", w.eval("curLesson.type") === "zhVocab"
    && !!w.document.querySelector("#zhCardHan"));
}

/* ============ Suite F: kiểm tra đầu vào HSK xếp chặng ============ */
console.log("\n== Suite F: kiểm tra đầu vào HSK ==");
{
  const { w } = loadWindow();
  toZh(w);
  /* SUA 29/11 v268: #zhEntryStartBtn gio mo entry 4 ky nang (zhEntryFour); bai 16 cau nam sau #zhEntryQuickBtn. */
  click(w, "#zhEntryQuickBtn");
  check("F1 mở kiểm tra: ghi rõ là kiểm tra xếp chặng nội bộ, không phải đề thật",
    w.document.body.textContent.includes("không phải đề thi HSK thật"));
  click(w, "#zhEntryGo");
  check("F2 bài kiểm tra 16 câu, bắt đầu Câu 1/16", w.document.body.textContent.includes("Câu 1/16"));
  answerQuizAll(w, "ZH_ENTRY_QS");
  check("F3 làm đúng hết 16/16 → xếp chặng 7, tóm tắt ghi rõ chặng + mốc điểm (SUA 29/12 v327: 16/16 -> chang 7, Linh chua tra loi de xuat — ghi ro de lat lai)",
    w.eval("state.zhEntryPlaced.stage") === 7 && w.document.body.textContent.includes("chặng 7"));
  const barBtn = w.document.querySelector("#btnNextStep");
  check("F4 thanh dưới có nút Bài tiếp theo sau khi xong kiểm tra", !!barBtn && barBtn.textContent.includes("Bài tiếp theo"));
  if (barBtn) barBtn.click();
  check("F5 (SUA 29/12 v327: 16/16 -> chang 7, bai dau chang 7 la bo tu HSK 7-9 thi diem 1 (zhVocab zhvocab:441, the dau 哀求); truoc day (v120, v134; SUA 21/12 v311 run14-fix huong (b)): buoc dau chang 6 la bo tu Logistics 4 (zhVocab zhvocab:3, the dau 采购)) bấm Bài tiếp theo → tới bài đầu chặng 7: Từ vựng HSK 7–9 thí điểm 1 (zhVocab zhvocab:441)", w.eval("curLesson.type") === "zhVocab"
    && w.eval("curLesson.setKey") === "zhvocab:441" && (w.document.body.textContent || "").includes("哀求"));
  check("F5b (SUA 21/12 v311 run14-fix huong (b) — parent quyet 12:56 21/12: bo tu Logistics 4 (zhvocab:3, the dau 采购) nay la buoc dau chang 6 (seq6[0]), bai ngu phap 尽管…还是 (zhGram:24) theo ngay sau o seq6[1] — do that probe dump-shift2.log + probe-f5-shift2.log; SUA 21/12 v311: bo tu Logistics 4 nay la buoc thu 2 chang 6, ngay sau bai ngu phap dau — probe seq6[1])", w.eval("zhStageSeq(6)[0].target.lesson.type") === "zhVocab"
    && w.eval("zhStageSeq(6)[0].target.lesson.setKey") === "zhvocab:3"
    && w.eval("zhStageSeq(6)[1].target.lesson.type") === "zhGram"
    && w.eval("zhStageSeq(6)[1].target.lesson.idx") === 24);
}

/* ============ Suite G: HSKK + tách tiến trình 2 track ============ */
console.log("\n== Suite G: HSKK + tách track ==");
{
  const { w } = loadWindow();
  toZh(w);
  /* SUA 14/12 v300 vong 2 (funcsep F4): details HSKK bo khoi Luyen tap ZH — HSKK nay chi o The gioi cap do (#zhHskkCard, 3 nut cap) — mo roadmap roi bam #zhHskkBtn; do that /tmp/probe_pins2.js: roadmap co #zhHskkCard 3 nut, bam mo dung bai HSKK "Mục 1/27", cau dau 你好！; practice ZH khong con #zhHskkBtn. */
  w.eval("go('roadmap')");
  click(w, "#zhHskkBtn");
  check("G1 mở luyện HSKK Sơ cấp: câu đầu 你好！, Mục 1/27 (SUA 31/10 dot expand18: Sơ cấp 10->27 mục theo 3 phần)", txt(w, ".zh-han") === "你好！"
    && w.document.body.textContent.includes("Mục 1/27"));
  /* SUA 28/10 (theo khoa C6b): moi cau HSKK phai bam Nghe truoc roi moi qua cau. */
  /* SUA 29/11 v268 TRIAGE: nut "Muc tiep theo" bi khoa cho toi khi xong cac giai doan Noi (l.speakDone); moi muc 2 giai doan, bam #speakPhaseNext toi da 5 lan cho toi khi #zhHskkNext mo (cua co tu truoc v268). */
  for (let i = 0; i < 27; i++) { click(w, "#zhHskkListen"); for (let p = 0; p < 5; p++) { const nx = w.document.querySelector("#zhHskkNext"); if (nx && !nx.disabled) break; const ph = w.document.querySelector("#speakPhaseNext"); if (!ph) break; ph.click(); } click(w, "#zhHskkNext"); } // SUA 31/10 dot expand18: Sơ cấp 10->27 mục
  check("G2 đi hết 27 mục HSKK → tóm tắt xong + tính XP một lần (SUA 31/10 dot expand18: 10->27 mục)", w.document.body.textContent.includes("Xong bài luyện HSKK Sơ cấp!")
    && w.eval("state.zhDone['hskk:elem']") === true);
  const xpAfter = w.eval("state.xp");
  w.eval("go('home')");
  click(w, '[data-track-switch="en"]');
  check("G3 chuyển về tiếng Anh: track = en, màn chính Anh không còn thẻ Trung", w.eval("state.track") === "en"
    && !w.document.querySelector("#zhEntryWelcome"));
  check("G4 tiến trình Trung vẫn còn nguyên trong state sau khi chuyển track", w.eval("state.zhDone['hskk:elem']") === true);
  check("G5 XP không bị trừ/không đổi khi chỉ chuyển track", w.eval("state.xp") === xpAfter);
  click(w, '[data-track-switch="zh"]');
  check("G6 (v182) chuyển lại HSK: không còn là người mới (đã có tiến trình), màn chính 1 nút chính (Học tiếp) + xem chặng qua tab Bản đồ (SUA 02/11 A2: het 2 nut chinh)",
    w.eval("state.track") === "zh" && !w.document.querySelector("#zhEntryWelcome")
    && qa(w, ".btn-primary").length === 1 && !!w.document.querySelector("#zhNextBtn") && !!w.document.querySelector('#appSidebarNav [data-tab="roadmap"]'));
}

console.log("\nTỔNG: PASS " + pass + " / FAIL " + fail + (failures.length ? " :: " + failures.join(" | ") : ""));
if (fail) process.exitCode = 2;
