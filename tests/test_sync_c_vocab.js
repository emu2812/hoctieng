/* Probe dong bo cuc ky C (v2) — luong tu vung 5 buoc (duong nguoi dung).
   Moi track: ve trang chu truoc (de nut chuyen track luon co mat), bam nut
   chuyen track, vao Ban do, bam nut buoc Tu vung dau tien thay duoc, roi di bo
   5 buoc bang cach bam nut that. Ghi: ten 5 buoc, buoc 4 co AI cham hay tu
   xac nhan, buoc 5 go theo he chu nao, hoan thanh duoc the khong.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_sync_c_vocab.js
   tai ~/workspace/ielts-rebuild/ */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const g71Src = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"]
  .map(function (f) { return fs.readFileSync(BASE + "/ielts-rebuild/" + f, "utf8"); });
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
try { w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n" + g71Src.join("\n") + "\n;window.__TEST_CONTENT = CONTENT;"); }
catch (e) { evalErr = e.message; }
console.log("EVAL_OK=" + (evalErr === "") + (evalErr ? " ERR=" + evalErr : ""));

function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function norm(s) { return String(s || "").replace(/\s+/g, " ").trim(); }
let fails = 0, passes = 0;
function check(name, ok, extra) {
  if (ok) { passes++; console.log("PASS " + name + (extra ? " | " + extra : "")); }
  else { fails++; console.log("FAIL " + name + (extra ? " | " + extra : "")); }
}
const d = w.document;
const app = d.querySelector("#app");
function q(s) { return d.querySelector(s); }
function qa(s) { return Array.prototype.slice.call(d.querySelectorAll(s)); }
function ev(x) { return w.eval(x); }
function stepNum() {
  // v118b: khong con nhan 'Kieu X/5' — nhan buoc bang dieu khien dac trung cua tung buoc.
  if (q("#vocabTypeInp") || q("#zhTypeInp") || q("#ttTypeInp")) return 5;
  if (q("#enT1Rec") || q("#tcT1Rec") || q("#zhT1Rec") || q("#ttT1Rec") || q("#ttPronBtn") || q("#ttPronDone")) return 4;
  const big = q("#cardBig") || q("#zhCardHan");
  if (big && big.textContent === "···") return 3;
  if (qa("[data-vkchoice]").length || qa("[data-zhchoice]").length || qa("[data-ttchoice]").length) return 2;
  if (q("#vocabHeardNext") || q("#zhHeardNext") || q("#ttHeardNext")) return 1;
  return null;
}
function stepName() {
  const n = stepNum();
  return n ? ("Bước " + n + "/5") : null;
}
function visibleDetailsAncestor(el) {
  let p = el.parentNode;
  while (p) {
    if (p.tagName === "DETAILS" && !p.open) return false;
    p = p.parentNode;
  }
  return true;
}
function stripTone(s) { return String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
function expandStageFor(el) {
  let p = el.parentNode;
  while (p) {
    if (p.classList && p.classList.contains("stage-body") && p.hasAttribute("hidden")) {
      const row = p.closest(".chapter-row");
      const btn = row ? row.querySelector("[data-stage-node]") : null;
      if (btn) btn.click();
      return true;
    }
    if (p.tagName === "DETAILS" && !p.open) { const sm = p.querySelector("summary"); if (sm) sm.click(); return true; }
    p = p.parentNode;
  }
  return false;
}
async function clickSel(sel) { const el = q(sel); if (!el) return false; el.click(); await sleep(60); return true; }
/* SUA 13/12 v300 N5: Ban do TC/TP gapping cua so xa — nut Tu vung dau tien co the
   nam trong details phan xa [data-lazy-rest] dang gập (visibleDetailsAncestor
   loai no). Mo het phan xa truoc khi tim nut. */
function openFar() {
  var guard = 0, far = d.querySelector("#app [data-lazy-rest]");
  while (far && guard++ < 10) {
    var sm = far.querySelector("summary");
    if (!sm) break;
    sm.click();
    if (far.open && far.hasAttribute("data-lazy-rest")) far.dispatchEvent(new w.Event("toggle"));
    far = d.querySelector("#app [data-lazy-rest]");
  }
}
/* SUA 13/12 v300 N5: chang ke nay render luoi (truoc day mo san ca chang hien tai +
   chang ke) — nut Tu vung dau tien cua TP nam o chang 1 (chang 0 chi co Hangul),
   phai mo het cac chang luoi truoc khi tim nut. */
function expandAllStages() {
  var guard = 0, sec = d.querySelector("#app [data-lazy-stage]");
  while (sec && guard++ < 10) {
    var row = sec.closest(".chapter-row");
    var btn = row ? row.querySelector("[data-stage-node]") : null;
    if (!btn) break;
    btn.click();
    sec = d.querySelector("#app [data-lazy-stage]");
  }
}

(async function () {
  try { const lg = d.querySelector("#landGuest"); if (lg) lg.click(); const le = d.querySelector("#landEn"); if (le) le.click(); } catch (e) {}
  await sleep(50);
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; render();"); } catch (e) { console.log("LAND_ERR " + e.message); }
  await sleep(50);

  const CFG = {
    en: { attr: "vkchoice", heard: "#vocabHeardNext", choiceNext: "#vocabChoiceNext", pronNext: "#vocabPronNext", typeInp: "#vocabTypeInp", typeCheck: "#vocabTypeCheck", finish: "#vocabMultiFinish", typeOk: "#vocabTypeOk", typeWhy: "#vocabTypeWhy" },
    zh: { attr: "zhchoice", heard: "#zhHeardNext", choiceNext: "#zhChoiceNext", pronNext: "#zhPronNext", typeInp: "#zhTypeInp", typeCheck: "#zhTypeCheck", finish: "#zhMultiFinish", typeOk: "#zhTypeOk", typeWhy: "#zhTypeWhy" },
    tc: { attr: "ttchoice", heard: "#ttHeardNext", choiceNext: "#ttChoiceNext", pronNext: "#ttPronNext", typeInp: "#ttTypeInp", typeCheck: "#ttTypeCheck", finish: "#ttMultiFinish", typeOk: "#ttTypeOk", typeWhy: "#ttTypeWhy" },
    tp: { attr: "ttchoice", heard: "#ttHeardNext", choiceNext: "#ttChoiceNext", pronNext: "#ttPronNext", typeInp: "#ttTypeInp", typeCheck: "#ttTypeCheck", finish: "#ttMultiFinish", typeOk: "#ttTypeOk", typeWhy: "#ttTypeWhy" }
  };

  for (const t of ["en", "zh", "tc", "tp"]) {
    const cfg = CFG[t];
    // Ve trang chu truoc de nut chuyen track luon co mat (trong bai hoc khong co).
    const homeTab = d.querySelector('[data-tab="home"]');
    if (homeTab) homeTab.click();
    await sleep(70);
    const sw = d.querySelector('[data-track-switch="' + t + '"]');
    const swOk = !!sw; if (sw) sw.click();
    await sleep(80);
    const trackNow = ev("state.track");
    const tab = d.querySelector('[data-tab="roadmap"]');
    if (tab) tab.click();
    await sleep(80);
    openFar(); /* SUA 13/12 v300 N5: mo phan xa truoc khi tim nut Tu vung */
    expandAllStages(); /* SUA 13/12 v300 N5: mo het chang luoi (nut Tu vung TP dau tien o chang 1) */
    const r = { switched: swOk, trackNow: trackNow, steps: [], step4: {}, step5: {}, finished: false };
    let node = null, nodeStepId = null;
    if (t === "zh") {
      node = qa("#app [data-zhset]").filter(visibleDetailsAncestor)[0] || null;
    } else {
      const sel = t === "en" ? "#app .path-node.step-row[data-step]" : '#app .path-node.step-row[data-' + t + 'step]';
      const rows = qa(sel).filter(function (el) {
        const ty = el.querySelector(".pn-type");
        return ty && /Từ vựng/.test(ty.textContent) && visibleDetailsAncestor(el);
      });
      node = rows[0] || null;
      if (!node) {
        // Dự phòng: lấy nút đầu tiên rồi mở chặng chứa nó (chặng sau có thể đang gập).
        const anyRows = qa(sel).filter(function (el) {
          const ty = el.querySelector(".pn-type");
          return ty && /Từ vựng/.test(ty.textContent);
        });
        if (anyRows[0]) { expandStageFor(anyRows[0]); await sleep(60); node = anyRows[0]; }
      }
      if (node) nodeStepId = node.getAttribute("data-" + t + "step");
    }
    check("c-open-vocab-" + t, !!node && trackNow === t, node ? norm(node.textContent).slice(0, 60) + " track=" + trackNow : "khong tim duoc nut tu vung, track=" + trackNow);
    if (!node) { console.log("SYNC_C_VOCAB " + t + " " + JSON.stringify(r)); continue; }
    node.click();
    await sleep(100);
    /* v166 F0: buoc tu vung EN (classroom) gio la buoc 2 (future) — bam nut hien hop nhay coc, bam "Van hoc buoc nay" moi mo bai. */
    if (q("#nudgeModal") && q("#nudgeModal").style.display === "flex") { const go = q("#nudgeGo"); if (go) { go.click(); await sleep(100); } }
    r.lessonType = ev("curLesson && curLesson.type");
    r.step1num = stepNum();
    r.step1 = stepName();
    check("c-lesson-vocab-" + t, stepNum() === 1, "type=" + r.lessonType + " step1=" + r.step1);

    let cardsExpr = null;
    try {
      if (t === "en") { const si = ev("curLesson.setIdx"); cardsExpr = "__TEST_CONTENT.vocab[" + si + "].cards"; }
      else if (t === "zh") { cardsExpr = "zhSetByKey(curLesson.setKey).set.cards"; }
      else { cardsExpr = "tcTpVocab5Set('" + t + "','" + nodeStepId + "').cards"; }
    } catch (e) { console.log("C_CARDS_ERR " + t + " " + e.message); }
    r.cardsExprOk = !!cardsExpr;

    function answerChoice(step) {
      if (!cardsExpr) return false;
      const a = ev("(function(){return vkStepChoice('" + t + "', " + cardsExpr + "[0], " + cardsExpr + ", 0, " + step + ").a;})()");
      const btn = q('[data-' + cfg.attr + '="' + a + '"]');
      if (!btn) return false;
      btn.click(); return true;
    }

    await clickSel(cfg.heard); await sleep(60);
    r.steps.push(stepNum());
    answerChoice(1); await sleep(60);
    await clickSel(cfg.choiceNext); await sleep(60);
    r.steps.push(stepNum());
    answerChoice(2); await sleep(60);
    await clickSel(cfg.choiceNext); await sleep(80);
    r.steps.push(stepNum());

    const panelTxt = norm(app.textContent);
    r.step4 = {
      num: stepNum(),
      name: stepName(),
      hasBtnPronounce: !!q("#btnPronounce"),
      hasZhMirror: !!q("#zhMirrorBtn"),
      hasTtPronBtn: !!q("#ttPronBtn"),
      hasTtPronRetry: !!q("#ttPronRetry"),
      hasTtPronListen: !!q("#ttPronListen"),
      hasTtPronDone: !!q("#ttPronDone"),
      hasPronNext: !!q(cfg.pronNext),
      hasNoAiText: /chưa có AI chấm/.test(panelTxt),
      hasAiText: /AI chấm/.test(panelTxt),
      snippet: panelTxt.slice(0, 200)
    };
    if (t === "en") {
      /* v124: tang 1 doc dung tu -> mo nut Tiep tuc (khong tu sang). */
      try { w.__srTx = ev(cardsExpr + "[0].w"); w.__srErr = null; } catch (e) {}
      if (q("#enT1Rec")) { q("#enT1Rec").click(); await sleep(150); }
      const m2 = (q("#enT1Res") || { textContent: "" }).textContent || "";
      r.step4.afterGrade = /Máy nghe ra/.test(m2) ? "nghe ra" : (/chưa nghe ra/.test(m2) ? "chưa nghe ra" : null);
    } else if (t === "zh") {
      /* v124: nut guong ZH 3 nac — bam lan 3 (dong, ghi nhan) moi mo nut Tiep tuc. */
      if (q("#zhMirrorBtn")) { q("#zhMirrorBtn").click(); await sleep(300); if (q("#zhMirrorBtn")) q("#zhMirrorBtn").click(); await sleep(2200); if (q("#zhMirrorBtn")) q("#zhMirrorBtn").click(); await sleep(150); }
      r.step4.afterGrade = q("#zhPronNext") ? "co nut Tiep tuc" : null;
    } else if (t === "tp") {
      /* v124b (R1): nhu EN/TC — tang 1 doc dung tu -> mo nut Tiep tuc. */
      try { w.__srTx = ev(cardsExpr + "[0].w"); w.__srErr = null; } catch (e) {}
      if (q("#ttT1Rec")) { q("#ttT1Rec").click(); await sleep(150); }
      if (q("#ttPronDone")) { q("#ttPronDone").click(); await sleep(80); }
    } else if (t === "tc") {
      /* v124: tang 1 doc dung tu -> mo nut Tiep tuc (khong tu sang). */
      try { w.__srTx = ev(cardsExpr + "[0].w"); w.__srErr = null; } catch (e) {}
      if (q("#tcT1Rec")) {
        q("#tcT1Rec").click(); await sleep(150);
        const m2 = (q("#tcT1Res") || { textContent: "" }).textContent || "";
        r.step4.afterGrade = /Máy nghe ra/.test(m2) ? "nghe ra" : (/chưa nghe ra/.test(m2) ? "chưa nghe ra" : null);
        r.step4.autoAdvanced = stepNum();
      }
    }
    await clickSel(cfg.pronNext); await sleep(80);
    r.steps.push(stepNum());

    const inp = q(cfg.typeInp);
    r.step5 = { num: stepNum(), name: stepName(), placeholder: inp ? inp.getAttribute("placeholder") : null, lang: inp ? inp.getAttribute("lang") : null };
    if (inp) {
      inp.value = "zzzqqq";
      await clickSel(cfg.typeCheck); await sleep(60);
      const why = q(cfg.typeWhy) ? norm(q(cfg.typeWhy).textContent) : "";
      r.step5.wrongFeedback = why.slice(0, 120);
      r.step5.wrongShowsAnswer = /Từ đúng|pinyin đúng/.test(why);
      let correct = null;
      try {
        if (t === "en") correct = ev(cardsExpr + "[0].w");
        else if (t === "zh") correct = stripTone(ev(cardsExpr + "[0].pinyin"));
        else correct = ev(cardsExpr + "[0].w");
      } catch (e) { console.log("C_ANS_ERR " + t + " " + e.message); }
      r.step5.correct = correct;
      if (correct) {
        const inp2 = q(cfg.typeInp);
        if (inp2) inp2.value = correct;
        await clickSel(cfg.typeCheck); await sleep(60);
        r.step5.rightOk = !!q(cfg.typeOk);
        r.step5.finishBtn = !!q(cfg.finish);
        if (q(cfg.finish)) { q(cfg.finish).click(); await sleep(80); r.finished = true; r.afterFinish = stepNum(); }
      }
    }
    console.log("SYNC_C_VOCAB " + t + " " + JSON.stringify(r));
    check("c-steps-seq-" + t, JSON.stringify(r.steps) === JSON.stringify([2, 3, 4, 5]), "steps=" + JSON.stringify(r.steps));
    check("c-finish-" + t, r.finished && !!r.step5.rightOk, "finished=" + r.finished + " rightOk=" + r.step5.rightOk);
  }

  console.log("SYNC_C_SUMMARY pass=" + passes + " fail=" + fails);
  process.exit(fails ? 1 : 0);
})().catch(function (e) { console.log("PROBE_ERR " + (e && e.stack || e)); process.exit(2); });
