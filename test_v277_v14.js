// v277: probe ngan hang mock-only HSK Doc/Viet (V14) — chi do, khong sua noi dung.
// ZH_MOCK_READ 42 doan (4/5/6/8/9/10), moi muc 5 cau; ZH_MOCK_WRITE 36 cau
// (0/0/10/15/10/1); 0 id trung mock vs kho luyen; zhMockBuild(h, {fresh:true})
// ca 6 cap sau khi danh dau da luyen het kho luyen ma readReused/writeReused
// van false (pin manh nhat: tach bach that); tong cau mock 40/60/80/100/100/101.
// Ghi chu HSK5 (SUA 06/12 v285-067): 2 bai Viet cuoi la viet doan van ngan that (~80 chu); P1 don gian hoa (chon cau dung thay vi tu viet cau).
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v277_v14.js
// tai ~/workspace/ielts-rebuild/
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra === undefined ? "" : extra); } else { console.log("PASS:", name); } }

const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const configSrc = fs.readFileSync(path.join(BASE, "ielts-rebuild", "config.js"), "utf8");
const contentSrc = fs.readFileSync(path.join(DIR, "content.js"), "utf8"); // NHAP, khong dung ban cu o english-web-standalone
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
  console.log("LOAD OK");
} catch (e) { console.log("LOAD FAIL:", e.message); process.exit(1); }
const get = (n) => { try { return w.eval(n); } catch (e) { return undefined; } };
const C = get("window.__C");
const swSrc = fs.readFileSync(path.join(DIR, "sw.js"), "utf8");

// ---------- 1. ZH_MOCK_READ: dem + shape ----------
const READ = get("ZH_MOCK_READ"), WRITE = get("ZH_MOCK_WRITE");
const perStage = (arr) => { const m = {}; arr.forEach(x => { m[x.stage] = (m[x.stage] || 0) + 1; }); return m; };
check("V14 READ: 42 doan", READ.length === 42, "got " + READ.length);
check("V14 READ: theo cap 4/5/6/8/9/10", JSON.stringify(perStage(READ)) === JSON.stringify({ 1: 4, 2: 5, 3: 6, 4: 8, 5: 9, 6: 10 }), JSON.stringify(perStage(READ)));
let readBad = [];
READ.forEach(x => {
  if (!/^zh-mock-r[1-6]-\d+$/.test(x.id)) readBad.push(x.id + ": id sai mau");
  if (!Array.isArray(x.questions) || x.questions.length !== 5) readBad.push(x.id + ": questions=" + (x.questions || []).length);
  (x.questions || []).forEach((q, qi) => {
    if (!Array.isArray(q.o) || q.o.length !== 4) readBad.push(x.id + " Q" + qi + ": o=" + (q.o || []).length);
    if (!(q.a >= 0 && q.a <= 3)) readBad.push(x.id + " Q" + qi + ": a=" + q.a);
    if (!q.why || !q.q) readBad.push(x.id + " Q" + qi + ": thieu q/why");
  });
  if (!(x.hskPart >= 1 && x.hskPart <= 4)) readBad.push(x.id + ": hskPart=" + x.hskPart);
  if (!x.text || !x.pinyin || !x.vi) readBad.push(x.id + ": thieu text/pinyin/vi");
});
check("V14 READ: moi muc 5 cau, 4 lua chon, a 0-3, co why, hskPart 1-4, du text/pinyin/vi", readBad.length === 0, readBad.slice(0, 5).join(" | "));
const partDist = {};
READ.forEach(x => { const k = x.stage + "-P" + x.hskPart; partDist[k] = (partDist[k] || 0) + 1; });
check("V14 READ: phan bo hskPart theo ke hoach §2.3", JSON.stringify(partDist) === JSON.stringify({ "1-P1": 1, "1-P2": 1, "1-P3": 1, "1-P4": 1, "2-P1": 1, "2-P2": 1, "2-P3": 1, "2-P4": 2, "3-P1": 2, "3-P2": 2, "3-P3": 2, "4-P1": 2, "4-P2": 2, "4-P3": 4, "5-P1": 3, "5-P2": 2, "5-P3": 4, "6-P1": 2, "6-P2": 2, "6-P3": 2, "6-P4": 4 }), JSON.stringify(partDist));

// ---------- 2. ZH_MOCK_WRITE: dem + shape ----------
check("V14 WRITE: 36 muc", WRITE.length === 36, "got " + WRITE.length);
const wCount = (stage) => { let n = 0; WRITE.filter(x => x.stage === stage).forEach(x => { if (x.kind === "order") n += 1; else if (x.kind === "fill") n += (x.questions || []).length; else if (x.kind === "essay") n += 1; }); return n; };
const wCounts = [1, 2, 3, 4, 5, 6].map(wCount);
check("V14 WRITE: so cau theo cap 0/0/10/15/10/1", JSON.stringify(wCounts) === JSON.stringify([0, 0, 10, 15, 10, 1]), JSON.stringify(wCounts));
const kindCount = (stage, kind) => WRITE.filter(x => x.stage === stage && x.kind === kind).length;
check("V14 WRITE: HSK3 5 order + 5 fill (moi fill 1 cau)", kindCount(3, "order") === 5 && kindCount(3, "fill") === 5 && WRITE.filter(x => x.stage === 3 && x.kind === "fill").every(x => x.questions.length === 1), "order=" + kindCount(3, "order") + " fill=" + kindCount(3, "fill"));
check("V14 WRITE: HSK4 10 order + 5 fill (moi fill 1 cau)", kindCount(4, "order") === 10 && kindCount(4, "fill") === 5 && WRITE.filter(x => x.stage === 4 && x.kind === "fill").every(x => x.questions.length === 1), "order=" + kindCount(4, "order") + " fill=" + kindCount(4, "fill"));
check("V14 WRITE: HSK5 8 order + 2 essay (duanwen, minChars 80, model ~80 chu) (SUA 06/12 v285-067: 2 fill -> 2 essay that)", kindCount(5, "order") === 8 && kindCount(5, "essay") === 2 && WRITE.filter(x => x.stage === 5 && x.kind === "essay").every(x => x.essayKind === "duanwen" && x.minChars === 80 && x.prompt && x.model && x.analysis), "order=" + kindCount(5, "order") + " essay=" + kindCount(5, "essay"));
const essay = WRITE.find(x => x.kind === "essay" && x.stage === 6); /* SUA 06/12 v285-067: essay dau tien trong ngan hang bay gio la w5-09 (HSK5) — phai tim dung essay HSK6 */
check("V14 WRITE: HSK6 1 luan minChars 400, passage ~1000 chu, model >=400 chu", kindCount(6, "essay") === 1 && essay && essay.minChars === 400 && essay.passage.replace(/\s/g, "").length >= 900 && essay.passage.replace(/\s/g, "").length <= 1200 && essay.model.replace(/\s/g, "").length >= 400, essay ? "passage=" + essay.passage.replace(/\s/g, "").length + " model=" + essay.model.replace(/\s/g, "").length : "khong co essay");
let writeBad = [];
WRITE.forEach(x => {
  if (!/^zh-mock-w[3-6]-\d+$/.test(x.id)) writeBad.push(x.id + ": id sai mau");
  if (x.kind === "order" && (!Array.isArray(x.words) || x.words.length < 2 || !x.why)) writeBad.push(x.id + ": order thieu words/why");
  if (x.kind === "fill") (x.questions || []).forEach((q, qi) => { if (!Array.isArray(q.o) || q.o.length !== 4 || !(q.a >= 0 && q.a <= 3)) writeBad.push(x.id + " Q" + qi + ": fill sai shape"); });
  if (x.kind === "essay" && (!x.prompt || !x.minChars || !x.model || !x.analysis)) writeBad.push(x.id + ": essay thieu prompt/minChars/model/analysis");
});
check("V14 WRITE: shape theo kind (order words+why, fill 4 lua chon/a 0-3, essay prompt/minChars/model/analysis)", writeBad.length === 0, writeBad.slice(0, 5).join(" | "));

// ---------- 3. 0 id trung + kho luyen khong doi ----------
const mockIds = READ.map(x => x.id).concat(WRITE.map(x => x.id));
check("V14: 0 id trung trong noi bo mock", new Set(mockIds).size === mockIds.length, mockIds.length - new Set(mockIds).size + " trung");
const practiceIds = new Set(get("ZH_READING").map(x => x.id).concat(get("ZH_WRITE").map(x => x.id)));
check("V14: 0 id mock trung kho luyen ZH_READING/ZH_WRITE", mockIds.every(id => !practiceIds.has(id)), mockIds.filter(id => practiceIds.has(id)).join(","));
const listenIds = new Set(get("ZH_MOCK_LISTEN").map(x => x.id));
check("V14: 0 id mock trung ZH_MOCK_LISTEN", mockIds.every(id => !listenIds.has(id)), mockIds.filter(id => listenIds.has(id)).join(","));
check("SUA 30/12 v328: Doc 103->161, Viet 77->118 (+58 bai Doc +41 bai Viet chặng 7); V14: ZH_READING=161 / ZH_WRITE=118 (SUA 21/12 v311 run13-fix: R 97->103 do +6 bai Doc L-08 chang 1, GĐ2) (SUA 05/12 v283: R 89->97 do V13 + van hoa S4)", get("ZH_READING").length === 161 && get("ZH_WRITE").length === 118, "R=" + get("ZH_READING").length + " W=" + get("ZH_WRITE").length);
check("V14: ZH_MOCK_LISTEN=187 (SUA 06/12 v285: 58->187 do phan phan dung format HSK 2.0)", get("ZH_MOCK_LISTEN").length === 187, "got " + get("ZH_MOCK_LISTEN").length);

// ---------- 4. zhMockBuild: tong cau + nguon mock + co reused (state moi) ----------
// Cau hoi Viet ky vong theo ngan hang mock (order -> cau MCQ do zhMockOrderMCQ tao; fill -> q goc; essay -> prompt).
function expectedWriteQs(stage) {
  const out = [];
  WRITE.filter(x => x.stage === stage).forEach(x => {
    if (x.kind === "order") out.push("下列词语的正确顺序是什么：" + x.words.join(" · ") + "？"); /* SUA 06/12 v285 D2: cau hoi mock Viet -> tieng Trung */
    else if (x.kind === "fill") (x.questions || []).forEach(q => out.push(q.q));
    else if (x.kind === "essay") out.push(x.prompt);
  });
  return out;
}
const tgtTotal = { 1: 40, 2: 60, 3: 80, 4: 100, 5: 100, 6: 101 };
const tgtLRW = { 1: [20, 20, 0], 2: [35, 25, 0], 3: [40, 30, 10], 4: [45, 40, 15], 5: [45, 45, 10], 6: [50, 50, 1] };
for (let h = 1; h <= 6; h++) {
  const b = get("zhMockBuild(" + h + ",{fresh:true})");
  check("V14 mock HSK" + h + ": tong " + tgtTotal[h] + " cau (L/R/W " + tgtLRW[h].join("/") + ")", b && b.total === tgtTotal[h] && b.listen.n === tgtLRW[h][0] && b.read.n === tgtLRW[h][1] && b.write.n === tgtLRW[h][2], b ? "total=" + b.total + " L=" + b.listen.n + " R=" + b.read.n + " W=" + b.write.n : "khong co mock");
  check("V14 mock HSK" + h + ": doan Doc toan id zh-mock-r*", b && b.read.passages.length > 0 && b.read.passages.every(p => p.id.indexOf("zh-mock-r") === 0), b ? b.read.passages.map(p => p.id).join(",") : "");
  check("V14 mock HSK" + h + ": doan Nghe toan id zh-mock-*", b && b.listen.segments.length > 0 && b.listen.segments.every(s => s.id.indexOf("zh-mock-") === 0), b ? b.listen.segments.map(s => s.id).join(",") : "");
  check("V14 mock HSK" + h + ": cau Viet lay tu ngan hang mock (khop q theo thu tu)", b && JSON.stringify(b.write.qs.map(q => q.q)) === JSON.stringify(expectedWriteQs(h)), b ? "got " + b.write.qs.length + " cau" : "");
  check("V14 mock HSK" + h + ": readReused/writeReused false (state moi)", b && b.readReused === false && b.writeReused === false, b ? "readReused=" + b.readReused + " writeReused=" + b.writeReused : "");
}
check("V14 mock HSK6: cau Viet la bai luan mock (passage khop ZH_MOCK_WRITE)", (() => { const b = get("zhMockBuild(6,{fresh:true})"); return b && b.write.qs.length === 1 && b.write.qs[0].kind === "essay" && b.write.qs[0].passage === essay.passage && b.write.qs[0].model === essay.model; })());
check("V14 mock HSK1: dung 20 doan mock (SUA 06/12 v285: 5->20 do phan phan dung format HSK 2.0; khong dung zh18-mock-l1 cu)", (() => { const b = get("zhMockBuild(1)"); return b.listen.segments.length === 20 && b.listen.segments.every(s => s.id.indexOf("zh-mock-") === 0) && b.read.passages.length === 4; })());

// ---------- 5. PIN MANH: da luyen HET kho luyen ma van khong dung lai ----------
w.eval("(function(){ state.zhDone = state.zhDone || {}; ZH_READING.forEach(function(x){ state.zhDone['zhRead:'+x.id]=true; }); ZH_WRITE.forEach(function(x){ state.zhDone['zhWrite:'+x.id]=true; }); })();");
for (let h = 1; h <= 6; h++) {
  const b = get("zhMockBuild(" + h + ",{fresh:true})");
  check("V14 PIN HSK" + h + ": da luyen het kho luyen, tong van " + tgtTotal[h] + " cau", b && b.total === tgtTotal[h], b ? "total=" + b.total : "khong co mock");
  check("V14 PIN HSK" + h + ": da luyen het kho luyen, Doc van toan id zh-mock-r*", b && b.read.passages.every(p => p.id.indexOf("zh-mock-r") === 0), b ? b.read.passages.map(p => p.id).join(",") : "");
  check("V14 PIN HSK" + h + ": da luyen het kho luyen, Viet van khop ngan hang mock", b && JSON.stringify(b.write.qs.map(q => q.q)) === JSON.stringify(expectedWriteQs(h)), b ? "got " + b.write.qs.length + " cau" : "");
  check("V14 PIN HSK" + h + ": da luyen het kho luyen, readReused/writeReused VAN false", b && b.readReused === false && b.writeReused === false, b ? "readReused=" + b.readReused + " writeReused=" + b.writeReused : "");
}

// ---------- 6. Ghi chu HSK5 + cache ----------
check("V14 HSK5 (SUA 06/12 v285-067): man hub ghi ro 2 doan van ngan that + P1 don gian hoa (hub + dong Viet + dong ti le)", (htmlSrc.split("2 đoạn văn ngắn").length - 1) >= 2 && (htmlSrc.split("đơn giản hóa: chọn câu đúng").length - 1) >= 2 && (htmlSrc.split("đơn giản hóa: đề thật 连词成句").length - 1) >= 1, "2 doan van ngan: " + (htmlSrc.split("2 đoạn văn ngắn").length - 1) + "; don gian hoa chon cau dung: " + (htmlSrc.split("đơn giản hóa: chọn câu đúng").length - 1) + "; don gian hoa 连词成句: " + (htmlSrc.split("đơn giản hóa: đề thật 连词成句").length - 1));
check("sw.js: cache v359; SUA 30/12 v328: bump pin v340->v341; SUA 11/12 v294: cache v293->v294; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.includes('CACHE_VERSION = "ielts-cache-v359"'), (swSrc.match(/CACHE_VERSION = "([^"]+)"/) || [])[1]);
check("sw.js: khong con v276; SUA 11/12 v294: cache v293->v294", !swSrc.includes('ielts-cache-v304"'));

console.log("\n=== test_v277_v14: " + total + " checks, " + fails + " FAIL ===");
process.exit(fails ? 1 : 0);
