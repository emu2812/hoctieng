/* v184: TID U3 — PHÂN LOẠI LỖI THEO NGUYÊN NHÂN TRONG SỔ LỖI SAI.
   Probe đi bằng ĐƯỜNG NGƯỜI DÙNG (ghi lỗi thật qua recordQuizError /
   tcAddHard / tpAddHard, mở tab Ôn tập thật, bấm ô chọn thật, làm 1 bài
   ngữ pháp thật tới màn tổng kết).
   Kiểm: (a) gợi ý nguyên nhân theo quy tắc đúng (EN/ZH theo lessonId, TC/TP
   theo step kind); (b) Sổ lỗi sai gom đúng nhóm theo nguyên nhân, bấm vào
   nhóm thấy đúng lỗi; (c) đổi được nguyên nhân, lưu đúng; (d) lỗi cũ chưa
   phân loại vào "Chưa phân loại", không tự gán; (e) 5 câu hỏi "vì sao sai"
   hiện ở màn tổng kết sau bài sai, trả lời tùy chọn, không khóa bài;
   (f) luật SRS không đổi (sai ở ôn đúng ngày -> nấc giữ nguyên, chuỗi về 0,
   hẹn mai); (g) 4 track giống nhau về cấu trúc; (h) không nhãn VIP/trả phí.
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v184_tid_u3.js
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
    w.eval(fs.readFileSync(path.join(BASE, "ielts-rebuild", "config.js"), "utf8") + "\n" +
      fs.readFileSync(path.join(BASE, "ielts-rebuild", "content.js"), "utf8") + "\n" +
      fs.readFileSync(path.join(DIR, "content-new.js"), "utf8") + "\n" + inlines + "\n" + g71 +
      "\n;window.__CONTENT = CONTENT;");
  } catch (e) { evalErr = e.message; }
  w.__supabaseReady = Promise.resolve({ auth: { getSession: function () { return Promise.resolve({ data: { session: { access_token: "tok-test" } } }); } } });
  w.__evalErr = evalErr;
  return w;
}
function ev(w, code) { return w.eval(code); }
async function goReview(w, track) { ev(w, "state.track='" + track + "'; state.trackChosen=true; curTab='review'; curLesson=null; render();"); await wait(120); }
async function clickSel(w, sel) { const b = q(w, sel); if (!b) return false; b.click(); await wait(120); return true; }
/* Lấy HTML của cụm <details> có tiêu đề chứa label (nhóm nguyên nhân). */
function groupHTML(w, label) {
  const d = qa(w, "#app details").filter(function (el) { const s = el.querySelector("summary"); return s && norm(s.textContent).indexOf(label) >= 0; })[0];
  return d ? norm(d.textContent) : "";
}
/* Lấy text của khối 5 câu hỏi "Vì sao mình sai?" (details riêng của U3). */
function u3WhyBlockText(w) {
  const d = qa(w, "#app details").filter(function (el) { const s = el.querySelector("summary"); return s && norm(s.textContent).indexOf("Vì sao mình sai?") >= 0; })[0];
  return d ? norm(d.textContent) : "";
}

(async function () {
  /* ---------- C0. Cache + chuỗi cấm + code có mặt ---------- */
  check("C0-cache-v184; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.indexOf('CACHE_VERSION = "ielts-cache-v359"') >= 0, "sw.js phải bump ielts-cache-v201");
  check("C0-no-wav2vec2", htmlSrc.indexOf("Wav2Vec2") < 0 && cnSrc.indexOf("Wav2Vec2") < 0, "không có chuỗi cấm trong index/content-new");
  check("C0-u3-helpers", htmlSrc.indexOf("function u3SuggestCause(") >= 0 && htmlSrc.indexOf("function u3GroupsHTML(") >= 0 && htmlSrc.indexOf("function u3WhyQuestionsHTML(") >= 0 && htmlSrc.indexOf("function u3CauseSelectHTML(") >= 0, "thiếu helper U3");
  check("C0-record-en", htmlSrc.indexOf('u3EnsureCause(__h0, lessonId, q, "en")') >= 0, "recordQuizError phải gán nguyên nhân");
  check("C0-record-zh", htmlSrc.indexOf('u3EnsureCause(__zh0, lessonId, q, "zh")') >= 0, "recordZhQuizError phải gán nguyên nhân");
  check("C0-record-tc-tp", htmlSrc.indexOf('u3EnsureCauseTcTp(__tcH, "tc")') >= 0 && htmlSrc.indexOf('u3EnsureCauseTcTp(__tpH, "tp")') >= 0, "tcAddHard/tpAddHard phải gán nguyên nhân");
  check("C0-summary-why", htmlSrc.indexOf("u3WhyQuestionsHTML()") >= 0, "finishSummaryHTML phải gọi u3WhyQuestionsHTML");

  /* ---------- A. EN: gợi ý nguyên nhân theo quy tắc (ghi lỗi thật) ---------- */
  {
    const w = loadWindow(); await wait(100);
    check("A0-eval-ok", !w.__evalErr, "eval lỗi: " + w.__evalErr);
    ev(w, "state.xp=5; state.track='en'; state.trackChosen=true; saveState();");
    ev(w, "recordQuizError('typing', 0, {q:'Gõ từ apple', o:['apple'], a:0, why:'Từ đúng là apple.'});");
    ev(w, "recordQuizError('gram0', 0, {q:'I ___ Nam.', o:['am','is'], a:0, why:'I đi với am.'});");
    ev(w, "recordQuizError('vocabMulti:0', 0, {q:'apple nghĩa là gì?', o:['táo','cam'], a:0, why:'apple — táo.'});");
    ev(w, "recordQuizError('vocabMulti:0', 1, {q:'banana nghĩa là gì?', o:['chuối','táo'], a:0, why:'banana — chuối.'});");
    ev(w, "recordQuizError('read:0', 0, {q:'Cửa hàng mở lúc 6 giờ?', o:['True','False','Not Given'], a:0, why:'Đoạn A: mở lúc 6 giờ.'});");
    ev(w, "recordQuizError('read:1', 0, {q:'Ai mở cửa hàng?', o:['Bà Hoa','Ông Nam'], a:0, why:'Bà Hoa mở cửa hàng.'});");
    ev(w, "recordQuizError('listen0', 0, {q:'Nghe: từ nào là red?', o:['red','read'], a:0, why:'red.'});");
    const H = function (k) { return ev(w, "state.hard['" + k + "']"); };
    check("A1-typing-spelling", H("quiz:typing:0") && H("quiz:typing:0").cause === "spelling" && H("quiz:typing:0").causeBy === "rule", JSON.stringify(H("quiz:typing:0")));
    check("A2-gram-grammar", H("quiz:gram0:0") && H("quiz:gram0:0").cause === "grammar", JSON.stringify(H("quiz:gram0:0")));
    check("A3-vocabMulti-vocab", H("quiz:vocabMulti:0:0") && H("quiz:vocabMulti:0:0").cause === "vocab" && H("quiz:vocabMulti:0:1") && H("quiz:vocabMulti:0:1").cause === "vocab", "2 lỗi từ vựng phải cùng cause vocab");
    check("A4-read-notgiven-trap", H("quiz:read:0:0") && H("quiz:read:0:0").cause === "trap", JSON.stringify(H("quiz:read:0:0")));
    check("A5-read-plain-understand", H("quiz:read:1:0") && H("quiz:read:1:0").cause === "understand", JSON.stringify(H("quiz:read:1:0")));
    check("A6-listen-understand", H("quiz:listen0:0") && H("quiz:listen0:0").cause === "understand", JSON.stringify(H("quiz:listen0:0")));
    /* Lỗi cũ (ghi trực tiếp, không qua recordQuizError) KHÔNG có cause. */
    ev(w, "state.hard['quiz:old:0'] = {kind:'quiz', lesson:'test', qi:0, q:'Câu cũ chưa phân loại', options:['A','B'], a:0, why:'...', streak:0, level:0, fails:1, due: todayStr()}; saveState();");
    check("A7-loi-cu-khong-cause", H("quiz:old:0") && !H("quiz:old:0").cause, "lỗi cũ không được tự gán nguyên nhân");
    /* Mục kind srs (câu đã học — ôn lại) không phải lỗi làm bài. */
    ev(w, "state.hard['srs:w:apple'] = {kind:'srs', lesson:'myWords', qi:'w:apple', q:'Từ đã lưu: apple — nghĩa tiếng Việt là gì?', options:['táo','cam'], a:0, why:'apple — táo', streak:0, level:0, fails:0, due: todayStr()}; saveState();");
    /* Đưa các lỗi về đến hạn hôm nay (recordQuizError hẹn mai); riêng câu
       nghe để lại chưa đến hạn để nhóm nhiều nhất (từ vựng, 2 lỗi) là duy nhất. */
    ev(w, "Object.keys(state.hard).forEach(function(k){ state.hard[k].due = todayStr(); }); state.hard['quiz:listen0:0'].due = addDaysStr(todayStr(), 1); saveState();");
    await goReview(w, "en");
    const txt = appTxt(w);
    check("B1-nhom-vocab", groupHTML(w, "Thiếu từ vựng").indexOf("banana nghĩa là gì?") >= 0 && groupHTML(w, "Thiếu từ vựng").indexOf("apple nghĩa là gì?") >= 0, "nhóm Thiếu từ vựng phải chứa 2 lỗi từ vựng");
    check("B2-nhom-trap", groupHTML(w, "Bẫy NOT GIVEN").indexOf("Cửa hàng mở lúc 6 giờ?") >= 0, "nhóm Bẫy NOT GIVEN phải chứa câu TFNG");
    check("B3-nhom-grammar", groupHTML(w, "Ngữ pháp").indexOf("I ___ Nam.") >= 0, "nhóm Ngữ pháp phải chứa câu ngữ pháp");
    check("B4-nhom-spelling", groupHTML(w, "Chính tả").indexOf("Gõ từ apple") >= 0, "nhóm Chính tả phải chứa câu gõ từ");
    check("B5-nhom-understand", groupHTML(w, "Hiểu nhầm").indexOf("Ai mở cửa hàng?") >= 0, "nhóm Hiểu nhầm (đến hạn) phải chứa câu đọc thường");
    check("B5b-undue-con-nghe", appTxt(w).indexOf("Nghe: từ nào là red?") >= 0, "câu nghe chưa đến hạn vẫn phải hiện ở mục chưa đến hạn");
    check("B6-chua-phan-loai", groupHTML(w, "Chưa phân loại").indexOf("Câu cũ chưa phân loại") >= 0, "lỗi cũ phải vào nhóm Chưa phân loại");
    check("B7-top-cause", txt.indexOf("Nhóm lỗi nhiều nhất: Thiếu từ vựng (2 lỗi)") >= 0, "dòng nhóm lỗi nhiều nhất phải là Thiếu từ vựng (2 lỗi)");
    /* SUA v267 TRIAGE-B (D-D10): dong stylistic CHI hien khi nhom stylistic co
       it nhat 1 loi; hien chua co cause nao map vao nhom nay (U3_CAUSES chi co
       6 cause global/local) nen dong tam an — khong hien "(0 lỗi)" nua. */
    check("B8-stylistic-trong", txt.indexOf("Đúng ngữ pháp nhưng chưa tự nhiên") < 0, "nhom stylistic an khi 0 loi (D-D10: khong hien dang trong '(0 lỗi)' nua)");
    check("B8b-stylistic-con-dinh-nghia", ev(w, "U3_GROUPS.some(function(g){return g.k==='stylistic' && g.label==='Đúng ngữ pháp nhưng chưa tự nhiên';})"), "dinh nghia nhom stylistic van con trong U3_GROUPS (chi tam an khi 0 loi)");
    check("B9-nhom-co-nhan-tid", txt.indexOf("Sai nghĩa toàn câu") >= 0 && txt.indexOf("Lỗi nhỏ, vẫn hiểu được") >= 0, "mỗi nhóm phải ghi thẻ nhóm TID");
    check("B10-srs-rieng", groupHTML(w, "Câu đã học — ôn lại").indexOf("Từ đã lưu: apple") >= 0, "mục srs giữ riêng, không gom vào nhóm nguyên nhân");
    const sels = qa(w, '[data-u3-cause][data-u3-store="hard"]');
    check("B11-select-du", sels.length === 8, "phải có 8 ô chọn nguyên nhân (8 lỗi quiz: 7 đến hạn + 1 chưa đến hạn), có " + sels.length);
    const selVocab = q(w, '[data-u3-cause][data-u3-key="quiz:vocabMulti:0:0"]');
    check("B12-select-gia-tri", !!selVocab && selVocab.value === "vocab", "ô chọn lỗi từ vựng phải đang chọn vocab");
    check("B13-goi-y-theo-quy-tac", txt.indexOf("Gợi ý theo quy tắc — bạn sửa lại được.") >= 0, "lỗi gợi ý theo quy tắc phải ghi rõ");
    check("B14-khong-vip", txt.indexOf("VIP") < 0 && txt.indexOf("trả phí") < 0 && txt.indexOf("nâng cấp") < 0, "tab Ôn tập EN không có nhãn VIP/trả phí/nâng cấp");
    /* Đổi nguyên nhân bằng ô chọn thật -> lưu đúng + gom lại đúng nhóm. */
    if (selVocab) {
      selVocab.value = "grammar";
      selVocab.dispatchEvent(new w.Event("change", { bubbles: true }));
      await wait(150);
    }
    const H2 = ev(w, "state.hard['quiz:vocabMulti:0:0']");
    check("B15-doi-cause-luu", H2 && H2.cause === "grammar" && H2.causeBy === "user", JSON.stringify(H2));
    check("B16-doi-cause-gom-lai", groupHTML(w, "Ngữ pháp").indexOf("apple nghĩa là gì?") >= 0, "đổi xong, lỗi phải chuyển sang nhóm Ngữ pháp");
    check("B17-top-cause-sau-doi", appTxt(w).indexOf("Nhóm lỗi nhiều nhất: Ngữ pháp (2 lỗi)") >= 0, "sau khi đổi, nhóm nhiều nhất phải là Ngữ pháp (2 lỗi)");
  }

  /* ---------- C. Bài ngữ pháp thật -> màn tổng kết có 5 câu hỏi ---------- */
  {
    const w = loadWindow(); await wait(100);
    check("C0-eval-ok", !w.__evalErr, "eval lỗi: " + w.__evalErr);
    ev(w, "state.xp=5; state.track='en'; state.trackChosen=true; saveState();");
    ev(w, "openLesson({type:'grammar', step:{id:'gram0', title:'Ngữ pháp', type:'Ngữ pháp'}, gIdx:0});");
    await wait(120);
    check("C1-ly-thuyet", !!q(w, "#gramStart"), "màn lý thuyết ngữ pháp phải có nút Vào luyện tập");
    await clickSel(w, "#gramStart");
    check("C2-quiz-hien", qa(w, "#quizBox .q-opt").length >= 2, "vào luyện tập phải thấy đáp án trắc nghiệm");
    /* Trả lời 8 câu: câu 1 sai lần đầu rồi sửa đúng, 7 câu còn lại đúng ngay. */
    for (let n = 0; n < 8; n++) {
      const lq = ev(w, "curLesson");
      const qq = lq && lq.clRetryOrig ? lq.clRetryOrig[lq.qi || 0] : null;
      if (!qq) break;
      const wrong = function () { const b = qa(w, "#quizBox .q-opt").filter(function (x) { return +x.dataset.i === (qq.a + 1) % qq.o.length; })[0]; if (b) b.click(); };
      const right = function () { const b = qa(w, "#quizBox .q-opt").filter(function (x) { return +x.dataset.i === qq.a; })[0]; if (b) b.click(); };
      if (n === 0) { wrong(); await wait(60); right(); } else { right(); }
      await wait(60);
      await clickSel(w, "#quizNext");
      await wait(80);
    }
    const sumTxt = appTxt(w);
    check("C3-tong-ket-co", sumTxt.indexOf("Hoàn thành bài luyện!") >= 0, "phải tới màn tổng kết sau 8 câu");
    check("C4-5-cau-hoi", sumTxt.indexOf("Vì sao mình sai? Tự hỏi 5 câu này") >= 0, "tổng kết phải có khối 5 câu hỏi vì sao sai");
    check("C5-cau1-vocab", sumTxt.indexOf("Có phải vì thiếu từ vựng?") >= 0, "câu 1: thiếu từ vựng");
    check("C6-cau2-synonym", sumTxt.indexOf("Có phải vì bỏ lỡ từ đồng nghĩa?") >= 0, "câu 2: bỏ lỡ từ đồng nghĩa");
    check("C7-cau3-doc-nham", sumTxt.indexOf("Có phải vì đọc nhầm câu hỏi?") >= 0, "câu 3: đọc nhầm câu hỏi");
    check("C8-cau4-grammar", sumTxt.indexOf("Có phải vì lỗi ngữ pháp?") >= 0, "câu 4: lỗi ngữ pháp");
    check("C9-cau5-spelling", sumTxt.indexOf("Có phải vì viết sai chính tả?") >= 0, "câu 5: viết sai chính tả");
    check("C10-khong-bat-buoc", sumTxt.indexOf("không bắt buộc") >= 0 && sumTxt.indexOf("không khóa bài") >= 0, "5 câu phải ghi rõ tùy chọn, không khóa bài");
    check("C11-cau-sai-vao-so", sumTxt.indexOf("Câu chưa vững (1)") >= 0, "tổng kết phải liệt kê 1 câu chưa vững");
    check("C12-lam-lai-mo", !!q(w, "#btnRedo"), "màn tổng kết vẫn có nút Làm lại (không khóa bài)");
    const herr = ev(w, "state.hard['quiz:gram0:0']");
    check("C13-loi-that-cause-grammar", herr && herr.cause === "grammar" && herr.causeBy === "rule", "lỗi ghi từ bài thật phải có cause grammar: " + JSON.stringify(herr));
    check("C14-khong-vip-u3", u3WhyBlockText(w).indexOf("trả phí") < 0 && u3WhyBlockText(w).indexOf("nâng cấp") < 0 && u3WhyBlockText(w).indexOf("VIP") < 0, "khối 5 câu hỏi U3 không có nhãn trả phí/nâng cấp/VIP (chữ 'trả phí' ở khối rương U8 là câu 'Không tường trả phí' có sẵn, không phải nhãn U3)");
    /* Tổng kết không có câu sai thì KHÔNG hiện 5 câu hỏi. */
    const noWrong = ev(w, "finishSummaryHTML('Xong!', '<p>Đúng hết.</p>', '', {})");
    check("C15-khong-sai-khong-hien", String(noWrong).indexOf("Vì sao mình sai?") < 0, "bài không sai thì không hiện 5 câu hỏi");
  }

  /* ---------- D. Luật SRS M1 không đổi (sai ở ôn đúng ngày) ---------- */
  {
    const w = loadWindow(); await wait(100);
    const tomorrow = w.eval("addDaysStr(todayStr(), 1)");
    w.eval("state.hard = { 'quiz:test:0': { kind: 'quiz', streak: 1, level: 2, fails: 0, due: todayStr() } };");
    w.eval("hardJudge('quiz:test:0', false);");
    let h = w.eval("state.hard['quiz:test:0']");
    check("D1-hardJudge-sai-nac-giu", h.level === 2, JSON.stringify(h));
    check("D2-hardJudge-sai-chuoi-0-hen-mai", h.streak === 0 && h.fails === 1 && h.due === tomorrow, JSON.stringify(h) + " tomorrow=" + tomorrow);
    w.eval("state.zhHard = { 'quiz:zh:0': { kind: 'quiz', streak: 1, level: 2, fails: 0, due: todayStr() } };");
    w.eval("zhHardJudge('quiz:zh:0', false);");
    let zh = w.eval("state.zhHard['quiz:zh:0']");
    check("D3-zhHardJudge-sai-nac-giu", zh.level === 2 && zh.streak === 0 && zh.due === tomorrow, JSON.stringify(zh));
    w.eval("state.tcHard = [{ step: 'r0', q: 'q1', streak: 1, level: 2, fails: 0, due: todayStr() }];");
    w.eval("tcHardJudge90('r0', 'q1', false);");
    let tc = w.eval("state.tcHard[0]");
    check("D4-tcHardJudge90-sai-nac-giu", tc.level === 2 && tc.streak === 0 && tc.due === tomorrow, JSON.stringify(tc));
    w.eval("state.tpHard = [{ step: 'r0', q: 'q1', streak: 1, level: 2, fails: 0, due: todayStr() }];");
    w.eval("tpHardJudge90('r0', 'q1', false);");
    let tp = w.eval("state.tpHard[0]");
    check("D5-tpHardJudge90-sai-nac-giu", tp.level === 2 && tp.streak === 0 && tp.due === tomorrow, JSON.stringify(tp));
  }

  /* ---------- E. ZH: gợi ý + gom nhóm + nhãn bẫy riêng ---------- */
  {
    const w = loadWindow(); await wait(100);
    ev(w, "state.xp=5; state.track='zh'; state.trackChosen=true; saveState();");
    ev(w, "recordZhQuizError('zhPh:0', 0, {q:'Pinyin của 你 là gì?', o:['ni3','li3'], a:0, why:'nǐ.'});");
    ev(w, "recordZhQuizError('zhFace:0', 0, {q:'Chữ 好 nghĩa là gì?', o:['tốt','xấu'], a:0, why:'好 — tốt.'});");
    ev(w, "recordZhQuizError('zhChapterTest:0', 0, {q:'Nhà Tiểu Minh ở tầng mấy?', o:['Tầng 2','Tầng 3'], a:1, why:'在三楼: ở tầng 3.'});");
    ev(w, "recordZhQuizError('zhVocabMulti:1', 0, {q:'Chữ 猫 nghĩa là gì?', o:['mèo','chó'], a:0, why:'猫 — mèo.'});");
    ev(w, "Object.keys(state.zhHard).forEach(function(k){ state.zhHard[k].due = todayStr(); }); saveState();");
    const Z = function (k) { return ev(w, "state.zhHard['" + k + "']"); };
    check("E1-zhPh-spelling", Z("quiz:zhPh:0:0") && Z("quiz:zhPh:0:0").cause === "spelling", JSON.stringify(Z("quiz:zhPh:0:0")));
    check("E2-zhFace-vocab", Z("quiz:zhFace:0:0") && Z("quiz:zhFace:0:0").cause === "vocab", JSON.stringify(Z("quiz:zhFace:0:0")));
    check("E2b-zhVocabMulti-vocab", Z("quiz:zhVocabMulti:1:0") && Z("quiz:zhVocabMulti:1:0").cause === "vocab", "từ vựng ZH (zhVocabMulti, chữ V hoa) phải gợi ý vocab: " + JSON.stringify(Z("quiz:zhVocabMulti:1:0")));
    check("E3-zhChapter-understand", Z("quiz:zhChapterTest:0:0") && Z("quiz:zhChapterTest:0:0").cause === "understand", JSON.stringify(Z("quiz:zhChapterTest:0:0")));
    await goReview(w, "zh");
    check("E4-nhom-zh-spelling", groupHTML(w, "Chính tả").indexOf("Pinyin của 你 là gì?") >= 0, "nhóm Chính tả ZH phải chứa câu pinyin");
    check("E5-nhom-zh-vocab", groupHTML(w, "Thiếu từ vựng").indexOf("Chữ 好 nghĩa là gì?") >= 0, "nhóm Thiếu từ vựng ZH phải chứa câu nhận mặt chữ");
    check("E6-nhan-bay-zh", appTxt(w).indexOf("Bẫy đáp án giống từ trong bài") >= 0, "ô chọn ZH phải dùng nhãn bẫy riêng của ZH");
    /* SUA v267 TRIAGE-B (D-D10): nhu tren — an khi 0 loi. */
    check("E7-stylistic-zh", appTxt(w).indexOf("Đúng ngữ pháp nhưng chưa tự nhiên") < 0, "tab ZH cung an nhom stylistic khi 0 loi (D-D10)");
    const selZh = q(w, '[data-u3-cause][data-u3-key="quiz:zhPh:0:0"]');
    check("E8-select-zh-co", !!selZh && selZh.value === "spelling", "ô chọn của câu pinyin ZH phải có và đang chọn spelling");
    if (selZh) {
      selZh.value = "format";
      selZh.dispatchEvent(new w.Event("change", { bubbles: true }));
      await wait(150);
    }
    const Z2 = ev(w, "state.zhHard['quiz:zhPh:0:0']");
    check("E9-doi-cause-zh-luu", Z2 && Z2.cause === "format" && Z2.causeBy === "user", JSON.stringify(Z2));
  }

  /* ---------- F. TC: gợi ý theo step kind + gom nhóm + nhãn bẫy số liệu ---------- */
  {
    const w = loadWindow(); await wait(100);
    ev(w, "state.xp=5; state.track='tc'; state.trackChosen=true; saveState();");
    ev(w, "tcAddHard('r0', 'Cuộc họp bắt đầu lúc 2020 giờ?', '2020', 'Trong email ghi 2020.');");
    ev(w, "tcAddHard('v0', 'Từ mới: invoice nghĩa là gì?', 'hóa đơn', 'invoice — hóa đơn.');");
    ev(w, "tcAddHard('g0', 'Please ___ the form.', 'complete', 'Sau please cần động từ nguyên mẫu.');");
    ev(w, "state.tcHard.forEach(function(h){ h.due = todayStr(); }); saveState();");
    const T = function (i) { return ev(w, "state.tcHard[" + i + "]"); };
    check("F1-tc-read-so-trap", T(0) && T(0).cause === "trap", JSON.stringify(T(0)));
    check("F2-tc-vocab", T(1) && T(1).cause === "vocab", JSON.stringify(T(1)));
    check("F3-tc-gram", T(2) && T(2).cause === "grammar", JSON.stringify(T(2)));
    await goReview(w, "tc");
    check("F4-nhom-tc-trap", groupHTML(w, "Bẫy số liệu").indexOf("Cuộc họp bắt đầu lúc 2020 giờ?") >= 0, "nhóm Bẫy số liệu TC phải chứa câu có số liệu");
    check("F5-nhom-tc-vocab", groupHTML(w, "Thiếu từ vựng").indexOf("invoice nghĩa là gì?") >= 0, "nhóm Thiếu từ vựng TC phải chứa câu từ vựng");
    check("F6-nhom-tc-grammar", groupHTML(w, "Ngữ pháp").indexOf("Please ___ the form.") >= 0, "nhóm Ngữ pháp TC phải chứa câu ngữ pháp");
    const selTc = q(w, '[data-u3-cause][data-u3-store="tcHard"][data-u3-idx="1"]');
    check("F7-select-tc-co", !!selTc && selTc.value === "vocab", "ô chọn TC phải có và đang chọn vocab");
    if (selTc) {
      selTc.value = "understand";
      selTc.dispatchEvent(new w.Event("change", { bubbles: true }));
      await wait(150);
    }
    check("F8-doi-cause-tc-luu", T(1) && T(1).cause === "understand" && T(1).causeBy === "user", JSON.stringify(T(1)));
  }

  /* ---------- G. TP: gợi ý theo step kind + gom nhóm + nhãn bẫy tiểu từ ---------- */
  {
    const w = loadWindow(); await wait(100);
    ev(w, "state.xp=5; state.track='tp'; state.trackChosen=true; saveState();");
    ev(w, "tpAddHard('r0', \"Điền đúng: '저는 학교___ 가요.'\", '에', 'Nơi đến dùng 에.');");
    ev(w, "tpAddHard('v0', 'Từ 가족 nghĩa là gì?', 'gia đình', '가족 — gia đình.');");
    ev(w, "state.tpHard.forEach(function(h){ h.due = todayStr(); }); saveState();");
    const P = function (i) { return ev(w, "state.tpHard[" + i + "]"); };
    check("G1-tp-read-tieu-tu-trap", P(0) && P(0).cause === "trap", JSON.stringify(P(0)));
    check("G2-tp-vocab", P(1) && P(1).cause === "vocab", JSON.stringify(P(1)));
    await goReview(w, "tp");
    check("G3-nhom-tp-trap", groupHTML(w, "Bẫy tiểu từ/thì gần giống").indexOf("저는 학교___ 가요") >= 0, "nhóm Bẫy tiểu từ/thì TP phải chứa câu tiểu từ");
    check("G4-nhom-tp-vocab", groupHTML(w, "Thiếu từ vựng").indexOf("Từ 가족 nghĩa là gì?") >= 0, "nhóm Thiếu từ vựng TP phải chứa câu từ vựng");
    check("G5-6-cause-du", qa(w, "[data-u3-cause]").length === 2, "tab TP phải có 2 ô chọn nguyên nhân, có " + qa(w, "[data-u3-cause]").length);
    check("G6-khong-vip-tp", appTxt(w).indexOf("trả phí") < 0 && appTxt(w).indexOf("nâng cấp") < 0, "tab Ôn tập TP không có nhãn trả phí/nâng cấp");
  }

  console.log("\nTONG V184 TID U3: " + (total - fails) + " PASS, " + fails + " FAIL");
  process.exit(fails ? 1 : 0);
})().catch(e => { console.log("CRASH:", e && e.stack || e); process.exit(1); });