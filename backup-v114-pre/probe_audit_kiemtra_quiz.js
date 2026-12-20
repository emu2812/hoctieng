// Audit KIEM TRA / THI THU (chi doc + render, KHONG sua file web).
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node probe_audit_kiemtra_quiz.js
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
function loadWindow() {
  const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const contentJs = fs.readFileSync(path.join(DIR, "..", "english-web-standalone", "content.js"), "utf8");
  const contentNew = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
  const configJs = fs.readFileSync(path.join(DIR, "..", "english-web-standalone", "config.js"), "utf8");
  w.eval(configJs + "\n" + contentJs + "\n" + contentNew + "\n" + inlines);
  w.__supabaseReady = Promise.resolve(null);
  try { var lg = w.document.querySelector("#landGuest"); if (lg) lg.click(); var le = w.document.querySelector("#landEn"); if (le) le.click(); } catch (e) {}
  return w;
}
const ev = (w, code) => w.eval(code);
const txt = (w) => w.document.querySelector("#app").textContent || "";

// ---- A. IELTS: so cau kiem tra cuoi chuong theo band ----
console.log("== A. IELTS chapter test: so cau / band ==");
{
  const w = loadWindow();
  const bands = ev(w, "RB_CHAPTER_MAP.map(function(c){return c.band;})");
  console.log("bands:", JSON.stringify(bands));
  bands.forEach(function (b) {
    const parts = ev(w, "chapterTestQuestions(" + JSON.stringify(b) + ").map(function(p){return p.name + ':' + p.qs.length;})");
    const total = ev(w, "chapterTestQuestions(" + JSON.stringify(b) + ").reduce(function(a,p){return a + p.qs.length;},0)");
    console.log("  band " + b + " -> " + parts.join(" + ") + " = " + total + " cau" + (total >= 30 ? " (>=30 OK)" : " (<30)"));
  });
}

// ---- B. IELTS mock: so cau / milestone ----
console.log("== B. IELTS mock: Nghe / Doc / milestone ==");
["4.5", "5.5", "6.5", "7.5"].forEach(function (m) {
  const w = loadWindow();
  const r = ev(w, "(function(){var mr = buildMockRun(" + JSON.stringify(m) + "); return {listen: mr.listen.n, read: mr.read.n, passages: mr.read.passages.length, substituted: !!mr.substituted, guided: !!mr.guided};})()");
  console.log("  mock " + m + ": Nghe " + r.listen + "/40, Doc " + r.read + "/40 (" + r.passages + " bai), substituted=" + r.substituted + ", guided-lan-dau=" + r.guided);
});

// ---- C1. Man chan kiem tra cuoi chuong (chua du 80%) ----
console.log("== C1. Man chan chapter test (chua du 80%) ==");
{
  const w = loadWindow();
  const band = ev(w, "RB_CHAPTER_MAP[0].band");
  w.__l = { type: "chapterTest", band: band };
  try {
    ev(w, "renderChapterTest(document.getElementById('app'), __l)");
    const t = txt(w);
    console.log("  band:", band, "| co '80%':", t.indexOf("80%") >= 0, "| co 'chuẩn nội bộ':", t.indexOf("chuẩn nội bộ") >= 0, "| co so buoc hien xong:", /Hiện xong: \d+\/\d+/.test(t), "| co nut Ve Lo trinh:", t.indexOf("Về Lộ trình") >= 0);
  } catch (e) { console.log("  ERROR gate render:", e.message); }
}

// ---- C2. Man ket qua kiem tra cuoi chuong (goi thang onDone) ----
console.log("== C2. Man ket qua chapter test (onDone) ==");
{
  const w = loadWindow();
  const band = ev(w, "RB_CHAPTER_MAP[0].band");
  w.eval("state.chapterTestDone = {}; state.chapterTestDone[" + JSON.stringify(band) + "] = true;");
  w.__l = { type: "chapterTest", band: band };
  try {
    ev(w, "renderChapterTest(document.getElementById('app'), __l)");
    const n = ev(w, "__l.qs.length");
    ev(w, "runFirstTry = {}; for (var i=0;i<" + n + ";i++) runFirstTry[i] = i>=2;");
    ev(w, "__l.onDone({firstN: " + (n - 2) + ", questions: __l.qs, wrong: [0,1]})");
    const t = txt(w);
    const h = w.document.querySelector("#app").innerHTML;
    console.log("  tong cau:", n);
    console.log("  co RB_BAND_NOTE (cau chuan IELTS khong cong bo...):", t.indexOf("Band ước lượng để tham khảo - IELTS không công bố bảng quy đổi cố định") >= 0);
    console.log("  co diem phan (Ngữ pháp/Đọc/Nghe dài):", /Ngữ pháp/.test(t), /Đọc/.test(t), /Nghe dài/.test(t));
    console.log("  co 'Câu chưa vững' + dap an dung + vi sao:", t.indexOf("Câu chưa vững") >= 0, "| nut Lam lai (#ctRedo):", !!w.document.querySelector("#ctRedo"), "| nut Ve Lo trinh:", !!w.document.querySelector("#ctBack2"));
    console.log("  giong khich le (qua/chua dat + lam lai nhe):", /Bạn đã qua/.test(t) || /làm lại nhé/.test(t), "| tu che bai (kém/tệ/dốt):", /Bạn kém|quá tệ|dốt/.test(t));
    console.log("  so lan xuat hien 'Band ước lượng':", (t.match(/Band ước lượng/g) || []).length);
    console.log("  co 'Đã vào Sổ lỗi sai':", t.indexOf("Đã vào Sổ lỗi sai") >= 0);
  } catch (e) { console.log("  ERROR result render:", e.message); }
}

// ---- D. Mock IELTS: mo lai sau khi da thi xong (co thi lai duoc khong?) ----
console.log("== D. Mock IELTS mo lai sau khi da o man sheet ==");
{
  const w = loadWindow();
  ev(w, "mockRun = buildMockRun('4.5'); mockRun.stage = 'sheet'; mockRun.listen = {groups: mockRun.listen.groups, gi: 0, c: 30, n: 40}; mockRun.read = {passages: mockRun.read.passages, pi: 0, c: 10, n: 15}; mockRun.write = {t1: mockRun.write.t1, t2: mockRun.write.t2, band: 6, ai: true, firstBand: 6, revisedBand: null}; mockRun.speak = {scripts: mockRun.speak.scripts, bands: mockRun.speak.bands, band: 6, ai: true, firstBand: 6, revisedBand: null, aiParts: []}; mockRun.times = {listen: 25*60000, read: 50*60000, write: 55*60000, speak: 12*60000};");
  ev(w, "state.mockTests = [{milestone: '4.5', date: '2026-11-01', listen: 6, read: 5.5, write: 6, speak: 6, overall: 6}];");
  try {
    ev(w, "openLesson({type: 'mockTest', milestone: '4.5'})");
    const t = txt(w);
    console.log("  man hien:", t.indexOf("Bảng điểm (xem lại trước khi lưu)") >= 0 ? "sheet CHUA luu (xem lai truoc khi luu)" : (t.indexOf("Đã lưu mốc thi thử") >= 0 ? "sheet DA luu" : "man khac"));
    console.log("  co nut 'Lưu mốc thi thử' (#mkSave) du da co moc 4.5 trong state:", !!w.document.querySelector("#mkSave"));
    console.log("  co nut Thi lai / Lam lai:", /Thi lại|Làm lại bài thi|Thi thử lại/.test(t));
    console.log("  co RB_BAND_NOTE:", t.indexOf("Band ước lượng để tham khảo - IELTS không công bố bảng quy đổi cố định") >= 0);
    console.log("  co phan biet (Máy ước lượng)/(Tự đánh giá):", t.indexOf("(Máy ước lượng)") >= 0, t.indexOf("(Tự đánh giá)") >= 0);
    console.log("  co dong thoi gian gioi han 30/60/60/14:", /giới hạn 30 phút/.test(t), /giới hạn 60 phút/.test(t), /giới hạn 14 phút/.test(t));
  } catch (e) { console.log("  ERROR mock re-entry:", e.message); }
}

// ---- E. TC/TP check + mock counts ----
console.log("== E. TC/TP check + mock counts ==");
{
  const w = loadWindow();
  const tc = ev(w, "TC_CHECK_ALL.map(function(c){return c.title + ':' + c.qs.length;})");
  console.log("  TC check:", JSON.stringify(tc));
  const tp = ev(w, "TP_CHECK.map(function(c){return c.title + ':' + c.qs.length;})");
  console.log("  TP check:", JSON.stringify(tp));
  console.log("  TC mock: L=" + ev(w, "TC_MOCK_L.length") + " R=" + ev(w, "TC_MOCK_R.length") + " (tong " + ev(w, "TC_MOCK_L.length + TC_MOCK_R.length") + "/200)");
  console.log("  TP mock I: L=" + ev(w, "TP_MOCK_L.length") + " R=" + ev(w, "TP_MOCK_R.length") + " (tong " + ev(w, "TP_MOCK_L.length + TP_MOCK_R.length") + "/70)");
  console.log("  TP mock II: L=" + ev(w, "TP_MOCK2_L.length") + " R=" + ev(w, "TP_MOCK2_R.length") + " W=" + ev(w, "TP_MOCK2_W.length") + " (tong " + ev(w, "TP_MOCK2_L.length + TP_MOCK2_R.length + TP_MOCK2_W.length") + "/104)");
}

// ---- F. ZH chapter test + mock counts ----
console.log("== F. ZH chapter test + mock counts ==");
{
  const w = loadWindow();
  for (let s = 1; s <= 6; s++) {
    const parts = ev(w, "zhChapterTestQuestions(" + s + ").map(function(p){return p.name + ':' + p.qs.length;})");
    const total = ev(w, "zhChapterTestQuestions(" + s + ").reduce(function(a,p){return a + p.qs.length;},0)");
    console.log("  ZH chang " + s + ": " + (parts.length ? parts.join(" + ") + " = " + total + " cau" : "KHONG CO CAU HOI"));
  }
  for (let h = 1; h <= 6; h++) {
    const m = ev(w, "(function(){var m = zhMockBuild(" + h + "); return {l: m.listen.n, r: m.read.n, w: m.write.n, t: m.total};})()");
    console.log("  ZH mock HSK" + h + ": Nghe " + m.l + " + Doc " + m.r + " + Viet " + m.w + " = " + m.t + " cau");
  }
}
console.log("DONE quiz probe");
