/* Test v271 — 7 video luyện nghe TP (quyết Bùi 15:59 01/12: xử lý TRƯỚC khi host Tier 1).
   - SUA 07/12 v286 (QĐ-0612-24(2)): video chữa đề thật đã CẤM — 4 video cũ (EcIUpHLqKWI/RnVOkKEPWPI/
     DN-fu669eXE/HhQD5JjYeDw) KHÔNG khôi phục. 5 mục mới giữ video dạy bằng tiếng Việt đã kiểm chứng:
     tp-w10a = M7_fndelakw (Hồng Phương, dạng 2 câu 4–8), tp-w10b = kESuAoxy8XY (Hồng Phương, câu 21–22),
     tp-w10c = a6Fdj_9E0gE (Park HA, câu 49–50), tp-w17a = wiAZuanjJXg giữ nguyên (Hồng Phương, dạng 3),
     tp-w17b = hcrK1crGz8E (huongiu, luyện Yonsei dạng 3 câu 9–12). Các check D1–D8/F3/F4 pin theo
     phạm vi THẬT của video dạy, không theo đặc tả cũ (mô tả video cũ đã cấm).
   - 3 video giữ nguyên (tp-w1/tp-w2/tp-w11): tp-w11 sửa channel LAOAGIT -> Vanavita[숲의숨결]
     (oEmbed đã xác minh); cả 3 thêm ghi chú "bản dạy bằng tiếng Việt đang được chuẩn bị (video tự quay), chưa có".
   - Độ phủ TRUNG THỰC (QT-28): mỗi video chỉ ghi đúng phạm vi thật của nó; TUYỆT ĐỐI không ghi
     như thể drill đã có khi chưa có.
   - Mỗi video chỉ xuất hiện 1 lần (không trùng ID — bất biến test_video6 V8).
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v271_tp7.js [duong-dan-content-new.js]
   (không tham số = nháp content-new.js). */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const cnPath = process.argv[2] || (BASE + "/ielts-rebuild/content-new.js");
const contentNewSrc = fs.readFileSync(cnPath, "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);

function loadWindow() {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n"));
  try { const g = w.document.querySelector("#landGuest"); if (g) g.click(); const e2 = w.document.querySelector("#landEn"); if (e2) e2.click(); } catch (e) {}
  return w;
}
function q(w, sel) { return w.document.querySelector(sel); }
function txt(w, sel) { const el = q(w, sel); return el ? el.textContent : ""; }
let pass = 0, fail = 0; const failures = [];
function check(name, cond, extra) {
  if (cond) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + String(extra).slice(0, 300) : "")); }
}

const w0 = loadWindow();
const VN = w0.eval("VIDEO_NEW");
const byKey = {};
VN.forEach(function (v) { byKey[v.key] = v; });

/* ---- A. Số lượng tổng thể ---- */
check("A1 VIDEO_NEW 95 video; SUA 19/12 v308 A5: 92->94 (+tp-w12, tp-w18 moi) (SUA 10/12 v290 W2 DU-C-09: 93->92 do xoa en-e1 video chet oEmbed 404; 92 + 5 mới − 4 cũ; SUA 26/12 v319: 94->95 do thêm tc-w17 (oEmzTPz4wfQ, IIG, cấu trúc đề thi TOEIC); tp-w3 vẫn 1 mục, nay có 2 video con (3H4xg_0nPQ4 + VL5KW1WO0uM))", VN.length === 95, "n=" + VN.length);
check("A2 TP 31 video (29 + 2); SUA 19/12 v308 A5: 29->31 (+tp-w12, tp-w18)", VN.filter(function (v) { return v.track === "tp"; }).length === 31);
check("A3 TP day 21 video (19 + 2), giaitri 10 không đổi; SUA 19/12 v308 A5: 19->21 (+tp-w12, tp-w18)",
  VN.filter(function (v) { return v.track === "tp" && v.kind === "day"; }).length === 21 &&
  VN.filter(function (v) { return v.track === "tp" && v.kind === "giaitri"; }).length === 10);
check("A4 verify A 7 / B 71 / C 17; SUA 19/12 v308 A5: B 68->70 (+tp-w12, tp-w18) (SUA 10/12 v290 W2 DU-C-09: B 69->68 do xoa en-e1 verify B video chet oEmbed 404; B: 68 − 4 cũ + 5 mới; SUA 26/12 v319: B 70->71 do thêm tc-w17 (oEmzTPz4wfQ, verify B))",
  VN.filter(function (v) { return v.verify === "A"; }).length === 7 &&
  VN.filter(function (v) { return v.verify === "B"; }).length === 71 &&
  VN.filter(function (v) { return v.verify === "C"; }).length === 17);
check("A5 0 trùng ID", new Set(VN.map(function (v) { return v.id; })).size === VN.length);
check("A6 mọi mục day TP đều có nhãn tiếng Việt", VN.filter(function (v) { return v.track === "tp" && v.kind === "day"; }).every(function (v) { return (v.lang || "").indexOf("Việt") >= 0; }));

/* ---- B. 4 mục cũ đã gỡ + ID cũ không còn ---- */
["tp-w10", "tp-w17"].forEach(function (k) { /* SUA 19/12 v308 A5: tp-w12/tp-w18 da co lai — video moi (mo phong, khong phai de that), khong con la key cu da go */
  check("B1 key cũ " + k + " đã gỡ", !byKey[k]);
});
check("B1 tp-w12 moi: id UmTDH5XXTXE (kênh huongiu), mo phong 10 cau 29-30, khong phai de that (SUA 19/12 v308 A5)",
  byKey["tp-w12"] && byKey["tp-w12"].id === "UmTDH5XXTXE");
check("B1 tp-w18 moi: id CBpO0JSrq34 (kênh blog topik), mo phong 5 cau 17-20, khong phai de that (SUA 19/12 v308 A5)",
  byKey["tp-w18"] && byKey["tp-w18"].id === "CBpO0JSrq34");
["wyIw_kns1Qw", "C5BqcnGyIKo", "oopFuj6Tomk", "vFHlKUeZP5o"].forEach(function (id) {
  check("B2 ID cũ " + id + " không còn trong VIDEO_NEW", !VN.some(function (v) { return v.id === id; }));
  check("B3 ID cũ " + id + " không còn trong content-new.js", contentNewSrc.indexOf(id) < 0);
});

/* ---- C. 5 mục mới: đúng video, đúng kênh, đúng nhãn ---- */
function expectNew(key, id, title, channel) {
  const v = byKey[key];
  check("C1 " + key + " = " + id + " (" + title + ")", !!v && v.id === id && v.title === title && v.channel === channel &&
    v.track === "tp" && v.kind === "day" && v.lang === "Dạy bằng tiếng Việt" && v.level === "TOPIK II · Nghe" && v.verify === "B", JSON.stringify(v));
  return v;
}
const w10a = expectNew("tp-w10a", "M7_fndelakw", "Nghe TOPIK II Câu 4-8 (Dạng 2): Bí Quyết Chọn Câu Nối Tiếp Chuẩn Xác", "Tiếng Hàn Hồng Phương");
const w10b = expectNew("tp-w10b", "kESuAoxy8XY", "Bí Kíp Nghe TOPIK II Câu 21-22: Chiến Thuật Lấy Trọn Điểm", "Tiếng Hàn Hồng Phương");
const w10c = expectNew("tp-w10c", "a6Fdj_9E0gE", "[CÁCH LÀM BÀI NGHE TOPIK II] Câu 49-50", "Tiếng Hàn Park HA");
const w17a = expectNew("tp-w17a", "wiAZuanjJXg", "Nghe TOPIK II dạng 3 (câu 9–12): bí quyết chọn hành động tiếp theo", "Tiếng Hàn Hồng Phương");
const w17b = expectNew("tp-w17b", "hcrK1crGz8E", "[TOPIK LISTENING] LUYỆN NGHE TOPIK II YONSEI DẠNG 3 (câu 9~12)", "huongiu");

/* ---- D. Độ phủ TRUNG THỰC (QT-28): phạm vi thật + drill nhắc đúng 1 chỗ, ghi rõ chưa có ---- */
check("D1 tp-w10a ghi rõ dạy dạng 2 (câu 4–8) bằng tiếng Việt, không chữa đề thi thật (SUA 07/12 v286: video cu chua de that da cam — thay bang video day chien thuat dang 2)",
  w10a && w10a.note.indexOf("dạng 2 (câu 4–8)") >= 0 && w10a.note.indexOf("không chữa đề thi thật") >= 0);
check("D2 drill dạng 5 Nghe KHÔNG còn được nhắc ở 5 video mới (SUA 07/12 v286: video cu chua de that da cam; 'dạng 5' chi con o bai Viet dang 51-54, khong co trong ghi chu video day TP)",
  [w10a, w10b, w10c, w17a, w17b].every(function (v) { return v && (v.note || "").indexOf("dạng 5") < 0; }));
check("D3 tp-w10b ghi rõ dạy chiến thuật câu 21–22 bằng tiếng Việt, không chữa đề thi thật (SUA 07/12 v286: video cu chua de that da cam — thay bang video day chien thuat cau 21-22)",
  w10b && w10b.note.indexOf("câu 21–22") >= 0 && w10b.note.indexOf("không chữa đề thi thật") >= 0);
check("D4 drill dạng 10 qua 12 đề KHÔNG còn được nhắc ở 5 video mới (SUA 07/12 v286: video cu chua de that da cam; '12 đề'/'dạng 10' = 0 lan trong content-new.js)",
  [w10a, w10b, w10c, w17a, w17b].every(function (v) { return v && (v.note || "").indexOf("12 đề") < 0 && (v.note || "").indexOf("dạng 10") < 0; }));
check("D5 tp-w10c ghi rõ hướng dẫn cách làm câu 49–50 bằng tiếng Việt, không chữa đề thi thật (SUA 07/12 v286: video cu chua de that da cam — thay bang video day cach lam cau 49-50)",
  w10c && w10c.note.indexOf("câu 49–50") >= 0 && w10c.note.indexOf("không chữa đề thi thật") >= 0);
check("D6 tp-w17a ghi rõ chiến thuật dạng 3 + trỏ đúng mục luyện Yonsei dạng 3 (SUA 07/12 v286: video cu chua de that da cam; w17b moi la video luyen Yonsei dang 3 that)",
  w17a && w17a.note.indexOf("chiến thuật dạng 3 (câu 9–12)") >= 0 &&
  w17a.note.indexOf("Luyện nghe TOPIK II Yonsei dạng 3 (câu 9–12)") >= 0 &&
  byKey["tp-w17b"] && byKey["tp-w17b"].title.indexOf("YONSEI DẠNG 3") >= 0);
check("D7 dạng 3 Yonsei ĐÃ CÓ video luyện thật ở tp-w17b, không còn ghi 'đang chuẩn bị' (SUA 07/12 v286: w17b moi la video luyen Yonsei dang 3 that; '8 đề' = 0 lan trong content-new.js)",
  w17b && w17b.title.indexOf("YONSEI DẠNG 3") >= 0 && (w17b.note || "").indexOf("đang được chuẩn bị") < 0 &&
  [w10a, w10b, w10c, w17a, w17b].every(function (v) { return v && (v.note || "").indexOf("8 đề") < 0; }));
check("D8 tp-w17b ghi rõ luyện nghe dạng 3 (câu 9–12) theo giáo trình Yonsei, không chữa đề thi thật (SUA 07/12 v286: video cu chua de that da cam — thay bang video luyen Yonsei dang 3)",
  w17b && w17b.note.indexOf("dạng 3 (câu 9–12)") >= 0 && w17b.note.indexOf("theo giáo trình Yonsei") >= 0 && w17b.note.indexOf("không chữa đề thi thật") >= 0);
check("D9 KHÔNG chỗ nào ghi như thể drill đã có (không có 'đã có video' / 'xem video drill')",
  !VN.some(function (v) { return (v.note || "").indexOf("đã có video") >= 0 || (v.note || "").indexOf("xem video drill") >= 0; }));

/* ---- E. 3 mục giữ nguyên: đúng video cũ + channel tp-w11 đã sửa + ghi chú chuẩn bị ---- */
check("E1 tp-w1 giữ video SDwXsjkCqvM + ghi chú chuẩn bị",
  byKey["tp-w1"] && byKey["tp-w1"].id === "SDwXsjkCqvM" && byKey["tp-w1"].note.indexOf("Bản dạy bằng tiếng Việt đang được chuẩn bị (video tự quay), chưa có") >= 0, JSON.stringify(byKey["tp-w1"]));
check("E2 tp-w2 giữ video dE3EN9K78Q8 + ghi chú chuẩn bị (34 phần)",
  byKey["tp-w2"] && byKey["tp-w2"].id === "dE3EN9K78Q8" && byKey["tp-w2"].note.indexOf("Bản dạy bằng tiếng Việt đang được chuẩn bị (video tự quay, 34 phần), chưa có") >= 0, JSON.stringify(byKey["tp-w2"]));
check("E3 tp-w11 giữ video zaX-UNYyEXg, channel đã sửa Vanavita[숲의숨결], không còn LAOAGIT",
  byKey["tp-w11"] && byKey["tp-w11"].id === "zaX-UNYyEXg" && byKey["tp-w11"].channel === "Vanavita[숲의숨결]" && byKey["tp-w11"].note.indexOf("Bản dạy bằng tiếng Việt đang được chuẩn bị (video tự quay), chưa có") >= 0, JSON.stringify(byKey["tp-w11"]));
check("E4 'LAOAGIT' không còn trong content-new.js", contentNewSrc.indexOf("LAOAGIT") < 0);

/* ---- F. Render thật: khối Video mới TP hiện 19 khung chờ + tiêu đề/ghi chú mới ---- */
const w1 = loadWindow();
w1.eval("state.track = 'tp'; state.trackChosen = true; saveState();");
w1.eval("go('practice')");
w1.eval("if (typeof practiceEntFlush === 'function') practiceEntFlush();");
/* SUA 13/12 v300 N4 (sua 14/12: the Video moi TP #videoNewCardtp o cum G3, khong phai G5 — index.html:39347 put(G3, el); do bang probe /tmp/probe_v271b.js: flush xong mo G3 thi card hien, 19 .vid-lazy, 0 iframe). */
(function () { var c = w1.document.querySelector('#app details.g1-cluster[data-g6="G3"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w1.Event("toggle")); } })();
const card = q(w1, "#videoNewCardtp");
check("F1 khối Video mới TP tồn tại + tiêu đề '21 video dạy'; SUA 19/12 v308 A5: 19->21", !!card && txt(w1, "#videoNewCardtp").indexOf("21 video dạy") >= 0, txt(w1, "#videoNewCardtp").slice(0, 120));
check("F2 khối TP có 22 khung chờ video dạy; SUA 19/12 v308 A5: 19->21 (0 iframe lazy); SUA 26/12 v319: 21->22 do tp-w3 nay có 2 video con (3H4xg_0nPQ4 + VL5KW1WO0uM) nên thêm 1 khung lazy", !!card && card.querySelectorAll("iframe").length === 0 && card.querySelectorAll(".vid-lazy").length === 22,
  card ? ("iframe=" + card.querySelectorAll("iframe").length + " lazy=" + card.querySelectorAll(".vid-lazy").length) : "thiếu card");
const cardTxt = card ? card.textContent : "";
check("F3 render hiện 3 tiêu đề video dạy mới (SUA 07/12 v286: video cu chua de that da cam — tieu de moi dang 2/cau 21-22/cau 49-50)", cardTxt.indexOf("Nghe TOPIK II Câu 4-8 (Dạng 2)") >= 0 && cardTxt.indexOf("Bí Kíp Nghe TOPIK II Câu 21-22") >= 0 && cardTxt.indexOf("[CÁCH LÀM BÀI NGHE TOPIK II] Câu 49-50") >= 0);
check("F4 render KHÔNG còn ghi chú drill dạng 10/dạng 5 'đang chuẩn bị, chưa có' (SUA 07/12 v286: drill cu da bo cung video cu chua de that)", cardTxt.indexOf("dạng 10 qua 12 đề chính thức đang được chuẩn bị") < 0 && cardTxt.indexOf("dạng 5 theo sách Yonsei đang được chuẩn bị") < 0);
check("F5 render hiện kênh Vanavita[숲의숨결] + không còn LAOAGIT", cardTxt.indexOf("Vanavita[숲의숨결]") >= 0 && cardTxt.indexOf("LAOAGIT") < 0);
check("F6 render không còn tiêu đề cũ kỳ 99 / dạng #3 / Dạng 5 Yonsei / ', 12 đề chính thức'",
  cardTxt.indexOf("kỳ 99") < 0 && cardTxt.indexOf("theo dạng #3") < 0 && cardTxt.indexOf("Dạng 5: Câu 17~20") < 0 && cardTxt.indexOf(", 12 đề chính thức") < 0);

console.log("TOTAL: " + (pass + fail) + " PASS: " + pass + " FAIL: " + fail);
if (fail) { console.log("FAILURES: " + failures.join(" | ")); process.exit(1); }
