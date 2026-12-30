// Test dot sua dang thi dot 2: thi nhu thi that, Nghe khoa chon toi khi nghe het,
// Doc nop-moi-cham, Noi/Viet AI cham ky 4 tieu chi + to mau do/xanh + sua tai cho
// + note nang cap, diem thi lan dau giu nguyen lam moc, bao loi AI dung ma.
// Harness theo mau test_exam_format.js (jsdom + eval inline, localStorage seed).
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_exam_format2.js
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }
function txt(w, sel) { const el = w.document.querySelector(sel); return (el && el.textContent || "").replace(/\s+/g, " "); }
function bodyTxt(w) { return (w.document.body.textContent || "").replace(/\s+/g, " "); }
function appTxt(w) { const el = w.document.querySelector("#app"); return (el && el.textContent || "").replace(/\s+/g, " "); }
function click(w, sel) { const el = w.document.querySelector(sel); if (el) el.click(); return el; }
function all(w, sel) { return [...w.document.querySelectorAll(sel)]; }
const wait = (ms) => new Promise(r => setTimeout(r, ms));

function makeFakeIDB() {
  const stores = {};
  function req(result) { const r = { result, onsuccess: null, onerror: null }; setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; }
  return {
    open: () => { const r = req({ objectStoreNames: [], transaction: () => ({ objectStore: (n) => ({ getAll: () => req(stores[n] || []), put: (v) => { stores[n] = stores[n] || []; stores[n].push(v); return req(undefined); }, delete: (k) => { stores[n] = (stores[n] || []).filter(x => x.id !== k); return req(undefined); } }) }) }); setTimeout(() => r.onupgradeneeded && r.onupgradeneeded({ target: r }), 0); setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; }
  };
}
class FakeMediaRecorder {
  constructor(stream, opts) { this.stream = stream; this.state = "inactive"; this.mimeType = (opts && opts.mimeType) || "audio/webm"; }
  start() { this.state = "recording"; }
  stop() { this.state = "inactive"; if (this.ondataavailable) this.ondataavailable({ data: { size: 5 } }); if (this.onstop) this.onstop(); }
  static isTypeSupported() { return true; }
}
function loadWindow(opts) {
  opts = opts || {};
  const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, progress: {}, cards: {}, checkin: {}, studyLog: {}, savedWords: {}, goal: 30, pos: {}, skipped: [], phDone: {}, testDone: false, xpClaimed: {}, migrated: false }));
  w.indexedDB = makeFakeIDB();
  w.URL.createObjectURL = () => "blob:fake";
  w.URL.revokeObjectURL = () => {};
  w.navigator.mediaDevices = { getUserMedia: () => Promise.resolve({ getTracks: () => [] }) };
  w.MediaRecorder = FakeMediaRecorder;
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.SpeechRecognition = class { constructor() { w.__testSR = this; } start() {} stop() {} };
  w.webkitSpeechRecognition = w.SpeechRecognition;
  class FakeUtterance { constructor(text) { this.text = text; } }
  w.SpeechSynthesisUtterance = FakeUtterance;
  w.speechSynthesis = { speak: () => {}, cancel: () => {}, getVoices: () => [] };
  let fetchCalls = 0;
  w.__fetchCalls = () => fetchCalls;
  w.fetch = (url, o) => {
    fetchCalls++;
    const u = String(url || "");
    if (u.includes("pronounce")) return Promise.resolve({ ok: true, json: () => Promise.resolve(opts.pronounce || { score: 80, transcript: "test", words: [], issues: [] }) });
    if (u.includes("ai-tutor")) return Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: opts.aiReply || "Hi" }) });
    return Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "Hi" }) });
  };
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const contentJs = fs.readFileSync(path.join(DIR, "..", "ielts-rebuild", "content.js"), "utf8");
  const contentNew = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
  const configJs = fs.readFileSync(path.join(DIR, "..", "ielts-rebuild", "config.js"), "utf8");
  w.eval(configJs + "\n" + contentJs + "\n" + contentNew + "\n" + inlines + "\n;window.__TEST_CONTENT = CONTENT;");
  if (opts.loggedIn) {
    w.__supabaseReady = Promise.resolve({ auth: { getSession: () => Promise.resolve({ data: { session: { access_token: "tok" } } }) } });
  } else {
    w.__supabaseReady = Promise.resolve(null);
  }
  /* v104: duong AI cham chi mo cho VIP — mo phong VIP khi opts.vip. */
  if (opts.vip) w.eval("authState.vip = true");
  w.eval("mrBlobToBase64 = function(blob, cb){ cb('AAAA'); };");
  /* (v304 S1) #landGuest/#landEn da bo; onboarding moi 1 man #onbOneCard.
     Dat entry moi: da chon track + xong onboarding. */
  try { w.eval("state.trackChosen=true; state.onboardingDone=true; saveState(); render();"); } catch (e) {}
  return w;
}
function goPractice(w) { w.eval("go('practice')"); }
function openG4(w) { const g4 = w.document.querySelector('#app details.g1-cluster[data-g6="G4"]'); if (g4) { g4.open = true; g4.dispatchEvent(new w.Event("toggle")); } } /* SUA 13/12 v300 N4: cum Thi (G4) bi park luc mo tab — mo cum truoc roi moi bam nut thi ben trong */
function openG3(w) { const g3 = w.document.querySelector('#app details.g1-cluster[data-g6="G3"]'); if (g3) { g3.open = true; g3.dispatchEvent(new w.Event("toggle")); } } /* SUA 13/12 v300 N4: cum Luyen nghe-nói-doc-viet (G3) bi park luc mo tab — mo cum truoc roi moi bam nut ky nang ben trong */
function answerExamAllCorrect(w, getQs) {
  const qs = getQs(w);
  if (!qs) return false;
  const blocks = all(w, ".exam-q");
  if (blocks.length !== qs.length) return false;
  blocks.forEach((blk, i) => {
    const q = qs[i];
    if (q.o || q.options) {
      const btn = blk.querySelector('[data-examopt$=":' + q.a + '"]');
      if (btn) btn.click();
    } else {
      const inp = blk.querySelector("[data-examinput]");
      if (inp) { inp.value = String(q.answer).split("|")[0]; inp.dispatchEvent(new w.Event("input", { bubbles: true })); }
    }
  });
  return true;
}

async function main() {
  // ---- Suite A: ham thuan cham ky + to mau + bao loi ----
  console.log("\n== Suite A: ham thuan ==");
  {
    const w = loadWindow();
    const wr = "TIÊU CHÍ: Trả lời đúng yêu cầu đề | Band 6 | Đủ ý.\nTIÊU CHÍ: Mạch lạc và liên kết | Band 6,5 | Nối ý tốt.\nTIÊU CHÍ: Từ vựng | Band 6 | Đủ dùng.\nTIÊU CHÍ: Ngữ pháp và câu | Band 7 | Ít lỗi.\nBAND CHUNG: 6,5\nTỐT: I like reading books — Câu mở rõ ý và đúng ngữ pháp.\nSỬA: My grammar is bads — Sai dạng số nhiều của tính từ — Sửa thành: My grammar is bad.\nKHUYẾN NGHỊ: I read every day — Nên dùng từ đắt hơn để hay hơn — Viết lại: I read every day to expand my vocabulary.";
    const r = w.eval("parseAiDetailReply(" + JSON.stringify(wr) + ", 'writing')");
    check("A1 parse Viet ky: du 4 tieu chi + band chung 6,5 + TOT/SUA/KHUYEN NGHI co cau mau", r.full === true && r.overall === 6.5 && r.criteria.length === 4 && r.good.length === 1 && r.good[0].quote === "I like reading books" && r.fix.length === 1 && r.fix[0].fix === "My grammar is bad." && r.tips.length === 1 && r.tips[0].rewrite === "I read every day to expand my vocabulary.", JSON.stringify(r));
    const sp = "TIÊU CHÍ: Nói trôi chảy và mạch lạc | Band 6 | Khá liền mạch.\nTIÊU CHÍ: Từ vựng | Band 6 | Đủ dùng.\nTIÊU CHÍ: Ngữ pháp và câu | Band 6 | Ít lỗi.\nTIÊU CHÍ: Phát âm | Band 7 | Rõ.\nBAND CHUNG: 6,5\nTỐT: Hello everyone — Mở đầu rõ ràng.\nSỬA: I go yesterday — Sai thì quá khứ — Sửa thành: I went yesterday.\nKHUYẾN NGHỊ: It is good — Nên nói cụ thể hơn — Viết lại: It is really useful for my study.";
    const rs = w.eval("parseAiDetailReply(" + JSON.stringify(sp) + ", 'speaking')");
    check("A2 parse Noi ky: du 4 tieu chi (co Phat am) + band chung 6,5", rs.full === true && rs.overall === 6.5 && rs.criteria.length === 4 && rs.criteria[3].key === "pron", JSON.stringify(rs.criteria));
    const bad = w.eval("parseAiDetailReply('TIÊU CHÍ: Từ vựng | Band 6 | Tốt.\\nTIÊU CHÍ: Ngữ pháp và câu | Band 6 | Ổn.', 'writing')");
    check("A3 parse thieu tieu chi -> full=false, khong bia du 4 tieu chi", bad.full === false && bad.criteria.length === 2);
    check("A4 segmentEssay: 3 cau", (() => { const s = w.eval("segmentEssay('Hello world. How are you? Fine!')"); return s.length === 3 && s[0] === "Hello world."; })());
    check("A5 markSegments: cau tot xanh, cau sai do", (() => {
      const m = w.eval("markSegments('I like reading books. My grammar is bads. Other sentence here.', " + JSON.stringify(r) + ")");
      return m.length === 3 && m[0].kind === "good" && m[1].kind === "bad" && m[2].kind === "";
    })());
    check("A6 applySegmentEdit: sua dung doan, giu cac doan khac", w.eval("applySegmentEdit('One here. Two here. Three here.', 1, 'Two fixed.')") === "One here. Two fixed. Three here.");
    check("A7 aiErrMessage: 429/404/403/502/503-phan biet, khong gop", (() => {
      const a = w.eval("aiErrMessage(429, 'ai_quota', 'LOGIN')");
      const b = w.eval("aiErrMessage(404, 'model_not_found', 'LOGIN')");
      const c = w.eval("aiErrMessage(403, 'invalid_key', 'LOGIN')");
      const d = w.eval("aiErrMessage(502, 'ai_unavailable', 'LOGIN')");
      const e = w.eval("aiErrMessage(503, 'not_configured', 'LOGIN')");
      const f = w.eval("aiErrMessage(401, 'unauthorized', 'LOGIN')");
      return a.includes("429") && a.includes("hết lượt") && b.includes("404") && c.includes("403") && d.includes("502") && e.includes("503") && e.includes("chưa được cấu hình") && f === "LOGIN";
    })());
  }

  // ---- Suite B: thi Nghe khoa chon + khong co 'Toi khong biet' ----
  console.log("\n== Suite B: thi Nghe dot 2 ==");
  {
    const w = loadWindow();
    goPractice(w);
    openG4(w);
    click(w, '[data-phaseexam="1"]');
    click(w, '[data-phskill="listening"]');
    click(w, "#psStart");
    check("B1 man thi Nghe luat moi: chon duoc ngay trong luc nghe (option enabled), Nop disabled truoc khi nghe xong, co nut Da nghe xong, KHONG co nut Toi khong biet", !!w.document.querySelector("#examListenDone") && !w.document.querySelector("[data-examdk]") && !!w.document.querySelector("[data-examopt]") && w.document.querySelector("[data-examopt]").disabled === false && !!w.document.querySelector("#examSubmit") && w.document.querySelector("#examSubmit").disabled === true && !bodyTxt(w).includes("chưa chọn được"));
    click(w, "#examListenDone");
    check("B2 bam Da nghe xong -> mo Nop (option van enabled, nut Nop enabled)", w.document.querySelector("[data-examopt]").disabled === false && w.document.querySelector("#examSubmit").disabled === false);
    const qs = w.eval("__TEST_CONTENT.listeningPlus[curLesson.itemIdx].questions.filter(q=>q.type!=='TF')");
    check("B3 tra loi dung het + nop -> review moi hien dap an dung", (() => {
      if (!answerExamAllCorrect(w, () => qs)) return false;
      if (appTxt(w).includes("Đáp án đúng:")) return false;
      click(w, "#examSubmit");
      return appTxt(w).includes("Kết quả: " + qs.length + "/" + qs.length + " câu đúng") && appTxt(w).includes("Đáp án đúng:");
    })());
    click(w, "#examContinue");
    const lr = w.eval("phaseRun.results.listening");
    check("B4 tiep tuc -> hub: Nghe dung het, khong co cau nao vao So loi sai do 'Toi khong biet'", lr && lr.c === qs.length && lr.n === qs.length, JSON.stringify(lr));
  }

  // ---- Suite C: thi Doc dang nop-moi-cham ----
  console.log("\n== Suite C: thi Doc dot 2 ==");
  {
    const w = loadWindow();
    goPractice(w);
    openG4(w);
    click(w, '[data-phaseexam="1"]');
    click(w, '[data-phskill="reading"]');
    click(w, "#psStart");
    const rp = w.eval("__TEST_CONTENT.reading[curLesson.itemIdx]");
    check("C1 man thi Doc: du cau cung luc (.exam-q), khong quizBox tung cau, khong nut Toi khong biet", all(w, ".exam-q").length === rp.questions.length && !w.document.querySelector("#quizBox") && !w.document.querySelector("#btnDontKnow"));
    check("C2 truoc khi nop khong hien dap an dung", !appTxt(w).includes("Đáp án đúng:"));
    const okAns = answerExamAllCorrect(w, () => rp.questions);
    click(w, "#examReadSubmit");
    check("C3 nop moi hien ket qua + dap an dung tung cau", okAns && appTxt(w).includes("Kết quả:") && appTxt(w).includes("Đáp án đúng:"));
    click(w, "#examReadContinue");
    const rr = w.eval("phaseRun.results.reading");
    check("C4 tiep tuc -> hub: Doc dung het", rr && rr.c === rp.questions.length && rr.n === rp.questions.length, JSON.stringify(rr));
  }

  // ---- Suite D: thi thu Nghe (khoa) + Doc (nop-moi-cham) ----
  console.log("\n== Suite D: thi thu Nghe + Doc dot 2 ==");
  {
    const w = loadWindow();
    goPractice(w);
    openG4(w);
    click(w, '[data-mocktest="4.5"]');
    click(w, "#mkStart");
    let guard = 0;
    while (w.eval("mockRun.stage") === "listen" && guard++ < 12) {
      const g = w.eval("mockRun.listen.groups[mockRun.listen.gi]");
      if (!g) break;
      const done = w.document.querySelector("#examListenDone");
      if (done) done.click();
      if (!answerExamAllCorrect(w, () => g.questions)) break;
      click(w, "#examSubmit");
      click(w, "#examContinue");
    }
    check("D1 thi thu Nghe: qua het cac nhom sau khi bam Da nghe xong", w.eval("mockRun.stage") === "read", "stage=" + w.eval("mockRun.stage"));
    guard = 0;
    while (w.eval("mockRun.stage") === "read" && guard++ < 10) {
      const p = w.eval("mockRun.read.passages[mockRun.read.pi]");
      if (!p) break;
      if (!answerExamAllCorrect(w, () => p.questions)) break;
      click(w, "#examReadSubmit");
      click(w, "#examReadContinue");
    }
    check("D2 thi thu Doc: qua het 3 bai dang nop-moi-cham, sang Viet", w.eval("mockRun.stage") === "write", "stage=" + w.eval("mockRun.stage"));
  }

  // ---- Suite E: Viet cham ky + to mau + sua tai cho + cham lai giu diem lan dau ----
  console.log("\n== Suite E: Viet dot 2 ==");
  {
    const ai6 = "TIÊU CHÍ: Trả lời đúng yêu cầu đề | Band 6 | Đủ ý.\nTIÊU CHÍ: Mạch lạc và liên kết | Band 6 | Nối ý ổn.\nTIÊU CHÍ: Từ vựng | Band 6 | Đủ dùng.\nTIÊU CHÍ: Ngữ pháp và câu | Band 6 | Ít lỗi.\nBAND CHUNG: 6\nTỐT: I like reading books — Câu mở rõ ý và đúng ngữ pháp.\nSỬA: My grammar is bads — Sai dạng của tính từ — Sửa thành: My grammar is bad.\nKHUYẾN NGHỊ: I read every day — Nên dùng từ đắt hơn để hay hơn — Viết lại: I read every day to expand my vocabulary.";
    const ai7 = ai6.replace("BAND CHUNG: 6", "BAND CHUNG: 7").replace(/Band 6/g, "Band 7");
    let curAi = ai6;
    const w = loadWindow({ loggedIn: true, vip: true, aiReply: ai6 }); // v104: duong AI chi mo cho VIP
    goPractice(w);
    openG4(w);
    click(w, '[data-phaseexam="1"]');
    click(w, '[data-phskill="writing"]');
    w.document.querySelector("#psW1").value = "I like reading books. My grammar is bads. I read every day.";
    w.document.querySelector("#psW2").value = "Task two first sentence here. Task two second sentence here.";
    click(w, "#psWritten");
    w.fetch = (url) => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: curAi }) });
    click(w, "#aiWriteBtn");
    await wait(250);
    check("E1 AI cham Viet ky: du 4 tieu chi + PHAN ON + PHAN CAN SUA + NOTE VIET HAY HON + May uoc luong", bodyTxt(w).includes("PHẦN ỔN") && bodyTxt(w).includes("PHẦN CẦN SỬA") && bodyTxt(w).includes("VIẾT HAY HƠN") && bodyTxt(w).includes("Máy ước lượng") && bodyTxt(w).includes("Sửa thành:"));
    check("E2 bai Viet to mau: co doan do (sai) + doan xanh (dung) kem nhan chu", all(w, ".ai-seg-red").length >= 1 && all(w, ".ai-seg-green").length >= 1 && bodyTxt(w).includes("sai") && bodyTxt(w).includes("đúng"));
    const red = w.document.querySelector('.ai-seg-red[data-ai-seg-task="t1"]');
    if (red) red.click();
    check("E3 bam doan do -> panel sua tai cho hien, textarea dung doan sai", !!w.document.querySelector("#aiSegDetail") && !!w.document.querySelector("#aiSegText") && (w.document.querySelector("#aiSegText").value || "").includes("My grammar is bads"));
    const ta = w.document.querySelector("#aiSegText");
    if (ta) ta.value = "My grammar is bad.";
    click(w, "#aiSegSave");
    check("E4 luu doan -> ban sua co cau da sua + hien nut Cham lai ban sua", w.eval("curLesson.aiW.revW1") && w.eval("curLesson.aiW.revW1").includes("My grammar is bad.") && !w.eval("curLesson.aiW.revW1").includes("bads") && !!w.document.querySelector("#aiRevBtn"));
    curAi = ai7;
    click(w, "#aiRevBtn");
    await wait(250);
    check("E5 cham lai: hien diem lan dau 6 + diem cham lai 7, firstCombined van 6", bodyTxt(w).includes("Điểm thi lần đầu") && w.eval("curLesson.aiW.firstCombined") === 6 && w.eval("curLesson.aiW.revised") && w.eval("curLesson.aiW.revised.combined") === 7, "first=" + w.eval("curLesson.aiW.firstCombined") + " rev=" + (w.eval("curLesson.aiW.revised") && w.eval("curLesson.aiW.revised.combined")));
    click(w, "#psSave");
    check("E6 luu Viet: diem thi giu 6 (khong bi diem cham lai 7 ghi de)", w.eval("phaseRun.results.writing") && w.eval("phaseRun.results.writing.band") === 6, JSON.stringify(w.eval("phaseRun.results.writing")));
  }

  // ---- Suite F: Noi cham ky + transcript to mau + tap lai cau yeu + giu diem lan dau ----
  console.log("\n== Suite F: Noi dot 2 ==");
  {
    const w = loadWindow({ loggedIn: true, vip: true }); // v104: duong AI chi mo cho VIP
    goPractice(w);
    openG4(w);
    click(w, '[data-phaseexam="1"]');
    click(w, '[data-phskill="speaking"]');
    const sp = w.eval("__TEST_CONTENT.speaking[curLesson.itemIdx]");
    const refLines = w.eval("examSpeakRefLines(" + JSON.stringify(sp) + ")");
    const refText = refLines.join(" ");
    const toks = refText.split(/\s+/).filter(Boolean);
    const line0Len = refLines[0].split(/\s+/).filter(Boolean).length;
    const line1Len = refLines.length > 1 ? refLines[1].split(/\s+/).filter(Boolean).length : 0;
    const words = toks.map((t, i) => ({ word: t, ok: !(i >= line0Len && i < line0Len + line1Len) }));
    const badWord = toks[line0Len] || toks[1];
    let curPron = { score: 90, transcript: refText, words, issues: [{ word: badWord, heard: "???", ipa: "x", sound: "y" }] };
    const ai6 = "TIÊU CHÍ: Nói trôi chảy và mạch lạc | Band 6 | Khá liền mạch.\nTIÊU CHÍ: Từ vựng | Band 6 | Đủ dùng.\nTIÊU CHÍ: Ngữ pháp và câu | Band 6 | Ít lỗi.\nTIÊU CHÍ: Phát âm | Band 6 | Còn lệch vài âm.\nBAND CHUNG: 6\nTỐT: " + refLines[0] + " — Câu mở rõ ràng.\nSỬA: " + (refLines[1] || refLines[0]) + " — Phát âm chưa đúng vài từ — Sửa thành: " + (refLines[1] || refLines[0]) + "\nKHUYẾN NGHỊ: " + refLines[0] + " — Nên thêm từ nối để nói hay hơn — Viết lại: " + refLines[0];
    const ai7 = ai6.replace("BAND CHUNG: 6", "BAND CHUNG: 7").replace(/Band 6/g, "Band 7");
    let curAi = ai6;
    w.fetch = (url) => {
      const u = String(url || "");
      if (u.includes("pronounce")) return Promise.resolve({ ok: true, json: () => Promise.resolve(curPron) });
      return Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: curAi }) });
    };
    click(w, "#psSpoken");
    await wait(30);
    click(w, "#psSpoken");
    await wait(200);
    check("F1 ghi am + AI cham phat am xong + trang thai Da cham xong (khong ket Dang cham), nut tiep tuc sang AI cham", bodyTxt(w).includes("AI chấm phát âm") && txt(w, "#spRecStatus").includes("Đã chấm xong") && !txt(w, "#spRecStatus").includes("Đang chấm") && txt(w, "#psSpoken") === "Tiếp tục → AI chấm 4 tiêu chí");
    click(w, "#psSpoken");
    check("F2 man tu danh gia Noi co khoi AI cham 4 tieu chi", !!w.document.querySelector("#spAiBtn"));
    click(w, "#spAiBtn");
    await wait(150);
    check("F3 AI cham Noi ky: du 4 tieu chi + PHAN ON + PHAN CAN SUA + NOTE NOI HAY HON + May uoc luong", bodyTxt(w).includes("PHẦN ỔN") && bodyTxt(w).includes("PHẦN CẦN SỬA") && bodyTxt(w).includes("NÓI HAY HƠN") && bodyTxt(w).includes("Máy ước lượng") && bodyTxt(w).includes("Phát âm"));
    check("F4 transcript to mau: co cau do + cau xanh kem nhan", all(w, "[data-sp-seg].ai-seg-red").length >= 1 && all(w, "[data-sp-seg].ai-seg-green").length >= 1);
    const redSeg = w.document.querySelector("[data-sp-seg].ai-seg-red");
    if (redSeg) redSeg.click();
    check("F5 bam cau do -> panel tap lai hien nut Nghe mau + Ghi am lai", !!w.document.querySelector("#spSegDetail") && !!w.document.querySelector("#spSegPlay") && !!w.document.querySelector("#spSegRec"));
    // Chuan bi pronounce cho cau tap lai: toan bo tu dung, transcript = cau do.
    const segEl = w.document.querySelector("[data-sp-seg].ai-seg-red");
    const segIdx = segEl ? +segEl.dataset.spSeg : 1;
    const segText = refLines[segIdx] || refLines[0];
    curPron = { score: 100, transcript: segText, words: segText.split(/\s+/).filter(Boolean).map(t => ({ word: t, ok: true })), issues: [] };
    click(w, "#spSegRec");
    await wait(30);
    click(w, "#spSegStop");
    await wait(200);
    check("F6 ghi am lai cau yeu -> cham lai cau, mau cau cap nhat xanh + ghi ro diem thi khong doi", (() => {
      const el = w.document.querySelector('[data-sp-seg="' + segIdx + '"]');
      return !!el && el.className.includes("ai-seg-green") && bodyTxt(w).includes("Điểm thi lần đầu không đổi");
    })(), "segIdx=" + segIdx + " body has note=" + bodyTxt(w).includes("Điểm thi lần đầu không đổi"));
    curAi = ai7;
    click(w, "#spAiBtn");
    await wait(150);
    check("F7 cham lai toan bai Noi: firstOverall van 6, revised 7", w.eval("curLesson.speakAi.firstOverall") === 6 && w.eval("curLesson.speakAi.revisedOverall") === 7, "first=" + w.eval("curLesson.speakAi.firstOverall") + " rev=" + w.eval("curLesson.speakAi.revisedOverall"));
    click(w, "#psSave");
    check("F8 luu Noi: diem thi giu 6 (May uoc luong), khong bi 7 ghi de", w.eval("phaseRun.results.speaking") && w.eval("phaseRun.results.speaking.band") === 6 && w.eval("phaseRun.results.speaking.ai") === true, JSON.stringify(w.eval("phaseRun.results.speaking")));
  }

  // ---- Suite G: bao loi AI dung ma + bai luyen KHONG con nut xin bo qua (dao 25/10) ----
  console.log("\n== Suite G: loi AI + bai luyen ==");
  {
    const w = loadWindow({ loggedIn: true, vip: true }); // v104: duong AI chi mo cho VIP
    goPractice(w);
    openG4(w);
    click(w, '[data-phaseexam="1"]');
    click(w, '[data-phskill="writing"]');
    w.document.querySelector("#psW1").value = "Task 1 text here.";
    w.document.querySelector("#psW2").value = "Task 2 text here.";
    click(w, "#psWritten");
    w.fetch = (url) => Promise.resolve({ ok: false, status: 429, json: () => Promise.resolve({ error: "ai_quota" }) });
    click(w, "#aiWriteBtn");
    await wait(150);
    check("G1 AI loi 429: bao het luot + ma 429, KHONG gop thanh 'AI dang ban'", appTxt(w).includes("hết lượt") && appTxt(w).includes("429") && !appTxt(w).includes("AI đang bận"));
    const wP = loadWindow();
    goPractice(wP);
    openG3(wP);
    click(wP, '[data-skillread="0"]');
    click(wP, "#readTheoryGo");
    click(wP, "#readStart");
    check("G2 bai luyen Doc KHONG con nut xin bo qua, luong tra loi thuong van chay", !wP.document.querySelector("#btnDontKnow") && (() => {
      const r0 = wP.eval("__TEST_CONTENT.reading[0]"); const q0 = r0.questions[0];
      if (q0.o || q0.options) { click(wP, '#quizBox .q-opt[data-i="' + q0.a + '"]'); }
      else { const inp = wP.document.querySelector("#quizInp"); inp.value = String(q0.answer).split("|")[0]; click(wP, "#quizSend"); }
      return txt(wP, "#quizWhy").includes("Đúng rồi!") && wP.document.querySelector("#quizNext").style.display !== "none";
    })());
  }


  // ---- Suite H: SRS uu tien cau sai nhieu (Bui 25/10) ----
  console.log("\n== Suite H: SRS sai nhieu len truoc ==");
  {
    const w = loadWindow();
    w.eval("state.hard['quiz:a:0'] = {kind:'quiz', lesson:'a', qi:0, q:'Cau A', options:['x','y'], a:0, why:'w', streak:0, level:0, fails:1, due:'2000-01-01'};");
    w.eval("state.hard['quiz:b:0'] = {kind:'quiz', lesson:'b', qi:0, q:'Cau B', options:['x','y'], a:0, why:'w', streak:0, level:0, fails:4, due:'2000-01-01'};");
    w.eval("state.hard['quiz:c:0'] = {kind:'quiz', lesson:'c', qi:0, q:'Cau C', options:['x','y'], a:0, why:'w', streak:0, level:0, fails:2, due:'2000-01-01'};");
    w.eval("go('review')");
    const cards = [...w.document.querySelectorAll("#reviewList .sumcard")].map(e => (e.textContent || "").replace(/\s+/g, " "));
    check("H1 hang doi on: sai 4 len truoc sai 2 roi sai 1", cards.length === 3 && cards[0].includes("Cau B") && cards[1].includes("Cau C") && cards[2].includes("Cau A"), cards.join(" || "));
    check("H2 muc sai 4 ghi ro 'Da sai 4 lan — on truoc'", cards[0].includes("Đã sai 4 lần — ôn trước"), cards[0] || "");
    check("H3 muc sai 1 chi ghi so lan, khong gan nhan on truoc", cards[2].includes("Đã sai 1 lần") && !cards[2].includes("ôn trước"), cards[2] || "");
  }
  {
    const w = loadWindow();
    const r1 = w.eval("recordQuizError('L', 0, {q:'Q?', o:['a','b'], a:1, why:'w'}); state.hard['quiz:L:0'].fails");
    const r2 = w.eval("recordQuizError('L', 0, {q:'Q?', o:['a','b'], a:1, why:'w'}); state.hard['quiz:L:0'].fails");
    const r3 = w.eval("recordQuizError('L', 0, {q:'Q?', o:['a','b'], a:1, why:'w'}); state.hard['quiz:L:0'].fails");
    check("H4 recordQuizError dem 1-2-3 theo lan sai", r1 === 1 && r2 === 2 && r3 === 3, [r1, r2, r3].join(","));
    w.eval("state.hard['quiz:L:0'].level = 2; state.hard['quiz:L:0'].streak = 1;");
    const af = JSON.parse(w.eval("hardJudge('quiz:L:0', false); JSON.stringify({f: state.hard['quiz:L:0'].fails, s: state.hard['quiz:L:0'].streak, d: state.hard['quiz:L:0'].due, exp: addDaysStr(todayStr(), 1)})"));
    check("H5 sai trong lan on: fails tang, streak ve 0, lich ve 1 ngay", af.f === 4 && af.s === 0 && af.d === af.exp, JSON.stringify(af));
    w.eval("state.hard['quiz:L:0'].level = 0; state.hard['quiz:L:0'].due = '2000-01-01';");
    const o1 = JSON.parse(w.eval("hardJudge('quiz:L:0', true); JSON.stringify({s: state.hard['quiz:L:0'].streak, done: !!state.hard['quiz:L:0'].done, d: state.hard['quiz:L:0'].due, exp: addDaysStr(todayStr(), 3)})"));
    check("H6 on dung lan 1: streak 1, chua tot nghiep, lich gian 3 ngay, giu so lan sai", o1.s === 1 && !o1.done && o1.d === o1.exp && w.eval("state.hard['quiz:L:0'].fails") === 4, JSON.stringify(o1));
    w.eval("state.hard['quiz:L:0'].due = '2000-01-01';");
    const o2 = JSON.parse(w.eval("hardJudge('quiz:L:0', true); JSON.stringify({done: !!state.hard['quiz:L:0'].done, fails: state.hard['quiz:L:0'].fails, inQueue: dueHard().filter(function(x){return x.key==='quiz:L:0';}).length})"));
    check("H7 on dung lan 2 cach quang: tot nghiep, ra khoi hang doi, so lan sai giu lai lich su", o2.done === true && o2.fails === 4 && o2.inQueue === 0, JSON.stringify(o2));
  }
  {
    const w = loadWindow();
    const n = w.eval("state.hard['quiz:old:0'] = {kind:'quiz', lesson:'old', qi:0, q:'Cu', options:['a'], a:0, why:'', streak:0, level:0, due:'2000-01-01'}; state.hard['drill:old:0'] = {kind:'drill', lesson:'old', qi:0, q:'Cu2', options:['a'], a:0, why:'', streak:0, level:0, due:'2000-01-01'}; normHardFails(state); [state.hard['quiz:old:0'].fails, state.hard['drill:old:0'].fails].join(',')");
    check("H8 muc cu chua co fails duoc chuan hoa ve 1 (quiz/drill von la cau sai)", n === "1,1", n);
  }

  // ---- Suite I (bổ sung 25/10): the chu cai da go; the tu thuong + trang phat am van du ----
  console.log("\n== Suite I: go chu cai ==");
  {
    const w = loadWindow();
    w.eval("openLesson({type:'vocab', step: stepById('classroom'), setIdx: 24})");
    const app = appTxt(w);
    check("I1 the tu thuong: khong ban do chu cai, khong nut ban do, khong bang 44 thua", !app.includes("Bản đồ bảng chữ cái") && !app.includes("Bảng 44 âm") && !w.document.querySelector("[data-azletter]") && !w.document.querySelector("[data-azsound]"), app.slice(0, 200));
    check("I2 (v120) the tu thuong buoc 1: van co chu lon + Nghe, KHONG co Phat am (chi o buoc phat am); khong nut Guong rieng, khong Khau hinh rieng, khong video chu", !!w.document.querySelector("#cardBig") && !!w.document.querySelector("#btnSpeak") && !w.document.querySelector("#btnPronounce") && !w.document.querySelector("#btnMirror") && !w.document.querySelector("#btnMouth") && !w.document.querySelector("#vidBox iframe"), app.slice(0, 120));
    /* v120: di den buoc 4 — nut Phat am CO o buoc phat am. */
    (function () {
      w.document.querySelector("#vocabHeardNext").click();
      for (let st = 1; st <= 2; st++) {
        const pos = w.eval("(state.pos['vocab:24'] || 0)");
        const a = w.eval("(function(){return vkStepChoice('en', __TEST_CONTENT.vocab[24].cards[" + pos + "], __TEST_CONTENT.vocab[24].cards, " + pos + ", " + st + ").a;})()");
        w.document.querySelector('[data-vkchoice="' + a + '"]').click();
        w.document.querySelector("#vocabChoiceNext").click();
      }
    })();
    check("I2b (v120; SUA 11/12 v294: guong the tu da bo) buoc 4: nut Doc to #enT1Rec CO la nut chinh, khong nut guong", !!w.document.querySelector("#enT1Rec") && !w.document.querySelector("#btnPronounce"));
    w.eval("openLesson({type:'pron', step: stepById('pron1')})");
    check("I3 trang phat am van du 43 am (nut .ph-btn, khung My mac dinh; 44 o khung Anh) (SUA 30/12 v330)", w.document.querySelectorAll("#phTable .ph-btn").length === 43 && w.eval("phAllOrder().length") === 44, String(w.document.querySelectorAll("#phTable .ph-btn").length));
  }

  console.log("\n== TỔNG: " + (total - fails) + " PASS / " + fails + " FAIL ==");
  process.exit(fails ? 1 : 0);
}
main();
