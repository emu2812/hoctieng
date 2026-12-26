/* Test v272 — Nghe mock TOPIK II (TP_MOCK2_L) viết lại theo đúng dạng đề thật PBT 50 câu.
   NGUỒN DẠNG: 2 nguồn thứ cấp khớp nhau (topiklab Listening map + topiknepal) —
   chưa đối chiếu đề thật topik.go.kr / văn bản NIIED gốc.
   - Q1-3 tranh/biểu đồ (ghi chú trung thực như mock I Q15-16); Q4-8 câu nói tiếp theo;
     Q9-12 hành động tiếp theo của người phụ nữ; Q13-16 câu đúng với nội dung;
     Q17-20 ý chính của người đàn ông; Q21-50: 15 đoạn x 2 câu, script dùng chung.
   - LƯU Ý cấu trúc dữ liệu: literal TP_MOCK2_L = 25 mục (Q1-25), TP_MOCK3_L = 25 mục
     (Q26-50), runtime push.apply gộp thành 50. Test kiểm runtime (sau rot) + literal.
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v272_tp_mock2_L.js [duong-dan-content-new.js]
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
let pass = 0, fail = 0; const failures = [];
function check(name, cond, extra) {
  if (cond) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + String(extra).slice(0, 300) : "")); }
}

const w0 = loadWindow();
const L = w0.eval("TP_MOCK2_L");
const M3 = w0.eval("TP_MOCK3_L");
const noWs = (s) => (s || "").replace(/\s/g, "").length;
const hasHangul = (s) => /[가-힣]/.test(s || "");
const hasViDiac = (s) => /[àáảãạăắằẳẵặâấầẩẫậèéẻẽẹêếềểễệìíỉĩịòóỏõọôốồổỗộơớờởỡợùúủũụưứừửữựỳýỷỹỵđ]/i.test(s || "");
const PIC_NOTE = "(Đề thật dùng tranh thật; ở đây mô tả tranh bằng lời.)";
const CHART_NOTE = "(Đề thật dùng biểu đồ thật — đề thi TOPIK II kỳ 60.)"; /* SUA 26/12: Q3 dung bieu do that de thi TOPIK II ky 60 (anh assets/topik/mock2-l3-chart-60th.webp); truoc do v284-05b Q3 tranh thoi tiet -> cau bieu do tu soan */

/* ---- A. Số lượng: runtime 50 = literal 25 + 25 ---- */
check("A1 runtime TP_MOCK2_L = 50 câu", L.length === 50, "n=" + L.length);
check("A2 literal TP_MOCK3_L còn 25 mục (Q26-50)", M3.length === 25, "n=" + M3.length);
check("A3 TP_MOCK2_R = 50 (SUA 02/12 v272 R: Doc 52->50) + TP_MOCK2_W không đổi (4)",
  w0.eval("TP_MOCK2_R.length") === 50 && w0.eval("TP_MOCK2_W.length") === 4,
  "R=" + w0.eval("TP_MOCK2_R.length") + " W=" + w0.eval("TP_MOCK2_W.length"));

/* ---- B. Shape từng mục ---- */
check("B1 50/50 đủ q + script không rỗng + 4 phương án + a hợp lệ + why có tiếng Việt",
  L.every(function (q) {
    return q.q && q.script && Array.isArray(q.o) && q.o.length === 4 &&
      q.a >= 0 && q.a < 4 && q.why && hasViDiac(q.why);
  }));
check("B2 50/50 phương án phân biệt (không trùng nhau trong cùng câu)",
  L.every(function (q) { return new Set(q.o).size === 4; }));
check("B3 50/50 script có nhãn người nói (여자:/남자:/의사:/환자:)",
  L.every(function (q) { return /여자:|남자:|의사:|환자:/.test(q.script); }));

/* ---- C. q/o bằng tiếng Hàn (trừ ghi chú tranh Q1-3); không còn câu hỏi/phương án tiếng Việt ---- */
check("C1 Q1-2 q đúng stem tranh + Q3 stem bieu do + ghi chú trung thực (SUA 05/12 v284: v284-05b Q3 tranh thoi tiet -> cau bieu do)",
  L.slice(0, 2).every(function (q) {
    return q.q === "다음을 듣고 알맞은 그림을 고르십시오. " + PIC_NOTE;
  }) && L[2].q === "다음을 듣고 알맞은 도표를 고르십시오. " + CHART_NOTE);
check("C2 Q4-8 q đúng stem câu nói tiếp theo",
  L.slice(3, 8).every(function (q) { return q.q === "다음 대화를 듣고 이어질 말로 가장 알맞은 것을 고르십시오."; }));
check("C3 Q9-12 q đúng stem hành động tiếp theo của người phụ nữ",
  L.slice(8, 12).every(function (q) { return q.q === "다음을 듣고 여자가 이어서 할 행동으로 알맞은 것을 고르십시오."; }));
check("C4 Q13-16 q đúng stem câu đúng với nội dung",
  L.slice(12, 16).every(function (q) { return q.q === "다음을 듣고 내용과 같은 것을 고르십시오."; }));
check("C5 Q17-20 q đúng stem ý chính của người đàn ông",
  L.slice(16, 20).every(function (q) { return q.q === "다음을 듣고 남자가 하고자 하는 말로 가장 알맞은 것을 고르십시오."; }));
check("C6 Q1-20: q/o toàn tiếng Hàn (không chữ Latin ngoài ghi chú tranh/bieu do) (SUA 05/12 v284: Q3 ghi chu bieu do)",
  L.slice(0, 20).every(function (q) {
    const qq = q.q.replace(PIC_NOTE, "").replace(CHART_NOTE, "");
    return hasHangul(qq) && !/[a-zA-Z]/.test(qq) &&
      q.o.every(function (o) { return hasHangul(o) && !/[a-zA-Z]/.test(o); });
  }));
check("C7 Q21-50: q là stem tiếng Hàn (ý chính/chủ đề/ý người nói/câu đúng), o toàn tiếng Hàn",
  L.slice(20).every(function (q) {
    return hasHangul(q.q) && !/[a-zA-Z]/.test(q.q) &&
      q.o.every(function (o) { return hasHangul(o) && !/[a-zA-Z]/.test(o); });
  }));
check("C8 Q21-50: câu đầu mỗi cặp là ý chính/chủ đề/ý người nói, câu sau là câu đúng với nội dung",
  (function () {
    for (let p = 0; p < 15; p++) {
      const first = L[20 + p * 2].q, second = L[21 + p * 2].q;
      const firstOK = /중심 내용|주제|하고자 하는 말/.test(first);
      const secondOK = second === "들은 내용과 같은 것을 고르십시오.";
      if (!firstOK || !secondOK) return false;
    }
    return true;
  })(),
  "vd cặp 1: " + L[20].q + " / " + L[21].q);

/* ---- D. Độ dài script theo khối (không tính khoảng trắng, chuẩn TOPIK) ---- */
/* SUA v272-fix1: Q9-10 keo dai len 110-145 (chuan khoi Q9-12) nen D1 chi con Q1-8;
   them D1b khoa Q9-12 o 110-145. */
check("D1 Q1-8 script 40-60 chữ, tru Q3 bieu do that ky 60 100-120 chu (SUA 26/12: Q3 de that ky 60, script 110 chu; SUA 05/12 v284: v284-05b Q3 script 72 chu do neu 3 con so + so sanh; SUA v272-fix1: Q9-10 chuyen sang khoi 110-145)", L.slice(0, 8).every(function (q, i) { const n = noWs(q.script); return i === 2 ? (n >= 100 && n <= 120) : (n >= 40 && n <= 60); }),
  JSON.stringify(L.slice(0, 8).map(function (q) { return noWs(q.script); })));
check("D1b Q9-12 script 110-145 chữ (SUA v272-fix1)", L.slice(8, 12).every(function (q) { const n = noWs(q.script); return n >= 110 && n <= 145; }),
  JSON.stringify(L.slice(8, 12).map(function (q) { return noWs(q.script); })));
check("D2 Q11-20 script 110-145 chữ", L.slice(10, 20).every(function (q) { const n = noWs(q.script); return n >= 110 && n <= 145; }),
  JSON.stringify(L.slice(10, 20).map(function (q) { return noWs(q.script); })));
check("D3 Q21-50 script 160-315 chữ", L.slice(20).every(function (q) { const n = noWs(q.script); return n >= 160 && n <= 315; }),
  JSON.stringify(L.slice(20).map(function (q) { return noWs(q.script); })));

/* ---- E. Q21-50: đúng 15 script dùng chung, mỗi script đúng 2 câu, cặp kề nhau ---- */
check("E1 đúng 15 script riêng cho Q21-50", new Set(L.slice(20).map(function (q) { return q.script; })).size === 15);
check("E2 mỗi script xuất hiện đúng 2 lần, là 2 câu kề nhau (21-22, 23-24, ..., 49-50)",
  (function () {
    for (let p = 0; p < 15; p++) {
      if (L[20 + p * 2].script !== L[21 + p * 2].script) return false;
    }
    const counts = {};
    L.slice(20).forEach(function (q) { counts[q.script] = (counts[q.script] || 0) + 1; });
    return Object.keys(counts).every(function (k) { return counts[k] === 2; });
  })());
check("E3 Q1-20 không có script dùng chung (mỗi câu 1 audio riêng)",
  new Set(L.slice(0, 20).map(function (q) { return q.script; })).size === 20);

/* ---- F. Không còn nội dung cũ (toàn bộ là hội thoại ngắn + hỏi chi tiết bằng tiếng Việt) ---- */
check("F1 không còn câu hỏi cũ bằng tiếng Việt trong TP_MOCK2_L",
  !L.some(function (q) { return /Hai người|Người đàn ông|Người phụ nữ|Tiền thuê|bưu kiện/.test(q.q); }),
  L.filter(function (q) { return /Hai người|Người đàn ông|Người phụ nữ/.test(q.q); }).map(function (q) { return q.q; }).join(" | ").slice(0, 200));
check("F2 không còn script cũ (vd '8시에 출발하면 돼요')",
  !L.some(function (q) { return q.script.indexOf("8시에 출발하면 돼요") >= 0; }));

/* ---- G. Mở thi thử TOPIK II qua jsdom: nạp đủ 50 câu Nghe, mỗi câu 1 nút Nghe ---- */
const w1 = loadWindow();
w1.eval("tpOpenMock2('practice')");
w1.eval("document.getElementById('tpMock2Start').click()");
const listenBtns = w1.document.querySelectorAll(".tpmock2listen");
const qblocks = w1.document.querySelectorAll(".tpq[data-qi^='L']");
check("G1 màn thi thử render đủ 50 nút Nghe", listenBtns.length === 50, "n=" + listenBtns.length);
check("G2 màn thi thử render đủ 50 khối câu Nghe (L0-L49)", qblocks.length === 50, "n=" + qblocks.length);
check("G3 nút Nghe i=20 và i=21 trỏ cùng script (cặp Q21-22 phát chung 1 audio)",
  listenBtns.length === 50 && w1.eval("TP_MOCK2_L[20].script") === w1.eval("TP_MOCK2_L[21].script"));
check("G4 tiêu đề phần Nghe ghi đúng 50 câu",
  (w1.document.querySelector("#tpMock2Body") || { textContent: "" }).textContent.indexOf("Phần Nghe (50 câu)") >= 0);
check("G5 đồng hồ buổi 1 vẫn 110 phút (không đổi theo v-mock §15)",
  (w1.document.querySelector("#tpMock2Body") || { textContent: "" }).textContent.indexOf("110:00") >= 0);

/* ---- J. Pin v272-fix1 (loi chan 1): why KHONG tham chieu so phuong an ----
   Lua chon bi xoay 2 lan luc nap/hien thi nen "phuong an 1" trong why la tham
   chieu lac/sai; why chi duoc noi "dap an nay" hoac neu thang noi dung. */
check("J1 (PIN fix1) khong why nao cua TP_MOCK2_L chua 'phương án'",
  L.every(function (q) { return q.why.indexOf("phương án") < 0; }),
  L.map(function (q, i) { return q.why.indexOf("phương án") >= 0 ? ("L" + (i + 1)) : ""; }).filter(Boolean).join(","));
check("J2 (PIN fix1) khong why nao chua 'phương án 1/2/3/4'",
  L.every(function (q) { return /phương án [0-9]/.test(q.why) === false; }));

try { w1.eval("if (typeof tpMockTimer !== 'undefined' && tpMockTimer) { clearInterval(tpMockTimer); }"); } catch (e) {}
console.log("TOTAL: " + (pass + fail) + " PASS: " + pass + " FAIL: " + fail);
if (fail) { console.log("FAILURES: " + failures.join(" | ")); process.exit(1); }
process.exit(0);
