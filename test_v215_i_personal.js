/* Probe v215 (5e) — ca nhan hoa: muc tieu trong Ho so + dong bo ke hoach +
   fallback goi y theo nganh/so thich. Chay tren BAN SAO DA AP trong thu muc nay:
   NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v215_i_personal.js
   Du lieu kiem: ho so + muc tieu mau CO DINH trong probe (khong dung ngay gio
   that ngoai viec tinh "con N ngay" tu todayStr() cua web — cung cach tinh
   nhu clPlanHTML). Khong day live. Khong sua file goc.
   Luu y QT-09: chuoi cam duoc ghep tu 3 manh (khong viet thang vao file). */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const BASE = __dirname;
const htmlSrc = fs.readFileSync(path.join(BASE, "index.html"), "utf8");
const cnSrc = fs.readFileSync(path.join(BASE, "content-new.js"), "utf8");
const swSrc = fs.readFileSync(path.join(BASE, "sw.js"), "utf8");

let pass = 0, fail = 0;
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS " + name); }
  else { fail++; console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}
function q(w, sel) { return w.document.querySelector(sel); }
function qa(w, sel) { return Array.from(w.document.querySelectorAll(sel)); }
function norm(s) { return String(s || "").replace(/\s+/g, " ").trim(); }
function txt(w, sel) { const el = q(w, sel); return el ? norm(el.textContent) : ""; }
function appTxt(w) { const el = w.document.querySelector("#app"); return norm(el && el.textContent || ""); }
const wait = (ms) => new Promise(r => setTimeout(r, ms));

function makeFakeIDB() {
  const stores = {};
  function req(result) { const r = { result, onsuccess: null, onerror: null }; setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; }
  return { open: () => { const r = req({ objectStoreNames: [], transaction: () => ({ objectStore: (n) => ({ getAll: () => req(stores[n] || []), put: (v) => { stores[n] = stores[n] || []; stores[n].push(v); return req(undefined); }, delete: (k) => { stores[n] = (stores[n] || []).filter(x => x.id !== k); return req(undefined); } }) }) }); setTimeout(() => r.onupgradeneeded && r.onupgradeneeded({ target: r }), 0); setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; } };
}
function loadWindow() {
  const dom = new JSDOM(htmlSrc, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.indexedDB = makeFakeIDB();
  w.URL.createObjectURL = () => "blob:fake"; w.URL.revokeObjectURL = () => {};
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  class FakeUtterance { constructor(text) { this.text = text; } }
  w.SpeechSynthesisUtterance = FakeUtterance;
  w.speechSynthesis = { speak: () => {}, cancel: () => {}, getVoices: () => [] };
  w.MediaRecorder = class { constructor() {} start() {} stop() {} };
  w.AudioContext = class { constructor() {} close() {} };
  w.webkitAudioContext = w.AudioContext;
  w.fetch = () => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({}) });
  const inlines = [...htmlSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const g71 = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"].map(f => fs.readFileSync(path.join(BASE, f), "utf8")).join("\n");
  let evalErr = "";
  try {
    w.eval(fs.readFileSync(path.join(BASE, "config.js"), "utf8") + "\n" +
      fs.readFileSync(path.join(BASE, "content.js"), "utf8") + "\n" + cnSrc + "\n" + inlines + "\n" + g71 +
      "\n;window.__CONTENT = CONTENT;");
  } catch (e) { evalErr = e.message; }
  w.__supabaseReady = Promise.resolve({ auth: { getSession: () => Promise.resolve({ data: { session: { access_token: "tok-test" } } }) } });
  w.__evalErr = evalErr;
  return w;
}
function ev(w, code) { return w.eval(code); }
async function goTab(w, tab) { ev(w, "curTab='" + tab + "'; curLesson=null; render();"); await wait(120); }
async function clickSel(w, sel) { const b = q(w, sel); if (!b) return false; b.click(); await wait(120); return true; }
/* Ngay cach todayStr() dung N ngay (tinh theo lich, khong phu thuoc mui gio). */
function datePlus(w, n) {
  const t = ev(w, "todayStr()");
  const y = +t.slice(0, 4), m = +t.slice(5, 7), d = +t.slice(8, 10);
  const dt = new Date(Date.UTC(y, m - 1, d + n));
  const p = (x) => String(x).padStart(2, "0");
  return dt.getUTCFullYear() + "-" + p(dt.getUTCMonth() + 1) + "-" + p(dt.getUTCDate());
}

(async function () {
  /* ---------- C0. Marker + chuoi cam + ham Pers_ ---------- */
  check("C0-marker-v215-i", htmlSrc.indexOf("v215-i-personal") >= 0, "thieu marker");
  const FORBIDDEN = ["Wav", "2Vec", "2"].join("");
  check("C0-khong-chuoi-cam", htmlSrc.indexOf(FORBIDDEN) < 0 && cnSrc.indexOf(FORBIDDEN) < 0, "co chuoi cam QT-09");
  check("C0-cache-khong-doi; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.indexOf('CACHE_VERSION = "ielts-cache-v359"') >= 0, "ban nay khong bump cache (khong doi sw.js)");

  const w = loadWindow();
  await wait(100);
  check("C1-eval-ok", !w.__evalErr, "eval loi: " + w.__evalErr);
  check("C2-ham-Pers-co", ["Pers_targetRaw", "Pers_targetNum", "Pers_currentLabel", "Pers_goalProgressText", "Pers_goalBlockHTML"].every(function (f) { return ev(w, "typeof " + f) === "function"; }), "thieu ham Pers_");

  /* ---------- P1. EN, chua dat muc tieu ---------- */
  ev(w, "state = freshState(); state.track='en'; state.trackChosen=true; saveState();");
  await goTab(w, "mine");
  check("P1-line-muc-tieu-co", !!q(w, "#mineTargetBandLine") && txt(w, "#mineTargetBandLine").indexOf("Band mục tiêu") >= 0, txt(w, "#mineTargetBandLine"));
  check("P1-chua-dat", txt(w, "#mineTargetBandLine").indexOf("chưa đặt") >= 0, txt(w, "#mineTargetBandLine"));
  check("P1-tien-do-chua-dat", !!q(w, "#persGoalProgress") && txt(w, "#persGoalProgress").indexOf("Chưa đặt mục tiêu") >= 0, txt(w, "#persGoalProgress"));
  check("P1-khong-trung-id", qa(w, "#mineTargetBandLine").length === 1 && qa(w, "#persGoalProgress").length === 1, "trung id muc tieu");
  check("P1-planStatus-con-nguyen", txt(w, "#planStatus").indexOf("Chưa có kế hoạch") >= 0, txt(w, "#planStatus"));

  /* ---------- P2. EN, muc tieu co dinh: targetBand 6,5, hien tai Band 5,0, xong 3/7 buoc ---------- */
  ev(w, "state = freshState(); state.track='en'; state.trackChosen=true;\n" +
    "state.targetBand='6,5'; state.entryPlaced={band:'Band 5,0'};\n" +
    "['pron1','classroom','gram0'].forEach(function(id){ state.progress['ch1:'+id]={done:true, at:Date.now()}; });\n" +
    "saveState();");
  await goTab(w, "mine");
  const scopeTxt = ev(w, "JSON.stringify(trackCurrentScope89())");
  const scope = JSON.parse(scopeTxt);
  check("P2-scope-that-3-7", scope.doneCount === 3 && scope.totalSteps === 7 && scope.scopeLabel === "chương 1", scopeTxt);
  const pg2 = txt(w, "#persGoalProgress");
  check("P2-muc-tieu-6-5", pg2.indexOf("Mục tiêu: 6,5") >= 0, pg2);
  check("P2-hien-tai-Band-5-0", pg2.indexOf("Hiện tại: Band 5,0") >= 0, pg2);
  check("P2-con-cach-1-5-band", pg2.indexOf("Còn cách mục tiêu 1,5 band") >= 0, pg2);
  check("P2-da-xong-3-7-buoc", pg2.indexOf("Đã xong 3/7 bước chương 1") >= 0, pg2);
  check("P2-chua-dat-ngay-dich", pg2.indexOf("Chưa đặt ngày đích") >= 0, pg2);
  check("P2-line1-hien-6-5", txt(w, "#mineTargetBandLine").indexOf("6,5") >= 0, txt(w, "#mineTargetBandLine"));

  /* ---------- P3. EN, co ngay dich: plan +30 ngay ---------- */
  const d30 = datePlus(w, 30);
  ev(w, "state.plan={band:'Band 6,5', date:'" + d30 + "'}; saveState();");
  await goTab(w, "mine");
  const pg3 = txt(w, "#persGoalProgress");
  check("P3-con-30-ngay-toi-dich", pg3.indexOf("Còn 30 ngày tới đích (" + d30 + ")") >= 0, pg3);
  check("P3-planStatus-van-bao-dung-tien-do", txt(w, "#planStatus").indexOf("Đang đúng tiến độ") >= 0, txt(w, "#planStatus"));

  /* ---------- P4. EN, plan.band lam muc tieu khi targetBand trong ---------- */
  ev(w, "state = freshState(); state.track='en'; state.trackChosen=true;\n" +
    "state.targetBand=null; state.entryPlaced={band:'Band 5,0'};\n" +
    "state.plan={band:'Band 6,5', date:'" + d30 + "'}; saveState();");
  await goTab(w, "mine");
  check("P4-line1-hien-plan-band", txt(w, "#mineTargetBandLine").indexOf("Band 6,5") >= 0, txt(w, "#mineTargetBandLine"));
  check("P4-tien-do-dung-plan-band", txt(w, "#persGoalProgress").indexOf("Mục tiêu: Band 6,5") >= 0, txt(w, "#persGoalProgress"));

  /* ---------- P5. Luu ke hoach dien targetBand khi chua co; khong ghi de khi da co ---------- */
  ev(w, "state = freshState(); state.track='en'; state.trackChosen=true; saveState();");
  await goTab(w, "mine");
  const sel = q(w, "#planBandSel"), dtInp = q(w, "#planDateInp");
  check("P5a-co-form-ke-hoach", !!sel && !!dtInp && !!q(w, "#planSaveBtn"), "thieu planBandSel/planDateInp/planSaveBtn");
  if (sel && dtInp) { sel.value = "Band 6,5"; dtInp.value = d30; }
  await clickSel(w, "#planSaveBtn");
  check("P5b-planSave-dien-targetBand", ev(w, "state.targetBand") === "6,5", "got " + ev(w, "state.targetBand"));
  check("P5c-planSave-luu-plan", ev(w, "state.plan && state.plan.band") === "Band 6,5" && ev(w, "state.plan && state.plan.date") === d30, JSON.stringify(ev(w, "state.plan")));
  check("P5d-sau-luu-line-hien-6-5", txt(w, "#mineTargetBandLine").indexOf("6,5") >= 0, txt(w, "#mineTargetBandLine"));
  ev(w, "state.targetBand='7,0'; saveState();");
  await goTab(w, "mine");
  const sel2 = q(w, "#planBandSel"); if (sel2) sel2.value = "Band 5,5";
  await clickSel(w, "#planSaveBtn");
  check("P5e-planSave-khong-ghi-de-targetBand", ev(w, "state.targetBand") === "7,0", "got " + ev(w, "state.targetBand"));

  /* ---------- P6. Hoi quy v213 F1-F3: luu targetBand tay ---------- */
  ev(w, "state = freshState(); state.track='en'; state.trackChosen=true; saveState();");
  await goTab(w, "mine");
  check("P6a-co-input-nut-luu", !!q(w, "#targetBandInp") && !!q(w, "#targetBandSave"), "thieu targetBandInp/targetBandSave");
  const inp = q(w, "#targetBandInp"); if (inp) inp.value = "6,5";
  await clickSel(w, "#targetBandSave");
  check("P6b-luu-targetBand-6-5", ev(w, "state.targetBand") === "6,5" && txt(w, "#mineTargetBandLine").indexOf("6,5") >= 0, "got " + ev(w, "state.targetBand"));

  /* ---------- P7. ZH: muc tieu HSK 3, tien do tinh theo chặng that ---------- */
  ev(w, "state = freshState(); state.track='zh'; state.trackChosen=true; state.targetBand='HSK 3'; saveState();");
  await goTab(w, "mine");
  const zscope = JSON.parse(ev(w, "JSON.stringify(trackCurrentScope89())"));
  const pg7 = txt(w, "#persGoalProgress");
  check("P7-zh-muc-tieu-HSK-3", pg7.indexOf("Mục tiêu: HSK 3") >= 0, pg7);
  check("P7-zh-da-xong-theo-scope-that", pg7.indexOf("Đã xong " + zscope.doneCount + "/" + zscope.totalSteps + " bước " + zscope.scopeLabel) >= 0, pg7 + " | scope=" + JSON.stringify(zscope));
  check("P7-zh-nhan-muc-tieu", txt(w, "#mineTargetBandLine").indexOf("Cấp HSK mục tiêu") >= 0, txt(w, "#mineTargetBandLine"));

  /* ---------- P8. TC: profile khong khop gi -> fallback noi that (khong im lang) ---------- */
  ev(w, "state = freshState(); state.track='tc'; state.trackChosen=true;\n" +
    "state.onboardingProfile={industry:'hoc-thuat', interests:['am-nhac']}; state.onboardingDone=true; saveState(); /* SUA 22/11 v235: profile mau cu (the-thao) gio khop bo moi 'ETS/IIBC: Giai tri, van hoa & the thao' nen fallback khong hien nua; doi sang am-nhac (da kiem jsdom: onbVocabMatch('tc')=null, rpScore=0) de giu muc dich kiem fallback */");
  check("P8a-tc-that-su-khong-khop", ev(w, "onbVocabMatch('tc')") === null && ev(w, "(function(){var l=rpScenSorted('tc');return l.length?onbRpScore(l[0],onbProfile()).score:0;})()") === 0, "rp/vm van khop — doi profile mau");
  await goTab(w, "home");
  /* PIN-B3 v304 S1: the goi y #onbSuggest khong con tren home (ham onbSuggestHTML van con, khong con call site) — kiem qua render scratch. */
  var sc8 = w.document.createElement("div"); w.document.body.appendChild(sc8);
  sc8.innerHTML = ev(w, "onbSuggestHTML('tc')");
  check("P8b-fallback-co-the-goi-y", !!q(w, "#onbSuggest"), "thieu #onbSuggest khi khong khop");
  check("P8c-fallback-noi-that", txt(w, "#onbSuggest").indexOf("Chưa có tình huống hay bộ từ nào hợp với ngành Học thuật / Du học") >= 0, txt(w, "#onbSuggest"));
  check("P8d-fallback-co-nut-doi", !!q(w, '#onbSuggest [data-adaptive-go="onbEdit"]'), "thieu nut Doi nganh/so thich");
  await clickSel(w, '#onbSuggest [data-adaptive-go="onbEdit"]');
  check("P8e-nut-doi-mo-lai-onboarding", !!q(w, "#onbCard"), "bam Doi khong mo lai onboarding");
  sc8.remove();

  /* ---------- P9. Hoi quy v183: profile khop -> goi y that (khong fallback) ---------- */
  ev(w, "state = freshState(); state.track='en'; state.trackChosen=true;\n" +
    "state.onboardingProfile={industry:'cong-so', interests:['am-thuc']}; state.onboardingDone=true; saveState();");
  await goTab(w, "home");
  /* PIN-B3 v304 S1: nhu P8 — kiem qua render scratch onbSuggestHTML. */
  var sc9 = w.document.createElement("div"); w.document.body.appendChild(sc9);
  sc9.innerHTML = ev(w, "onbSuggestHTML('en')");
  const sg9 = txt(w, "#onbSuggest");
  check("P9a-goi-y-that-con", !!q(w, "#onbSuggest") && (sg9.indexOf("Đóng vai:") >= 0 || sg9.indexOf("Học bộ từ:") >= 0), sg9);
  check("P9b-khong-fallback-khi-khop", sg9.indexOf("Chưa có tình huống") < 0, sg9);
  sc9.remove();

  /* ---------- P10. Khong profile -> khong co the goi y (nhu cu) ---------- */
  ev(w, "state = freshState(); state.track='en'; state.trackChosen=true; saveState();");
  await goTab(w, "home");
  check("P10-khong-profile-khong-goi-y", !q(w, "#onbSuggest"), "co #onbSuggest khi chua co profile");

  console.log("\nTONG v215-i-personal: " + pass + " PASS, " + fail + " FAIL");
  process.exit(fail ? 1 : 0);
})();