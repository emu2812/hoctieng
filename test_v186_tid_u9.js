/* v186: TID U9 — LISTENING: TÁCH LỖI NGHE VS LỖI PARAPHRASE + PHÂN LOẠI TỪ TRONG CHỮA NGHE CHÉP.
   Probe đi bằng ĐƯỜNG NGƯỜI DÙNG (mở bài nghe chép thật, gõ câu thật, bấm nút thật,
   mở Sổ lỗi sai thật).
   Kiểm: (a) chép sai từ yếu thì gắn nhãn "lỗi nghe — từ yếu"; (b) chép đúng mà sai
   đáp án thì gắn nhãn "lỗi paraphrase" + câu "Chép đúng hết mà vẫn sai"; (c) bỏ sót
   từ đệm thì bị tính sai ở chế độ nghiêm ngặt, và chế độ nghiêm ngặt CHỈ hiện ở bài
   có transcript thật (mẫu sample-en không có); (d) phân loại từ chỉ gắn khi có dữ
   liệu thật, không bịa (từ không phân loại được → null / chỉ "lỗi nghe" chung);
   (e) 4 track giống nhau về cấu trúc (track/strict/quiz/speak); (f) lỗi gắn nhãn đi
   vào Sổ lỗi sai đúng loại + hiển thị chip; (g) không nhãn VIP/trả phí, không khóa bài.
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v186_tid_u9.js
   tại ~/workspace/ielts-rebuild/ */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
const swSrc = fs.readFileSync(path.join(DIR, "sw.js"), "utf8");
const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const cnSrc = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }
function q(w, sel) { return w.document.querySelector(sel); }
function qa(w, sel) { return Array.from(w.document.querySelectorAll(sel)); }
function norm(s) { return String(s || "").replace(/\s+/g, " ").trim(); }
function appTxt(w) { const el = w.document.querySelector("#app"); return norm(el && el.textContent || ""); }
const wait = (ms) => new Promise(r => setTimeout(r, ms));

function makeFakeIDB() {
  const stores = {};
  function req(result) { const r = { result, onsuccess: null, onerror: null }; setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; }
  return { open: () => { const r = req({ objectStoreNames: [], transaction: () => ({ objectStore: (n) => ({ getAll: () => req(stores[n] || []), put: (v) => { stores[n] = stores[n] || []; stores[n].push(v); return req(undefined); }, delete: (k) => { stores[n] = (stores[n] || []).filter(x => x.id !== k); return req(undefined); } }) }) }); setTimeout(() => r.onupgradeneeded && r.onupgradeneeded({ target: r }), 0); setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; } };
}
function loadWindow(seedLS) {
  const html = htmlSrc;
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify(seedLS || { xp: 0, hard: {}, state: {}, lessons: {} }));
  w.indexedDB = makeFakeIDB();
  w.URL.createObjectURL = () => "blob:fake"; w.URL.revokeObjectURL = () => {};
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  class FakeUtterance { constructor(text) { this.text = text; } }
  w.SpeechSynthesisUtterance = FakeUtterance;
  w.__spoken = [];
  w.speechSynthesis = { speak: (u) => { w.__spoken.push({ text: u.text, lang: u.lang, rate: u.rate }); }, cancel: () => {}, getVoices: () => [] };
  class FakeMR {
    constructor(stream, opts) { this.stream = stream; this.mimeType = (opts && opts.mimeType) || "audio/webm"; this.state = "inactive"; this.ondataavailable = null; this.onstop = null; }
    start() { this.state = "recording"; if (this.ondataavailable) this.ondataavailable({ data: "audio-chunk" }); }
    stop() { this.state = "inactive"; if (this.onstop) this.onstop(); }
  }
  FakeMR.isTypeSupported = function () { return true; };
  w.MediaRecorder = FakeMR;
  w.AudioContext = class { constructor() {} decodeAudioData(buf) { return Promise.resolve({ getChannelData: () => { const a = new Float32Array(48000); for (let i = 0; i < a.length; i++) a[i] = 0.4 * Math.sin(i / 50); return a; } }); } close() {} };
  w.webkitAudioContext = w.AudioContext;
  w.fetch = function () { return Promise.resolve({ ok: true, status: 200, json: function () { return Promise.resolve({}); } }); };
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const g71 = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"].map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
  let evalErr = "";
  try {
    w.eval(fs.readFileSync(path.join(DIR, "config.js"), "utf8") + "\n" + /* SUA 07/12 v286: nạp config.js/content.js từ cây nháp thay cây cũ english-web-standalone do §3.9 */
      fs.readFileSync(path.join(DIR, "content.js"), "utf8") + "\n" +
      fs.readFileSync(path.join(DIR, "content-new.js"), "utf8") + "\n" + inlines + "\n" + g71 +
      "\n;window.__CONTENT = CONTENT;");
  } catch (e) { evalErr = e.message; }
  w.__supabaseReady = Promise.resolve({ auth: { getSession: function () { return Promise.resolve({ data: { session: { access_token: "tok-test" } } }); } } });
  w.__evalErr = evalErr;
  return w;
}
function ev(w, code) { return w.eval(code); }
async function clickSel(w, sel) { const b = q(w, sel); if (!b) return false; b.click(); await wait(120); return true; }
async function typeDictation(w, text) {
  const inp = q(w, "#dcInp"); if (!inp) return false;
  inp.value = text; const btn = q(w, "#dcCheck"); if (!btn) return false;
  btn.click(); await wait(120); return true;
}
async function openDictation(w, idx) {
  ev(w, "state.track='en'; state.trackChosen=true; saveState(); openLesson({type:'dictation', idx:" + idx + "});");
  await wait(150);
}
async function goReview(w, track) { ev(w, "state.track='" + track + "'; state.trackChosen=true; curTab='review'; curLesson=null; render();"); await wait(150); }

(async function () {
  /* ---------- C0. Cache + chuỗi cấm + code có mặt ---------- */
  check("C0-cache-v186; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.indexOf('CACHE_VERSION = "ielts-cache-v359"') >= 0, "sw.js phải bump ielts-cache-v201");
  check("C0-no-wav2vec2", htmlSrc.indexOf("Wav2Vec2") < 0 && cnSrc.indexOf("Wav2Vec2") < 0, "không có chuỗi cấm trong index/content-new");
  check("C0-u9-helpers", ["function u9ClassifyWord(", "function u9ClassifyDiff(", "function u9LabelHTML(", "function u9TrackOfLesson(", "function u9StrictAvailable(", "function u9QuizQuestions(", "function renderU9QuizPhase(", "function finishDictationNow(", "var U9_VIDEO_QUIZ", "function u9DoneSummaryHTML("].every(s => htmlSrc.indexOf(s) >= 0), "thiếu helper u9*");
  check("C0-u9-wired", htmlSrc.indexOf('id="dcStrict"') >= 0 && htmlSrc.indexOf("Chép đúng hết mà vẫn sai") >= 0 && htmlSrc.indexOf("u9LabelHTML(h)") >= 0 && htmlSrc.indexOf("l.idx * 1000 + 500 + qi") >= 0, "chưa nối U9 vào renderDictation / Sổ lỗi sai / khóa quiz (+500)");
  check("C0-u9-record", htmlSrc.indexOf("if (q.u9) __h0.u9 = q.u9") >= 0 && htmlSrc.indexOf('if (q && q.u9 === "paraphrase") return "understand"') >= 0, "recordQuizError / u3SuggestCause chưa nhận u9");

  /* ---------- A. Phân loại từ — hàm thật, dữ liệu thật ---------- */
  {
    const w = loadWindow(); await wait(100);
    check("A0-eval-ok", !w.__evalErr, "eval lỗi: " + w.__evalErr);
    const C = (code) => ev(w, code);
    check("A1-weak-en", C("u9ClassifyWord('the','en','','')") === "weak" && C("u9ClassifyWord('a','en','','')") === "weak" && C("u9ClassifyWord('of','en','lot','')") === "link", "the/a phải là từ yếu, 'of' sau 'lot' là nối âm");
    check("A2-s-ed-en", C("u9ClassifyWord('dogs','en','','')") === "s" && C("u9ClassifyWord('wanted','en','','')") === "ed" && C("u9ClassifyWord('played','en','','')") === "ed", "dogs=-s, wanted/played=-ed");
    check("A3-filler-number-en", C("u9ClassifyWord('oh','en','','')") === "filler" && C("u9ClassifyWord('wow','en','','')") === "filler" && C("u9ClassifyWord('twelve','en','','')") === "number" && C("u9ClassifyWord('12','en','','')") === "number", "oh/wow=từ đệm, twelve/12=số");
    check("A4-no-fabrication-en", C("u9ClassifyWord('apple','en','','')") === null && C("u9ClassifyWord('house','en','','')") === null && C("u9ClassifyWord('yes','en','','')") === null && C("u9ClassifyWord('need','en','','')") === null, "từ không có luật phải trả null (yes/need nằm trong danh sách loại trừ -s/-ed)");
    check("A5-zh", C("u9ClassifyWord('不','zh','','')") === "tone" && C("u9ClassifyWord('一','zh','','')") === "tone" && C("u9ClassifyWord('啊','zh','','')") === "filler" && C("u9ClassifyWord('吗','zh','','')") === "weak" && C("u9ClassifyWord('三','zh','','')") === "number" && C("u9ClassifyWord('学','zh','','')") === null, "ZH: 不/一=biến điệu, 啊=từ đệm, 吗=từ yếu, 三=số, 学=null");
    check("A6-tp", C("u9ClassifyWord('어','tp','','')") === "filler" && C("u9TpBatchimLink('밥','을')") === true && C("u9TpBatchimLink('사과','을')") === false && C("u9ClassifyWord('밥','tp','','을')") === "batchim" && C("u9ClassifyWord('사과','tp','','')") === null, "TP: 어=từ đệm, 밥+을=batchim/nối âm, 사과=null");
    const d1 = C("u9ClassifyDiff(\"Mai wakes up 6 o'clock every morning\", \"Mai wakes up at 6 o'clock every morning.\", 'en')");
    check("A7-diff-weak", d1 && d1.list.some(x => x.w === "at" && x.cls === "weak"), "thiếu 'at' phải phân loại từ yếu: " + JSON.stringify(d1));
    const d2 = C("u9ClassifyDiff('She has classrooms', 'She has 12 classrooms', 'en')");
    check("A8-diff-number", d2 && d2.list.some(x => x.w === "12" && x.cls === "number"), "thiếu '12' phải phân loại số: " + JSON.stringify(d2));
    const d3 = C("u9ClassifyDiff('She eats apple', 'She eats bread', 'en')");
    check("A9-diff-null", d3 && d3.list.some(x => x.w === "bread" && x.cls === null), "thiếu 'bread' không có luật → cls null, không bịa: " + JSON.stringify(d3));
    check("A10-tp-tokens", C("normWordsForDiff('밥을 먹어요').length") === 2, "normWordsForDiff phải tách được câu Hàn (trước v186 trả rỗng)");
    const mOff = C("dictMaskFor('She said oh my god wow that is great', 'hard', false, 'en')");
    const mOn = C("dictMaskFor('She said oh my god wow that is great', 'hard', true, 'en')");
    check("A11-mask-strict", mOff && mOff[0] === false && mOff[2] === false && mOff[5] === false && mOn && mOn[2] === true && mOn[5] === true, "chế độ thường: từ đệm luôn hiện; nghiêm ngặt: từ đệm bị che như từ thường: " + JSON.stringify(mOff) + " / " + JSON.stringify(mOn));
    check("A12-scaffold-tp", C("dictScaffold('밥을 먹어요', [false,true], {})") === "밥을 ＿＿＿", "từ Hàn bị che hiện 1 dấu ＿ cho mỗi âm tiết (먹어요 = 3 âm tiết)");
    ev(w, "speakAuto('안녕하세요', 1); speakAuto('你好', 1); speakAuto('Hello world', 1);");
    const spoken = w.__spoken;
    check("A13-speak-tp", spoken.length >= 3 && spoken[spoken.length - 3].lang === "ko-KR" && spoken[spoken.length - 2].lang === "zh-CN" && spoken[spoken.length - 1].lang === "en-US", "câu Hàn phải đọc ko-KR (trước v186 rơi về en-GB): " + JSON.stringify(spoken.slice(-3)));
  }

  /* ---------- B. Đường người dùng EN — bài kho 0: từ yếu → paraphrase ---------- */
  let wB;
  {
    wB = loadWindow(); await wait(100);
    check("B0-eval-ok", !wB.__evalErr, "eval lỗi: " + wB.__evalErr);
    await openDictation(wB, 0);
    check("B1-theory-note", appTxt(wB).indexOf("Chế độ nghiêm ngặt") >= 0 && appTxt(wB).indexOf("3 mức che từ") >= 0, "màn lý thuyết phải ghi chú chế độ nghiêm ngặt");
    await clickSel(wB, "#dcTheoryGo");
    check("B2-strict-present", !!q(wB, "#dcStrict"), "bài kho (transcript thật) phải có checkbox #dcStrict");
    await clickSel(wB, "#dcStrict");
    check("B3-strict-toggle", ev(wB, "curLesson.u9strict") === true && q(wB, "#dcStrict").checked === true, "bật nghiêm ngặt phải lưu vào l.u9strict");
    await clickSel(wB, "#dcStrict");
    check("B4-strict-toggle-off", ev(wB, "curLesson.u9strict") === false, "tắt nghiêm ngặt phải lưu false");
    const sents = ev(wB, "curLesson.sents");
    check("B5-sents", Array.isArray(sents) && sents.length === 5, "bài 0 có 5 câu: " + JSON.stringify(sents));
    await typeDictation(wB, "Mai wakes up 6 o'clock every morning");
    check("B6-weak-label", appTxt(wB).indexOf("Phân loại lỗi nghe") >= 0 && appTxt(wB).indexOf("từ yếu") >= 0 && appTxt(wB).indexOf("at") >= 0, "chép thiếu 'at' phải hiện nhãn từ yếu trong chữa từng từ");
    const h0 = ev(wB, "state.hard['quiz:dictation:0']");
    check("B7-hard-weak", h0 && h0.u9 === "weak" && h0.cause === "spelling", "lỗi câu 0 vào Sổ lỗi sai với u9=weak: " + JSON.stringify(h0));
    await clickSel(wB, "#dcNext");
    for (let i = 1; i < 5; i++) {
      await typeDictation(wB, sents[i]);
      check("B8-good-" + i, appTxt(wB).indexOf("Đúng ngay lần đầu") >= 0, "câu " + (i + 1) + " gõ đúng phải tính đúng ngay lần đầu");
      if (i < 4) await clickSel(wB, "#dcNext");
    }
    await clickSel(wB, "#dcFinish");
    check("B9-quiz-phase", appTxt(wB).indexOf("Kiểm tra hiểu sau khi chép") >= 0 && appTxt(wB).indexOf("What time does Mai wake up?") >= 0, "bấm Xem kết quả phải vào pha kiểm tra hiểu, câu 1 là giờ Mai thức dậy");
    const opts1 = qa(wB, "[data-u9opt]");
    check("B10-quiz-opts", opts1.length === 4, "mỗi câu hỏi hiểu có 4 đáp án");
    opts1[0].click(); await wait(120);
    check("B11-paraphrase-label", appTxt(wB).indexOf("Lỗi paraphrase") >= 0 && appTxt(wB).indexOf("Chép đúng hết mà vẫn sai") >= 0, "chép đúng 4/5 mà chọn sai đáp án phải gắn nhãn lỗi paraphrase + câu giải thích");
    const hq1 = ev(wB, "state.hard['quiz:dictation:500']");
    check("B12-hard-paraphrase", hq1 && hq1.u9 === "paraphrase" && hq1.cause === "understand", "lỗi paraphrase vào Sổ lỗi sai với u9=paraphrase, cause=understand: " + JSON.stringify(hq1));
    const h0b = ev(wB, "state.hard['quiz:dictation:0']");
    check("B13-no-key-collision", h0b && h0b.u9 === "weak", "lỗi quiz (khóa 500) không được ghi đè lỗi chép câu 0 (khóa 0): " + JSON.stringify(h0b));
    await clickSel(wB, "#u9Next");
    const qs = ev(wB, "window.__CONTENT.listeningPlus[0].questions");
    const opts2 = qa(wB, "[data-u9opt]");
    opts2[qs[1].a].click(); await wait(120);
    check("B14-quiz-correct", appTxt(wB).indexOf("✓ Đúng.") >= 0, "chọn đúng đáp án câu 2 phải hiện ✓ Đúng.");
    await clickSel(wB, "#u9Next");
    const opts3 = qa(wB, "[data-u9opt]");
    opts3[(qs[2].a + 1) % 4].click(); await wait(120);
    check("B15-paraphrase-again", appTxt(wB).indexOf("Lỗi paraphrase") >= 0, "câu 3 chọn sai (vẫn chép đúng 4/5) cũng là lỗi paraphrase");
    const hq3 = ev(wB, "state.hard['quiz:dictation:502']");
    check("B16-hard-paraphrase-3", hq3 && hq3.u9 === "paraphrase", "lỗi câu 3 vào Sổ lỗi sai u9=paraphrase: " + JSON.stringify(hq3));
    await clickSel(wB, "#u9Finish");
    check("B17-done-summary", appTxt(wB).indexOf("Xong bài nghe chép!") >= 0 && appTxt(wB).indexOf("Kiểm tra hiểu sau khi chép: 1/3 đúng") >= 0 && appTxt(wB).indexOf("Câu 1: lỗi paraphrase") >= 0 && appTxt(wB).indexOf("Câu 3: lỗi paraphrase") >= 0, "màn xong phải tóm tắt 1/3 đúng + liệt kê lỗi paraphrase từng câu");
    check("B18-done-state", ev(wB, "curLesson.done") === true, "sau pha quiz phải kết bài (l.done=true)");
    check("B19-no-vip", appTxt(wB).indexOf("VIP") < 0 && appTxt(wB).indexOf("trả phí") < 0, "không nhãn VIP/trả phí trong luồng nghe chép");
  }

  /* ---------- C. Chế độ nghiêm ngặt CHỈ ở bài có transcript thật ---------- */
  {
    const w = loadWindow(); await wait(100);
    const voaIdx = ev(w, "videoVOAEnsure().listen");
    await openDictation(w, voaIdx);
    await clickSel(w, "#dcTheoryGo");
    check("C1-voa-strict", !!q(w, "#dcStrict"), "VOA (phụ đề thật) phải có #dcStrict");
    check("C2-voa-track", ev(w, "u9TrackOfLesson(curLesson, window.__CONTENT.listeningPlus[curLesson.idx])") === "en" && ev(w, "u9StrictAvailable(curLesson, window.__CONTENT.listeningPlus[curLesson.idx])") === true, "VOA: track en, strict khả dụng");
    check("C3-voa-quiz", (function () { const qs = ev(w, "u9QuizQuestions(curLesson, window.__CONTENT.listeningPlus[curLesson.idx])"); return qs && qs.length === 3 && qs[0].q.indexOf("Andrew đã chuẩn bị gì cho chuyến công tác Brazil?") >= 0; })(), "VOA: pha quiz dùng 3 câu hỏi của bài đọc cặp"); /* SUA 07/12 v286: "Ai được tăng lương" -> "Andrew đã chuẩn bị gì cho chuyến công tác Brazil?" do transcript VOA viet lai 11 cau theo video that (QĐ-0612-24(3)); bai doc cap moi co 5 cau hoi Brazil, Q1 la cau nay */
    const smIdx = ev(w, "videoSampleEnsure().listen");
    await openDictation(w, smIdx);
    check("C4-sample-theory-note", appTxt(w).indexOf("chưa có phụ đề thật") >= 0, "mẫu sample-en phải ghi rõ chưa có phụ đề thật ở màn lý thuyết");
    await clickSel(w, "#dcTheoryGo");
    check("C5-sample-no-strict", !q(w, "#dcStrict") && appTxt(w).indexOf("chưa có phụ đề thật") >= 0, "mẫu sample-en KHÔNG được có #dcStrict, phải ghi rõ lý do");
    check("C6-sample-strict-false", ev(w, "u9StrictAvailable(curLesson, window.__CONTENT.listeningPlus[curLesson.idx])") === false, "u9StrictAvailable(sample-en) phải false");
    check("C7-sample-quiz", (function () { const qs = ev(w, "u9QuizQuestions(curLesson, window.__CONTENT.listeningPlus[curLesson.idx])"); return qs && qs.length === 3; })(), "sample-en vẫn có pha quiz từ bài đọc cặp (3 câu)");
  }

  /* ---------- D. VOA: bỏ sót từ đệm "well" (câu [1] transcript mới) → sai + nhãn từ đệm ---------- */
  /* SUA 07/12 v286: D-section doi tu cau cu "Oh, Andrew, I have some news." (khong con trong transcript VOA 11 cau) sang cau [1] "News can be any information that is, well, new to someone." — tu dem "well" da co trong U9_FILLERS (4b-D); co che gan nhan da probe la khong hong (u9ClassifyDiff tra {w:"well", cls:"filler", missing:true}). */
  {
    const w = loadWindow(); await wait(100);
    const voaIdx = ev(w, "videoVOAEnsure().listen");
    await openDictation(w, voaIdx);
    await clickSel(w, "#dcTheoryGo");
    const sents = ev(w, "curLesson.sents");
    const si = sents.findIndex(s => s.indexOf("that is, well, new to someone") >= 0);
    check("D1-well-sent", si >= 0, "phải tìm được câu 'News can be any information that is, well, new to someone.' trong VOA: " + JSON.stringify(sents));
    ev(w, "curLesson.si=" + si + "; render();"); await wait(120);
    await typeDictation(w, "News can be any information that is, new to someone.");
    check("D2-filler-wrong", appTxt(w).indexOf("Chưa đúng") >= 0, "gõ thiếu 'well' phải tính sai");
    check("D3-filler-label", appTxt(w).indexOf("từ đệm") >= 0 && appTxt(w).indexOf("well") >= 0, "từ đệm bị sót phải được gắn nhãn từ đệm trong chữa từng từ");
    const hk = "quiz:dictation:" + (voaIdx * 100 + si);
    const h = ev(w, "state.hard['" + hk + "']");
    check("D4-hard-filler", h && h.u9 === "filler", "lỗi bỏ sót từ đệm vào Sổ lỗi sai với u9=filler: " + JSON.stringify(h));
  }

  /* ---------- E. ZH: bỏ sót 啊 → sai + nhãn từ đệm; TP: đường thật ---------- */
  {
    const w = loadWindow(); await wait(100);
    const zhIdx = ev(w, "videoLinesEnsure('zh-e10').listen");
    check("E0-zh-track", ev(w, "videoTrackOf('zh-e10')") === "zh", "zh-e10 track zh");
    await openDictation(w, zhIdx);
    await clickSel(w, "#dcTheoryGo");
    check("E1-zh-strict", !!q(w, "#dcStrict"), "zh-e10 (phụ đề thật) phải có #dcStrict");
    const sents = ev(w, "curLesson.sents");
    const si = sents.findIndex(s => s.indexOf("啊") >= 0);
    check("E2-zh-a-sent", si >= 0, "phải tìm được câu chứa 啊 trong zh-e10");
    ev(w, "curLesson.si=" + si + "; render();"); await wait(120);
    const sent = sents[si];
    await typeDictation(w, sent.replace("啊", "").replace("，", "").trim());
    check("E3-zh-filler", appTxt(w).indexOf("Chưa đúng") >= 0 && appTxt(w).indexOf("từ đệm") >= 0, "gõ thiếu 啊 phải tính sai + nhãn từ đệm");
    const zhQs = ev(w, "u9QuizQuestions(curLesson, window.__CONTENT.listeningPlus[curLesson.idx])");
    check("E4-zh-quiz", zhQs && zhQs.length === 3 && zhQs[0].q.indexOf("Tiểu Ái nghỉ việc") >= 0 && zhQs[0].a === 0, "zh-e10: 3 câu hỏi hiểu tự soạn, câu 1 hỏi vì sao Tiểu Ái nghỉ việc, đáp án đúng là lương thấp + không chỗ phát triển");
    const tpIdx = ev(w, "videoLinesEnsure('tp-e10').listen");
    check("E5-tp-track", ev(w, "videoTrackOf('tp-e10')") === "tp" && ev(w, "videoTrackOf('tc-e5')") === "tc", "tp-e10 track tp, tc-e5 track tc");
    await openDictation(w, tpIdx);
    await clickSel(w, "#dcTheoryGo");
    check("E6-tp-strict", !!q(w, "#dcStrict"), "tp-e10 (phụ đề thật) phải có #dcStrict");
    await typeDictation(w, "안녕하세요?");
    check("E7-tp-wrong", appTxt(w).indexOf("Chưa đúng") >= 0 && appTxt(w).indexOf("Sửa chi tiết từng từ") >= 0, "TP: gõ sai câu đầu phải tính sai + có chữa từng từ (wordDiff Hàn đã sửa)");
    const hk = "quiz:dictation:" + (tpIdx * 100 + 0);
    const h = ev(w, "state.hard['" + hk + "']");
    check("E8-tp-hard", h && h.u9 === "listen", "TP: lỗi không phân loại được → u9=listen (chỉ 'lỗi nghe' chung, không bịa): " + JSON.stringify(h));
    const tcQs = ev(w, "U9_VIDEO_QUIZ['tc-e5']");
    const tpQs = ev(w, "U9_VIDEO_QUIZ['tp-e10']");
    check("E9-video-quiz-shape", tcQs && tcQs.length === 3 && tpQs && tpQs.length === 3 && tcQs.every(x => x.o.length === 4 && x.a >= 0 && x.a < 4 && x.why) && tpQs.every(x => x.o.length === 4 && x.a >= 0 && x.a < 4 && x.why), "câu hỏi hiểu tự soạn TC/TP: 3 câu/bài, 4 đáp án, đáp án hợp lệ, có why trích câu thoại");
  }

  /* ---------- F. Sổ lỗi sai hiển thị chip U9 đúng loại ---------- */
  {
    const w = wB;
    ev(w, "state.hard['quiz:dictation:0'].due = todayStr(); state.hard['quiz:dictation:500'].due = todayStr(); state.hard['quiz:dictation:502'].due = todayStr(); saveState();");
    await goReview(w, "en");
    const txt = appTxt(w);
    check("F1-chip-weak", txt.indexOf("Lỗi nghe") >= 0 && txt.indexOf("từ yếu") >= 0, "Sổ lỗi sai phải hiện chip 'Lỗi nghe — từ yếu' cho lỗi câu 0");
    check("F2-chip-paraphrase", txt.indexOf("Lỗi paraphrase") >= 0, "Sổ lỗi sai phải hiện chip 'Lỗi paraphrase' cho lỗi hiểu");
    check("F3-error-listed", txt.indexOf("Nghe chép: Mai wakes up") >= 0, "Sổ lỗi sai phải liệt kê đúng lỗi nghe chép đã gắn nhãn");
  }

  console.log("\n==== v186 TID U9: " + total + " checks, " + fails + " FAIL ====");
  if (fails) { console.log("RESULT: FAIL"); process.exitCode = 1; }
  else console.log("RESULT: PASS");
})();