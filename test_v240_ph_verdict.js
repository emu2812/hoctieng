/* Probe v240 — VERDICT "Dễ nhầm" HIỆN LẠI Ở KẾT QUẢ BÀI ÂM (khung P3 thay #phPracticeResult đã gỡ ở v122).
   Đường người dùng thật (không gọi thẳng hàm render): vào khu phát âm → bấm âm trên bản đồ
   → viên thuốc Bước 3 (Từ đơn) → đọc to bằng stub SR → đọc #p3res-w.
   - EN /h/: có RB_PH_PAIR_REASONS → dòng "Dễ nhầm: tiếng Việt không có /h/…".
   - TC /θ/: cặp TC_PH_PAIRS thermos/settle → "Dễ nhầm với /s/: "thermos"… "settle"…".
   - Đọc sai: verdict vẫn hiện "Dễ nhầm" + câu máy nghe được, KHÔNG được có câu bịa
     "định vị lỗi ở đúng âm /X/" (tầng 1 SR không định vị được âm sai — QT-09).
   - Phạm vi: verdict CHỈ ở sub 2 (Từ đơn); sub 3/4 (cụm/câu) không lặp lại.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v240_ph_verdict.js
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

/* Stub SpeechRecognition: moi lan start() tra transcript tiep theo trong hang doi w.__diagTx. */
w.SpeechRecognition = function () {
  this.lang = ""; this.interimResults = false; this.maxAlternatives = 1;
  const self = this;
  this.start = function () {
    const tx = ((w.__diagTx || []).shift() || "");
    setTimeout(function () {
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
async function switchTrack(t) {
  try { w.eval("curLesson = null; render();"); } catch (e) {}
  await sleep(60);
  const sw = d.querySelector('[data-track-switch="' + t + '"]');
  if (sw) sw.click();
  await sleep(80);
}
function p3resText(key) { const el = q("#p3res-" + key); return el ? norm(el.textContent) : ""; }
async function openSound(sym, tc) {
  ev("phAllOrder().slice(0, phAllOrder().indexOf('" + sym + "')).forEach(function(s){ state.phDone[s]=true; }); saveState();");
  ev("openLesson({type:'pron', step: stepById('pron1')" + (tc ? ", tcStep:'p0'" : "") + "}); render();");
  await sleep(80);
  const btn = qa('.ph-btn[data-s="' + sym + '"]')[0];
  if (btn) { btn.click(); await sleep(80); } ev("curLesson.sub = 4; render();"); await sleep(60);
  return ev("curLesson && curLesson.sound") === sym;
}
async function readWord(key, tx) {
  w.__diagTx = [tx];
  const b = q('[data-p3-rec="' + key + '"]');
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
  check("C0 sw.js CACHE_VERSION la ielts-cache-v333 (phu dinh an toan: v299 === 0 && v300 === 1) /* SUA 13/12 v300: sua pin bi bulk bump thay nham ca slot phu dinh (v300===0 && v300===1 — khong bao gio dung); SUA 23/11 v245: am phu dinh doi v244 -> v245 */; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.indexOf('"ielts-cache-v304"') < 0 && swSrc.indexOf('"ielts-cache-v359"') >= 0);
  check("C1 khong co chuoi cam Wav2Vec2 trong index.html", htmlSrc.indexOf("Wav2Vec2") < 0);
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; render();"); } catch (e) {}
  await sleep(60);

  // ---- Unit: helper phP3VerdictAiRes trung thuc (khong bia issue.sound) ----
  const aiOk = ev("phP3VerdictAiRes('hat', {tried:true, ok:true, heard:'hat', spoke:true})");
  check("U1 doc dung -> aiRes words[0].ok + score 100", aiOk && aiOk.words && aiOk.words[0].ok === true && aiOk.score === 100, JSON.stringify(aiOk));
  const aiBad = ev("phP3VerdictAiRes('hat', {tried:true, ok:false, heard:'at', spoke:true})");
  check("U2 doc sai -> issues[0] KHONG co truong sound (khong dinh vi am sai)", aiBad && aiBad.issues && aiBad.issues.length === 1 && !("sound" in aiBad.issues[0]), JSON.stringify(aiBad));
  check("U3 duong go (spoke=false) -> aiRes null (khong verdict phat am)", ev("phP3VerdictAiRes('hat', {tried:true, ok:true, heard:'hat', spoke:false})") === null);
  check("U4 chua doc -> aiRes null", ev("phP3VerdictAiRes('hat', {tried:false})") === null);
  const noVerd = ev("pronP3BlockHTML({__p3:{}, phT1:{w:{tried:true, ok:true, heard:'test', spoke:true}}}, 'w', 'test', '', 'zh', true)");
  check("U5 khoi P3 khong truyen verdict -> KHONG co khoi elsa-verdict (ZH/TP khong doi)", noVerd.indexOf("elsa-verdict") < 0);

  // ---- EN /h/: doc dung ----
  await switchTrack("en");
  check("E0 vao track EN", ev("state.track") === "en");
  check("E1 mo duoc bai am /h/ (mo khoa cac am truoc)", await openSound("h", false), "sound=" + ev("curLesson && curLesson.sound"));
  check("E2 khung cu #phPracticeResult van KHONG ton tai (thiet ke moi dung khung P3)", !q("#phPracticeResult") && !q("#phSpeakBtn") && !q("#phPassStatus"));
  const chip2 = q('[data-phstep="2"]');
  if (chip2) { chip2.click(); await sleep(80); }
  check("E3 buoc 3 = Tu don: co nut Doc to tu vi du", !!q('[data-p3-rec="w"]'), "exW=" + ev("phExampleWord('h', false)"));
  check("E4 truoc khi doc: #p3res-w CHUA co verdict", p3resText("w").indexOf("elsa-verdict") < 0 && p3resText("w").indexOf("Dễ nhầm") < 0);
  await readWord("w", "hat");
  const resH = p3resText("w");
  check("E5 doc dung 'hat': tier-1 'Máy nghe ra' + verdict '✓ Đúng'", resH.indexOf("Máy nghe ra") >= 0 && resH.indexOf("✓ Đúng") >= 0, resH.slice(0, 220));
  check("E6 doc dung 'hat': verdict co dong 'Dễ nhầm: tiếng Việt không có /h/'", resH.indexOf("Dễ nhầm") >= 0 && resH.indexOf("không có /h/") >= 0, resH.slice(0, 300));
  check("E7 verdict co nut 'Xem chi tiết từng âm tiết' mo duoc man syl", !!q('#p3res-w [data-syl-detail-word="hat"]'));
  check("E8 van co nut 'Bước tiếp theo' sau khi doc", !!q("#phNext"));

  // ---- EN /h/: doc sai (nghe thanh "at" — mat /h/) ----
  await readWord("w", "at");
  const resH2 = p3resText("w");
  check("E9 doc sai 'at': verdict van hien 'Dễ nhầm' + cau may nghe duoc", resH2.indexOf("Dễ nhầm") >= 0 && resH2.indexOf("at") >= 0, resH2.slice(0, 300));
  check("E10 doc sai: KHONG co cau bia 'định vị lỗi ở đúng âm'", resH2.indexOf("định vị lỗi ở đúng âm") < 0, resH2.slice(0, 300));
  check("E11 doc sai: nhan Gần đúng hoac Sai (khong phai Chưa đo được)", resH2.indexOf("Gần đúng") >= 0 || resH2.indexOf("✗ Sai") >= 0, resH2.slice(0, 200));

  // ---- TC /θ/: doc dung + doc sai (tu vi du TC la "thorough", cap de nham la thermos/settle) ----
  await switchTrack("tc");
  check("T0 chuyen sang track TOEIC", ev("state.track") === "tc");
  check("T1 mo duoc bai am /θ/ duong TC", await openSound("θ", true), "sound=" + ev("curLesson && curLesson.sound") + " tc=" + ev("pronUseTc(curLesson)"));
  const chip2t = q('[data-phstep="2"]');
  if (chip2t) { chip2t.click(); await sleep(80); }
  check("T2 buoc 3 TC: tu vi du la tu TOEIC 'thorough'", appTxt().indexOf("thorough") >= 0);
  await readWord("w", "thorough");
  const resT = p3resText("w");
  check("T3 doc dung 'thorough': tier-1 'Máy nghe ra' + verdict '✓ Đúng'", resT.indexOf("Máy nghe ra") >= 0 && resT.indexOf("✓ Đúng") >= 0, resT.slice(0, 220));
  check("T4 doc dung: verdict TC 'Dễ nhầm với /s/: \"thermos\"… \"settle\"…'", resT.indexOf("Dễ nhầm với /s/") >= 0 && resT.indexOf("thermos") >= 0 && resT.indexOf("settle") >= 0, resT.slice(0, 300));
  check("T5 verdict TC co nut chi tiet am tiet cho 'thorough'", !!q('#p3res-w [data-syl-detail-word="thorough"]'));
  await readWord("w", "settle");
  const resT2 = p3resText("w");
  check("T6 doc sai 'settle': verdict van hien 'Dễ nhầm với /s/'", resT2.indexOf("Dễ nhầm với /s/") >= 0, resT2.slice(0, 300));
  check("T7 doc sai TC: KHONG co cau bia 'định vị lỗi ở đúng âm'", resT2.indexOf("định vị lỗi ở đúng âm") < 0, resT2.slice(0, 300));

  // ---- Pham vi: sub 3/4 KHONG lap verdict; man Thuoc van day du ----
  ev("curLesson.sub = 5; render();"); await sleep(80);
  await readWord("phr", ev("TC_PH_PHRASES['θ'].ph"));
  check("S1 sub 4 (cum tu) doc xong: #p3res-phr KHONG co khoi elsa-verdict", p3resText("phr").indexOf("Dễ nhầm") < 0, p3resText("phr").slice(0, 200));

  const senT = ev("phEntry('θ').tcSen || phEntry('θ').sen");
  await readWord("sen", senT);
  check("S2 sub 5 (cau mau) doc xong: #p3res-sen KHONG co khoi elsa-verdict", p3resText("sen").indexOf("Dễ nhầm") < 0, p3resText("sen").slice(0, 200));
  ev("curLesson.sub = 6; render();"); await sleep(80);
  check("S3 man Thuoc: bang kiem 4 muc + nut Am sau, khong vo layout", appTxt().includes("Kiểm tra + thuộc âm /θ/") && !!q("#phNextSound2"), appTxt().slice(0, 200));

  console.log("TONG V240 PH VERDICT: " + passes + " PASS, " + fails + " FAIL / " + (passes + fails));
  process.exit(fails ? 1 : 0);
})();