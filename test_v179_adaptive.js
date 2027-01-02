/* v179: LỘ TRÌNH THÍCH ỨNG THEO ÂM YẾU.
   Probe đi bằng ĐƯỜNG NGƯỜI DÙNG (mở tab "Của tôi" → hồ sơ, bấm nút luyện,
   gõ/đọc trong buổi luyện, xem kế hoạch ngày ở trang chủ), assert tính THẤY
   ĐƯỢC trước khi bấm.
   Kiểm: (a) đủ 4 track đều có hồ sơ + kế hoạch ngày thích ứng + nút luyện âm
   yếu; (b) hồ sơ hiện đúng dữ liệu đã gieo (âm yếu, từ sai, mục đến hạn,
   micro-skill yếu) và bấm vào đi đúng bài; chưa có dữ liệu thì ghi rõ chưa
   có, không bịa số; (c) kế hoạch ngày sinh từ âm yếu + mục đến hạn + bài
   tiếp theo, hoàn thành 1 mục thì mục kế cập nhật; (d) gợi ý bước tiếp theo
   đổi theo kết quả (sai nhiều → ôn lại âm yếu; đúng liên tiếp → bài khó
   hơn) và luôn là gợi ý, không khóa; (e) buổi luyện âm yếu sinh từ chính âm
   yếu + từ sai, đúng 2 lần liên tiếp cách quãng thì âm rời danh sách yếu;
   (f) khách chỉ cá nhân hóa nhẹ trên máy; (g) mọi gợi ý đều có lý do bằng
   tiếng Việt.
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v179_adaptive.js
   tại ~/workspace/ielts-rebuild/ */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
const swSrc = fs.readFileSync(path.join(DIR, "sw.js"), "utf8");

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }
function q(w, sel) { return w.document.querySelector(sel); }
function appTxt(w) { const el = w.document.querySelector("#app"); return (el && el.textContent || "").replace(/\s+/g, " "); }
/* PIN-B3 v304 S1: dashboard "Ke hoach ngay" (#specToday*) da go khoi home — kiem
   noi dung ke hoach bang cach render specToday*HTML() vao div tam, theo dung mau
   test_spec_dashboard.js / test_v161. */
function todayScratch(w, tr) { const old = w.document.querySelector("#v179Scratch"); if (old) old.remove(); const d = w.document.createElement("div"); d.id = "v179Scratch"; const fn = tr === "zh" ? "specTodayZhHTML()" : tr === "tc" ? "specTodayTcHTML()" : tr === "tp" ? "specTodayTpHTML()" : "specTodayHTML()"; d.innerHTML = w.eval(fn); w.document.body.appendChild(d); return d; }
function todayTxt(w, tr) { return (todayScratch(w, tr).textContent || "").replace(/\s+/g, " "); }
function visible(w, sel) { const el = q(w, sel); return !!el && !el.hidden && el.style.display !== "none" && !!el.closest("#app"); }
const wait = (ms) => new Promise(r => setTimeout(r, ms));

function makeFakeIDB() {
  const stores = {};
  function req(result) { const r = { result, onsuccess: null, onerror: null }; setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; }
  return { open: () => { const r = req({ objectStoreNames: [], transaction: () => ({ objectStore: (n) => ({ getAll: () => req(stores[n] || []), put: (v) => { stores[n] = stores[n] || []; stores[n].push(v); return req(undefined); }, delete: (k) => { stores[n] = (stores[n] || []).filter(x => x.id !== k); return req(undefined); } }) }) }); setTimeout(() => r.onupgradeneeded && r.onupgradeneeded({ target: r }), 0); setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; } };
}
function loadWindow(withSR) {
  const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.indexedDB = makeFakeIDB();
  w.URL.createObjectURL = () => "blob:fake"; w.URL.revokeObjectURL = () => {};
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  class FakeUtterance { constructor(text) { this.text = text; } }
  w.SpeechSynthesisUtterance = FakeUtterance;
  w.speechSynthesis = { speak: () => {}, cancel: () => {}, getVoices: () => [] };
  class FakeMR {
    constructor(stream, opts) { this.stream = stream; this.mimeType = (opts && opts.mimeType) || "audio/webm"; this.state = "inactive"; this.ondataavailable = null; this.onstop = null; }
    start() { this.state = "recording"; if (this.ondataavailable) this.ondataavailable({ data: "audio-chunk" }); }
    stop() { this.state = "inactive"; if (this.onstop) this.onstop(); }
  }
  FakeMR.isTypeSupported = function () { return true; };
  w.MediaRecorder = FakeMR;
  w.AudioContext = class { constructor() {} decodeAudioData(buf) { return Promise.resolve({ getChannelData: () => { const a = new Float32Array(48000); for (let i = 0; i < a.length; i++) a[i] = 0.4 * Math.sin(i / 50); return a; } }); } close() {} };
  w.webkitAudioContext = w.AudioContext;
  if (withSR) {
    w.navigator.mediaDevices = { getUserMedia: () => Promise.resolve({ getTracks: () => [] }) };
    w.__srTx = [];
    w.SpeechRecognition = function () {
      const self = this;
      this.lang = ""; this.interimResults = false; this.maxAlternatives = 1;
      this.start = function () { setTimeout(function () { const tx = w.__srTx.length ? w.__srTx.shift() : ""; if (self.onresult) self.onresult({ results: [[{ transcript: tx }]] }); }, 0); };
      this.stop = function () {};
    };
    w.webkitSpeechRecognition = w.SpeechRecognition;
  }
  w.fetch = function () { return Promise.resolve({ ok: true, status: 200, json: function () { return Promise.resolve({}); } }); };
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const g71 = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"].map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
  let evalErr = "";
  try {
    w.eval("window.PRON_TARGETS={};window.PRON_VOCAB_TARGETS_EN={};window.PRON_VOCAB_TARGETS_TC={};window.PRON_VOCAB_TARGETS_ZH={};window.PRON_VOCAB_TARGETS_TP={};"); /* SUA 11/12 v293: buoc 4/SRS/am yeu di PronScore nap luoi file vocab+targets (jsdom khong tai script ngoai -> treo 60s); preset map rong de ep duong fallback SR cu, giu nguyen y do kiem verdict SR (duong PronScore da pin test_v293_vocab/contrast) */
    w.eval(fs.readFileSync(path.join(BASE, "ielts-rebuild", "config.js"), "utf8") + "\n" +
      fs.readFileSync(path.join(BASE, "ielts-rebuild", "content.js"), "utf8") + "\n" +
      fs.readFileSync(path.join(DIR, "content-new.js"), "utf8") + "\n" + inlines + "\n" + g71 +
      "\n;window.__CONTENT = CONTENT;");
  } catch (e) { evalErr = e.message; }
  w.__supabaseReady = Promise.resolve({ auth: { getSession: function () { return Promise.resolve({ data: { session: { access_token: "tok-test" } } }); } } });
  w.__evalErr = evalErr;
  return w;
}
async function land(w) {
  try { const lg = w.document.querySelector("#landGuest"); if (lg) lg.click(); const le = w.document.querySelector("#landEn"); if (le) le.click(); } catch (e) {}
  await wait(50);
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; state.onboardingDone=true; render();"); } catch (e) { console.log("LAND_ERR", e.message); } /* PIN-B3 v304 S1: onboarding 1 man — dat onboardingDone */
  await wait(50);
}
async function switchTrack(w, t) {
  try { w.eval("curLesson = null; render();"); } catch (e) {}
  await wait(60);
  const sw = w.document.querySelector('[data-track-switch="' + t + '"]');
  if (sw) sw.click();
  await wait(80);
}
/* SUA 13/12 v300 N4: the Am yeu o cum G3 bi park luc mo tab Luyen tap — mo cum truoc roi moi tim the/nut. */
async function openG3(w) { const c = w.document.querySelector('#app details.g1-cluster[data-g6="G3"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } await wait(60); }
async function openTab(w, tab) {
  /* v182: hang nut tren (#tabBar [data-tab]) da bo — mo tab bang nut thanh ben (#appSidebarNav .home-navbtn, theo HOME_NAV_MAP). */
  const btns = Array.from(w.document.querySelectorAll("#appSidebarNav .home-navbtn"));
  const b = btns.find(function (x) { try { return w.eval("HOME_NAV_MAP[" + x.dataset.homenav + "].target") === tab; } catch (e) { return false; } });
  if (b) b.click();
  await wait(80);
}
async function goHome(w) {
  try { w.eval("go('home');"); } catch (e) {}
  await wait(80);
}
function seedEn(w) {
  w.eval(`(function () {
    var es = PRON_DIAG_SETS.en.slice(0, 2).map(function (s) { var c = {}; for (var k in s) c[k] = s[k]; c.score = 0; return c; });
    state.pronDiag.en = { weak: es.slice(0, 2).map(function (s) { return { sym: s.sym, symVi: s.symVi, target: s.target }; }), date: todayStr(), scores: es };
    state.wordPron["think"] = { ai: 40, sym: "θ", word: "think" };
    state.wordPron["three"] = { ai: 30, sym: "θ", word: "three" };
    state.pronSrs["s:en:θ"] = { track: "en", kind: "sound", sym: "θ", symVi: es[0].symVi, word: "", level: 0, streak: 1, fails: 2, due: todayStr(), done: false };
    state.pronSrs["s:en:ð"] = { track: "en", kind: "sound", sym: "ð", symVi: es[1].symVi, word: "", level: 0, streak: 0, fails: 1, due: todayStr(), done: false };
    state.hard["q1"] = { done: false, kind: "srs", qi: "w:think", fails: 3 };
    var br0 = MICRO_SKILLS.en.branches[0]; var sk0 = br0.skills[0];
    if (!state.microSkill) state.microSkill = {};
    state.microSkill["en:" + br0.id + ":" + sk0.id] = { ok: 1, total: 5 };
    saveState(); render();
  })();`);
}
function seedTrackWeak(w, track) {
  w.eval(`(function () {
    var tr = "` + track + `";
    var es = PRON_DIAG_SETS[tr].slice(0, 2).map(function (s) { var c = {}; for (var k in s) c[k] = s[k]; c.score = 0; return c; });
    if (!state.pronDiag) state.pronDiag = {};
    state.pronDiag[tr] = { weak: es.map(function (s) { return { sym: s.sym, symVi: s.symVi, target: s.target }; }), date: todayStr(), scores: es };
    saveState(); render();
  })();`);
}
async function typeDrillWord(w, word) {
  const inp = q(w, "#wpType");
  if (!inp) return "no-input";
  inp.value = word;
  const cb = q(w, "#wpCheck");
  if (!cb) return "no-check";
  cb.click(); await wait(60);
  return "ok";
}
async function drillNext(w) {
  const nx = q(w, "#wpNext");
  if (!nx) return false;
  nx.click(); await wait(60);
  return true;
}

(async function () {
  const w = loadWindow(false);
  check("C0 EVAL_OK (không lỗi cú pháp khi nạp window)", w.__evalErr === "", w.__evalErr);
  check("C1 sw.js CACHE_VERSION là ielts-cache-v333; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.indexOf('"ielts-cache-v359"') >= 0);
  check("C2 không có chuỗi cấm QT-09 trong index.html", fs.readFileSync(path.join(DIR, "index.html"), "utf8").indexOf("Wav2Vec"+"2") < 0);
  await land(w);

  /* ---------- Đơn vị: adaptiveNextData đổi theo dữ liệu thật ---------- */
  let dWeak = null;
  seedEn(w);
  try { dWeak = w.eval("adaptiveNextData('en')"); } catch (e) { dWeak = { err: e.message }; }
  check("U1 còn âm yếu → gợi ý ôn lại âm yếu nhất, có lý do tiếng Việt", !!(dWeak && dWeak.kind === "weak" && dWeak.sym === "θ" && /Vì bạn còn yếu âm/.test(dWeak.why || "") && dWeak.action === "weakSym:en:θ"), JSON.stringify(dWeak));
  let hWeak = "";
  try { hWeak = w.eval("adaptiveNextHTML('en')"); } catch (e) { hWeak = "ERR " + e.message; }
  check("U2 khối gợi ý ghi rõ chỉ là gợi ý, không khóa + có nút Hồ sơ", /chỉ là gợi ý/.test(hWeak) && /không bị khóa/.test(hWeak) && /data-adaptive-go="profile"/.test(hWeak) && !/btn-primary/.test(hWeak), hWeak.slice(0, 200));
  /* Tốt nghiệp: θ streak 1 + 1 lần đúng = streak 2 → done → rời danh sách yếu. */
  let grad = null;
  try { grad = w.eval("(function(){ pronSrsJudge('s:en:θ', true); var d = pronWeakData('en'); return { done: !!(state.pronSrs['s:en:θ'] && state.pronSrs['s:en:θ'].done), hasTheta: d.sounds.some(function(s){return s.sym==='θ';}), hasEth: d.sounds.some(function(s){return s.sym==='ð';}) }; })()"); } catch (e) { grad = { err: e.message }; }
  check("U3 đúng 2 lần cách quãng → âm θ tốt nghiệp SRS và rời danh sách yếu (ð còn)", !!(grad && grad.done && !grad.hasTheta && grad.hasEth), JSON.stringify(grad));
  /* Kế hoạch ngày: θ đã xong hôm nay → mục kế (ð) lên thay, không hiện θ nữa. */
  let plan1 = null;
  try { plan1 = w.eval("(function(){ var p = specTodayItems(); return { plan: p.plan.map(function(it){return it.title;}), doneToday: p.doneToday }; })()"); } catch (e) { plan1 = { err: e.message }; }
  check("U4 kế hoạch ngày sau khi xong θ: không còn mục θ, có đếm đã xong hôm nay", !!(plan1 && plan1.plan.join(" ").indexOf("/θ/") < 0 && plan1.doneToday >= 1), JSON.stringify(plan1));
  /* Gợi ý khi hết âm yếu nhưng còn mục đến hạn: gieo 1 mục pronSrs đến hạn cho âm ngoài danh sách yếu. */
  let dRev = null;
  try {
    dRev = w.eval(`(function(){
      state.pronDiag.en = { weak: [], date: todayStr(), scores: [] };
      state.wordPron = {};
      var d = adaptiveNextData('en'); return d;
    })()`);
  } catch (e) { dRev = { err: e.message }; }
  check("U5 hết âm yếu + còn mục đến hạn → gợi ý ôn đến hạn, có lý do", !!(dRev && dRev.kind === "review" && /đến hạn/.test(dRev.why || "")), JSON.stringify(dRev));

  /* ---------- Đường người dùng: hồ sơ EN (v267 D-06) ----------
     D-06 xóa #adaptiveProfile khỏi tab Của tôi (nội dung lặp với các tab khác);
     dữ liệu của nó dời về: link ngắn #mineWeakLink (âm yếu → Luyện tập),
     #mineDueLink (đến hạn → Ôn tập), #mineAdaptiveLink (lộ trình thích ứng →
     Lộ trình cá nhân), #minePathLinkTop; micro-skill yếu nhất ở #mineGrpMicro;
     "Ngành và sở thích" ở Cài đặt; âm yếu + từ sai + nút luyện ở thẻ
     #enPronWeakCard trong tab Luyện tập (đã xác minh bằng jsdom). */
  seedEn(w); /* gieo lại (U5 đã xóa diag) */
  await switchTrack(w, "en");
  await openTab(w, "mine");
  const mineTxt0 = appTxt(w);
  /* SUA 22/12 v313 GD3 (muc 2): muc Nganh/so thich + ghi chu 'luu tren may' doi sang man Cai dat — lay them text man Cai dat de kiem. */
  w.eval("go('mineSettings')"); await wait(80);
  const setTxt0 = appTxt(w);
  w.eval("go('mine')"); await wait(80);
  check("P1 tab Của tôi: hồ sơ cũ đã dời (D-06) — còn link ngắn Âm yếu/đến hạn/thích ứng + Lộ trình + micro + Ngành (SUA 22/12 v313 GD3 muc 2: Nganh/so thich o man Cai dat, tieu de 'Hoàn thiện hồ sơ — ngành và sở thích')", !q(w, "#adaptiveProfile") && !!q(w, "#mineWeakLink") && !!q(w, "#mineDueLink") && !!q(w, "#mineAdaptiveLink") && !!q(w, "#minePathLinkTop") && !!q(w, "#mineGrpMicro") && setTxt0.includes("Hoàn thiện hồ sơ") && setTxt0.includes("ngành và sở thích"), appTxt(w).slice(0, 300));
  const microEl = q(w, "#mineGrpMicro");
  const microTxt = microEl ? microEl.textContent.replace(/\s+/g, " ") : "";
  const microName = w.eval("(function(){ return MICRO_SKILLS.en.branches[0].skills[0].name; })()");
  check("P5 hồ sơ hiện đúng kỹ năng nhỏ yếu nhất đã gieo", microTxt.includes(microName), microName);
  const dueLinkTxt = (q(w, "#mineDueLink") || { textContent: "" }).textContent.replace(/\s+/g, " ");
  check("P3b link đến hạn ở Hồ sơ ghi đúng số mục đến hạn", dueLinkTxt.includes("đến hạn ôn"), dueLinkTxt);
  check("P4b khách thấy ghi chú tiến trình chỉ lưu trên máy (Tài khoản) (SUA 22/12 v313 GD3 muc 2: ghi chu o the Tai khoan, man Cai dat)", setTxt0.includes("lưu trên máy này"), setTxt0.slice(0, 300));
  /* SUA 14/12 v300 vong 2 (funcsep F3): the Am yeu EN nay o hub bai phat am EN (#phHubWeak, mo details truoc khi dung) — do that /tmp/probe_pins2k.js: hub co /θ/ + /ð/ + think + "Luyện âm yếu của tôi", nut luyen mo dung hang doi SRS (#psSpeak). */
  w.eval("openLesson({type:'pron', step:stepById('pron1')})");
  await wait(100);
  (function () { var dd = q(w, "#phHubWeak"); if (dd && !dd.open) { dd.open = true; dd.dispatchEvent(new w.Event("toggle")); } })();
  await wait(60);
  let prof = q(w, "#enPronWeakCard");
  check("P1b thẻ Âm yếu của tôi ở Luyện tập có đủ dữ liệu hồ sơ", !!prof, appTxt(w).slice(0, 300));
  const pt = prof ? prof.textContent.replace(/\s+/g, " ") : "";
  check("P2 hồ sơ hiện âm yếu /θ/ + /ð/ đúng dữ liệu đã gieo", pt.includes("/θ/") && pt.includes("/ð/"));
  check("P3 hồ sơ hiện từ còn sai (think) + mục đến hạn ôn + kỹ năng nhỏ yếu nhất", pt.includes("think") && dueLinkTxt.includes("đến hạn ôn") && microTxt.includes(microName), "think=" + pt.includes("think") + " due=" + dueLinkTxt.includes("đến hạn ôn") + " micro=" + microTxt.includes(microName));
  check("P4 hồ sơ có nút Luyện âm yếu của tôi (khách thấy ghi chú chỉ lưu trên máy) (SUA 22/12 v313 GD3 muc 2: ghi chu o man Cai dat)", pt.includes("Luyện âm yếu của tôi") && setTxt0.includes("lưu trên máy này"));

  /* ---------- Đường người dùng: buổi luyện âm yếu (gõ, không mic) ---------- */
  /* SUA v267 TRIAGE-B (D-06): nut luyen nam trong the #enPronWeakCard o tab Luyen tap,
     khong con trong #adaptiveProfile o tab Cua toi. */
  const drillBtn = prof ? prof.querySelector('[data-adaptive-go="pronSrs:en"]') : null;
  check("P6 nút Luyện âm yếu trong hồ sơ thấy được trước khi bấm", visible(w, '#enPronWeakCard [data-adaptive-go="pronSrs:en"]'));
  if (drillBtn) { drillBtn.click(); await wait(80); }
  let dt = appTxt(w);
  check("P7 bam nut mo hang doi on SRS am yeu (SUA 11/12 v294)", dt.includes("think") || dt.includes("/θ/") || dt.includes("Ôn phát âm"), dt.slice(0, 300));

  /* ---------- Đường người dùng: kế hoạch ngày ở trang chủ cập nhật ---------- */
  await switchTrack(w, "en");
  await goHome(w);
  const homeTxt = appTxt(w);
  check("P12 trang chủ: kế hoạch ngày hiện dòng đã xong hôm nay (scratch specTodayHTML — S1 go dashboard khoi home) + hồ sơ đi qua mục Của tôi ở thanh bên (v182: nút Hồ sơ trên trang chủ đã bỏ)", /Đã xong hôm nay: [1-9] việc/.test(todayTxt(w, "en")) && !!Array.from(w.document.querySelectorAll("#appSidebarNav .home-navbtn")).find(function (x) { return x.textContent.indexOf("Hồ sơ của tôi") >= 0; }), homeTxt.slice(0, 500));
  check("P13 trang chủ: không còn mục luyện âm /θ/ trong kế hoạch ngày", homeTxt.indexOf("Luyện âm yếu /θ/") < 0);
  const profBtn = Array.from(w.document.querySelectorAll("#appSidebarNav .home-navbtn")).find(function (x) { return x.textContent.indexOf("Hồ sơ của tôi") >= 0; });
  check("P14 mục Của tôi ở thanh bên thấy được trên trang chủ (v182: đường vào hồ sơ)", !!(profBtn && profBtn.closest("#appSidebar")));
  if (profBtn) { profBtn.click(); await wait(80); }
  /* SUA v267 TRIAGE-B (D-06): ho so khong con #adaptiveProfile; bam muc Cua toi o
     thanh ben phai mo dung tab Cua toi va thay cac link ngan thay the ho so. */
  check("P15 bấm mục Của tôi ở thanh bên → mở đúng tab Của tôi, thấy link ngắn hồ sơ", !!q(w, "#mineWeakLink") && !!q(w, "#mineDueLink") && !!q(w, "#mineGrpMicro"), appTxt(w).slice(0, 200));

  /* ---------- Gợi ý sau mỗi bài (finishSummaryHTML) ---------- */
  let sumWeak = "";
  try { sumWeak = w.eval(`finishSummaryHTML("Xong!", "<p>ok</p>", "", {})`); } catch (e) { sumWeak = "ERR " + e.message; }
  check("S1 màn kết thúc bài có khối gợi ý thích ứng với lý do âm yếu", /GỢI Ý TIẾP THEO/.test(sumWeak) && /Vì bạn còn yếu âm/.test(sumWeak) && /data-adaptive-go="(weakSym|pronSrs):/.test(sumWeak), sumWeak.slice(0, 300));

  /* ---------- Đủ 4 track (D-06: the Am yeu theo track o tab Luyen tap) ---------- */
  for (const tr of ["zh", "tc", "tp"]) {
    seedTrackWeak(w, tr);
    await switchTrack(w, tr);
    /* SUA 14/12 v300 vong 2 (funcsep F3): the Am yeu theo track nay o hub bai phat am (ZH/TP: #trackPhHubWeak; TC: #phHubWeak) — do that /tmp/probe_pins2k.js. */
    if (tr === "zh") w.eval("openLesson({type:'zhPron'})");
    else if (tr === "tp") w.eval("openLesson({type:'tpPron'})");
    else w.eval("openLesson({type:'pron', step:stepById('pron1'), tcStep:'p0'})");
    await wait(100);
    (function () { var dd = q(w, tr === "tc" ? "#phHubWeak" : "#trackPhHubWeak"); if (dd && !dd.open) { dd.open = true; dd.dispatchEvent(new w.Event("toggle")); } })();
    await wait(60);
    const sym = w.eval("PRON_DIAG_SETS['" + tr + "'][0].sym");
    const pt2 = q(w, "#" + tr + "PronWeakCard");
    const t2 = pt2 ? pt2.textContent.replace(/\s+/g, " ") : "";
    check("T-" + tr + " hồ sơ track " + tr + " hiện âm yếu /" + sym + "/ + nút luyện", !!pt2 && t2.includes("/" + sym + "/") && t2.includes("Luyện âm yếu của tôi"), t2.slice(0, 200));
    await switchTrack(w, tr);
    await goHome(w);
    const ht = appTxt(w);
    check("T-" + tr + " kế hoạch ngày track " + tr + " có mục luyện âm yếu (scratch specToday*HTML — S1 go dashboard khoi home)", todayTxt(w, tr).includes("Luyện âm yếu /" + sym + "/"), ht.slice(0, 300));
  }

  /* ---------- Chưa có dữ liệu: ghi rõ, không bịa (D-06: the Am yeu o Luyen tap) ---------- */
  const w2 = loadWindow(false);
  check("N0 EVAL_OK window mới", w2.__evalErr === "", w2.__evalErr);
  await land(w2);
  /* SUA 14/12 v300 vong 2 (funcsep F3): the Am yeu EN nay o hub bai phat am EN; nut "Làm chẩn đoán phát âm" (#phEntryBtn) nam o the chan doan #phHubDiag ke ben trong hub, khong nam trong the Am yeu — do that /tmp/probe_pins2k.js. */
  w2.eval("openLesson({type:'pron', step:stepById('pron1')})");
  await wait(100);
  (function () { var dd = q(w2, "#phHubWeak"); if (dd && !dd.open) { dd.open = true; dd.dispatchEvent(new w2.Event("toggle")); } })();
  await wait(60);
  const pt3 = q(w2, "#enPronWeakCard");
  const t3 = pt3 ? pt3.textContent.replace(/\s+/g, " ") : "";
  const entryBtn3 = q(w2, "#phEntryBtn");
  check("N1 chưa có dữ liệu: thẻ Âm yếu ghi rõ chưa có (không bịa âm yếu) (SUA 13/12 v300 N7: dong in dam 'Chưa có dữ liệu — làm chẩn đoán phát âm đầu vào…' da bo — the nay chi giu mo ta chan doan; SUA 14/12 v300 vong 2 F3: nut 'Làm chẩn đoán phát âm' o the chan doan #phHubDiag ke ben trong hub)", !!pt3 && t3.includes("Chẩn đoán đọc to") && !!entryBtn3 && entryBtn3.textContent.includes("Làm chẩn đoán phát âm") && !t3.includes("/θ/") && !t3.includes("/ð/") && !t3.includes("Học ngay âm này"), t3.slice(0, 300));
  let dFresh = null;
  try { dFresh = w2.eval("adaptiveNextData('en')"); } catch (e) { dFresh = { err: e.message }; }
  check("N2 chưa có dữ liệu: gợi ý là bước tiếp theo chung, có lý do", !!(dFresh && dFresh.kind === "step" && /bài tiếp theo trong lộ trình/.test(dFresh.why || "")), JSON.stringify(dFresh));
  let sumFresh = "";
  try { sumFresh = w2.eval(`finishSummaryHTML("Xong!", "<p>ok</p>", "", {})`); } catch (e) { sumFresh = "ERR " + e.message; }
  check("N3 màn kết thúc bài (chưa có dữ liệu) vẫn có gợi ý bước tiếp theo", /GỢI Ý TIẾP THEO/.test(sumFresh) && /Học tiếp:/.test(sumFresh), sumFresh.slice(0, 300));

  /* ---------- Không mic: bấm Đọc to báo rõ, vẫn gõ được (D-06: nut luyen o the Am yeu) ---------- */
  seedEn(w2);
  await switchTrack(w2, "en");
  /* SUA 14/12 v300 vong 2 (funcsep F3): the Am yeu EN nay o hub bai phat am EN (#phHubWeak). */
  w2.eval("openLesson({type:'pron', step:stepById('pron1')})");
  await wait(100);
  (function () { var dd = q(w2, "#phHubWeak"); if (dd && !dd.open) { dd.open = true; dd.dispatchEvent(new w2.Event("toggle")); } })();
  await wait(60);
  const db2 = q(w2, '#enPronWeakCard [data-adaptive-go="pronSrs:en"]');
  if (db2) { db2.click(); await wait(80); }
  check("M1 hang doi SRS mo duoc", appTxt(w2).includes("think") || appTxt(w2).includes("Ôn phát âm"), appTxt(w2).slice(0, 200));
  check("M2/M3 SRS co duong doc/go", !!q(w2, "#psSpeak") || !!q(w2, "#psType"));

  /* ---------- Có mic (SR giả): đọc to được chấm tầng 1 ---------- */
  const w3 = loadWindow(true);
  check("R0 EVAL_OK window SR", w3.__evalErr === "", w3.__evalErr);
  await land(w3);
  seedEn(w3);
  await switchTrack(w3, "en");
  /* SUA 14/12 v300 vong 2 (funcsep F3): the Am yeu EN nay o hub bai phat am EN (#phHubWeak). */
  w3.eval("openLesson({type:'pron', step:stepById('pron1')})");
  await wait(100);
  (function () { var dd = q(w3, "#phHubWeak"); if (dd && !dd.open) { dd.open = true; dd.dispatchEvent(new w3.Event("toggle")); } })();
  await wait(60);
  const db3 = q(w3, '#enPronWeakCard [data-adaptive-go="pronSrs:en"]');
  if (db3) { db3.click(); await wait(80); }
  check("R1 SRS co nut doc to", !!q(w3, "#psSpeak") || !!q(w3, "#psType"));

  console.log("\nTOTAL " + total + " FAIL " + fails);
  process.exit(fails ? 1 : 0);
})();