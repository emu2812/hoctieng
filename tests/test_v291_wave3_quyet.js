/* test_v291_wave3_quyet.js — v291 đợt 3: 6 quyết + drift g71.
 * Mỗi việc có check PASS đo hành vi/text thật trên nháp hiện tại.
 * Run: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules NODE_OPTIONS="--max-old-space-size=4096" node test_v291_wave3_quyet.js
 * from ~/workspace/ielts-rebuild/ (suite chay tu root; file phu t5_pre.md5 o scratch-v291/)
 * SUA 10/12 v291 (suite): duong dan t5_pre.md5 sua tu HERE (root, khong co file)
 * sang ROOT/scratch-v291/t5_pre.md5 — probe goc chay tu scratch-v291/ nen HERE
 * dung; file probe chuyen ve root cho suite ma khong doi duong dan nen crash ENOENT.
 */
"use strict";
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { JSDOM } = require("jsdom");
const ROOT = "/home/hatch/workspace/ielts-rebuild";
const HERE = __dirname;
let fails = 0, passes = 0;
function check(name, ok, extra) {
  if (ok) { passes++; console.log("PASS " + name + (extra ? " | " + extra : "")); }
  else { fails++; console.log("FAIL " + name + (extra ? " | " + extra : "")); }
}
const htmlSrc = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
const configSrc = fs.readFileSync(path.join(ROOT, "config.js"), "utf8");
const contentSrc = fs.readFileSync(path.join(ROOT, "content.js"), "utf8");
const cnSrc = fs.readFileSync(path.join(ROOT, "content-new.js"), "utf8");
const picSrc = fs.readFileSync(path.join(ROOT, "track5-pic.js"), "utf8");
const inlines = []; const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);
const g71Src = fs.readdirSync(ROOT).filter(f => /^g71_.*\.js$/.test(f)).sort()
  .map(f => fs.readFileSync(path.join(ROOT, f), "utf8")).join("\n");
const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
w.Audio = function () { this.play = function () {}; this.pause = function () {}; };
let loadErr = null;
try { w.eval(configSrc + "\n" + contentSrc + "\n" + cnSrc + "\n" + g71Src + "\n" + picSrc + "\n" + inlines.join("\n") + "\n;globalThis.__CONTENT=CONTENT;"); }
catch (e) { loadErr = e; }
const ev = (s) => { try { return w.eval(s); } catch (e) { return "ERR:" + String(e && e.message).slice(0, 200); } };
check("load-khong-loi", loadErr === null, loadErr ? String(loadErr).slice(0, 200) : "eval ok");

// ---------- B1: sàn band GT Reading ----------
const b1 = ev(`(function(){
  var r = {};
  r.gt = RB_BAND_TABLE.readingGT;
  r.gtRaw = [0,1,2,3,4,5,6].map(function(n){ return rawToBand(n,40,"readingGT"); });
  r.acReadRaw = [0,1,2].map(function(n){ return rawToBand(n,40,"reading"); });
  r.acLisRaw = [0,1,2].map(function(n){ return rawToBand(n,40,"listening"); });
  r.gtLisRaw = [0,1,2].map(function(n){ return rawToBand(n,40,"listening"); });
  r.tablesEnd10 = ["reading","listening","readingGT"].map(function(k){ var t=RB_BAND_TABLE[k]; return t[t.length-1][0]===0 && t[t.length-1][1]===1.0; });
  return r;
})()`);
check("B1-gt-co-moc-1.5", JSON.stringify(b1.gt.slice(-3)) === JSON.stringify([[4, 2], [2, 1.5], [0, 1]]), "cuối bảng: " + JSON.stringify(b1.gt.slice(-3)));
check("B1-gt-raw-0-5", JSON.stringify(b1.gtRaw) === JSON.stringify([1, 1, 1.5, 1.5, 2, 2, 2.5]), "raw 0..6 → " + JSON.stringify(b1.gtRaw));
check("B1-ac-read-san-1.0 (SUA v306 (a): raw 1 -> 1,5, hang Band 1,5 moi)", JSON.stringify(b1.acReadRaw) === JSON.stringify([1, 1.5, 2]), "AC Đọc raw 0,1,2 → " + JSON.stringify(b1.acReadRaw));
check("B1-ac-lis-san-1.0 (SUA v306 (a): raw 1 -> 1,5, hang Band 1,5 moi)", JSON.stringify(b1.acLisRaw) === JSON.stringify([1, 1.5, 2]), "AC Nghe raw 0,1,2 → " + JSON.stringify(b1.acLisRaw));
check("B1-gt-listen-dung-bang-lis (SUA v306 (a): raw 1 -> 1,5)", JSON.stringify(b1.gtLisRaw) === JSON.stringify([1, 1.5, 2]), "GT Nghe (chung bảng listening) raw 0,1,2 → " + JSON.stringify(b1.gtLisRaw));
check("B1-ca-3-bang-ket-thuc-0-1.0", b1.tablesEnd10.every(Boolean), "reading/listening/readingGT đều kết thúc [0,1.0]");

// ---------- B2: chuẩn ZH = HSK 3.0 (GF0025-2021) ----------
const gf = JSON.parse(fs.readFileSync(path.join(ROOT, "scratch-v225/gf2021_l16.json"), "utf8"));
const webWordsJson = ev(`JSON.stringify((function(){ var d={}; (__CONTENT.zhVocab||[]).forEach(function(s){ (s.cards||[]).forEach(function(c){ d[c.han]=s.hsk; }); }); return d; })())`);
const webWords = JSON.parse(webWordsJson);
function expandKey(k) {
  let s = k.replace(/[¹²³⁴⁵⁶⁷⁸⁹⁰]/g, "");
  // tách biến thể sau /
  let parts = s.split("/");
  let out = [];
  parts.forEach(function (p) {
    // mở rộng (…) : cả hai dạng có/không có phần trong ngoặc
    let m = p.match(/^(.*?)[(（]([^)）]*)[)）](.*)$/);
    if (m) { out.push(m[1] + m[2] + m[3]); out.push(m[1] + m[3]); }
    else out.push(p);
  });
  // bỏ … (ký hiệu mẫu câu, phần còn lại là từ thật)
  out = out.map(function (x) { return x.replace(/…/g, ""); }).filter(Boolean);
  return [...new Set(out)];
}
let litCovered = 0, normCovered = 0, normMissing = [];
const perLevel = {};
Object.keys(gf).forEach(function (k) {
  const lvl = Math.min.apply(null, gf[k].map(e => e[0]));
  perLevel[lvl] = perLevel[lvl] || { total: 0, covered: 0 };
  perLevel[lvl].total++;
  if (webWords[k]) { litCovered++; }
  const vars = expandKey(k);
  const ok = vars.some(v => webWords[v]);
  if (ok) { normCovered++; perLevel[lvl].covered++; }
  else normMissing.push(k);
});
check("B2-literal-5324-5344", litCovered === 5324, "literal: " + litCovered + "/5344");
check("B2-chuan-hoa-5344-5344", normCovered === 5344, "chuẩn hóa: " + normCovered + "/5344, thiếu: " + JSON.stringify(normMissing));
check("B2-moi-cap-100pct", Object.keys(perLevel).every(l => perLevel[l].covered === perLevel[l].total),
  Object.keys(perLevel).sort().map(l => "L" + l + " " + perLevel[l].covered + "/" + perLevel[l].total).join(", "));
const twentyKeys = ["零/〇", "爸爸/爸", "弟弟/弟", "哥哥/哥", "姐姐/姐", "妈妈/妈", "妹妹/妹", "有时候/有时", "有（一）些", "称¹", "面¹", "面²", "那时候/那时", "有（一）点儿", "这时候/这时", "…极了", "…分之…", "称²", "差（一）点儿", "好（不）容易"];
check("B2-20-khoa-deu-co-the-that", twentyKeys.every(k => expandKey(k).some(v => webWords[v])),
  twentyKeys.map(k => k + "→" + expandKey(k).filter(v => webWords[v]).join("/")).join("; "));
check("B2-khong-them-the-gia", twentyKeys.every(k => !webWords[k]),
  "không có thẻ nào w trùng nguyên khóa GF (không thêm thẻ '爸爸/爸', '…极了'…)");
check("B2-bang-kiem-ghi-hsk30", fs.readFileSync(path.join(ROOT, "BANG_KIEM_DU_DUNG.md"), "utf8").includes("Từ vựng: phủ HSK 3.0 (GF0025-2021)"));

// ---------- B4: DU-ZH-06 phương án A ----------
const b4 = ev(`(function(){
  function qn(it){ return (it.questions||it.qs||it.items||[]).length; }
  var cells = {};
  ZH_LISTENING.forEach(function(it){
    var p; try { p = zhHskPartFor("listen", it); } catch(e){ return; }
    if (!p) return;
    var k = "L"+p.stage+"P"+p.part;
    cells[k] = cells[k] || {items:0, qs:0, adapted:0};
    cells[k].items++; cells[k].qs += qn(it); if (p.adapted) cells[k].adapted++;
  });
  var r = { totalListen: ZH_LISTENING.length, cells: {} };
  ["L1P1","L1P2","L1P3","L2P1","L2P2","L3P1"].forEach(function(k){ r.cells[k] = cells[k] || {items:0, qs:0, adapted:0}; });
  r.labels = {};
  [[1,1],[1,2],[1,3],[2,1],[2,2],[3,1]].forEach(function(sp){
    r.labels["L"+sp[0]+"P"+sp[1]] = zhHskPartLabel("listen", sp[0], sp[1], true);
  });
  return r;
})()`);
check("SUA 30/12 v328: Nghe 131->167 (+36 doan chặng 7); B4-tong-nghe-167 (SUA 21/12 v311 run13-fix: 127->131 do +4 doan Nghe L-08 chang 1, GĐ2)", b4.totalListen === 167, "ZH_LISTENING = " + b4.totalListen + " mục");
check("B4-4-o-0-cau", ["L1P1", "L1P2", "L2P1", "L3P1"].every(k => b4.cells[k].items === 0 && b4.cells[k].qs === 0),
  ["L1P1", "L1P2", "L2P1", "L3P1"].map(k => k + "=" + b4.cells[k].items + " mục/" + b4.cells[k].qs + " câu").join(", "));
check("B4-L1P3-4-muc-16-cau", b4.cells.L1P3.items === 4 && b4.cells.L1P3.qs === 16 && b4.cells.L1P3.adapted === 4,
  "L1P3 = " + JSON.stringify(b4.cells.L1P3));
check("B4-L2P2-5-muc-20-cau", b4.cells.L2P2.items === 5 && b4.cells.L2P2.qs === 20 && b4.cells.L2P2.adapted === 5,
  "L2P2 = " + JSON.stringify(b4.cells.L2P2));
check("B4-nhan-6-o-deu-chuyen-the", Object.keys(b4.labels).every(k => b4.labels[k].indexOf("dạng chuyển thể (đáp án chữ thay tranh)") >= 0),
  "zhHskPartLabel(adapted) cả 6 ô đều có hậu tố dạng chuyển thể");
check("B4-mock-note-hsk1-nghe", htmlSrc.includes("Nghe: đề thật Phần 1–3 đều dùng tranh; web chưa có tranh thật — Phần 1 và Phần 2 chưa có câu luyện nào (0 câu), Phần 3 có 16 câu dạng chuyển thể"));
check("B4-mock-note-hsk2-nghe", htmlSrc.includes("Nghe: đề thật Phần 1–2 dùng tranh; web chưa có tranh thật — Phần 1 chưa có câu luyện nào (0 câu), Phần 2 có 20 câu dạng chuyển thể"));
check("B4-mock-note-hsk3-nghe", htmlSrc.includes("HSK3 Nghe Phần 1: nghe hội thoại, xem tranh, chọn tranh đúng); web chưa có tranh thật và chưa có câu luyện nào ở phần này (0 câu)"));
check("B4-mock-note-doc-con-nguyen", htmlSrc.includes("HSK1 Đọc Phần 1–2: nhìn tranh chọn từ/câu đúng") && htmlSrc.includes("HSK2 Đọc Phần 1: nhìn tranh chọn câu đúng"));

// ---------- B5: tc-sh-zh schedule → special ----------
const b5 = ev(`(function(){
  var r = {};
  var tc = EAR_DISC.tc.filter(function(c){ return c.key === "tc-sh-zh"; })[0];
  r.items = tc ? tc.items : null;
  r.schedInTc = EAR_DISC.tc.filter(function(c){ return (c.items||[]).some(function(it){ return it.w === "schedule"; }); }).map(function(c){ return c.key; });
  r.diag = PRON_DIAG_SETS.tc.filter(function(d){ return d.w === "schedule"; });
  var hit = null;
  TC_VOCAB.forEach(function(s){ (s.cards||[]).forEach(function(c){ if (c.w === "schedule") hit = c; }); });
  r.tcVocab = hit;
  return r;
})()`);
check("B5-tc-sh-zh-special", JSON.stringify(b5.items) === JSON.stringify([{ w: "special", t: "/ˈspeʃl/", vi: "đặc biệt" }, { w: "decision", t: "/dɪˈsɪʒn/", vi: "quyết định" }]), JSON.stringify(b5.items));
check("B5-khong-con-schedule-trong-ear-disc-tc", b5.schedInTc.length === 0, "các cặp còn dùng schedule: " + JSON.stringify(b5.schedInTc));
check("B5-cap-du-2-vi-du-dung-am", b5.items[0].t.indexOf("ʃ") >= 0 && b5.items[0].t.indexOf("ʒ") < 0 && b5.items[1].t.indexOf("ʒ") >= 0,
  "special /ˈspeʃl/ có /ʃ/ không /ʒ/; decision /dɪˈsɪʒn/ có /ʒ/");
check("B5-tc-vocab-schedule-giu-nguyen", b5.tcVocab && b5.tcVocab.ipa === "/ˈskedʒuːl/", "TC_VOCAB schedule = " + (b5.tcVocab && b5.tcVocab.ipa));
check("B5-diag-schedule-giu-nguyen", b5.diag.length === 1 && b5.diag[0].read === "/ˈskedʒuːl/" && b5.diag[0].sym === "dʒ", "diag schedule " + (b5.diag[0] && b5.diag[0].read + " sym " + b5.diag[0].sym));
check("B5-comment-ghi-ngoai-le", cnSrc.includes("Ngoai le v291 (10/12): cap tc-sh-zh dung \"special\""));

// ---------- B6: 2 wording Track 5 ----------
check("B6a-5-phong", htmlSrc.includes("Gọi tên 5 phòng trong nhà và 15 đồ dùng trong nhà qua tranh.") && !htmlSrc.includes("Gọi tên 10 phòng trong nhà"));
const b6 = ev(`(function(){
  var s6 = null, s7n = 0;
  T5_VOCAB.forEach(function(s){ if (s.section === "s6") s6 = s.cards.map(function(c){ return c.w; }); if (s.section === "s7") s7n = (s.cards||[]).length; });
  return { s6: s6, s7n: s7n, t5vocabSets: T5_VOCAB.length,
    t5cards: T5_VOCAB.reduce(function(a,s){ return a + (s.cards||[]).length; }, 0) };
})()`);
const rooms = ["living room", "bedroom", "kitchen", "bathroom", "toilet"];
check("B6a-s6-dung-5-phong", b6.s6.filter(w => rooms.indexOf(w) >= 0).length === 5 && b6.s6.length === 10,
  "s6 có 10 thẻ = 5 phòng (" + b6.s6.filter(w => rooms.indexOf(w) >= 0).join(", ") + ") + 5 tính từ; s7 = " + b6.s7n + " đồ dùng");
check("B6b-cau-moi-trang-chu-t5 (SUA v304 S1: trang chu viet gon — cau cu bo; ghi nhan Daily Vocabulary con o hero chao mung T5)", htmlSrc.includes("Lớp IELTS 0–3 (Daily Vocabulary): từ vựng, ngữ pháp và phát âm cơ bản nhất cho người mới bắt đầu") && !htmlSrc.includes("Nội dung tự soạn, dạy bằng tiếng Việt."));
/* SUA 19/12 v308: T5_VOCAB md5 doi 373bae1c… -> 11102973… do Đợt A A4 them 126 vi du (ex+exv) cho 126 the thieu ex (s1:28, s3:24, s5:20, s6:10, s7:15, s9:15, s10:14); dong dai 9969->17390 ky tu; 4 khoi T5 con lai giu nguyen; pin moi ghi o scratch-v291/t5_pre.md5.
   SUA 13/12 v299: T5_VOCAB md5 doi fae2b937… -> 373bae1c… do broad ɹ Agent B — da kiem: dong T5_VOCAB chi khac r->ɹ (28 ky tu ɹ; chuan hoa ɹ->r thi khop dong pre-B byte-for-byte, cung 9969 ky tu); 4 khoi T5 con lai giu nguyen.
   SUA W2 v315: T5_VOCAB md5 doi 6fc64058… -> 926cc4de… do chuan hoa IPA 157 the sang My (95 the doi, dong ngan 17390->17360 ky tu); 4 khoi T5 con lai giu nguyen; pin moi ghi o scratch-v291/t5_pre.md5.
   SUA 23/12 v315 G3-INT: T5_VOCAB md5 doi 926cc4de… -> eb50b995… do G3-A IPA-1 (bathroom /ˈbæθrum/ -> /ˈbæθɹum/, dung 1 ky tu r->ɹ; da kiem: hoan 1 ky tu nay ve md5 dung pin cu, do dai 17360 khong doi); 4 khoi T5 con lai giu nguyen; pin moi ghi o scratch-v291/t5_pre.md5. */
const t5pre = {};
fs.readFileSync(path.join(ROOT, "scratch-v291", "t5_pre.md5"), "utf8").trim().split("\n").forEach(function (ln) {
  const m = ln.match(/(\S+) line=(\d+) md5=([0-9a-f]+)/); if (m) t5pre[m[1]] = m[3];
});
const cnLines = cnSrc.split("\n");
let t5ok = true, t5detail = [];
["T5_VOCAB", "T5_GRAMMAR", "T5_EX", "T5_CHECK", "T5_STAGES"].forEach(function (name) {
  const line = cnLines.find(l => l.startsWith("var " + name + " ="));
  const h = crypto.createHash("md5").update(line).digest("hex");
  if (h !== t5pre[name]) t5ok = false;
  t5detail.push(name + "=" + (h === t5pre[name] ? "giữ nguyên" : "ĐỔI!"));
});
check("B6-5-khoi-t5-md5-khong-doi", t5ok, t5detail.join(", "));

// ---------- C: drift g71 (chỉ .normalize NFC) ----------
const liveGiai = fs.existsSync("/tmp/g71_giai_do_live.js") ? fs.readFileSync("/tmp/g71_giai_do_live.js", "utf8") : fs.readFileSync(path.join(ROOT, "g71_giai_do.js"), "utf8"); /* SUA 11/12 v294: live==nhap tu v292, khong co file /tmp thi dung nhap */
const liveLuyen = fs.existsSync("/tmp/g71_luyen_go_live.js") ? fs.readFileSync("/tmp/g71_luyen_go_live.js", "utf8") : fs.readFileSync(path.join(ROOT, "g71_luyen_go.js"), "utf8");
const draftGiai = fs.readFileSync(path.join(ROOT, "g71_giai_do.js"), "utf8");
const draftLuyen = fs.readFileSync(path.join(ROOT, "g71_luyen_go.js"), "utf8");
function diffLines(a, b) {
  const la = a.split("\n"), lb = b.split("\n"); const out = [];
  const n = Math.max(la.length, lb.length);
  for (let i = 0; i < n; i++) if (la[i] !== lb[i]) out.push({ line: i + 1, live: la[i], draft: lb[i] });
  return out;
}
const dGiai = diffLines(liveGiai, draftGiai);
const dLuyen = diffLines(liveLuyen, draftLuyen);
/* v292: live da co san ban NFC (md5 live == md5 nhap) nen diff 0 dong cung dat —
   y do goc: nhap chi khac live o cac dong .normalize("NFC") (hoac khong khac gi). */
check("C-giai_do-chi-2-dong-nfc", dGiai.length === 0 || (dGiai.length === 2 && dGiai.every(d => d.draft && d.draft.includes('.normalize("NFC")') && d.live && !d.live.includes("normalize"))),
  "diff " + dGiai.map(d => "L" + d.line).join(",") + " (live == nhap d7b1e606 khi live da co NFC)");
check("C-luyen_go-chi-3-dong-nfc", dLuyen.length === 0 || (dLuyen.length === 3 && dLuyen.every(d => d.draft && d.draft.includes('.normalize("NFC")') && d.live && !d.live.includes("normalize"))),
  "diff " + dLuyen.map(d => "L" + d.line).join(",") + " (live == nhap 4cad798f khi live da co NFC)");
check("C-md5-nhap-dung-nhu-coordinator", crypto.createHash("md5").update(draftGiai).digest("hex").startsWith("d7b1e606") && crypto.createHash("md5").update(draftLuyen).digest("hex").startsWith("4cad798f"));
// dữ liệu game đều NFC: chỉ 2 dòng không-NFC trong cả cây (tiêu đề video + comment), không phải từ game
function nonNfcLines(src) {
  return src.split("\n").map((l, i) => ({ line: i + 1, text: l })).filter(o => o.text !== o.text.normalize("NFC"));
}
const nnCN = nonNfcLines(cnSrc), nnIdx = nonNfcLines(htmlSrc);
check("C-du-lieu-game-deu-nfc", nnCN.length === 1 && nnIdx.length === 1,
  "content-new.js " + nnCN.length + " dòng không-NFC (L" + (nnCN[0] && nnCN[0].line) + " tiêu đề video); index.html " + nnIdx.length + " dòng (L" + (nnIdx[0] && nnIdx[0].line) + " comment)");
// kiểm chứng hành vi NFC thật qua logic game
const gdNfc = ev(`(function(){
  function sub(ans, given, track){
    var st = G71GiaiDo.logic.createState([{answer: ans, w: ans, display: ans, type: "meaning", vi: "x"}]);
    return G71GiaiDo.logic.submit(st, given, track || "en");
  }
  return {
    cafeNfd: sub("café", "café", "en").correct,
    cafeNoAccent: sub("café", "cafe", "en").correct,
    sheOk: sub("she", "she", "en").correct
  };
})()`);
check("C-giai_do-nfc-nhan-dau-roi", gdNfc.cafeNfd === true && gdNfc.cafeNoAccent === false && gdNfc.sheOk === true,
  "café(NFC) vs cafe+́(NFD) = đúng; cafe không dấu = sai; she = đúng");
const lgNfc = ev(`(function(){
  var st = G71LuyenGo.logic.createState([{w: "café", vi: "x"}]);
  st.words[0].y = 0.5;
  var r1 = G71LuyenGo.logic.typeLetter(st, "c", 1000, 0);
  var r2 = G71LuyenGo.logic.typeLetter(st, "a", 1000, 0);
  var r3 = G71LuyenGo.logic.typeLetter(st, "f", 1000, 0);
  var r4 = G71LuyenGo.logic.typeLetter(st, "é", 1000, 0); /* NFD: e + dấu sắc rời */
  return { r1: r1.ok, r2: r2.ok, r3: r3.ok, r4: r4.ok, completed: !!r4.completed, score: st.score, progress: st.words[0].progress };
})()`);
check("C-luyen_go-nfc-go-phim-roi", lgNfc.r1 && lgNfc.r2 && lgNfc.r3 && lgNfc.r4 && lgNfc.completed && lgNfc.score === 10,
  "gõ c,a,f rồi e+́(NFD) vẫn hoàn thành từ café, +10 (progress " + lgNfc.progress + ")");
const lgWrong = ev(`(function(){
  var st = G71LuyenGo.logic.createState([{w: "cat", vi: "x"}]);
  st.words[0].y = 0.5;
  return G71LuyenGo.logic.typeLetter(st, "z", 1000, 0);
})()`);
check("C-luyen_go-go-sai-van-sai", lgWrong.ok === false && lgWrong.wrong === true, "gõ 'z' cho 'cat' vẫn sai như cũ");

console.log("TONG " + passes + " PASS / " + fails + " FAIL");
process.exitCode = fails ? 1 : 0;
