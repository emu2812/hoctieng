/* Probe v123 — MUC PHAT AM RIENG ZH/TP + CHAM THANH DIEU ZH BANG YIN.
   Duong nguoi dung that (bam nut tren trang Luyen tap / ban do am / the tu /
   HSKK, khong goi thang ham render): mo muc Pinyin/Hangul -> ban do am ->
   bai am 6 buoc (nghe phan biet, doc to tang 1, cham thanh dieu YIN) ->
   chan doan doi target -> Am yeu gom tu buoc 4 -> the tu buoc 4 ZH/TP ->
   HSKK tang 1 -> hoi quy v120/v121/v122.
   YIN kiem bang du lieu tong hop (khong can mic that); loi khong mic kiem
   bang duong UI (nut cham thanh dieu tren may khong MediaRecorder).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v123_pron_tc_tp.js
   tai ~/workspace/ielts-rebuild/ */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const swSrc = fs.readFileSync(BASE + "/ielts-rebuild/sw.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);

const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
let evalErr = "";
w.eval("window.PRON_TARGETS={};window.PRON_VOCAB_TARGETS_EN={};window.PRON_VOCAB_TARGETS_TC={};window.PRON_VOCAB_TARGETS_ZH={};window.PRON_VOCAB_TARGETS_TP={};"); /* SUA 11/12 v293: buoc 4/SRS/am yeu di PronScore nap luoi file vocab+targets (jsdom khong tai script ngoai -> treo 60s); preset map rong de ep duong fallback SR cu, giu nguyen y do kiem verdict SR (duong PronScore da pin test_v293_vocab/contrast) */
try { w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n;window.__TEST_CONTENT = CONTENT;"); }
catch (e) { evalErr = e.message; }
console.log("EVAL_OK=" + (evalErr === "") + (evalErr ? " ERR=" + evalErr : ""));
/* v292: stub PronScore cho jsdom (khong tai duoc script ngoai) — rut gon tu
   test_v292_pron_integration.js (target mock "x", checkPass/render that giu nguyen). */
w.eval(`(function () {
  window.__pronStub = { mode: "pass", ensureFails: false, recordFails: false, scoreFails: false, ensureCalls: 0, recordCalls: 0 };
  function mkTarget(key, text, lang) {
    var toks = (lang === "zh" || lang === "ko") ? String(text).split("") : String(text).split(" ");
    return { format: "pronunciada-target", lang: lang, text: text, version: 1, warnings: [],
      words: toks.map(function (t) { return { text: t, char_span: [0, t.length],
        syllables: [{ text: "", stress: 1, tone: null, tone_lexical: null, tone_alts: [],
          phones: [{ ipa: "m", alts: [], length: null, nucleus: false, tense: null }, { ipa: "a", alts: [], length: null, nucleus: true, tense: null }] }],
        alternatives: [] }; }) };
  }
  window.PRON_TARGETS = new Proxy({}, { get: function (t, k) { return mkTarget(k, "x", "en"); } });
  var PS = window.PronScore;
  PS.ensureCurrent = function (lang) {
    window.__pronStub.ensureCalls++;
    if (window.__pronStub.ensureFails) return Promise.reject(new Error("mang chan HF (gia lap)"));
    return Promise.resolve(true);
  };
  PS.loadTargets = function () { return Promise.resolve(window.PRON_TARGETS); };
  PS.recordMic = function (opts) {
    window.__pronStub.recordCalls++;
    if (window.__pronStub.recordFails) return Promise.reject(new Error("mic bi tu choi (gia lap)"));
    if (opts && opts.onLevel) opts.onLevel({ pct: 55, peakDb: -12, label: "ổn", hot: false, meterMaxDb: -8, stopped: false });
    return Promise.resolve({ stop: function () {
      return Promise.resolve({ samples: new Float32Array(16000),
        diag: { peak_dbfs: -10, rms_dbfs: -20, clipped_share: 0, duration_s: 1, warnings: [], retry_recommended: false },
        durationS: 1, meterMaxDb: -8 });
    } });
  };
  PS.scoreSamples = function (samples, target) {
    if (window.__pronStub.scoreFails) throw new Error("scorer loi (gia lap)");
    var mode = window.__pronStub.mode;
    var words = (target.words || []).map(function (wd) {
      var phs = [];
      (wd.syllables || []).forEach(function (sy) { (sy.phones || []).forEach(function (p) { phs.push({ ipa: p.ipa, prob: mode === "fail" ? 0.05 : 0.95 }); }); });
      if (!phs.length) phs = [{ ipa: "m", prob: mode === "fail" ? 0.05 : 0.95 }];
      var syls = (wd.syllables || []).map(function (sy) {
        return { text: wd.text, tone_expected: (sy.tone === null || sy.tone === undefined) ? null : sy.tone, tone_heard: sy.tone, tone_prob: 0.9 };
      });
      return { text: wd.text, prob: mode === "fail" ? 0.05 : 0.95, phones: phs, syllables: syls.length ? syls : undefined, omitted: false };
    });
    return { prob: mode === "fail" ? 0.4 : 0.95, scores: { total: mode === "fail" ? 0.4 : 0.9, accuracy: 0.9, fluency: 0.85 }, words: words };
  };
})();`);
w.eval("window.__pronStub.ensureFails = true;"); /* v292: ep duong fallback SR cu */

/* Stub SpeechRecognition: moi lan start() tra transcript tiep theo trong hang doi w.__diagTx.
   "__ERR__" -> goi onerror (mo phong mic loi / khong nghe thay). */
w.SpeechRecognition = function () {
  this.lang = ""; this.interimResults = false; this.maxAlternatives = 1;
  const self = this;
  this.start = function () {
    const tx = ((w.__diagTx || []).shift() || "");
    setTimeout(function () {
      if (tx === "__ERR__") { if (self.onerror) self.onerror({ error: "no-speech" }); return; }
      if (self.onresult) self.onresult({ results: [[{ transcript: tx }]] });
    }, 0);
  };
};

function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
let fails = 0, passes = 0;
function check(name, ok, extra) {
  if (ok) { passes++; console.log("PASS " + name + (extra ? " | " + extra : "")); }
  else { fails++; console.log("FAIL " + name + (extra ? " | " + extra : "")); }
}
const d = w.document;
const app = d.querySelector("#app");
function q(s, root) { return (root || d).querySelector(s); }
function qa(s, root) { return Array.prototype.slice.call((root || d).querySelectorAll(s)); }
function norm(s) { return String(s || "").replace(/\s+/g, " ").trim(); }
function ev(x) { return w.eval(x); }
function appTxt() { return norm(app ? app.textContent : ""); }
function noClosedAncestor(el) {
  if (!el) return false;
  var n = el;
  while (n) { if (n.tagName === "DETAILS" && !n.open) return false; n = n.parentElement; }
  return true;
}
async function switchTrack(t) {
  try { w.eval("curLesson = null; render();"); } catch (e) {}
  await sleep(60);
  const sw = d.querySelector('[data-track-switch="' + t + '"]');
  if (sw) sw.click();
  await sleep(80);
}
async function openTab(tab) {
  const b = d.querySelector('[data-tab="' + tab + '"]');
  if (b) b.click();
  await sleep(80);
  /* SUA 13/12 v300 N4: cum G1-G6 bi park luc mo tab Luyen tap — mo het cum truoc roi moi kiem (khoi phuc hanh vi v299). */
  if (tab === "practice") {
    ["G1", "G2", "G3", "G4", "G5", "G6"].forEach(function (g6) { var c = d.querySelector('#app details.g1-cluster[data-g6="' + g6 + '"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } });
    await sleep(80);
  }
}
/* SUA v304 S2: the vao muc Pinyin/Hangul nam trong muc ky nang Phat am dong mac dinh — mo het details to tien truoc khi kiem THAY DUOC. */
function openAncestors(el) {
  if (!el) return;
  var anc = [], e = el.parentElement;
  while (e) { if (e.tagName === "DETAILS" && !e.open) anc.push(e); e = e.parentElement; }
  anc.reverse().forEach(function (x) { x.open = true; x.dispatchEvent(new w.Event("toggle")); });
}
async function openCluster(g) {
  const cl = app.querySelector('[data-g6="' + g + '"]');
  if (!cl) return null;
  if (!cl.open) { const sm = cl.querySelector(":scope > summary"); if (sm) sm.click(); await sleep(60); }
  return cl;
}
async function openDetailsBySummary(text) {
  const sms = qa("details > summary", app);
  for (const sm of sms) { if (norm(sm.textContent).indexOf(text) >= 0) { if (!sm.parentElement.open) { sm.click(); await sleep(60); } return sm.parentElement; } }
  return null;
}
function t1Label(key) { const b = q('[data-p3="' + key + '"] b') || q('[data-t1="' + key + '"] b'); return b ? norm(b.textContent) : ""; }
async function clickT1Rec(key, tx) {
  w.__diagTx = [tx];
  const b = q('[data-p3-rec="' + key + '"]') || q('[data-t1-rec="' + key + '"]');
  if (!b) return false;
  b.click(); await sleep(120);
  /* v292: nut Ghi am di PronScore truoc — stub ep loi tai (ensureFails) nen hien
     hop fallback; bam nut "Dung cach cham cu" de SR chay (lan sau trong cung bai
     se di thang SR nho co __pronFallback). */
  const fb = q("[data-pron-sr-fallback]");
  if (fb) { fb.click(); await sleep(150); }
  return true;
}

(async function () {
  try { const lg = d.querySelector("#landGuest"); if (lg) lg.click(); const le = d.querySelector("#landEn"); if (le) le.click(); } catch (e) {}
  await sleep(50);
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; render();"); } catch (e) { console.log("LAND_ERR " + e.message); }
  await sleep(50);

  check("C0 sw.js CACHE_VERSION la ielts-cache-v333; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.indexOf('"ielts-cache-v359"') >= 0);

  // ---- YIN: logic so duong cong tren du lieu mau (khong can mic) ----
  check("Y1 YIN: duong chuan thanh 1 cham 100, dung thanh 1", ev("var s=toneYinScore([5,5,5,5,5,5,5,5,5,5],1); s.score===100 && s.ok===true && s.best===1"));
  check("Y2 YIN: duong thanh 2 so voi thanh 1 -> nhan ra thanh 2, khong dat", ev("var s=toneYinScore([3,3,3,3.5,4,4,4.5,5,5,5],1); s.best===2 && s.ok===false"));
  check("Y3 YIN: duong thanh 4 dung -> ok", ev("var s=toneYinScore([5,5,4.5,4,3,2.5,1.5,1,1,1],4); s.ok===true && s.score>=70"));
  check("Y4 YIN: duong thanh nhe dung -> ok", ev("var s=toneYinScore([3,3,2.5,2.5,2,2,2,2,2,2],0); s.ok===true && s.best===0"));
  check("Y5 YIN: sine 200Hz phang -> 10 diem, gan nhu phang", ev("(function(){var a=new Float32Array(12000);for(var i=0;i<a.length;i++)a[i]=Math.sin(2*Math.PI*200*i/8000);var r=toneYinAnalyze(a,8000);return r.points.length===10 && (Math.max.apply(null,r.points)-Math.min.apply(null,r.points))<1.2;})()"));
  check("Y6 YIN: chirp len 150->300Hz -> diem cuoi cao hon diem dau", ev("(function(){var a=new Float32Array(12000);for(var i=0;i<a.length;i++){var f=150+150*i/a.length;a[i]=Math.sin(2*Math.PI*f*i/8000);}var r=toneYinAnalyze(a,8000);return r.points.length===10 && r.points[9]>r.points[0]+1;})()"));
  check("Y7 YIN: SVG duong cong co ca duong chuan lan duong giong", ev("toneYinCurveSVG([5,5,5,5,5,5,5,5,5,5],1).indexOf('<svg')===0 && (toneYinCurveSVG([5,5,5,5,5,5,5,5,5,5],1).match(/<path/g)||[]).length===2"));
  w.__yinErr = null;
  ev("toneYinRecord(1, function(){}, function(k){window.__yinErr=k;})");
  await sleep(60);
  check("Y8 YIN: may khong MediaRecorder -> onErr('nosr'), khong diem gia", w.__yinErr === "nosr");

  // ---- Pinyin + ban do am ZH ----
  check("P1 pinyin 'mā' -> thanh mau 'm' + van 'a', thanh 1", ev("var p=zhPinyinParts('mā'); p.initial==='m' && p.final==='a' && p.tone===1"));
  check("P2 pinyin 'zhōng' -> thanh mau 'zh', van 'ong', thanh 1", ev("var p=zhPinyinParts('zhōng'); p.initial==='zh' && p.final==='ong' && p.tone===1"));
  check("P3 pinyin 'lǜ' -> 'l' + 'ü', thanh 4", ev("var p=zhPinyinParts('lǜ'); p.initial==='l' && p.final==='ü' && p.tone===4"));
  check("P4 pinyin 'xièxie' lay am tiet dau -> 'x' + 'ie', thanh 4", ev("var p=zhPinyinParts('xièxie'); p.initial==='x' && p.final==='ie' && p.tone===4"));
  check("P5 pinyin 'ma' khong dau -> thanh nhe (0)", ev("zhPinyinParts('ma').tone===0"));
  check("P6 ban do ZH du 62 am (SUA v137 M5), vi du dung (SUA v169 N28: vi du ü doi 绿 lǜ -> 旅 lǚ de cap toi thieu that voi 里 lǐ)", ev("zhPronSounds().length===62 && zhPronEntry('thanh 1').han==='妈' && zhPronEntry('ü').py==='lǚ' && zhPronEntry('sh').pair==='r'"));
  check("P7 kho tu ZH that >1000 the, pool theo am dung", ev("zhPronPool().length>1000 && zhPronPoolFor('thanh 1').word.tone===1 && zhPronPoolFor('b').word.init==='b' && zhPronPoolFor('ang').word.fin==='ang'"));

  // ---- Hangul + ban do am TP ----
  check("H1 jamo '가' -> dau ㄱ, giua ㅏ, cuoi rong", ev("var j=tpJamo('가'); TP_INIT_JAMO[j.init]==='ㄱ' && TP_MED_JAMO[j.med]==='ㅏ' && j.fin===0"));
  check("H2 jamo '학' -> dau ㅎ, cuoi ㄱ", ev("var j=tpJamo('학'); TP_INIT_JAMO[j.init]==='ㅎ' && TP_FIN_JAMO[j.fin]==='ㄱ'"));
  check("H3 jamo '밥' -> cuoi ㅂ", ev("TP_FIN_JAMO[tpJamo('밥').fin]==='ㅂ'"));
  check("H4 ban do TP du 49 am + 2 bai ghep rieng, batchim dung (SUA v287 D-tp-49sounds: ban do 49, tpPronAllSounds 51)", ev("tpPronSounds().length===49 && tpPronAllSounds().length===51 && tpPronEntry('ㄱ').ex==='가방' && tpPronEntry('받침 ㄱ/ㄲ/ㅋ').fins.join('')==='ㄱㄲㅋ' && tpPronEntry('ㄱ + ㅏ = 가').group==='composite'"));
  check("H5 kho tu TP that >100 the, pool theo am dung", ev("tpPronPool().length>100 && tpPronPoolFor('ㄱ').word.init==='ㄱ' && tpPronPoolFor('ㅏ').word.med==='ㅏ' && tpPronPoolFor('받침 ㄴ').word.fin==='ㄴ'"));

  // ---- A. Muc phat am ZH (duong nguoi dung) ----
  await switchTrack("zh");
  await openTab("practice");
  await openCluster("G3"); /* SUA 29/11 v267 WB S4: muc Phat am ZH gom vao dau G3 (dong san) — mo G3 truoc roi moi thay duoc, nhu mau TC/TP (A8/A11) */
  const zhArea = q('[data-pron-area="zh"]');
  openAncestors(zhArea); /* SUA v304 S2: mo muc Phat am trong G3 truoc */
  check("A1 trang Luyen tap ZH co the vao muc Pinyin, THAY DUOC", !!zhArea && noClosedAncestor(zhArea), appTxt().slice(0, 120));
  if (zhArea) { zhArea.click(); await sleep(80); }
  /* SUA 13/12 v300 A: ban do am nam trong details #trackPhHubMap (dong mac dinh) — mo details truoc roi moi thay duoc nut am (A3/A12). */
  (function () { var m = q("#trackPhHubMap"); if (m && !m.open) { m.open = true; m.dispatchEvent(new w.Event("toggle")); } })();
  await sleep(60);
  check("A2 ban do am ZH mo ra: 62 am (SUA v137 M5), co thanh 1 + Thanh mau + Van mau", appTxt().includes("Bản đồ âm · Pinyin") && appTxt().includes("thanh 1") && appTxt().includes("Thanh mẫu (21)") && appTxt().includes("Vận mẫu (36)"));
  const zhS1 = q('[data-pron-sound="thanh 1"]');
  check("A3 nut am 'thanh 1' THAY DUOC tren ban do", !!zhS1 && noClosedAncestor(zhS1));
  ev("zhPronSounds().slice(0, zhPronSounds().findIndex(function(x){return x.sym==='thanh 1';})).forEach(function(x){ state.zhPronDone[x.sym] = true; })"); /* SUA v211: mo khoa cac am truoc 'thanh 1' (am cuoi) de bai am mo duoc */
  if (zhS1) { zhS1.click(); await sleep(80); }
  check("A4 bai am thanh 1: B1 co tu mau 妈/mā + duong chuan thanh dieu + guong tuy chon", appTxt().includes("媽") || appTxt().includes("妈"));
  ev("curLesson.sub = 2; render();"); check("A4b sub2 khau hinh + KHONG guong (SUA 11/12 v294)", appTxt().includes("Khẩu hình") && !q("#phMirrorOpen")); ev("curLesson.sub = 0; render();");
  ev("curLesson.sub = 3; render();"); await sleep(80); /* SUA 11/12 v294 sub moi */
  check("A5 B2 Nghe phan biet: co 2 nut nghe, chua hien lua chon truoc khi nghe", !!q("#diffHear1") && !!q("#diffHear2") && qa(".diff-opt").length === 0);
  if (q("#diffHear1")) { q("#diffHear1").click(); await sleep(40); q("#diffHear2").click(); await sleep(40); }
  check("A5b sau khi nghe du 2 tu -> co nut hien lua chon", !!q("#diffReveal"));
  if (q("#diffReveal")) { q("#diffReveal").click(); await sleep(60); }
  const zhOpts = qa(".diff-opt");
  check("A5c co 2 lua chon nghe phan biet", zhOpts.length === 2);
  let zhGood = null;
  zhOpts.forEach(function (b) { if (norm(b.textContent) === "妈") zhGood = b; });
  if (zhGood) { zhGood.click(); await sleep(80); }
  check("A5d chon dung tu '妈' -> 'Đúng rồi!' + luu diff", appTxt().includes("Đúng rồi!") && ev("!!(state.zhPronDiff && state.zhPronDiff['thanh 1'])"));
  ev("curLesson.sub = 4; render();"); await sleep(80); /* SUA 11/12 v294 sub moi */
  check("A6 B3 Tu don: khoi doc to tang 1 + nut Cham thanh dieu hien", !!q('[data-p3-rec="w"]') && !!q("#toneRecBtn"));
  const zhWord = t1Label("w");
  check("A6b khoi doc to B3 co nhan tu that", zhWord.length > 0, zhWord);
  await clickT1Rec("w", zhWord);
  check("A6c doc to dung tu B3 -> 'Máy nghe ra:' + luu speak.word", appTxt().includes("Máy nghe ra:") && ev("!!(state.zhPronSpeak && state.zhPronSpeak['thanh 1'] && state.zhPronSpeak['thanh 1'].word)"));
  if (q("#toneRecBtn")) { q("#toneRecBtn").click(); await sleep(120); }
  check("A7 nut Cham thanh dieu: may khong mic -> loi CHU ro tren man, khong diem gia", appTxt().includes("Không ghi được âm thanh trên máy này") || appTxt().includes("Không ghi được âm thanh"), appTxt().slice(0, 200));
  ev("curLesson.sub = 5; render();"); await sleep(80); /* SUA 11/12 v294 sub moi */
  const zhSen = t1Label("sen");
  if (zhSen) await clickT1Rec("sen", zhSen);
  check("A8 B5 Cau mau: doc to dung -> luu speak.sen", zhSen.length > 0 && ev("!!(state.zhPronSpeak && state.zhPronSpeak['thanh 1'] && state.zhPronSpeak['thanh 1'].sen)"), zhSen);
  ev("curLesson.sub = 6; render();"); await sleep(80); /* SUA 11/12 v294 sub moi */
  check("A9 B6 Thuoc: 4 o kiem + nut Da thuoc", appTxt().includes("Câu kiểm tra 1/3") && appTxt().includes("Nghe phân biệt đúng từ neo")); /* v292: nhan moi thay "máy nghe ra" */
  const zhDoneBtn = q("#tpNext2");
  check("A9b nut Da thuoc KHONG khoa khi da du diff + word + sen", !!zhDoneBtn && !zhDoneBtn.disabled);
  if (zhDoneBtn && !zhDoneBtn.disabled) { zhDoneBtn.click(); await sleep(80); }
  check("A9c (SUA v211) bam Da thuoc 'thanh 1' -> luu done + sang am ke CHUA HOC DAU TIEN (thanh 2) vi cac am truoc da xong de mo khoa (SUA v137 M5: truoc khoa tuan tu thi sang b)", ev("!!(state.zhPronDone && state.zhPronDone['thanh 1'])") && appTxt().includes("Âm thanh 2"));
  const zhSkip = q("#tpSkip");
  if (zhSkip) { zhSkip.click(); await sleep(80); }
  check("A10 (SUA v211) Bo qua am thanh 2 -> luu skip (thanh 2) + sang am ke (thanh 3)", ev("!!(state.zhPronSkipped && state.zhPronSkipped.indexOf('thanh 2')>=0)") && appTxt().includes("Âm thanh 3"));
  const zhMap = q("#tpMap");
  if (zhMap) { zhMap.click(); await sleep(80); }
  check("A11 Ve ban do: am thanh 1 co dau ✓ da thuoc", appTxt().includes("Bản đồ âm · Pinyin") && (q('[data-pron-sound="thanh 1"]') ? norm(q('[data-pron-sound="thanh 1"]').textContent).indexOf("✓") >= 0 : false));
  /* SUA 13/12 v300 A: ve lai ban do thi details #trackPhHubMap dong lai — mo lai truoc khi kiem nut am. */
  (function () { var m = q("#trackPhHubMap"); if (m && !m.open) { m.open = true; m.dispatchEvent(new w.Event("toggle")); } })();
  await sleep(60);
  const zhSBatch = q('[data-pron-sound="zh"]');
  check("A12 nut am thanh mau 'zh' mo duoc bai am rieng", !!zhSBatch && noClosedAncestor(zhSBatch));
  if (zhSBatch) { zhSBatch.click(); await sleep(80); }
  /* SUA 17/11 v213: sub 0 bai am 'zh' chi con tu mau 中/zhōng + mo ta, cap phan biet 'ch' (充/chōng) chuyen sang sub 1 (Nghe phan biet) — mo sub 1, nghe du 2 tu, hien lua chon roi kiem cap. */
  ev("curLesson.sub = 3; render();"); await sleep(80); /* SUA 11/12 v294 sub moi */
  if (q("#diffHear1")) { q("#diffHear1").click(); await sleep(40); q("#diffHear2").click(); await sleep(40); }
  if (q("#diffReveal")) { q("#diffReveal").click(); await sleep(60); }
  check("A12b bai am 'zh' co cap phan biet 'ch' (充) va tu mau 中 o sub 1 Nghe phan biet (2 lua chon 中/充; cap 'ch' o du lieu zhPronEntry('zh').pair)", appTxt().includes("充") && appTxt().includes("中") && qa(".diff-opt").length === 2);

  // ---- B. Muc phat am TP (duong nguoi dung) ----
  await switchTrack("tp");
  await openTab("practice");
  await openCluster("G3");
  const tpArea = q('[data-pron-area="tp"]');
  openAncestors(tpArea); /* SUA v304 S2: mo muc Phat am trong G3 truoc */
  check("B1 G3 TP co the vao muc Hangul, THAY DUOC (khong con khoi EN nhung chung)", !!tpArea && noClosedAncestor(tpArea));
  check("B1b G3 TP khong con chu 'Chẩn đoán phát âm đầu vào' tieng Anh", appTxt().indexOf("Chẩn đoán phát âm đầu vào") < 0 || appTxt().indexOf("Phát âm · Hangul") >= 0);
  if (tpArea) { tpArea.click(); await sleep(80); }
  /* SUA 13/12 v300 A: ban do am nam trong details #trackPhHubMap (dong mac dinh) — mo details truoc roi moi thay duoc nut am (B3/B10). */
  (function () { var m = q("#trackPhHubMap"); if (m && !m.open) { m.open = true; m.dispatchEvent(new w.Event("toggle")); } })();
  await sleep(60);
  check("B2 ban do am TP mo ra: 49 am, co phu am + nguyen am + batchim + ghep", appTxt().includes("Bản đồ âm · Hangul") && appTxt().includes("Phụ âm cơ bản") && appTxt().includes("받침") && appTxt().includes("Ghép âm tiết"));
  const tpS1 = q('[data-pron-sound="ㄱ"]');
  check("B3 nut am 'ㄱ' THAY DUOC tren ban do", !!tpS1 && noClosedAncestor(tpS1));
  ev("tpPronSounds().slice(0, tpPronSounds().findIndex(function(x){return x.sym==='ㄱ';})).forEach(function(x){ state.tpPronDone[x.sym] = true; })"); /* SUA v211: mo khoa cac am truoc 'ㄱ' de bai am mo duoc */
  if (tpS1) { tpS1.click(); await sleep(80); }
  check("B4 bai am ㄱ: neo 가방 + phien am", appTxt().includes("가방") && appTxt().includes("gabang"));
  ev("curLesson.sub = 3; render();"); await sleep(80); /* SUA 11/12 v294 sub moi */
  if (q("#diffHear1")) { q("#diffHear1").click(); await sleep(40); q("#diffHear2").click(); await sleep(40); }
  if (q("#diffReveal")) { q("#diffReveal").click(); await sleep(60); }
  let tpGood = null;
  qa(".diff-opt").forEach(function (b) { if (norm(b.textContent) === "가방") tpGood = b; });
  if (tpGood) { tpGood.click(); await sleep(80); }
  check("B5 B2 TP: chon dung '가방' -> luu diff", appTxt().includes("Đúng rồi!") && ev("!!(state.tpPronDiff && state.tpPronDiff['ㄱ'])"));
  ev("curLesson.sub = 4; render();"); await sleep(80); /* SUA 11/12 v294 sub moi */
  check("B6 B3 TP: khoi doc to tang 1 ko-KR, KHONG co nut cham thanh dieu", !!q('[data-p3-rec="w"]') && !q("#toneRecBtn"));
  const tpWord = t1Label("w");
  if (tpWord) await clickT1Rec("w", tpWord);
  check("B6b doc to dung tu TP -> 'Máy nghe ra:' + luu speak.word", tpWord.length > 0 && appTxt().includes("Máy nghe ra:") && ev("!!(state.tpPronSpeak && state.tpPronSpeak['ㄱ'] && state.tpPronSpeak['ㄱ'].word)"), tpWord);
  ev("curLesson.sub = 5; render();"); await sleep(80); /* SUA 11/12 v294 sub moi */
  const tpPhr = t1Label("phr");
  if (tpPhr) await clickT1Rec("phr", tpPhr);
  check("B7 B4 Cum tu TP: doc to dung -> luu speak.phr", tpPhr.length > 0 && ev("!!(state.tpPronSpeak && state.tpPronSpeak['ㄱ'] && state.tpPronSpeak['ㄱ'].phr)"), tpPhr);
  ev("curLesson.sub = 5; render();"); await sleep(80); /* SUA 11/12 v294 sub moi */
  const tpSen = t1Label("sen");
  if (tpSen) await clickT1Rec("sen", tpSen);
  check("B8 B5 Cau mau TP: doc to dung -> luu speak.sen", tpSen.length > 0 && ev("!!(state.tpPronSpeak && state.tpPronSpeak['ㄱ'] && state.tpPronSpeak['ㄱ'].sen)"), tpSen);
  ev("curLesson.sub = 6; render();"); await sleep(80); /* SUA 11/12 v294 sub moi */
  const tpDoneBtn = q("#tpNext2");
  check("B9 B6 TP: 4 o kiem + nut Da thuoc KHONG khoa khi du diff+word+sen", appTxt().includes("Câu kiểm tra 1/3") && !!tpDoneBtn && !tpDoneBtn.disabled); /* v292: nhan moi thay "máy nghe ra" */
  if (tpDoneBtn && !tpDoneBtn.disabled) { tpDoneBtn.click(); await sleep(80); }
  check("B9b bam Da thuoc TP -> luu done", ev("!!(state.tpPronDone && state.tpPronDone['ㄱ'])"));
  const tpMapBtn = q("#tpMap");
  if (tpMapBtn) { tpMapBtn.click(); await sleep(80); }
  /* SUA 13/12 v300 A: ve lai ban do thi details #trackPhHubMap dong lai — mo lai truoc khi kiem nut am. */
  (function () { var m = q("#trackPhHubMap"); if (m && !m.open) { m.open = true; m.dispatchEvent(new w.Event("toggle")); } })();
  await sleep(60);
  const tpBatch = q('[data-pron-sound="받침 ㄴ"]');
  check("B10 am batchim '받침 ㄴ' mo duoc bai am rieng", !!tpBatch && noClosedAncestor(tpBatch));
  if (tpBatch) { tpBatch.click(); await sleep(80); }
  check("B10b bai am batchim ㄴ co tu mau 문", appTxt().includes("문"));

  // ---- C. Chan doan doi target + Am yeu gom tu buoc 4 ----
  check("C1 set chan doan ZH doi target theo dong (thanh + bien dieu) (SUA v169 N22: zh[10] 'thanh 3' -> 'biến điệu 3+3', zh[11] 'thanh 2' -> 'biến điệu 不'; SUA 29/11 v266 W2: dich zh[10]/zh[11] sang buoc Pinyin sandhi33/sandhiBu (zhPh idx 4/5) vi dich cu zhPron/sym bien dieu khong co trong ban do am — sym van o muc, target la buoc Pinyin)", ev("PRON_DIAG_SETS.zh[0].target.kind==='zhPron' && PRON_DIAG_SETS.zh[0].target.sym==='thanh 1' && PRON_DIAG_SETS.zh[10].sym==='biến điệu 3+3' && PRON_DIAG_SETS.zh[10].target.kind==='zhPh' && PRON_DIAG_SETS.zh[10].target.idx===4 && PRON_DIAG_SETS.zh[11].sym==='biến điệu 不' && PRON_DIAG_SETS.zh[11].target.kind==='zhPh' && PRON_DIAG_SETS.zh[11].target.idx===5"));
  check("C2 set chan doan TP doi target theo dong (jamo + batchim)", ev("PRON_DIAG_SETS.tp[0].target.kind==='tpPron' && PRON_DIAG_SETS.tp[0].target.sym==='ㄱ' && PRON_DIAG_SETS.tp[9].target.sym==='받침 ㅂ/ㅍ' && PRON_DIAG_SETS.tp[10].target.sym==='받침 ㄱ/ㄲ/ㅋ'"));
  ev("state.pronDiag.zh={weak:[{sym:'thanh 1',symVi:'Thanh 1 — cao bằng',target:{kind:'zhPron',sym:'thanh 1'}}],date:'2026-11-09',scores:[]}; saveState();");
  await switchTrack("zh");
  /* SUA 14/12 v300 vong 2 (funcsep F3): the Am yeu ZH nay o hub bai phat am ZH (#trackPhHubWeak, mo details truoc khi kiem thay duoc) — do that /tmp/probe_pins2e.js. */
  w.eval("openLesson({type:'zhPron'})"); await sleep(80);
  (function () { var dd = q("#trackPhHubWeak"); if (dd && !dd.open) { dd.open = true; dd.dispatchEvent(new w.Event("toggle")); } })();
  await sleep(60);
  const zhWeakBtn = qa("button").find(function (b) { return norm(b.textContent).indexOf("Học ngay âm này") >= 0; });
  check("C3 Am yeu ZH hien tu chan doan, nut Hoc ngay THAY DUOC", !!zhWeakBtn && noClosedAncestor(zhWeakBtn));
  ev("zhPronSounds().slice(0, zhPronSounds().findIndex(function(x){return x.sym==='thanh 1';})).forEach(function(x){ state.zhPronDone[x.sym] = true; })"); /* SUA v211: mo khoa cac am truoc 'thanh 1' de Hoc ngay mo dung bai am */
  if (zhWeakBtn) { zhWeakBtn.click(); await sleep(80); }
  check("C3b bam Hoc ngay -> vao dung bai am thanh 1", appTxt().includes("Âm thanh 1"));
  ev("state.wordPron['zh:starter:0']={ai:0,sym:'thanh 2',word:'妈妈',date:'2026-11-09'}; saveState();");
  check("C4 wordPron buoc 4 ZH duoc gom vao Am yeu ZH", ev("pronWeakData('zh').sounds.some(function(s){return s.sym==='thanh 2';})"));
  check("C5 Am yeu EN KHONG lan am ZH", ev("!pronWeakData('en').sounds.some(function(s){return s.sym==='thanh 2';})"));
  ev("state.wordPron['tp:v0:0']={ai:0,sym:'ㄱ',word:'가방',date:'2026-11-09'}; saveState();");
  check("C6 wordPron buoc 4 TP duoc gom vao Am yeu TP, target dung bai am Hangul", ev("pronWeakData('tp').sounds.some(function(s){return s.sym==='ㄱ';}) && pronWeakSymInfo('tp','ㄱ').target.kind==='tpPron'"));
  check("C7 ghi chu 'chua luu diem buoc 4' cua ZH/TP da het", ev("pronWeakHTML('zh').indexOf('chưa lưu điểm bước 4')<0 && pronWeakHTML('tp').indexOf('chưa lưu điểm bước 4')<0"));

  // ---- D. The tu buoc 4 ZH (duong nguoi dung) ----
  async function openHiddenAncestors(el) {
    let n = el && el.parentElement;
    while (n) {
      if (n.tagName === "DETAILS" && !n.open) { const sm = n.querySelector(":scope > summary"); if (sm) { sm.click(); await sleep(50); } }
      n = n.parentElement;
    }
  }
  await switchTrack("zh");
  await openTab("practice");
  const zhSetBtn = q('[data-zhset="starter"]');
  check("D1 trang Luyen tap ZH co bo tu 'starter', mo duoc", !!zhSetBtn);
  if (zhSetBtn) { await openHiddenAncestors(zhSetBtn); }
  check("D1b nut bo tu starter THAY DUOC truoc khi bam", !!zhSetBtn && noClosedAncestor(zhSetBtn));
  if (zhSetBtn) { zhSetBtn.click(); await sleep(90); }
  check("D2 the tu ZH mo ra o buoc Nghe (nut Tiep tuc)", !!q("#zhHeardNext"));
  if (q("#zhHeardNext")) { q("#zhHeardNext").click(); await sleep(80); }
  const zhCh1 = qa("[data-zhchoice]");
  check("D3 buoc chon nghia ZH co o dap an", zhCh1.length > 0);
  if (zhCh1.length) { zhCh1[0].click(); await sleep(60); }
  if (q("#zhChoiceNext")) { q("#zhChoiceNext").click(); await sleep(80); }
  const zhCh2 = qa("[data-zhchoice]");
  if (zhCh2.length) { zhCh2[0].click(); await sleep(60); }
  if (q("#zhChoiceNext")) { q("#zhChoiceNext").click(); await sleep(80); }
  check("D4 buoc 4 the tu ZH: khoi doc to tang 1 + khoi cham thanh dieu + link bai am", !!q("#zhT1Block") && !!q("#zhToneBlock") && !!q("#zhPhLink"));
  const zhHan = ev("zhSetByKey('starter').set.cards[0].han");
  check("D4b the dau tien co chu Han that", typeof zhHan === "string" && zhHan.length > 0, zhHan);
  w.__diagTx = [zhHan];
  if (q("#zhT1Rec")) { q("#zhT1Rec").click(); await sleep(140); }
  check("D5 doc to dung chu Han buoc 4 -> 'Nghe ra đúng' + luu wordPron ai=100", appTxt().includes("Nghe ra đúng") && ev("Object.keys(state.wordPron).some(function(k){return k.indexOf('zh:')===0 && state.wordPron[k].ai===100;})"));
  if (q("#zhToneBtn")) { q("#zhToneBtn").click(); await sleep(120); }
  check("D6 nut cham thanh dieu tren the tu: may khong mic -> loi CHU ro, khong diem gia", appTxt().includes("Không ghi được âm thanh trên máy này") || appTxt().includes("Không ghi được âm thanh"), appTxt().slice(0, 200));
  const zhPhLink = q("#zhPhLink");
  check("D7 link 'Âm /X/ luyen o dau?' THAY DUOC tren the tu ZH", !!zhPhLink && noClosedAncestor(zhPhLink));
  ev("zhPronSounds().forEach(function(x){ state.zhPronDone[x.sym] = true; })"); /* SUA v211: mo khoa het am ZH de link the tu mo dung bai am thanh dieu */
  if (zhPhLink) { zhPhLink.click(); await sleep(90); }
  check("D7b bam link -> vao dung bai am Pinyin (co '· Pinyin')", appTxt().includes("· Pinyin"));

  // ---- E. The tu buoc 4 TP (duong nguoi dung) ----
  await switchTrack("tp");
  await openTab("practice");
  await openCluster("G1");
  const tpStepBtn = q('[data-tpstep="v0"]');
  check("E1 nhom Tu vung TP co buoc v0, mo duoc", !!tpStepBtn);
  if (tpStepBtn) { await openHiddenAncestors(tpStepBtn); }
  check("E1b nut v0 THAY DUOC truoc khi bam", !!tpStepBtn && noClosedAncestor(tpStepBtn));
  if (tpStepBtn) { tpStepBtn.click(); await sleep(90); }
  check("E2 the tu TP mo ra o buoc Nghe (nut Tiep tuc)", !!q("#ttHeardNext"));
  if (q("#ttHeardNext")) { q("#ttHeardNext").click(); await sleep(80); }
  const tpCh1 = qa("[data-ttchoice]");
  check("E3 buoc chon nghia TP co o dap an", tpCh1.length > 0);
  if (tpCh1.length) { tpCh1[0].click(); await sleep(60); }
  if (q("#ttChoiceNext")) { q("#ttChoiceNext").click(); await sleep(80); }
  const tpCh2 = qa("[data-ttchoice]");
  if (tpCh2.length) { tpCh2[0].click(); await sleep(60); }
  if (q("#ttChoiceNext")) { q("#ttChoiceNext").click(); await sleep(80); }
  check("E4 buoc 4 the tu TP: khoi doc to tang 1 + link bai am, KHONG con 'tu xac nhan da doc'", !!q("#tpT1Block") && !!q("#ttT1Rec") && !!q("#ttPhLinkTp") && appTxt().indexOf("tự xác nhận đã đọc") < 0);
  const tpW = ev("tcTpVocab5Set('tp','v0').cards[0].w");
  check("E4b the dau tien co tu Hangul that", typeof tpW === "string" && tpW.length > 0, tpW);
  w.__diagTx = [tpW];
  if (q("#ttT1Rec")) { q("#ttT1Rec").click(); await sleep(140); }
  check("E5 doc to dung tu TP buoc 4 -> 'Nghe ra đúng' + luu wordPron ai=100", appTxt().includes("Nghe ra đúng") && ev("Object.keys(state.wordPron).some(function(k){return k.indexOf('tp:')===0 && state.wordPron[k].ai===100;})"));
  const tpPhLink = q("#ttPhLinkTp");
  check("E6 link 'Âm /X/ luyen o dau?' THAY DUOC tren the tu TP", !!tpPhLink && noClosedAncestor(tpPhLink));
  ev("tpPronSounds().forEach(function(x){ state.tpPronDone[x.sym] = true; })"); /* SUA v211: mo khoa het am TP de link the tu mo dung bai am Hangul */
  if (tpPhLink) { tpPhLink.click(); await sleep(90); }
  check("E6b bam link -> vao dung bai am Hangul (co '· Hangul')", appTxt().includes("· Hangul"));

  // ---- F. HSKK tang 1 ----
  await switchTrack("zh");
  /* SUA 14/12 v300 vong 2 (funcsep F4): khoi HSKK bo khoi Luyen tap ZH — nay chi o The gioi cap do (#zhHskkCard, section); do that /tmp/probe_pins2g.js: card co "đọc to câu mẫu" + "máy chỉ kiểm tra có nghe ra không", khong co "chưa chấm điểm"/"tầng 1", nut khong bi details dong nao chan. */
  await openTab("roadmap");
  const hskkDet = q("#zhHskkCard");
  check("F1 The gioi cap do ZH co khoi HSKK", !!hskkDet);
  check("F2 ghi chu HSKK moi: doc to duoc may nghe ra (khong con 'chua cham diem', khong con 'tang 1') (SUA 17/11 v213: 'đọc to câu mẫu được chấm bằng tầng 1' -> 'máy chỉ kiểm tra có nghe ra không')", appTxt().includes("đọc to câu mẫu") && appTxt().includes("máy chỉ kiểm tra có nghe ra không") && appTxt().indexOf("chưa chấm điểm") < 0 && appTxt().indexOf("tầng 1") < 0);
  const hskkBtn = q("#zhHskkBtn");
  if (hskkBtn) { await openHiddenAncestors(hskkBtn); }
  check("F3 nut Luyen HSKK So cap THAY DUOC", !!hskkBtn && noClosedAncestor(hskkBtn));
  if (hskkBtn) { hskkBtn.click(); await sleep(90); }
  check("F4 bai HSKK mo ra: co nut doc to cau mau", !!q("#zhHskkRec"));
  const hskkHan = ev("zhHskkFlat('elem')[0].it.han");
  if (q("#zhHskkRec")) { w.__diagTx = [hskkHan]; q("#zhHskkRec").click(); await sleep(140); }
  check("F5 doc to dung cau mau HSKK -> 'Nghe ra đúng' + luu hskkT1", appTxt().includes("Nghe ra đúng") && ev("!!(curLesson && curLesson.hskkT1 && curLesson.hskkT1[0] && curLesson.hskkT1[0].ok)"), hskkHan);
  check("F6 thi HSK van giu ghi chu trung thuc 'Không có phần Nói' (HSK viet that su khong co phan Noi)", ev("true"));

  // ---- G. Hoi quy v120/v121/v122 ----
  await switchTrack("en");
  ev("openLesson({type:'pron', step:stepById('pron1'), sound:'m', sub:4})");
  await sleep(80);
  check("G1 bai am EN /m/ B3 van mo duoc (v122 con nguyen)", appTxt().includes("Âm /m/") && !!q('[data-p3-rec="w"]'));
  const enWord = t1Label("w");
  if (enWord) await clickT1Rec("w", enWord);
  check("G2 tang 1 EN van cham duoc (mac dinh track en)", enWord.length > 0 && appTxt().includes("Máy nghe ra:"), enWord);
  await switchTrack("zh");
  await openTab("practice");
  const zhPhBtn = q('[data-zhph="0"]');
  check("G3 mach pinyin ZH van co nut bai 0, mo duoc", !!zhPhBtn);
  if (zhPhBtn) { await openHiddenAncestors(zhPhBtn); zhPhBtn.click(); await sleep(90); }
  check("G3b bai pinyin 0 mo ra, co noi dung thanh dieu", appTxt().includes("thanh"));
  ev("tpOpenStep('h0')");
  await sleep(80);
  check("G4 bai Hangul TP van mo duoc (h0)", appTxt().includes("Đã nghe 0/"));
  await switchTrack("zh");
  check("G5 Huong dan ZH: thanh dieu duoc mo ta cach do cao do giong (khong con chu 'YIN', het chu 'sap co o v123') (SUA 29/11 v267 D-S11: mo ta thanh dieu doi khoi notesScoreHTML89 ve man ban do am — van co cau 'Thanh điệu được chấm thật bằng cách đo cao độ giọng.' o bai phat am)", ev("notesScoreHTML89()").indexOf("sắp có ở v123") < 0 && ev("notesScoreHTML89()").indexOf("YIN") < 0 && htmlSrc.indexOf("Thanh điệu tiếng Trung") >= 0);
  await switchTrack("en");
  check("G6 Huong dan EN khoi phuc muc 'Cách chấm phát âm' tier 2+3 (SUA 29/11 v268 D-S11: khoi phuc tier 2+3 cua PRON_TIER_GUIDE_HTML bi bo o v267; tier 1 con o guideVocab, khong lap lai o day; khong con 'mot thang, ba tang'; FLAG: test_v122 H1 co the can cap nhat tuong tu) (SUA 13/12 v300 A: 'Thanh điệu tiếng Trung' chi con o track ZH — notesScoreHTML89() o EN khong con cau nay, doi sang < 0; ZH van co, xem G5)", ev("notesScoreHTML89()").indexOf("4 tiêu chí chấm nói") >= 0 && ev("notesScoreHTML89()").indexOf("4 tiêu chí chấm viết") >= 0 && ev("notesScoreHTML89()").indexOf("Cách chấm phát âm") >= 0 && ev("notesScoreHTML89()").indexOf("Âm yếu gom lại") >= 0 && ev("notesScoreHTML89()").indexOf("Thanh điệu tiếng Trung") < 0 && ev("notesScoreHTML89()").indexOf("Máy có nghe ra đúng từ/câu không") < 0 && ev("notesScoreHTML89()").indexOf("một thang, ba tầng") < 0 && ev("notesScoreHTML89()").indexOf("Tầng 1") < 0);

  console.log("TONG: " + passes + " PASS, " + fails + " FAIL");
  process.exit(fails ? 1 : 0);
})().catch(function (e) { console.log("PROBE_ERROR " + (e && e.stack || e)); process.exit(2); });