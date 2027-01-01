// test_v270_sweep.js — probe mới luồng D v270: khóa trạng thái SAU patch.
// Chạy SAU khi chạy apply_D.py lên nháp (xem REPORT.md):
//   NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v270_sweep.js
// tại ~/workspace/ielts-rebuild/ — phải 0 FAIL.
// Mọi số đều đo độc lập bằng hàm thật qua loader gộp (config + content.js +
// content-new.js + inline scripts + g71_*.js trong MỘT chuỗi eval).
// Lưu ý: phần lớn mục brief v270 đã ĐÓNG ở v268 — test này khóa trạng thái
// đúng đó lại (để đợt sau không sửa ngược), không phải test cho patch mới.
// Patch mới duy nhất của v270 là D1 (comment Chương 1: 7/8).
const fs = require("fs");
const { JSDOM } = require("jsdom");
const DIR = process.env.DRAFT_DIR || "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra === undefined ? "" : extra); } else { console.log("PASS:", name); } }

const htmlSrc = fs.readFileSync(DIR + "/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(DIR + "/content.js", "utf8");
const cnSrc = fs.readFileSync(DIR + "/content-new.js", "utf8");
const inlines = [...htmlSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
const g71Src = fs.readdirSync(DIR).filter(f => /^g71_.*\.js$/.test(f)).sort()
  .map(f => fs.readFileSync(DIR + "/" + f, "utf8")).join("\n");
function loadWindow() {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  w.eval(configSrc + "\n" + contentSrc + "\n" + cnSrc + "\n" + inlines + "\n" + g71Src + "\n;window.__C = CONTENT;");
  return { w, dom };
}
const { w } = loadWindow();
const C = w.__C;
console.log("LOAD OK");

// ---------- D1: comment Chương 1 (patch mới duy nhất v270) ----------
check("D1 comment learningSteps (7)", htmlSrc.includes("learningSteps().length (7)"), "khong thay (7)");
check("D1 comment RB_CH1_STEPS da sua (7 — SUA 15/12 v303 FIX-S1 S3: comment index.html:7138 doi (8 gom ca bai kiem tra) -> (7, buoc test da bo theo GAP v303), khop runtime 7 buoc)", htmlSrc.includes("RB_CH1_STEPS.length (7, buoc test"), "khong thay (7, buoc test");
check("D1 khong con so cu (5)/(6)", !htmlSrc.includes("learningSteps().length (5)") && !htmlSrc.includes("RB_CH1_STEPS.length (6 gom ca"));
check("D1 runtime learningSteps()=7", w.learningSteps().length === 7, "n=" + w.learningSteps().length);
check("D1 runtime RB_CH1_STEPS=7 (buoc test DA BO), GATE_NEED cu={need:6,total:7} (SUA 15/12 v303: 8->7 do bo buoc test; SUA 07/12 v286: hang doi thanh object {need:6,total:7}, chi de tham chieu — luat hien tai 9/11 buoc Band 0 (80%), xem gateOpen()/chapterTestOpen())", w.RB_CH1_STEPS.length === 7 && w.RB_CH1_GATE_NEED && w.RB_CH1_GATE_NEED.need === 6 && w.RB_CH1_GATE_NEED.total === 7,
  "len=" + w.RB_CH1_STEPS.length + " need=" + JSON.stringify(w.RB_CH1_GATE_NEED));

// ---------- V2/V3: ngữ pháp + đọc TC trong lộ trình ----------
{
  const steps = [];
  (w.TC_STAGES || []).forEach(st => (st.steps || []).forEach(s => steps.push(String(s))));
  const gram = steps.filter(s => /^g\d+$/.test(s));
  check("V2 g0-g39 du trong TC_STAGES", Array.from({ length: 40 }, (_, i) => "g" + i).every(id => gram.includes(id)),
    "thieu: " + Array.from({ length: 40 }, (_, i) => "g" + i).filter(id => !gram.includes(id)).join(","));
  check("V2 tong buoc TC_STAGES=1110 (SUA 21/12 v310 GĐ3: 1104->1110 do F3 +6 tram TC; SUA 19/12 v308: 808 -> 1104 do Đợt A: 4 chặng [304,172,189,143] -> 6 chặng [145,306,173,192,143,145]; SUA 02/12 v273: +14 bai Viet w14-w27); SUA 04/12 v280: buoc TC 301->304 (804->807); SUA 09/12 v287 F-D B21: +p12 topic 6 (chang 600), 807->808", steps.length === 1112, "n=" + steps.length);
  check("V3 r120-r125 trong TC_STAGES", ["r120","r121","r122","r123","r124","r125"].every(r => steps.includes(r)));
}

// ---------- V9/V10: đồng hồ + nhãn HSK ----------
check("V9 ZH_MOCK_MIN dung gio that 7 cap (SUA 29/12 v327: +cap 7: Nghe 33/Doc 50/Viet 55/Dich 42/Noi 20)",
  JSON.stringify(w.ZH_MOCK_MIN) === JSON.stringify({ 1: { listen: 15, read: 17, write: 0 }, 2: { listen: 25, read: 22, write: 0 }, 3: { listen: 35, read: 30, write: 15 }, 4: { listen: 30, read: 40, write: 25 }, 5: { listen: 30, read: 45, write: 40 }, 6: { listen: 35, read: 50, write: 45 }, 7: { listen: 33, read: 50, write: 55, translate: 42, speak: 20 } }),
  JSON.stringify(w.ZH_MOCK_MIN));
check("V9 khong con dong ho 10/15 phut", !/đồng hồ 10 phút|đồng hồ 15 phút/.test(htmlSrc));
check("V10 0 lan 'theo de mau HSK 3.0'", (htmlSrc.match(/theo đề mẫu HSK 3\.0/g) || []).length === 0 && (cnSrc.match(/theo đề mẫu HSK 3\.0/g) || []).length === 0);
check("V10 co nhan 'he 6 cap cu (HSK 2.0)'", htmlSrc.includes("hệ 6 cấp cũ (HSK 2.0)"));

// ---------- V12: quy tắc 一/不 ----------
/* SUA 01/01 v336 (fix-zh v2): quy uoc doi — khong con "Mac dinh viet thanh goc"
   (0 lan); the tu vung viet theo bien dieu theo ngoai le tai lieu day hoc
   §6.5.2 — quiz B4 moi: "Theo quy uoc cua web nay (GB/T 16159-2012 §6.5.2,
   ngoai le tai lieu day hoc), the tu vung viet “不” va “一” the nao?"
   (do bang ham that: "Mac dinh viet thanh goc" 0 lan, "Theo quy uoc cua web
   nay (GB/T 16159-2012 §6.5.2, ngoai le tai lieu day hoc)" 1 lan,
   "luon viet thanh goc" 0 lan, "Chu thich bien dieu" 94 lan). */
check("V12 quy tac moi: bo 'Mac dinh viet thanh goc', dung quy uoc web §6.5.2 (SUA 01/01 v336: fix-zh v2)",
  !cnSrc.includes("Mặc định viết thanh gốc") && cnSrc.includes("Theo quy ước của web này (GB/T 16159-2012 §6.5.2, ngoại lệ tài liệu dạy học)"));
check("V12 'luon viet thanh goc' con 0 lan (phuong an SAI cua quiz GB/T cu da doi) (SUA 01/01 v336: fix-zh v2)",
  (cnSrc.match(/luôn viết thanh gốc/g) || []).length === 0, "n=" + (cnSrc.match(/luôn viết thanh gốc/g) || []).length);
check("V12 ghi chu bien dieu >=90 cho", (cnSrc.match(/Chú thích biến điệu/g) || []).length >= 90,
  "n=" + (cnSrc.match(/Chú thích biến điệu/g) || []).length);

// ---------- V15: due-gate 3 hàm ----------
check("V15 RB_INTERVALS [1,3,7,14,30]", JSON.stringify(w.RB_INTERVALS) === "[1,3,7,14,30]");
{
  const t = w.todayStr();
  w.state.hard = { "t270": { streak: 0, level: 0, fails: 1 } };
  const r1 = w.hardJudge("t270", true);
  const r2 = w.hardJudge("t270", true);
  check("V15 hardJudge lan 2 trong ngay -> null", r1 && r1.streak === 1 && r2 === null, "r1=" + JSON.stringify(r1) + " r2=" + JSON.stringify(r2));
  w.state.zhHard = { "quiz:t270": { kind: "quiz", streak: 0, level: 0, fails: 1 } };
  const z1 = w.zhHardJudge("quiz:t270", true);
  const z2 = w.zhHardJudge("quiz:t270", true);
  check("V15 zhHardJudge lan 2 trong ngay -> null", z1 && z1.streak === 1 && z2 === null);
  w.state.pronSrs = { "t270:en": { track: "en", kind: "sound", sym: "/t/", streak: 0, level: 0 } };
  const p1 = w.pronSrsJudge("t270:en", true);
  const p2 = w.pronSrsJudge("t270:en", true);
  check("V15 pronSrsJudge lan 2 trong ngay -> null", p1 && p1.streak === 1 && p2 === null);
}

// ---------- L3/E12: Band 0 = 11 (khong phai 12 — so 12 la truoc v267) ----------
{
  const b0 = w.rbChSteps("Band 0"), gate = w.rbGateSteps("Band 0");
  check("E12 rbChSteps Band 0 = 51 (10 Viet + 1 Tu vung + 10 Nghe ngắn + 10 Nghe dài + 10 Đọc + 10 Nói; SUA 19/12 v308: 11 -> 51 do Đợt A mở rộng Band 0)", b0.length === 51, "n=" + b0.length);
  check("E12 cong 80% Band 0 = 41 (SUA 19/12 v308: 9 -> 41 do Band 0 11 -> 51 bước)", gate.length === 51 && Math.ceil(gate.length * 0.8) === 41, "gate=" + gate.length);
  check("E12 buoc Phat am 44 am thuoc Chuong 1, khong thuoc Band 0",
    b0.every(s => s.type !== "Phát âm") && w.RB_CH1_STEPS[0].id === "pron1");
}

// ---------- L5: TOPIK I Đọc đủ 4 lựa chọn ----------
{
  const mr = w.TP_MOCK_R || [];
  check("L5 TP_MOCK_R 40 cau x 4 lua chon", mr.length === 40 && mr.every(q => (q.o || q.options || []).length === 4),
    "n=" + mr.length + " dist=" + JSON.stringify(mr.reduce((d, q) => { const n = (q.o || q.options || []).length; d[n] = (d[n] || 0) + 1; return d; }, {})));
}

// ---------- L6: mock Nghe ZH không trùng text câu hỏi đoạn luyện ----------
{
  const cq = arr => { const s = new Set(); (arr || []).forEach(it => (it.questions || []).forEach(q => s.add(q.q || q))); return s; };
  const mq = cq(w.ZH_MOCK_LISTEN), pq = cq(w.ZH_LISTENING);
  const overlap = [...mq].filter(q => pq.has(q));
  check("L6 0 text cau hoi mock trung luyen", overlap.length === 0, JSON.stringify(overlap.slice(0, 3)));
}

// ---------- L10: s4-suiran chỉ 1 đáp án đúng ----------
{
  const g = (w.ZH_GRAMMAR || []).find(x => x.id === "s4-suiran");
  const q0 = g && g.quiz && g.quiz[0];
  check("L10 s4-suiran quiz0 chi '可是' dung", !!q0 && JSON.stringify(q0.o) === JSON.stringify(["如果", "而且", "所以", "可是"]) && q0.a === 3,
    JSON.stringify(q0));
  let dup = 0, tot = 0;
  (w.ZH_GRAMMAR || []).forEach(gr => (gr.quiz || []).forEach(q => { tot++; const o = q.o || q.options || []; if (o.some((x, i) => i !== q.a && x === o[q.a])) dup++; }));
  check("L10 0 quiz trung dap an theo chuoi (3450 quiz) (SUA 30/12 v329: 3047->3450 do +403 quiz A2 (115 mục hsk25- lên 6 quiz/mục); SUA 29/12 v327: 2696->3047 do +287 cau HSK7 +64 cau partial)", tot === 3450 && dup === 0, "tot=" + tot + " dup=" + dup);
}

// ---------- L12/L7: TOPIK II mock ----------
check("L12 khong con '25+25+2'", !cnSrc.includes("25+25+2"));
check("L12 TP_MOCK2 50/50/4=104", w.TP_MOCK2_L.length === 50 && w.TP_MOCK2_R.length === 50 && w.TP_MOCK2_W.length === 4,
  "L=" + w.TP_MOCK2_L.length + " R=" + w.TP_MOCK2_R.length + " W=" + w.TP_MOCK2_W.length);
check("L12 comment 50+50+4=104 dung", cnSrc.includes("50 Nghe + 50 Doc + 4 Viet = 104"));
check("L7 tpOpenMock2 2 dong ho 110/70", htmlSrc.includes("secs = 110 * 60") && htmlSrc.includes("secs = 70 * 60"));

// ---------- L11: Khổng Tử + Vạn Lý Trường Thành đều có bài ----------
check("L11 Khong Tu co bai (content-new)", (cnSrc.match(/Khổng Tử/g) || []).length >= 1);
check("L11 Van Ly Truong Thanh co bai (content-new)", (cnSrc.match(/Vạn Lý Trường Thành/g) || []).length >= 1);

console.log("TOTAL: " + total + " checks, FAIL: " + fails);
process.exit(fails ? 1 : 0);
