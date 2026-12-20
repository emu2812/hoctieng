// v239 W-A — elsaSoundVerdict "Dễ nhầm" TC-aware.
// (i) verdict truc tiep: 44 am EN + 43 am TC (SUA 07/12 v286: 44->43 do SYS-2 LOT-PALM merger); (ii) renderSylDetail tc/en;
// (iii) ket qua tap bai am TC qua phPracticeFinish; (iv) chuoi VK the tu TC.
// Luu y: 2 mo ta am chung (phEntry.ex) van nhac tu EN ("about" o /ə/, "she" o
// /ʃ/) — du lieu mo ta chung, khong phai dong "De nham"; probe assert "KHONG
// co tu EN a/b" tren CHINH dong "De nham" (phan task nay doi) + guide chua
// tu TC.
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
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
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "Hi" }) });
  w.__supabaseReady = Promise.resolve(null);
  w.speechSynthesis = { cancel: function () {}, speak: function () {}, getVoices: function () { return []; } };
  w.FaceMesh = function () { this.setOptions = function () {}; this.onResults = function () {}; this.send = function () {}; };
  const ctxStub = new Proxy({}, { get: (t, k) => { if (k === "measureText") return () => ({ width: 0 }); if (k === "getImageData") return () => ({ data: [] }); return function () {}; }, set: () => true });
  w.HTMLCanvasElement.prototype.getContext = function () { return ctxStub; };
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const contentJs = fs.readFileSync(path.join(DIR, "..", "ielts-rebuild", "content.js"), "utf8");
  const contentNew = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
  const configJs = fs.readFileSync(path.join(DIR, "..", "ielts-rebuild", "config.js"), "utf8");
  w.eval(configJs + "\n" + contentJs + "\n" + contentNew + "\n" + inlines + "\n;window.__TEST_CONTENT = CONTENT;");
  try { var lg = w.document.querySelector("#landGuest"); if (lg) lg.click(); var le = w.document.querySelector("#landEn"); if (le) le.click(); } catch (e) {}
  return w;
}
let total = 0, fails = 0;
function check(name, ok, info) { total++; if (!ok) { fails++; console.log("FAIL: " + name + (info !== undefined ? " | " + info : "")); } else console.log("ok: " + name); }
function q(w, sel) { return w.document.querySelector(sel); }
function qa(w, sel) { return [...w.document.querySelectorAll(sel)]; }
function txt(w, sel) { const el = q(w, sel); return el ? el.textContent : ""; }
function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }
function ev(w, s) { return w.eval(s); }
function appTxt(w) { return txt(w, "#app"); }
function deNhamLine(v) { return (v.guide || []).filter(function (g) { return g.indexOf("Dễ nhầm") === 0; }); }
function pairPara(w) { return qa(w, "#app p").filter(function (p) { return p.textContent.indexOf("Cặp âm dễ nhầm") >= 0; }).map(function (p) { return p.textContent; }).join(" "); }

(async function () {
  /* ============ (i) verdict truc tiep: 44 am x 2 track ============ */
  console.log("\n== (i) elsaSoundVerdict truc tiep ==");
  {
    const w = loadWindow();
    const syms = ev(w, "phAllOrder()");
    const tcSyms = ev(w, "Object.keys(TC_PH_PAIRS)"); /* SUA 07/12 v286: 43 key TC (SYS-2) cho cac check TC; giu syms (44) cho A1 + cac check EN */
    check("A1 du 44 am", syms.length === 44, "found " + syms.length);
    check("A2 TC_PH_PAIRS du 43 muc, tat ca minimal:false (khong mao nhan cap toi thieu) (SUA 07/12 v286: 44->43 do SYS-2)",
      ev(w, "Object.keys(TC_PH_PAIRS).length") === 43 && ev(w, "Object.keys(TC_PH_PAIRS).every(function(s){ return TC_PH_PAIRS[s].minimal === false; })"));
    const badTc = [], noLineTc = [], leakEn = [];
    tcSyms.forEach(function (s) { /* SUA 07/12 v286: duyet 43 key TC; tra EN qua khoa Anh */
      const tc = ev(w, "TC_PH_PAIRS['" + s + "']");
      const enS = ev(w, "tcEnKey('" + s + "')");
      const en = ev(w, "RB_PH_PAIRS['" + enS + "']");
      const v = ev(w, "elsaSoundVerdict('" + s + "', TC_PH_ALL_EXAMPLES['" + s + "'], null, true)");
      const lines = deNhamLine(v);
      if (lines.length !== 1) { noLineTc.push(s); return; }
      const L = lines[0];
      const isNoPair = String(tc.partner).indexOf("không có") === 0;
      if (L.indexOf('"' + tc.a + '"') < 0) badTc.push(s + ": thieu TC a " + tc.a);
      if (!isNoPair) {
        if (L.indexOf('"' + tc.b + '"') < 0) badTc.push(s + ": thieu TC b " + tc.b);
        const partnerD = ev(w, "dispSymKey('" + tc.partner + "')"); /* SUA 13/12 v298: dong 'De nham' hien ɹ (dispSymKey), khoa partner van 'r' */
        if (L.indexOf("/" + partnerD + "/") < 0) badTc.push(s + ": thieu /partner/ " + tc.partner + " (hien /" + partnerD + "/)");
        if (L.indexOf("Dễ nhầm với /" + partnerD + "/:") !== 0) badTc.push(s + ": sai mau cau");
      } else {
        if (L.indexOf("tiếng Việt " + tc.partner) < 0) badTc.push(s + ": thieu 'tieng Viet khong co'");
      }
      if (L.indexOf('"' + en.a + '"') >= 0 || L.indexOf('"' + en.b + '"') >= 0) leakEn.push(s + ": lo tu EN " + en.a + "/" + en.b);
    });
    check("A3 TC: du 43 am deu co dong 'Dễ nhầm' (SUA 07/12 v286: 44->43 do SYS-2)", noLineTc.length === 0, JSON.stringify(noLineTc));
    check("A4 TC: dong 'Dễ nhầm' dung mau + du tu TC a/b + partner (SUA 07/12 v286: duyet 43 key TC)", badTc.length === 0, JSON.stringify(badTc));
    check("A5 TC: dong 'Dễ nhầm' KHONG chua tu EN a/b (SUA 07/12 v286: duyet 43 key TC)", leakEn.length === 0, JSON.stringify(leakEn));
    const noMin = ev(w, "Object.keys(TC_PH_PAIRS).filter(function(s){ return elsaSoundVerdict(s, TC_PH_ALL_EXAMPLES[s], null, true).guide.join(' ').indexOf('tối thiểu') >= 0; })");
    check("A6 TC: guide khong he nhac 'tối thiểu' (khong mao nhan cap toi thieu) (SUA 07/12 v286: duyet 43 key TC)", noMin.length === 0, JSON.stringify(noMin));
    const reasons = ev(w, "Object.keys(RB_PH_PAIR_REASONS)");
    check("A7 EN: du 44 am co reason (SUA 29/11 v266 W1 E07: 4 -> 44 khoa)",
      reasons.length === 44 && syms.every(function (s) { return reasons.indexOf(s) >= 0; }), JSON.stringify(reasons));
    const badEn = [];
    syms.forEach(function (s) { /* SUA 29/11 v266 W1 E07: kiem ca 44 am EN, khong chi 4 am cu */
      const v = ev(w, "elsaSoundVerdict('" + s + "', RB_PH_ALL_EXAMPLES['" + s + "'], null)");
      const L = deNhamLine(v)[0] || "";
      if (L.indexOf(ev(w, "RB_PH_PAIR_REASONS['" + s + "']")) < 0) badEn.push(s + ": mat reason EN");
      const partner = ev(w, "RB_PH_PAIRS['" + s + "'].partner");
      const isNoPair = String(partner).indexOf("không có") === 0;
      if (!isNoPair) {
        const partnerD = ev(w, "dispSymKey('" + partner + "')"); /* SUA 13/12 v299 B: siet pin EN nhu TC A4 — dong 'De nham' hien ɹ (dispSymKey), khoa partner van 'r'; truoc day check EN PASS nho cau van chua "/r/" tieng Viet (am "l") */
        if (L.indexOf("/" + partnerD + "/") < 0) badEn.push(s + ": mat partner EN (hien /" + partnerD + "/)");
        if (L.indexOf("Dễ nhầm với /" + partnerD + "/:") !== 0) badEn.push(s + ": sai mau cau");
      } else {
        if (L.indexOf("không có") < 0) badEn.push(s + ": mat 'khong co'");
      }
      const tc = ev(w, "TC_PH_PAIRS[tcSym('" + s + "')]"); /* SUA 07/12 v286: tra TC qua tcSym ('ɒ' -> 'ɑ'), khong doc truc tiep bang khoa Anh */
      if (L.indexOf('"' + tc.a + '"') >= 0 || L.indexOf('"' + tc.b + '"') >= 0) badEn.push(s + ": lo tu TC vao EN");
    });
    check("A8 EN: 44 am co reason giu nguyen y het, khong lo tu TC (SUA 29/11 v266 W1 E07: 4 -> 44 khoa)", badEn.length === 0, JSON.stringify(badEn));
    const vEnTh = ev(w, "elsaSoundVerdict('θ', 'think', null)");
    check("A9 EN: /θ/ CO dong 'Dễ nhầm' voi think/sink, khong lo tu TC (SUA 29/11 v266 W1 E07: EN co reason nhu TC)", deNhamLine(vEnTh).length === 1 && deNhamLine(vEnTh)[0].indexOf("think") >= 0 && deNhamLine(vEnTh)[0].indexOf("sink") >= 0 && deNhamLine(vEnTh)[0].indexOf("/s/") >= 0 && deNhamLine(vEnTh)[0].indexOf("thermos") < 0 && deNhamLine(vEnTh)[0].indexOf("settle") < 0, JSON.stringify(vEnTh.guide));
    const vTcTh = ev(w, "elsaSoundVerdict('θ', 'thorough', null, true)");
    check("A10 TC: /θ/ CO dong 'Dễ nhầm' voi thermos/settle",
      deNhamLine(vTcTh).length === 1 && deNhamLine(vTcTh)[0].indexOf('"thermos"') >= 0 && deNhamLine(vTcTh)[0].indexOf('"settle"') >= 0, JSON.stringify(vTcTh.guide));
    const hTc = ev(w, "elsaSoundVerdictHTML('θ', 'thorough', {words:[{word:'thorough',ok:false}], issues:[{word:'thorough',heard:'torough',sound:'θ'}], transcript:'torough', score:30}, true)");
    const hEn = ev(w, "elsaSoundVerdictHTML('θ', 'think', {words:[{word:'think',ok:false}], issues:[{word:'think',heard:'tink',sound:'θ'}], transcript:'tink', score:30})");
    check("A11 HTML TC chua thermos/settle, khong chua think/sink",
      hTc.indexOf("thermos") >= 0 && hTc.indexOf("settle") >= 0 && hTc.indexOf('"think"') < 0 && hTc.indexOf('"sink"') < 0, hTc.slice(0, 400));
    check("A12 HTML EN (mac dinh) CO dong 'Dễ nhầm' o /θ/, khong lo tu TC (SUA 29/11 v266 W1 E07)", hEn.indexOf("Dễ nhầm") >= 0 && hEn.indexOf("think") >= 0 && hEn.indexOf("thermos") < 0 && hEn.indexOf("settle") < 0, hEn.slice(0, 400));
  }

  /* ============ (ii) renderSylDetail tc/en ============ */
  console.log("\n== (ii) renderSylDetail ==");
  {
    const w = loadWindow();
    const aiTh = "{words:[{word:'thorough',ok:false}], issues:[{word:'thorough',heard:'torough',sound:'θ'}], transcript:'torough', score:30}";
    ev(w, "sylOpen('tc', {word:'thorough', sym:'θ', aiRes:" + aiTh + "});");
    await sleep(60);
    const ansTc = txt(w, "#sylDiffAns");
    check("B1 TC θ: muc 1 'Nghe phân biệt' dung tu TC thermos/settle, khong dung think/sink",
      ansTc.indexOf("thermos") >= 0 && ansTc.indexOf("settle") >= 0 && ansTc.indexOf('"think"') < 0 && ansTc.indexOf('"sink"') < 0, ansTc);
    check("B2 TC θ: 'Cặp âm dễ nhầm' dung tu TC thermos/settle", (function () { const p = pairPara(w); return p.indexOf("thermos") >= 0 && p.indexOf("settle") >= 0; })(), pairPara(w));
    const fixTc = qa(w, "#app p").filter(function (p) { return p.textContent.indexOf("Cách sửa:") >= 0; }).map(function (p) { return p.textContent; }).join(" ");
    check("B3 TC θ: verdict 'Cách sửa' chua dong De nham TC (thermos/settle)", fixTc.indexOf("thermos") >= 0 && fixTc.indexOf("settle") >= 0, fixTc.slice(0, 400));
    /* 'think' khong co IPA trong kho EN (sylFindRead tra "") nen truyen ipa
       truc tiep — chi de co am tiet ma hien muc 3, khong doi tu kiem. */
    ev(w, "sylOpen('en', {word:'think', sym:'θ', ipa:'/θɪŋk/', aiRes:{words:[{word:'think',ok:false}], issues:[{word:'think',heard:'tink',sound:'θ'}], transcript:'tink', score:30}});");
    await sleep(60);
    const ansEn = txt(w, "#sylDiffAns");
    check("B4 EN θ: muc 1 giu tu EN think/sink", ansEn.indexOf("think") >= 0 && ansEn.indexOf("sink") >= 0, ansEn);
    check("B5 EN θ: 'Cặp âm dễ nhầm' giu tu EN think/sink", (function () { const p = pairPara(w); return p.indexOf("think") >= 0 && p.indexOf("sink") >= 0; })(), pairPara(w));
    const fixEn = qa(w, "#app p").filter(function (p) { return p.textContent.indexOf("Cách sửa:") >= 0; }).map(function (p) { return p.textContent; }).join(" ");
    check("B6 EN θ: verdict CO dong 'Dễ nhầm' (think/sink), khong lo tu TC (SUA 29/11 v266 W1 E07)", fixEn.indexOf("Dễ nhầm") >= 0 && fixEn.indexOf("think") >= 0 && fixEn.indexOf("sink") >= 0 && fixEn.indexOf("thermos") < 0 && fixEn.indexOf("settle") < 0, fixEn.slice(0, 400));
    ev(w, "sylOpen('tc', {word:'hire', sym:'h', aiRes:{words:[{word:'hire',ok:false}], issues:[{word:'hire',heard:'ire',sound:'h'}], transcript:'ire', score:30}});");
    await sleep(60);
    const ansH = txt(w, "#sylDiffAns");
    check("B7 TC h (khong co /h/): muc 1 dung tu TC highly + 'tiếng Việt không có /h/'",
      ansH.indexOf("highly") >= 0 && ansH.indexOf("không có /h/") >= 0, ansH);
    check("B8 TC h: 'Cặp âm dễ nhầm' dung highly + 'không có /h/'", (function () { const p = pairPara(w); return p.indexOf("highly") >= 0 && p.indexOf("không có /h/") >= 0; })(), pairPara(w));
    ev(w, "sylOpen('tc', {word:'agreement', sym:'ə', aiRes:{words:[{word:'agreement',ok:false}], issues:[{word:'agreement',heard:'greement',sound:'ə'}], transcript:'greement', score:30}});");
    await sleep(60);
    check("B9 TC ə: muc 1 dung tu TC via/owe", (function () { const a = txt(w, "#sylDiffAns"); return a.indexOf("via") >= 0 && a.indexOf("owe") >= 0; })(), txt(w, "#sylDiffAns"));
  }

  /* ============ (iii) ket qua tap bai am qua phPracticeFinish ============ */
  console.log("\n== (iii) phPracticeFinish ==");
  {
    const w = loadWindow();
    ev(w, "state.track = 'tc'; saveState();");
    ev(w, "openLesson({ type: 'pron', step: stepById('pron1'), sound: 'θ', sub: 0, tcPron: true });");
    await sleep(60);
    ev(w, "document.querySelector('#app').insertAdjacentHTML('beforeend', '<div id=\"phPracticeResult\"></div>');");
    ev(w, "MR.lastPronWords = [{word:'thorough',ok:false}]; MR.lastPronIssues = [{word:'thorough',heard:'torough',sound:'θ'}]; MR.lastPronTranscript = 'torough';");
    ev(w, "phPracticeFinish(document.querySelector('#app'), curLesson.step, curLesson, 'θ', 30, 90);");
    const resTc = txt(w, "#phPracticeResult");
    check("C1 TC: ket qua tap bai am hien verdict TC (thermos/settle), khong lo think/sink",
      resTc.indexOf("thermos") >= 0 && resTc.indexOf("settle") >= 0 && resTc.indexOf('"think"') < 0 && resTc.indexOf('"sink"') < 0, resTc.slice(0, 400));
    check("C2 TC: tu vi du cham la tu TC 'thorough'", resTc.indexOf("thorough") >= 0, resTc.slice(0, 300));
    /* EN doi chung dung /ʊə/ (reason nhac cap EN sure/shore). SUA 29/11 v266 W1 E07:
       tu nay ca 44 am EN deu co reason (truoc chi 4 am) nen /θ/ EN cung co dong
       "De nham"; giu /ʊə/ lam doi chung nhu cu, khong doi sang /θ/. */
    ev(w, "state.track = 'en'; saveState();");
    ev(w, "openLesson({ type: 'pron', step: stepById('pron1'), sound: 'ʊə', sub: 0 });");
    await sleep(60);
    ev(w, "document.querySelector('#app').insertAdjacentHTML('beforeend', '<div id=\"phPracticeResult\"></div>');");
    ev(w, "MR.lastPronWords = [{word:'sure',ok:false}]; MR.lastPronIssues = [{word:'sure',heard:'shore',sound:'ʊə'}]; MR.lastPronTranscript = 'shore';");
    ev(w, "phPracticeFinish(document.querySelector('#app'), curLesson.step, curLesson, 'ʊə', 30, 90);");
    const resEn = txt(w, "#phPracticeResult");
    check("C3 EN: ket qua tap bai am giu EN (sure/shore), khong lo secure/order",
      resEn.indexOf("sure") >= 0 && resEn.indexOf("shore") >= 0 && resEn.indexOf("secure") < 0 && resEn.indexOf('"order"') < 0, resEn.slice(0, 400));
  }

  /* ============ (iv) chuoi VK: vocabKnownStart -> SimulateGrade -> RenderResult ============ */
  console.log("\n== (iv) chuoi VK the tu ==");
  {
    const w = loadWindow();
    ev(w, "document.body.insertAdjacentHTML('beforeend', '<div id=\"vkSlot\"></div><div id=\"vkRes\"></div>');");
    ev(w, "MR.lastPronWords = [{word:'thorough',ok:false}]; MR.lastPronIssues = [{word:'thorough',heard:'torough',sound:'θ'}]; MR.lastPronTranscript = 'torough';");
    ev(w, "vocabKnownStart('tc:k1:0', 'thorough', 'θ', document.querySelector('#vkSlot'), document.querySelector('#vkRes'), null, null, null, 'tc');");
    check("D1 VK.track='tc' sau vocabKnownStart(..., 'tc')", ev(w, "VK.track") === "tc" && ev(w, "VKR.track") === "tc", "VK.track=" + ev(w, "VK.track"));
    ev(w, "vocabKnownSimulateGrade(30, 90);");
    const resTc = txt(w, "#vkRes");
    check("D2 TC: SimulateGrade hien verdict TC (thermos/settle), khong lo think/sink",
      resTc.indexOf("thermos") >= 0 && resTc.indexOf("settle") >= 0 && resTc.indexOf('"think"') < 0 && resTc.indexOf('"sink"') < 0, resTc.slice(0, 400));
    check("D3 VK.track duoc xoa sau khi cham xong", ev(w, "VK.track") === "", "VK.track=" + ev(w, "VK.track"));
    ev(w, "MR.lastPronWords = [{word:'think',ok:false}]; MR.lastPronIssues = [{word:'think',heard:'tink',sound:'θ'}]; MR.lastPronTranscript = 'tink';");
    ev(w, "vocabKnownStart('en:k1:0', 'think', 'θ', document.querySelector('#vkSlot'), document.querySelector('#vkRes'), null, null, null, 'en');");
    ev(w, "vocabKnownSimulateGrade(30, 90);");
    const resEn = txt(w, "#vkRes");
    check("D4 EN: SimulateGrade CO dong 'Dễ nhầm' o /θ/ (think), khong lo tu TC (SUA 29/11 v266 W1 E07)", resEn.indexOf("Dễ nhầm") >= 0 && resEn.indexOf("think") >= 0 && resEn.indexOf("thermos") < 0 && resEn.indexOf("settle") < 0, resEn.slice(0, 400));
    ev(w, "vocabKnownStart('k1:0', 'think', 'θ', document.querySelector('#vkSlot'), document.querySelector('#vkRes'), null, null, null);");
    check("D5 Khong truyen track -> VK.track rong (mac dinh EN, giu hanh vi cu)", ev(w, "VK.track") === "", "VK.track=" + ev(w, "VK.track"));
    ev(w, "vocabKnownSimulateGrade(30, 90);");
    check("D6 Khong truyen track -> verdict EN (CO 'Dễ nhầm' o /θ/) (SUA 29/11 v266 W1 E07)", txt(w, "#vkRes").indexOf("Dễ nhầm") >= 0 && txt(w, "#vkRes").indexOf("think") >= 0 && txt(w, "#vkRes").indexOf("thermos") < 0 && txt(w, "#vkRes").indexOf("settle") < 0, txt(w, "#vkRes").slice(0, 300));
    const rrTc = ev(w, "var _d=document.createElement('div'); vocabKnownRenderResult(_d, 30, 90, false, 'x', {elsa:{sym:'θ', word:'thorough', aiRes:{words:[{word:'thorough',ok:false}], issues:[{word:'thorough',heard:'torough',sound:'θ'}], transcript:'torough', score:30}, tc:true}}); _d.textContent;");
    check("D7 RenderResult truc tiep elsa.tc=true -> verdict TC", rrTc.indexOf("thermos") >= 0 && rrTc.indexOf("settle") >= 0, rrTc.slice(0, 300));
    const rrEn = ev(w, "var _d2=document.createElement('div'); vocabKnownRenderResult(_d2, 30, 90, false, 'x', {elsa:{sym:'θ', word:'think', aiRes:{words:[{word:'think',ok:false}], issues:[{word:'think',heard:'tink',sound:'θ'}], transcript:'tink', score:30}, tc:false}}); _d2.textContent;");
    check("D8 RenderResult truc tiep elsa.tc=false -> verdict EN (CO 'Dễ nhầm' o /θ/) (SUA 29/11 v266 W1 E07)", rrEn.indexOf("Dễ nhầm") >= 0 && rrEn.indexOf("think") >= 0 && rrEn.indexOf("thermos") < 0 && rrEn.indexOf("settle") < 0, rrEn.slice(0, 300));
    // vocabKnownRetry: dung SAU khi mot lan cham da xong (VK inactive, VKR
    // van giu) — goi ngay khi VK con active se roi vao duong toggle
    // (StopAndGrade) chu khong phai retry, nen probe phai cham xong truoc.
    ev(w, "MR.lastPronWords = [{word:'thorough',ok:false}]; MR.lastPronIssues = [{word:'thorough',heard:'torough',sound:'θ'}]; MR.lastPronTranscript = 'torough';");
    ev(w, "vocabKnownStart('tc:k1:0', 'thorough', 'θ', document.querySelector('#vkSlot'), document.querySelector('#vkRes'), null, null, null, 'tc');");
    ev(w, "vocabKnownSimulateGrade(30, 90);");
    ev(w, "vocabKnownRetry();");
    check("D9 vocabKnownRetry giu VK.track='tc'", ev(w, "VK.track") === "tc", "VK.track=" + ev(w, "VK.track"));
    ev(w, "vocabKnownSimulateGrade(30, 90);");
    check("D10 Sau retry, SimulateGrade van verdict TC", txt(w, "#vkRes").indexOf("thermos") >= 0, txt(w, "#vkRes").slice(0, 300));
  }

  console.log("TONG: " + (total - fails) + " PASS, " + fails + " FAIL / " + total);
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.log("FAIL: crash", e && e.stack || e); process.exit(1); });
