/* Probe v118b — the tu vung: MOI BUOC MOT TRONG TAM + BO NHAN (duong nguoi dung that).
   Moi track: vao Luyen tap -> mo nhom G1 (bam summary that) -> mo bo tu
   (bam nut bo that) -> di het 5 buoc bang nut that + tra loi dung.
   Chuan v118b (Bui 06:10 + 06:12 + 06:16):
   - KHONG con dong nhan "Kieu X/5" / "Buoc nay nho" o CA 5 buoc, CA 4 track.
   - Buoc 1 (nghe + cau that): tu to + IPA/nghia + cau vi du hien day du.
   - Buoc 2 (CHI NGHIA): tu thu nho 28px lam de bai (step2word), AN IPA +
     cau vi du + dong hoi lap tu; dap an NGHIA to 22px dam (vk-step2).
   - Buoc 3 (CHI DIEN VAO NGU CANH): tu an thanh "···", AN cau vi du + IPA
     o dau the; chi con dong hoi (cau ngu canh / nghia lam de bai) + lua chon.
   - Buoc 4 (CHI PHAT AM): tu to lai + IPA/pinyin + nut phat am/ghi am.
   - Buoc 5 (go tu): tu an "···", o go hien, go dung thi hien nut Xong the.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v118b_step2_focus.js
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
w.SpeechRecognition = class {
  constructor() { w.__srInstance = this; this.onresult = null; this.onerror = null; }
  start() { const self = this; setTimeout(() => { if (w.__srErr) { if (self.onerror) self.onerror({ error: w.__srErr }); return; } if (self.onresult) self.onresult({ results: [[{ transcript: w.__srTx || "" }]] }); }, 10); }
  stop() {}
};
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
let evalErr = "";
w.eval("window.PRON_TARGETS={};window.PRON_VOCAB_TARGETS_EN={};window.PRON_VOCAB_TARGETS_TC={};window.PRON_VOCAB_TARGETS_ZH={};window.PRON_VOCAB_TARGETS_TP={};"); /* SUA 11/12 v293: buoc 4/SRS/am yeu di PronScore nap luoi file vocab+targets (jsdom khong tai script ngoai -> treo 60s); preset map rong de ep duong fallback SR cu, giu nguyen y do kiem verdict SR (duong PronScore da pin test_v293_vocab/contrast) */
try { w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n;window.__TEST_CONTENT = CONTENT;"); }
catch (e) { evalErr = e.message; }
console.log("EVAL_OK=" + (evalErr === "") + (evalErr ? " ERR=" + evalErr : ""));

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
function fsOf(el) { try { return parseFloat(w.getComputedStyle(el).fontSize) || 0; } catch (e) { return 0; } }
function ev(x) { return w.eval(x); }
function noClosedAncestor(el) {
  if (!el) return false;
  var n = el;
  while (n) { if (n.tagName === "DETAILS" && !n.open) return false; n = n.parentElement; }
  return true;
}
function stripTone(s) { return String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
function choiceAttr(t) { return t === "en" ? "vkchoice" : t === "zh" ? "zhchoice" : "ttchoice"; }
function nextBtnId(t) { return t === "en" ? "vocabChoiceNext" : t === "zh" ? "zhChoiceNext" : "ttChoiceNext"; }
function heardBtnId(t) { return t === "en" ? "vocabHeardNext" : t === "zh" ? "zhHeardNext" : "ttHeardNext"; }
function wordSel(t) { return t === "zh" ? "#zhCardHan" : "#cardBig"; }
function bodySel(t) { return t === "zh" ? "#zhMeaningBody" : "#vocabMeaningBody"; }
function typeInpId(t) { return t === "en" ? "#vocabTypeInp" : t === "zh" ? "#zhTypeInp" : "#ttTypeInp"; }
function typeCheckId(t) { return t === "en" ? "#vocabTypeCheck" : t === "zh" ? "#zhTypeCheck" : "#ttTypeCheck"; }
function finishId(t) { return t === "en" ? "#vocabMultiFinish" : t === "zh" ? "#zhMultiFinish" : "#ttMultiFinish"; }

async function openVocabCard(t) {
  const sw = d.querySelector('[data-track-switch="' + t + '"]');
  if (sw) sw.click();
  await sleep(80);
  const tab = d.querySelector('[data-tab="practice"]');
  if (tab) tab.click();
  await sleep(80);
  const g1 = app.querySelector('[data-g6="G1"]');
  if (!g1) return null;
  if (!g1.open) { const sm = g1.querySelector(":scope > summary"); if (sm) sm.click(); await sleep(60); }
  if (t === "en") {
    const vg = d.querySelector("#practiceGrpVocab");
    if (vg && !vg.open) { const vsm = vg.querySelector(":scope > summary"); if (vsm) vsm.click(); await sleep(60); }
  }
  let btn = null, stepId = null;
  if (t === "en") btn = app.querySelector("#practiceGrpVocab [data-vocabset]") || app.querySelector("[data-vocabset]");
  else if (t === "zh") btn = app.querySelector('[data-zhset]');
  else if (t === "tc") { btn = app.querySelector('[data-tcstep^="v"]'); stepId = btn && btn.getAttribute("data-tcstep"); }
  else { btn = app.querySelector('[data-tpstep^="v"]'); stepId = btn && btn.getAttribute("data-tpstep"); }
  if (!btn) return null;
  let n = btn.parentElement;
  while (n) {
    if (n.tagName === "DETAILS" && !n.open) { const sm = n.querySelector(":scope > summary"); if (sm) { sm.click(); await sleep(40); } }
    n = n.parentElement;
  }
  if (!noClosedAncestor(btn)) return "hidden";
  btn.click();
  await sleep(80);
  return { btn: btn, stepId: stepId };
}

async function passChoiceStep(t) {
  const attr = choiceAttr(t), nb = nextBtnId(t);
  for (let i = 0; i < 6; i++) {
    if (d.querySelector("#" + nb)) return true;
    const btns = qa("[data-" + attr + "]");
    if (!btns.length) return false;
    btns[i % btns.length].click();
    await sleep(60);
  }
  return !!d.querySelector("#" + nb);
}

function cardData(t, stepId) {
  if (t === "en") {
    const si = ev("curLesson.setIdx");
    return { word: ev("__TEST_CONTENT.vocab[" + si + "].cards[0].w"), vi: ev("__TEST_CONTENT.vocab[" + si + "].cards[0].vi"), pron: ev("__TEST_CONTENT.vocab[" + si + "].cards[0].ipa"), ex: ev("__TEST_CONTENT.vocab[" + si + "].cards[0].ex") };
  }
  if (t === "zh") {
    return { word: ev("zhSetByKey(curLesson.setKey).set.cards[0].han"), vi: ev("zhSetByKey(curLesson.setKey).set.cards[0].vi"), pron: ev("zhSetByKey(curLesson.setKey).set.cards[0].pinyin"), ex: ev("zhSetByKey(curLesson.setKey).set.cards[0].ex") };
  }
  const tt = t === "tc" ? "tc" : "tp";
  const pronField = tt === "tc" ? "ipa" : "r";
  return { word: ev("tcTpVocab5Set('" + tt + "','" + stepId + "').cards[0].w"), vi: ev("tcTpVocab5Set('" + tt + "','" + stepId + "').cards[0].vi"), pron: ev("tcTpVocab5Set('" + tt + "','" + stepId + "').cards[0]." + pronField), ex: ev("tcTpVocab5Set('" + tt + "','" + stepId + "').cards[0].ex") };
}

function noLabels(t) {
  const card = app.querySelector(".vocab-card");
  const txt = norm(card ? card.textContent : "");
  return txt.indexOf("Kiểu ") < 0 && txt.indexOf("Bước này nhớ:") < 0;
}

(async function () {
  try { const lg = d.querySelector("#landGuest"); if (lg) lg.click(); const le = d.querySelector("#landEn"); if (le) le.click(); } catch (e) {}
  await sleep(50);
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; render();"); } catch (e) { console.log("LAND_ERR " + e.message); }
  await sleep(50);

  check("C0 sw.js CACHE_VERSION la ielts-cache-v333; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.indexOf('"ielts-cache-v359"') >= 0);

  for (const t of ["en", "zh", "tc", "tp"]) {
    const opened = await openVocabCard(t);
    check(t + ": mo duoc the tu bang nut bo that trong G1", !!opened && opened !== "hidden", String(opened && opened.btn ? norm(opened.btn.textContent).slice(0, 60) : opened));
    if (!opened || opened === "hidden") continue;
    const cd = cardData(t, opened.stepId);
    const card = app.querySelector(".vocab-card");

    // ---- Buoc 1: nghe + cau that, day du ----
    let wordEl = q(wordSel(t), app);
    check(t + ": buoc 1 KHONG con nhan 'Kieu X/5' / 'Buoc nay nho'", noLabels(t));
    check(t + ": buoc 1 tu to nhat the (>=56px)", !!wordEl && fsOf(wordEl) >= 56, "fs=" + (wordEl && fsOf(wordEl)));
    check(t + ": buoc 1 tu hien dung (" + cd.word + ")", !!wordEl && norm(wordEl.textContent) === cd.word);
    const focusEl = q(".vocab-focus-line");
    const bodyEl1 = q(bodySel(t));
    if (t === "zh") {
      check(t + ": buoc 1 pinyin + nghia hien (de bai day du)", norm(q(".vocab-card").textContent).indexOf(cd.pron) >= 0 && norm(q(".vocab-card").textContent).indexOf(cd.vi) >= 0, "pron=" + cd.pron + " vi=" + cd.vi);
    } else if (t === "en") {
      check(t + ": buoc 1 dong trong tam co IPA + nghia", !!focusEl && norm(focusEl.textContent).indexOf(cd.vi) >= 0, norm(focusEl && focusEl.textContent).slice(0, 80));
    } else {
      check(t + ": buoc 1 dong trong tam co phien am", !!focusEl && norm(focusEl.textContent).indexOf(cd.pron) >= 0, norm(focusEl && focusEl.textContent).slice(0, 80));
      check(t + ": buoc 1 nghia hien trong than the", !!bodyEl1 && norm(bodyEl1.textContent).indexOf(cd.vi) >= 0, "vi=" + cd.vi);
    }
    check(t + ": buoc 1 cau vi du hien trong than the", !!bodyEl1 && qa("p", bodyEl1).length > 0, "body=" + norm(bodyEl1 && bodyEl1.textContent).slice(0, 80));

    // ---- Buoc 2: CHI NGHIA ----
    const hn = q("#" + heardBtnId(t));
    if (hn) { hn.click(); await sleep(60); }
    wordEl = q(wordSel(t), app);
    check(t + ": buoc 2 KHONG con nhan 'Kieu X/5' / 'Buoc nay nho'", noLabels(t));
    check(t + ": buoc 2 tu thu nho 28px (step2word, lam de bai)", !!wordEl && wordEl.className.indexOf("step2word") >= 0 && fsOf(wordEl) === 28, "fs=" + (wordEl && fsOf(wordEl)) + " cls=" + (wordEl && wordEl.className));
    check(t + ": buoc 2 tu VAN hien (khong '···')", !!wordEl && norm(wordEl.textContent) === cd.word);
    check(t + ": buoc 2 KHONG con dong hoi 20px lap tu", !q(".vocab-card p[style*='font-size:20px']"));
    const bodyEl2 = q(bodySel(t));
    check(t + ": buoc 2 than the rong (AN cau vi du + nghia)", !bodyEl2 || qa("p", bodyEl2).length === 0);
    if (t !== "zh") check(t + ": buoc 2 KHONG con dong trong tam (AN IPA/nghia)", !q(".vocab-focus-line"));
    else check(t + ": buoc 2 pinyin AN (phat am la viec buoc 4)", norm(q(".vocab-card").textContent).indexOf(cd.pron) < 0, "pron=" + cd.pron);
    const ansRow = q(".vocab-card .vk-choice-big");
    const imgBtns = qa("[data-" + choiceAttr(t) + "] img");
    if (imgBtns.length === 4) {
      check(t + ": buoc 2 kind hinh: du 4 nut anh", imgBtns.length === 4);
    } else {
      const txtBtns = qa("[data-" + choiceAttr(t) + "]");
      check(t + ": buoc 2 du 4 lua chon nghia, dap an dung la nghia", txtBtns.length === 4 && txtBtns.some(function (b) { return norm(b.textContent) === cd.vi; }), "vi=" + cd.vi + " n=" + txtBtns.length);
      check(t + ": buoc 2 dap an nghia to 22px dam (vk-step2)", !!ansRow && ansRow.className.indexOf("vk-step2") >= 0 && txtBtns.length > 0 && txtBtns.every(function (b) { return fsOf(b) === 22; }), "fs=" + txtBtns.map(fsOf).join(","));
    }
    check(t + ": buoc 2 hang lua chon co class vk-step2", !!ansRow && ansRow.className.indexOf("vk-step2") >= 0);
    const ok1 = await passChoiceStep(t);
    check(t + ": buoc 2 tra loi duoc, hien nut sang buoc", ok1);
    if (ok1) { const nb1 = q("#" + nextBtnId(t)); if (nb1) nb1.click(); await sleep(60); }

    // ---- Buoc 3: CHI DIEN VAO NGU CANH ----
    wordEl = q(wordSel(t), app);
    check(t + ": buoc 3 KHONG con nhan 'Kieu X/5' / 'Buoc nay nho'", noLabels(t));
    check(t + ": buoc 3 tu an thanh '···' (dap an khong bay san)", !!wordEl && norm(wordEl.textContent) === "···", "big=" + (wordEl && norm(wordEl.textContent)));
    const bodyEl3 = q(bodySel(t));
    check(t + ": buoc 3 than the rong (AN cau vi du + nghia o dau the)", !bodyEl3 || qa("p", bodyEl3).length === 0);
    if (t !== "zh") check(t + ": buoc 3 KHONG con dong trong tam (AN IPA/nghia)", !q(".vocab-focus-line"));
    else check(t + ": buoc 3 pinyin AN", norm(q(".vocab-card").textContent).indexOf(cd.pron) < 0);
    const q20 = q(".vocab-card p[style*='font-size:20px']");
    const q20t = q20 ? norm(q20.textContent) : "";
    check(t + ": buoc 3 dong hoi VAN hien (cau ngu canh / nghia lam de bai)", !!q20, q20t.slice(0, 80));
    check(t + ": buoc 3 dong hoi mang dung de bai (fill: '___' / vi2w: nghia)", q20t.indexOf("___") >= 0 || q20t.indexOf(cd.vi) >= 0, q20t.slice(0, 80));
    check(t + ": buoc 3 dong hoi KHONG lo dap an (khong chua tu/char goc)", q20t.indexOf(cd.word) < 0, q20t.slice(0, 80));
    const ok2 = await passChoiceStep(t);
    check(t + ": buoc 3 tra loi duoc, hien nut sang buoc", ok2);
    if (ok2) { const nb2 = q("#" + nextBtnId(t)); if (nb2) nb2.click(); await sleep(60); }

    // ---- Buoc 4: CHI PHAT AM ----
    wordEl = q(wordSel(t), app);
    check(t + ": buoc 4 KHONG con nhan 'Kieu X/5' / 'Buoc nay nho'", noLabels(t));
    check(t + ": buoc 4 tu to lai (>=56px)", !!wordEl && fsOf(wordEl) >= 56, "fs=" + (wordEl && fsOf(wordEl)));
    if (t === "zh") {
      check(t + ": buoc 4 pinyin hien lai", norm(q(".vocab-card").textContent).indexOf(cd.pron) >= 0);
      check(t + ": buoc 4 co nut doc to #zhT1Rec (SUA 11/12 v294)", !!q("#zhT1Rec"));
    } else if (t === "en") {
      check(t + ": buoc 4 dong trong tam co IPA", !!q(".vocab-focus-line") && norm(q(".vocab-focus-line").textContent).length > 0);
      check(t + ": buoc 4 nut Doc to noi bat (btn-primary)", !!q("#enT1Rec.btn-primary"));
    } else if (t === "tc") {
      check(t + ": buoc 4 dong trong tam co phien am", !!q(".vocab-focus-line") && norm(q(".vocab-focus-line").textContent).length > 0);
      check(t + ": buoc 4 co nut doc to #tcT1Rec, KHONG guong (SUA 11/12 v294)", !!q("#tcT1Rec") && !q("#ttPronBtn"));
    } else {
      check(t + ": buoc 4 dong trong tam co phien am", !!q(".vocab-focus-line") && norm(q(".vocab-focus-line").textContent).length > 0);
      check(t + ": buoc 4 nut Doc to noi bat (btn-primary)", !!q("#ttT1Rec.btn-primary"));
    }
    // Mo phong cham buoc 4 -> sang buoc 5.
    if (t === "en") {
      /* v124: tang 1 doc sai -> mo nut sang buoc go (khong tu sang). */
      w.__srTx = "zzz-sai"; w.__srErr = null;
      clickEl("#enT1Rec"); await sleep(150);
      check(t + ": buoc 4 doc to sai xong co nut sang buoc go", !!q("#vocabPronNext"));
      clickEl("#vocabPronNext"); await sleep(60);
    } else if (t === "zh") {
      w.__srTx = "zzz-sai"; w.__srErr = null;
      clickEl("#zhT1Rec"); await sleep(150);
      check(t + ": buoc 4 kiem tra xong co nut sang buoc go", !!q("#zhPronNext"));
      clickEl("#zhPronNext"); await sleep(60);
    } else if (t === "tc") {
      /* v124: tang 1 doc sai -> mo nut sang buoc go (khong tu sang). */
      w.__srTx = "zzz-sai"; w.__srErr = null;
      clickEl("#tcT1Rec"); await sleep(150);
      check(t + ": buoc 4 doc to sai xong co nut sang buoc go", !!q("#ttPronNext"));
      clickEl("#ttPronNext"); await sleep(60);
    } else {
      /* v124b (R1): nhu EN/TC — tang 1 doc sai -> mo nut sang buoc go. */
      w.__srTx = "zzz-sai"; w.__srErr = null;
      clickEl("#ttT1Rec"); await sleep(150);
      check(t + ": buoc 4 doc to sai xong co nut sang buoc go", !!q("#ttPronDone"));
      clickEl("#ttPronDone"); await sleep(80);
    }

    // ---- Buoc 5: go tu ----
    wordEl = q(wordSel(t), app);
    check(t + ": buoc 5 KHONG con nhan 'Kieu X/5' / 'Buoc nay nho'", noLabels(t));
    if (t === "zh") {
      // Thiet ke ZH: chu Han VAN hien lam de bai ("Go pinyin cua chu: X"), chi pinyin + nghia an.
      check(t + ": buoc 5 chu Han van hien lam de bai (khong phai dap an — dap an la pinyin)", !!wordEl && norm(wordEl.textContent) === cd.word, "han=" + (wordEl && norm(wordEl.textContent)));
      check(t + ": buoc 5 pinyin + nghia an", norm(q(".vocab-card").textContent).indexOf(cd.pron) < 0);
    } else {
      check(t + ": buoc 5 tu an thanh '···'", !!wordEl && norm(wordEl.textContent) === "···", "big=" + (wordEl && norm(wordEl.textContent)));
    }
    const inp = q(typeInpId(t));
    check(t + ": buoc 5 co o go", !!inp);
    if (inp) {
      const answer = t === "zh" ? stripTone(cd.pron) : cd.word;
      inp.value = answer;
      clickEl(typeCheckId(t)); await sleep(80);
      check(t + ": buoc 5 go dung thi hien nut Xong the", !!q(finishId(t)), "answer=" + answer);
    }
    // Ve lai Luyen tap cho track sau.
    const tab2 = d.querySelector('[data-tab="practice"]');
    if (tab2) tab2.click();
    await sleep(60);
  }

  console.log("\nV118B_SUMMARY passes=" + passes + " fails=" + fails);
  process.exit(fails ? 1 : 0);

  function clickEl(sel) { const el = d.querySelector(sel); if (el) el.click(); }
})().catch(function (e) { console.log("PROBE_ERR " + (e && e.stack || e)); process.exit(2); });