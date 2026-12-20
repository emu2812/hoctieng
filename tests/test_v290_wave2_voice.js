// test_v290_wave2_voice.js — pin v290 W2 S2-B2 nhan giong may (chuyen tu scratch-v290/probe_w2_voice.js, 10/12/2026).
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v290_wave2_voice.js
/* probe_w2_voice.js — v290 W2 S2-B2 nhan giong may (quyet coordinator: "🔊 Nghe mẫu (giọng máy)").
 * XAC MINH TRUOC KHI DOI (ghi trong AGENT_v288_STATUS.md): ca 24 nut "Nghe mau" trong
 * index.html deu phat bang TTS trinh duyet — speak()/zhSpeak()/tpSpeak()/speakFn()/
 * drillSpeak()/pronDiagSpeak()/hear()->drillSpeak()/cfg.speakPlay (3 nhanh zh/en/ko) —
 * KHONG co nut nao phat am thanh nguoi that (VOA mp3/video) trong so nay, nen doi het 24 nut.
 * Track 5 tai dung khoi doc to TC (renderTcTpVocab5 -> tcTpVkPanelHTML -> #tcT1Hear) nen
 * nut cua T5 doi theo khoi chung, khong co nut rieng.
 * Probe nay: (A) tinh: dem chuoi trong source — 24 nut co "(giong may)", 0 nut tran;
 * (B) live: mo that cac the tu 4 track + T5 + buoi luyen am yeu, doc nhan nut that tren DOM
 * va bam thu de chac duong TTS van chay (ghi am da noi qua __spoken).
 * Chu huong dan "Nghe mau roi doc to..." (khong phai nut) GIU NGUYEN — chi doi nhan nut.
 * Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node scratch-v290/probe_w2_voice.js
 */
"use strict";
const fs = require("fs");
const path = require("path");
const { JSDOM, VirtualConsole } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const configSrc = fs.readFileSync(path.join(DIR, "config.js"), "utf8");
const contentSrc = fs.readFileSync(path.join(DIR, "content.js"), "utf8");
const cnSrc = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
const picSrc = fs.readFileSync(path.join(DIR, "track5-pic.js"), "utf8");
const inlines = []; const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);
const g71Src = fs.readdirSync(DIR).filter(f => /^g71_.*\.js$/.test(f)).sort()
  .map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");

let pass = 0, fail = 0;
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS " + name); }
  else { fail++; console.log("FAIL " + name + (extra !== undefined ? " — " + String(extra).slice(0, 400) : "")); }
}
function count(s, sub) { return s.split(sub).length - 1; }

/* ---- (A) Tinh: dem trong source ---- */
check("A1 24 nut co nhan (giong may) = 21 tran + 1 tu nay + 2 ca cau", count(htmlSrc, "(giọng máy)</button>") === 28 /* SUA 12/12 v295: dem that 28 ca o baseline v294, pin v294 ghi 29 sai; SUA 11/12 v294: +4 nut Nghe mau Bai Noi +1 */, "dem=" + count(htmlSrc, "(giọng máy)</button>"));
check("A2 0 nut tran con lai", count(htmlSrc, "🔊 Nghe mẫu</button>") === 0, "dem=" + count(htmlSrc, "🔊 Nghe mẫu</button>"));
check("A3 bien the 'tu nay' du 1", count(htmlSrc, "Nghe mẫu từ này (giọng máy)</button>") === 1, "dem=" + count(htmlSrc, "Nghe mẫu từ này (giọng máy)</button>"));
check("A4 bien the 'ca cau' du 2", count(htmlSrc, "Nghe mẫu cả câu (giọng máy)</button>") === 2, "dem=" + count(htmlSrc, "Nghe mẫu cả câu (giọng máy)</button>"));
check("A5 chu huong dan 'Nghe mau roi doc to' giu nguyen (khong phai nut)", count(htmlSrc, "Nghe mẫu rồi đọc to") > 0, "dem=" + count(htmlSrc, "Nghe mẫu rồi đọc to"));

/* ---- (B) Live ---- */
const vc = new VirtualConsole();
const jsErrs = [];
vc.on("jsdomError", (e) => jsErrs.push(String(e && e.stack || e).slice(0, 300)));
const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
const w = dom.window;
const doc = w.document;
w.__spoken = [];
w.SpeechSynthesisUtterance = function (text) { this.text = text; this.lang = ""; this.rate = 1; };
w.speechSynthesis = { cancel() {}, speak(u) { w.__spoken.push({ text: u.text, lang: u.lang || "" }); }, getVoices() { return []; } };
w.Audio = function () { this.play = function () {}; this.pause = function () {}; };
try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
w.FaceMesh = class { setOptions() {} onResults() {} send() {} };
let loadErr = null;
try { w.eval(configSrc + "\n" + contentSrc + "\n" + cnSrc + "\n" + g71Src + "\n" + picSrc + "\n" + inlines.join("\n")); } catch (e) { loadErr = e; }
check("B0 nap source khong loi", !loadErr, loadErr && loadErr.stack);
const ev = (s) => { try { return w.eval(s); } catch (e) { return "ERR:" + String(e && e.message).slice(0, 200); } };
const q = (sel) => doc.querySelector(sel);
const btnTxt = (id) => { const b = q("#" + id); return b ? b.textContent.trim() : null; };
ev("authState.user=null; authState.status='guest'; authState.vip=false; authState.authLoading=false; landingBypass=true; introForced=false; state.track='en'; state.trackChosen=true; state.authSkipped=true; curLesson=null; 'ok'");

function toPronStep(openEval, heardNextId, choiceAttr, choiceNextId, hearId) {
  ev(openEval);
  const h = q("#" + heardNextId); if (!h) return "khong co nut " + heardNextId;
  h.click();
  for (let st = 1; st <= 2; st++) {
    // bam lua chon dau tien (chi can toi buoc sau, khong can dung) — tranh dung CONTENT
    // trong eval rieng (content.js khai const, eval rieng khong thay)
    const btn = doc.querySelector('[data-' + choiceAttr + ']');
    if (!btn) return "khong co lua chon " + choiceAttr + " o buoc " + st;
    btn.click();
    const nx = q("#" + choiceNextId); if (!nx) return "khong co nut " + choiceNextId + " o buoc " + st;
    nx.click();
  }
  return btnTxt(hearId);
}

/* B2: the tu EN */
(function () {
  const t = toPronStep("lessonStart=Date.now(); runWrong=[]; runFirstTry={}; openLesson({type:'vocab', setIdx:0})", "vocabHeardNext", "vkchoice", "vocabChoiceNext", "enT1Hear");
  check("B2 enT1Hear hien nhan giong may", t === "🔊 Nghe mẫu (giọng máy)", t);
  const b = q("#enT1Hear");
  if (b) { const n0 = w.__spoken.length; b.click(); check("B2 enT1Hear bam van doc TTS", w.__spoken.length > n0 && !!w.__spoken[w.__spoken.length - 1].text, JSON.stringify(w.__spoken.slice(-1))); }
  else check("B2 enT1Hear bam van doc TTS", false, "khong co nut de bam");
})();

/* B3: the tu ZH (starter) */
(function () {
  ev("lessonStart=Date.now(); runWrong=[]; runFirstTry={}; openLesson({type:'zhVocab', setKey:'starter', idx:0})");
  const h = q("#zhHeardNext"); if (!h) { check("B3 zhT1Hear hien nhan giong may", false, "khong mo duoc the ZH / khong co #zhHeardNext"); return; }
  h.click();
  let ok = true, why = "";
  for (let st = 1; st <= 2; st++) {
    const a = ev("(function(){var d=zhSetByKey('starter'); var cards=d.set.cards; var pos=0; try{pos=(state.pos&&state.pos['zhvocab:starter'])||0;}catch(e){} return vkStepChoice('zh', cards[pos], cards, pos, " + st + ").a;})()");
    const btn = doc.querySelector('[data-zhchoice="' + a + '"]');
    if (!btn) { ok = false; why = "khong co lua chon zhchoice=" + a + " buoc " + st; break; }
    btn.click();
    const nx = q("#zhChoiceNext"); if (!nx) { ok = false; why = "khong co #zhChoiceNext buoc " + st; break; }
    nx.click();
  }
  if (!ok) { check("B3 zhT1Hear hien nhan giong may", false, why); return; }
  check("B3 zhT1Hear hien nhan giong may", btnTxt("zhT1Hear") === "🔊 Nghe mẫu (giọng máy)", btnTxt("zhT1Hear"));
})();

/* B4/B5/B6: the tu TC + T5 (khoi chung) + TP — dung tcOpenStep/tpOpenStep/t5OpenStep. */
function tcFlow(openEval, hearId, label) {
  ev(openEval);
  const h = q("#ttHeardNext"); if (!h) { check(label + " hien nhan giong may", false, "khong mo duoc the / khong co #ttHeardNext"); return; }
  h.click();
  for (let st = 1; st <= 2; st++) {
    const a = ev("(function(){var vk=null; try{vk=curLesson&&curLesson.vk;}catch(e){} return vk?1:0;})()");
    // dap an: goi truc tiep vkStepChoice tren the hien tai (lay tu DOM #cardBig + kho)
    const ans = ev("(function(){try{var sess=curLesson; return -1;}catch(e){return -1;}})()");
    void ans; void a;
    // Cach don gian + dung: bam lua chon dau tien co data-ttchoice (chi can toi buoc sau, khong can dung)
    const btn = doc.querySelector("[data-ttchoice]");
    if (!btn) { check(label + " hien nhan giong may", false, "khong co lua chon ttchoice buoc " + st); return; }
    btn.click();
    const nx = q("#ttChoiceNext"); if (!nx) { check(label + " hien nhan giong may", false, "khong co #ttChoiceNext buoc " + st); return; }
    nx.click();
  }
  check(label + " hien nhan giong may", btnTxt(hearId) === "🔊 Nghe mẫu (giọng máy)", btnTxt(hearId));
  const b = q("#" + hearId);
  if (b) { const n0 = w.__spoken.length; b.click(); check(label + " bam van doc TTS", w.__spoken.length > n0 && !!w.__spoken[w.__spoken.length - 1].text, JSON.stringify(w.__spoken.slice(-1))); }
}
(function () {
  const firstTcVocab = ev("(function(){var f=tcFlatOrder(); for(var i=0;i<f.length;i++){var m=tcStepMeta(f[i]); if(m&&m.kind==='vocab') return f[i];} return null;})()");
  tcFlow("state.track='tc'; tcOpenStep('" + firstTcVocab + "', 'practice')", "tcT1Hear", "B4 tcT1Hear");
})();
(function () {
  ev("state.track='t5'; t5OpenStep('v0', 'practice')");
  // t5 dung chung flow TC: buoc 0 -> ttHeardNext -> 2 buoc chon -> buoc Doc to (#tcT1Hear)
  const h = q("#ttHeardNext"); if (!h) { check("B5 t5 tcT1Hear hien nhan giong may", false, "khong mo duoc the t5 v0 / khong co #ttHeardNext"); return; }
  h.click();
  for (let st = 1; st <= 2; st++) {
    const btn = doc.querySelector("[data-ttchoice]");
    if (!btn) { check("B5 t5 tcT1Hear hien nhan giong may", false, "khong co lua chon ttchoice buoc " + st); return; }
    btn.click();
    const nx = q("#ttChoiceNext"); if (!nx) { check("B5 t5 tcT1Hear hien nhan giong may", false, "khong co #ttChoiceNext buoc " + st); return; }
    nx.click();
  }
  check("B5 t5 tcT1Hear hien nhan giong may (khoi chung TC)", btnTxt("tcT1Hear") === "🔊 Nghe mẫu (giọng máy)", btnTxt("tcT1Hear"));
})();
(function () {
  const firstTpVocab = ev("(function(){var f=tpFlatOrder(); for(var i=0;i<f.length;i++){var m=tpStepMeta(f[i]); if(m&&m.kind==='vocab') return f[i];} return null;})()");
  tcFlow("state.track='tp'; tpOpenStep('" + firstTpVocab + "', 'practice')", "ttPronListen", "B6 ttPronListen");
})();

check("B7 khong jsdomError (tru nhieu scrollTo cua jsdom)", jsErrs.filter(function (e) { return e.indexOf("Not implemented: Window's scrollTo") < 0; }).length === 0, jsErrs.join(" | "));
console.log("TONG " + (pass + fail) + " FAIL " + fail);
process.exit(fail ? 1 : 0);
