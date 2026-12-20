/* Probe v215 (5c) J05 — Bai tap sinh theo diem yeu ("Luyen diem yeu cua toi").
   Chay trong thu muc lam viec (ban sao DA AP snippet_v215_g_weakex.py):
   NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v215_g_weakex.js
   (mac dinh BASE = thu muc chua probe; can co config.js, content.js,
   content-new.js, index.html, g71_*.js.)
   Du lieu kiem: So loi sai + am yeu MAU CO DINH (khong doc du lieu that
   cua nguoi dung). Khong sua file goc. Khong day live. */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const BASE = process.env.PROBE_BASE || __dirname;
const htmlSrc = fs.readFileSync(BASE + "/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/content-new.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);
const g71 = fs.readdirSync(BASE).filter(function (f) { return /^g71_.*\.js$/.test(f); }).sort();
const g71Src = g71.map(function (f) { return fs.readFileSync(BASE + "/" + f, "utf8"); }).join("\n;\n");

let pass = 0, fail = 0;
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS " + name); }
  else { fail++; console.log("FAIL " + name + (extra ? " :: " + String(extra).slice(0, 300) : "")); }
}

function loadWindow() {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n;\n" + g71Src + "\n;window.__CONTENT = (typeof CONTENT !== 'undefined' ? CONTENT : null);");
  try { const g = w.document.querySelector("#landGuest"); if (g) g.click(); const e2 = w.document.querySelector("#landEn"); if (e2) e2.click(); } catch (e) {}
  return { dom, w };
}
function q(w, sel) { return w.document.querySelector(sel); }
function qa(w, sel) { return Array.prototype.slice.call(w.document.querySelectorAll(sel)); }
function txt(w, sel) { const el = q(w, sel); return el ? el.textContent : ""; }

/* ---- Du lieu mau CO DINH ---- */
const PAST = "2020-01-01", FUTURE = "2999-01-01";
const FIX = {
  hard: {
    "quiz:gram0:0": { kind: "quiz", lesson: "gram0", qi: 0, q: "She ___ to school every day.", options: ["go", "goes", "going", "gone"], a: 1, why: "Ngôi thứ ba số ít thì hiện tại đơn thêm -s.", cause: "grammar", causeBy: "rule", streak: 0, level: 0, fails: 5, due: PAST },
    "quiz:gram0:1": { kind: "quiz", lesson: "gram0", qi: 1, q: "Dịch: 'Tôi là học sinh.'", options: ["I am a student", "I is a student", "I am student", "I are a student"], a: 0, why: "'I' đi với 'am'; cần mạo từ 'a' trước danh từ đếm được.", cause: "grammar", causeBy: "rule", streak: 0, level: 0, fails: 3, due: PAST },
    "quiz:vocab0:0": { kind: "quiz", lesson: "vocabMulti:0", qi: 0, q: "Từ \"apple\" nghĩa là gì?", options: ["quả táo", "quả cam", "quả chuối", "quả nho"], a: 0, why: "'apple' nghĩa là quả táo.", cause: "vocab", causeBy: "rule", streak: 0, level: 0, fails: 3, due: PAST },
    "quiz:gram0:2": { kind: "quiz", lesson: "gram0", qi: 2, q: "He ___ a teacher.", options: ["is", "are", "am", "be"], a: 0, why: "'He' đi với 'is'.", cause: "grammar", causeBy: "rule", streak: 0, level: 0, fails: 1, due: PAST },
    "quiz:gram0:9": { kind: "quiz", lesson: "gram0", qi: 9, q: "They ___ happy.", options: ["is", "are", "am", "be"], a: 1, why: "'They' đi với 'are'.", cause: "grammar", causeBy: "rule", streak: 0, level: 0, fails: 9, due: FUTURE },
    "quiz:gram0:8": { kind: "quiz", lesson: "gram0", qi: 8, q: "It ___ cold.", options: ["is", "are", "am", "be"], a: 0, why: "'It' đi với 'is'.", cause: "grammar", causeBy: "rule", streak: 2, level: 2, fails: 7, due: PAST, done: true }
  },
  zhHard: {
    "quiz:zhGram0:0": { kind: "quiz", lesson: "zhGram0", qi: 0, q: "“你” nghĩa là gì?", options: ["bạn", "tôi", "anh ấy", "cô ấy"], a: 0, why: "“你” nghĩa là bạn.", cause: "vocab", causeBy: "rule", streak: 0, level: 0, fails: 4, due: PAST },
    "quiz:zhGram0:1": { kind: "quiz", lesson: "zhGram0", qi: 1, q: "“谢谢” nghĩa là gì?", options: ["cảm ơn", "xin chào", "tạm biệt", "xin lỗi"], a: 0, why: "“谢谢” nghĩa là cảm ơn.", cause: "vocab", causeBy: "rule", streak: 0, level: 0, fails: 2, due: PAST },
    "srs:nihao": { kind: "srs", han: "你好", pinyin: "nǐ hǎo", vi: "xin chào", streak: 0, level: 0, fails: 6, due: PAST }
  },
  tcHard: [
    { step: "tcStepX", q: "The report ___ ready.", ans: "is", why: "Chủ ngữ số ít đi với 'is'.", cause: "grammar", causeBy: "rule", level: 0, streak: 0, fails: 4, due: PAST },
    { step: "tcStepY", q: "Please ___ the form.", ans: "fill in", why: "'Fill in' nghĩa là điền vào.", cause: "vocab", causeBy: "rule", level: 0, streak: 0, fails: 2, due: PAST },
    { step: "tcStepZ", q: "The meeting ___ at 9.", ans: "starts", why: "Lịch trình dùng thì hiện tại đơn.", cause: "grammar", causeBy: "rule", level: 0, streak: 0, fails: 1, due: PAST }
  ],
  tpHard: [
    { step: "tpStepX", q: "“학교” nghĩa là gì?", ans: "trường học", why: "“학교” nghĩa là trường học.", cause: "vocab", causeBy: "rule", level: 0, streak: 0, fails: 3, due: PAST },
    { step: "tpStepY", q: "“감사합니다” nghĩa là gì?", ans: "cảm ơn", why: "“감사합니다” nghĩa là cảm ơn.", cause: "vocab", causeBy: "rule", level: 0, streak: 0, fails: 1, due: PAST }
  ],
  pronDiag: {
    en: { scores: [
      { sym: "θ", symVi: "âm /θ/ — đầu lưỡi đặt giữa hai hàm răng, thò ra một chút, thổi hơi qua", target: { kind: "ph", sym: "θ" }, w: "think", show: "think", read: "/θɪŋk/", vi: "nghĩ", score: 0 },
      { sym: "ð", symVi: "âm /ð/ — đầu lưỡi chạm răng, rung dây thanh", target: { kind: "ph", sym: "ð" }, w: "this", show: "this", read: "/ðɪs/", vi: "cái này", score: 0 }
    ], weak: [] },
    tc: { scores: [
      { sym: "θ", symVi: "âm /θ/ — đầu lưỡi đặt giữa hai hàm răng, thò ra một chút, thổi hơi qua", target: { kind: "ph", sym: "θ" }, w: "three", show: "three", read: "/θri:/", vi: "ba", score: 0 }
    ], weak: [] },
    tp: { scores: [
      { sym: "ㄱ chùng", symVi: "phụ âm ㄱ chùng — đầu âm tiết đọc nhẹ như “g”", target: { kind: "tpPron", sym: "ㄱ" }, w: "가", show: "가", read: "ga", vi: "âm ㄱ chùng", score: 0 }
    ], weak: [] }
  },
  wordPron: { "zh:nihao": { ai: 70, sym: "thanh 3", word: "你好" } },
  pronSrs: {
    "s:en:θ": { track: "en", kind: "sound", sym: "θ", symVi: "âm /θ/", word: "", level: 0, streak: 0, fails: 2, due: PAST, done: false },
    "s:en:ð": { track: "en", kind: "sound", sym: "ð", symVi: "âm /ð/", word: "", level: 0, streak: 0, fails: 0, due: PAST, done: false }
  }
};
function seed(w, fx) {
  w.eval("window.__SEED = " + JSON.stringify(fx) + ";\n" +
    "(function(){ var F = window.__SEED;\n" +
    "state.hard = JSON.parse(JSON.stringify(F.hard));\n" +
    "state.zhHard = JSON.parse(JSON.stringify(F.zhHard));\n" +
    "state.tcHard = JSON.parse(JSON.stringify(F.tcHard));\n" +
    "state.tpHard = JSON.parse(JSON.stringify(F.tpHard));\n" +
    "state.pronDiag = JSON.parse(JSON.stringify(F.pronDiag));\n" +
    "state.wordPron = JSON.parse(JSON.stringify(F.wordPron));\n" +
    "state.pronSrs = JSON.parse(JSON.stringify(F.pronSrs));\n" +
    "})();");
}
function clearAll(w) {
  w.eval("(function(){ state.hard = {}; state.zhHard = {}; state.tcHard = []; state.tpHard = []; state.pronDiag = {}; state.wordPron = {}; state.pronSrs = {}; })();");
}
function stageOrderOk(steps) {
  const rank = { recog: 0, order: 1, type: 2, speak: 3 };
  for (let i = 1; i < steps.length; i++) if (rank[steps[i].stage] < rank[steps[i - 1].stage]) return false;
  return true;
}

/* ================= Kich ban A: sinh bai + thu tu uu tien, du 4 track ================= */
const A = loadWindow();
seed(A.w, FIX);
check("A0 HARNESS eval xong, CONTENT co zhVocab", !!A.w.__CONTENT && Array.isArray(A.w.__CONTENT.zhVocab), "");
const enPlan = A.w.eval("WeakEx_build('en')");
check("A1 EN: sinh dung 10 buoc (4 nhan dien + 2 xep tu + 2 go + 2 noi)", enPlan.steps.length === 10, "steps=" + enPlan.steps.length);
check("A2 EN: thu tu giai doan nhan dien -> xep tu -> go -> noi",
  JSON.stringify(enPlan.steps.map(function (s) { return s.stage; })) === JSON.stringify(["recog", "recog", "recog", "recog", "order", "order", "type", "type", "speak", "speak"]),
  JSON.stringify(enPlan.steps.map(function (s) { return s.stage; })));
check("A3 EN: uu tien loi sai nhieu lan nhat (fails 5,3,3,1)",
  JSON.stringify(enPlan.steps.slice(0, 4).map(function (s) { return s.item.fails; })) === "[5,3,3,1]",
  JSON.stringify(enPlan.steps.slice(0, 4).map(function (s) { return s.item.fails; })));
check("A4 EN: loi chua den han (fails 9, due 2999) + loi da tot nghiep (done) KHONG vao bai",
  enPlan.steps.every(function (s) { return s.item.q !== "They ___ happy." && s.item.q !== "It ___ cold."; }), "");
const ordStep = enPlan.steps.filter(function (s) { return s.stage === "order"; })[0];
check("A5 EN: buoc xep tu lay dung cac tu cua dap an dung (I am a student)",
  !!ordStep && ordStep.words.slice().sort().join("|") === ["I", "a", "am", "student"].sort().join("|"), JSON.stringify(ordStep && ordStep.words));
const fix0 = A.w.eval("WeakEx_fixText(WeakEx_build('en').steps[0])");
check("A6 EN: giai thich gom nhan nguyen nhan + dap an dung + why da luu",
  fix0.indexOf("Ngữ pháp") >= 0 && fix0.indexOf("goes") >= 0 && fix0.indexOf("thêm -s") >= 0, fix0);
check("A7 EN: dem diem yeu = 4 loi + 2 am yeu", A.w.eval("WeakEx_count('en')") === 6, "count=" + A.w.eval("WeakEx_count('en')"));
const zhPlan = A.w.eval("WeakEx_build('zh')");
check("A8 ZH: sinh 6 buoc (3 nhan dien + 2 go + 1 noi), KHONG co xep tu",
  zhPlan.steps.length === 6 && zhPlan.steps.filter(function (s) { return s.stage === "order"; }).length === 0 && stageOrderOk(zhPlan.steps),
  "stages=" + JSON.stringify(zhPlan.steps.map(function (s) { return s.stage; })));
check("A9 ZH: muc loi chi co han (你好, sai 6 lan) duoc dung thanh cau trac nghiem dung dau",
  zhPlan.steps[0].item.q.indexOf("你好") >= 0 && zhPlan.steps[0].item.o.indexOf("xin chào") >= 0 && zhPlan.steps[0].item.o[zhPlan.steps[0].item.a] === "xin chào",
  JSON.stringify(zhPlan.steps[0].item));
const tcPlan = A.w.eval("WeakEx_build('tc')");
check("A10 TC: sinh 7 buoc (3 nhan dien + 1 xep tu + 2 go + 1 noi), thu tu dung",
  tcPlan.steps.length === 7 && stageOrderOk(tcPlan.steps), "stages=" + JSON.stringify(tcPlan.steps.map(function (s) { return s.stage; })));
check("A11 TC: dap an trac nghiem dung lai tu kho loi (o[a] = dap an dung, uu tien fails 4)",
  tcPlan.steps[0].item.fails === 4 && tcPlan.steps[0].item.o[tcPlan.steps[0].item.a] === "is",
  JSON.stringify(tcPlan.steps[0].item));
const tpPlan = A.w.eval("WeakEx_build('tp')");
check("A12 TP: sinh 5 buoc (2 nhan dien + 2 go + 1 noi), thu tu dung, uu tien fails 3",
  tpPlan.steps.length === 5 && stageOrderOk(tpPlan.steps) && tpPlan.steps[0].item.fails === 3,
  "stages=" + JSON.stringify(tpPlan.steps.map(function (s) { return s.stage; })));
check("A13 Ca 4 track: moi buoi <= 10 buoc",
  [enPlan, zhPlan, tcPlan, tpPlan].every(function (p) { return p.steps.length <= 10 && p.steps.length > 0; }), "");
check("A14 EN: am yeu nhat len buoc noi truoc (θ sai 2 lan truoc ð)",
  enPlan.steps[8].item.sym === "θ" && enPlan.steps[9].item.sym === "ð",
  JSON.stringify(enPlan.steps.slice(7).map(function (s) { return s.item.sym; })));

/* Het diem yeu -> bao dung (khong sinh bai rong). */
clearAll(A.w);
const emptyPlan = A.w.eval("WeakEx_build('en')");
check("A15 Het diem yeu: sinh 0 buoc, dem = 0",
  emptyPlan.steps.length === 0 && emptyPlan.nErr === 0 && emptyPlan.nPron === 0 && A.w.eval("WeakEx_count('en')") === 0, "");
A.w.eval("lessonStart = Date.now(); runWrong = []; runFirstTry = {}; openLesson({type:'weakEx', track:'en'})");
const appTxt = txt(A.w, "#app");
check("A16 Het diem yeu: man hien dung cau bao + nut sang On tap",
  appTxt.indexOf("không còn điểm yếu nào nổi bật") >= 0 && appTxt.indexOf("ôn lại bài cũ") >= 0 && !!q(A.w, "#WeakExReview"), appTxt.slice(0, 200));

/* ================= Kich ban B: lam bai EN, ghi dung luat SRS ================= */
const B = loadWindow();
seed(B.w, FIX);
B.w.eval("lessonStart = Date.now(); runWrong = []; runFirstTry = {}; openLesson({type:'weakEx', track:'en'})");
check("B1 Man bai EN: cau 1 la loi sai 5 lan, co 4 nut dap an",
  txt(B.w, "#app").indexOf("She ___ to school every day.") >= 0 && qa(B.w, "[data-weakex-wi]").length === 4, "");
const a0 = B.w.eval("curLesson.plan.steps[0].item.a");
const duePlus3 = B.w.eval("addDaysStr(todayStr(), 3)");
const duePlus1 = B.w.eval("addDaysStr(todayStr(), 1)");
q(B.w, '[data-weakex-wi="' + a0 + '"]').click();
check("B2 Tra loi dung: hien giai thich (nguyen nhan + dap an + why)",
  txt(B.w, "#WeakExWhy").indexOf("Đúng rồi") >= 0 && txt(B.w, "#WeakExWhy").indexOf("Ngữ pháp") >= 0 && txt(B.w, "#WeakExWhy").indexOf("goes") >= 0, txt(B.w, "#WeakExWhy"));
check("B3 Tra loi dung: hardJudge dung luat SRS (streak 0->1, hen +3 ngay)",
  B.w.eval("state.hard['quiz:gram0:0'].streak") === 1 && B.w.eval("state.hard['quiz:gram0:0'].due") === duePlus3,
  "streak=" + B.w.eval("state.hard['quiz:gram0:0'].streak") + " due=" + B.w.eval("state.hard['quiz:gram0:0'].due"));
q(B.w, "#WeakExNext").click();
check("B4 Nut Tiep tuc: sang cau 2 (loi Dich 'Tôi là học sinh.')",
  txt(B.w, "#app").indexOf("Dịch: 'Tôi là học sinh.'") >= 0, txt(B.w, "#app").slice(0, 200));

/* Tra loi SAI o cua so moi: fails +1, streak ve 0, hen mai. */
const B2 = loadWindow();
seed(B2.w, FIX);
B2.w.eval("lessonStart = Date.now(); runWrong = []; runFirstTry = {}; openLesson({type:'weakEx', track:'en'})");
const a0b = B2.w.eval("curLesson.plan.steps[0].item.a");
const wrongIdx = (a0b + 1) % 4;
q(B2.w, '[data-weakex-wi="' + wrongIdx + '"]').click();
check("B5 Tra loi sai: hien dap an dung + giai thich",
  txt(B2.w, "#WeakExWhy").indexOf("Chưa đúng") >= 0 && txt(B2.w, "#WeakExWhy").indexOf("goes") >= 0, txt(B2.w, "#WeakExWhy"));
check("B6 Tra loi sai: fails 5->6, streak 0, hen mai (khong tot nghiep som)",
  B2.w.eval("state.hard['quiz:gram0:0'].fails") === 6 && B2.w.eval("state.hard['quiz:gram0:0'].streak") === 0 && B2.w.eval("state.hard['quiz:gram0:0'].due") === duePlus1,
  "fails=" + B2.w.eval("state.hard['quiz:gram0:0'].fails") + " due=" + B2.w.eval("state.hard['quiz:gram0:0'].due"));

/* ================= Kich ban C: 1 loi + 1 am yeu — cham 1 lan/buoi ================= */
const C = loadWindow();
C.w.eval("(function(){ state.hard = { 'quiz:gram0:1': { kind:'quiz', lesson:'gram0', qi:1, q:\"Dịch: 'Tôi là học sinh.'\", options:['I am a student','I is a student','I am student','I are a student'], a:0, why:\"'I' đi với 'am'.\", cause:'grammar', causeBy:'rule', streak:0, level:0, fails:2, due:'2020-01-01' } }; state.zhHard = {}; state.tcHard = []; state.tpHard = []; state.pronDiag = { en: { scores: [{ sym:'θ', symVi:'âm /θ/ — đầu lưỡi đặt giữa hai hàm răng', target:{kind:'ph',sym:'θ'}, w:'think', show:'think', read:'/θɪŋk/', vi:'nghĩ', score:0 }], weak: [] } }; state.wordPron = {}; state.pronSrs = { 's:en:θ': { track:'en', kind:'sound', sym:'θ', symVi:'âm /θ/', word:'', level:0, streak:0, fails:0, due:'2020-01-01', done:false } }; })();");
const cPlan = C.w.eval("WeakEx_build('en')");
check("C1 Chi 1 loi + 1 am: sinh 3 buoc (nhan dien + xep tu + noi)",
  JSON.stringify(cPlan.steps.map(function (s) { return s.stage; })) === JSON.stringify(["recog", "order", "speak"]), JSON.stringify(cPlan.steps.map(function (s) { return s.stage; })));
C.w.eval("lessonStart = Date.now(); runWrong = []; runFirstTry = {}; openLesson({type:'weakEx', track:'en'})");
const ca = C.w.eval("curLesson.plan.steps[0].item.a");
q(C.w, '[data-weakex-wi="' + ca + '"]').click();
check("C2 Nhan dien dung: streak 0->1", C.w.eval("state.hard['quiz:gram0:1'].streak") === 1, "");
q(C.w, "#WeakExNext").click();
check("C3 Buoc xep tu: hien du 4 nut tu", qa(C.w, "[data-weakex-ow]").length === 4, "");
const cWords = C.w.eval("curLesson.plan.steps[1].words");
for (let ci = 0; ci < cWords.length; ci++) q(C.w, '[data-weakex-ow="' + ci + '"]').click();
q(C.w, "#WeakExCheck").click();
check("C4 Xep dung thu tu: giai thich hien, streak VAN 1 (khong cham don trong buoi)",
  txt(C.w, "#WeakExWhy").indexOf("Đúng rồi") >= 0 && C.w.eval("state.hard['quiz:gram0:1'].streak") === 1,
  "streak=" + C.w.eval("state.hard['quiz:gram0:1'].streak"));
q(C.w, "#WeakExNext").click();
check("C5 Buoc noi: hien tu 'think' + o go lai (khong mic thi go)",
  txt(C.w, "#app").indexOf("think") >= 0 && !!q(C.w, "#WeakExType"), "");
const inp = q(C.w, "#WeakExType");
inp.value = "think";
q(C.w, "#WeakExCheck").click();
check("C6 Noi (go lai dung): pronSrsJudge dung luat (streak 0->1)",
  txt(C.w, "#WeakExWhy").indexOf("Đúng rồi") >= 0 && C.w.eval("state.pronSrs['s:en:θ'].streak") === 1,
  "streak=" + C.w.eval("state.pronSrs['s:en:θ'].streak"));
q(C.w, "#WeakExNext").click();
check("C7 Tong ket: 'Xong buổi luyện điểm yếu' + dung ngay lan dau 3/3",
  txt(C.w, "#app").indexOf("Xong buổi luyện điểm yếu") >= 0 && txt(C.w, "#app").indexOf("3/3") >= 0, txt(C.w, "#app").slice(0, 200));

/* ================= Dat vao dung cho (source) + chuoi cam ================= */
const idxSrc = fs.readFileSync(BASE + "/index.html", "utf8");
check("D1 Dispatch + typeMap co weakEx",
  idxSrc.indexOf('else if (l.type === "weakEx") renderWeakEx(app, l);') >= 0 && idxSrc.indexOf('weakEx: "Luyện điểm yếu của tôi"') >= 0, "");
check("D2 The EN Luyen tap: nut data-weakex, giu id practiceGrpWeak + chu 'lỗi sai'",
  idxSrc.indexOf('data-weakex="en"') >= 0 && idxSrc.indexOf('id="practiceGrpWeak"') >= 0 && idxSrc.indexOf("Ôn điểm yếu</b> — lỗi sai + âm yếu") >= 0, "");
check("D3 The ZH/TC/TP mo WeakEx dung track (khong con go review)",
  idxSrc.indexOf('openLesson({ type: "weakEx", track: "zh" })') >= 0 && idxSrc.indexOf('openLesson({ type: "weakEx", track: "tc" })') >= 0 && idxSrc.indexOf('openLesson({ type: "weakEx", track: "tp" })') >= 0, "");
/* SUA 14/12 v300 vong 2 (funcsep F2): nut Luyen diem yeu da bo khoi On tap — #reviewWeakExBtn khong con (index.html:10356 "v300 FUNCSEP F2: nut Luyen diem yeu da bo khoi On tap; weakEx chi mo tu Luyen tap"); weakEx chi mo tu Luyen tap (D2/D3) + tu the Am yeu (data-weakex-go, index.html:15962). */
check("D4 (F2) On tap KHONG con nut Luyen diem yeu (#reviewWeakExBtn) + the Am yeu van co duong vao weakEx (data-weakex-go)",
  idxSrc.indexOf('id="reviewWeakExBtn"') < 0 && idxSrc.indexOf('data-weakex-go=') >= 0 && idxSrc.indexOf("v300 FUNCSEP F2") >= 0, "");
check("D5 Khong con nut cu data-weaksession; ham weakSession cu van con (tuong thich)",
  idxSrc.indexOf("data-weaksession") < 0 && idxSrc.indexOf("function renderWeakSession") >= 0, "");
const FORBIDDEN = "Wav2Vec2";
["index.html", "content-new.js", "content.js"].forEach(function (f) {
  const s = fs.readFileSync(BASE + "/" + f, "utf8");
  check("D6 Chuoi cam QT-09 = 0 trong " + f, s.indexOf(FORBIDDEN) < 0, "");
});

console.log("\n==== KET QUA: " + pass + " PASS, " + fail + " FAIL ====");
process.exit(fail ? 1 : 0);
