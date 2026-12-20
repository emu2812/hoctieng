// SOI 02/11 - man bai hoc + cuc chuan xac (READ-ONLY).
const fs = require("fs");
const path = require("path");
const { JSDOM, VirtualConsole } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const vc = new VirtualConsole();
vc.on("jsdomError", e => console.log("JSDOM_ERROR: " + (e.message || e)));
function fresh(seedObj) {
  const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify(seedObj || { xp: 0, hard: {}, state: {}, lessons: {} }));
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  w.eval(fs.readFileSync(path.join(DIR, "config.js"), "utf8") + "\n" + fs.readFileSync(path.join(DIR, "content.js"), "utf8") + "\n" + fs.readFileSync(path.join(DIR, "content-new.js"), "utf8") + "\n" + inlines);
  w.eval("render();");
  return w;
}
function txt(el) { return (el ? (el.textContent || "") : "").replace(/\s+/g, " ").trim(); }
function ev(w, code) { try { return w.eval(code); } catch (e) { return "THROW:" + e.message; } }
function show(w, label, n) { console.log("--- " + label + ": " + txt(w.document.querySelector("#app")).slice(0, n || 700)); }

// ---------- EN lessons ----------
console.log("===== EN classroom (tu vung) =====");
(function () {
  const w = fresh();
  w.eval('chooseLandingTrack("en"); openStep(stepById("classroom"));');
  const t = txt(w.document.querySelector("#app"));
  console.log("chip vi tri: " + (t.match(/Chương 1 · Bước \d\/\d|Bước \d\/\d/g) || []).join(" // "));
  console.log("co 'Vong'/'Nac nho'/'Tu nho'/'Bo qua'/'Luu meo'/'Soi guong'/'ban dia': " + ["Vòng", "Nấc nhớ", "Tự nhớ", "Bỏ qua", "Lưu mẹo", "Soi gương", "bản địa"].map(s => s + "=" + (t.indexOf(s) >= 0)).join(" "));
  console.log("so the/btn 'Hien nghia': " + w.document.querySelectorAll("#app button").length);
  show(w, "EN classroom dau bai", 400);
})();
console.log("\n===== EN gram0 (ngu phap) =====");
(function () {
  const w = fresh();
  w.eval('chooseLandingTrack("en"); openStep(stepById("gram0"));');
  const t = txt(w.document.querySelector("#app"));
  console.log("vi tri 'Vi du' vs 'Quy tac': ex=" + t.indexOf("Ví dụ") + " rule=" + t.indexOf("Quy tắc") + " (ex truoc rule = " + (t.indexOf("Ví dụ") >= 0 && t.indexOf("Quy tắc") >= 0 && t.indexOf("Ví dụ") < t.indexOf("Quy tắc")) + ")");
  show(w, "EN gram0", 500);
})();
console.log("\n===== EN listen0 + read0 (Band 0 moi) =====");
(function () {
  const w = fresh();
  w.eval('chooseLandingTrack("en"); openStep(stepById("listen0"));');
  let t = txt(w.document.querySelector("#app"));
  console.log("listen0: co nut phat=" + (t.indexOf("🔊") >= 0) + " | co 'loi thoai'=" + (t.indexOf("lời thoại") >= 0) + " | co cau hoi=" + (t.indexOf("Câu 1") >= 0) + " | co '+10 XP'=" + (t.indexOf("+10 XP") >= 0) + " | co 'Lam lai'=" + (t.indexOf("Làm lại") >= 0));
  show(w, "EN listen0", 500);
  const w2 = fresh();
  w2.eval('chooseLandingTrack("en"); openStep(stepById("read0"));');
  t = txt(w2.document.querySelector("#app"));
  console.log("read0: co doan van=" + (t.length > 300) + " | co dich=" + (t.indexOf("Dịch") >= 0 || t.indexOf("dịch") >= 0) + " | co cau hoi=" + (t.indexOf("Câu 1") >= 0));
  show(w2, "EN read0", 500);
})();
console.log("\n===== EN pron1 (44 am) =====");
(function () {
  const w = fresh();
  w.eval('chooseLandingTrack("en"); openStep(stepById("pron1"));');
  const t = txt(w.document.querySelector("#app"));
  console.log("co '44 am'=" + (t.indexOf("44 âm") >= 0) + " | co khoa tuan tu=" + (t.indexOf("theo thứ tự") >= 0 || t.indexOf("tuần tự") >= 0) + " | co soi guong=" + (t.indexOf("Soi gương") >= 0));
  show(w, "EN pron1", 400);
})();
console.log("\n===== EN viet Task 1 (tim tu khoa) =====");
(function () {
  const w = fresh();
  w.eval('chooseLandingTrack("en"); go("roadmap");');
  const app = w.document.querySelector("#app");
  const t = txt(app);
  console.log("tren map EN: co 'Viet'=" + (t.indexOf("Viết") >= 0) + " | co 'Tu cham'=" + (t.indexOf("Tự chấm") >= 0) + " | co 'viet lai'=" + (t.toLowerCase().indexOf("viết lại") >= 0));
})();

// ---------- TC/TP lessons ----------
console.log("\n===== TC v0 (tu vung, khung moi) =====");
(function () {
  const w = fresh();
  w.eval('chooseLandingTrack("tc"); tcOpenStep("v0");');
  const t = txt(w.document.querySelector("#app"));
  console.log("co 'Tu nho truoc'=" + (t.indexOf("Tự nhớ") >= 0) + " | co 'Nac nho'=" + (t.indexOf("Nấc nhớ") >= 0) + " | co 'Nho roi'=" + (t.indexOf("Nhớ rồi") >= 0) + " | co 'Bo qua the'=" + (t.indexOf("Bỏ qua thẻ") >= 0) + " | co 'Soi guong'=" + (t.indexOf("Soi gương") >= 0) + " | co video ban ngu=" + (t.indexOf("người bản") >= 0));
  show(w, "TC v0", 500);
})();
console.log("\n===== TP v0 (tu vung, khung moi) =====");
(function () {
  const w = fresh();
  w.eval('chooseLandingTrack("tp"); tpOpenStep("v0");');
  const t = txt(w.document.querySelector("#app"));
  console.log("co 'Tu nho truoc'=" + (t.indexOf("Tự nhớ") >= 0) + " | co 'Nac nho'=" + (t.indexOf("Nấc nhớ") >= 0) + " | co 'Soi guong'=" + (t.indexOf("Soi gương") >= 0));
  show(w, "TP v0", 400);
})();
console.log("\n===== TC nghe/doc (trung thuc gioi han) =====");
(function () {
  const w = fresh();
  w.eval('chooseLandingTrack("tc"); go("roadmap");');
  const t = txt(w.document.querySelector("#app"));
  console.log("tren map TC: co 'giong may'=" + (t.indexOf("giọng máy") >= 0) + " | co 'tu soan'=" + (t.indexOf("tự soạn") >= 0) + " | co 'khong phai de thi that'=" + (t.indexOf("không phải đề thi thật") >= 0));
})();

// ---------- ZH lessons: click path-node ----------
console.log("\n===== ZH the tu (click path-node dau) =====");
(function () {
  const w = fresh();
  w.eval('chooseLandingTrack("zh"); go("roadmap");');
  const node = w.document.querySelector(".path-node");
  console.log("path-node dau: " + (node ? txt(node).slice(0, 100) : "KHONG CO"));
  if (node) node.click();
  const t = txt(w.document.querySelector("#app"));
  console.log("sau click: app dau = " + t.slice(0, 300));
  console.log("co chu Han=" + /[\u4e00-\u9fff]/.test(t) + " | co pinyin(dau thanh)=" + /[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/.test(t) + " | co 'Soi gương'=" + (t.indexOf("Soi gương") >= 0) + " | co 'Tu nho'=" + (t.indexOf("Tự nhớ") >= 0));
})();

// ---------- CUC CHUAN XAC: so lieu ----------
console.log("\n===== ACC: dem buoc vs hien thi =====");
(function () {
  const w = fresh();
  console.log("RB_CH1_STEPS len = " + ev(w, "RB_CH1_STEPS.length") + " | ids = " + ev(w, "RB_CH1_STEPS.map(function(s){return s.id;}).join(',')"));
  console.log("RB_CH1_GATE_NEED = " + ev(w, "typeof RB_CH1_GATE_NEED !== 'undefined' ? RB_CH1_GATE_NEED : 'undef'"));
  console.log("TC stage0 learn = " + ev(w, "TC_STAGES[0].steps.filter(function (id) { var m = tcStepMeta(id); return m && m.kind !== 'check' && m.kind !== 'mock'; }).length"));
  console.log("TP stage0 learn = " + ev(w, "TP_STAGES[0].steps.filter(function (id) { var m = tpStepMeta(id); return m && m.kind !== 'check' && m.kind !== 'mock'; }).length"));
  console.log("ZH stage1 progress = " + ev(w, "JSON.stringify(zhPositionProgress(1))"));
  console.log("ZH_STAGE_GOALS len = " + ev(w, "ZH_STAGE_GOALS.length"));
  console.log("TC_STAGES len = " + ev(w, "TC_STAGES.length") + " | TP_STAGES len = " + ev(w, "TP_STAGES.length"));
})();
console.log("\n===== ACC: mock hub hien thi =====");
(function () {
  const w = fresh();
  w.eval('chooseLandingTrack("en"); go("roadmap");');
  const t = txt(w.document.querySelector("#app"));
  console.log("map EN co '40 cau'=" + (t.indexOf("40 câu") >= 0) + " | co '30 cau'=" + (t.indexOf("30 câu") >= 0));
  const w2 = fresh();
  w2.eval('chooseLandingTrack("tc"); go("roadmap");');
  const t2 = txt(w2.document.querySelector("#app"));
  console.log("map TC co '200 cau'=" + (t2.indexOf("200 câu") >= 0) + " | co '30 cau'=" + (t2.indexOf("30 câu") >= 0));
  const w3 = fresh();
  w3.eval('chooseLandingTrack("tp"); go("roadmap");');
  const t3 = txt(w3.document.querySelector("#app"));
  console.log("map TP co '70'=" + (t3.indexOf("70") >= 0) + " | co '104'=" + (t3.indexOf("104") >= 0));
})();
console.log("\n===== ACC: video markers GRAMMAR_VIDEOS =====");
(function () {
  const w = fresh();
  const r = ev(w, "(function(){ var ks = Object.keys(GRAMMAR_VIDEOS); var noMark = []; var bbc = []; ks.forEach(function(k){ var v = GRAMMAR_VIDEOS[k]; var note = (v.note || '') + ' ' + (v.title || ''); if (/BBC|CỜ: dạy bằng tiếng Anh/.test(note)) bbc.push(k); else if (!/tiếng Việt|song ngữ|Vietsub|nghe tiếng Trung|Tiếng Việt/.test(note)) noMark.push(k); }); return JSON.stringify({total: ks.length, bbc: bbc.length, noMark: noMark.length, noMarkSample: noMark.slice(0, 15)}); })()");
  console.log("GRAMMAR_VIDEOS: " + r);
})();
console.log("\n===== ACC: du lieu ngon ngu trong (thieu truong) =====");
(function () {
  const w = fresh();
  const r = ev(w, "(function(){ var out = {}; try { var zhSets = ZH_VOCAB || ZH_SETS || null; out.zhKeys = zhSets ? Object.keys(zhSets).length : 'no-var'; } catch(e){ out.zhKeys = 'THROW'; } try { var tc0 = TC_VOCAB[Object.keys(TC_VOCAB)[0]]; out.tcFirstSetCards = tc0.cards.length; out.tcEmptyIPA = tc0.cards.filter(function(c){ return !c.ipa; }).length; out.tcEmptyMean = tc0.cards.filter(function(c){ return !c.vi; }).length; } catch(e){ out.tcErr = e.message; } try { var tp0 = TP_VOCAB[Object.keys(TP_VOCAB)[0]]; out.tpFirstSetCards = tp0.cards.length; out.tpEmptyRead = tp0.cards.filter(function(c){ return !c.r; }).length; out.tpEmptyMean = tp0.cards.filter(function(c){ return !c.vi; }).length; } catch(e){ out.tpErr = e.message; } return JSON.stringify(out); })()");
  console.log("du lieu mau: " + r);
})();
console.log("\nDONE lesson_accuracy");
