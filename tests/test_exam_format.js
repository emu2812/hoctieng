// Test đợt sửa dạng thi: Nghe đủ câu cùng lúc, ghi âm + AI chấm Nói, AI chấm Viết, đồng hồ.
// Harness theo mẫu test_practice_exam.js (jsdom + eval inline, localStorage seed).
// Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_exam_format.js
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }
function txt(w, sel) { const el = w.document.querySelector(sel); return (el && el.textContent || "").replace(/\s+/g, " "); }
function bodyTxt(w) { return (w.document.body.textContent || "").replace(/\s+/g, " "); }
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
  // Tranh FileReader jsdom khong on dinh: doc blob ghi am tra thang base64 gia.
  w.eval("mrBlobToBase64 = function(blob, cb){ cb('AAAA'); };");
  /* (v304 S1) #landGuest/#landEn da bo; onboarding moi 1 man #onbOneCard.
     Dat entry moi: da chon track + xong onboarding. */
  try { w.eval("state.trackChosen=true; state.onboardingDone=true; saveState(); render();"); } catch (e) {}
  return w;
}
function goPractice(w) { w.eval("go('practice')"); }
function openG4(w) { const g4 = w.document.querySelector('#app details.g1-cluster[data-g6="G4"]'); if (g4) { g4.open = true; g4.dispatchEvent(new w.Event("toggle")); } } /* SUA 13/12 v300 N4: cum Thi (G4) bi park luc mo tab — mo cum truoc roi moi bam nut thi ben trong */
function openG3(w) { const g3 = w.document.querySelector('#app details.g1-cluster[data-g6="G3"]'); if (g3) { g3.open = true; g3.dispatchEvent(new w.Event("toggle")); } } /* SUA 13/12 v300 N4: cum Luyen nghe-nói-doc-viet (G3) bi park luc mo tab — mo cum truoc roi moi bam nut ky nang ben trong */
// Tra loi dung tat ca cau trong man thi Nghe dang moi (du cau cung luc).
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
  // ---- Suite A: ham thuan ----
  console.log("\n== Suite A: ham thuan ==");
  {
    const w = loadWindow();
    check("A1 examClockText: 0/60/90 giay", w.eval("examClockText(0)") === "0:00" && w.eval("examClockText(60000)") === "1:00" && w.eval("examClockText(90000)") === "1:30");
    check("A2 uoc luong tai cho: 5/9 tu khop = 56%, thieu vietnam", (() => {
      const r = w.eval("localSpeechEstimate('hello my name is linh', 'Hello. My name is Linh. I am from Vietnam.')");
      return r.pct === 56 && r.missing.indexOf("vietnam") >= 0;
    })());
    check("A3 gom pronounce theo cau: cau 1 1/2 (50%) kem issue, cau 2 2/3 (67%)", (() => {
      const s = w.eval("examSpeakSentences(['Hello world', 'I am fine'], [{word:'Hello',ok:true},{word:'world',ok:false},{word:'I',ok:true},{word:'am',ok:true},{word:'fine',ok:false}], [{word:'world',heard:'word',ipa:'wɜːld',sound:'w'}])");
      return s.length === 2 && s[0].pct === 50 && s[0].words[1].issue && s[0].words[1].issue.heard === "word" && s[1].pct === 67;
    })());
    check("A4 parseWritingReply: du 4 tieu chi + band chung 6,5 (dau phay)", (() => {
      const reply = "TIÊU CHÍ: Trả lời đúng yêu cầu đề | Band 6 | Đủ ý chính.\nTIÊU CHÍ: Mạch lạc và liên kết | Band 6,5 | Nối ý tốt.\nTIÊU CHÍ: Từ vựng | Band 6 | Đủ dùng.\nTIÊU CHÍ: Ngữ pháp và câu | Band 7 | Ít lỗi.\nBAND CHUNG: 6,5";
      const r = w.eval("parseWritingReply(" + JSON.stringify(reply) + ")");
      return r.full === true && r.overall === 6.5 && r.criteria.length === 4 && r.criteria[2].band === 6;
    })());
    check("A5 parseWritingReply thieu tieu chi -> full=false, khong bia band", (() => {
      const r = w.eval("parseWritingReply('TIÊU CHÍ: Từ vựng | Band 6 | Tốt.\\nTIÊU CHÍ: Ngữ pháp và câu | Band 6 | Ổn.')");
      return r.full === false && r.criteria.length === 2;
    })());
  }

  // ---- Suite B: buoi thi Nghe dang moi ----
  console.log("\n== Suite B: buoi thi Nghe dang moi ==");
  {
    const w = loadWindow();
    goPractice(w);
    openG4(w);
    click(w, '[data-phaseexam="1"]');
    click(w, '[data-phskill="listening"]');
    click(w, "#psStart");
    check("B1 man thi Nghe luat moi: chon duoc ngay trong luc nghe, Nop chi mo sau khi nghe xong, KHONG co nut 'Toi khong biet' trong phan thi (SUA 18/12 v306: 4->5 block .exam-q — cau 5 listeningPlus doi TF thanh MC, do bang probe_w_counts.js = 5 cau)", !!w.document.querySelector("#examClock") && all(w, ".exam-q").length === 5 && !w.document.querySelector("#quizBox") && !w.document.querySelector("[data-examdk]") && !!w.document.querySelector("#examListenDone"));
    click(w, "#examListenDone");
    // Doi dap an duoc: cau 1 chon dap an 0 roi chon dap an 1
    const b0 = w.document.querySelector('[data-examopt="0:0"]');
    const b1 = w.document.querySelector('[data-examopt="0:1"]');
    if (b0) b0.click();
    if (b1) b1.click();
    check("B2 dap an doi duoc truoc khi nop (ngay ca truoc khi bam Da nghe xong)", w.eval("curLesson.examAns[0].v") === 1);
    // Tra loi dung het (dot 2: phan thi khong con nut 'Toi khong biet')
    const qs = w.eval("__TEST_CONTENT.listeningPlus[curLesson.itemIdx].questions.filter(q=>q.type!=='TF')");
    const blocks = all(w, ".exam-q");
    blocks.forEach((blk, i) => {
      const q = qs[i];
      if (q.o) { const btn = blk.querySelector('[data-examopt$=":' + q.a + '"]'); if (btn) btn.click(); }
      else { const inp = blk.querySelector("[data-examinput]"); if (inp) { inp.value = String(q.answer).split("|")[0]; inp.dispatchEvent(new w.Event("input", { bubbles: true })); } }
    });
    check("B3 tra loi dung het, khong co cau dk nao", w.eval("curLesson.examAns[1]") && w.eval("curLesson.examAns[1].dk") !== true);
    click(w, "#examSubmit");
    check("B4 sau nop moi hien danh gia tung cau + dap an dung + loi giai (SUA 18/12 v306: 4/4->5/5 — cau 5 listeningPlus doi TF thanh MC)", bodyTxt(w).includes("Kết quả: 5/5 câu đúng") && bodyTxt(w).includes("Đáp án đúng:"));
    click(w, "#examContinue");
    const lr = w.eval("phaseRun.results.listening");
    check("B5 tiep tuc -> hub: Nghe 5/5 (SUA 18/12 v306: 4/4->5/5 — cau 5 listeningPlus doi TF thanh MC)", lr && lr.c === 5 && lr.n === 5, JSON.stringify(lr));
  }

  // ---- Suite C: buoi thi Noi co ghi am + AI cham (da dang nhap) ----
  console.log("\n== Suite C: buoi thi Noi + AI cham ==");
  {
    const scriptRef = (w) => {
      const sp = w.eval("__TEST_CONTENT.speaking[curLesson.itemIdx]");
      return w.eval("examSpeakRefLines(" + JSON.stringify(sp) + ")");
    };
    const w = loadWindow({ loggedIn: true, vip: true }); // v104: duong AI chi mo cho VIP
    goPractice(w);
    openG4(w);
    click(w, '[data-phaseexam="1"]');
    click(w, '[data-phskill="speaking"]');
    check("C1 man thi Noi chi co 1 nut chinh + dong ho Part (khong con spRecBtn/spStopBtn)", !!w.document.querySelector("#psSpoken") && !w.document.querySelector("#spRecBtn") && !w.document.querySelector("#spStopBtn") && !!w.document.querySelector("#examClock"));
    // Dung fetch pronounce tra ve words khop dung ref (tru 1 tu sai).
    const refLines = scriptRef(w);
    const refText = refLines.join(" ");
    const toks = refText.split(/\s+/).filter(Boolean);
    const words = toks.map((t, i) => ({ word: t, ok: i !== 1 }));
    const badWord = toks[1];
    const ai6 = "TIÊU CHÍ: Nói trôi chảy và mạch lạc | Band 6 | Khá liền mạch.\nTIÊU CHÍ: Từ vựng | Band 6 | Đủ dùng.\nTIÊU CHÍ: Ngữ pháp và câu | Band 6 | Ít lỗi.\nTIÊU CHÍ: Phát âm | Band 6 | Còn lệch vài âm.\nBAND CHUNG: 6\nTỐT: " + refLines[0] + " — Câu mở rõ ràng.\nSỬA: " + (refLines[1] || refLines[0]) + " — Phát âm chưa đúng vài từ — Sửa thành: " + (refLines[1] || refLines[0]) + "\nKHUYẾN NGHỊ: " + refLines[0] + " — Nên thêm từ nối để nói hay hơn — Viết lại: " + refLines[0];
    w.fetch = (url) => {
      const u = String(url || "");
      if (u.includes("pronounce")) return Promise.resolve({ ok: true, json: () => Promise.resolve({ score: 90, transcript: refText, words, issues: [{ word: badWord, heard: "???", ipa: "x", sound: "y" }] }) });
      return Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: ai6 }) });
    };
    click(w, "#psSpoken");
    await wait(30);
    check("C1b dang ghi: nut doi nhan thanh Dung va cham", txt(w, "#psSpoken") === "Dừng và chấm");
    click(w, "#psSpoken");
    await wait(200);
    check("C2 AI cham hien % + tung cau + tu lech kem chi tiet + trang thai Da cham xong (khong ket Dang cham)", bodyTxt(w).includes("AI chấm phát âm") && bodyTxt(w).includes("từ đúng") && bodyTxt(w).includes(badWord) && txt(w, "#spRecStatus").includes("Đã chấm xong") && !txt(w, "#spRecStatus").includes("Đang chấm") && txt(w, "#psSpoken") === "Tiếp tục → AI chấm 4 tiêu chí");
    click(w, "#psSpoken");
    check("C2b cham xong sang man AI cham 4 tieu chi, khong con tu danh gia", !!w.document.querySelector("#spAiBtn") && all(w, '[data-self^="ps:"]').length === 0);
    click(w, "#spAiBtn");
    await wait(200);
    check("C2c AI cham Noi 4 tieu chi + May uoc luong", bodyTxt(w).includes("PHẦN ỔN") && bodyTxt(w).includes("Máy ước lượng"));
    click(w, "#psSave");
    check("C3 xong Noi: band AI (May uoc luong) + kem diem AI phat am, khong tu danh gia", bodyTxt(w).includes("Đã xong — Band") && bodyTxt(w).includes("Máy ước lượng") && bodyTxt(w).includes("AI phát âm"));
  }

  // ---- Suite D: thi Noi chua dang nhap -> khong goi mang, chi uoc luong ----
  console.log("\n== Suite D: thi Noi chua dang nhap ==");
  {
    const w = loadWindow({ loggedIn: false });
    goPractice(w);
    openG4(w);
    click(w, '[data-phaseexam="1"]');
    click(w, '[data-phskill="speaking"]');
    click(w, "#psSpoken");
    await wait(30);
    // Gia ban ghi trinh duyet: noi dung 1 dong thi sinh.
    const sp = w.eval("__TEST_CONTENT.speaking[curLesson.itemIdx]");
    const firstCand = sp.lines.filter(l => !/examiner/i.test(l.who))[0];
    if (w.__testSR && w.__testSR.onresult) w.__testSR.onresult({ resultIndex: 0, results: [{ isFinal: true, 0: { transcript: firstCand.en } }] });
    click(w, "#psSpoken");
    await wait(200);
    check("D1 chua dang nhap: khong goi mang (fetch=0) + hien uoc luong tai cho, ghi ro chua phai AI cham + nut tiep tuc sang AI cham (khong tu danh gia)", w.__fetchCalls() === 0 && bodyTxt(w).includes("Ước lượng tại chỗ") && bodyTxt(w).includes("chưa phải AI chấm") && bodyTxt(w).includes("Đã chấm xong") && txt(w, "#psSpoken") === "Tiếp tục → AI chấm 4 tiêu chí");
  }

  // ---- Suite E: buoi thi Viet co AI cham ----
  console.log("\n== Suite E: buoi thi Viet + AI cham ==");
  {
    const aiReply = "TIÊU CHÍ: Trả lời đúng yêu cầu đề | Band 6 | Đủ ý chính.\nTIÊU CHÍ: Mạch lạc và liên kết | Band 6 | Nối ý ổn.\nTIÊU CHÍ: Từ vựng | Band 6 | Đủ dùng.\nTIÊU CHÍ: Ngữ pháp và câu | Band 6 | Ít lỗi.\nBAND CHUNG: 6";
    const w = loadWindow({ loggedIn: true, vip: true, aiReply }); // v104: duong AI chi mo cho VIP
    goPractice(w);
    openG4(w);
    click(w, '[data-phaseexam="1"]');
    click(w, '[data-phskill="writing"]');
    check("E0 man Viet co dong ho 40 phut", !!w.document.querySelector("#examClock"));
    w.document.querySelector("#psW1").value = "Task 1 text here.";
    w.document.querySelector("#psW2").value = "Task 2 text here.";
    click(w, "#psWritten");
    check("E1 man cham co nut AI cham Viet 4 tieu chi, khong con tu danh gia", !!w.document.querySelector("#aiWriteBtn") && txt(w, "#aiWriteBtn").includes("AI chấm Viết 4 tiêu chí") && all(w, '[data-self]').length === 0);
    click(w, "#aiWriteBtn");
    await wait(150);
    check("E2 AI cham du 4 tieu chi + 'May uoc luong'", bodyTxt(w).includes("Máy ước lượng") && bodyTxt(w).includes("Trả lời đúng yêu cầu đề") && bodyTxt(w).includes("Mạch lạc và liên kết"));
    click(w, "#psSave");
    check("E3 luu Viet theo AI: hub ghi 'May uoc luong'", bodyTxt(w).includes("Máy ước lượng"));
    // Chua dang nhap: bam AI cham thi khong goi mang.
    const w2 = loadWindow({ loggedIn: false });
    goPractice(w2);
    openG4(w2);
    click(w2, '[data-phaseexam="1"]');
    click(w2, '[data-phskill="writing"]');
    w2.document.querySelector("#psW1").value = "Task 1 text.";
    w2.document.querySelector("#psW2").value = "Task 2 text.";
    click(w2, "#psWritten");
    click(w2, "#aiWriteBtn");
    await wait(120);
    check("E4 chua dang nhap: AI cham khong goi mang + bao ro can dang nhap", w2.__fetchCalls() === 0 && bodyTxt(w2).includes("Cần đăng nhập"));
  }

  // ---- Suite F: dong ho o moi phan thi + het gio tu nop + bai luyen khong doi ----
  console.log("\n== Suite F: dong ho + het gio + bai luyen ==");
  {
    const w = loadWindow();
    goPractice(w);
    openG4(w);
    click(w, '[data-phaseexam="1"]');
    click(w, '[data-phskill="reading"]');
    click(w, "#psStart");
    check("F1 thi Doc buoi thi co dong ho", !!w.document.querySelector("#examClock"));
    // Dong ho rieng kiem tra het gio: dat 0,02 phut (~1,2 giay) tren man hinh Doc (da co #examClock).
    w.eval("window.__timeoutFired = false; examTimerStart('test-timeout', 0.02, function(){ window.__timeoutFired = true; });");
    await wait(2200);
    check("F2 het gio thi goi dung ham tu nop", w.eval("window.__timeoutFired") === true);
    // Thi thu: Nghe co dong ho + du cau cung luc.
    const wM = loadWindow();
    goPractice(wM);
    openG4(wM);
    /* P1b: lan thi thu dau moi moc la dang co huong dan (khong dong ho); test dinh dang thi bam gio nen dat mockGuidedDone truoc de mo dang bam gio. */
    wM.eval("state.mockGuidedDone = {'4.5': true};");
    click(wM, '[data-mocktest="4.5"]');
    click(wM, "#mkStart");
    const g0 = wM.eval("mockRun.listen.groups[0]");
    check("F3 thi thu Nghe co dong ho + du cau cung luc", !!wM.document.querySelector("#examClock") && all(wM, ".exam-q").length === g0.questions.length);
    // Bai luyen giu nguyen hoi tung cau.
    const wP = loadWindow();
    goPractice(wP);
    openG3(wP);
    click(wP, '[data-skillread="0"]');
    click(wP, "#readTheoryGo");
    click(wP, "#readStart");
    check("F4 bai luyen Doc van hoi tung cau (co #quizBox + chip Cau 1/)", !!wP.document.querySelector("#quizBox") && bodyTxt(wP).includes("Câu 1/"));
  }

  // ---- Suite G: thi thu Noi tung Part + Viet AI -> bang diem ----
  console.log("\n== Suite G: thi thu Noi tung Part + bang diem ==");
  {
    const aiReply = "TIÊU CHÍ: Trả lời đúng yêu cầu đề | Band 6 | Đủ ý.\nTIÊU CHÍ: Mạch lạc và liên kết | Band 6 | Ổn.\nTIÊU CHÍ: Từ vựng | Band 6 | Đủ.\nTIÊU CHÍ: Ngữ pháp và câu | Band 6 | Ít lỗi.\nBAND CHUNG: 6";
    const w = loadWindow({ loggedIn: true, vip: true, aiReply }); // v104: duong AI chi mo cho VIP
    goPractice(w);
    openG4(w);
    /* P1b: nhu Suite F — dat mockGuidedDone de mo dang thi bam gio (dinh dang test). */
    w.eval("state.mockGuidedDone = {'4.5': true};");
    click(w, '[data-mocktest="4.5"]');
    click(w, "#mkStart");
    // Lai het Nghe dang moi.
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
    // Lai het Doc dang moi dot 2 (nop-moi-cham, du cau cung luc).
    guard = 0;
    while (w.eval("mockRun.stage") === "read" && guard++ < 10) {
      const p = w.eval("mockRun.read.passages[mockRun.read.pi]");
      if (!p) break;
      if (!answerExamAllCorrect(w, () => p.questions)) break;
      click(w, "#examReadSubmit");
      click(w, "#examReadContinue");
    }
    check("G1 lai het Nghe + Doc thi thu, sang Viet", w.eval("mockRun.stage") === "write", "stage=" + w.eval("mockRun.stage"));
    if (w.eval("mockRun.stage") === "write") {
      w.document.querySelector("#mkW1").value = "Task 1 mock.";
      w.document.querySelector("#mkW2").value = "Task 2 mock.";
      click(w, "#mkWritten");
      click(w, "#aiWriteBtn");
      await wait(150);
      check("G2 Viet thi thu AI cham xong (May uoc luong)", bodyTxt(w).includes("Máy ước lượng"));
      click(w, "#mkWNext");
      check("G3 sang Noi Part 1/3 co dong ho tong + dong ho Part", w.eval("mockRun.stage") === "speak" && !!w.document.querySelector("#examClock") && !!w.document.querySelector("#examClockPart"), "stage=" + w.eval("mockRun.stage"));
      for (let p = 0; p < 3; p++) {
        let nxt = w.document.querySelector("#mkSpPartNext");
        if (!nxt) break;
        nxt.click();
        await wait(30);
        nxt = w.document.querySelector("#mkSpPartNext");
        if (nxt) nxt.click();
        await wait(250);
        nxt = w.document.querySelector("#mkSpPartNext");
        if (nxt) nxt.click();
      }
      check("G4 qua 3 Part Noi -> man AI cham 4 tieu chi, khong con tu danh gia", !!w.document.querySelector("#spAiBtn") && !!w.document.querySelector("#mkSNext") && all(w, '[data-self]').length === 0);
      w.fetch = (url) => {
        const u = String(url || "");
        if (u.includes("pronounce")) return Promise.resolve({ ok: true, json: () => Promise.resolve({ score: 80, transcript: "test", words: [], issues: [] }) });
        return Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "TIÊU CHÍ: Nói trôi chảy và mạch lạc | Band 6 | Khá liền mạch.\nTIÊU CHÍ: Từ vựng | Band 6 | Đủ dùng.\nTIÊU CHÍ: Ngữ pháp và câu | Band 6 | Ít lỗi.\nTIÊU CHÍ: Phát âm | Band 6 | Còn lệch vài âm.\nBAND CHUNG: 6\nTỐT: Hello — Câu mở rõ ràng.\nSỬA: test — Phát âm chưa đúng — Sửa thành: test.\nKHUYẾN NGHỊ: Hello — Nên thêm từ nối — Viết lại: Hello." }) });
      };
      click(w, "#spAiBtn");
      await wait(200);
      check("G4b AI cham Noi 4 tieu chi xong (May uoc luong)", bodyTxt(w).includes("Máy ước lượng"));
      click(w, "#mkSNext");
      check("G5 bang diem thi thu: Overall + Viet (May uoc luong) + gioi han", w.eval("mockRun.stage") === "sheet" && bodyTxt(w).includes("Overall ước lượng") && bodyTxt(w).includes("Máy ước lượng") && bodyTxt(w).includes("giới hạn"));
    }
  }

  console.log("\n== TỔNG: " + (total - fails) + " PASS / " + fails + " FAIL ==");
  process.exit(fails ? 1 : 0);
}
main();
