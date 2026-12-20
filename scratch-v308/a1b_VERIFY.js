// a1b_VERIFY.js — Kiểm chứng patch A1b (Đợt A(1) v308) TRÊN BẢN SAO /tmp.
// Chạy: node ~/workspace/ielts-rebuild/scratch-v308/a1b_VERIFY.js
// Không sửa cây nháp: copy index.html + content-new.js sang /tmp, áp patch
// lên bản sao bằng đúng chuỗi neo trong a1b_APPLY.md, rồi nạp bằng jsdom
// (mẫu scratch-audit-du-dung/tp_probe4.js) và render thử các bài y0/y16/y18.
const fs = require("fs");
const { execSync } = require("child_process");
const { JSDOM } = require("/tmp/a1b-jsdom/node_modules/jsdom");
const BASE = "/home/hatch/workspace/ielts-rebuild";
const SCR = BASE + "/scratch-v308";
const TMP = "/tmp/a1b-verify";
const fail = [];
const ok = (c, msg) => { (c ? console.log("  OK  " + msg) : (fail.push(msg), console.log("  FAIL " + msg))); };

// ---------- 1. Đọc patch + kiểm cú pháp ----------
const dataSrc = fs.readFileSync(SCR + "/a1b_tp_strat_data.js", "utf8");
const idxSrc = fs.readFileSync(SCR + "/a1b_tp_strat_index.js", "utf8");
try { new Function(dataSrc + "\nreturn TP_STRAT;")(); ok(true, "data: cú pháp JS hợp lệ"); }
catch (e) { ok(false, "data: cú pháp JS lỗi: " + e.message); }
var FORBIDDEN = new RegExp("Wav" + "2Vec2");
ok(!FORBIDDEN.test(dataSrc + idxSrc), "không có chuỗi cấm (model chấm âm vị)");
ok(!new RegExp("Wav" + "2Vec2", "i").test(dataSrc), "data: không có chuỗi cấm (không phân biệt hoa thường)");

// ---------- 2. Nạp dữ liệu độc lập, kiểm hình dạng ----------
const TP_STRAT = new Function(dataSrc + "\nreturn TP_STRAT;")();
ok(Array.isArray(TP_STRAT) && TP_STRAT.length === 19, "TP_STRAT = 19 bài (nhận " + TP_STRAT.length + ")");
ok(TP_STRAT.filter(s => s.skill === "listen").length === 18, "18 bài Nghe");
ok(TP_STRAT.filter(s => s.skill === "read").length === 1, "1 bài Đọc");
let nQuiz = 0;
TP_STRAT.forEach((s, i) => {
  const pre = "y" + i + " [" + s.name + "]";
  ok(s.level === "TOPIK II", pre + " level = TOPIK II");
  ok(s.skill === "listen" || s.skill === "read", pre + " skill = listen/read");
  ok(/^Câu /.test(s.range), pre + " range bắt đầu bằng 'Câu '");
  ["explain", "rule", "tips"].forEach(f =>
    ok(typeof s[f] === "string" && s[f].length >= 20, pre + " có trường " + f + " đủ dài"));
  ok(typeof s.name === "string" && s.name.length >= 10, pre + " có name");
  ok(Array.isArray(s.examples) && s.examples.length >= 1, pre + " có ≥1 ví dụ");
  (s.examples || []).forEach((e, j) => {
    ok(typeof e.t === "string" && e.t.length > 5 && typeof e.s === "string" && /[가-힣]/.test(e.s), pre + " ví dụ " + j + " có t + s tiếng Hàn");
  });
  ok(Array.isArray(s.quiz) && s.quiz.length === 3, pre + " có đúng 3 câu quiz");
  (s.quiz || []).forEach((q, j) => {
    nQuiz++;
    ok(typeof q.q === "string" && q.q.length > 5, pre + " quiz " + j + " có câu hỏi");
    ok(Array.isArray(q.o) && q.o.length >= 3 && q.o.length <= 4, pre + " quiz " + j + " có 3–4 lựa chọn");
    ok(Number.isInteger(q.a) && q.a >= 0 && q.a < (q.o || []).length, pre + " quiz " + j + " đáp án a hợp lệ");
    ok(typeof q.why === "string" && q.why.length >= 10, pre + " quiz " + j + " có giải thích why");
  });
});
console.log("  INFO tổng số câu quiz: " + nQuiz + " (kỳ vọng 57 = 19×3)");
ok(nQuiz === 57, "tổng 57 câu quiz");

// ---------- 3. Phủ 50 câu Nghe: 15 dạng trong map bao đúng 1 lần mỗi số ----------
// Lấy 15 dòng map ở y0, trích các khoảng số câu, kiểm phủ 1–50 không trùng/thiếu.
function parseRanges(str) {
  const out = new Set();
  const m = str.match(/^Câu\s+([\d,\s–-]+)/);
  if (!m) return out;
  m[1].split(",").forEach(part => {
    part = part.trim(); if (!part) return;
    const r = part.match(/(\d+)\s*[–-]\s*(\d+)/);
    if (r) { for (let n = +r[1]; n <= +r[2]; n++) out.add(n); }
    else if (/^\d+$/.test(part)) out.add(+part);
  });
  return out;
}
const mapLines = TP_STRAT[0].map || [];
ok(mapLines.length === 15, "bài tổng quan có đúng 15 dòng bản đồ");
const covered = new Set();
mapLines.forEach(l => parseRanges(l).forEach(n => covered.add(n)));
const missing = []; for (let n = 1; n <= 50; n++) if (!covered.has(n)) missing.push(n);
ok(missing.length === 0, "15 dạng phủ hết câu 1–50 (thiếu: " + (missing.join(",") || "không") + ")");
let dup = 0; const seen = new Set();
mapLines.forEach(l => parseRanges(l).forEach(n => { if (seen.has(n)) dup++; seen.add(n); }));
ok(dup === 0, "không câu nào thuộc 2 dạng (" + dup + " trùng)");
// Đối chiếu: số câu trong range của từng bài dạng phải khớp dòng map tương ứng.
ok(TP_STRAT[16].range === "Câu 21–22" && TP_STRAT[17].range === "Câu 49–50", "bài sâu 21–22 / 49–50 đúng range");
ok(TP_STRAT[18].range === "Câu 9–12" && TP_STRAT[18].skill === "read", "bài Đọc 9–12 đúng range + skill");

// ---------- 4. Ví dụ tự soạn: không trùng script mock/bài Nghe/Đọc của web ----------
const cn = fs.readFileSync(BASE + "/content-new.js", "utf8");
const distinctive = [
  "김밥을 싸 갈게요", "열다섯 명입니다", "실례합니다. 우체국이 어디에 있어요",
  "오늘 밤 7시에 도서관에서 만나요", "박물관은 오전 10시에 엽니다",
  "자전거로 출근해요", "전자책은 바쁜 현대인에게", "서울대학교에서 한국 문학을",
  "마을 사람들은 함께 나무를 심고", "조금 전에 끝났어요",
  "충분한 수면은 학습의 기본 조건입니다", "일 년에 두 번 꽃이 피고",
  "온라인 수업은 집중하기 어려워요", "매일 30분씩 책을 읽으려고",
  "우체국은 일요일에 쉽니다", "이 규정에 반대합니다"
];
distinctive.forEach(p => ok(!cn.includes(p), "ví dụ tự soạn, không trùng mock: '" + p + "'"));

// ---------- 5. Neo index.html tồn tại đúng 1 lần (chưa áp patch) ----------
const html = fs.readFileSync(BASE + "/index.html", "utf8");
const anchors = [
  'if (k === "o") { var ro = (typeof TP_ROLE !== "undefined") ? TP_ROLE[n] : null; return ro ? { kind: "role", title: "Nhập vai: " + ro.title, ref: n } : null; }',
  'if (m.kind === "sandhi") { pronPreload("tp");',
  // SỬA 3b: dòng "Thi thử" xuất hiện 2 lần trong file (cả cụm TC) nên neo
  // phải lấy 2 dòng (dòng sau là dòng riêng của TP) mới duy nhất.
  'else if (h3.indexOf("Thi thử") === 0) put(G4, el);\n      else if (el.querySelector("#tpPracticeEntryBtn")) put(G4, el);'
];
anchors.forEach((a, i) => {
  const n = html.split(a).length - 1;
  ok(n === 1, "neo index SỬA " + (i + 1) + " xuất hiện đúng 1 lần (nhận " + n + ")");
});
const secAnchor = "/* v290 W2 S2-A6: them 4 thi thu TOPIK II Cap 3–6 (m1–m4, da co trong kho +";
ok(html.includes(secAnchor), "neo mục Thi thử (SỬA 3a) tồn tại");

// ---------- 6. Áp patch lên BẢN SAO /tmp rồi render thật bằng jsdom ----------
execSync("rm -rf " + TMP + " && mkdir -p " + TMP);
let html2 = html;
let cn2 = cn;
// 6a. data: chèn sau dòng push TP_MOCK_R
const dataAnchor = "TP_MOCK_R.push.apply(TP_MOCK_R, TP_MOCK_R_EXPAND);";
ok(cn2.split(dataAnchor).length - 1 === 1, "neo data trong content-new.js đúng 1 lần");
cn2 = cn2.replace(dataAnchor, dataAnchor + "\n" + dataSrc);
// 6b. SỬA 1
html2 = html2.replace(anchors[0], anchors[0] +
  '\n  /* v308 A1b: buoc chien thuat thi TOPIK II "y0".."y18" — du lieu TP_STRAT (content-new.js). Khong nam trong TP_STAGES (bai tham khao, mo tu trang Luyen tap, nhu nut thi thu m0-m4 co san duong vao rieng). */\n  if (k === "y") { var ys = (typeof TP_STRAT !== "undefined") ? TP_STRAT[n] : null; return ys ? { kind: "strat", title: "Chiến thuật: " + ys.name, ref: n } : null; }');
// 6c. SỬA 2 — trích khối code trong comment /* ... */ của file patch
const m2 = idxSrc.match(/\/\*\n  if \(m\.kind === "strat"\) \{[\s\S]*?return;\n  \}\n\*\//);
ok(!!m2, "trích được khối SỬA 2 từ file patch");
const stripComment = s => s.replace(/^\/\*\n/, "").replace(/\*\/\n?$/, "");
if (m2) html2 = html2.replace(anchors[1], stripComment(m2[0]) + anchors[1]);
// 6d. SỬA 3a
const m3 = idxSrc.match(/\/\*\n  html \+= '<section class="card" id="tpStratSec">[\s\S]*?\*\/\n/);
ok(!!m3, "trích được khối SỬA 3a từ file patch");
if (m3) html2 = html2.replace(secAnchor, stripComment(m3[0]) + secAnchor);
// 6e. SỬA 3b
html2 = html2.replace(anchors[2],
  'else if (h3.indexOf("Thi thử") === 0) put(G4, el);\n      else if (id === "tpStratSec") put(G4, el); /* v308 A1b: Chien thuat thi TOPIK II vao G4 cung Thi thu (hoc chien thuat truoc khi thi thu). */\n      else if (el.querySelector("#tpPracticeEntryBtn")) put(G4, el);');
fs.writeFileSync(TMP + "/index.html", html2);
fs.writeFileSync(TMP + "/content-new.js", cn2);
ok(!html2.includes("TP_STRAT") === false, "bản sao index.html đã có TP_STRAT");
ok(cn2.includes("var TP_STRAT = ["), "bản sao content-new.js đã có TP_STRAT");

// 6f. Nạp bản sao bằng jsdom như probe thật
const dom = new JSDOM(html2, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
const cfg = fs.readFileSync(BASE + "/config.js", "utf8");
const con = fs.readFileSync(BASE + "/content.js", "utf8");
const inl = []; const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(html2))) inl.push(mm[1]);
try {
  w.eval(cfg + "\n" + con + "\n" + cn2 + "\n" + inl.join("\n"));
  ok(true, "jsdom: nạp config+content+content-new(+patch)+inline không lỗi");
} catch (e) { ok(false, "jsdom: lỗi khi nạp: " + (e && e.message)); }
const E = s => w.eval(s);
try {
  ok(E("typeof TP_STRAT !== 'undefined' && TP_STRAT.length") === 19, "runtime: TP_STRAT.length = 19");
  ok(E("tpStepMeta('y0').kind") === "strat" && E("tpStepMeta('y18').kind") === "strat", "runtime: tpStepMeta y0/y18 → kind strat");
  ok(E("tpStepMeta('y18').title").indexOf("Đọc TOPIK II dạng 9") >= 0, "runtime: y18 là bài Đọc 9–12");
  ok(E("tpStepMeta('y99')") === null, "runtime: y99 ngoài phạm vi → null");
  // Render thử y0 (tổng quan): phải có bản đồ 15 dòng + rule + tips ĐÓNG mặc định
  w.eval("tpOpenStep('y0', 'practice')");
  const app0 = w.document.getElementById("app").innerHTML;
  ok(app0.includes("Bản đồ 15 dạng"), "render y0: có 'Bản đồ 15 dạng'");
  ok((app0.match(/<li>/g) || []).length === 15, "render y0: đúng 15 <li> bản đồ (nhận " + ((app0.match(/<li>/g) || []).length) + ")");
  ok(app0.includes("Cách làm:"), "render y0: có 'Cách làm:'");
  ok(app0.includes("Xem mẹo + từ khóa + bẫy thường gặp"), "render y0: có details mẹo+bẫy");
  ok(!/<details class="rule-more"[^>]*\bopen\b/.test(app0), "render y0: details mẹo+bẫy ĐÓNG mặc định (QT-34)");
  ok(app0.includes('id="tpStratStart"'), "render y0: có nút 'Vào luyện tập'");
  // Bấm "Vào luyện tập" → hiện 3 câu quiz
  w.document.getElementById("tpStratStart").click();
  const appQ = w.document.getElementById("app").innerHTML;
  ok((appQ.match(/class="qblock tpq"/g) || []).length === 3, "render y0 quiz: đúng 3 câu (nhận " + ((appQ.match(/class="qblock tpq"/g) || []).length) + ")");
  ok(appQ.includes('id="tpFinishBtn"'), "render y0 quiz: có nút Xong bài");
  // Render thử y16 (21–22) và y18 (Đọc 9–12)
  w.eval("tpOpenStep('y16', 'practice')");
  const app16 = w.document.getElementById("app").innerHTML;
  ok(app16.includes("Câu 21–22") && app16.includes("오프라인 수업을 선택할 거예요"), "render y16: đúng bài 21–22 + ví dụ");
  w.eval("tpOpenStep('y18', 'practice')");
  const app18 = w.document.getElementById("app").innerHTML;
  ok(app18.includes("Câu 9–12") && app18.includes("우체국은 일요일에 쉽니다"), "render y18: đúng bài Đọc 9–12 + ví dụ");
  ok(app18.includes("TOPIK · CHIẾN THUẬT THI · ĐỌC"), "render y18: eyebrow ĐỌC");
  // Trang Luyện tập TP: các cụm G1–G6 ĐÓNG nên nội dung bị "park" vào
  // practiceLazyParked (practiceLazyParkClusters) — kiểm trong kho park,
  // rồi mở G4 để kiểm đường khôi phục (như người học bấm mở cụm).
  w.eval("viewPracticeTp(document.getElementById('app'))");
  const parkedG4 = w.eval("practiceLazyParked['tp:G4'] ? practiceLazyParked['tp:G4'].querySelectorAll('[data-tpstep^=\"y\"]').length : -1");
  ok(parkedG4 === 19, "Luyện tập TP: đủ 19 nút chiến thuật trong G4 đã park (nhận " + parkedG4 + ")");
  ok(w.eval("practiceLazyParked['tp:G4'] && practiceLazyParked['tp:G4'].querySelector('#tpStratSec') ? true : false"), "Luyện tập TP: #tpStratSec nằm trong G4 đã park");
  const restored = w.eval("(function(){var c=document.querySelector('[data-g6=\"G4\"]'); if(!c) return 'no-G4'; c.open=true; c.dispatchEvent(new Event('toggle')); return document.getElementById('tpStratSec') ? 'restored' : 'missing';})()");
  ok(restored === "restored", "Luyện tập TP: mở cụm G4 khôi phục được #tpStratSec (nhận " + restored + ")");
} catch (e) { ok(false, "jsdom render lỗi: " + (e && e.stack || e)); }

console.log("\n" + (fail.length ? "KẾT LUẬN: " + fail.length + " FAIL — " + fail.join(" | ") : "KẾT LUẬN: TẤT CẢ KIỂM TRA ĐẠT"));
process.exit(fail.length ? 1 : 0);
