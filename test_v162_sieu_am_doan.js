/* v162: S20 PHAN 4 — 12 CHU DE SIEU AM DOAN THANH BAI NOI-CHAM (ELSA 7).
   Moi chu de EN (RB_PRON_TOPICS) co vong noi-cham sau ly thuyet: nghe phan
   biet (1 cau hoi nghe tu soan theo dung vi du + quy tac cua chu de) -> doc
   to 3 cau mau (cham tang 1 SR nhi phan) + TU DOI CHIEU BAT BUOC (nghe lai
   giong minh ghi bang MediaRecorder song song + dang song 2 duong mau/minh)
   -> noi tu do 1-2 cau (tu ghi am + tu doi chieu, khong cham diem gia).
   Khong mic -> nghe + go lai. Cau lap nhieu nhat vao So loi sai. Vong
   noi-cham khong tinh vao cong 80% (doneKey van la quiz pronTopic:band).
   Duong nguoi dung that: khach -> mo chu de Band 2,0 -> ly thuyet -> nut
   Vong noi-cham -> intro -> nghe phan biet (sai truoc, dung sau) -> doc to
   dung / sai / doc lai dung -> tu doi chieu (audio giong minh + 2 duong
   song) -> noi tu do (ghi am + phat lai) -> tong ket + vao quiz; khong mic
   (go lai); chu de cuoi Band 7,5+; duong quiz cu (#pronTopicStart) van
   nguyen (test_p0_sap_xep). jsdom khong co layout that nen "thay duoc" o
   day la: nut nam trong #app, khong hidden, khong display:none.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v162_sieu_am_doan.js */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }
function q(w, sel) { return w.document.querySelector(sel); }
function qa(w, sel) { return [...w.document.querySelectorAll(sel)]; }
function appTxt(w) { const el = w.document.querySelector("#app"); return (el && el.textContent || "").replace(/\s+/g, " "); }
function click(w, sel) { const el = w.document.querySelector(sel); if (!el) throw new Error("không thấy " + sel); el.click(); return el; }
function visible(w, sel) { const el = q(w, sel); return !!el && !el.hidden && el.style.display !== "none" && !!el.closest("#app"); }
const wait = (ms) => new Promise(r => setTimeout(r, ms));

function makeFakeIDB() {
  const stores = {};
  function req(result) { const r = { result, onsuccess: null, onerror: null }; setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; }
  return { open: () => { const r = req({ objectStoreNames: [], transaction: () => ({ objectStore: (n) => ({ getAll: () => req(stores[n] || []), put: (v) => { stores[n] = stores[n] || []; stores[n].push(v); return req(undefined); }, delete: (k) => { stores[n] = (stores[n] || []).filter(x => x.id !== k); return req(undefined); } }) }) }); setTimeout(() => r.onupgradeneeded && r.onupgradeneeded({ target: r }), 0); setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; } };
}
function loadWindow() {
  const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.indexedDB = makeFakeIDB();
  w.URL.createObjectURL = () => "blob:fake"; w.URL.revokeObjectURL = () => {};
  w.navigator.mediaDevices = { getUserMedia: () => Promise.resolve({ getTracks: () => [] }) };
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  class FakeSR { start() { const self = this; setTimeout(() => { if (self.onresult) self.onresult({ results: [[{ transcript: "" }]] }); }, 10); } stop() {} }
  w.SpeechRecognition = FakeSR; w.webkitSpeechRecognition = FakeSR;
  class FakeUtterance { constructor(text) { this.text = text; } }
  w.SpeechSynthesisUtterance = FakeUtterance;
  w.speechSynthesis = { speak: () => {}, cancel: () => {}, getVoices: () => [] };
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "Hi" }) });
  /* MediaRecorder gia: day 1 chunk chuoi de Blob co size > 0 -> giai ma duoc. */
  class FakeMR {
    constructor(stream, opts) { this.stream = stream; this.mimeType = (opts && opts.mimeType) || "audio/webm"; this.state = "inactive"; this.ondataavailable = null; this.onstop = null; }
    start() { this.state = "recording"; if (this.ondataavailable) this.ondataavailable({ data: "audio-chunk" }); } /* dong bo: SR co the dung ghi ngay sau khi start, chunk phai co san truoc do */
    stop() { this.state = "inactive"; if (this.onstop) this.onstop(); }
  }
  FakeMR.isTypeSupported = function () { return true; };
  w.MediaRecorder = FakeMR;
  w.AudioContext = class { constructor() {} decodeAudioData(buf) { return Promise.resolve({ getChannelData: () => { const a = new Float32Array(48000); for (let i = 0; i < a.length; i++) a[i] = 0.4 * Math.sin(i / 50); return a; } }); } close() {} };
  w.webkitAudioContext = w.AudioContext;
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const g71 = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"].map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
  w.eval(fs.readFileSync(path.join(BASE, "ielts-rebuild", "config.js"), "utf8") + "\n" +
    fs.readFileSync(path.join(BASE, "ielts-rebuild", "content.js"), "utf8") + "\n" +
    fs.readFileSync(path.join(DIR, "content-new.js"), "utf8") + "\n" + inlines + "\n" + g71);
  w.__supabaseReady = Promise.resolve(null);
  return w;
}
/* Stub SR theo hang doi transcript w.__srTx (ghi lai lang SR dung). */
function stubSr(w) {
  w.__srTx = []; w.__srLang = null;
  w.SpeechRecognition = function () {
    const self = this;
    this.lang = ""; this.interimResults = false; this.maxAlternatives = 1;
    this.start = function () {
      w.__srLang = self.lang;
      setTimeout(function () {
        const tx = w.__srTx.length ? w.__srTx.shift() : "";
        if (self.onresult) self.onresult({ results: [[{ transcript: tx }]] });
      }, 0);
    };
    this.stop = function () {};
  };
  w.webkitSpeechRecognition = w.SpeechRecognition;
}
async function land(w) {
  try { const lg = w.document.querySelector("#landGuest"); if (lg) lg.click(); const le = w.document.querySelector("#landEn"); if (le) le.click(); } catch (e) {}
  await wait(50);
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; render();"); } catch (e) { console.log("LAND_ERR", e.message); }
  await wait(50);
}
async function openTopic(w, band) {
  w.eval("openLesson({type:'skillPronTopic', band:'" + band + "', title:'Phát âm'})");
  await wait(80);
}
async function speakOk(w, tx) { w.__srTx = [tx]; click(w, "#ptSpeak"); await wait(150); }
async function speakWrong(w, tx) { w.__srTx = [tx]; click(w, "#ptSpeak"); await wait(150); }

(async function () {
  const swSrc = fs.readFileSync(path.join(DIR, "sw.js"), "utf8");
  check("cache v163 trong sw.js; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.indexOf('CACHE_VERSION = "ielts-cache-v359"') >= 0);
  const idxSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  check("code co nut mic noi-cham (data-pronmic)", (idxSrc.match(/data-pronmic/g) || []).length >= 1);
  check("khong co chuoi cam Wav2Vec2", idxSrc.indexOf("Wav2Vec2") < 0);

  /* ===== A. Du lieu: 12 chu de du focus/free/disc ===== */
  const w0 = loadWindow(); stubSr(w0); await land(w0);
  check("A1 RB_PRON_TOPICS.length = 13 (SUA 20/11 v225-fix: 12->13, them chu de phat am C2 Band 8,5)", w0.eval("RB_PRON_TOPICS.length") === 13);
  check("A2 moi chu de co focus + free + disc hop le (sent trong pham vi vi du, dap an trong pham vi lua chon)",
    w0.eval("RB_PRON_TOPICS.every(function(t){ return t.focus && t.free && t.disc && typeof t.disc.sent === 'number' && t.disc.sent < t.examples.length && t.disc.q && Array.isArray(t.disc.o) && t.disc.o.length >= 2 && t.disc.a >= 0 && t.disc.a < t.disc.o.length && t.disc.why; })") === true);

  /* ===== B. Ly thuyet Band 2,0: 2 nut, nut noi-cham la chinh ===== */
  const w = loadWindow(); stubSr(w); await land(w);
  await openTopic(w, "Band 2,0");
  check("B1 man ly thuyet co dong Vong noi-cham", appTxt(w).indexOf("Vòng nói-chấm") >= 0);
  check("B2 nut Vong noi-cham thay duoc + la nut chinh duy nhat", visible(w, "#pronTopicSpeak") && q(w, "#pronTopicSpeak").className.indexOf("btn-primary") >= 0);
  check("B3 quiz chu pron-topic da bo (SUA 11/12 v294)", !q(w, "#pronTopicStart"));

  /* ===== C. Intro + nghe phan biet: sai truoc ===== */
  click(w, "#pronTopicSpeak"); await wait(80);
  check("C1 intro liet ke du 3 buoc + ghi ro khong co diem may", appTxt(w).indexOf("Nghe phân biệt") >= 0 && appTxt(w).indexOf("Đọc to 3 câu mẫu") >= 0 && appTxt(w).indexOf("Nói tự do") >= 0 && appTxt(w).indexOf("không có điểm máy") >= 0);
  check("C2 intro co nut Bo qua vong noi-cham (loi thoat)", visible(w, "#ptSkipSpeak"));
  click(w, "#ptStart"); await wait(80);
  check("C3 man nghe phan biet co cau hoi dung chu de 2,0 + lua chon", appTxt(w).indexOf("record nhấn âm nào") >= 0 && qa(w, "[data-ptdisc]").length === 2);
  check("C4 nut Nghe mau + Nghe cham 0,5x thay duoc", visible(w, "#ptDiscPlay") && visible(w, "#ptDiscSlow"));
  click(w, "[data-ptdisc=\"1\"]"); await wait(80); /* dap an sai (a=0) */
  check("C5 tra loi sai: hien 'Chưa đúng' + ly do, khong cho chon lai", appTxt(w).indexOf("Chưa đúng") >= 0 && appTxt(w).indexOf("danh từ (bản ghi) nên nhấn âm đầu") >= 0 && qa(w, "[data-ptdisc]").length === 0);
  click(w, "#ptDiscNext"); await wait(80);

  /* ===== D. Vong doc to: dung -> sai -> doc lai dung ===== */
  check("D1 cau 1: nut Doc to co data-pronmic + thay duoc, co nut bo qua", visible(w, "#ptSpeak") && q(w, "#ptSpeak").getAttribute("data-pronmic") === "1" && visible(w, "#ptSkip"));
  check("D2 cau 1 co dong 'toc do binh thuong' chong san diem", appTxt(w).indexOf("tốc độ bình thường") >= 0);
  await speakOk(w, "This is a record.");
  check("D3 doc dung cau 1: verdict nghe ra + SR dung en-US", appTxt(w).indexOf("Máy nghe ra đúng câu này") >= 0 && w.__srLang === "en-US");
  check("D4 tu doi chieu: co audio giong minh + dang song 2 duong (mau + minh)", !!q(w, "#ptSelfAudio audio") && !!q(w, "#ptWave [data-lane=\"model\"]") && !!q(w, "#ptWave [data-lane=\"mine\"]"));
  check("D5a luot 1 dung: ghi ro khong thay loi, sang luot 3, CHUA co nut Cau tiep theo (v163 P1: con luot 3 doc lai ca cau)",
    appTxt(w).indexOf("Không thấy lỗi nào") >= 0 && visible(w, "#ptContinue"));
  click(w, "#ptContinue"); await wait(80);
  await speakOk(w, "This is a record.");
  check("D5 luot 3 dung: co nut Cau tiep theo, khong co nut Doc lai", !q(w, "#ptRetry") && visible(w, "#ptNext"));
  click(w, "#ptNext"); await wait(80);
  check("D6 sang cau 2/3", appTxt(w).indexOf("Câu 2/3") >= 0 && appTxt(w).indexOf("Please record this song.") >= 0);
  await speakWrong(w, "hello world");
  check("D7 doc sai cau 2: verdict chua nghe ra + co nut Doc lai", appTxt(w).indexOf("Máy chưa nghe ra đúng câu này") >= 0 && visible(w, "#ptRetry"));
  click(w, "#ptRetry"); await wait(80);
  check("D8 bam Doc lai: quay ve trang thai chua cham, nut Doc to lai co", visible(w, "#ptSpeak") && !q(w, "#ptNext"));
  await speakOk(w, "Please record this song.");
  check("D9 doc lai dung cau 2", appTxt(w).indexOf("Máy nghe ra đúng câu này") >= 0);
  click(w, "#ptContinue"); await wait(80); /* v163 P1: luot 1 dung -> con luot 3 doc lai ca cau */
  await speakOk(w, "Please record this song.");
  check("D9b luot 3 dung cau 2: co nut Cau tiep theo", visible(w, "#ptNext"));
  click(w, "#ptNext"); await wait(80);
  check("D10 sang cau 3/3", appTxt(w).indexOf("Câu 3/3") >= 0 && appTxt(w).indexOf("I have a present for you.") >= 0);
  await speakOk(w, "I have a present for you.");
  click(w, "#ptContinue"); await wait(80); /* v163 P1: luot 1 dung -> con luot 3 */
  await speakOk(w, "I have a present for you.");
  click(w, "#ptNext"); await wait(80);

  /* ===== E. Noi tu do + tong ket + vao quiz ===== */
  check("E1 man noi tu do co de bai dung chu de + toc do binh thuong + nut ghi am data-pronmic", appTxt(w).indexOf("record") >= 0 && appTxt(w).indexOf("tốc độ bình thường") >= 0 && visible(w, "#ptFreeRec") && q(w, "#ptFreeRec").getAttribute("data-pronmic") === "1");
  click(w, "#ptFreeRec"); await wait(60);
  check("E2 bam ghi: nut doi thanh Dung ghi", q(w, "#ptFreeRec").textContent.indexOf("Dừng ghi") >= 0);
  click(w, "#ptFreeRec"); await wait(150);
  check("E3 dung ghi: co audio giong minh + dang song cua minh", !!q(w, "#ptFreeAudio audio") && !!q(w, "#ptFreeWave svg"));
  click(w, "#ptFreeDone"); await wait(80);
  check("E4 tong ket: dung ngay lan dau 2/3, lap lai 1 lan, nghe phan biet can xem lai", appTxt(w).indexOf("Đúng ngay lần đầu: 2/3") >= 0 && appTxt(w).indexOf("Lặp lại: 1 lần") >= 0 && appTxt(w).indexOf("Nghe phân biệt: cần xem lại") >= 0);
  check("E5 tong ket: cau lap nhieu nhat vao So loi sai", w.eval("Object.keys(state.hard || {}).some(function(k){ return k.indexOf('pronTopicSpeak:Band 2,0') >= 0; })") === true);
  check("E6 skillDone pronTopicSpeak:Band 2,0 duoc danh dau", w.eval("!!(state.skillDone && state.skillDone['pronTopicSpeak:Band 2,0'])") === true);
  check("E7 tong ket ghi ro khong co diem may ve trong am/ngu dieu", appTxt(w).indexOf("không có điểm máy") >= 0);
  check("E8 tong ket KHONG nut quiz, co Quay lai ly thuyet (SUA 11/12 v294)", !q(w, "#ptToQuiz") && !!q(w, "#ptBackTheory"));

  /* ===== F. Nghe phan biet tra loi dung (cua so moi) ===== */
  const w2 = loadWindow(); stubSr(w2); await land(w2);
  await openTopic(w2, "Band 2,0");
  click(w2, "#pronTopicSpeak"); await wait(80);
  click(w2, "#ptStart"); await wait(80);
  click(w2, "[data-ptdisc=\"0\"]"); await wait(80);
  check("F1 tra loi dung nghe phan biet: hien 'Đúng!'", appTxt(w2).indexOf("✓ Đúng!") >= 0);

  /* ===== G. Khong mic: nghe + go lai, co nut tiep tuc ngay ===== */
  const w3 = loadWindow(); stubSr(w3); await land(w3);
  w3.eval("MR_HAS_AUDIO = false");
  await openTopic(w3, "Band 2,0");
  click(w3, "#pronTopicSpeak"); await wait(80);
  click(w3, "#ptStart"); await wait(80);
  click(w3, "[data-ptdisc=\"0\"]"); await wait(80); /* tra loi dung nghe phan biet roi moi sang vong noi */
  click(w3, "#ptDiscNext"); await wait(80);
  check("G1 khong mic: khong co nut Doc to, co o go + Kiem tra + Cau tiep theo ngay", !q(w3, "#ptSpeak") && visible(w3, "#ptType") && visible(w3, "#ptCheck") && visible(w3, "#ptSkip"));
  q(w3, "#ptType").value = "This is a record.";
  click(w3, "#ptCheck"); await wait(80);
  check("G2a go dung cau 1 luot 1: verdict nghe ra + sang luot 3, CHUA co nut Cau tiep theo (v163 P1)",
    appTxt(w3).indexOf("Máy nghe ra đúng câu này") >= 0 && appTxt(w3).indexOf("Không thấy lỗi nào") >= 0 && !q(w3, "#ptNext") && visible(w3, "#ptContinue"));
  click(w3, "#ptContinue"); await wait(80);
  q(w3, "#ptType").value = "This is a record.";
  click(w3, "#ptCheck"); await wait(80);
  check("G2 go dung cau 1 luot 3: verdict nghe ra + co nut Cau tiep theo", appTxt(w3).indexOf("Máy nghe ra đúng câu này") >= 0 && visible(w3, "#ptNext"));
  click(w3, "#ptNext"); await wait(80);
  q(w3, "#ptType").value = "sai hoan toan";
  click(w3, "#ptCheck"); await wait(80);
  check("G3 go sai cau 2: verdict chua nghe ra + nut Go lai (khong phai Doc lai)", appTxt(w3).indexOf("Máy chưa nghe ra đúng câu này") >= 0 && q(w3, "#ptRetry") && q(w3, "#ptRetry").textContent.indexOf("Gõ lại") >= 0);
  /* v163 P1: hoan thanh cau 2 theo phien 3 luot — go dung tu loi roi go lai ca cau */
  click(w3, "#ptContinue"); await wait(80);
  q(w3, "#ptType").value = "Please";
  click(w3, "#ptCheck"); await wait(80);
  click(w3, "#ptContinue"); await wait(80);
  q(w3, "#ptType").value = "Please record this song.";
  click(w3, "#ptCheck"); await wait(80);
  check("G3b go xong cau 2 theo 3 luot: co nut Cau tiep theo", visible(w3, "#ptNext"));
  click(w3, "#ptNext"); await wait(80);
  click(w3, "#ptSkip"); await wait(80); /* cau 3 bo qua -> man noi tu do */
  check("G4 man noi tu do khong mic: co o viet + nut Toi da noi xong", visible(w3, "#ptFreeText") && visible(w3, "#ptFreeDone"));
  click(w3, "#ptFreeDone"); await wait(80);
  check("G5 tong ket khong mic van xong + skillDone duoc danh dau", appTxt(w3).indexOf("Xong vòng nói-chấm!") >= 0 && w3.eval("!!(state.skillDone && state.skillDone['pronTopicSpeak:Band 2,0'])") === true);

  /* ===== H. Chu de cuoi Band 7,5+ + duong quiz cu ===== */
  const w4 = loadWindow(); stubSr(w4); await land(w4);
  await openTopic(w4, "Band 7,5+");
  click(w4, "#pronTopicSpeak"); await wait(80);
  click(w4, "#ptStart"); await wait(80);
  check("H1 chu de 7,5+ co cau hoi nghe phan biet rieng", appTxt(w4).indexOf("Khi trình bày luận điểm dài") >= 0);
  const w5 = loadWindow(); stubSr(w5); await land(w5);
  await openTopic(w5, "Band 2,0");
  check("H2 quiz chu da bo, chi vong noi-cham (SUA 11/12 v294)", !q(w5, "#pronTopicStart") && !!q(w5, "#pronTopicSpeak"));

  console.log("TONG V162: " + total + " PASS " + (total - fails) + " FAIL " + fails);
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error("ERROR", e); process.exit(2); });