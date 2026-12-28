"use strict";
/* v295 nghiệm thu: dãy phiên âm inline đỏ/xanh + ghi chú từng âm chưa đạt
   + nút chính duy nhất + tải trước công cụ chấm khi vào khu/bài phát âm.
   Chạy: NODE_PATH=~/workspace/tools/jsdomtest/node_modules node test_v295_elsa_result.js */
const fs = require("fs"), path = require("path"), vm = require("vm");
const { load, checker } = require(path.join(__dirname, "v294_harness.js"));
const { w, doc, html, loadErr, ev } = load();
const { check, done } = checker();
if (loadErr) { console.log("LOADERR " + loadErr.stack); process.exit(2); }

const P = (ipa, prob, score) => score === undefined ? { ipa, prob } : { ipa, prob, score };
const W = (text, prob, phones, extra) => Object.assign({ text, prob, phones }, extra || {});
const R = (total, words, extra) => Object.assign({ scores: { total }, prob: total, words }, extra || {});

/* expected state theo predicate verdict: bad = prob<cổng / EN-TC score/2<0,65 /
   contrast đúng phone; unknown = thiếu prob (và score EN/TC); còn lại good.
   Tone/word/total/contrast-word KHÔNG bôi đỏ phone. */
function expectedStates(c) {
  const gates = { en: .5, tc: .5, zh: .2, tp: .2 };
  const out = [];
  c.result.words.forEach((wd, wi) => (wd.phones || []).forEach((ph, pi) => {
    const con = c.result._contrast;
    let st = "good";
    if (con && !con.passed && con.wordIdx === wi && con.phoneIdx === pi) st = "bad";
    else if ((c.lang === "en" || c.lang === "tc") && typeof ph.score === "number" && ph.score / 2 < .65) st = "bad";
    else if (typeof ph.prob === "number" && ph.prob < gates[c.lang]) st = "bad";
    else if (typeof ph.prob !== "number" && !((c.lang === "en" || c.lang === "tc") && typeof ph.score === "number")) st = "unknown";
    out.push(st);
  }));
  return out;
}

const CASES = [
 { id: "EN-pass", lang: "en", result: R(.95, [W("think", .95, [P("θ", .95, 1.8), P("ɪ", .96, 1.8), P("ŋ", .95, 1.8), P("k", .97, 1.9)])]) },
 { id: "EN-phone-fail+mid", lang: "en", result: R(.82, [W("think", .6, [P("θ", .30, 1.8), P("ɪ", .65, 1.8), P("ŋ", .90, 1.8), P("k", .45, 1.8)])]) },
 { id: "EN-proscore-fail", lang: "en", result: R(.9, [W("liver", .9, [P("l", .95, 1.06), P("ɪ", .95, 1.8), P("v", .95, 1.8), P("ə", .95, 1.8)])]) },
 { id: "TC-phone-fail", lang: "tc", result: R(.8, [W("schedule", .7, [P("s", .95, 1.8), P("k", .4, 1.8), P("e", .7, 1.8), P("dʒ", .95, 1.8), P("u", .95, 1.8), P("l", .95, 1.8)])]) },
 { id: "T5-as-en", lang: "en", result: R(.8, [W("think", .7, [P("θ", .4, 1.8), P("ɪ", .95, 1.8), P("ŋ", .95, 1.8), P("k", .95, 1.8)])]) },
 { id: "ZH-phone+tone-fail", lang: "zh", target: { words: [{ text: "你好", syllables: [{ phones: [{ ipa: "n" }, { ipa: "i" }], tone: 3 }, { phones: [{ ipa: "x" }, { ipa: "aʊ" }], tone: 3 }] }] },
   result: R(.85, [W("你好", .8, [P("n", .95), P("i", .15), P("x", .3), P("aʊ", .95)], { syllables: [{ text: "你", tone_expected: 3, tone_heard: 2, tone_prob: .02 }, { text: "好", tone_expected: 3, tone_heard: 3, tone_prob: .9 }] })]) },
 { id: "ZH-tone-hint-pass", lang: "zh", target: { words: [{ text: "你好", syllables: [{ phones: [{ ipa: "n" }, { ipa: "i" }], tone: 3 }, { phones: [{ ipa: "x" }, { ipa: "aʊ" }], tone: 3 }] }] },
   result: R(.9, [W("你好", .9, [P("n", .95), P("i", .95), P("x", .95), P("aʊ", .95)], { syllables: [{ text: "你", tone_expected: 3, tone_heard: 2, tone_prob: .04 }, { text: "好", tone_expected: 3, tone_heard: 3, tone_prob: .9 }] })]) },
 { id: "ZH-noToneGate", lang: "zh", key: "zh:sandhi:yi:3", viaWrapper: true,
   result: R(.9, [W("一个", .9, [P("i", .95), P("k", .95), P("ɤ", .95)], { syllables: [{ text: "一", tone_expected: 1, tone_heard: 4, tone_prob: .01 }, { text: "个", tone_expected: 4, tone_heard: 4, tone_prob: .9 }] })]) },
 { id: "ZH-tone-only-fail", lang: "zh", target: { words: [{ text: "妈", syllables: [{ phones: [{ ipa: "m" }, { ipa: "a" }], tone: 1 }] }] },
   result: R(.9, [W("妈", .9, [P("m", .95), P("a", .95)], { syllables: [{ text: "妈", tone_expected: 1, tone_heard: 3, tone_prob: .02 }] })]) },
 { id: "TP-tense-aspiration", lang: "tp", target: { words: [{ text: "학교", syllables: [{ phones: [{ ipa: "h" }, { ipa: "a" }, { ipa: "k" }] }, { phones: [{ ipa: "k", tense: true }, { ipa: "pʰ" }, { ipa: "o" }] }] }] },
   result: R(.85, [W("학교", .85, [P("h", .95), P("a", .3), P("k", .15), P("k", .95), P("pʰ", .95), P("o", .95)])]) },
 { id: "KO-contrast-tense-phone", lang: "tp", target: { words: [{ text: "가", syllables: [{ phones: [{ ipa: "k", tense: false }, { ipa: "a" }] }] }] },
   result: R(.9, [W("가", .9, [P("k", .95), P("a", .95)])], { _contrast: { passed: false, reason: "nghe giống “까” hơn “가”", wordIdx: 0, phoneIdx: 0, targetIpa: "k", altIpa: "k", altText: "까", targetText: "가" } }) },
 { id: "contrast-word-only", lang: "en", result: R(.9, [W("think", .9, [P("θ", .95, 1.8), P("ɪ", .95, 1.8), P("ŋ", .95, 1.8), P("k", .95, 1.8)])], { _contrast: { passed: false, reason: "nghe giống “sink” hơn “think”", wordIdx: 0, phoneIdx: -1, targetIpa: "θ", altIpa: "s", altText: "sink", targetText: "think" } }) },
 { id: "contrast-feedbackOnly", lang: "en", result: R(.9, [W("think", .9, [P("θ", .95, 1.8), P("ɪ", .95, 1.8), P("ŋ", .95, 1.8), P("k", .95, 1.8)])], { _contrast: { passed: true, feedback: true, reason: "nghe giống “sink”", wordIdx: 0, phoneIdx: 0, altText: "sink", targetIpa: "θ", altIpa: "s" } }) },
 { id: "omitted-word", lang: "en", result: R(.75, [W("I", .95, [P("aɪ", .95, 1.8)]), W("think", .1, [P("θ", .1, .8), P("ɪ", .1, .8), P("ŋ", .1, .8), P("k", .1, .8)], { omitted: true }), W("so", .95, [P("s", .95, 1.8), P("oʊ", .95, 1.8)])]) },
 { id: "total-only-fail", lang: "en", result: R(.6, [W("think", .95, [P("θ", .95, 1.8), P("ɪ", .95, 1.8), P("ŋ", .95, 1.8), P("k", .95, 1.8)])]) },
 { id: "word-only-fail", lang: "en", result: R(.9, [W("think", .1, [P("θ", .95, 1.8), P("ɪ", .95, 1.8), P("ŋ", .95, 1.8), P("k", .95, 1.8)])]) },
 { id: "long-48", lang: "en", result: R(.78, Array.from({ length: 12 }, (_, i) => W("word" + i, .8, [P("θ", i % 3 ? .95 : .3, 1.8), P("ɪ", .65, 1.8), P("ŋ", .95, 1.8), P("k", .95, 1.8)]))) },
 { id: "empty-phones-target", lang: "en", target: { words: [{ text: "think", syllables: [{ phones: [{ ipa: "θ" }, { ipa: "ɪ" }, { ipa: "ŋ" }, { ipa: "k" }], stress: 1 }] }] },
   result: R(.5, [W("think", .1, [])]), expectStates: ["unknown", "unknown", "unknown", "unknown"] },
 { id: "empty-phones-no-target", lang: "en", result: R(.5, [W("think", .1, [])]), expectStates: [] },
 { id: "missing-prob-score", lang: "en", result: R(.9, [W("think", .9, [{ ipa: "θ" }, { ipa: "ɪ", prob: .95 }])]) },
 { id: "EN-stress", lang: "en", target: { words: [{ text: "measure", syllables: [{ phones: [{ ipa: "m" }, { ipa: "ɛ" }], stress: 1 }, { phones: [{ ipa: "ʒ" }, { ipa: "ɜ˞" }], stress: 2 }] }] },
   result: R(.9, [W("measure", .9, [P("m", .95, 1.8), P("ɛ", .3, 1.8), P("ʒ", .95, 1.8), P("ɜ˞", .95, 1.8)])]) },
 { id: "repeat-grouping", lang: "en", result: R(.7, [W("this", .7, [P("ð", .95, 1.8), P("ɪ", .95, 1.8), P("s", .1, 1.8)]), W("cats", .7, [P("k", .95, 1.8), P("æ", .95, 1.8), P("t", .95, 1.8), P("s", .1, 1.8)])]) },
];

function renderCase(c) {
  return JSON.parse(ev(`(function(){
    var el=document.createElement("div");document.body.appendChild(el);
    var result=${JSON.stringify(c.result)}, opts={lang:${JSON.stringify(c.lang)},key:${JSON.stringify(c.key || "")},target:${JSON.stringify(c.target || null)}};
    var check=${c.viaWrapper ? "pronScoreRender(el,result,opts)" : "PronScore.renderPhonemeResult(el,result,opts)"};
    var ipa=el.querySelector(".pron-ipa");
    var phs=[].slice.call(el.querySelectorAll(".pron-ipa .pron-ph"));
    var notes=[].slice.call(el.querySelectorAll(".pron-notes li"));
    var detail=el.querySelector("details.pron-detail");
    return JSON.stringify({passed:check.passed, html:el.innerHTML,
      ipaText:ipa?ipa.textContent:"", ipaAria:ipa?ipa.getAttribute("aria-label"):"",
      phones:phs.map(function(b){var cl=b.cloneNode(true);var t=cl.querySelector(".pron-tense");if(t)t.remove();
        return {t:cl.textContent,cls:b.className,wi:b.getAttribute("data-wi"),pi:b.getAttribute("data-pi"),aria:b.getAttribute("aria-label")};}),
      tones:[].slice.call(el.querySelectorAll(".pron-tone")).map(function(x){return {t:x.textContent,cls:x.className};}),
      tenseMarks:el.querySelectorAll(".pron-tense").length,
      stressMarks:[].slice.call(el.querySelectorAll(".pron-stress")).map(function(x){return x.textContent;}),
      wordBad:[].slice.call(el.querySelectorAll(".pron-word-bad")).map(function(x){return x.getAttribute("data-word");}),
      omitted:el.querySelectorAll(".pron-omitted").length,
      notes:notes.map(function(li){return {refs:li.getAttribute("data-note-for"),kind:li.getAttribute("data-note-kind"),text:li.textContent};}),
      notesAfterIpa:!!(ipa&&el.querySelector(".pron-notes")&&(ipa.compareDocumentPosition(el.querySelector(".pron-notes"))&4)),
      detailText:detail?detail.textContent.replace(/\\s+/g," "):"", detailPhones:detail?detail.querySelectorAll(".pron-ph").length:0,
      firstPct:(el.innerHTML.split("<details")[0].match(/%/g)||[]).length});
  })()`));
}

CASES.forEach(c => {
  const out = renderCase(c);
  const expPhones = c.result.words.flatMap(wd => (wd.phones || []).map(p => p.ipa));
  const dispPhones = c.id === "empty-phones-target" ? ["θ", "ɪ", "ŋ", "k"] : expPhones;
  check(c.id + " đủ âm đúng thứ tự trong dãy", JSON.stringify(out.phones.map(p => p.t)) === JSON.stringify(dispPhones),
    out.phones.map(p => p.t).join(","));
  const expSt = c.expectStates || expectedStates(c);
  const gotSt = out.phones.map(p => p.cls.includes("is-bad") ? "bad" : p.cls.includes("is-unknown") ? "unknown" : p.cls.includes("is-good") ? "good" : "?");
  check(c.id + " binary màu khớp predicate", JSON.stringify(gotSt) === JSON.stringify(expSt), gotSt.join(",") + " vs " + expSt.join(","));
  check(c.id + " không pron-mid/vàng", !/pron-mid/.test(out.html));
  const open = (c.lang === "zh" || c.lang === "tp") ? "[" : "/";
  check(c.id + " dãy liền mạch có dấu " + open, out.ipaText.startsWith(open) && out.ipaAria.includes(open), out.ipaText);
  /* ghi chú phủ đủ occurrence bad/unknown */
  const refs = out.notes.flatMap(n => (n.refs || "").split(" ").filter(Boolean));
  let coverOk = true;
  gotSt.forEach((st, idx) => {
    if (st === "good") return;
    const ph = out.phones[idx];
    if (!refs.includes(ph.wi + ":" + ph.pi)) coverOk = false;
  });
  check(c.id + " ghi chú đủ refs âm đỏ/chưa đo", coverOk, refs.join(" "));
  if (out.notes.length) check(c.id + " ghi chú nằm dưới dãy", out.notesAfterIpa);
  check(c.id + " chi tiết không lặp dãy âm", out.detailPhones === 0);
  check(c.id + " lớp đầu 1 số %", out.firstPct === 1, "pct=" + out.firstPct);
  c._out = out;
});
const byId = id => CASES.find(c => c.id === id)._out;
check("EN-pass: toan am dat → 0 dong ghi chu (V311-SCORE-1: bo han 2 dong tong ket; mau xanh da cho biet)",
  byId("EN-pass").notes.length === 0);
check("word-only: toàn xanh + gạch chân từ + ghi chú phạm vi",
  byId("word-only-fail").wordBad.join() === "think" && byId("word-only-fail").notes.some(n => n.kind === "word"));
check("total-only: ghi chú tổng, không gạch từ",
  byId("total-only-fail").notes.some(n => n.kind === "total") && byId("total-only-fail").wordBad.length === 0);
check("tone-only: phone xanh, số thanh đỏ, ghi chú thanh",
  byId("ZH-tone-only-fail").tones.some(t => t.cls.includes("is-bad")) && byId("ZH-tone-only-fail").notes.some(n => n.kind === "tone"));
check("tone hint: số thanh không đỏ + gợi ý chưa tính trượt",
  !byId("ZH-tone-hint-pass").tones.some(t => t.cls.includes("is-bad")) &&
  byId("ZH-tone-hint-pass").notes.some(n => n.kind === "tone-hint" && /chưa tính trượt/.test(n.text)) && byId("ZH-tone-hint-pass").passed);
check("noToneGate: không số thanh đỏ/ghi chú thanh",
  !byId("ZH-noToneGate").tones.some(t => t.cls.includes("is-bad")) &&
  !byId("ZH-noToneGate").notes.some(n => n.kind.startsWith("tone")));
check("TP tense có nhãn căng inline + ʰ giữ trong dãy",
  byId("TP-tense-aspiration").tenseMarks === 1 && byId("TP-tense-aspiration").ipaText.includes("pʰ"));
check("TP contrast căng ghi chú căng", byId("KO-contrast-tense-phone").notes.some(n => /căng/.test(n.text)));
check("contrast-word: không đỏ phone + ghi chú nghe giống",
  byId("contrast-word-only").notes.some(n => n.kind === "contrast-word" && /sink/.test(n.text)));
check("feedbackOnly: không đỏ, chi tong ket 3 y + gợi ý (SUA 12/12 v296)", byId("contrast-feedbackOnly").passed &&
  byId("contrast-feedbackOnly").notes.every(n => n.kind === "feedback" || n.kind === "sum-bad" || n.kind === "sum-good"));
check("omitted: nhãn bỏ sót + ghi chú", byId("omitted-word").omitted === 1 &&
  byId("omitted-word").notes.some(n => n.kind === "omitted"));
check("EN stress ˈˌ hiện trong dãy", byId("EN-stress").stressMarks.join("") === "ˈˌ", byId("EN-stress").stressMarks.join(""));
check("gộp lặp /s/ 2 chỗ 1 dòng đủ vị trí", (() => {
  const ns = byId("repeat-grouping").notes.filter(n => n.kind === "phone");
  return ns.length === 1 && /2 chỗ/.test(ns[0].text) && ns[0].refs.split(" ").length === 2;
})());
check("empty no-target: ghi chú chưa đo, không xanh giả",
  byId("empty-phones-no-target").notes.some(n => /Chưa đo được/.test(n.text)));

/* CSS không chip hộp */
const css = ev(`(function(){var s=document.getElementById("pronScoreStyle");return s?s.textContent:"";})()`);
check("CSS .pron-ph không border/min-width chip", /\.pron-ph\{[^}]*border:0/.test(css) && !/\.pron-ph\{[^}]*min-width/.test(css), css.slice(0, 200));
check("CSS dãy clamp + notes", /\.pron-ipa\{[^}]*clamp/.test(css) && /\.pron-notes\{/.test(css));
/* layout proxy: 48 âm inline ~0,58em/âm ở 1,55rem=24,8px; từ nowrap */
(function () {
  const charW = 24.8 * 0.58, wordW = 4 * charW + 7; /* 4 âm + khoảng trắng */
  const rows = (container) => { let r = 1, cur = 0; for (let i = 0; i < 12; i++) { if (cur + wordW > container && cur > 0) { r++; cur = 0; } cur += wordW; } return r; };
  check("360px câu 48 âm ≤6 hàng (proxy)", rows(292) <= 6, "rows=" + rows(292));
  check("desktop 560px ít hàng hơn 360", rows(560) < rows(292), rows(560) + " vs " + rows(292));
})();

/* click phone: nghe mẫu + video callback; refill stored giống hệt; guest/VIP như nhau */
const clickOut = JSON.parse(ev(`(function(){
  window.__heard=[];window.__vid=[];
  var origSpeak=window.speakAuto;
  var el=document.createElement("div");document.body.appendChild(el);
  var r=${JSON.stringify(CASES[1].result)};
  PronScore.renderPhonemeResult(el,r,{lang:"en",onOpenMouthVideo:function(s){window.__vid.push(s);}});
  var firstHtml=el.innerHTML;
  el.querySelector(".pron-ph").click();
  var el2=document.createElement("div");document.body.appendChild(el2);
  pronScoreRender(el2,JSON.parse(JSON.stringify(r)),{lang:"en"});
  return JSON.stringify({vid:window.__vid,refillSame:el2.innerHTML===firstHtml});
})()`));
check("bấm âm mở video khẩu hình callback", clickOut.vid.join() === "θ", clickOut.vid.join());
check("refill stored render giống trực tiếp", clickOut.refillSame);
check("PronScore render không đọc VIP (khách=VIP)", !/vip/i.test(ev("String(PronScore.renderPhonemeResult)")));

/* guidance inventory 100% từ file target+vocab thật */
(function () {
  const ctx = {}; ctx.window = ctx; vm.createContext(ctx);
  for (const f of ["pronunciada-targets.js", "pronunciada-vocab-en.js", "pronunciada-vocab-tc.js",
                   "pronunciada-vocab-zh.js", "pronunciada-vocab-tp.js"])
    vm.runInContext(fs.readFileSync(path.join(__dirname, f), "utf8"), ctx);
  const phones = (obj, prefix) => { const s = new Set();
    for (const [k, t] of Object.entries(obj)) { if (prefix && !k.startsWith(prefix)) continue;
      for (const wd of t.words || []) for (const sy of wd.syllables || []) for (const p of sy.phones || []) s.add(p.ipa); }
    return s; };
  const INV = {
    en: new Set([...phones(ctx.PRON_TARGETS, "en:"), ...phones(ctx.PRON_VOCAB_TARGETS_EN)]),
    tc: new Set([...phones(ctx.PRON_TARGETS, "tc:"), ...phones(ctx.PRON_VOCAB_TARGETS_TC)]),
    zh: new Set([...phones(ctx.PRON_TARGETS, "zh:"), ...phones(ctx.PRON_TARGETS, "supra:zh"), ...phones(ctx.PRON_VOCAB_TARGETS_ZH)]),
    tp: new Set([...phones(ctx.PRON_TARGETS, "tp:"), ...phones(ctx.PRON_TARGETS, "supra:tp"), ...phones(ctx.PRON_VOCAB_TARGETS_TP)])
  };
  INV.t5 = INV.en;
  const expect = { en: 44, tc: 44, zh: 44, tp: 28, t5: 44 }; /* SUA 28/12 v323: inventory EN 43->44 do v323 sua target G2P — am moi /ʌ/ (surreptitious /ˌsʌ.ɹəpˈtɪʃ.əs/, do bang ham inventory that, probe_census_v323.js); meo /ʌ/ da co san trong PRON_TIP_EN; t5 = en nen 43->44 theo */ /* SUA 26/12 v320: inventory TC 43->44 do v320 sinh lai targets — am moi /ʌ/ (tc:exs:ʌ:0 "Staff upsells a product politely." upsells /ʌp/ + tc:exw:ɪr:1 "earbuds" /ˈɪɹbʌdz/), do bang probe inventory that; SUA 25/12 v318 GA-fix: tp 27->28 do OST them key "ost" (ㅡ=/ɯ/) vao PRON_VOCAB_TARGETS_TP — inventory TP them am ɯ, do bang ham that (probe_en.js: tp inventory size=28, co-ɯ=true); SUA 12/12 v296: inventory EN 42->43 vi khoi phuc am ɹ onset bi strip-all xoa; meo ɹ phu du */
  for (const [lang, set] of Object.entries(INV)) {
    let missing = [];
    for (const ipa of set) {
      const tip = w.PronScore.guidance.tipFor(lang, ipa, null, false);
      if (!tip || tip.length < 10 || tip.length > 110) missing.push(ipa);
    }
    check("guidance phủ " + lang + " " + set.size + "/" + expect[lang], set.size === expect[lang] && !missing.length, missing.join(","));
  }
  check("guidance thanh ZH 5/5", [1, 2, 3, 4, 5].every(t => !!w.PronScore.guidance.ZH_TONE[t]));
  check("guidance TP tense/batchim khác mẹo thường",
    ["k", "t", "p", "tʃ", "s", "ʃ"].every(i => w.PronScore.guidance.tipFor("tp", i, { tense: true }, false) !== w.PronScore.guidance.tipFor("tp", i, null, false)) &&
    ["k", "t", "p", "n", "m", "ŋ", "l"].every(i => w.PronScore.guidance.tipFor("tp", i, null, true) !== w.PronScore.guidance.tipFor("tp", i, null, false)));
})();

/* AI sâu VIP binary */
const aiOut = JSON.parse(ev(`(function(){
  var words=[{word:"think",ok:false},{word:"cat",ok:true},{word:"dog",ok:false}];
  var ai={words:words,issues:[{word:"think",sound:"θ",heard:"sink"}],transcript:"sink cat dog",score:70};
  var chips=pronWordChipsHTML(words,ai.issues,ai,"en");
  var verdict=elsaSoundVerdictHTML("θ","think",{words:[{word:"think",ok:false}],issues:[],transcript:"sink",score:70},false);
  var zh=elsaZhSyllableHTML({words:[{word:"妈",ok:false},{word:"好",ok:true}],toneIssues:[{char:"妈",pinyin:"mā",heardTone:3}]});
  return JSON.stringify({chips:chips,verdict:verdict,zh:zh});
})()`));
check("AI word chips không vàng, đỏ/xanh theo ok", !/ai-seg-amber/.test(aiOut.chips) &&
  /ai-seg-red[^>]*>think/.test(aiOut.chips) && /ai-seg-green[^>]*>cat/.test(aiOut.chips));
check("AI word chips ghi chú cải thiện dưới (v297: bo 'chu y am', meo /θ/ cu the)", /pron-notes/.test(aiOut.chips) && /\/θ\//.test(aiOut.chips) && /giữa hai răng/.test(aiOut.chips));
check("AI sound verdict gần đúng = đỏ + cách sửa dưới", /ai-seg-red/.test(aiOut.verdict) && /Cách sửa/.test(aiOut.verdict));
check("AI ZH thanh sai đỏ + ghi chú", /ai-seg-red[^>]*>妈/.test(aiOut.zh) && /pron-notes/.test(aiOut.zh) && !/ai-seg-amber/.test(aiOut.zh));

/* nút chính: helper + lesson primary + neo bề mặt trong source */
const flipOut = JSON.parse(ev(`(function(){
  var box=document.createElement("div");box.innerHTML='<button class="btn" id="tRead">Đọc lại</button><button class="btn btn-primary" id="tNext">Tiếp</button>';document.body.appendChild(box);
  var rd=document.getElementById("tRead"),nx=document.getElementById("tNext");
  pronFlipPrimary([rd],[nx],false);
  var failState=rd.className+"|"+nx.className;
  pronFlipPrimary([rd],[nx],true);
  var passState=rd.className+"|"+nx.className;
  var box2=document.createElement("div");
  box2.innerHTML='<button class="btn btn-primary pron-main-btn" data-p3-rec="w">Đọc</button><button class="btn btn-primary pron-main-btn" id="phNext">Tiếp</button>';
  document.body.appendChild(box2);
  pronApplyLessonPrimary({phT1:{w:{tried:true,spoke:true,ok:false}}});
  var lessonFail=box2.querySelector("[data-p3-rec]").className+"|"+document.getElementById("phNext").className;
  pronApplyLessonPrimary({phT1:{w:{tried:true,spoke:true,ok:true}}});
  var lessonPass=box2.querySelector("[data-p3-rec]").className+"|"+document.getElementById("phNext").className;
  return JSON.stringify({failState:failState,passState:passState,lessonFail:lessonFail,lessonPass:lessonPass});
})()`));
check("flip trượt: Đọc lại primary duy nhất", /btn-primary/.test(flipOut.failState.split("|")[0]) && !/btn-primary/.test(flipOut.failState.split("|")[1]), flipOut.failState);
check("flip đạt: Tiếp tục primary duy nhất", !/btn-primary/.test(flipOut.passState.split("|")[0]) && /btn-primary/.test(flipOut.passState.split("|")[1]), flipOut.passState);
check("bài âm trượt/đạt flip đúng", /btn-primary/.test(flipOut.lessonFail.split("|")[0]) && !/btn-primary/.test(flipOut.lessonFail.split("|")[1]) &&
  !/btn-primary/.test(flipOut.lessonPass.split("|")[0]) && /btn-primary/.test(flipOut.lessonPass.split("|")[1]), flipOut.lessonFail + " // " + flipOut.lessonPass);
["pronApplyLessonPrimary(l)", "percRead", "zhSdNextRead", "tpFinishBtn", "data-spnext", "data-tcspnext", "data-tpspnext", "data-zhspnext"]
  .forEach(a => check("neo flip bề mặt " + a, html.includes(a)));

/* fix verifier S1-2/S2: thiếu WORD target + không khẳng định "đều đạt" khi chưa đo */
(function () {
  const tgt2 = { words: [
    { text: "cat", syllables: [{ phones: [{ ipa: "k" }, { ipa: "æ" }, { ipa: "t" }] }] },
    { text: "dog", syllables: [{ phones: [{ ipa: "d" }, { ipa: "ɑ" }, { ipa: "g" }] }] }] };
  const miss = renderCase({ lang: "en", target: tgt2, result: R(.9, [W("cat", .9, [P("k", .95, 1.8), P("æ", .95, 1.8), P("t", .95, 1.8)])]) });
  check("S1-2 thiếu WORD: dãy đủ 6 phone đúng thứ tự", miss.phones.map(p => p.t).join("") === "kætdɑg", miss.ipaText);
  check("S1-2 word thiếu unknown + nhãn/ghi chú bỏ sót, refs đủ",
    miss.phones.slice(3).every(p => p.cls.includes("is-unknown")) && miss.omitted === 1 &&
    miss.notes.some(n => n.kind === "omitted" && /dog/.test(n.text)) &&
    ["1:0", "1:1", "1:2"].every(r => miss.notes.flatMap(n => (n.refs || "").split(" ")).includes(r)),
    JSON.stringify(miss.notes));
  const emptyWords = renderCase({ lang: "en", target: tgt2, result: R(.5, []) });
  check("S1-2 rỗng words: dãy target đủ 6 unknown + ghi chú chưa đo (không nhãn bỏ sót)",
    emptyWords.phones.length === 6 && emptyWords.phones.every(p => p.cls.includes("is-unknown")) &&
    emptyWords.omitted === 0 && emptyWords.notes.some(n => n.kind === "missing-word" && /chưa đo/.test(n.text)),
    emptyWords.ipaText);
  const noPhones = renderCase({ lang: "en", result: R(.5, [W("think", .1, [])]) });
  check("S2 rỗng phone: không câu 'đều đạt', có ghi chú chưa đo",
    !noPhones.notes.some(n => /đều đạt/.test(n.text)) && noPhones.notes.some(n => /Chưa đo được/.test(n.text)),
    JSON.stringify(noPhones.notes.map(n => n.text)));
  const unknownPhones = renderCase({ lang: "en", result: R(.5, [W("cat", .1, [{ ipa: "k" }, { ipa: "æ" }, { ipa: "t" }])]) });
  check("S2 mọi phone unknown: không câu 'đều đạt'",
    unknownPhones.phones.every(p => p.cls.includes("is-unknown")) &&
    !unknownPhones.notes.some(n => /đều đạt/.test(n.text)),
    JSON.stringify(unknownPhones.notes.map(n => n.text)));
  check("S2 mọi phone good: dong pham vi noi thang 'Doc lien ca tu/cau chua dat' (v297: bo cau 'deu dat' — y da dat co o dong ✓ tong ket)",
    byId("word-only-fail").notes.some(n => /Đọc liền cả từ/.test(n.text)) &&
    byId("total-only-fail").notes.some(n => /Đọc liền cả câu/.test(n.text)));
})();

/* preload: neo từng bề mặt + không ở trang chủ */
const preloadAnchors = {
  "khu EN/TC bản đồ": 'if (!l.sound) pronPreload(useTcMap ? "tc" : "en")',
  "bài âm EN/TC": "pronPreload(track); /* v295: vào bài âm",
  "khu/bài ZH/TP": "pronPreload(track); /* v295: vào khu/bài âm ZH/TP",
  "chẩn đoán": "/* v295 */\n  var sets = PRON_DIAG_SETS",
  "âm yếu": "pronPreload(track === \"t5\" ? \"en\" : track); /* v295: âm yếu */",
  "SRS": "/* v295: ôn SRS phát âm */",
  "sylDetail": "/* v295: chi tiết âm tiết */",
  "supra": "pronPreload(track); /* v295: siêu đoạn */",
  "perception": "pronPreload(tr); /* v295: nghe phân biệt",
  "Bài Nói EN": "/* v295: Bài Nói EN */",
  "Bài Nói ZH": 'pronPreload("zh"); /* v295: Bài Nói ZH */',
  "Bài Nói TC": 'pronPreload("tc"); /* v295: Bài Nói TC */',
  "Bài Nói TP": 'pronPreload("tp"); /* v295: Bài Nói TP */',
  "sandhi ZH": 'pronPreload("zh"); /* v295: biến điệu ZH */',
  "biến âm TP": 'pronPreload("tp"); /* v295: biến âm TP */',
  "thẻ từ bước 3-4": "vk.step >= 3) pronPreload"
};
Object.entries(preloadAnchors).forEach(([name, a]) => check("preload neo " + name, html.includes(a), a));
(function () {
  const homeStart = html.indexOf("function viewHome");
  const homeSlice = homeStart >= 0 ? html.slice(homeStart, homeStart + 8000) : "";
  check("trang chủ không preload", homeStart >= 0 && !homeSlice.includes("pronPreload("));
})();

/* preload hành vi thật: dedupe script + promise chung khi bấm ghi âm + banner lỗi gọn.
   jsdom không tải script ngoài nên promise treo ở loading — đúng để đo dedupe. */
ev(`(function(){
  window.__scripts0=document.querySelectorAll("script").length;
  window.__p1=PronScore.preload("en");
  window.__p2=PronScore.preload("en");
  window.__e1=PronScore.ensureCurrent("en");
  window.__e2=PronScore.ensureCurrent("en");
  window.__scripts1=[].slice.call(document.querySelectorAll("script")).map(function(s){return s.getAttribute("src");});
  return 1;
})()`);
check("preload gọi 2 lần dùng chung promise", ev("window.__p1===window.__p2") === true);
check("bấm ghi âm (ensureCurrent) chờ đúng promise đang tải, không tải mới",
  ev("window.__e1===window.__e2") === true);
const scriptSrcs = JSON.parse(ev("JSON.stringify(window.__scripts1)"));
check("preload chỉ nạp 1 lần pronunciada.js + targets",
  scriptSrcs.filter(x => x === "pronunciada.js").length === 1 &&
  scriptSrcs.filter(x => x === "pronunciada-targets.js").length === 1, scriptSrcs.join(","));
check("preloadState loading khi đang tải lần đầu", ev('PronScore.preloadState("en").state') === "loading");

/* banner tiến độ sau 400ms + lỗi gọn có nút thử lại (lang sai -> error) */
ev(`(function(){var app=document.getElementById("app");if(app)app.innerHTML="<div class=qblock>bài học</div>";pronPreload("en");return 1;})()`);
setTimeout(() => {
  check("banner tiến độ hiện khi tải lần đầu (không chặn bài)",
    !!doc.querySelector(".pron-preload-status") && /công cụ chấm/.test(doc.querySelector(".pron-preload-status").textContent),
    doc.querySelector(".pron-preload-status") ? doc.querySelector(".pron-preload-status").textContent : "no banner");
  ev(`pronPreload("xx")`);
  setTimeout(() => {
    const st = ev('PronScore.preloadState("xx").state');
    const banner = doc.querySelector('.pron-preload-status[data-pron-preload-lang="xx"]');
    check("preload lỗi: state error + banner gọn có thử lại (đa lang không ghi đè en)",
      st === "error" && !!banner && !!banner.querySelector("[data-pron-preload-retry]") &&
      !!doc.querySelector('.pron-preload-status[data-pron-preload-lang="en"]'),
      st + " " + (banner ? banner.textContent : ""));
    /* fix verifier S1-1: script WASM lỗi -> Thử tải lại chen script mới thật */
    const enScripts = () => doc.querySelectorAll('script[src="pronunciada.js"]').length;
    const beforeErr = enScripts();
    doc.querySelector('script[src="pronunciada.js"]').dispatchEvent(new w.Event("error"));
    setTimeout(() => {
      const enBanner = doc.querySelector('.pron-preload-status[data-pron-preload-lang="en"]');
      check("S1-1 lỗi script: state error + banner en có Thử tải lại",
        ev('PronScore.preloadState("en").state') === "error" && !!enBanner &&
        !!enBanner.querySelector("[data-pron-preload-retry]"),
        ev('PronScore.preloadState("en").state'));
      enBanner.querySelector("[data-pron-preload-retry]").click();
      setTimeout(() => {
        check("S1-1 Thử tải lại chen script pronunciada.js mới (không kẹt promise reject)",
          enScripts() === beforeErr + 1 && ev('PronScore.preloadState("en").state') === "loading",
          beforeErr + "->" + enScripts() + " " + ev('PronScore.preloadState("en").state'));
        /* fix verifier S3: banner theo ngữ cảnh màn, không lọt trang chủ */
        ev(`curLesson={kind:"pron-test"};pronPreload("en");pronPreload("zh");`);
        setTimeout(() => {
          const zhBanner = doc.querySelector('.pron-preload-status[data-pron-preload-lang="zh"]');
          check("S3 banner zh hiện trong bài + đa lang cùng lúc (en vẫn còn)",
            !!zhBanner && !!doc.querySelector('.pron-preload-status[data-pron-preload-lang="en"]'));
          ev(`curLesson=null;curTab="home";var app=document.getElementById("app");app.innerHTML="<div>trang chủ</div>";PronScore.onPreload();`);
          check("S3 về trang chủ: banner en/zh không lọt sang",
            !doc.querySelector('.pron-preload-status[data-pron-preload-lang="en"]') &&
            !doc.querySelector('.pron-preload-status[data-pron-preload-lang="zh"]'));
          done("v295");
        }, 700);
      }, 150);
    }, 150);
  }, 300);
}, 600);
