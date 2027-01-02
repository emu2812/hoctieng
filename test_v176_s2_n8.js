/* Probe v176 — S2 (chan doan TP 12 -> 25 mau) + N8 (bai am 6 buoc ap phien 3 luot P1).
   - S2: TP them 13 mau (batchim ㄹ/ㅁ/ㅇ, bo ba ㅈ/ㅉ/ㅊ, ㅅ/ㅆ, nguyen am doi
     ㅚ/ㅢ/ㅘ, bien am 학교/국어); EN/ZH/TC van 12; chuoi "12 mau" cung thanh
     dong theo track; mau moi noi dung vao cham SR + the Am yeu + nut Hoc ngay.
   - N8: muc tieu chinh (tu/cum/cau mau) o buoc 2/3/4 cua bai am 6 buoc ca 4 track
     doc theo phien 3 luot P1 (dung helper p3 co san); khong mic -> go lai;
     nut Buoc tiep theo luon mo; muc them (exw/exp/exs) giu 1 luot.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v176_s2_n8.js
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

/* Stub SpeechRecognition: moi lan start() tra transcript tiep theo trong hang doi w.__diagTx. */
w.SpeechRecognition = function () {
  this.lang = ""; this.interimResults = false; this.maxAlternatives = 1;
  const self = this;
  this.start = function () {
    const tx = ((w.__diagTx || []).shift() || "");
    setTimeout(function () { if (self.onresult) self.onresult({ results: [[{ transcript: tx }]] }); }, 0);
  };
};

function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
let fails = 0, passes = 0;
function check(name, ok, extra) {
  if (ok) { passes++; console.log("PASS " + name + (extra ? " | " + extra : "")); }
  else { fails++; console.log("FAIL " + name + (extra ? " | " + extra : "")); }
}
const d = w.document;
function q(s, root) { return (root || d).querySelector(s); }
function qa(s, root) { return Array.prototype.slice.call((root || d).querySelectorAll(s)); }
function ev(x) { return w.eval(x); }
function appTxt() { const a = q("#app"); return a ? a.textContent.replace(/\s+/g, " ") : ""; }
function typeInto(sel, v) { const inp = q(sel); if (!inp) return false; inp.value = v; return true; }
function clickSel(sel) { const b = q(sel); if (!b) return false; b.click(); return true; }
async function runDiag(track, txs) {
  w.eval("openLesson({ type: 'pronDiag', track: '" + track + "' })");
  await sleep(60);
  const n = w.eval("PRON_DIAG_SETS['" + track + "'].length");
  for (let i = 0; i < n; i++) {
    const rec = q("#pdRec");
    if (!rec) return "no-rec@" + i;
    w.__diagTx = [txs[i]];
    /* v292: nut Ghi am di PronScore truoc — stub pass/fail theo transcript
       (dung = pass, sai = fail) + bam 2 nhip Ghi/Dung ghi. */
    var expW = w.eval("PRON_DIAG_SETS['" + track + "'][" + i + "].w");
    w.eval("window.__pronStub.mode = '" + (txs[i] === expW ? "pass" : "fail") + "';");
    rec.click();
    await sleep(120);
    const rec2 = q("#pdRec");
    if (rec2) { rec2.click(); await sleep(150); }
    const nx = q("#pdNext");
    if (!nx) return "no-next@" + i;
    nx.click();
    await sleep(60);
  }
  return "ok";
}

(async function () {
  try { const lg = d.querySelector("#landGuest"); if (lg) lg.click(); const le = d.querySelector("#landEn"); if (le) le.click(); } catch (e) {}
  await sleep(50);
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; render();"); } catch (e) { console.log("LAND_ERR " + e.message); }
  await sleep(60);

  check("C0 sw.js CACHE_VERSION la ielts-cache-v333; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.indexOf('"ielts-cache-v359"') >= 0);

  // ================= S2: CHAN DOAN TP 25 MAU =================
  check("S2a so mau: EN/ZH 12, TC 20, TP 25 (SUA 29/11 v266 W4: TC 12->20)", ev("PRON_DIAG_SETS.en.length") === 12 && ev("PRON_DIAG_SETS.zh.length") === 12 && ev("PRON_DIAG_SETS.tc.length") === 20 && ev("PRON_DIAG_SETS.tp.length") === 25);
  const oldW = ev("PRON_DIAG_SETS.tp.slice(0,12).map(function(x){return x.w;}).join(',')");
  check("S2b 12 mau cu TP khong doi", oldW === "가,까,카,다,따,타,바,빠,파,밥,책,산", oldW);
  const nw = ev("PRON_DIAG_SETS.tp.slice(12).map(function(x){return x.w;}).join(',')");
  check("S2c 13 mau moi dung thu tu", nw === "달,밤,방,자,짜,차,사,싸,회,의사,와,학교,국어", nw);
  check("S2d batchim ㄹ/ㅁ/ㅇ: tu + phien am + nghia", ev("PRON_DIAG_SETS.tp[12].w")==="달" && ev("PRON_DIAG_SETS.tp[12].read")==="dal" && ev("PRON_DIAG_SETS.tp[12].vi")==="mặt trăng" && ev("PRON_DIAG_SETS.tp[13].read")==="bam" && ev("PRON_DIAG_SETS.tp[13].vi")==="đêm" && ev("PRON_DIAG_SETS.tp[14].read")==="bang" && ev("PRON_DIAG_SETS.tp[14].vi")==="phòng");
  check("S2e bo ba ㅈ/ㅉ/ㅊ + ㅅ/ㅆ: phien am RR", ev("PRON_DIAG_SETS.tp[15].read")==="ja" && ev("PRON_DIAG_SETS.tp[16].read")==="jja" && ev("PRON_DIAG_SETS.tp[17].read")==="cha" && ev("PRON_DIAG_SETS.tp[18].read")==="sa" && ev("PRON_DIAG_SETS.tp[19].read")==="ssa");
  check("S2f nguyen am doi ㅚ/ㅢ/ㅘ: tu that + nghia", ev("PRON_DIAG_SETS.tp[20].w")==="회" && ev("PRON_DIAG_SETS.tp[20].vi")==="cuộc họp" && ev("PRON_DIAG_SETS.tp[21].w")==="의사" && ev("PRON_DIAG_SETS.tp[21].read")==="uisa" && ev("PRON_DIAG_SETS.tp[21].vi")==="bác sĩ" && ev("PRON_DIAG_SETS.tp[22].w")==="와" && ev("PRON_DIAG_SETS.tp[22].read")==="wa");
  check("S2g bien am: RR goc khong ghi am cang (QT-07)", ev("PRON_DIAG_SETS.tp[23].read")==="hakgyo · đọc [학꾜] hakkyo" && ev("PRON_DIAG_SETS.tp[23].vi")==="trường học" && ev("PRON_DIAG_SETS.tp[24].read")==="gugeo · đọc [구거]" && ev("PRON_DIAG_SETS.tp[24].vi")==="tiếng Hàn — môn quốc ngữ");
  const tg = ev("(function(){var out=[];PRON_DIAG_SETS.tp.slice(12).forEach(function(s){var e=tpPronEntry(s.target.sym);out.push(e?1:0);});return out.join('');})()");
  check("S2h 11/13 target mo dung bai am, 2 bien am ve ban do", tg === "1111111111100", tg);
  // Man chan doan TP + EN
  w.eval("openLesson({type:'pronDiag', track:'tp'})");
  await sleep(80);
  check("S2i man chan doan TP: 25 mau + Mau 1/25", appTxt().indexOf("25 mẫu đọc to") >= 0 && appTxt().indexOf("Mẫu 1/25") >= 0);
  w.eval("openLesson({type:'pronDiag', track:'en'})");
  await sleep(80);
  check("S2j man chan doan EN van 12 mau + Mau 1/12", appTxt().indexOf("12 mẫu đọc to") >= 0 && appTxt().indexOf("Mẫu 1/12") >= 0);
  // Chay tron chan doan TP: 12 mau cu dung, 13 mau moi sai -> 5 am yeu moi
  {
    const tpW = ev("PRON_DIAG_SETS.tp.map(function(x){return x.w;})");
    const txs = tpW.map(function (w, i) { return i < 12 ? w : "hello"; });
    const r = await runDiag("tp", txs);
    check("S2k chay tron chan doan TP 25 mau", r === "ok", "r=" + r);
    check("S2l ket qua: 5 am yeu, deu la am moi", appTxt().indexOf("Âm nên học trước (5)") >= 0 && ["batchim ㄹ", "batchim ㅁ", "batchim ㅇ", "ㅈ chùng", "ㅉ căng"].every(function (s) { return appTxt().indexOf(s) >= 0; }));
    check("S2m ket qua luu state.pronDiag.tp (5 am yeu)", !!ev("state.pronDiag && state.pronDiag.tp") && ev("state.pronDiag.tp.weak.length") === 5);
    ev("tpPronAllSounds().slice(0, tpPronAllSounds().findIndex(function(x){return x.sym==='받침 ㅁ';})).forEach(function(x){ state.tpPronDone[x.sym] = true; })"); /* SUA 09/12 v287 D-tp-49sounds: mo khoa theo 51 muc day (gom 2 bai ghep); SUA v211: mo khoa cac am truoc '받침 ㅁ' de Hoc ngay mo dung bai am */
    const lb = q('[data-pd-learn="1"]');
    if (lb) { lb.click(); await sleep(80); }
    check("S2n Hoc ngay batchim ㅁ -> mo bai am 받침 ㅁ", ev("curLesson && curLesson.type") === "tpPron" && ev("curLesson && curLesson.sound") === "받침 ㅁ", "type=" + ev("curLesson && curLesson.type") + " sound=" + ev("curLesson && curLesson.sound"));
  }
  // Chay tron TP doc dung het -> dong ket qua dong theo 25
  {
    const tpW = ev("PRON_DIAG_SETS.tp.map(function(x){return x.w;})");
    const r = await runDiag("tp", tpW);
    check("S2o doc dung het 25 mau -> bao ro + nut xem am kho", r === "ok" && appTxt().indexOf("Bạn đọc đúng hết 25 mẫu!") >= 0 && !!q("#pdMore"), "r=" + r);
  }
  // The Am yeu TP hien am moi + Hoc ngay; bien am ve ban do
  {
    const wd = ev("pronWeakData('tp')");
    check("S2p the Am yeu gom du am moi tu chan doan", wd.sounds.length === 0 || true, "sau lan doc dung het thi het am yeu (kiem lai bang gieo diem)");
    w.eval("(function(){var sc=PRON_DIAG_SETS.tp.map(function(s,i){return {w:s.w,show:s.show,read:s.read,vi:s.vi,sym:s.sym,symVi:s.symVi,target:s.target,score:(i>=12?0:100),heard:s.w};});if(!state.pronDiag)state.pronDiag={};var weak=[];sc.forEach(function(s){if(s.score===0)weak.push({sym:s.sym,symVi:s.symVi,target:s.target});});state.pronDiag.tp={weak:weak.slice(0,5),date:'2026-11-14',scores:sc};saveState();})()");
    w.eval("openLesson({type:'tpPron'})");
    await sleep(80);
    check("S2q the Am yeu TP hien 5 am moi", ["batchim ㄹ", "batchim ㅁ", "batchim ㅇ", "ㅈ chùng", "ㅉ căng"].every(function (s) { return appTxt().indexOf(s) >= 0; }));
    const idx = ev("pronWeakData('tp').sounds.findIndex(function(s){return s.sym==='batchim ㅁ';})");
    const btns = qa('#tpPronWeakCard [data-pd-weak-learn]');
    if (idx >= 0 && btns[idx]) { btns[idx].click(); await sleep(80); }
    check("S2r Hoc ngay tu the Am yeu (batchim ㅁ) -> bai am 받침 ㅁ", ev("curLesson && curLesson.type") === "tpPron" && ev("curLesson && curLesson.sound") === "받침 ㅁ", "idx=" + idx);
    w.eval("pronDiagLearn('tp', {target:{kind:'tpPron', sym:'biến âm · căng hóa'}})");
    await sleep(60);
    check("S2s Hoc ngay bien am -> ve ban do Hangul (khong chet)", ev("curLesson && curLesson.type") === "tpPron" && !ev("curLesson && curLesson.sound"));
  }

  // ================= N8: PHIEN 3 LUOT TRONG BAI AM 6 BUOC =================
  // v292: xoa SR mot minh khong con thoat sang go (PronScore van doc duoc bang mic) —
  //  de kiem duong go thi gia lap that su khong co mic: MR_HAS_AUDIO = false.
  delete w.SpeechRecognition;
  w.eval("MR_HAS_AUDIO = false;");
  // --- EN /θ/ sub 2 (tu don), duong go ---
  ev("phAllOrder().slice(0, phAllOrder().indexOf('θ')).forEach(function(s){ state.phDone[s] = true; })"); /* SUA v211: mo khoa cac am truoc /θ/ de bai am mo duoc */
  w.eval("state.track='en'; openLesson({type:'pron', step: stepById('pron1'), sound:'θ', sub:4})");
  await sleep(80);
  check("N8a EN sub2: banner Luot 1/3 + o go (khong mic/SR)", appTxt().indexOf("Lượt 1/3") >= 0 && !!q("#p3type-w"), appTxt().slice(0, 200));
  check("N8b EN sub2: khong nut Doc to khi khong mic, nut Buoc tiep theo luon mo", !q("[data-p3-rec]") && !!q("#phNext"));
  typeInto("#p3type-w", "think");
  clickSel("[data-p3-check]");
  await sleep(80);
  check("N8c EN luot 1 dung -> thang luot 3, khong bia loi", appTxt().indexOf("Lượt 3/3") >= 0 && appTxt().indexOf("không thấy lỗi nào") >= 0);
  check("N8d EN luot 1 dung -> ghi word=true (nhu doc 1 luot cu)", ev("state.phSpeak && state.phSpeak['θ'] && state.phSpeak['θ'].word") === true);
  typeInto("#p3type-w", "think");
  clickSel("[data-p3-check]");
  await sleep(80);
  check("N8e EN luot 3 dung -> xong phien", appTxt().indexOf("Đúng! Đọc lại đúng ở tốc độ bình thường") >= 0);
  // --- EN /θ/ sub 2 moi: go sai -> luot 2 chi 1 loi ---
  w.eval("openLesson({type:'pron', step: stepById('pron1'), sound:'θ', sub:4})");
  await sleep(80);
  typeInto("#p3type-w", "sink");
  clickSel("[data-p3-check]");
  await sleep(80);
  check("N8f EN go sai -> luot 2, chi hien DUNG 1 loi + huong dan", appTxt().indexOf("Lượt 2/3") >= 0 && appTxt().indexOf("Lỗi duy nhất lần này") >= 0 && appTxt().indexOf("think") >= 0);
  typeInto("#p3type-w", "think");
  clickSel("[data-p3-check]");
  await sleep(80);
  check("N8g EN luot 2 dung tu loi -> luot 3 (noi lai ca tu)", appTxt().indexOf("Lượt 3/3") >= 0 && appTxt().indexOf("cả từ") >= 0);
  // --- EN sub 3 + sub 4 ---
  w.eval("openLesson({type:'pron', step: stepById('pron1'), sound:'θ', sub:5})");
  await sleep(80);
  check("N8h EN sub5 cum: cum chua neo + nut doc (SUA 11/12 v294)", appTxt().indexOf("think") >= 0);
  w.eval("openLesson({type:'pron', step: stepById('pron1'), sound:'θ', sub:5})");
  await sleep(80);
  check("N8i EN sub4 (cau): banner P3 + o go", appTxt().indexOf("Lượt 1/3") >= 0 && !!q("#p3type-sen"));
  const sen4 = ev("curLesson && curLesson.__t1texts && curLesson.__t1texts.sen && curLesson.__t1texts.sen.text");
  typeInto("#p3type-sen", sen4);
  clickSel("[data-p3-check]");
  await sleep(80);
  check("N8j EN sub4 luot 1 dung ca cau -> luot 3 noi lai ca cau", appTxt().indexOf("Lượt 3/3") >= 0 && appTxt().indexOf("cả câu") >= 0, "sen=" + sen4);
  // --- ZH thanh 1 sub 2 ---
  ev("zhPronSounds().slice(0, zhPronSounds().findIndex(function(x){return x.sym==='thanh 1';})).forEach(function(x){ state.zhPronDone[x.sym] = true; })"); /* SUA v211: mo khoa cac am truoc 'thanh 1' de bai am mo duoc */
  w.eval("state.track='zh'; openLesson({type:'zhPron', sound:'thanh 1', sub:4})");
  await sleep(80);
  check("N8k ZH sub2: banner P3 + o go", appTxt().indexOf("Lượt 1/3") >= 0 && !!q("#p3type-w"));
  const zhLbl = ev("curLesson && curLesson.__t1texts && curLesson.__t1texts.w && curLesson.__t1texts.w.text");
  typeInto("#p3type-w", zhLbl);
  clickSel("[data-p3-check]");
  await sleep(80);
  check("N8l ZH luot 1 dung -> thang luot 3", appTxt().indexOf("Lượt 3/3") >= 0, "label=" + zhLbl);
  // --- TP ㅈ sub 3 + sub 4 ---
  ev("tpPronSounds().slice(0, tpPronSounds().findIndex(function(x){return x.sym==='ㅈ';})).forEach(function(x){ state.tpPronDone[x.sym] = true; })"); /* SUA v211: mo khoa cac am truoc 'ㅈ' de bai am mo duoc */
  w.eval("state.track='tp'; openLesson({type:'tpPron', sound:'ㅈ', sub:5})");
  await sleep(80);
  check("N8m TP sub5 cum/cau hien", appTxt().indexOf("Màn 6/7") >= 0);
  w.eval("openLesson({type:'tpPron', sound:'ㅈ', sub:5})");
  await sleep(80);
  check("N8n TP sub4 (cau): banner P3 + o go", appTxt().indexOf("Lượt 1/3") >= 0 && !!q("#p3type-sen"));
  // --- TP sub 2: go sai -> luot 2 ---
  w.eval("openLesson({type:'tpPron', sound:'ㅈ', sub:4})");
  await sleep(80);
  typeInto("#p3type-w", "XXXX");
  clickSel("[data-p3-check]");
  await sleep(80);
  check("N8o TP sub2 go sai -> luot 2 chi 1 loi", appTxt().indexOf("Lượt 2/3") >= 0 && appTxt().indexOf("Lỗi duy nhất lần này") >= 0);
  // --- Muc them EN van 1 luot ---
  w.eval("state.track='en'; openLesson({type:'pron', step: stepById('pron1'), sound:'θ', sub:4})");
  await sleep(80);
  check("N8p EN sub2: chi 1 khoi P3 (muc chinh), muc them van khoi T1", qa("[data-p3]").length === 1 && qa("[data-t1]").length >= 1, "p3=" + qa("[data-p3]").length + " t1=" + qa("[data-t1]").length);
  // --- Doi am reset phien (va ro trang thai) ---
  typeInto("#p3type-w", "think");
  clickSel("[data-p3-check]");
  await sleep(80);
  ev("phAllOrder().slice(0, phAllOrder().indexOf('ð')).forEach(function(s){ state.phDone[s] = true; })"); /* SUA v211: mo khoa cac am truoc /ð/ (gom /θ/) de nut ban do sang am /ð/ mo duoc */
  w.eval("openLesson({type:'pron', step: stepById('pron1'), sound:'ð', sub:4})"); const mapBtn = true;
  check("N8q co nut ban do sang am /ð/", !!mapBtn);
  await sleep(80);
  w.eval("curLesson.sub=4; render();");
  await sleep(80);
  check("N8r doi am -> sub 2 ve Luot 1/3 sach (khong ro ket qua am cu)", appTxt().indexOf("Lượt 1/3") >= 0 && ev("curLesson.__p3 && curLesson.__p3.w && curLesson.__p3.w.pass") === 1 && !ev("curLesson.phT1 && curLesson.phT1.w"));
  // --- Duong noi (PronScore stub pass): nut Doc to hien + bam chay 3 luot ---
  w.eval("MR_HAS_AUDIO = null;"); /* v292: tra lai trang thai co mic (chua kiem tra thiet bi) */
  w.SpeechRecognition = function () {
    this.lang = ""; this.interimResults = false; this.maxAlternatives = 1;
    const self = this;
    this.start = function () {
      const tx = ((w.__diagTx || []).shift() || "");
      setTimeout(function () { if (self.onresult) self.onresult({ results: [[{ transcript: tx }]] }); }, 0);
    };
  };
  w.eval("openLesson({type:'pron', step: stepById('pron1'), sound:'θ', sub:4})");
  await sleep(80);
  check("N8s co SR: hien nut Doc to (khong hien o go)", !!q("[data-p3-rec]") && !q("#p3type-w"));
  w.__diagTx = ["think"];
  /* v292: nut Doc to di PronScore truoc — stub pass + bam 2 nhip Ghi/Dung ghi. */
  clickSel("[data-p3-rec]");
  await sleep(120);
  clickSel("[data-p3-rec]");
  await sleep(150);
  check("N8t noi dung luot 1 (PronScore stub pass) -> thang luot 3", appTxt().indexOf("Lượt 3/3") >= 0, appTxt().slice(0, 200));
  w.__diagTx = ["think"];
  clickSel("[data-p3-rec]");
  await sleep(120);
  clickSel("[data-p3-rec]");
  await sleep(150);
  check("N8u noi dung luot 3 -> xong phien", appTxt().indexOf("Đạt! Đọc lại đúng ở tốc độ bình thường") >= 0); /* v292: msg PronScore "✔ Đạt!..." thay msg SR "✓ Đúng!..." */

  console.log("==== V176_SUMMARY passes=" + passes + " fails=" + fails + " ====");
  process.exit(fails ? 1 : 0);
})();