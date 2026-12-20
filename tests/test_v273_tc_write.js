// test_v273_tc_write.js — Wave 2 v273: TOEIC Speaking/Writing CEFR + TC_WRITE.
// Chạy TRÊN BẢN SAO ĐÃ PATCH trong scratch (không động cây nháp):
//   NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v273_tc_write.js
// tại ~/workspace/ielts-rebuild/scratch-fix20261202/v273/
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = __dirname;
const BASE = "/home/hatch/workspace";
let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra === undefined ? "" : extra); } else { console.log("PASS:", name); } }

const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const configSrc = fs.readFileSync(path.join(BASE, "ielts-rebuild", "config.js"), "utf8");
const contentSrc = fs.readFileSync(path.join(DIR, "content.js"), "utf8");
const cnSrc = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
const inlines = [...htmlSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
const g71Src = fs.readdirSync(DIR).filter(f => /^g71_.*\.js$/.test(f)).sort()
  .map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try {
  w.eval(configSrc + "\n" + contentSrc + "\n" + cnSrc + "\n" + inlines + "\n" + g71Src + "\n;window.__C = CONTENT;");
  w.eval("state.track = \"tc\";");
  console.log("LOAD OK");
} catch (e) { console.log("LOAD FAIL:", e.message); process.exit(1); }
const get = (n) => { try { return w.eval(n); } catch (e) { return undefined; } };
const words = (s) => (s || "").split(/\s+/).filter(Boolean).length;

// ---------- 1. TC_WRITE: 28 mục ----------
const tw = get("TC_WRITE") || [];
check("W1 TC_WRITE 42 bài (SUA 19/12 v308: 28->42; Q6-7 x13, Q1-5 x21, Q8 x8 Dot A v308; cu: Q6-7 x8, Q1-5 x15, Q8 x5)", tw.length === 42
  && tw.filter(x => x.q === "6-7").length === 13
  && tw.filter(x => x.q === "1-5").length === 21
  && tw.filter(x => x.q === "8").length === 8,
  tw.length + " | " + JSON.stringify(tw.map(x => x.q)));
check("W1b tiêu đề 42 mục không trùng nhau (SUA 19/12 v308: 28->42, da do distinct=42)", new Set(tw.map(x => x.title)).size === 42);
check("W1c mọi mục đủ trường title/q/checklist/prompt/hints/model/modelNote",
  tw.every(x => x.title && x.q && Array.isArray(x.checklist) && x.checklist.length >= 3
    && x.prompt && Array.isArray(x.hints) && x.hints.length >= 3 && x.model && x.modelNote));

// ---------- 2. Q8: 5 đề luận, mẫu 300-330 từ, 5 đoạn, why ghi đúng số từ ----------
const q8 = tw.filter(x => x.q === "8");
check("W2 Q8 có 8 đề (SUA 19/12 v308: 5->8, +3 de Dot A v308: AI sang loc, lam viec tu xa chuan moi, cam dien thoai ca nhan; cu: 1 cũ + 4 mới)", q8.length === 8, q8.map(x => x.title).join(" | "));
check("W2b mẫu Q8 dài 300-330 từ (đếm thật)", q8.every(x => { const n = words(x.model); return n >= 300 && n <= 330; }),
  JSON.stringify(q8.map(x => words(x.model))));
check("W2c modelNote Q8 ghi đúng số từ đếm được", q8.every(x => x.modelNote.indexOf("Bài mẫu dài " + words(x.model) + " từ") >= 0),
  JSON.stringify(q8.map(x => (x.modelNote.match(/Bài mẫu dài (\d+) từ/) || [])[1] + " vs " + words(x.model))));
check("W2d mẫu Q8 đủ 5-6 đoạn (mở - lý do - phản biện - kết), why nêu rõ phản biện", q8.every(x => { const n = x.model.split("\n\n").length; return n >= 5 && n <= 6; })
  && q8.every(x => x.modelNote.indexOf("phản biện") >= 0),
  JSON.stringify(q8.map(x => x.model.split("\n\n").length)));
check("W2e checklist Q8 giữ yêu cầu >=300 từ", q8.every(x => x.checklist.some(c => c.indexOf("300 từ") >= 0)));
check("W2f đề Q8 mới đúng chủ đề công sở/thương mại, khác đề cũ (SUA 19/12 v308: them nhan tao|chuan moi|dien thoai cho 3 de moi Dot A v308)",
  q8.slice(1).every(x => /linh hoạt|trực tuyến|4 ngày|mạng xã hội|nhân tạo|chuẩn mới|điện thoại/.test(x.title)));

// ---------- 3. Q1-5: mỗi câu 3 mục (1 cũ + 2 mới), 1 câu mẫu, đủ 2 từ cho sẵn ----------
const q15 = tw.filter(x => x.q === "1-5");
check("W3 Q1-5 mỗi câu có đúng 3 mục", [1, 2, 3, 4, 5].every(n =>
  q15.filter(x => x.title.indexOf("Câu " + n + " ") === 0).length === 3),
  JSON.stringify([1, 2, 3, 4, 5].map(n => q15.filter(x => x.title.indexOf("Câu " + n + " ") === 0).length)));
let w3bad = [];
q15.forEach(x => {
  const m = x.prompt.match(/cho sẵn: (\w+) \/ (\w+)/);
  if (!m) { w3bad.push(x.title + ": không tách được cặp từ"); return; }
  const ml = x.model.toLowerCase();
  [m[1], m[2]].forEach(wd => {
    if (ml.indexOf(wd) < 0 && ml.indexOf(wd + "ing") < 0 && ml.indexOf(wd + "s") < 0 && ml.indexOf(wd.slice(0, -1) + "ing") < 0)
      w3bad.push(x.title + ": thiếu từ " + wd);
  });
  if ((x.model.match(/\./g) || []).length !== 1) w3bad.push(x.title + ": mẫu không phải đúng 1 câu");
  if (!/[\u00c0-\u1ef9]/.test(x.modelNote)) w3bad.push(x.title + ": modelNote không phải tiếng Việt");
});
check("W3b mẫu Q1-5 dùng đủ 2 từ cho sẵn, đúng 1 câu, why tiếng Việt", w3bad.length === 0, w3bad.join("; "));
check("W3c cặp từ Q1-5 mới không trùng cặp cũ (SUA 19/12 v308: chong crash khi prompt khong co cap tu — muc thieu cap tu FAIL thay vi TypeError lam chet file truoc W4-W9; 6 bai Q1-5 moi chang 200 khong co 'cho san: X / Y', xem W3b — LOI THAT)",
  (() => {
    const oldPairs = [["deliver", "package"], ["discuss", "chart"], ["wait", "platform"], ["taste", "soup"], ["repair", "machine"]];
    const news = q15.slice(5).map(x => { const m = x.prompt.match(/cho sẵn: (\w+) \/ (\w+)/); return m ? m.slice(1) : null; });
    return news.every(p => p && !oldPairs.some(o => o[0] === p[0] && o[1] === p[1]));
  })());

// ---------- 4. Lộ trình: w14-w27 vào đúng chặng ----------
const stages = get("TC_STAGES");
const lens = stages.map(s => (s.steps || []).length);
check("W4 TC_STAGES [148,306,173,192,143,148] = 1110 bước (SUA 21/12 v310 GĐ3: 1104->1110 do F3 +6 tram TC; SUA 19/12 v308: [304,172,189,143]=808 -> [145,306,173,192,143,145]=1104, 6 chang; SUA 08/12 v287 F-D B21: chang 600 +p12, 807->808; SUA 04/12 v280: buoc TC 301->304 (804->807))", JSON.stringify(lens) === "[148,306,173,192,143,148]" && lens.reduce((a, b) => a + b, 0) === 1110, lens.join("/"));
const wPerStage = stages.map(s => s.steps.filter(x => x[0] === "w").length);
check("W4b Viết mỗi chặng [7,8,8,6,6,7] (SUA 19/12 v308: [8,8,6,6]->[7,8,8,6,6,7])", JSON.stringify(wPerStage) === "[7,8,8,6,6,7]", JSON.stringify(wPerStage));
check("W4c tcStepMeta w0..w41 đều kind write đúng ref (SUA 19/12 v308: w0..w27 -> w0..w41)",
  get("[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41].every(function(i){var m=tcStepMeta('w'+i);return m&&m.kind==='write'&&m.ref===i;})") === true);
check("W4d bước w mới nằm đúng chặng (450: w14,w15,w24; 600: w16,w17,w18,w25; 750: w19,w20,w21,w26; 900: w22,w23,w27) (SUA 19/12 v308: chang 450/600/750/900 gio la stages[1]/[2]/[3]/[4])",
  ["w14", "w15", "w24"].every(id => stages[1].steps.indexOf(id) >= 0)
  && ["w16", "w17", "w18", "w25"].every(id => stages[2].steps.indexOf(id) >= 0)
  && ["w19", "w20", "w21", "w26"].every(id => stages[3].steps.indexOf(id) >= 0)
  && ["w22", "w23", "w27"].every(id => stages[4].steps.indexOf(id) >= 0));
check("W4e cuối mỗi chặng vẫn là check,mock; w1<c0, w13<c3 (SUA 19/12 v308: chang 450/900 gio la stages[1]/[4])",
  get("TC_STAGES.every(function(s){return s.steps.slice(-2).map(function(x){return x[0];}).join(',')==='c,m';})") === true
  && get("TC_STAGES[1].steps.indexOf('w1') < TC_STAGES[1].steps.indexOf('c0') && TC_STAGES[4].steps.indexOf('w13') < TC_STAGES[4].steps.indexOf('c3')") === true);
const kc = get("tcTpKindCounts89(true)");
check("W4f kindCounts write = 42 (SUA 19/12 v308: 28->42)", kc && kc.write && kc.write[1] === 42, JSON.stringify(kc && kc.write));

// ---------- 5. Cổng 80% chặng 450 với tổng mới ----------
const gate = get("(function(){ tcNorm(); state.tcEntryPlaced = { stage: 1, score: 4, total: 16, at: Date.now(), v308: true }; /* SUA 19/12 v308: xep nguoi hoc o chang 450 (co che tcEntryPlaced v125d) de tcNextStep bat dau tu chang 450 */ var st=TC_STAGES[1]; var learn=st.steps.filter(function(id){var m=tcStepMeta(id);return m&&m.kind!=='check'&&m.kind!=='mock';}); learn.slice(0,244).forEach(function(id){state.tcDone[id]=true;}); saveState(); var nx=tcNextStep(); return {learn: learn.length, next: nx&&nx.id}; })()");
check("W5 cổng 80% chặng 450: 304 bước học, xong 244 thì gợi ý c0 (SUA 19/12 v308: 302->304 hoc, 242->244 = needRound 80% chang 450, dat tcEntryPlaced stage 1; cu: 242/302=80,1% >= 80% theo tcNextStep; SUA 04/12 v280: 299->302 do +3 bo so dem v378-v380)", gate && gate.learn === 304 && gate.next === "c0", JSON.stringify(gate));

// ---------- 6. CEFR Speaking/Writing (bảng ETS) ----------
function cefrEq(fn, cases) {
  return cases.every(([score, label]) => {
    const r = get(fn + "(" + score + ")");
    return r && r.label === label;
  });
}
check("W6 cefrOfToeicSpeaking đúng ngưỡng ETS (50/90/120/160/180)",
  cefrEq("cefrOfToeicSpeaking", [[0, "Dưới A1"], [49, "Dưới A1"], [50, "A1"], [89, "A1"], [90, "A2"], [119, "A2"], [120, "B1"], [159, "B1"], [160, "B2"], [179, "B2"], [180, "C1"], [200, "C1"]]));
check("W6b cefrOfToeicWriting đúng ngưỡng ETS (30/70/120/150/180)",
  cefrEq("cefrOfToeicWriting", [[0, "Dưới A1"], [29, "Dưới A1"], [30, "A1"], [69, "A1"], [70, "A2"], [119, "A2"], [120, "B1"], [149, "B1"], [150, "B2"], [179, "B2"], [180, "C1"], [200, "C1"]]));
check("W6c hàm S/W trả null khi điểm không hợp lệ; không có C2",
  get("cefrOfToeicSpeaking(-1)") === null && get("cefrOfToeicWriting(-1)") === null
  && get("cefrOfToeicSpeaking(200)").code === "C1" && get("cefrOfToeicWriting(200)").code === "C1");
check("W6d cefrOfToeic L&R không đổi (550->B1, 990->C1)",
  get("cefrOfToeic(550)").label === "B1" && get("cefrOfToeic(990)").label === "C1");

// ---------- 7. Hiển thị CEFR trên màn kết quả Nói/Viết + Trợ giúp ----------
const spSrc = get("renderTcTpSpeakExam.toString()");
check("W7 màn kết thúc Nói có ghi chú CEFR Speaking + nguồn ETS",
  spSrc && spSrc.indexOf("CEFR theo ETS") >= 0 && spSrc.indexOf("Speaking 0–200") >= 0 && spSrc.indexOf("A1 từ 50") >= 0);
const wrSrc = get("renderTcWrite.toString()");
check("W7b màn Viết có ghi chú CEFR Writing + nguồn ETS",
  wrSrc && wrSrc.indexOf("CEFR theo ETS") >= 0 && wrSrc.indexOf("Writing 0–200") >= 0 && wrSrc.indexOf("A1 từ 30") >= 0);
check("W7c cefrGuideHTML (track tc) có ngưỡng S/W",
  get("(function(){ state.track='tc'; return cefrGuideHTML(); })()").indexOf("Nói/Viết (thang 0–200)") >= 0
  && get("(function(){ state.track='tc'; return cefrGuideHTML(); })()").indexOf("Speaking — A1 từ 50") >= 0
  && get("(function(){ state.track='tc'; return cefrGuideHTML(); })()").indexOf("Writing — A1 từ 30") >= 0);

// ---------- 8. Mở thật bài Viết mới w14: thấy ghi chú CEFR Writing ----------
const w14open = get("(function(){ try { tcOpenStep('w14'); var h = document.getElementById('app').innerHTML; return { cefr: h.indexOf('CEFR theo ETS') >= 0, wr: h.indexOf('Writing 0–200') >= 0, title: h.indexOf('ký hợp đồng') >= 0, ets: h.indexOf('Thang điểm ETS') >= 0 }; } catch (e) { return { err: e.message }; } })()");
check("W8 mở thật w14: tiêu đề + thang ETS + ghi chú CEFR Writing", w14open && w14open.cefr && w14open.wr && w14open.title && w14open.ets, JSON.stringify(w14open));

// ---------- 9. Mở thật màn kết thúc Nói TC: thấy ghi chú CEFR Speaking ----------
const spFinish = get("(function(){ try { var app = document.getElementById('app'); var l = { i: 11, examT1: {}, examOpen: {}, examHeard: {} }; renderTcTpSpeakExam(app, l, 'tc'); var h = app.innerHTML; return { cefr: h.indexOf('CEFR theo ETS') >= 0, sp: h.indexOf('Speaking 0–200') >= 0, done: h.indexOf('Xong bài luyện Nói TOEIC') >= 0 }; } catch (e) { return { err: e.message }; } })()");
check("W9 màn kết thúc Nói TC: thấy 'Xong bài luyện Nói' + ghi chú CEFR Speaking", spFinish && spFinish.cefr && spFinish.sp && spFinish.done, JSON.stringify(spFinish));

console.log("TONG v273 TC: " + (total - fails) + " PASS, " + fails + " FAIL / " + total);
process.exit(fails ? 1 : 0);
