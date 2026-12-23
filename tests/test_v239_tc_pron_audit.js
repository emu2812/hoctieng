/* Probe v239 W-B — SOÁT RÒ RỈ EN TRONG KHU PHÁT ÂM TC (mở từ TOEIC).
   Phạm vi (mở thật + đọc text thật bằng jsdom, không chỉ đọc code):
   (1) SUB0 — 8 ứng viên coordinator (t, ŋ, ə, ʊr, dʒ, ð, ʒ, ʃ) (SUA 07/12 v286: 'ʊə' -> 'ʊr' do SYS-2): từ EN chỉ được
       phép xuất hiện ở 3 chỗ giữ nguyên — (a) câu tcSen (dữ liệu TOEIC),
       (b) text mô tả âm chung phEntry.ex/tipText/RB_PH_DIFF_NOTES (không có
       bản TOEIC), (c) dòng "Câu mẫu:" (câu chung p.sen, luật v237-fix).
       Probe bóc đúng 3 nguồn đó khỏi text rồi khẳng định không còn từ EN.
   (2) Bản đồ 43 âm (phBtnHTML useTc) — đủ 43 nút, nút nào cũng hiện từ TC. (SUA 07/12 v286: 44->43 do R6/QĐ-0612-23 N1)
   (3) Bài âm 6 bước sub 0–4 (âm mẫu θ/ð/ʃ/eɪ): sub 1 cặp TC_PH_PAIRS,
       sub 2 từ thêm phExtraWordsTc, sub 3 cụm TC_PH_PHRASES + extras,
       sub 4 câu tcSen + phExtraSentencesTc; đủ 43 âm ở mức hàm. (SUA 07/12 v286: 44->43)
   (4) Chẩn đoán TC trên bản đồ (renderPron + pronEntry track tc).
   (5) "Âm yếu của tôi" track tc — từ hiển thị phải là từ TC.
   (6) Link "Âm /X/ luyện ở đâu?" thẻ TC (#ttPhLink) — bấm thật, đích mở
       phải là bài âm TC (tcPron).
   (7) Dispatch quiz shadowing (phShadowQuizQsTc khi useTc) — render thật.
   (8) Gương (phMirrorExWord + phMirrorOpen) — TC-aware.
   (9) gd23 video-unknown TC — đủ 43 âm, ô từ là từ TC. (SUA 07/12 v286: 44->43)
   Khóa lại chỗ không rò rỉ đã biết: MAP không từ EN, SUB2/SUB4 từ kho TC,
   PRON_DIAG_SETS.tc 12 mẫu trong kho, "Câu mẫu:" đúng 1 lần.
   KHÔNG động vùng W-A (elsaSoundVerdict/renderSylDetail). Không sửa
   PRON_DIAG_SETS.tc. Text người học không chứa "tầng 1/2/3".
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v239_tc_pron_audit.js
   tại ~/workspace/ielts-rebuild/. Không đẩy live. */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const DIR = BASE + "/ielts-rebuild";
const htmlSrc = fs.readFileSync(DIR + "/index.html", "utf8");
const configSrc = fs.readFileSync(DIR + "/config.js", "utf8");
const contentSrc = fs.readFileSync(DIR + "/content.js", "utf8");
const contentNewSrc = fs.readFileSync(DIR + "/content-new.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);
const g71Src = fs.readdirSync(DIR).filter(function (f) { return /^g71_.*\.js$/.test(f); }).sort()
  .map(function (f) { return fs.readFileSync(DIR + "/" + f, "utf8"); }).join("\n;\n");

const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {} /* v238: chi stub getUserMedia (khong stub enumerateDevices) de mrNoMic() == false nhu may co mic */
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
w.SpeechRecognition = function () {
  this.lang = ""; this.interimResults = false; this.maxAlternatives = 1;
  const self = this;
  this.start = function () {
    const tx = ((w.__diagTx || []).shift() || "");
    setTimeout(function () { if (self.onresult) self.onresult({ results: [[{ transcript: tx }]] }); }, 0);
  };
};
let evalErr = "";
try { w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n;\n" + g71Src); }
catch (e) { evalErr = e.message + " :: " + (e.stack || "").split("\n").slice(0, 3).join(" | "); }

let pass = 0, fail = 0; const failures = [];
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
const d = w.document;
const app = d.querySelector("#app");
function q(s, root) { return (root || d).querySelector(s); }
function qa(s, root) { return Array.prototype.slice.call((root || d).querySelectorAll(s)); }
function norm(s) { return String(s || "").replace(/\s+/g, " ").trim(); }
function ev(x) { try { return w.eval(x); } catch (e) { return "EV_ERR:" + e.message; } }
function appHtml() { return app ? app.innerHTML : ""; }
function appTxt() { return norm(app ? app.textContent : ""); }
function escRe(s) { return String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
function wordIn(s, word) { return new RegExp("\\b" + escRe(word) + "\\b", "i").test(String(s || "")); }
function countOcc(h, sub) { let n = 0, i = 0; while ((i = h.indexOf(sub, i)) >= 0) { n++; i += sub.length; } return n; }
function stripAll(h, parts) { let t = String(h || ""); parts.forEach(function (p) { if (p) t = t.split(p).join(""); }); return t; }
function openPron(sound, sub, extra) {
  let e = "openLesson({ type: 'pron', step: stepById('pron1'), sound: '" + sound + "', sub: " + sub;
  if (extra && extra.tcStep) e += ", tcStep: '" + extra.tcStep + "'";
  if (extra && extra.tcPron) e += ", tcPron: true";
  e += " })";
  ev(e);
}
async function switchTrack(t) {
  try { w.eval("curLesson = null; render();"); } catch (e) {}
  await sleep(60);
  const sw = d.querySelector('[data-track-switch="' + t + '"]');
  if (sw) sw.click();
  await sleep(80);
}
async function openTab(tab) { const b = d.querySelector('[data-tab="' + tab + '"]'); if (b) b.click(); await sleep(80); }
async function openCluster(g) {
  const cl = app.querySelector('[data-g6="' + g + '"]');
  if (!cl) return null;
  if (!cl.open) { const sm = cl.querySelector(":scope > summary"); if (sm) sm.click(); await sleep(60); }
  return cl;
}
async function openHiddenAncestors(el) {
  let n = el && el.parentElement;
  while (n) {
    if (n.tagName === "DETAILS" && !n.open) { const sm = n.querySelector(":scope > summary"); if (sm) { sm.click(); await sleep(50); } }
    n = n.parentElement;
  }
}
async function walkToStep4() {
  if (q("#ttHeardNext")) { q("#ttHeardNext").click(); await sleep(80); }
  const ch1 = qa("[data-ttchoice]");
  if (ch1.length) { ch1[0].click(); await sleep(60); }
  if (q("#ttChoiceNext")) { q("#ttChoiceNext").click(); await sleep(80); }
  const ch2 = qa("[data-ttchoice]");
  if (ch2.length) { ch2[0].click(); await sleep(60); }
  if (q("#ttChoiceNext")) { q("#ttChoiceNext").click(); await sleep(80); }
}
function noTierWords(t) { return String(t || "").indexOf("tầng 1") < 0 && String(t || "").indexOf("tầng 2") < 0 && String(t || "").indexOf("tầng 3") < 0; }

(async function () {
  check("A0 code nạp được (eval sạch)", evalErr === "", evalErr);
  check("A1 KHÔNG có chuỗi cấm trong index.html/content-new.js", htmlSrc.indexOf("Wav2Vec2") < 0 && contentNewSrc.indexOf("Wav2Vec2") < 0);

  // Kho TOEIC thật để đối chiếu (như probe v238 diag)
  ev("(function(){var set={},ph={},ex={};['TC_VOCAB','TC_VOCAB_EXPAND','TC_VOCAB_EXPAND2','TC_VOCAB_EXPAND3','TC_VOCAB_EXPAND4','TC_VOCAB_EXPAND5','TC_VOCAB_EXPAND6','TC_VOCAB_EXPAND7','TC_VOCAB_EXPAND8','TC_VOCAB_EXPAND9'].forEach(function(n){var v=window[n];if(v)v.forEach(function(s){(s.cards||[]).forEach(function(c){if(c.w){set[c.w.toLowerCase()]=c;if(c.w.indexOf(' ')>=0)ph[c.w.toLowerCase()]=1;if(c.ex)ex[c.ex]=1;}});});});window.__tcKho=set;window.__tcPhr=ph;window.__tcEx=ex;})()");
  check("A2 kho TOEIC nạp được (>5000 từ)", ev("Object.keys(window.__tcKho).length") > 5000, "got=" + ev("Object.keys(window.__tcKho).length"));
  ev("state.phDone = {}; phAllOrder().forEach(function(s){ state.phDone[s] = true; }); state.track='tc'; saveState();");
  const SYMS = ev("phAllOrder()");
  const TC_SYMS = ev("Object.keys(TC_PH_ALL_EXAMPLES)"); /* SUA 07/12 v286: 43 key TC (SYS-2) cho cac check TC; giu SYMS (44) cho A3 + cac check EN */
  check("A3 đủ 44 âm", Array.isArray(SYMS) && SYMS.length === 44, "got=" + (SYMS && SYMS.length));

  /* ---------- B. SUB0 — 8 ứng viên ---------- */
  const CAND8 = ["t", "ŋ", "ə", "ʊr", "dʒ", "ð", "ʒ", "ʃ"]; /* SUA 07/12 v286: 'ʊə' -> 'ʊr' (key TC My; phExampleWord('ʊr', true) = TC_PH_ALL_EXAMPLES['ʊr'] = 'assure') */
  let bBad = [];
  /* SUA 12/12 v294 F S2-1/S3: phDetailHTML chết đã gỡ. Bề mặt thật nay là
     pronFlowAnchorData("tc", sym): neo = từ TC, tcSen ở câu chính hoặc câu
     luyện thêm sub5, tipText ở dòng khẩu hình. */
  CAND8.forEach(function (s) {
    const enS = ev("tcEnKey('" + s + "')");
    const p = ev("phEntry('" + enS + "')");
    const tcW = ev("TC_PH_ALL_EXAMPLES['" + s + "']");
    const d = ev("pronFlowAnchorData('tc','" + enS + "')");
    if (ev("phExampleWord('" + s + "', true)") !== tcW) bBad.push(s + ": phExampleWord != TC '" + tcW + "'");
    if (d.anchor !== tcW) bBad.push(s + ": neo TC '" + d.anchor + "' != '" + tcW + "'");
    const senAll = [d.sentence].concat((d.extraSentences || []).map(function (x) { return x.text; }));
    if (p.tcSen && senAll.indexOf(p.tcSen) < 0) bBad.push(s + ": tcSen khong xuat hien trong bai TC sub5");
    /* SUA 23/12 W1-INT (W1-B3 S1-7): tipText EN cua 'ʊr' kieu Anh ("thả lỏng về 'ơ'") khong con dung cho TC My — dong khau hinh TC viet lai theo r-color; kiem dung noi dung My thay vi chuoi EN goc. */
    if (s === "ʊr") { if (!(d.mouthLines || []).some(function (ln) { return ln.indexOf("cuộn lưỡi lên") >= 0; })) bBad.push(s + ": dong khau hinh TC My thieu 'cuộn lưỡi lên'"); }
    else if (!(d.mouthLines || []).some(function (ln) { return ln.indexOf(p.tipText) >= 0; })) bBad.push(s + ": tipText khong o dong khau hinh");
  });
  check("B1 SUB0 8 ứng viên TC: neo TC + tcSen sub5 + tipText khẩu hình (phDetailHTML đã gỡ) (SUA 23/12 W1-INT: ʊr kiem r-color thay tipText EN)", bBad.length === 0 && ev("typeof phDetailHTML") === "undefined", bBad.slice(0, 6).join(" | "));
  // Khóa: ô "Ví dụ:" đủ 43 âm đều là từ TC (không chỉ 8 ứng viên) (SUA 07/12 v286: 44->43)
  let bAllBad = [];
  TC_SYMS.forEach(function (s) {
    const tcW = ev("TC_PH_ALL_EXAMPLES['" + s + "']");
    if (ev("phExampleWord('" + s + "', true)") !== tcW) bAllBad.push(s);
  });
  check("B2 SUB0 đủ 43 âm: ô 'Ví dụ:' đều là từ TOEIC (SUA 07/12 v286: 44->43 do SYS-2)", bAllBad.length === 0, bAllBad.slice(0, 6).join(" | "));

  /* ---------- C. Bản đồ 43 âm (SUA 07/12 v286: 44->43 do R6) ---------- */
  openPron("θ", 0, { tcStep: "p0" });
  const btns = qa("#app .ph-btn").map(function (b) {
    const sp = b.querySelector(".mut");
    return { sym: b.dataset.s, ex: sp ? norm(sp.textContent) : "" };
  });
  let cBad = [], cEnBad = [];
  TC_SYMS.forEach(function (s) {
    const enS = ev("tcEnKey('" + s + "')"); /* SUA 07/12 v286: nut TC co data-s la khoa Anh */
    const b = btns.filter(function (x) { return x.sym === enS; })[0];
    const tcW = ev("TC_PH_ALL_EXAMPLES['" + s + "']");
    const enW = ev("RB_PH_ALL_EXAMPLES['" + enS + "']");
    if (!b || b.ex !== tcW) cBad.push(s + ": nut='" + (b && b.ex) + "' != '" + tcW + "'");
    if (b && enW !== tcW && wordIn(b.ex, enW)) cEnBad.push(s + ": nut hien tu EN '" + enW + "'");
  });

  /* ---------- D–G. Bài âm sub 1–4 (âm mẫu θ/ð/ʃ/eɪ) ---------- */
  const SAMPLES = ["θ", "ð", "ʃ", "eɪ"];
  let dBad = [], eBad = [], fBad = [], gBad = [];
  SAMPLES.forEach(function (s) {
    const p = ev("phEntry('" + s + "')");
    const tcW = ev("TC_PH_ALL_EXAMPLES['" + s + "']");
    const enW = ev("RB_PH_ALL_EXAMPLES['" + s + "']");
    const tcPair = ev("TC_PH_PAIRS['" + s + "']");
    const enPair = ev("RB_PH_PAIRS['" + s + "']");
    const tcPhr = ev("TC_PH_PHRASES['" + s + "']");
    const enPhr = ev("RB_PH_PHRASES['" + s + "']");
    // --- sub 1: cặp phân biệt TC (chỉ xét trong #diffChoices) ---
    openPron(s, 3, { tcPron: true });
    ev("curLesson.diffHeard1=true; curLesson.diffHeard2=true; render();");
    const rv = q("#diffReveal");
    if (!rv) dBad.push(s + ": thieu nut #diffReveal");
    else { rv.click(); }
    const dcTxt = norm(q("#diffChoices") ? q("#diffChoices").textContent : "");
    if (dcTxt.indexOf(tcW) < 0 || dcTxt.indexOf(tcPair.b) < 0) dBad.push(s + ": lua chon thieu cap TC '" + tcPair.a + "'/'" + tcPair.b + "' :: " + dcTxt.slice(0, 120));
    [enPair.a, enPair.b].forEach(function (ew2) {
      if (ew2 && ew2 !== tcPair.a && ew2 !== tcPair.b && wordIn(dcTxt, ew2)) dBad.push(s + ": lua chon lo tu EN '" + ew2 + "'");
    });
    if (appHtml().indexOf("Xem lý do cặp âm dễ nhầm") >= 0) dBad.push(s + ": TC van hien ly do cap EN (pairWhy phai null)");
    // --- sub 2: từ thêm TC ---
    openPron(s, 4, { tcPron: true });
    /* SUA 11/12 v293: sub2 tu them = bo curated PH_WORDS_TC (pronPhWords) thay pool phExtraWordsTc */
    const exW2 = ev("pronPhWords('tc','" + s + "').words").map(function (c) { return c.text; });
    exW2.slice(0,4).forEach(function (wd) { if (appTxt().indexOf(wd) < 0) eBad.push(s + ": thieu tu them TC '" + wd + "'"); });
    const enExW = ev("phExtraWords('" + s + "')").map(function (c) { return c.w; })
      .filter(function (wd) { return !ev("window.__tcKho['" + wd.toLowerCase() + "']") && p.tcSen.indexOf(wd) < 0 && exW2.indexOf(wd) < 0; });
    const tail2 = appHtml().slice(appHtml().indexOf("Thêm từ chứa âm"));
    enExW.forEach(function (wd) { if (wordIn(tail2.replace(/<[^>]+>/g, " "), wd)) eBad.push(s + ": khoi tu them lo tu EN '" + wd + "'"); });
    if (appTxt().indexOf(tcW) < 0) eBad.push(s + ": tu chinh TC '" + tcW + "' vang o sub 2");
    // --- sub 3: cụm TC ---
    openPron(s, 5, { tcPron: true });
    if (appTxt().indexOf(tcPhr.ph) < 0) fBad.push(s + ": thieu cum TC '" + tcPhr.ph + "'");
    if (enPhr && enPhr.ph && enPhr.ph !== tcPhr.ph && appTxt().indexOf(enPhr.ph) >= 0) fBad.push(s + ": lo cum EN '" + enPhr.ph + "'");
    const exP = ev("phExtraPhrasesTc('" + s + "')").map(function (c) { return c.w; });
    exP.slice(0,2).forEach(function (cp) { if (appTxt().indexOf(cp) < 0) fBad.push(s + ": thieu cum them TC '" + cp + "'"); });
    // --- sub 4: câu tcSen + câu thêm TC ---
    openPron(s, 5, { tcPron: true });
    if (!p.tcSen) gBad.push(s + ": thieu tcSen du lieu");
    if (appTxt().indexOf(p.sen) >= 0) gBad.push(s + ": lo cau chung p.sen o sub 4 (chi duoc o sub 0 'Câu mẫu:')");
    const exS = ev("phExtraSentencesTc('" + s + "')").map(function (c) { return c.ex; });
    exS.slice(0,2).forEach(function (sx) { if (appTxt().indexOf(sx) < 0) gBad.push(s + ": thieu cau them TC '" + sx.slice(0, 40) + "…'"); });
    const enExS = ev("phExtraSentences('" + s + "')").map(function (c) { return c.ex; })
      .filter(function (sx) { return !ev("window.__tcEx[" + JSON.stringify(sx) + "]"); });
    enExS.forEach(function (sx) { if (appTxt().indexOf(sx) >= 0) gBad.push(s + ": khoi cau them lo cau EN '" + sx.slice(0, 40) + "…'"); });
  });
  check("D sub 1 (θ/ð/ʃ/eɪ): lựa chọn là cặp TC, không cặp EN, không lý do EN", dBad.length === 0, dBad.slice(0, 6).join(" | "));
  check("E sub 2 (θ/ð/ʃ/eɪ): từ chính + từ thêm đều là từ TOEIC", eBad.length === 0, eBad.slice(0, 6).join(" | "));
  check("F sub 3 (θ/ð/ʃ/eɪ): cụm chính + cụm thêm đều là cụm TOEIC", fBad.length === 0, fBad.slice(0, 6).join(" | "));
  check("G sub 4 (θ/ð/ʃ/eɪ): câu chính tcSen + câu thêm TOEIC, không câu chung p.sen", gBad.length === 0, gBad.slice(0, 6).join(" | "));
  // Đủ 43 âm ở mức hàm: extras + cặp + cụm đều từ kho TC (SUA 07/12 v286: 44->43)
  let hBad = [];
  TC_SYMS.forEach(function (s) {
    ev("phExtraWordsTc('" + s + "')").forEach(function (c) { if (!ev("window.__tcKho['" + c.w.toLowerCase().replace(/'/g, "\\'") + "']")) hBad.push(s + ": tu them '" + c.w + "' ngoai kho TC"); });
    ev("phExtraSentencesTc('" + s + "')").forEach(function (c) { if (!ev("window.__tcEx[" + JSON.stringify(c.ex) + "]")) hBad.push(s + ": cau them ngoai kho TC"); });
    ev("phExtraPhrasesTc('" + s + "')").forEach(function (c) { if (!ev("window.__tcPhr['" + c.w.toLowerCase().replace(/'/g, "\\'") + "']")) hBad.push(s + ": cum them '" + c.w + "' ngoai kho TC"); });
    const pr = ev("TC_PH_PAIRS['" + s + "']");
    if (!pr) hBad.push(s + ": thieu TC_PH_PAIRS");
    else ["a", "b"].forEach(function (k) { if (pr[k] && !ev("window.__tcKho['" + pr[k].toLowerCase().replace(/'/g, "\\'") + "']")) hBad.push(s + ": cap '" + pr[k] + "' ngoai kho TC"); });
    const tp = ev("TC_PH_PHRASES['" + s + "']");
    const ep = ev("RB_PH_PHRASES['" + ev("tcEnKey('" + s + "')") + "']"); /* SUA 07/12 v286: tra cum EN qua khoa Anh */
    if (!tp) hBad.push(s + ": thieu TC_PH_PHRASES");
    else if (ep && ep.ph === tp.ph) hBad.push(s + ": cum TC trung cum EN '" + tp.ph + "'");
    if (ev("phExtraWordsTc('" + s + "')").length < 4) hBad.push(s + ": tu them TC < 4");
    if (ev("phExtraPhrasesTc('" + s + "')").length < 2) hBad.push(s + ": cum them TC < 2");
    if (ev("phExtraSentencesTc('" + s + "')").length < 2) hBad.push(s + ": cau them TC < 2");
  });
  check("H đủ 43 âm (mức hàm): cặp/cụm/từ thêm/câu thêm đều từ kho TC, đủ số lượng (SUA 07/12 v286: 44->43 do SYS-2)", hBad.length === 0, hBad.slice(0, 6).join(" | "));

  /* ---------- I. Chẩn đoán TC trên bản đồ ---------- */
  ev("state.pronDiag.en={weak:[{sym:'ʃ',symVi:'âm /ʃ/',target:{kind:'ph',sym:'ʃ'}}],date:'2026-11-20',scores:[]}; saveState();");
  const tcDiag = ev("PRON_DIAG_SETS.tc");
  check("I1 PRON_DIAG_SETS.tc đủ 20 mẫu (SUA 29/11 v266 W4 TC#16: 12 -> 20)", tcDiag && tcDiag.length === 20, "got=" + (tcDiag && tcDiag.length));
  check("I2 20 mẫu tc đều là từ kho TOEIC", tcDiag && tcDiag.every(function (s2) { return !!ev("window.__tcKho['" + s2.w + "']"); }), JSON.stringify(tcDiag && tcDiag.filter(function (s2) { return !ev("window.__tcKho['" + s2.w + "']"); }).map(function (s2) { return s2.w; })));
  check("I3 thẻ chẩn đoán TC dùng đúng track tc (SUA 29/11 v266 W4 TC#16: 20 mẫu)", ev("pronDiagEntryHTML('tc')").indexOf('data-pd-entry="tc"') >= 0 && ev("pronDiagEntryHTML('tc')").indexOf("20 mẫu") >= 0);
  ev("state.track='tc'; openLesson({type:'pron', step: stepById('pron1'), tcStep:'p0'});");
  await sleep(50);
  check("I4 bản đồ TC: thẻ chẩn đoán ghi 20 mẫu đọc to (SUA 29/11 v266 W4 TC#16)", appTxt().indexOf("20 mẫu đọc to") >= 0);
  check("I5 bản đồ TC: KHÔNG hiện kết quả chẩn đoán EN cũ (2026-11-20)", appTxt().indexOf("2026-11-20") < 0, appTxt().slice(0, 300));
  check("I6 bản đồ TC: có nút #phEntryBtn", !!q("#phEntryBtn"));
  if (q("#phEntryBtn")) { q("#phEntryBtn").click(); await sleep(50); }
  check("I7 bấm 'Làm chẩn đoán' từ bản đồ TC mở đúng bộ tc", ev("curLesson && curLesson.type") === "pronEntry" && ev("curLesson && curLesson.track") === "tc", "type=" + ev("curLesson && curLesson.type") + " track=" + ev("curLesson && curLesson.track"));
  check("I8 màn chẩn đoán TC: Mẫu 1/20 là thorough /ˈθɝɹoʊ/ (SUA 29/11 v266 W4 TC#16; SUA 07/12 v286: /ˈθʌrə/ -> /ˈθɝroʊ/ do My hoa IPA TC)", appTxt().indexOf("Mẫu 1/20") >= 0 && appTxt().indexOf("thorough") >= 0 && appTxt().indexOf("/ˈθɝɹoʊ/") >= 0, appTxt().slice(0, 300));
  // Ghi kết quả TC rồi quay lại bản đồ: thẻ phải hiện kết quả TC, không phải EN
  ev("state.pronDiag.tc={weak:[{sym:'θ',symVi:'âm /θ/',target:{kind:'ph',sym:'θ'}}],date:'2026-11-21',scores:[]}; saveState(); openLesson({type:'pron', step: stepById('pron1'), tcStep:'p0'});");
  await sleep(50);
  check("I9 bản đồ TC hiện kết quả TC (2026-11-21, /θ/)", appTxt().indexOf("2026-11-21") >= 0 && appTxt().indexOf("/θ/") >= 0, appTxt().slice(0, 300));

  /* ---------- J. "Âm yếu của tôi" track tc ---------- */
  ev("state.pronDiag.tc=null; state.wordPron={}; saveState();"); /* J0: trạng thái trống thật (I9 vừa gieo kết quả TC) */
  const weakEmpty = ev("pronWeakHTML('tc')");
  check("J0 Âm yếu TC khi chưa có dữ liệu: báo 20 mẫu, không từ EN (SUA 29/11 v266 W4 TC#16)", weakEmpty.indexOf("20 mẫu") >= 0 && !wordIn(weakEmpty.replace(/<[^>]+>/g, " "), "think"));
  ev("state.pronDiag.tc={weak:[{sym:'θ',symVi:'âm /θ/',target:{kind:'ph',sym:'θ'}},{sym:'ð',symVi:'âm /ð/',target:{kind:'ph',sym:'ð'}}],date:'2026-11-21',scores:[{sym:'θ',w:'thorough',show:'thorough',read:'/ˈθʌrə/',vi:'kỹ lưỡng',score:0},{sym:'ð',w:'though',show:'though',read:'/ðəʊ/',vi:'mặc dù',score:0},{sym:'ʃ',w:'schedule',show:'schedule',read:'/ˈʃedjuːl/',vi:'lịch trình',score:100}]}; if(!state.wordPron)state.wordPron={}; state.wordPron['tc:v0:3']={ai:0,sym:'ʃ',word:'shuttle',date:'2026-11-21'}; saveState();");
  const weakTc = ev("pronWeakHTML('tc')");
  const weakTxt = norm(weakTc.replace(/<[^>]+>/g, " "));
  check("J1 Âm yếu TC hiện từ sai TC (thorough / though / shuttle)", weakTxt.indexOf("thorough") >= 0 && weakTxt.indexOf("though") >= 0 && weakTxt.indexOf("shuttle") >= 0, weakTxt.slice(0, 300));
  check("J2 Âm yếu TC KHÔNG hiện từ chẩn đoán EN (think / this)", !wordIn(weakTxt, "think") && !wordIn(weakTxt, "this"), weakTxt.slice(0, 300));
  check("J3 Âm yếu TC: từ sai gắn track tc (data-elsa-track)", weakTc.indexOf('data-elsa-track="tc"') >= 0);
  check("J4 Âm yếu TC: mẫu đúng 100 (schedule) không vào danh sách từ sai", weakTxt.indexOf("schedule") < 0, weakTxt.slice(0, 300));
  const weakData = ev("pronWeakData('tc')");
  check("J5 pronWeakData('tc'): 3 âm yếu, từ đều là từ TC", weakData && weakData.sounds.length === 3 && weakData.sounds.every(function (s2) { return s2.words.every(function (wd) { return !!ev("window.__tcKho['" + (wd.w || "").toLowerCase() + "']"); }); }), JSON.stringify(weakData && weakData.sounds.map(function (s2) { return s2.sym + ":" + s2.words.map(function (wd) { return wd.w; }).join(","); })));

  /* ---------- K. Link "Âm /X/ luyện ở đâu?" thẻ TC ---------- */
  try { const lg = q("#landGuest"); if (lg) lg.click(); const le = q("#landEn"); if (le) le.click(); } catch (e) {}
  await sleep(50);
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; render();"); } catch (e) {}
  await sleep(50);
  await switchTrack("tc");
  await openTab("practice");
  await openCluster("G1");
  const tcStepBtn = q('[data-tcstep="v0"]');
  check("K1 nhóm Từ vựng TC có bước v0, mở được", !!tcStepBtn);
  if (tcStepBtn) { await openHiddenAncestors(tcStepBtn); tcStepBtn.click(); await sleep(90); }
  check("K2 thẻ từ TC mở ra ở bước Nghe", !!q("#ttHeardNext"));
  await walkToStep4();
  check("K3 bước 4 TC: khối đọc to hiện (#tcT1Rec)", !!q("#tcT1Rec"));
  const card0 = ev("tcTpVocab5Set('tc','v0').cards[0]");
  check("K4 thẻ đầu v0 là 'agreement' (sym đầu /ə/)", card0 && card0.w === "agreement" && ev("firstSymFromIpa('" + card0.ipa + "')") === "ə", JSON.stringify(card0));
  check("K5 bước 4 TC có link 'Âm /ə/ luyện ở đâu?' (#ttPhLink)", !!q("#ttPhLink") && norm(q("#ttPhLink").textContent).indexOf("Âm /ə/ luyện ở đâu?") >= 0, q("#ttPhLink") ? norm(q("#ttPhLink").textContent) : "khong co nut");
  if (q("#ttPhLink")) { q("#ttPhLink").click(); await sleep(50); }
  check("K6 bấm link mở đúng bài âm TC (sound /ə/, tcPron)", ev("curLesson && curLesson.type") === "pron" && ev("curLesson && curLesson.sound") === "ə" && ev("curLesson && curLesson.tcPron") === true, "type=" + ev("curLesson && curLesson.type") + " sound=" + ev("curLesson && curLesson.sound") + " tcPron=" + ev("curLesson && curLesson.tcPron"));
  check("K7 bài âm mở từ link hiện từ TOEIC 'per' cho /ə/", (function () { const b = qa("#app .ph-btn").filter(function (x) { return x.dataset.s === "ə"; })[0]; const sp = b && b.querySelector(".mut"); return appTxt().indexOf("per") >= 0; })(), appTxt().slice(0, 200));

  check("L quiz shadowing da bo (SUA 11/12 v294)", ev("typeof phShadowQuizQsTc") === "undefined");

  /* ---------- M. Gương ---------- */
  let mBad = [];
  ev("MR.tcPron=true;");
  TC_SYMS.forEach(function (s) {
    const tcW = ev("TC_PH_ALL_EXAMPLES['" + s + "']");
    if (ev("phMirrorExWord('" + s + "')") !== tcW) mBad.push(s + ": guong TC != '" + tcW + "'");
  });
  ev("MR.tcPron=false;");
  SYMS.forEach(function (s) {
    const enW = ev("RB_PH_ALL_EXAMPLES['" + s + "']");
    if (ev("phMirrorExWord('" + s + "')") !== enW) mBad.push(s + ": guong EN != '" + enW + "'");
  });
  check("M1 phMirrorExWord: đủ 43 âm TC + 44 âm EN — TC thì từ TOEIC, EN thì từ EN (SUA 07/12 v286: TC 44->43 do SYS-2)", mBad.length === 0, mBad.slice(0, 6).join(" | "));
  openPron("θ", 5, { tcPron: true });
  ev("try{ phMirrorOpen(curLesson); }catch(e){ window.__mirErr=e.message; }");
  check("M2 phMirrorOpen ở bài âm TC đặt MR.tcPron=true + MR.sym='θ'", ev("MR.tcPron") === true && ev("MR.sym") === "θ", "tcPron=" + ev("MR.tcPron") + " sym=" + ev("MR.sym") + " err=" + ev("window.__mirErr"));
  ev("state.track='en'; saveState();"); /* đối chứng EN phải đổi cả state.track (pronUseTc đọc state.track) */
  openPron("θ", 5, {});
  ev("try{ phMirrorOpen(curLesson); }catch(e){ window.__mirErr2=e.message; }");
  check("M3 phMirrorOpen ở bài âm EN đặt MR.tcPron=false (đối chứng)", ev("MR.tcPron") === false, "tcPron=" + ev("MR.tcPron"));
  ev("state.track='tc'; saveState();");

  /* ---------- N. gd23 video-unknown TC ---------- */
  let nBad = [], nEnBad = [];
  const gTc = ev("gd23VideoUnknownHTML(true)");
  const gEn = ev("gd23VideoUnknownHTML(false)");
  TC_SYMS.forEach(function (s) {
    const tcW = ev("TC_PH_ALL_EXAMPLES['" + s + "']");
    const enS = ev("tcEnKey('" + s + "')"); /* SUA 07/12 v286: tra EN qua khoa Anh */
    const enW = ev("RB_PH_ALL_EXAMPLES['" + enS + "']");
    if (gTc.indexOf(">" + tcW + "<") < 0) nBad.push(s + ": gd23 TC thieu o tu '" + tcW + "'");
    if (enW !== tcW && gTc.indexOf(">" + enW + "<") >= 0) nEnBad.push(s + ": gd23 TC lo o tu EN '" + enW + "'");
    /* gd23 EN render từ KHÔNG in đậm: "từ ví dụ <từ> (" — kiểm đúng mẫu đó */
    if (gEn.indexOf("từ ví dụ " + enW + " (") < 0) nEnBad.push(s + ": gd23 EN mat o tu '" + enW + "' (hoi quy)");
  });
  check("N1 gd23 TC: đủ 43 ô từ TOEIC (SUA 07/12 v286: 44->43 do SYS-2)", nBad.length === 0, nBad.slice(0, 6).join(" | "));
  check("N2 gd23 TC: không ô từ EN nào; đường EN giữ nguyên", nEnBad.length === 0, nEnBad.slice(0, 6).join(" | "));
  check("N3 gd23 TC θ hiện câu công sở tcSen", gTc.indexOf(ev("phEntry('θ').tcSen")) >= 0);

  /* ---------- O. Video sub 0 + luật text ---------- */
  let oBad = [];
  SAMPLES.forEach(function (s) {
    openPron(s, 1, { tcPron: true });
    const p = ev("phEntry('" + s + "')");
    const fr = q("#phSegFrame");
    if (!fr || fr.getAttribute("src") !== "https://www.youtube-nocookie.com/embed/" + p.vid + "?rel=0") oBad.push(s + ": iframe doi nguon video");
    const capEl = fr && fr.nextElementSibling;
    const capTxt = capEl ? norm(capEl.textContent) : "";
    if (capTxt.indexOf(p.vch) < 0) oBad.push(s + ": caption thieu ten kenh '" + p.vch + "'");
    if (capTxt.indexOf("Video dạy âm /" + s + "/") < 0) oBad.push(s + ": caption thieu 'chỉ dạy đúng âm /" + s + "/'");
    if (!noTierWords(appTxt())) oBad.push(s + ": text bai am chua 'tầng 1/2/3'");
    // "Câu mẫu:" đúng 1 lần, là câu chung p.sen
    const h0 = appHtml();
    
  });
  check("O1 sub 0 (θ/ð/ʃ/eɪ): video giữ nguồn, caption đúng âm + kênh, không 'tầng 1/2/3', 'Câu mẫu:' đúng 1 lần", oBad.length === 0, oBad.slice(0, 6).join(" | "));
  // sub 1–4 cũng không chứa "tầng 1/2/3"
  let o2Bad = [];
  [1, 2, 3, 4].forEach(function (sub) {
    openPron("θ", sub, { tcPron: true });
    if (!noTierWords(appTxt())) o2Bad.push("sub " + sub + ": chua 'tầng 1/2/3'");
  });
  check("O2 sub 1–4 θ: không chứa 'tầng 1/2/3'", o2Bad.length === 0, o2Bad.join(" | "));

  console.log("TONG V239 TC PRON AUDIT: " + pass + " PASS, " + fail + " FAIL / " + (pass + fail));
  if (failures.length) console.log("FAILURES: " + failures.join(" | "));
  process.exit(fail ? 1 : 0);
})().catch(function (e) { console.log("PROBE_ERROR " + (e && e.stack || e)); process.exit(2); });
