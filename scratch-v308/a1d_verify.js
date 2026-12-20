// a1d_verify.js — Kiem chung sau khi ap patch A1d (v308).
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node scratch-v308/a1d_verify.js
// tai ~/workspace/ielts-rebuild/
//  - Phan 1 (khong can jsdom): nap a1d_data.js, kiem dem + rang buoc du lieu.
//  - Phan 2 (jsdom, nhu test_v269_gateway.js): nap index.html + content.js +
//    content-new.js + inline + g71, kiem lo trinh + render that + nut xong.
const fs = require("fs");
const vm = require("vm");
const DIR = process.env.A1D_DIR || "/home/hatch/workspace/ielts-rebuild";
let fails = 0, total = 0;
function check(name, ok, extra) {
  total++;
  if (!ok) { fails++; console.log("FAIL:", name, extra === undefined ? "" : String(extra).slice(0, 500)); }
  else console.log("PASS:", name);
}

// ---------- Phan 1: du lieu ----------
const dataSrc = fs.readFileSync((process.env.A1D_DATA || DIR + "/scratch-v308/a1d_data.js"), "utf8");
const sb = { console };
sb.window = sb;
vm.createContext(sb);
vm.runInContext(dataSrc, sb);
const R = sb.ZH_RADICALS, Z = sb.ZH_ZHEZI, S = sb.ZH_RADICAL_STEPS;
check("D1 ZH_RADICALS 214 bo", R.length === 214, R.length);
check("D2 so bo 1..214 duy nhat, dung thu tu", R.every((e, i) => e.n === i + 1));
check("D3 moi bo co r/py/vi", R.every(e => e.r && e.py && e.vi));
check("D4 dung 30 bo star", R.filter(e => e.star).length === 30, R.filter(e => e.star).length);
check("D5 dung 18 bo noEx", R.filter(e => e.noEx).length === 18, R.filter(e => e.noEx).length);
check("D6 vi du 2-3 chu (tru noEx)", R.filter(e => !e.noEx).every(e => e.ex.length >= 1 && e.ex.length <= 3));
check("D7 ZH_ZHEZI 62 mau (50 HSK1 + 12 HSK2)",
  Z.length === 62 && Z.filter(z => z.lv === "HSK1").length === 50 && Z.filter(z => z.lv === "HSK2").length === 12,
  Z.length + " / HSK1:" + Z.filter(z => z.lv === "HSK1").length + " / HSK2:" + Z.filter(z => z.lv === "HSK2").length);
check("D8 mau chiet: parts 2-3 manh, kind hoi y/hinh thanh",
  Z.every(z => z.parts.length >= 2 && z.parts.length <= 3 && (z.kind === "会意" || z.kind === "形声")));
check("D9 24 mau st:true (khop net web)", Z.filter(z => z.st).length === 24, Z.filter(z => z.st).length);
check("D10 2 bai phuong phap (radicals + zhezi)",
  S.length === 2 && S[0].id === "radicals" && S[1].id === "zhezi" && S[0].radicals === 1 && S[1].zhezi === 1);
check("D11 bai co hook/examples/rule/tip, khong quiz",
  S.every(s => s.hook && s.examples.length >= 5 && s.rule && s.tip && !s.quiz));

// ---------- Phan 2: jsdom ----------
const { JSDOM } = require("jsdom");
const htmlSrc = fs.readFileSync(DIR + "/index.html", "utf8");
const configSrc = fs.readFileSync(DIR + "/config.js", "utf8");
const contentSrc = fs.readFileSync(DIR + "/content.js", "utf8");
const contentNewSrc = fs.readFileSync(DIR + "/content-new.js", "utf8");
const inlines = [...htmlSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
const g71Src = fs.readdirSync(DIR).filter(f => /^g71_.*\.js$/.test(f)).sort()
  .map(f => fs.readFileSync(DIR + "/" + f, "utf8")).join("\n");

const dom = new JSDOM(htmlSrc, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ entrySkipped: true, track: "zh", progress: {}, xp: 0, cards: {}, hard: {}, pos: {}, skipped: [] }));
w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines + "\n" + g71Src + "\n;window.__C = CONTENT;");
const ev = s => w.eval(s);
const appHTML = () => w.document.getElementById("app").innerHTML;

// R1: lo trinh chang 1 — gateway pinyin, roi 2 bai chu Han
const seq1 = ev("zhStageSeq(1)");
check("R1 chang 1: [0]=gateway pinyin, [1]=bo thu, [2]=chiet tu",
  seq1[0].target.lesson.type === "zhPh" && seq1[0].target.lesson.idx === 0
  && seq1[1].target.lesson.type === "zhRad" && seq1[1].target.lesson.idx === 0
  && seq1[2].target.lesson.type === "zhRad" && seq1[2].target.lesson.idx === 1,
  JSON.stringify(seq1.slice(0, 3).map(s => s.target.lesson.type + ":" + s.target.lesson.idx)));
check("R2 tieu de 2 buoc", seq1[1].target.title.indexOf("Bộ thủ") >= 0 && seq1[2].target.title.indexOf("Chiết tự") >= 0);
check("R3 zhFullSeq tang 2 buoc (1292 -> 1294)", ev("zhFullSeq().length") === 1294, ev("zhFullSeq().length"));
check("R4 cong 80% chang 1 tinh ca 2 buoc moi",
  ev("zhChapterTestCount(1).total") === ev("zhStageSeq(1).length") - 1, JSON.stringify(ev("zhChapterTestCount(1)")));
check("R5 nut ban do co data-zhrad", ev("zhSeqNodeHTML(zhStageSeq(1)[1], 1, {})").indexOf('data-zhrad="0"') >= 0);
check("R6 vi tri chang cua bai chu Han = 1", ev("zhPositionStage({type:'zhRad', idx:0})") === 1);
check("R7 tom tat ngay co ten bai", ev("DaySum_zhTitleForKey('zhRad:radicals')") === "Chữ Hán: Bộ thủ: đoán nghĩa chữ qua một mảnh nhỏ");

// R8: render bai bo thu — vi du + bang gap mac dinh + video janus2
ev("openLesson({type:'zhRad', idx:0})");
let h = appHTML();
check("R8a render bai bo thu: tieu de + vi du truoc",
  h.indexOf("Bộ thủ: đoán nghĩa chữ qua một mảnh nhỏ") >= 0 && h.indexOf("Ví dụ trước:") >= 0);
check("R8b bang 214 bo thu nam trong details KHONG mo san",
  h.indexOf("Bảng 214 bộ thủ") >= 0 && h.indexOf("<details") >= 0 && !/<details[^>]*open/.test(h));
check("R8c bang co du 214 dong + dau ★ + ghi chu noEx",
  (h.match(/<tr>/g) || []).length >= 214 && h.indexOf("★") >= 0 && h.indexOf("cần đối chiếu giáo trình") >= 0);
check("R8d co khung video janus2 (Bo thu)", h.indexOf("I-HI6D1ZFQo") >= 0, "khong thay id video janus2");
check("R8e quy tac trong details rule-more gap mac dinh",
  h.indexOf("Xem quy tắc + mẹo") >= 0 && h.indexOf("214 bộ thủ") >= 0);

// R9: render bai chiet tu
ev("openLesson({type:'zhRad', idx:1})");
h = appHTML();
check("R9a render bai chiet tu: tieu de + 4 kieu luc thu",
  h.indexOf("Chiết tự: tách chữ ra từng mảnh") >= 0 && h.indexOf("Tượng hình") >= 0 && h.indexOf("Hình thanh") >= 0);
check("R9b bang 62 chu mau trong details gap mac dinh",
  h.indexOf("Bảng 62 chữ chiết mẫu") >= 0 && !/<details[^>]*open/.test(h));
check("R9c bang co mau 好 = 女 + 子 va 明 = 日 + 月",
  h.indexOf("好") >= 0 && h.indexOf("女 + 子") >= 0 && h.indexOf("日 + 月") >= 0);
check("R9d nhac video zh-w8 bang chu", h.indexOf("chiết tự + âm Hán Việt") >= 0);

// R10: nut xong — ghi done, sang buoc tiep
// (danh dau pinyin xong truoc, vi zhSessionTarget uu tien mach pinyin
// chua xong — dung hanh vi nhu nut xong cua bai pinyin.)
ev("ZH_PH_STEPS.forEach(function(s){state.zhPhDone[s.id]=true;})");
ev("openLesson({type:'zhRad', idx:0})");
w.document.getElementById("zhRadDone").click();
check("R10a bam xong -> zhDone['zhRad:radicals']",
  ev("!!state.zhDone['zhRad:radicals']") === true);
check("R10b buoc 1 da xong trong lo trinh", ev("zhStageSeq(1)[1].done") === true);
check("R10c buoc tiep theo la bai chiet tu",
  ev("(function(){var t=zhSessionTarget();return t.lesson.type+':'+t.lesson.idx;})()") === "zhRad:1",
  ev("(function(){var t=zhSessionTarget();return t.lesson.type+':'+t.lesson.idx;})()"));

// R11: moi chu vi du deu co trong du lieu net ZH_STROKES cua web
const strokeHans = new Set(ev("ZH_STROKES.map(function(s){return s.han;})"));
const missingEx = [];
ev("ZH_RADICALS").forEach(e => { (e.ex || []).forEach(c => { if (!strokeHans.has(c)) missingEx.push(e.n + ":" + c); }); });
check("R11 moi chu vi du bo thu co trong ZH_STROKES", missingEx.length === 0, missingEx.slice(0, 10).join(","));
const missingZh = ev("ZH_ZHEZI").filter(z => !strokeHans.has(z.han)).map(z => z.han);
check("R12 moi chu chiet mau co trong ZH_STROKES", missingZh.length === 0, missingZh.join(","));

console.log("\n" + total + " kiem tra, " + fails + " FAIL.");
process.exit(fails ? 1 : 0);
