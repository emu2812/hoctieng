/* Test v272 — Đọc mock TOPIK II (TP_MOCK2_R) + Đọc TOPIK I Q1-15 (H4) + nhãn 106->104.
   NGUỒN DẠNG: 2-3 nguồn thứ cấp khớp nhau (topiklab Reading map +
   fromrisingsuntomorningcalm + examory; TOPIK I: đề 64/91 trên topik.go.kr qua
   2 nguồn thứ cấp) — chưa đối chiếu đề thật topik.go.kr / văn bản NIIED gốc.
   - Đọc II 50 câu: Q1-2 điền ngữ pháp vào chỗ trống trong câu; Q3-4 cách diễn đạt
     gần nghĩa nhất; Q5-8 dạng đề thật "무엇에 대한 글인지" (SUA v334 audit de-thi-that: truoc day ghi nham 중심 내용 — theo đề 60, Q5-8 hoi "글은 무엇에 대한 글인지"); Q9-12 câu ĐÚNG (Q12 là 1 đoạn
     BẢNG số liệu thật: phương tiện đi làm 2015 vs 2025, chuyển thể từ bài biểu đồ
     TP#6 "phương tiện đi làm" trong TP_READ); Q13-15 sắp xếp câu; Q16-18 điền chỗ
     trống đoạn ngắn; Q19-24: 3 đoạn x 2 câu; Q25-27 giải thích tít báo; Q28-31 điền
     chỗ trống đoạn dài hơn; Q32-34 nội dung đúng; Q35-38 chủ đề/ý chính; Q39-41 chèn
     câu vào vị trí; Q42-50: 4 đoạn dài 2/2/2/3 câu.
   - LƯU Ý cấu trúc dữ liệu: literal TP_MOCK2_R = 25 mục (Q1-25), TP_MOCK3_R = 25 mục
     (Q26-50), runtime push.apply gộp thành 50; khối push 2 câu số liệu văn xuôi cũ
     đã XÓA. Test kiểm runtime (sau rot) + literal.
   - H4: TP_MOCK_R Q1-15 viết lại theo khối đề thật Đọc TOPIK I 31-45 (SUA v334 audit de-thi-that: Q1-3 = 주제 찾기 theo đề 37 — truoc day ghi nham 중심 내용); Q16-40 GIỮ
     NGUYÊN (so với bản gốc).
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v272_tp_mock2_R.js [duong-dan-content-new.js] [duong-dan-index.html] [duong-dan-content-new-goc]
   (không tham số = nháp content-new.js + index.html live + bản gốc trong scratch v272). */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const cnPath = process.argv[2] || (BASE + "/ielts-rebuild/content-new.js");
const htmlPath = process.argv[3] || (BASE + "/ielts-rebuild/index.html");
const origPath = process.argv[4] || (BASE + "/ielts-rebuild/scratch-fix20261202/v272/content-new.orig.js");
const htmlSrc = fs.readFileSync(htmlPath, "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const contentNewSrc = guardP(fs.readFileSync(cnPath, "utf8"));
const origSrc = guardP(fs.readFileSync(origPath, "utf8"));
/* SUA v272-fix1: checked JSON da sua nam trong thu muc fix1 (tp2_R doi theo
   R39/R41/R44; h4 khong doi nhung cung copy sang day de test tu dung). */
const checkedR = JSON.parse(fs.readFileSync(BASE + "/ielts-rebuild/scratch-fix20261202/v272-fix1/tp2_R_v272.checked.json", "utf8"));
const checkedH4 = JSON.parse(fs.readFileSync(BASE + "/ielts-rebuild/scratch-fix20261202/v272-fix1/h4_R1_15.checked.json", "utf8"));
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);

/* SUA v274: don 91 tu trung xoa 96 the EN (content.js 1786->1704) — file content-new.js CU (content-new.orig.js, ban goc truoc v272) ap P use/err vao 7 the da xoa ([25,22-25],[26,18-19],[60,19]) se throw "Cannot set properties of undefined (setting 'use')"; guard chi bo qua muc P tro vao the khong ton tai, cac muc khac ap y nhu cu (voi ban hien tai khong co muc nao thieu nen khong doi hanh vi). */
function guardP(src) {
  return src.split("P.forEach(function(r){var c=CONTENT.vocab[r[0]].cards[r[1]];c.use=r[2];c.err=r[3];});").join("P.forEach(function(r){var s=CONTENT.vocab[r[0]],c=s&&s.cards&&s.cards[r[1]];if(c){c.use=r[2];c.err=r[3];}});")
    .split("P.forEach(function(r){var c=CONTENT.zhVocab[r[0]].cards[r[1]];c.use=r[2];c.err=r[3];});").join("P.forEach(function(r){var s=CONTENT.zhVocab[r[0]],c=s&&s.cards&&s.cards[r[1]];if(c){c.use=r[2];c.err=r[3];}});")
    .split("P.forEach(function(r){var c=TC_VOCAB[r[0]].cards[r[1]];c.use=r[2];c.err=r[3];});").join("P.forEach(function(r){var s=TC_VOCAB[r[0]],c=s&&s.cards&&s.cards[r[1]];if(c){c.use=r[2];c.err=r[3];}});")
    .split("P.forEach(function(r){var c=TP_VOCAB[r[0]].cards[r[1]];c.col=r[2];c.use=r[3];c.err=r[4];});").join("P.forEach(function(r){var s=TP_VOCAB[r[0]],c=s&&s.cards&&s.cards[r[1]];if(c){c.col=r[2];c.use=r[3];c.err=r[4];}});");
}

function loadWindow(cn) {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
  w.eval(configSrc + "\n" + contentSrc + "\n" + cn + "\n" + inlines.join("\n"));
  try { const g = w.document.querySelector("#landGuest"); if (g) g.click(); const e2 = w.document.querySelector("#landEn"); if (e2) e2.click(); } catch (e) {}
  return w;
}
let pass = 0, fail = 0; const failures = [];
function check(name, cond, extra) {
  if (cond) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + String(extra).slice(0, 300) : "")); }
}

const w0 = loadWindow(contentNewSrc);
const R = w0.eval("TP_MOCK2_R");
const M3 = w0.eval("TP_MOCK3_R");
const H4 = w0.eval("TP_MOCK_R");
const noWs = (s) => (s || "").replace(/\s/g, "").length;
const hasHangul = (s) => /[가-힣]/.test(s || "");
const hasViDiac = (s) => /[àáảãạăắằẳẵặâấầẩẫậèéẻẽẹêếềểễệìíỉĩịòóỏõọôốồổỗộơớờởỡợùúủũụưứừửữựỳýỷỹỵđ]/i.test(s || "");

/* ---- A. Số lượng: runtime 50 = literal 25 + 25; tổng mock II 104 ---- */
check("A1 runtime TP_MOCK2_R = 50 câu", R.length === 50, "n=" + R.length);
check("A2 literal TP_MOCK3_R còn 25 mục (Q26-50)", M3.length === 25, "n=" + M3.length);
check("A3 TP_MOCK2_L = 50, TP_MOCK2_W = 4 (không đổi)", w0.eval("TP_MOCK2_L.length") === 50 && w0.eval("TP_MOCK2_W.length") === 4,
  "L=" + w0.eval("TP_MOCK2_L.length") + " W=" + w0.eval("TP_MOCK2_W.length"));
check("A4 tổng mock II = 104 (50+50+4)", R.length + w0.eval("TP_MOCK2_L.length") + w0.eval("TP_MOCK2_W.length") === 104);
check("A5 không còn khối push 2 câu số liệu văn xuôi cũ (q tiếng Việt 'Theo số liệu trên')",
  !R.some(function (q) { return /Theo số liệu trên/.test(q.q); }));

/* ---- B. Shape từng mục ---- */
check("B1 50/50 đủ q + passage không rỗng + 4 phương án + a hợp lệ + why có tiếng Việt",
  R.every(function (q) {
    return q.q && q.passage && q.passage.length > 0 && Array.isArray(q.o) && q.o.length === 4 &&
      q.a >= 0 && q.a < 4 && q.why && hasViDiac(q.why);
  }));
check("B2 50/50 phương án phân biệt (không trùng nhau trong cùng câu)",
  R.every(function (q) { return new Set(q.o).size === 4; }));
check("B3 50/50 q/o bằng tiếng Hàn (không dấu tiếng Việt; q có chữ Hàn; riêng phương án Q39-41 là ký hiệu ㉠㉡㉢㉣)",
  R.every(function (q) {
    return hasHangul(q.q) && !hasViDiac(q.q) && q.o.every(function (o) {
      return !hasViDiac(o) && (hasHangul(o) || ["㉠", "㉡", "㉢", "㉣"].indexOf(o) >= 0);
    });
  }));
check("B4 50/50 key đúng thứ tự q,passage,o,a,why",
  R.every(function (q) { return JSON.stringify(Object.keys(q)) === JSON.stringify(["q", "passage", "o", "a", "why"]); }));

/* ---- C. Đúng khối theo chỉ số ---- */
check("C1 Q1-2 stem điền ngữ pháp vào chỗ trống", R.slice(0, 2).every(function (q) { return q.q.indexOf("다음 ( )에 들어갈 말로") === 0 && q.passage.indexOf("( )") >= 0; }));
check("C2 Q3-4 stem cách diễn đạt gần nghĩa nhất", R.slice(2, 4).every(function (q) { return /의미가 가장 비슷한/.test(q.q); }));
check("C3 Q5-8 stem dang de that '무엇에 대한 글인지' (SUA v334 audit de-thi-that: truoc day ghim nham 중심 내용 — theo de 60, Q5-8 hoi '글은 무엇에 대한 글인지')", R.slice(4, 8).every(function (q) { return /무엇에 대한 글인지/.test(q.q); }));
check("C4 Q9-12 stem câu ĐÚNG với nội dung", R.slice(8, 12).every(function (q) { return /내용과 같은 것/.test(q.q); }));
check("C5 Q12 là đoạn BẢNG số liệu thật (hoạt động giải trí 2015/2025: 운동 30/40%, 독서 25/20%, 여행 20/25%, TV 25/15%) (SUA 07/12 v286: bang goc phuong tien Seoul trung du kien TP_READ set 77 nen viet lai thanh bang giai tri, tong 100%/100%)",
  R[11].passage.indexOf("|") >= 0 && R[11].passage.indexOf("여가 활동") >= 0 && /30%/.test(R[11].passage) && /40%/.test(R[11].passage) &&
  /25%/.test(R[11].passage) && /20%/.test(R[11].passage) && /15%/.test(R[11].passage),
  R[11].passage.slice(0, 120));
check("C6 Q9-11 là thông báo ngắn riêng lẻ (không phải bảng)", R.slice(8, 11).every(function (q) { return q.passage.indexOf("|") < 0; }));
check("C7 Q13-15 stem sắp xếp câu + passage đủ (가)(나)(다)(라)",
  R.slice(12, 15).every(function (q) {
    return /순서대로/.test(q.q) && ["(가)", "(나)", "(다)", "(라)"].every(function (m) { return q.passage.indexOf(m) >= 0; });
  }));
check("C8 Q16-18 stem điền chỗ trống (㉠)", R.slice(15, 18).every(function (q) { return /㉠/.test(q.q) && q.passage.indexOf("㉠") >= 0; }));
check("C9 Q19-24 đúng 3 đoạn x 2 câu, passage giống hệt trong từng cặp",
  R[18].passage === R[19].passage && R[20].passage === R[21].passage && R[22].passage === R[23].passage &&
  new Set([R[18].passage, R[20].passage, R[22].passage]).size === 3);
check("C10 Q19/21/23 là điền chỗ trống, Q20/22/24 là câu đúng",
  [18, 20, 22].every(function (i) { return /㉠에 들어갈/.test(R[i].q); }) &&
  [19, 21, 23].every(function (i) { return /내용과 같은 것/.test(R[i].q); }));
check("C11 Q25-27 stem giải thích tít báo + passage là tít trong ngoặc kép",
  R.slice(24, 27).every(function (q) { return /신문 기사/.test(q.q) && q.passage.indexOf("“") === 0 && q.passage.slice(-1) === "”"; }));
check("C12 Q28-31 stem điền chỗ trống (㉠)", R.slice(27, 31).every(function (q) { return /㉠/.test(q.q) && q.passage.indexOf("㉠") >= 0; }));
check("C13 Q32-34 stem nội dung đúng", R.slice(31, 34).every(function (q) { return /내용과 같은 것/.test(q.q); }));
check("C14 Q35-38 stem chủ đề/ý chính", R.slice(34, 38).every(function (q) { return /중심 내용/.test(q.q); }));
check("C15 Q39-41 stem chèn câu + passage đủ ㉠㉡㉢㉣",
  R.slice(38, 41).every(function (q) {
    return /들어갈 곳/.test(q.q) && ["㉠", "㉡", "㉢", "㉣"].every(function (m) { return q.passage.indexOf(m) >= 0; }) &&
      JSON.stringify(q.o.slice().sort()) === JSON.stringify(["㉠", "㉡", "㉢", "㉣"].slice().sort());
  }));
check("C16 Q42-50 đúng 4 đoạn dài, phân bố 2/2/2/3, passage giống hệt trong từng nhóm",
  R[41].passage === R[42].passage && R[43].passage === R[44].passage &&
  R[45].passage === R[46].passage && R[47].passage === R[48].passage && R[48].passage === R[49].passage &&
  new Set([R[41].passage, R[43].passage, R[45].passage, R[47].passage]).size === 4);
check("C17 Q44 hỏi 주장 của 글쓴이, Q45 hỏi câu KHÔNG khớp nội dung",
  /주장/.test(R[43].q) && /일치하지 않는/.test(R[44].q));
check("C18 Q50 hỏi 글쓴이가 권하는 것", /권하는 것/.test(R[49].q));

/* ---- D. Độ dài passage tăng dần (không tính khoảng trắng, chuẩn TOPIK) ---- */
function rangeOk(list, lo, hi) {
  return list.every(function (q) { const n = noWs(q.passage); return n >= lo && n <= hi; });
}
check("D1 Q5-11 passage 70-170", rangeOk(R.slice(4, 11), 70, 170),
  JSON.stringify(R.slice(4, 11).map(function (q) { return noWs(q.passage); })));
check("D2 Q13-15 passage 70-220", rangeOk(R.slice(12, 15), 70, 220));
check("D3 Q19-24 passage 120-220", rangeOk(R.slice(18, 24), 120, 220));
check("D4 Q28-31 passage 150-300", rangeOk(R.slice(27, 31), 150, 300));
check("D5 Q32-34 passage 200-300", rangeOk(R.slice(31, 34), 200, 300));
check("D6 Q35-38 passage 200-300", rangeOk(R.slice(34, 38), 200, 300));
check("D7 Q39-41 passage 150-300", rangeOk(R.slice(38, 41), 150, 300));
check("D8 Q42-50 passage 300-425 (đoạn dài)", rangeOk(R.slice(41), 300, 425),
  JSON.stringify(R.slice(41).map(function (q) { return noWs(q.passage); })));

/* ---- E. Đáp án đúng theo NỘI DUNG khớp file checked (bất chấp rot) ---- */
// SUA 07/12 v286: Q12 (idx 11) bang giai tri moi (4b 2(f)) — dap an "2025 운동 40% cao nhat" theo runtime
const R12_ANS = "2025년에 운동을 하는 사람의 비율이 가장 높았다";
check("E1 đáp án đúng runtime khớp text gốc 50/50 (so theo nội dung, không theo chỉ số a) (SUA 07/12 v286: tru Q12 bang giai tri moi, dap an 2025 운동 40% cao nhat)",
  R.length === 50 && R.every(function (q, i) { return q.o[q.a] === (i === 11 ? R12_ANS : checkedR[i].o[checkedR[i].a]); }),
  R.map(function (q, i) { return (i < checkedR.length && q.o[q.a] === (i === 11 ? R12_ANS : checkedR[i].o[checkedR[i].a])) ? "" : ("Q" + (i + 1)); }).filter(Boolean).join(","));
check("E2 passage runtime khớp file checked 50/50 (SUA 07/12 v286: tru Q12 bang giai tri moi — bang goc phuong tien Seoul trung du kien TP_READ set 77 nen viet lai thanh bang giai tri, tong 100%/100%)",
  R.length === 50 && R.every(function (q, i) { return i === 11 ? (q.passage.indexOf("여가 활동 | 2015년 | 2025년") >= 0 && q.passage.indexOf("운동 | 30% | 40%") >= 0 && /같은 것/.test(q.q)) : (q.passage === checkedR[i].passage && q.q === checkedR[i].q); }));
check("E3 Q39 a=2 (㉢), Q41 a=2 (㉢), Q45 a=3 theo nội dung",
  R[38].o[R[38].a] === "㉢" && R[40].o[R[40].a] === "㉢" && R[44].o[R[44].a] === "모든 일자리가 인공지능 때문에 사라질 것이다");

/* ---- F. H4: Q1-15 mới khớp checked, Q16-40 không đổi so với bản gốc ---- */
check("F1 TP_MOCK_R = 40 câu", H4.length === 40, "n=" + H4.length);
check("F2 Q1-15 khớp file checked từng chữ (runtime = literal, không bị rot)",
  JSON.stringify(H4.slice(0, 15)) === JSON.stringify(checkedH4));
check("F3 Q1-15 q bằng tiếng Hàn hết (có chữ Hàn, không dấu tiếng Việt)",
  H4.slice(0, 15).every(function (q) { return hasHangul(q.q) && !hasViDiac(q.q); }),
  H4.slice(0, 15).filter(function (q) { return hasViDiac(q.q); }).map(function (q) { return q.q; }).join(" | ").slice(0, 200));
check("F4 Q1-15 đều có passage là đoạn văn thật (không rỗng)",
  H4.slice(0, 15).every(function (q) { return q.passage && q.passage.length > 20; }));
check("F5 Q1-3 hỏi 주제 (SUA v334 audit de-thi-that: theo de 37, Doc 31-33 = 주제 찾기 — truoc day ghim nham 중심 내용); Q4-9 có ( ㉠ ); Q10-12 hỏi 다른 것; Q13-15 hỏi 같은 것",
  H4.slice(0, 3).every(function (q) { return /주제/.test(q.q); }) &&
  H4.slice(3, 9).every(function (q) { return q.passage.indexOf("( ㉠ )") >= 0; }) &&
  H4.slice(9, 12).every(function (q) { return /다른 것/.test(q.q); }) &&
  H4.slice(12, 15).every(function (q) { return /같은 것/.test(q.q); }));
check("F6 Q16-40 không đổi so với bản gốc (so chuỗi JSON)",
  (function () {
    const wOrig = loadWindow(origSrc);
    const origR = wOrig.eval("TP_MOCK_R");
    return JSON.stringify(H4.slice(15)) === JSON.stringify(origR.slice(15));
  })());

/* ---- G. Typo + comment trong file nguồn ---- */
check("G1 typo '여자: 여자:' = 0 trong content-new.js", contentNewSrc.split("여자: 여자:").length - 1 === 0,
  "n=" + (contentNewSrc.split("여자: 여자:").length - 1));
check("G2 comment mock II ghi 104 (không còn 106)", contentNewSrc.indexOf("50 Nghe + 50 Doc + 4 Viet = 104") >= 0 && contentNewSrc.indexOf("50 Nghe + 52 Doc") < 0);

/* ---- H. Nhãn 106 còn 0 trong index.html đã patch ---- */
check("H1 '106 nhiệm vụ' còn 0 trong index.html", htmlSrc.split("106 nhiệm vụ").length - 1 === 0,
  "n=" + (htmlSrc.split("106 nhiệm vụ").length - 1));
check("H2 '/52' còn 0 trong index.html (mock II); SUA 06/12 v285: loai tru '51/52' (khoang so cau Viet 51-52 trong cau ket qua TOPIK II, v285-063/065) — duong tinh gia cu", htmlSrc.split("51/52").join("").split("/52").length - 1 === 0,
  "n=" + (htmlSrc.split("/52").length - 1));
check("H3 index.html có '104 nhiệm vụ' + 'Đọc ' + \"'\" + '/50'", htmlSrc.indexOf("104 nhiệm vụ") >= 0 && htmlSrc.indexOf("/50") >= 0);
check("H4 intro 34026 nhắc bảng số liệu Q12; SUA 06/12 v285: v285-064: chi Q12 co bang so lieu (Q9-11 la thong bao/quang cao ngan); SUA 07/12 v286: intro doi 'phuong tien di lam theo nam' -> 'hoat dong giai tri theo nam' theo bang moi 4b 2(f)", htmlSrc.indexOf("Q12 phần Đọc trình bày số liệu bằng bảng (hoạt động giải trí theo năm; dạng câu theo bảng/biểu đồ của đề thật)") >= 0);
check("H5 intro 33756 vẫn giữ cụm 'đủ số nhiệm vụ theo đề thật'", htmlSrc.indexOf("đủ số nhiệm vụ theo đề thật") >= 0);
check("H6 comment stale đã sửa (47/65 video nét chữ Hàn; SUA 26/12 v320 GĐ4-C: 45->47 do +국/잎)", htmlSrc.indexOf("47/65 video duoc kiem chung") >= 0 && htmlSrc.indexOf("CHUA CO video nao duoc kiem chung") < 0);

/* ---- I. Mở thi thử TOPIK II qua jsdom: đủ 50 khối Đọc, intro ghi 104 ---- */
const w1 = loadWindow(contentNewSrc);
w1.eval("tpOpenMock2('practice')");
w1.eval("document.getElementById('tpMock2Start').click()");
const rblocks = w1.document.querySelectorAll(".tpq[data-qi^='R']");
const lblocks = w1.document.querySelectorAll(".tpq[data-qi^='L']");
const bodyTxt = (w1.document.querySelector("#tpMock2Body") || { textContent: "" }).textContent;
check("I1 màn thi thử render đủ 50 khối câu Đọc (R0-R49)", rblocks.length === 50, "n=" + rblocks.length);
check("I2 màn thi thử render đủ 50 khối câu Nghe (L0-L49)", lblocks.length === 50, "n=" + lblocks.length);
check("I3 tiêu đề phần Đọc ghi đúng 50 câu", bodyTxt.indexOf("Phần Đọc (50 câu)") >= 0);
check("I4 toàn màn thi thử ghi 'Thi thử TOPIK II đủ 104 nhiệm vụ' (không còn 106)",
  w1.document.body.textContent.indexOf("Thi thử TOPIK II đủ 104 nhiệm vụ") >= 0 && w1.document.body.textContent.indexOf("106 nhiệm vụ") < 0);
check("I5 khối Đọc Q12 (R11) hiển thị được bảng (có | và 40%) (SUA 07/12 v286: bang giai tri moi — 40% la ty le cao nhat 2025, thay 45% cua bang cu)",
  rblocks.length === 50 && rblocks[11].textContent.indexOf("|") >= 0 && rblocks[11].textContent.indexOf("40%") >= 0,
  rblocks.length === 50 ? rblocks[11].textContent.slice(0, 200) : "thieu khoi R");

/* ---- J. Pin v272-fix1 ----
   J1: khong why nao cua TP_MOCK2_R chua 'phuong an' (giong pin L).
   J2: R39 cau chen moi nhac chuong bao thuc (chi khop sau cau ve chuong bao thuc).
   J3: R41 khong con lap noi dung moi mat/dau co (cum goc 1 lan, cau dien dat lai 0 lan).
   J4: R44 "결국" dung o cuoi that cua bai (sau doan ung dung AI, cau cuoi cung). */
check("J1 (PIN fix1) khong why nao cua TP_MOCK2_R chua 'phương án'",
  R.every(function (q) { return q.why.indexOf("phương án") < 0; }),
  R.map(function (q, i) { return q.why.indexOf("phương án") >= 0 ? ("R" + (i + 1)) : ""; }).filter(Boolean).join(","));
check("J2 (PIN fix1) R39 cau chen moi nhac chuong bao thuc + dap an van ㉢",
  R[38].q.indexOf("그래서 알람이 울리기 전에 눈을 뜨는 습관이 생겼습니다.") >= 0 &&
  R[38].q.indexOf("그래서 아침에 일찍 일어나는 습관이 생겼습니다.") < 0 &&
  R[38].o[R[38].a] === "㉢");
check("J3 (PIN fix1) R41 cum moi mat/dau co chi 1 lan, cau dien dat lai con 0",
  R[40].passage.split("눈이 피로해지고 목과 어깨가 아플 수 있습니다").length - 1 === 1 &&
  R[40].passage.indexOf("눈이 피로해질 뿐만 아니라") < 0);
check("J4 (PIN fix1) R44 '결국' o cuoi that: sau doan ung dung AI, la cau cuoi bai",
  R[43].passage.indexOf("인공지능은 의료, 교육, 교통") >= 0 &&
  R[43].passage.indexOf("인공지능은 의료, 교육, 교통") < R[43].passage.indexOf("결국") &&
  R[43].passage.slice(-1) === "." &&
  R[43].passage.lastIndexOf("결국") === R[43].passage.indexOf("결국") &&
  /키우는 것입니다\.$/.test(R[43].passage));

try { w1.eval("if (typeof tpMockTimer !== 'undefined' && tpMockTimer) { clearInterval(tpMockTimer); }"); } catch (e) {}
console.log("TOTAL: " + (pass + fail) + " PASS: " + pass + " FAIL: " + fail);
if (fail) { console.log("FAILURES: " + failures.join(" | ")); process.exit(1); }
process.exit(0);
