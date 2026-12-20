/* Test jsdom đợt mở rộng nội dung 2b (27/10/2026): đếm thật kho sau khi
   append — từ vựng Band 7,5+/7,0, nghe đơn Band 7,5+/2,0/0, bộ từ HSK4,
   phân hệ Trung chặng 4. Nội dung tự soạn 100%, căn cứ ở báo cáo ngoài.
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_2b_mo_rong.js */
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

let pass = 0, fail = 0;
const failures = [];
function check(name, cond, extra) {
  if (cond) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}
const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n;window.__TC = CONTENT;");
const C = w.__TC;
const byBand = (arr, band) => arr.filter((x) => (x.band || "") === band);
const byHsk = (arr, hsk) => arr.filter((x) => (x.hsk || "") === hsk);
const byStage = (arr, s) => arr.filter((x) => x.stage === s);

console.log("\n== A: từ vựng Anh ==");
check("A1 Band 7,5+ từ 5 bộ lên 8 bộ", byBand(C.vocab, "Band 7,5+").length === 8, "found " + byBand(C.vocab, "Band 7,5+").length);
check("A2 Band 7,0 xuong 146 bộ (SUA 02/11 dot label70: 6 bo xuong 6,0/6,5; truoc: 152 bo)", byBand(C.vocab, "Band 7,0").length === 146, "found " + byBand(C.vocab, "Band 7,0").length);
check("A3 bộ mới đủ 20 thẻ, thẻ đủ trường w/ipa/vi/col/ex/exv",
  byBand(C.vocab, "Band 7,5+").every((s) => s.cards.length === 20 && s.cards.every((c) => c.w && c.ipa && c.vi && c.col && c.ex && c.exv)));
check("A4 bộ mới vào được bản đồ chương (Band 7,5+ có chủ đề Môi trường)",
  w.eval("rbChSteps('Band 7,5+')").some((st) => (st.title || "").includes("Môi trường")));

console.log("\n== B: nghe đơn Anh ==");
/* ROADMAP-N5 (28/10/2026): 7,5+ 14 -> 15 (+1 bai nghe nhanh). */
check("B1 Band 7,5+ từ 8 mục lên 15 mục (ROADMAP-N5)", byBand(C.listening, "Band 7,5+").length === 15, "found " + byBand(C.listening, "Band 7,5+").length);
check("B2 Band 2,0 từ 8 mục lên 14 mục", byBand(C.listening, "Band 2,0").length === 14, "found " + byBand(C.listening, "Band 2,0").length);
check("B3 Band 0 từ 4 mục lên 10 mục (SUA 31/10 dot expand18: +2 bai Nghe ngan Band 0)", byBand(C.listening, "Band 0").length === 10, "found " + byBand(C.listening, "Band 0").length);
check("B4 mục nghe mới đủ trường section/topic/text/band, text không rỗng",
  C.listening.slice(-16).every((x) => x.section && x.topic && x.text && x.text.length > 20 && x.band));

console.log("\n== C: bộ từ HSK4 ==");
check("C1 HSK4 từ 39 bộ lên 50 bộ (SUA 03/11 dot (e2): bu HSK cap 4-6 len 100%: +11 bo/218 the cap 4, +16 bo/320 the cap 5, +7 bo/140 the cap 6; +2 tram ngu phap + 2 bai Viet tu do moi cap 5/6)", byHsk(C.zhVocab, "HSK4").length === 50, "found " + byHsk(C.zhVocab, "HSK4").length);
check("C2 11 bộ HSK4 mới (10 bo x 20 the + 1 bo cuoi x 18 the = 218) (SUA 03/11 dot (e2): bu HSK cap 4-6 len 100%: +11 bo/218 the cap 4, +16 bo/320 the cap 5, +7 bo/140 the cap 6; +2 tram ngu phap + 2 bai Viet tu do moi cap 5/6)",
  byHsk(C.zhVocab, "HSK4").slice(-11).every((s, i) => s.cards.length === (i === 10 ? 18 : 20)
    && s.cards.every((c) => c.han && c.pinyin && /[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/.test(c.pinyin) && c.vi)
    && (s.hskNote || "").includes("mức đặt chủ đề")));

console.log("\n== D: phân hệ Trung chặng 4 ==");
const G = w.eval("ZH_GRAMMAR"), R = w.eval("ZH_READING"), L = w.eval("ZH_LISTENING"),
  S = w.eval("ZH_SPEAK"), RO = w.eval("ZH_ROLE"), W = w.eval("ZH_WRITE");
/* PHA 3 (27/10/2026) cap nhat co ly do: chang 4 them 2 tram ngu phap, 2 bai doc,
   2 doan nghe, 2 kich ban noi, 2 tinh huong nhap vai, 2 bai viet that (probe:
   G8/R6/L7/S8/RO6/W6 = 41 muc); D7 chap nhan them tien to p3-
   (quy uoc id batch pha 3), tinh duy nhat id van giu o test dem pha 3.
   DOT 3 (27/10/2026) QUYET GIU DOAN DAI: chuan moi — chang 2-3 giu 6 luot,
   chang 4 tro len cho phep doan dai (nghe 8 luot, nhap vai 9 luot) vi trinh do
   cao hon can hoi thoai dai hon; khong tach noi dung da kiem chung (tach se
   pha anh xa cau hoi — luot). D3/D5 doi theo chuan moi. */
check("D1 ngữ pháp chặng 4 = 10 (SUA 31/10 dot 17: 9 + 1 tram bo ngu ket qua zh17g-jieguo)", byStage(G, 4).length === 10, "found " + byStage(G, 4).length);
check("D2 đọc chặng 4 = 10 (SUA 31/10 dot expand15: 7 + 3 bai doc chang 4), mỗi bài đủ text/pinyin/vi + 5 câu hỏi (chuẩn chặng 2-3, vá 2b-fix)", byStage(R, 4).length === 10
  && byStage(R, 4).every((r) => r.text && r.pinyin && r.vi && (r.questions || []).length === 5));
check("D3 nghe chặng 4 = 10 (SUA 31/10 dot 17: 8 + 2 doan zh17l4a/zh17l4b, da kiem: moi doan 4 cau hoi, 6 luot nhu doan cu nen ve phu khong doi), 4 câu hỏi mỗi đoạn; chuẩn mới đợt 3: đoạn cũ 6 lượt, đoạn p3 chặng 4 dài 8 lượt", byStage(L, 4).length === 10
  && byStage(L, 4).every((r) => (r.questions || []).length === 4)
  && byStage(L, 4).filter((r) => !(String(r.id || "").startsWith("p3-"))).every((r) => (r.lines || []).length === 6)
  && byStage(L, 4).filter((r) => String(r.id || "").startsWith("p3-")).every((r) => (r.lines || []).length === 8));
check("D4 nói chặng 4 = 10 (SUA 31/10 dot 17: 8 + 2 kich ban zh17s4a/zh17s4b)", byStage(S, 4).length === 10, "found " + byStage(S, 4).length);
check("D5 nhập vai chặng 4 = 6 (pha 3: 4 + 2); chuẩn mới đợt 3: kịch bản cũ 6 lượt, kịch bản p3 chặng 4 dài 9 lượt", byStage(RO, 4).length === 6
  && byStage(RO, 4).filter((r) => !(String(r.id || "").startsWith("p3-"))).every((r) => (r.turns || []).length === 6)
  && byStage(RO, 4).filter((r) => String(r.id || "").startsWith("p3-")).every((r) => (r.turns || []).length === 9));
check("D6 viết chặng 4 = 10 (SUA 31/10 dot 17: 6 + 4 bai sap xep zh17w4a-d, dem that kind; order 7 + fill 2 + free 1)", byStage(W, 4).length === 10
  && byStage(W, 4).filter((x) => x.kind === "order").length === 7
  && byStage(W, 4).filter((x) => x.kind === "fill").length === 2
  && byStage(W, 4).filter((x) => x.kind === "free").length === 1);
check("D7 id chặng 4 không trùng id cũ (tiền tố s4- hoặc p3- pha 3, SUA 31/10 dot 17: chap nhan them tien to zh17 cua dot 17 — id that la zh17g-/zh17r-/zh17l-/zh17s-/zh17w-, khong co gach noi sau 17; van chi 3 tien to nay, khong mo rong tuy y)", byStage(G, 4).concat(byStage(R, 4), byStage(L, 4), byStage(S, 4), byStage(RO, 4), byStage(W, 4))
  .every((x) => (x.id || "").indexOf("s4-") === 0 || (x.id || "").indexOf("p3-") === 0 || (x.id || "").indexOf("zh17") === 0));
check("D8 quiz ngữ pháp chặng 4: đáp án a nằm trong 4 lựa chọn",
  byStage(G, 4).every((g) => (g.quiz || []).every((q) => q.o && q.o.length === 4 && q.a >= 0 && q.a < 4 && q.why)));

console.log("\nTỔNG 2B: " + pass + " PASS / " + fail + " FAIL" + (failures.length ? " :: " + failures.join(" | ") : ""));
process.exit(fail ? 1 : 0);
