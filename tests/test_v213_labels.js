/* Probe v213 DOT A1 — don thuat ngu + guong soi.
   Chay trong thu muc chua ban can kiem (ban copy): 
     cd /tmp/v213_verify_A1 && NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v213_labels.js
   Doc file bang duong dan TUONG DOI (cwd). Khong day live.
   Harness: eval config.js + content.js + content-new.js + inline scripts
   + g71_*.js NOI NHAU TRONG MOT eval; window.__CONTENT gan NGAY TRONG
   CUNG eval do (CONTENT la const trong pham vi eval, eval rieng sau se
   bao "CONTENT is not defined"). */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const htmlSrc = fs.readFileSync("index.html", "utf8");
const configSrc = fs.readFileSync("config.js", "utf8");
const contentSrc = fs.readFileSync("content.js", "utf8");
const contentNewSrc = fs.readFileSync("content-new.js", "utf8");
const g71Src = fs.readdirSync(".").filter(function (f) { return f.indexOf("g71_") === 0 && f.endsWith(".js"); }).sort()
  .map(function (f) { return fs.readFileSync(f, "utf8"); }).join("\n");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);

let pass = 0, fail = 0; const failures = [];
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}
/* Dong comment: dong nam trong khoi comment hoac bat dau bang //, slash-sao, sao (theo tung dong). */
function splitCommentLines(src) {
  const lines = src.split("\n"); let inB = false;
  const comment = [], vis = [];
  lines.forEach(function (l) {
    const t = l.trim();
    const isC = inB || t.startsWith("/*") || t.startsWith("*") || t.startsWith("//");
    (isC ? comment : vis).push(l);
    if (l.includes("/*")) inB = true;
    if (l.includes("*/")) inB = false;
  });
  return { comment: comment, vis: vis };
}
const parts = splitCommentLines(htmlSrc);
const commentTxt = parts.comment.join("\n");
const visTxt = parts.vis.join("\n").split("PINYIN").join(""); /* PINYIN chua YIN, khong phai tu YIN */
function countIn(txt, sub) { return txt.split(sub).length - 1; }
function fnSrc(src, fname) {
  const i = src.indexOf("function " + fname + "(");
  if (i < 0) return "";
  const j = src.indexOf("\nfunction ", i + 10);
  return j < 0 ? src.slice(i) : src.slice(i, j);
}

/* ---- (1) text nguoi hoc sach tu cam; comment giu nguyen so luong ---- */
const FORBIDDEN = ["chấm tầng 1", "quỹ đạo", "nhị phân", "tầng 1", "tầng 2", "tầng 3", "3 tầng đánh giá", "một thang, ba tầng", "YIN"];
FORBIDDEN.forEach(function (bad) {
  check("(1) text nguoi hoc khong con '" + bad + "'", visTxt.indexOf(bad) < 0,
    visTxt.indexOf(bad) >= 0 ? "con o dong " + (visTxt.slice(0, visTxt.indexOf(bad)).split("\n").length) : "");
});
function countLinesWith(lines, sub) { return lines.filter(function (l) { return l.indexOf(sub) >= 0; }).length; }
check("(1) comment 'chấm tầng 1' giu nguyen 4 dong", countLinesWith(parts.comment, "chấm tầng 1") === 4, "dem=" + countLinesWith(parts.comment, "chấm tầng 1"));
/* LUATH: brief noi 3 khoi "quy dao" trong comment; dem that chi co 2 dong
   comment chua "quỹ đạo" co dau (11626, 14822) — cac cho con lai trong
   comment viet khong dau ("quy dao"). Probe assert theo so dem that
   (dem theo DONG, vi dong 14822 chua 2 lan chuoi nay). */
check("(1) comment 'quỹ đạo' giu nguyen 2 dong (co dau)", countLinesWith(parts.comment, "quỹ đạo") === 2, "dem=" + countLinesWith(parts.comment, "quỹ đạo"));
check("(1) khong con 'Soi gương quỹ đạo' / 'gương quỹ đạo' o text", visTxt.indexOf("Soi gương quỹ đạo") < 0 && visTxt.indexOf("gương quỹ đạo") < 0);

/* ---- jsdom: load day du nhu brief ---- */
let w = null, loadErr = "";
try {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n" + g71Src
    + "\n;window.__CONTENT = (typeof CONTENT !== \"undefined\" ? CONTENT : null);");
} catch (e) { loadErr = String(e && e.message || e); }
check("LOAD eval day du (config+content+content-new+inline+g71) khong loi", !loadErr, loadErr);
check("LOAD window.__CONTENT da gan", !!w && !!w.eval("window.__CONTENT"));
if (w) {
  check("LOAD cac ham render ton tai", ["renderPronLesson", "renderTrackPron", "renderSylDetail", "phMirrorBoxHTML", "phMirrorWire"].every(function (f) { return w.eval("typeof " + f) === "function"; }));

  /* ---- (2) PRON_TIER_GUIDE_HTML moi ---- */
  const guide = w.eval("PRON_TIER_GUIDE_HTML");
  check("(2) PRON_TIER_GUIDE_HTML co dung 3 <details>", countIn(guide, "<details>") === 3, "dem=" + countIn(guide, "<details>"));
  check("(2) PRON_TIER_GUIDE_HTML khong chua tu cam", FORBIDDEN.every(function (b) { return guide.indexOf(b) < 0; }));
  check("(2) PRON_TIER_GUIDE_HTML co 3 muc: nghe ra / am yeu / thanh dieu",
    guide.indexOf("Máy có nghe ra đúng từ/câu không") >= 0 && guide.indexOf("Âm yếu gom lại") >= 0 && guide.indexOf("Thanh điệu tiếng Trung") >= 0
    && guide.indexOf("Âm yếu của tôi") >= 0);
  check("(2) tieu de moi 'Cách chấm phát âm' (khong con 'một thang, ba tầng')",
    guide.indexOf("<h4>Cách chấm phát âm</h4>") >= 0);

  /* ---- (3) guong chi o buoc 4 — CHAY HAM THAT ---- */
  w.eval("state.track='en'; state.trackChosen=true;");
  function mirrorBoxes() { return w.eval("document.querySelectorAll('#phMirrorBox').length"); }
  function mirrorBtn() { const b = w.eval("document.getElementById('phMirrorOpen')"); return b ? b.textContent : "(none)"; }
  [0, 2, 3, 4].forEach(function (sub) {
    w.eval("renderPronLesson(document.getElementById('app'), {sound:'s', sub:" + sub + "});");
    check("(3-live) renderPronLesson EN sub " + sub + " khong co guong", mirrorBoxes() === 0, "boxes=" + mirrorBoxes());
  });
  w.eval("renderPronLesson(document.getElementById('app'), {sound:'s', sub:5});");
  check("(3-live) renderPronLesson EN sub 5 (buoc 4) co 1 guong, nhan '🪞 Soi gương'",
    mirrorBoxes() === 1 && mirrorBtn() === "🪞 Soi gương", "boxes=" + mirrorBoxes() + " btn=" + mirrorBtn());
  ["tp", "zh"].forEach(function (tr) {
    const first = w.eval("(" + (tr === "tp" ? "tpPronSounds" : "zhPronSounds") + "())[0].sym");
    w.eval("renderTrackPron(document.getElementById('app'), {sound:'" + first + "', sub:0}, '" + tr + "');");
    check("(3-live) renderTrackPron " + tr.toUpperCase() + " sub 0 khong co guong", mirrorBoxes() === 0, "boxes=" + mirrorBoxes());
    w.eval("renderTrackPron(document.getElementById('app'), {sound:'" + first + "', sub:5}, '" + tr + "');");
    check("(3-live) renderTrackPron " + tr.toUpperCase() + " sub 5 (buoc 4) co 1 guong, nhan '🪞 Soi gương'",
      mirrorBoxes() === 1 && mirrorBtn() === "🪞 Soi gương", "boxes=" + mirrorBoxes() + " btn=" + mirrorBtn());
  });
}
/* (3) source: chi 2 diem goi phMirrorBoxHTML (+1 dinh nghia) */
check("(3-src) phMirrorBoxHTML() chi con 2 diem goi + 1 dinh nghia",
  countIn(htmlSrc, "phMirrorBoxHTML()") === 3, "dem=" + countIn(htmlSrc, "phMirrorBoxHTML()"));
check("(3-src) renderSylDetail khong con guong (box/wire/nut)",
  fnSrc(htmlSrc, "renderSylDetail").indexOf("phMirrorBoxHTML") < 0
  && fnSrc(htmlSrc, "renderSylDetail").indexOf("phMirrorWire") < 0
  && fnSrc(htmlSrc, "renderSylDetail").indexOf("phMirrorOpen") < 0);
check("(3-src) renderTrackPron sub 0 khong con guong",
  (function () { const f = fnSrc(htmlSrc, "renderTrackPron"); const seg = f.slice(f.indexOf("if (sub === 0)"), f.indexOf("} else if (sub === 1)")); return seg.indexOf("phMirrorBoxHTML") < 0 && seg.indexOf("phMirrorOpen") < 0; })());
check("(3-src) phMirrorWire chi chay khi sub===5",
  htmlSrc.indexOf("if (sub === 5) phMirrorWire(l);") >= 0
  && htmlSrc.indexOf("if (sub === 0 || sub === 2 || sub === 3 || sub === 4) { phMirrorWire(l); }") < 0);
check("(3-src) phMirrorHide nhan moi '🪞 Soi gương'",
  htmlSrc.indexOf("openBtn.textContent = \"🪞 Soi gương\"") >= 0 && htmlSrc.indexOf("👁 Soi gương (tùy chọn)") < 0);

/* ---- (4) vocabMirror da go het; vocabMirrorScoreNow GIU ---- */
["vocabMirrorHTML", "wireVocabMirror", "stopVocabMirror", "vocabMirrorStream", "MirrorVideo"].forEach(function (bad) {
  check("(4) khong con '" + bad + "'", htmlSrc.indexOf(bad) < 0);
});
check("(4) vocabMirrorScoreNow con (diem engine MR, phai giu)", htmlSrc.indexOf("function vocabMirrorScoreNow()") >= 0);

/* ---- (5) doan 4901 thanh 3 <p> ---- */
/* PIN-B3 v304 S3 (§2.4): muc guideVocab (G3) da gop vao guideHow — khong con
   id="guideVocab" trong source; khoi "Tu vung 5 buoc" nay nam trong guideHow,
   moi track chi hien 1 dong Buoc 5 cua minh khi render; source van giu ca 3
   bien the (1 dong ternary) + 2 dong co dinh = 5 <p>. */
const gv = htmlSrc.slice(htmlSrc.indexOf('id="guideHow"'), htmlSrc.indexOf('id="guideReview"'));
const gvVocab = gv.slice(gv.indexOf("📚 Từ vựng — học 1 thẻ"), gv.indexOf("Thuật ngữ hay gặp", gv.indexOf("📚 Từ vựng — học 1 thẻ"))); /* PIN-B3: tim tu sau vi tri Tu vung — "Thuat ngu hay gap" con xuat hien som hon trong doan "On dung luc sap quen" */
check("(5) muc Tu vung 5 buoc trong guideHow co dung 5 <p> trong source (SUA 13/12 v300 A: cau 'Bước 5 gõ từ' tach theo track — moi track chi hien 1 dong cua minh; source giu ca 3 bien the + 2 dong co dinh)", countIn(gvVocab, "<p>") === 5, "dem=" + countIn(gvVocab, "<p>"));
check("(5) 5 <p> moi dung noi dung: buoc 4 / guong / buoc 5 theo track (EN-TC / ZH / TP)",
  gvVocab.indexOf("Bước 4 đọc to — máy chỉ kiểm tra có nghe ra đúng từ hay không; 80 là mức đủ tốt để đi tiếp, không khóa thẻ. Chưa đạt thì tập lại.") >= 0
  && gvVocab.indexOf("<p>Gương chỉ để tự nhìn miệng mình, không chấm điểm.</p>") >= 0
  && gvVocab.indexOf("Bước 5 gõ từ: tiếng Anh gõ chữ cái (không cần viết hoa đúng).") >= 0
  && gvVocab.indexOf("Bước 5 gõ từ: tiếng Trung gõ pinyin (không dấu cũng được).") >= 0
  && gvVocab.indexOf("Bước 5 gõ từ: tiếng Hàn gõ Hangul.") >= 0);

/* ---- (6) Vie 6 + cac giu nguyen ---- */
check("(6) 4226 'xem cách bật lại'", htmlSrc.indexOf("xem cách bật lại trong thẻ Nhắc học") >= 0 && htmlSrc.indexOf("xem hướng dẫn bật lại") < 0);
check("(6) 8772 caption bo 'theo hướng dẫn'", htmlSrc.indexOf("Sơ đồ minh họa vị trí đặt lưỡi/môi — không phải ảnh chụp miệng thật.") >= 0);
check("(6) 16555 'Cách làm bài này:'", htmlSrc.indexOf('return "Cách làm bài này: " + task.guide;') >= 0);
check("(6) 22525 'chỉ để tham khảo trình độ'", htmlSrc.indexOf("Điểm/band chỉ để tham khảo trình độ, không phải điểm thi.") >= 0);
check("(6) 'thi có hướng dẫn' (ten che do thi) GIU NGUYEN", countIn(htmlSrc, "thi có hướng dẫn") === 4, "dem=" + countIn(htmlSrc, "thi có hướng dẫn"));
check("(6) 6119 '3 kiểu kiểm tra'", htmlSrc.indexOf("3 kiểu kiểm tra: kiểm tra cuối chương") >= 0);

console.log("----\nTONG: " + pass + " PASS, " + fail + " FAIL" + (fail ? " :: " + failures.join(" | ") : ""));
process.exit(fail ? 1 : 0);
