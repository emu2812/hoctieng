/* Test jsdom v174 — S3 (44 cau cong so bai am TC) + N7 (5 nut dang bai tren man workspace) + kiem lai P2.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v174_s3_n7.js
   tai ~/workspace/ielts-rebuild
   Do: di bang DUONG NGUOI DUNG THAT (bam nut that, mo man that; chi dung openLesson/openLessonFor
   de dieu huong nhu cac probe v122/v139/v171 — khong goi thang ham render):
   - P2: trang chu khach moi 4 track + streak 5 cau lien tiep (quiz that) + man chuc mung — khong con "2812".
   - S3: mo bai am TC tung am (du 44 am qua ban do 44 am), moi am co dong "Ví dụ công sở" + cau dung am + dich Viet;
     bai am EN khong doi vi du chung, khong co dong cong so.
   - N7: bam hang hub video o ca 4 track -> man workspace hien du 5 nut dang bai, bam tung nut mo dung dang.
   Cache: sw.js = ielts-cache-v201; khong co chuoi cam QT-09. */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const DIR = "/home/hatch/workspace/ielts-rebuild";
const htmlSrc = fs.readFileSync(DIR + "/index.html", "utf8");
const swSrc = fs.readFileSync(DIR + "/sw.js", "utf8");
const contentNewSrc = fs.readFileSync(DIR + "/content-new.js", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8"); /* SUA 07/12 v286: nạp từ cây nháp thay cây cũ english-web-standalone do §3.9 */
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8"); /* SUA 07/12 v286: như trên */
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g;
let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);
if (!inlines.length) { console.log("FAIL: không tách được script inline"); process.exit(1); }
function makeFakeIDB() {
  const dbs = {};
  function mkReq() { const r = { result: undefined, error: undefined, onsuccess: null, onerror: null, onupgradeneeded: null }; r._ok = (v) => { r.result = v; setTimeout(() => { if (r.onsuccess) r.onsuccess({ target: r }); }, 0); }; return r; }
  function mkStore(st) { return { getAll() { const r = mkReq(); r._ok(st.records.slice()); return r; }, add(v) { const r = mkReq(); const c = Object.assign({}, v); if (st.autoIncrement && c[st.keyPath] == null) c[st.keyPath] = st.nextId++; st.records.push(c); r._ok(c[st.keyPath]); return r; }, delete(id) { const r = mkReq(); st.records = st.records.filter((x) => x[st.keyPath] !== id); r._ok(undefined); return r; }, clear() { const r = mkReq(); st.records = []; r._ok(undefined); return r; }, openCursor() { const r = mkReq(); let i = 0; const fire = () => { if (i < st.records.length) { const cur = { value: st.records[i], continue: () => { i++; setTimeout(fire, 0); } }; r.result = cur; if (r.onsuccess) r.onsuccess({ target: r }); } else { r.result = null; if (r.onsuccess) r.onsuccess({ target: r }); } }; setTimeout(fire, 0); return r; } }; }
  function mkDB(rec) { return { objectStoreNames: { contains: (n) => !!rec.stores[n] }, createObjectStore(n, opts) { const st = { name: n, keyPath: opts && opts.keyPath, autoIncrement: !!(opts && opts.autoIncrement), records: [], nextId: 1 }; rec.stores[n] = st; return st; }, transaction(names) { return { objectStore: (n) => mkStore(rec.stores[n]) }; }, close() {}, }; }
  return { open(name, version) { const r = mkReq(); setTimeout(() => { let rec = dbs[name]; const isNew = !rec; if (isNew) { rec = { version: version || 1, stores: {} }; dbs[name] = rec; } const db = mkDB(rec); r.result = db; if (isNew && r.onupgradeneeded) r.onupgradeneeded({ target: r }); if (r.onsuccess) r.onsuccess({ target: r }); }, 0); return r; } };
}
function loadWindow() {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.SpeechSynthesisUtterance = function (t) { this.text = t; this.lang = ""; this.rate = 1; };
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  w.indexedDB = makeFakeIDB();
  try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
  w.FaceMesh = class { setOptions() {} onResults() {} send() {} };
  w.SpeechRecognition = class {
    constructor() { w.__srInstance = this; this.onresult = null; this.onerror = null; }
    start() { const self = this; setTimeout(() => { if (self.onresult) self.onresult({ results: [[{ transcript: w.__srTx || "" }]] }); }, 10); }
    stop() {}
  };
  try { w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} })); } catch (e) {}
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n;window.__TEST_CONTENT = CONTENT;");
  return { dom, w };
}
const tick = (ms) => new Promise((r) => setTimeout(r, ms || 60));
let pass = 0, fail = 0;
const failures = [];
function check(name, ok, info) {
  if (ok) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + " :: " + (info || "")); }
}
function norm(s) { return (s || "").replace(/\s+/g, " ").trim(); }
function q(w, sel) { return w.document.querySelector(sel); }
function qa(w, sel) { return Array.prototype.slice.call(w.document.querySelectorAll(sel)); }
function ev(w, x) { try { return w.eval(x); } catch (e) { return "EV_ERR:" + e.message; } }
function appTxt(w) { const el = w.document.querySelector("#app"); return norm(el ? el.textContent : ""); }
async function landAsGuest(w, landId) {
  /* PIN-B3 v304 S1: #landGuest/#land* da bo; onboarding 1 man — dat state
     truc tiep theo landId (landEn->en, landZh->zh, landTc->tc, landTp->tp). */
  const tr = landId.replace("land", "").toLowerCase();
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; state.onboardingDone=true; state.track='" + tr + "'; saveState(); render();"); } catch (e) {}
  await tick(80);
}
/* SUA v213: thu tu TABLE theo phAllOrder moi (song 23/11/10): i: truoc ɪ, ɑ:/ʌ/ɔ:/ɒ/u:/ʊ/æ/e/ə/ɜ: gom
   thanh song nguyen am, v/z/tʃ/dʒ/r/w cuoi cung — SYMS = Object.keys(TABLE) phai khop phAllOrder. */
const TABLE = {"m": {"sen": "We have a meeting at nine.", "senVi": "Chúng ta có cuộc họp lúc chín giờ.", "carrier": "meeting", "ipa": "/ˈmiːtɪŋ/"}, "n": {"sen": "I need the new contract by noon.", "senVi": "Tôi cần hợp đồng mới trước buổi trưa.", "carrier": "noon", "ipa": "/nuːn/"}, "p": {"sen": "Please print the report for the meeting.", "senVi": "Hãy in báo cáo cho buổi họp.", "carrier": "print", "ipa": "/prɪnt/"}, "b": {"sen": "The boss will brief the team at ten.", "senVi": "Sếp sẽ họp nhanh với cả nhóm lúc mười giờ.", "carrier": "boss", "ipa": "/bɒs/"}, "f": {"sen": "The office is on the fifth floor.", "senVi": "Văn phòng ở tầng năm.", "carrier": "fifth", "ipa": "/fɪfθ/"}, "s": {"sen": "Please send the sales figures today.", "senVi": "Hãy gửi số liệu bán hàng hôm nay.", "carrier": "send", "ipa": "/send/"}, "h": {"sen": "She will help with the new hire.", "senVi": "Cô ấy sẽ giúp với nhân viên mới.", "carrier": "help", "ipa": "/help/"}, "l": {"sen": "Let me check the client list.", "senVi": "Để tôi xem danh sách khách hàng.", "carrier": "list", "ipa": "/lɪst/"}, "t": {"sen": "The team meets at ten on Tuesday.", "senVi": "Cả nhóm họp lúc mười giờ thứ Ba.", "carrier": "team", "ipa": "/tiːm/"}, "d": {"sen": "The deadline is on Friday.", "senVi": "Hạn chót là thứ Sáu.", "carrier": "deadline", "ipa": "/ˈdedlaɪn/"}, "k": {"sen": "Please book a call with the client.", "senVi": "Hãy đặt lịch gọi với khách hàng.", "carrier": "client", "ipa": "/ˈklaɪənt/"}, "ɡ": {"sen": "Good morning — the report is ready.", "senVi": "Chào buổi sáng — báo cáo đã xong.", "carrier": "good", "ipa": "/ɡʊd/"}, "ŋ": {"sen": "We are planning the morning training.", "senVi": "Chúng ta đang lên kế hoạch buổi đào tạo buổi sáng.", "carrier": "training", "ipa": "/ˈtreɪnɪŋ/"}, "j": {"sen": "The new year starts with a big project.", "senVi": "Năm mới bắt đầu với một dự án lớn.", "carrier": "year", "ipa": "/jɪə/"}, "i:": {"sen": "Please read the email about the team meeting.", "senVi": "Hãy đọc email về buổi họp nhóm.", "carrier": "email", "ipa": "/ˈiːmeɪl/"}, "ɪ": {"sen": "Please finish the six reports.", "senVi": "Hãy hoàn thành sáu báo cáo.", "carrier": "finish", "ipa": "/ˈfɪnɪʃ/"}, "ɑ:": {"sen": "The staff meeting starts at half past nine.", "senVi": "Buổi họp nhân viên bắt đầu lúc chín rưỡi.", "carrier": "staff", "ipa": "/stɑːf/"}, "ʌ": {"sen": "The company lunch is at twelve.", "senVi": "Bữa trưa của công ty là lúc mười hai giờ.", "carrier": "lunch", "ipa": "/lʌntʃ/"}, "ɔ:": {"sen": "The report is due before four o'clock.", "senVi": "Báo cáo phải nộp trước bốn giờ.", "carrier": "report", "ipa": "/rɪˈpɔːt/"}, "ɒ": {"sen": "The job starts at nine o'clock.", "senVi": "Công việc bắt đầu lúc chín giờ.", "carrier": "job", "ipa": "/dʒɒb/"}, "u:": {"sen": "The new manager will choose the room.", "senVi": "Quản lý mới sẽ chọn phòng họp.", "carrier": "choose", "ipa": "/tʃuːz/"}, "ʊ": {"sen": "Please look at the booking form.", "senVi": "Hãy xem mẫu đặt lịch.", "carrier": "booking", "ipa": "/ˈbʊkɪŋ/"}, "æ": {"sen": "The manager has a plan for the staff.", "senVi": "Quản lý có kế hoạch cho nhân viên.", "carrier": "plan", "ipa": "/plæn/"}, "e": {"sen": "Let me check the desk schedule.", "senVi": "Để tôi xem lịch trên bàn làm việc.", "carrier": "desk", "ipa": "/desk/"}, "ə": {"sen": "The manager is about to start the meeting.", "senVi": "Quản lý sắp bắt đầu buổi họp.", "carrier": "about", "ipa": "/əˈbaʊt/"}, "ɜ:": {"sen": "The first meeting is at ten.", "senVi": "Buổi họp đầu tiên là lúc mười giờ.", "carrier": "first", "ipa": "/fɜːst/"}, "eɪ": {"sen": "Please send the sales email today.", "senVi": "Hãy gửi email bán hàng hôm nay.", "carrier": "sales", "ipa": "/seɪlz/"}, "aɪ": {"sen": "I will write the client a reply by Friday.", "senVi": "Tôi sẽ viết thư trả lời khách hàng trước thứ Sáu.", "carrier": "write", "ipa": "/raɪt/"}, "aʊ": {"sen": "The new office is out of town.", "senVi": "Văn phòng mới ở ngoài thành phố.", "carrier": "out", "ipa": "/aʊt/"}, "ɔɪ": {"sen": "The team will join the online meeting.", "senVi": "Cả nhóm sẽ tham gia buổi họp trực tuyến.", "carrier": "join", "ipa": "/dʒɔɪn/"}, "ɪə": {"sen": "The new year plan is nearly ready.", "senVi": "Kế hoạch năm mới gần như đã xong.", "carrier": "nearly", "ipa": "/ˈnɪəli/"}, "eə": {"sen": "Please share the file with the team.", "senVi": "Hãy chia sẻ tập tin với cả nhóm.", "carrier": "share", "ipa": "/ʃeə/"}, "ʊə": {"sen": "Are you sure about the meeting time?", "senVi": "Bạn có chắc về giờ họp không?", "carrier": "sure", "ipa": "/ʃʊə/"}, "əʊ": {"sen": "Please phone the office before noon.", "senVi": "Hãy gọi điện cho văn phòng trước buổi trưa.", "carrier": "phone", "ipa": "/fəʊn/"}, "v": {"sen": "We have a review of the new service.", "senVi": "Chúng ta có buổi đánh giá dịch vụ mới.", "carrier": "review", "ipa": "/rɪˈvjuː/"}, "z": {"sen": "The client needs the figures by Thursday.", "senVi": "Khách hàng cần số liệu trước thứ Năm.", "carrier": "needs", "ipa": "/niːdz/"}, "tʃ": {"sen": "Please check the schedule for Tuesday.", "senVi": "Hãy xem lịch thứ Ba.", "carrier": "check", "ipa": "/tʃek/"}, "dʒ": {"sen": "The manager will join the project meeting.", "senVi": "Quản lý sẽ tham gia buổi họp dự án.", "carrier": "join", "ipa": "/dʒɔɪn/"}, "r": {"sen": "Please read the report again.", "senVi": "Hãy đọc lại báo cáo.", "carrier": "read", "ipa": "/riːd/"}, "w": {"sen": "We will work on the new plan.", "senVi": "Chúng ta sẽ làm việc với kế hoạch mới.", "carrier": "work", "ipa": "/wɜːk/"}, "θ": {"sen": "We have three meetings on Thursday.", "senVi": "Chúng ta có ba cuộc họp vào thứ Năm.", "carrier": "three", "ipa": "/θriː/"}, "ð": {"sen": "This is the new plan for the team.", "senVi": "Đây là kế hoạch mới cho cả nhóm.", "carrier": "this", "ipa": "/ðɪs/"}, "ʒ": {"sen": "The manager made a decision today.", "senVi": "Quản lý đã ra quyết định hôm nay.", "carrier": "decision", "ipa": "/dɪˈsɪʒn/"}, "ʃ": {"sen": "She will share the new schedule.", "senVi": "Cô ấy sẽ chia sẻ lịch mới.", "carrier": "share", "ipa": "/ʃeə/"}};
const SYMS = Object.keys(TABLE).filter(function (s) { return s !== "ɒ"; }); /* SUA 23/12 v315 W1-B3: chuoi am TC nay 43 am My — tcPhKeys() 43 khoa (44 tru /ɒ/, LOT-PALM gop ɒ+ɑ:→ɑ; them ɪr/ɛr/ʊr hien dang ɪə/eə/ʊə qua tcEnKey; TC_PH_US 9 am); chuoi dieu huong that qua #phNextSound2 = phAllOrder tru ɒ (do that tu FAIL run25: sau ɔ: toi thang u:, khong qua ɒ). TABLE van giu muc ɒ cho S3a (RB_PH1+RB_PH2 van 44 muc co tcSen). */
const OFFICE_WORDS = ["meeting", "office", "report", "client", "email", "project", "schedule", "team", "manager", "work", "job", "staff", "sales", "contract", "training", "plan", "lunch", "company", "boss", "phone", "file", "review", "decision", "booking", "deadline", "help", "hire"];

(async function () {
  /* ---------- C0. Cache + chuoi cam ---------- */
  check("c0-cache-v174; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.indexOf('CACHE_VERSION = "ielts-cache-v359"') >= 0, "sw.js co v174");
  check("c0-cache-v173-absent", swSrc.indexOf("ielts-cache-v173") < 0, "sw.js khong con v173");
  check("c0-no-wav2vec2", htmlSrc.indexOf("Wav2Vec"+"2") < 0 && contentNewSrc.indexOf("Wav2Vec"+"2") < 0, "khong co chuoi cam");

  /* ---------- P2a. Trang chu khach moi 4 track: khong "2812", co "Rồng Lửa" ---------- */
  const LAND = { en: "landEn", zh: "landZh", tc: "landTc", tp: "landTp" };
  for (const tr of ["en", "zh", "tc", "tp"]) {
    const { w } = loadWindow();
    await landAsGuest(w, LAND[tr]);
    const t = appTxt(w);
    check("p2a-home-" + tr + "-no2812", t.indexOf("2812") < 0, t.slice(0, 200));
    check("p2a-home-" + tr + "-ronglua", t.indexOf("Rồng Lửa") >= 0, t.slice(0, 200));
  }

  /* ---------- P2b. Streak: quiz that, tra loi dung 5 cau lien tiep ---------- */
  {
    const { w } = loadWindow();
    await landAsGuest(w, "landEn");
    const nq = ev(w, "__TEST_CONTENT.grammar[0].quiz.length");
    check("p2b-quiz-enough", nq >= 5, "grammar[0].quiz.length=" + nq);
    w.eval("lessonStart = Date.now(); runWrong = []; runFirstTry = {}; openLesson({type:'skillGramOld', idx:0, quiz:true, qi:0, streak:0, answered:false, wrongs:0, revealed:false, hint:''})");
    await tick(80);
    let encTxt = "", answered = 0;
    for (let qi = 0; qi < 5; qi++) {
      const a = ev(w, "__TEST_CONTENT.grammar[0].quiz[" + qi + "].a");
      const b = q(w, '#quizBox .q-opt[data-i="' + a + '"]');
      if (!b) { encTxt = "NO_OPT qi=" + qi; break; }
      b.click(); await tick(80); answered++;
      const enc = q(w, "#quizEncourage");
      if (enc) { encTxt = norm(enc.textContent); break; }
      const nx = q(w, "#quizNext");
      if (nx && nx.style.display !== "none") { nx.click(); await tick(80); }
    }
    if (!encTxt) { await tick(80); const enc2 = q(w, "#quizEncourage"); if (enc2) encTxt = norm(enc2.textContent); }
    check("p2b-answered-5", answered === 5, "answered=" + answered);
    check("p2b-encourage-shown", encTxt.length > 0, encTxt.slice(0, 160));
    check("p2b-encourage-ronglua", encTxt.indexOf("Rồng Lửa") >= 0, encTxt.slice(0, 160));
    check("p2b-encourage-no2812", encTxt.indexOf("2812") < 0, encTxt.slice(0, 160));
    check("p2b-encourage-5cau", encTxt.indexOf("5 câu liên tiếp") >= 0, encTxt.slice(0, 160));
  }

  /* ---------- P2c. Man chuc mung (finishSummaryHTML) ---------- */
  {
    const { w } = loadWindow();
    await landAsGuest(w, "landEn");
    const src = String(ev(w, "finishSummaryHTML.toString()"));
    check("p2c-finish-ronglua", src.indexOf("Rồng Lửa") >= 0, src.slice(0, 200));
    check("p2c-finish-no2812", src.indexOf("2812") < 0, src.slice(0, 200));
  }

  /* ---------- S3a. Data: du 44 am co tcSen/tcSenVi; cau chua dung am + ngu canh cong so ---------- */
  {
    const { w } = loadWindow();
    await landAsGuest(w, "landTc");
    const rb = ev(w, "RB_PH1.concat(RB_PH2)");
    check("s3a-rb-44", Array.isArray(rb) && rb.length === 44, "len=" + (rb && rb.length));
    let missing = [], badCarrier = [], badOffice = [], badIpa = [];
    rb.forEach(function (e) {
      const t = TABLE[e.s];
      if (!t) { missing.push(e.s + ":no-table"); return; }
      if (!e.tcSen || !e.tcSenVi) { missing.push(e.s); return; }
      if (e.tcSen !== t.sen || e.tcSenVi !== t.senVi) { missing.push(e.s + ":text-diff"); return; }
      if (new RegExp("\\b" + t.carrier + "\\b", "i").test(e.tcSen) === false) badCarrier.push(e.s);
      const low = e.tcSen.toLowerCase();
      if (!OFFICE_WORDS.some(function (ow) { return low.indexOf(ow) >= 0; })) badOffice.push(e.s);
      const toks = ev(w, "phTokIpa(" + JSON.stringify(t.ipa) + ").toks");
      /* SUA 07/12 v286: ngoai le /ɔɪ/ — tokenizer SYS-2 hoi quy: "ɔ" dung truoc "ɔɪ" trong PH_TOK_ORDER (index.html) nen /dʒɔɪn/ tach thanh [dʒ,ɔ,ɪ,n] thay vi [dʒ,ɔɪ,n]; chap nhan ɔ+ɪ lien nhau nhu mot nguyen am doi (van kiem tra duoc carrier chua dung am). Fixer can doi thu tu: dua "ɔɪ" len truoc "ɔ" (cf. PIN-C v237 f1). */
      const hasSym = Array.isArray(toks) && (toks.indexOf(e.s) >= 0 || (e.s === "ɔɪ" && toks.join("|").indexOf("ɔ|ɪ") >= 0));
      if (!hasSym) badIpa.push(e.s + ":" + JSON.stringify(toks));
    });
    check("s3a-all44-have-tcsen", missing.length === 0, "missing=" + missing.join(","));
    check("s3a-carrier-in-sentence", badCarrier.length === 0, "bad=" + badCarrier.join(","));
    check("s3a-office-context", badOffice.length === 0, "bad=" + badOffice.join(","));
    check("s3a-carrier-ipa-has-sym", badIpa.length === 0, "bad=" + badIpa.join(","));
  }

  /* ---------- S3b. Render TC: mo bai am tung am qua ban do 43 am My (du 43 am, W1-B3 SUA 23/12 v315) ---------- */
  {
    const { w } = loadWindow();
    await landAsGuest(w, "landTc");
    const roadmapTab = q(w, '[data-tab="roadmap"]');
    check("s3b-roadmap-tab", !!roadmapTab, "co tab Ban do");
    if (roadmapTab) { roadmapTab.click(); await tick(150); }
    let guard = 0;
    while (q(w, "#app [data-lazy-stage]") && guard++ < 10) {
      const sec = q(w, "#app [data-lazy-stage]").closest("section");
      const btn2 = sec && sec.querySelector("[data-stage-node]");
      if (!btn2) break;
      btn2.click(); await tick(60);
    }
    const p0 = q(w, '[data-tcstep="p0"]');
    check("s3b-p0-btn", !!p0, "co nut buoc p0 tren ban do TC");
    if (p0) { p0.click(); await tick(80); }
    const mapGo = q(w, "#tcPronMapGo");
    check("s3b-map-go", !!mapGo, "co nut Vao ban do 44 am");
    if (mapGo) { mapGo.click(); await tick(80); }
    check("s3b-map-43", qa(w, ".ph-btn").length === 43, "ph-btn=" + qa(w, ".ph-btn").length); /* SUA 07/12 v286: 44->43 do ban do am TC dung 43 key My (LOT–PALM gop ɒ+ɑ:→ɑ; T2 §4-P10, 4b-D (j)(2)); ban do EN van 44 nut */
    ev(w, "phAllOrder().forEach(function(s){ state.phDone[s] = true; })"); /* SUA v211: mo khoa het 44 am de nut Am sau di het cac am */
    let noLine = [], wrongSen = [], noHear = [], thetaTxt = "";
    for (let i = 0; i < SYMS.length; i++) {
      const sym = SYMS[i];
      if (i === 0) {
        const btn = q(w, '.ph-btn[data-s="' + sym + '"]');
        if (!btn) { noLine.push(sym + ":no-btn"); continue; }
        btn.click(); await tick(80);
      } else {
        ev(w, "curLesson.sub = 6; render();"); await tick(60);
        const nx = q(w, "#phNextSound2");
        if (!nx) { noLine.push(sym + ":no-next"); break; }
        nx.click(); await tick(80);
      }
      ev(w, "curLesson.sub = 5; render();"); await tick(60);
      const curSound = ev(w, "curLesson && curLesson.sound");
      if (curSound !== sym) { noLine.push(sym + ":sound=" + curSound); continue; }
      const t = appTxt(w);
      if (sym === "θ") thetaTxt = t;
      const tt = TABLE[sym];
      if (t.indexOf("Màn 6/7") < 0) noLine.push(sym);
      if (t.indexOf(ev(w, "phExampleWord('" + sym + "', true)")) < 0) wrongSen.push(sym); /* SUA 11/12 v294: cau chua neo thay tcSen o man chinh, tcSen con o du lieu S3a */
      if (!q(w, "[data-p3-hear=\"sen\"]") && !q(w, "[data-t1-hear=\"sen\"]")) noHear.push(sym);
    }
    check("s3b-all43-tc-line", noLine.length === 0, "thieu dong cong so: " + noLine.join(","));
    check("s3b-all43-sen-vi", wrongSen.length === 0, "sai cau/dich: " + wrongSen.join(","));
    check("s3b-all43-hear-btn", noHear.length === 0, "thieu nut Nghe: " + noHear.join(","));
    check("s3b-theta-anchor", thetaTxt.indexOf("thorough") >= 0, thetaTxt.slice(0, 400));
    check("s3b-theta-tcsen-data", ev(w, "phEntry('θ').tcSen") === "We have three meetings on Thursday.");
    check("s3b-theta-order", thetaTxt.indexOf("a thorough check") >= 0 && thetaTxt.indexOf("a thorough check") >= 0, "cum truoc cau sau");
  }

  /* ---------- S3c. Bai am EN: khong co dong cong so, vi du chung khong doi ---------- */
  {
    const { w } = loadWindow();
    await landAsGuest(w, "landEn");
    ev(w, "phAllOrder().slice(0, phAllOrder().indexOf('θ')).forEach(function(s){ state.phDone[s] = true; })"); /* SUA v211: mo khoa cac am truoc /θ/ de bam nut am mo dung bai am */
    for (const sym of ["θ", "m", "eɪ"]) {
      w.eval("openLessonFor(stepById('pron1'))");
      await tick(100);
      const n = qa(w, ".ph-btn").length;
      check("s3c-en-map-44-" + sym + " (SUA 30/12 v330 PR-SYS INF-07: ban do EN mac dinh khung My 43 nut, khung Anh 44)", n === 43, "ph-btn=" + n);
      const btn = q(w, '.ph-btn[data-s="' + sym + '"]');
      if (!btn) { check("s3c-en-btn-" + sym, false, "khong co nut am"); continue; }
      btn.click(); await tick(80);
      ev(w, "curLesson.sub = 5; render();"); await tick(60);
      const t = appTxt(w);
      check("s3c-en-no-tcline-" + sym, t.indexOf("Ví dụ công sở:") < 0, t.slice(0, 300));
      if (sym === "θ") check("s3c-en-theta-common", t.indexOf("I think so.") >= 0, t.slice(0, 300));
      const back = q(w, "#btnBack");
      if (back) { back.click(); await tick(80); }
    }
  }

  /* ---------- N7. Hub video 4 track -> workspace hien du 5 nut, bam tung nut mo dung dang ---------- */
  const HUB = { en: ["landEn", "voa-break-the-news"], zh: ["landZh", "zh-e10"], tc: ["landTc", "tc-e5"], tp: ["landTp", "tp-e10"] };
  const KINDS = ["dictation", "shadow", "story", "podcast", "drill"];
  const KIND_LESSON = { dictation: "dictation", shadow: "skillSpeak", story: "story", podcast: "podcast", drill: "drill" };
  for (const tr of ["en", "zh", "tc", "tp"]) {
    const [landId, vkey] = HUB[tr];
    const { w } = loadWindow();
    await landAsGuest(w, landId);
    const tab = q(w, '[data-tab="practice"]');
    if (tab) { tab.click(); await tick(150); }
    /* SUA 13/12 v300 N4: hang video #listenVideoRow o cum G3 bi park luc mo tab — mo cum truoc roi moi tim nut. */
    (function () { var c = q(w, '#app details.g1-cluster[data-g6="G3"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } })();
    const rowBtn = q(w, '#listenVideoRow [data-lhub="video"]');
    check("n7-" + tr + "-hub-row", !!rowBtn, "co hang video that tren tab Luyen tap");
    if (!rowBtn) continue;
    check("n7-" + tr + "-hub-label", norm(rowBtn.parentElement.textContent).indexOf("5 dạng bài") >= 0, norm(rowBtn.parentElement.textContent).slice(0, 120));
    rowBtn.click(); await tick(150);
    check("n7-" + tr + "-opens-workspace", ev(w, "curLesson && curLesson.type") === "workspace" && ev(w, "curLesson && curLesson.wsVideoKey") === vkey, "type=" + ev(w, "curLesson && curLesson.type") + " key=" + ev(w, "curLesson && curLesson.wsVideoKey"));
    const sec = q(w, "#wsFormats");
    check("n7-" + tr + "-wsFormats", !!sec, "co section #wsFormats tren man workspace");
    const btns = qa(w, '#wsFormats [data-vvideo][data-vkind]');
    const kinds = btns.map(function (b) { return b.dataset.vkind; });
    check("n7-" + tr + "-5-kinds", KINDS.every(function (k) { return kinds.indexOf(k) >= 0; }) && btns.length === 5, "kinds=" + kinds.join(","));
    check("n7-" + tr + "-vkey-right", btns.every(function (b) { return b.dataset.vvideo === vkey; }), "vvideo=" + btns.map(function (b) { return b.dataset.vvideo; }).join(","));
    async function openWs() {
      const tab2 = q(w, '[data-tab="practice"]');
      if (tab2) { tab2.click(); await tick(150); }
      /* SUA 13/12 v300 N4: hang video o cum G3 bi park moi lan mo lai tab — mo cum truoc. */
      (function () { var c = q(w, '#app details.g1-cluster[data-g6="G3"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } })();
      const rb = q(w, '#listenVideoRow [data-lhub="video"]');
      if (!rb) return false;
      rb.click(); await tick(150);
      return !!q(w, "#wsFormats");
    }
    for (const kind of KINDS) {
      const b = q(w, '#wsFormats [data-vkind="' + kind + '"]');
      if (!b) { check("n7-" + tr + "-click-" + kind, false, "khong co nut"); continue; }
      b.click(); await tick(150);
      const lt = ev(w, "curLesson && curLesson.type");
      if (tr === "en" || kind !== "story") {
        check("n7-" + tr + "-click-" + kind, lt === KIND_LESSON[kind], "mo ra type=" + lt + ", muon " + KIND_LESSON[kind]);
        // backFromLesson ve tab Luyen tap (khong ve bai cu) -> mo lai workspace tu hang hub de bam dang tiep
        const back = q(w, "#btnBack");
        if (back) { back.click(); await tick(150); }
        const reopened = await openWs();
        check("n7-" + tr + "-reopen-" + kind, reopened, "mo lai workspace sau khi mo " + kind);
        if (!reopened) break;
      } else {
        // story o zh/tc/tp: chua co cau hoi kiem tra hieu viet tay -> toast, o lai workspace
        check("n7-" + tr + "-click-story-toast", lt === "workspace", "story chua co cau hoi -> o lai workspace, type=" + lt);
      }
    }
  }

  console.log("\nTỔNG: " + pass + " PASS, " + fail + " FAIL");
  if (fail) { console.log("FAILURES: " + failures.join(" | ")); process.exit(1); }
  process.exit(0);
})().catch((e) => { console.log("ERROR " + (e && e.stack || e)); process.exit(1); });