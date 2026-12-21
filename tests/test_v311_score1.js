"use strict";
/* v311 SCORE-1 (Linh 06:49 + 06:51 21/12, anh cham "curriculum" 76% tren
   dien thoai that): BO HAN dong liet ke "Da dat:"/"Chua dat:" khoi ghi chu
   cham o ca 4 cho (tom tat am vi / danh sach tu / the am don / danh sach
   chu), chi giu dong sua ngan cho am/tu/chu CHUA DAT; nut "Am ... luyen
   o dau?" tro am CHUA DAT dau tien (EN/TC: am vi; ZH: thanh). TP giu
   nguyen (khong co ban do IPA->jamo) — chuyen v312.
   Chay: NODE_PATH=~/workspace/tools/jsdomtest/node_modules node test_v311_score1.js */
const fs = require("fs"), path = require("path");
const { load, checker } = require(path.join(__dirname, "v294_harness.js"));
const { w, doc, html, loadErr, ev } = load();
const { check, done } = checker();
if (loadErr) { console.log("LOADERR " + loadErr.stack); process.exit(2); }

/* ===== render() + fixture helpers (mau test_v296) ===== */
function render(lang, result, target) {
  return JSON.parse(ev(`(function(){
    var el=document.createElement("div");document.body.appendChild(el);
    var check=PronScore.renderPhonemeResult(el,${JSON.stringify(result)},{lang:${JSON.stringify(lang)},target:${JSON.stringify(target||null)}});
    var phs=[].slice.call(el.querySelectorAll(".pron-ipa .pron-ph"));
    var tmp=document.createElement("div");tmp.innerHTML=el.innerHTML.split("<details")[0];
    return JSON.stringify({passed:check.passed,reasons:check.reasons,
      firstText:tmp.textContent.replace(/\\s+/g," "),
      phones:phs.map(function(b){var cl=b.cloneNode(true);var t=cl.querySelector(".pron-tense");if(t)t.remove();
        return {t:cl.textContent,cls:b.className};}),
      notes:[].slice.call(el.querySelectorAll(".pron-notes li")).map(function(li){return li.textContent;})});
  })()`));
}
const P = (ipa, prob, score) => ({ ipa, prob, score });
const W = (text, prob, phones, extra) => Object.assign({ text, prob, phones }, extra || {});
const R = (total, words, extra) => Object.assign({ scores: { total }, prob: total, words }, extra || {});
const NO_LIST = notes => !notes.some(n => /Đã đạt:|Chưa đạt:/.test(n));
const NO_GENERIC = notes => !notes.some(n => /máy nghe âm này chưa rõ \(độ chắc chắn thấp\)|máy chấm âm này chưa đạt/.test(n));

/* ===== 1. curriculum — cho 1: tom tat am vi ===== */
const CURR_PHONES = ["k", "ɝ", "ɪ", "k", "j", "ə", "l", "ə", "m"];
const currResult = R(.76, [W("curriculum", .76, [
  P("k", .95, 1.8), P("ɝ", .95, 1.8), P("ɪ", .95, 1.8), P("k", .95, 1.8),
  P("j", .05, 0), P("ə", .05, 0),
  P("l", .95, 1.8), P("ə", .95, 1.8), P("m", .95, 1.8)])]);
const currTarget = { words: [{ text: "curriculum", syllables: [{ phones: CURR_PHONES.map(ipa => ({ ipa })), stress: 1 }] }] };
const curr = render("en", currResult, currTarget);
check("curriculum du 9 am dung thu tu", curr.phones.map(p => p.t).join("|") === CURR_PHONES.join("|"), JSON.stringify(curr.phones));
check("curriculum chi /j/ (vi tri 5) va /ə/ (vi tri 6) do, con lai xanh (ke ca /ə/ vi tri 8)",
  /is-bad/.test(curr.phones[4].cls) && /is-bad/.test(curr.phones[5].cls) &&
  curr.phones.filter((p, i) => i !== 4 && i !== 5).every(p => /is-good/.test(p.cls)),
  curr.phones.map(p => p.t + ":" + p.cls).join(" // "));
check("curriculum ghi chu dung 2 dong sua (/j/ + /ə/), khong dong liet ke",
  curr.notes.length === 2 && curr.notes[0].includes("/j/") && curr.notes[1].includes("/ə/") && NO_LIST(curr.notes) && NO_GENERIC(curr.notes),
  curr.notes.join(" | "));
console.log("SAMPLE curriculum notes:", curr.notes.join(" || "));

/* ===== 1b. Nut EN: helper + render the that ===== */
const btn = JSON.parse(ev(`(function(){
  var vk={__vocabPronRes:{result:${JSON.stringify(currResult)},lang:"en"}};
  var vkEmpty={};
  var allGood={__vocabPronRes:{result:${JSON.stringify(R(.9,[W("cat",.9,[P("k",.95,1.8),P("æ",.95,1.8),P("t",.95,1.8)])]))},lang:"en"}};
  var vk2={step:3,pronDone:false,pronAttempted:true,t1:"x",typeDraft:"",
    __vocabPronRes:{result:${JSON.stringify(currResult)},lang:"en"}};
  var c={w:"curriculum",ipa:"kɝˈɪkjələm",vi:"chương trình học",col:"",ex:"",exv:""};
  var h=""; try { h=vkEnPanelHTML(vk2,c,[],0); } catch(e){ return JSON.stringify({err:String(e&&e.message)}); }
  return JSON.stringify({
    helperCurr:firstBadSymFromPronRes(vk,"en"),
    helperEmpty:firstBadSymFromPronRes(vkEmpty,"en"),
    helperAllGood:firstBadSymFromPronRes(allGood,"en"),
    panelLabel:(h.match(/Âm \\/[^/]+\\/ luyện ở đâu/)||[""])[0],
    panelHasBtn:h.indexOf('id="vocabPhLink"')>=0});
})()`));
check("nut EN helper: curriculum -> /j/ (am chua dat dau tien)", btn.helperCurr === "j", String(btn.helperCurr));
check("nut EN helper: chua cham -> \"\" (ham goi giu am dau IPA)", btn.helperEmpty === "", String(btn.helperEmpty));
check("nut EN helper: toan am dat -> \"\" (ham goi giu am dau IPA)", btn.helperAllGood === "", String(btn.helperAllGood));
check("nut EN tren the that: nhan 'Âm /j/ luyện ở đâu?' (khong phai /k/ da dat)",
  btn.panelHasBtn && btn.panelLabel === "Âm /j/ luyện ở đâu", JSON.stringify(btn));

/* ===== 1c. Nut TC: cung helper, lang tc ===== */
const btnTc = JSON.parse(ev(`(function(){
  var res={scores:{total:.7},prob:.7,words:[{text:"test",prob:.7,phones:[{ipa:"t",prob:.95,score:1.8},{ipa:"e",prob:.95,score:1.8},{ipa:"s",prob:.95,score:1.8},{ipa:"t",prob:.05,score:0}]}]};
  return JSON.stringify({s:firstBadSymFromPronRes({__vocabPronRes:{result:res,lang:"tc"}},"tc")});
})()`));
check("nut TC helper: am chua dat dau tien -> /t/ cuoi", btnTc.s === "t", String(btnTc.s));

/* ===== 1d. Nut ZH: thanh chua dat dau tien ===== */
const btnZh = JSON.parse(ev(`(function(){
  var res={scores:{total:.7},prob:.7,words:[{text:"妈妈",syllables:[
    {tone_expected:1,tone_heard:1,tone_prob:.9},
    {tone_expected:1,tone_heard:3,tone_prob:.01}]}]};
  return JSON.stringify({
    bad:firstBadToneNameFromPronRes({__vocabPronRes:{result:res,lang:"zh"}}),
    empty:firstBadToneNameFromPronRes({})});
})()`));
check("nut ZH helper: thanh chua dat dau tien -> 'thanh 1' (thanh can hoc, khong phai thanh nghe duoc)",
  btnZh.bad === "thanh 1", String(btnZh.bad));
check("nut ZH helper: chua cham -> \"\" (ham goi giu thanh am tiet dau)", btnZh.empty === "", String(btnZh.empty));

/* ===== 2. Danh sach tu — cho 2: pronWordChipsHTML ===== */
const ai = JSON.parse(ev(`(function(){
  var chips=pronWordChipsHTML([{word:"think",ok:false},{word:"cat",ok:true}],
    [{word:"think",sound:"θ",heard:"sink"}],{words:[{word:"think",ok:false},{word:"cat",ok:true}],issues:[{word:"think",sound:"θ",heard:"sink"}],transcript:"sink cat",score:70},"en");
  var verdict=elsaSoundVerdictHTML("t","write",{words:[{word:"write",ok:false}],issues:[{word:"write",sound:"t",heard:"wry"}],transcript:"wry",score:50},false);
  var verdictOk=elsaSoundVerdictHTML("t","write",{words:[{word:"write",ok:true}],issues:[],transcript:"write",score:95},false);
  var zh=elsaZhSyllableHTML({words:[{word:"妈",ok:false},{word:"好",ok:true}],toneIssues:[{char:"妈",pinyin:"mā",heardTone:3}]});
  return JSON.stringify({chips:chips,verdict:verdict,verdictOk:verdictOk,zh:zh});
})()`));
const strip = s => s.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
console.log("SAMPLE AI chips:", strip(ai.chips));
console.log("SAMPLE AI verdict:", strip(ai.verdict));
check("cho 2 danh sach tu: KHONG con 'Đã đạt:'/'Chưa đạt:'", !/Đã đạt:|Chưa đạt:/.test(strip(ai.chips)), strip(ai.chips));
check("cho 2 danh sach tu: con dong sua cho tu sai (think, /θ/, meo giua hai rang)",
  /“think”/.test(ai.chips) && /\/θ\//.test(ai.chips) && /giữa hai răng/.test(ai.chips), strip(ai.chips));
check("cho 2 danh sach tu: tu dat (cat) chi xuat hien 1 lan (o chip mau), khong co trong dong sua",
  (strip(ai.chips).match(/cat/g) || []).length === 1, strip(ai.chips));

/* ===== 3. The am don — cho 3: elsaSoundVerdictHTML ===== */
check("cho 3 the am don: KHONG con 'Đã đạt:'/'Chưa đạt:'", !/Đã đạt:|Chưa đạt:/.test(strip(ai.verdict)), strip(ai.verdict));
check("cho 3 the am don: con 1 dong 'Cách sửa:' ngan cho am sai", /Cách sửa:/.test(ai.verdict), strip(ai.verdict));
check("cho 3 the am don: gia tri nghe duoc chi con dong nho muted, khong la noi dung chinh",
  /AI nghe được “wry”/.test(ai.verdict) && !/✗ Chưa đạt: âm \/t\/ trong “write”/.test(ai.verdict), strip(ai.verdict));
check("cho 3 the am don: am dung khong hien 'Cách sửa:'", !/Cách sửa:/.test(ai.verdictOk), strip(ai.verdictOk));

/* ===== 4. Danh sach chu ZH — cho 4: elsaZhSyllableHTML ===== */
check("cho 4 danh sach chu ZH: KHONG con 'Đã đạt:'/'Chưa đạt:'", !/Đã đạt:|Chưa đạt:/.test(strip(ai.zh)), strip(ai.zh));
check("cho 4 danh sach chu ZH: con dong sua thanh cho chu sai (máy nghe như thanh 3)",
  /máy nghe như thanh 3/.test(ai.zh), strip(ai.zh));
check("cho 4 danh sach chu ZH: chip chu dat (好) va chu sai (妈) van con",
  /妈/.test(ai.zh) && /好/.test(ai.zh), strip(ai.zh));

/* ===== 5. Kiem cuoi toan index.html ===== */
check("index.html: 0 lan 'Đã đạt:' trong ghi chu cham", (html.match(/Đã đạt:/g) || []).length === 0,
  "count=" + (html.match(/Đã đạt:/g) || []).length);
check("index.html: 0 lan 'Chưa đạt:' trong ghi chu cham", (html.match(/Chưa đạt:/g) || []).length === 0,
  "count=" + (html.match(/Chưa đạt:/g) || []).length);
check("index.html: 0 lan cau lap 'máy nghe âm này chưa rõ (độ chắc chắn thấp)'",
  (html.match(/máy nghe âm này chưa rõ \(độ chắc chắn thấp\)/g) || []).length === 0);

done("v311-score1");
