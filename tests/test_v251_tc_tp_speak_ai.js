/* v251 TC/TP: AI cham sau bai Noi thi thu TOEIC/TOPIK (viec #14 v241).
   Kiem: A nhiem vu mo + nut ghi am mo dung cho, vang o readaloud TC, id khac
   speakExamRec, bam nut luu examOpen; B man ket thuc: khong transcript -> chi
   nhac ghi am; co transcript + khong VIP -> notice VIP + nut Yeu cau VIP,
   KHONG nut AI, KHONG goi fetch; co transcript + VIP -> co nut AI (nhan doi
   khi da co ket qua); C speakExamAiResultHTML du 4 tieu chi -> 4 dong Diem
   /100 + diem chung = trung binh, thieu dinh dang -> hien toan van + nhac
   cham lai; D prompt 2 ham AI khac nhau (TC: TOEIC/ETS, TP: TOPIK/patchim)
   va khac prompt IELTS; E text the TC/TP + speakSummaryHTML moi dung;
   KHONG assert cache.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v251_tc_tp_speak_ai.js
   tai ~/workspace/ielts-rebuild/ */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }
function makeFakeIDB() {
  const stores = {};
  function req(result) { const r = { result, onsuccess: null, onerror: null }; setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; }
  return { open: () => { const r = req({ objectStoreNames: [], transaction: () => ({ objectStore: (n) => ({ getAll: () => req(stores[n] || []), put: (v) => { stores[n] = stores[n] || []; stores[n].push(v); return req(undefined); }, delete: (k) => { stores[n] = (stores[n] || []).filter(x => x.id !== k); return req(undefined); } }) }) }); setTimeout(() => r.onupgradeneeded && r.onupgradeneeded({ target: r }), 0); setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; } };
}
function loadWindow() {
  const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const dom = new JSDOM(htmlSrc, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.indexedDB = makeFakeIDB();
  w.URL.createObjectURL = () => "blob:fake"; w.URL.revokeObjectURL = () => {};
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } };
  w.speechSynthesis = { speak: () => {}, cancel: () => {}, getVoices: () => [] };
  let fetchCalls = 0;
  w.fetch = () => { fetchCalls++; return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({}) }); };
  w.__fetchCalls = () => fetchCalls;
  const inlines = [...htmlSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const g71 = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"].map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
  let evalErr = "";
  try {
    w.eval(fs.readFileSync(path.join(BASE, "ielts-rebuild", "config.js"), "utf8") + "\n" +
      fs.readFileSync(path.join(DIR, "content.js"), "utf8") + "\n" + fs.readFileSync(path.join(DIR, "content-new.js"), "utf8") + "\n" + inlines + "\n" + g71 +
      "\n;window.__C = CONTENT;");
  } catch (e) { evalErr = e.message; }
  w.__evalErr = evalErr;
  return w;
}

const w = loadWindow();
check("nap khong loi", !w.__evalErr, w.__evalErr);
let timers = {}, nextId = 1;
w.setInterval = (fn) => { const id = nextId++; timers[id] = fn; return id; };
w.clearInterval = (id) => { delete timers[id]; };
function html() { return w.document.getElementById("app").innerHTML; }
function renderTc(i, extra) {
  w.eval(`(function(){ var l = Object.assign({type:'tcSpeak', i:${i}}, ${JSON.stringify(extra || {})}); curLesson = l; window.__l = l; renderTcTpSpeakExam(document.getElementById('app'), l, 'tc'); })()`);
  return w.eval("window.__l");
}
function renderTp(i, extra) {
  w.eval(`(function(){ var l = Object.assign({type:'tpSpeak', i:${i}}, ${JSON.stringify(extra || {})}); curLesson = l; window.__l = l; renderTcTpSpeakExam(document.getElementById('app'), l, 'tp'); })()`);
  return w.eval("window.__l");
}
const TC = w.eval("TC_SPEAK_MOCK");
const TP = w.eval("TP_SPEAK_MOCK");
const SAMPLE_REPLY = [
  "TIÊU CHÍ: Phát âm | Band 80 | Đọc rõ, trọng âm đúng.",
  "TIÊU CHÍ: Trôi chảy và mạch lạc | Band 70 | Nói liền mạch, có chỗ ngập ngừng.",
  "TIÊU CHÍ: Từ vựng | Band 90 | Dùng đúng từ cho từng nhiệm vụ.",
  "TIÊU CHÍ: Ngữ pháp và câu | Band 60 | Có câu thiếu động từ.",
  "BAND CHUNG: 75",
  "TỐT: I work as a nurse — Trả lời đúng trọng tâm câu hỏi.",
  "SỬA: I work hospital — Thiếu giới từ — Sửa thành: I work in a hospital.",
  "KHUYẾN NGHỊ: I work as a nurse — Có thể nói rõ hơn — Viết lại: I work as a nurse in a hospital in Hanoi."
].join("\n");

/* A: nhiem vu mo + nut ghi am mo. */
check("A1 TC 11 muc, nhiem vu mo = 9 (tru 2 readaloud)", (() => {
  if (!Array.isArray(TC) || TC.length !== 11) return false;
  let open = 0;
  TC.forEach((t, j) => { if (w.eval(`speakExamIsOpen('tc', tcTpSpeakExamNorm('tc', TC_SPEAK_MOCK[${j}], ${j}))`)) open++; });
  return open === 9;
})());
check("A2 TP 6 muc, nhiem vu mo = 6", (() => {
  if (!Array.isArray(TP) || TP.length !== 6) return false;
  let open = 0;
  TP.forEach((t, j) => { if (w.eval(`speakExamIsOpen('tp', tcTpSpeakExamNorm('tp', TP_SPEAK_MOCK[${j}], ${j}))`)) open++; });
  return open === 6;
})());
check("A3 TC readaloud (i=0,1) KHONG co nut ghi am mo", (() => {
  renderTc(0); const a = !w.document.getElementById("speakExamOpenRec");
  renderTc(1); return a && !w.document.getElementById("speakExamOpenRec");
})());
check("A4 TC nhiem vu mo (i=2 mo ta, i=3 mo ta, i=9 theo thong tin) CO nut ghi am mo (SUA 28/11 v264: i=3 gio la mo ta Q4, i=9 gio la info Q10)", (() => {
  renderTc(2); const a = !!w.document.getElementById("speakExamOpenRec");
  renderTc(3); const b = !!w.document.getElementById("speakExamOpenRec");
  renderTc(9); return a && b && !!w.document.getElementById("speakExamOpenRec");
})());
check("A5 TP ca 6 nhiem vu CO nut ghi am mo", (() => {
  for (let i = 0; i < 6; i++) { renderTp(i); if (!w.document.getElementById("speakExamOpenRec")) return false; }
  return true;
})());
check("A6 nut ghi am mo id khac speakExamRec (TC i=4 co ca 2 nut, khac nhau) (SUA 28/11 v264: i=3 gio la mo ta khong mic, muc tra loi dau tien la i=4)", (() => {
  renderTc(4);
  const a = w.document.getElementById("speakExamRec");
  const b = w.document.getElementById("speakExamOpenRec");
  return !!a && !!b && a !== b && b.textContent.includes("Ghi âm câu trả lời");
})());
check("A7 bam nut ghi am mo (jsdom khong SR) -> examOpen[i] luu tried + err, hien loi", (() => {
  renderTc(4);
  w.document.getElementById("speakExamOpenRec").click();
  const o = (w.eval("window.__l").examOpen || {})[4];
  return o && o.tried === true && o.heard === "" && o.err && html().includes("không hỗ trợ ghi âm");
})());

/* B: man ket thuc. */
check("B1 khong transcript mo -> chi nhac ghi am, KHONG nut AI, KHONG nut Yeu cau VIP", (() => {
  w.eval("authState.vip = false;");
  renderTc(11, {});
  const h = html();
  return h.includes("Chưa có bản ghi câu trả lời mở để AI chấm") && h.includes("Ghi âm câu trả lời") &&
    !w.document.getElementById("speakExamAiBtn") && !w.document.getElementById("aiVipReqBtn");
})());
check("B2 co transcript + khong VIP -> notice VIP + nut Yeu cau VIP, KHONG nut AI, KHONG goi fetch", (() => {
  w.eval("authState.vip = false;");
  const before = w.__fetchCalls();
  renderTc(11, { examOpen: { 2: { tried: true, heard: "A woman is reading.", err: "" } } });
  const h = html();
  return h.includes("AI chấm Nói 4 tiêu chí — chỉ mở cho VIP") && !!w.document.getElementById("aiVipReqBtn") &&
    !w.document.getElementById("speakExamAiBtn") && w.__fetchCalls() === before;
})());
check("B3 co transcript + VIP -> co nut AI 'AI chấm Nói 4 tiêu chí (VIP)'", (() => {
  w.eval("authState.vip = true;");
  renderTc(11, { examOpen: { 2: { tried: true, heard: "A woman is reading.", err: "" } } });
  const b = w.document.getElementById("speakExamAiBtn");
  return !!b && b.textContent.includes("AI chấm Nói 4 tiêu chí (VIP)") && !b.disabled;
})());
check("B4 VIP + da co ket qua AI -> nut doi nhan 'Chấm lại bằng AI' + hien ket qua", (() => {
  w.eval("authState.vip = true;");
  const parsed = w.eval(`parseAiDetailReply(${JSON.stringify(SAMPLE_REPLY)}, "speaking")`);
  renderTp(6, { examOpen: { 0: { tried: true, heard: "불고기가 맛있어요.", err: "" } }, examAi: { parsed: parsed, err: "", busy: false } });
  const b = w.document.getElementById("speakExamAiBtn");
  return !!b && b.textContent.includes("Chấm lại bằng AI") && html().includes("Điểm AI chung (Máy ước lượng): 75/100");
})());
check("B5 VIP + bam nut AI -> busy, nut khoa, nhan 'Đang chấm...'", (() => {
  w.eval("authState.vip = true;");
  renderTc(11, { examOpen: { 2: { tried: true, heard: "A woman is reading.", err: "" } } });
  w.document.getElementById("speakExamAiBtn").click();
  const l = w.eval("window.__l");
  const b = w.document.getElementById("speakExamAiBtn");
  return l.examAi && l.examAi.busy === true && !!b && b.disabled && b.textContent.includes("Đang chấm...");
})());

/* C: speakExamAiResultHTML. */
check("C1 du 4 tieu chi -> 4 dong Diem /100 + diem chung = trung binh 75", (() => {
  const parsed = w.eval(`parseAiDetailReply(${JSON.stringify(SAMPLE_REPLY)}, "speaking")`);
  const h = w.eval(`speakExamAiResultHTML(${JSON.stringify(parsed)})`);
  return parsed.full === true && parsed.overall === 75 &&
    h.includes("Phát âm: Điểm 80/100") && h.includes("Trôi chảy và mạch lạc: Điểm 70/100") &&
    h.includes("Từ vựng: Điểm 90/100") && h.includes("Ngữ pháp và câu: Điểm 60/100") &&
    h.includes("Điểm AI chung (Máy ước lượng): 75/100") && !h.includes("Band");
})());
check("C2 du 4 tieu chi -> co 3 khoi PHAN ON / PHAN CAN SUA / NOTE + ghi khong phai diem thi that 0-200", (() => {
  const parsed = w.eval(`parseAiDetailReply(${JSON.stringify(SAMPLE_REPLY)}, "speaking")`);
  const h = w.eval(`speakExamAiResultHTML(${JSON.stringify(parsed)})`);
  return h.includes("PHẦN ỔN") && h.includes("PHẦN CẦN SỬA") && h.includes("NOTE — ĐỌC HAY HƠN") &&
    h.includes("Điểm AI là máy ước lượng, chỉ để tham khảo — không phải điểm thi thật (thang thi thật TOEIC/TOPIK Speaking là 0–200).");
})());
check("C3 chua du dinh dang -> hien toan van + nhac cham lai, khong co diem", (() => {
  const parsed = w.eval(`parseAiDetailReply("xin chào, tôi nói tốt", "speaking")`);
  const h = w.eval(`speakExamAiResultHTML(${JSON.stringify(parsed)})`);
  return parsed.full === false && h.includes("xin chào, tôi nói tốt") && h.includes("Chấm lại bằng AI") && !h.includes("Điểm AI chung");
})());

/* D: prompt 2 ham AI khac nhau, khac prompt IELTS. */
check("D1 ham TC nhac TOEIC + ETS + 4 dang moi (mo ta/trả lời/theo thong tin/neu y kien), khong de xuat; ham TP nhac TOPIK + patchim + am cang (SUA 28/11 v264: prompt TC doi theo format ETS moi)", (() => {
  const tc = w.eval("callAiTutorTcSpeakExam.toString()");
  const tp = w.eval("callAiTutorTpSpeakExam.toString()");
  return tc.includes("TOEIC") && tc.includes("ETS") && tc.includes("mô tả tranh") &&
    tc.includes("trả lời câu hỏi") && tc.includes("trả lời theo thông tin cho sẵn") && tc.includes("nêu ý kiến") &&
    !tc.includes("đề xuất giải pháp") &&
    tp.includes("TOPIK") && tp.includes("patchim") && tp.includes("âm căng");
})());
check("D2 2 prompt khac nhau, khong copy prompt IELTS", (() => {
  const tc = w.eval("callAiTutorTcSpeakExam.toString()");
  const tp = w.eval("callAiTutorTpSpeakExam.toString()");
  return tc !== tp && !tc.includes("Chấm bài Nói IELTS này") && !tp.includes("Chấm bài Nói IELTS này");
})());
check("D3 ca 2 ham bat rieng 403 vip_required + parse speaking + thang 0-100", (() => {
  const tc = w.eval("callAiTutorTcSpeakExam.toString()");
  const tp = w.eval("callAiTutorTpSpeakExam.toString()");
  return tc.includes("vip_required") && tp.includes("vip_required") &&
    tc.includes('parseAiDetailReply(data.reply, "speaking")') && tp.includes('parseAiDetailReply(data.reply, "speaking")') &&
    tc.includes("thang 0–100") && tp.includes("thang 0–100") &&
    tc.includes("AI chấm sâu chỉ mở cho tài khoản VIP do quản trị viên cấp.") && tp.includes("AI chấm sâu chỉ mở cho tài khoản VIP do quản trị viên cấp.");
})());

/* E: text moi theo so that. */
check("E1 the TC/TP ghi VIP duoc AI cham sau o bai thi Noi, khong con 'Không chấm điểm AI sâu.'", (() => {
  const a = w.eval("tcSpeakHTML()");
  const b = w.eval("tpSpeakHTML()");
  return a.includes("VIP được AI chấm sâu 4 tiêu chí ở bài thi Nói") && b.includes("VIP được AI chấm sâu 4 tiêu chí ở bài thi Nói") &&
    !a.includes("Không chấm điểm AI sâu.") && !b.includes("Không chấm điểm AI sâu.");
})());
check("E2 speakSummaryHTML ghi 'chưa có AI chấm sâu ở bảng này — AI chấm sâu ở khối bên dưới (chỉ VIP).'", (() => {
  const h = w.eval(`speakSummaryHTML({examT1:{}}, "examT1", [true, true], 1, "Mô tả tranh", "Thang điểm chính thức của TOEIC Speaking là 0–200.")`);
  return h.includes("chưa có AI chấm sâu ở bảng này — AI chấm sâu ở khối bên dưới (chỉ VIP).");
})());

console.log("TOTAL " + total + " FAIL " + fails);
process.exit(fails ? 1 : 0);
