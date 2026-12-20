/* Test jsdom đợt khung track tiếng Trung HSK (26/10/2026).
   Cách chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_hsk_track.js
   Không hoán đổi file thật. */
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
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n;window.__TEST_CONTENT = CONTENT;window.__ZH = { stages: ZH_STAGES, ph: ZH_PH_STEPS, starter: ZH_STARTER, entry: ZH_ENTRY_QS, hskk: ZH_HSKK_SENTENCES };");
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
  check("A1 6 chặng, thang cũ 150/300/600/1200/2500/5000", stages.length === 6
    && stages.map(s => s.oldCum).join(",") === "150,300,600,1200,2500,5000");
  check("A2 hệ E 300/500/1000/2000/3600/5400", stages.map(s => s.eCum).join(",") === "300,500,1000,2000,3600,5400");
  const zv = w.eval("__TEST_CONTENT.zhVocab");
  /* Dot 2b (26/10/2026) cap nhat co ly do: them 8 bo HSK2/HSK3 that nen tong
     tu 8 len 16 bo; phan bo them HSK2=4, HSK3=4, cac nhan cu giu nguyen. */
  /* PHA 3 (27/10/2026) cap nhat co ly do: them 9 bo that (HSK1 5 + HSK2 2 + HSK3 2,
     probe: 27 bo/540 the, moi bo 20 the du 6 truong); phan bo moi: HSK1 5, HSK2 6,
     HSK3 6, HSK4 4, HSK5 3, HSK6 3. */
  check("A3 đủ 271 bộ zhVocab (SUA 31/10 dot expand12: +41 bo; truoc do dot expand11: 187 bo; SUA 02/11 dot (e1): +9 bo; SUA 03/11 dot (e2): +34 bo, bo cuoi cap 4 co 18 the), đủ trường han/pinyin/vi/col/ex/exv", zv.length === 271
    && zv.every(s => (s.cards.length === 20 || s.cards.length === 15 || s.cards.length === 17 || s.cards.length === 18) && s.cards.every(c => c.han && c.pinyin && c.vi && c.col && c.ex && c.exv)));
  const dist = {};
  zv.forEach(s => { dist[s.hsk] = (dist[s.hsk] || 0) + 1; });
  check("A4 phân bố nhãn HSK (SUA 30/10 dot expand11; SUA 02/11 dot (e1); SUA 03/11 dot (e2)): HSK1=16, HSK2=10, HSK3=25, HSK4=50, HSK5=80, HSK6=90", dist.HSK1 === 16 && dist.HSK2 === 10 && dist.HSK3 === 25 && dist.HSK4 === 50 && dist.HSK5 === 80 && dist.HSK6 === 90, JSON.stringify(dist));
  check("A5 mọi bộ đều có hskNote (ghi rõ nhãn là mức đặt chủ đề)", zv.every(s => typeof s.hskNote === "string" && s.hskNote.length > 10));
  const ph = w.eval("ZH_PH_STEPS");
  check("A6 mạch pinyin 4 bước đúng thứ tự tones/finals/initials/rules", ph.length === 4
    && ph.map(s => s.id).join(",") === "tones,finals,initials,rules"
    && ph.every(s => s.hook && s.rule && s.tip && s.examples.length >= 3 && s.quiz.length >= 4));
  const st = w.eval("ZH_STARTER");
  check("A7 bộ khởi động chặng 1: 20 thẻ đủ trường", st.cards.length === 20
    && st.cards.every(c => c.han && c.pinyin && c.vi));
  check("A8 kiểm tra đầu vào 10 câu + HSKK 10 câu", w.eval("ZH_ENTRY_QS").length === 10 && w.eval("ZH_HSKK_SENTENCES").length === 10);
  check("A9 ánh xạ điểm → chặng: 0→1, 4→2, 7→3, 9→4", w.eval("zhEntryStageFor(0,10)") === 1 && w.eval("zhEntryStageFor(4,10)") === 2
    && w.eval("zhEntryStageFor(7,10)") === 3 && w.eval("zhEntryStageFor(9,10)") === 4);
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
    && txt(w, "#zhNextBtn") === "Bỏ qua, học từ chặng 1");
  check("B4 màn chính Trung người mới: 1 nút chính (kiểm tra đầu vào) + nút xem chặng thường (SUA 02/11 A2: het 2 nut chinh)", qa(w, ".btn-primary").length === 1 && !!w.document.querySelector("#zhEntryStartBtn") && !!w.document.querySelector("#zhHomeStageBtn"), "found " + qa(w, ".btn-primary").length);
  check("B5 màn chính Trung có cặp 2812 + dải trạng thái", !!w.document.querySelector("#zhEntryWelcome svg.dragon")
    && !!w.document.querySelector("#zhEntryWelcome svg.snake") && !!w.document.querySelector("#homeStatusStrip"));
  check("B6 bản đồ chặng 1 trên màn chính thu gọn: ghi chặng hiện tại + số bước học", (txt(w, "#zhHomePath") || "").includes("Chặng hiện tại: Chặng 1")
    && (txt(w, "#zhHomePath") || "").includes("0/76 bước học"));
  /* SUA 28/10 (theo D3b): Trang chu chi giu link gon HSKK; the day du chi o Ban do. */
  check("B7 link gọn HSKK + bảng hệ E hiện trên màn chính", !!w.document.querySelector("#zhHomeHskkLink") && !!w.document.querySelector("#zhSystemE"));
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
  check("C2 màn lý thuyết có chỉ báo pha 1 + nút 'Vào luyện tập →'", (w.document.body.textContent.includes("1. Lý thuyết"))
    && !!w.document.querySelector("#zhPhStart") && txt(w, "#zhPhStart") === "Vào luyện tập →");
  check("C3 nút Bỏ qua bước hiện ở màn lý thuyết", !!w.document.querySelector("#zhPhSkip"));
  click(w, "#zhPhSkip");
  check("C4 bấm Bỏ qua: bước vào danh sách bỏ qua, tự sang bước kế tiếp nhưng KHÔNG tính đạt",
    w.eval("state.zhPhSkipped").includes("tones") && !w.eval("state.zhPhDone.tones")
    && w.eval("curLesson.type") === "zhPh" && w.eval("curLesson.idx") === 1);
  w.eval("go('roadmap')"); // SUA 01/11: duong dan pinyin o man chinh da thu gon (khong con nut [data-zhph]) — bam nut pinyin o Ban do, khoa tuan tu giu nguyen.
  const futureNode = w.document.querySelector('[data-zhph="3"]');
  futureNode.click();
  check("C5 bấm nấc pinyin chưa tới: không mở bài (giữ khóa tuần tự)", w.eval("curLesson") === null);
  const curNode = w.document.querySelector('[data-zhph="1"]');
  curNode.click();
  check("C6 bấm nấc đang học: mở đúng bài lý thuyết bước 2", w.eval("curLesson.type") === "zhPh" && w.eval("curLesson.idx") === 1);
  click(w, "#zhPhStart");
  check("C7 vào luyện tập: hiện quiz Câu 1/6 của bước", w.document.body.textContent.includes("Câu 1/6"));
  answerQuizAll(w, "ZH_PH_STEPS[1].quiz");
  check("C8 làm xong quiz bước 2: tính đạt + mở khóa bước 3", w.eval("state.zhPhDone.finals") === true
    && w.eval("zhPhCurrent().idx") === 2);
}

/* ============ Suite D: thẻ từ + đánh dấu khó + ôn tập ============ */
console.log("\n== Suite D: thẻ từ Trung ==");
{
  const { w } = loadWindow();
  toZh(w);
  w.eval("go('roadmap')"); // SUA 01/11: bo chao hoi o man chinh da thu gon (khong con nut [data-zhset]) — mo bo tu Ban do, luong the/kho/on giu nguyen.
  click(w, '[data-zhset="starter"]');
  check("D1 mở bộ chào hỏi: thẻ đầu là 你 (nǐ — bạn)", txt(w, "#zhCardHan") === "你"
    && w.document.body.textContent.includes("nǐ"));
  check("D2 thẻ có đủ chữ Hán + pinyin + nghĩa + cụm + ví dụ", w.document.body.textContent.includes("你好")
    && w.document.body.textContent.includes("Bạn có khỏe không?"));
  click(w, "#zhHardBtn");
  check("D3 đánh dấu khó: thẻ vào zhHard", !!w.eval("state.zhHard['starter:0']"));
  /* SUA 28/10 (L5): danh dau kho chi dua vao SRS on, KHONG mo nut qua the.
     (SUA v113: nut qua the that la #zhMultiFinish — chi hien khi xong tron 5 buoc;
     #zhNext khong ton tai trong code. Sau khi danh dau kho, nut nay van chua co.) */
  check("D4 danh dau kho xong: nut qua the KHONG mo, van o the 你", txt(w, "#zhCardHan") === "你" && !w.document.querySelector("#zhMultiFinish"));
  w.eval("go('review')");
  check("D5 tab Ôn tập track Trung hiện thẻ khó 你", w.document.body.textContent.includes("你"));
  const doneBtn = w.document.querySelector('[data-zhhard-done="starter:0"]');
  check("D6 có nút 'Đã nhớ rồi' cho thẻ khó", !!doneBtn);
  if (doneBtn) doneBtn.click();
  // SUA 28/10 (L2): "Đã nhớ rồi" chỉ dời ngày ôn, không tính streak/on đúng, không tốt nghiệp.
  check("D7 bấm Đã nhớ rồi lần 1: thẻ KHÔNG bị xóa khỏi zhHard", !!w.eval("state.zhHard['starter:0']"));
  check("D7b lần 1 (honest): streak giữ nguyên, due được dời (chưa tốt nghiệp)", w.eval("state.zhHard['starter:0'].streak") !== 1 && !!w.eval("state.zhHard['starter:0'].due") && !w.eval("state.zhHard['starter:0'].done"));
}

/* ============ Suite E: bản đồ track — 8 bộ vào được từ chặng tương ứng ============ */
console.log("\n== Suite E: bản đồ 6 chặng ==");
{
  const { w } = loadWindow();
  toZh(w);
  w.eval("go('roadmap')");
  check("E1 bản đồ Trung có 6 biểu ngữ chặng", qa(w, ".unit-banner").length === 6, "found " + qa(w, ".unit-banner").length);
  /* Dot 2b (26/10/2026) cap nhat co ly do: them 8 bo HSK2/HSK3 that nen duong
     vao tu 9 (1 khoi dong + 8) len 17 (1 + 16); E4 dao nguoc: chang 2-3 nay
     co bo that nen KHONG con khoi hoc noi / nut cau noi. */
  /* PHA 3: ban do hien 23 nut [data-zhset] (1 khoi dong + 22 bo); 5 bo HSK1 moi
     khong co nut rieng o tab Luyen tap nhung vao duoc qua 6 buoc lo trinh chang 1
     (zhStageSeq(1) = khoi dong + zhvocab:18-22, probe) — khong phai muc mo coi. */
  /* SUA 28/10 (dot trung T-V3): ban do du 28 duong vao bo tu (1 khoi dong + 27 zhVocab, gom 5 bo HSK1 chang 1 nay co nut tren ban do). */
  check("E2 bản đồ có đủ 272 đường vào bộ từ (SUA 30/10 dot expand5: 1 khởi động + 228 zhVocab; SUA 02/11 dot (e1): 1 khởi động + 237 zhVocab, gồm 16 bộ HSK1 chặng 1; SUA 03/11 dot (e2): 1 khởi động + 271 zhVocab)", qa(w, "[data-zhset]").length === 272, "found " + qa(w, "[data-zhset]").length);
  const setTopics = qa(w, "[data-zhset]").map(b => b.textContent).join(" ");
  check("E3 mọi bộ zhVocab đều có mặt theo đúng chặng (Logistics/Y tế ở chặng 4-6)", setTopics.includes("Logistics 1") && setTopics.includes("Y tế 4"));
  const appTxt = txt(w, "#app") || "";
  check("E4 chặng 2-3 có bộ từ thật: không còn khối 'chưa có bộ từ riêng', không còn nút cầu nối, không còn chữ 'học nối'",
    !appTxt.includes("chưa có bộ từ riêng") && !w.document.querySelector("[data-zhbridge]") && !appTxt.includes("học nối")
    && setTopics.includes("Gia đình") && setTopics.includes("Sức khỏe"));
  w.eval("go('practice')");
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
  click(w, "#zhEntryStartBtn");
  check("F1 mở kiểm tra: ghi rõ là kiểm tra xếp chặng nội bộ, không phải đề thật",
    w.document.body.textContent.includes("không phải đề thi HSK thật"));
  click(w, "#zhEntryGo");
  check("F2 bài kiểm tra 10 câu, bắt đầu Câu 1/10", w.document.body.textContent.includes("Câu 1/10"));
  answerQuizAll(w, "ZH_ENTRY_QS");
  check("F3 làm đúng hết 10/10 → xếp chặng 4, tóm tắt ghi rõ chặng + mốc điểm",
    w.eval("state.zhEntryPlaced.stage") === 4 && w.document.body.textContent.includes("chặng 4"));
  const barBtn = w.document.querySelector("#btnNextStep");
  check("F4 thanh dưới có nút Bài tiếp theo sau khi xong kiểm tra", !!barBtn && barBtn.textContent.includes("Bài tiếp theo"));
  if (barBtn) barBtn.click();
  check("F5 bấm Bài tiếp theo → tới bộ từ đầu tiên của chặng 4 (Logistics 1)", w.eval("curLesson.type") === "zhVocab"
    && w.document.body.textContent.includes("Logistics 1"));
}

/* ============ Suite G: HSKK + tách tiến trình 2 track ============ */
console.log("\n== Suite G: HSKK + tách track ==");
{
  const { w } = loadWindow();
  toZh(w);
  w.eval("go('practice')");
  click(w, "#zhHskkBtn");
  check("G1 mở luyện HSKK Sơ cấp: câu đầu 你好！, Mục 1/27 (SUA 31/10 dot expand18: Sơ cấp 10->27 mục theo 3 phần)", txt(w, ".zh-han") === "你好！"
    && w.document.body.textContent.includes("Mục 1/27"));
  /* SUA 28/10 (theo khoa C6b): moi cau HSKK phai bam Nghe truoc roi moi qua cau. */
  for (let i = 0; i < 27; i++) { click(w, "#zhHskkListen"); click(w, "#zhHskkNext"); } // SUA 31/10 dot expand18: Sơ cấp 10->27 mục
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
  check("G6 chuyển lại HSK: không còn là người mới (đã có tiến trình), màn chính 1 nút chính (Học tiếp) + nút xem chặng thường (SUA 02/11 A2: het 2 nut chinh)",
    w.eval("state.track") === "zh" && !w.document.querySelector("#zhEntryWelcome")
    && qa(w, ".btn-primary").length === 1 && !!w.document.querySelector("#zhNextBtn") && !!w.document.querySelector("#zhHomeStageBtn"));
}

console.log("\nTỔNG: PASS " + pass + " / FAIL " + fail + (failures.length ? " :: " + failures.join(" | ") : ""));
if (fail) process.exitCode = 2;
