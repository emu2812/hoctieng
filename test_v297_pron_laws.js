"use strict";
/* v297 probe ROOT (Agent C — tích hợp): gộp luật A+B+D + luật mới.
   A: "ɹ" hiển thị mọi bề mặt chấm × 5 track (khôi phục ɹ chuẩn quốc tế, SUA 13/12 v298: đảo v297 — v297 hiện "r" thay ɹ), ZH ɻ giữ nguyên.
   B: ghi chú ≤2 dòng/âm đỏ, đủ 3 ý (âm đỏ + âm xanh bằng chữ + sửa từng âm đỏ:
      chưa đạt DO ĐÂU + sửa THẾ NÀO), không dòng lặp/đệm, lời đời thường.
   D: QT-34 8 chỗ (D1a/D1b/D2a/D2b/D3/D4/D5a/D5b) + preload 15 điểm vào + luồng 7 màn.
   Luật mới: ca right/write/test 2 chiều; ngân sách lớp đầu 65 từ
      (SUA 12/12 v297: 45 đo trên ca "think" mẹo ngắn; ca "right" thật của Linh = 60 từ
      vì mẹo /t/ 2 mệnh đề + nguyên nhân đầy đủ — rút đủ 15 từ sẽ mất ý sửa /t/ cuối;
      đặt 65, vẫn ≤3 dòng ghi chú + 1 số %).
   Chạy: NODE_PATH=~/workspace/tools/jsdomtest/node_modules node test_v297_pron_laws.js */
const { load, checker } = require("./v294_harness.js");
const { w, doc, html, loadErr, ev } = load();
const { check, done } = checker();
check("load index.html", !loadErr, loadErr && loadErr.stack);

function render(lang, result, target) {
  return JSON.parse(ev(`(function(){
    var el=document.createElement("div");document.body.appendChild(el);
    var chk=PronScore.renderPhonemeResult(el,${JSON.stringify(result)},{lang:${JSON.stringify(lang)},target:${JSON.stringify(target || null)}});
    var phs=[].slice.call(el.querySelectorAll(".pron-ipa .pron-ph"));
    var first=el.innerHTML.split("<details")[0];
    var tmp=document.createElement("div");tmp.innerHTML=first;
    return JSON.stringify({passed:chk.passed,
      firstText:tmp.textContent.replace(/\\s+/g," "),
      firstWords:first.replace(/<[^>]+>/g," ").split(/\\s+/).filter(Boolean).length,
      phones:phs.map(function(b){var cl=b.cloneNode(true);var t=cl.querySelector(".pron-tense");if(t)t.remove();
        return {t:cl.textContent,cls:b.className,aria:b.getAttribute("aria-label"),ipa:b.getAttribute("data-ipa")};}),
      notes:[].slice.call(el.querySelectorAll(".pron-notes li")).map(function(li){return li.textContent;})});
  })()`));
}
const P = (ipa, prob, score) => score === undefined ? { ipa, prob } : { ipa, prob, score };
const W = (text, prob, phones, extra) => Object.assign({ text, prob, phones }, extra || {});
const R = (total, words, extra) => Object.assign({ scores: { total }, prob: total, words }, extra || {});
const TGT = (text, phones) => ({ words: [{ text, syllables: [{ phones: phones.map(p => ({ ipa: p })), stress: 1 }] }] });
const BANNED = ["phát âm cho rõ", "chú ý", "nướu", "dây thanh", "vòm", "batchim",
  "cặp tối thiểu", "cặp đối lập", "âm xát", "hữu thanh", "vô thanh", "dark l", "ma sát",
  "Suy luận từ bản ghi", "cách sửa ở", "cách sửa ngay", "pha xì"];
function bannedIn(lines, where) {
  const bad = [];
  lines.forEach(l => BANNED.forEach(b => { if (l.includes(b)) bad.push(b + " :: " + l); }));
  check("khong thuat ngu kho/cau mo ho (" + where + ")", bad.length === 0, bad.join(" | "));
}

/* ============ A. Hiển thị "r" — ca trong ảnh Linh ============ */
const right = render("en", R(.56, [W("right", .26, [P("ɹ", .95, 1.8), P("aɪ", .9, 1.8), P("t", .45, .9)])],
  { _contrast: { passed: false, wordIdx: 0, phoneIdx: -1, altText: "righ", targetText: "right", targetIpa: "t", altIpa: "(mất âm cuối)", reason: "contrast" } }),
  TGT("right", ["ɹ", "aɪ", "t"]));
console.log("SAMPLE right notes:", right.notes.join(" || "));
check("A right: day hien [ɹ aɪ t] (v298: khoi phuc ɹ)", right.phones.map(p => p.t).join("|") === "ɹ|aɪ|t", JSON.stringify(right.phones));
check("A right: r + aɪ xanh, t do (dung anh Linh)", /is-good/.test(right.phones[0].cls) && /is-good/.test(right.phones[1].cls) && /is-bad/.test(right.phones[2].cls), right.phones.map(p => p.cls).join(" // "));
check("A right: aria-label + data-ipa deu 'ɹ', khong 'r' thuong (v298)", right.phones[0].aria.includes("Âm ɹ ") && right.phones[0].ipa === "ɹ" && right.phones[0].t === "ɹ" && /ɹ/.test(JSON.stringify(right.phones)), JSON.stringify(right.phones));
check("A right: lop dau + ghi chu hien ɹ, khong con /r/ thay ɹ (v298)", /ɹ/.test(right.firstText + "|" + right.notes.join("|")) && !/\/r\//.test(right.firstText + "|" + right.notes.join("|")), right.firstText + " || " + right.notes.join(" || "));

const write = render("en", R(.63, [W("write", .26, [P("ɹ", .2, 1.8), P("aɪ", .95, 1.8), P("t", .95, 1.8)])]),
  { words: [{ text: "write", syllables: [{ phones: [{ ipa: "ɹ" }, { ipa: "aɪ" }, { ipa: "t" }], stress: 1 }] }] });
check("A write: r do (nguoc right), aɪ/t xanh", /is-bad/.test(write.phones[0].cls) && /is-good/.test(write.phones[1].cls) && /is-good/.test(write.phones[2].cls), write.phones.map(p => p.cls).join(" // "));
check("A write: dong ✗ ghi /ɹ/ dau tu (v298)", /\/ɹ\/ đầu/.test(write.notes[0]), write.notes.join(" || "));

const three = render("tc", R(.8, [W("three", .8, [P("θ", .95, 1.8), P("ɹ", .95, 1.8), P("i", .95, 1.8)])]), TGT("three", ["θ", "ɹ", "i"]));
check("A three TC: [θ ɹ i] xanh het (v298: khoi phuc ɹ)", three.phones.map(p => p.t).join("|") === "θ|ɹ|i" && three.phones.every(p => /is-good/.test(p.cls)), JSON.stringify(three.phones));

const t5 = render("t5", R(.6, [W("right", .26, [P("ɹ", .95, 1.8), P("aɪ", .9, 1.8), P("t", .45, .9)])]), TGT("right", ["ɹ", "aɪ", "t"]));
check("A T5 right: giong EN (ɹ xanh, t do) (v298)", t5.phones.map(p => p.t).join("|") === "ɹ|aɪ|t" && /is-bad/.test(t5.phones[2].cls), JSON.stringify(t5.phones));

const zhEr = render("zh", R(.6, [W("点儿", .5, [P("d", .95), P("i", .95), P("ɑɻ", .1)])]),
  { words: [{ text: "点儿", syllables: [{ phones: [{ ipa: "d" }, { ipa: "i" }, { ipa: "ɑɻ" }] }] }] });
check("A ZH erhua: ɻ GIU NGUYEN (khong doi thanh r)", zhEr.phones.some(p => p.t.includes("ɻ")), JSON.stringify(zhEr.phones));

const tp = render("tp", R(.6, [W("라디오", .5, [P("ɾ", .95), P("a", .95), P("d", .95), P("i", .95), P("o", .95)])]),
  { words: [{ text: "라디오", syllables: [{ phones: [{ ipa: "ɾ" }, { ipa: "a" }, { ipa: "d" }, { ipa: "i" }, { ipa: "o" }] }] }] });
check("A TP radio: am r hien 'r' thuong", tp.phones[0].t === "r" || tp.phones[0].t === "ɾ", JSON.stringify(tp.phones));

/* contrast 2 chieu: ɹ→l va l→ɹ deu hien /ɹ/ (v298) */
const conRL = render("en", R(.6, [W("right", .3, [P("ɹ", .3, 1.8), P("aɪ", .95, 1.8), P("t", .95, 1.8)])],
  { _contrast: { passed: false, wordIdx: 0, phoneIdx: 0, altIpa: "l", altText: "light", targetText: "right", targetIpa: "ɹ" } }), TGT("right", ["ɹ", "aɪ", "t"]));
check("A contrast ɹ→l: ghi chu hien /ɹ/, khong /r/ (v298)", /\/ɹ\//.test(conRL.notes.join(" ")) && !/\/r\//.test(conRL.notes.join(" ")), conRL.notes.join(" || "));
const conLR = render("en", R(.6, [W("light", .3, [P("l", .3, 1.8), P("aɪ", .95, 1.8), P("t", .95, 1.8)])],
  { _contrast: { passed: false, wordIdx: 0, phoneIdx: 0, altIpa: "ɹ", altText: "right", targetText: "light", targetIpa: "l" } }), TGT("light", ["l", "aɪ", "t"]));
check("A contrast l→ɹ: 'Nghe gan nhu /ɹ/' (v298)", /Nghe gần như \/ɹ\//.test(conLR.notes.join(" ")), conLR.notes.join(" || "));

/* am yeu + AI chips/verdict hien /ɹ/ (v298) */
const weak = ev(`pronWeakSymInfo("en","ɹ").symVi`);
check("A am yeu: symVi hien 'am /ɹ/' (v298)", /âm \/ɹ\//.test(String(weak)), String(weak));
const chips = JSON.parse(ev(`(function(){
  var h=pronWordChipsHTML([{word:"right",ok:false},{word:"cat",ok:true}],
    [{word:"right",heard:"righ",sound:"t"}],
    {words:[{word:"right",ok:false},{word:"cat",ok:true}],issues:[{word:"right",heard:"righ",sound:"t"}],transcript:"righ",score:56},"en");
  var tmp=document.createElement("div");tmp.innerHTML=h;
  return JSON.stringify({text:tmp.textContent.replace(/\\s+/g," ")});})()`));
check("A chips AI: khong (ɹ), dong sua co /t/ + meo", !/ɹ/.test(chips.text) && /\/t\/:/.test(chips.text), chips.text);

/* ============ B. Ghi chú rút gọn — ca right/test ============ */
check("B right: dung 1 dong sua (V311-SCORE-1: bo 2 dong tong ket)", right.notes.length === 1, right.notes.join(" || "));
check("B right y1: dong sua chi /t/ cuoi (co vi tri), khong dong liet ke", right.notes[0].startsWith("/t/ cuối trong “right”:") && !/Đã đạt:|Chưa đạt:/.test(right.notes[0]), right.notes[0]);
check("B right y2: am xanh /ɹ/ /aɪ/ khong bi liet ke trong ghi chu (V311-SCORE-1)", !/\/ɹ\/|\/aɪ\//.test(right.notes.join(" ")), right.notes.join(" || "));
check("B right y3: 1 dong sua /t/ — do dau (may nghe thanh righ) + sua the nao (meo luoi/hoi)",
  /máy nghe thành “righ”/.test(right.notes[0]) && /Đầu lưỡi/.test(right.notes[0]) && /đừng nuốt/.test(right.notes[0]), right.notes[0]);
check("B right: moi am do toi da 2 dong sua (thuc te 1)", right.notes.length === 1, right.notes.join(" | "));
check("B right: khong dong lap/đệm", !right.notes.some(n => /cách sửa ở|Nghe gần giống|chú ý âm/.test(n)), right.notes.join(" || "));
bannedIn(right.notes, "right");

const testA = render("en", R(.7, [W("test", .5, [P("t", .3, .9), P("ɛ", .9, 1.8), P("s", .9, 1.8), P("t", .95, 1.8)])]), TGT("test", ["t", "ɛ", "s", "t"]));
const testB = render("en", R(.7, [W("test", .5, [P("t", .95, 1.8), P("ɛ", .9, 1.8), P("s", .9, 1.8), P("t", .3, .9)])]), TGT("test", ["t", "ɛ", "s", "t"]));
check("B test dau-do: chi 1 dong sua /t/ dau, khong liet ke /t/ cuoi da dat (V311-SCORE-1)", testA.notes.length === 1 && testA.notes[0].startsWith("/t/ đầu trong “test”:") && !/\/t\/ cuối/.test(testA.notes[0]) && !/Đã đạt:|Chưa đạt:/.test(testA.notes[0]), testA.notes.join(" || "));
check("B test cuoi-do: chi 1 dong sua /t/ cuoi, khong liet ke /t/ dau da dat (V311-SCORE-1)", testB.notes.length === 1 && testB.notes[0].startsWith("/t/ cuối trong “test”:") && !/\/t\/ đầu/.test(testB.notes[0]) && !/Đã đạt:|Chưa đạt:/.test(testB.notes[0]), testB.notes.join(" || "));
check("B test: dong sua ghi ro vi tri am trong tu", testA.notes.some(n => n.startsWith("/t/ đầu trong “test”")) && testB.notes.some(n => n.startsWith("/t/ cuối trong “test”")), testA.notes.join(" || ") + " // " + testB.notes.join(" || "));
bannedIn(testA.notes.concat(testB.notes), "test 2 chieu");

const writeNotes = render("en", R(.63, [W("write", .26, [P("ɹ", .95, 1.8), P("aɪ", .30, 1.8), P("t", .45, .9)])]),
  { words: [{ text: "write", syllables: [{ phones: [{ ipa: "ɹ" }, { ipa: "aɪ" }, { ipa: "t" }], stress: 1 }] }] });
check("B write: 2 am do → 2 dong sua (moi am 1 dong) (V311-SCORE-1: bo 2 dong tong ket)", writeNotes.notes.length === 2 && writeNotes.notes.some(n => n.includes("/aɪ/")) && writeNotes.notes.some(n => n.includes("/t/")), writeNotes.notes.join(" || "));

/* kho tip: 208 muc, moi muc ≤30 tu, 0 thuat ngu kho */
/* SUA 25/12 v318 (doi chieu + ache): 194->195 — them tip "ɯ" vao PRON_TIP_TP (index.html) de v295 du 28/28 am TP; tip moi 15 tu, 0 muc >30 tu */
/* SUA 30/12 v330 PR-SYS: 195->208 — them 13 tip EN: 4 am My (ɝ, ɪr, ɛr, ʊr) + 9 am Anh dai/diphthong (ɒ, ɑː, ɔː, ɜː, uː, ɪə, eə, ʊə, əʊ); 0 tip bi xoa, tip dai nhat 26 tu, 0 muc >30 tu */
const tips = JSON.parse(ev(`(function(){
  var out=[];
  ["en","zh","tp"].forEach(function(l){
    var T=PronScore.guidance.TIPS[l]||{};
    Object.keys(T).forEach(function(k){out.push(l+":"+k+":"+T[k]);});
    Object.keys(PronScore.guidance.PAIR[l]||{}).forEach(function(k){out.push(l+":pair:"+k+":"+PronScore.guidance.PAIR[l][k]);});
  });
  Object.keys(PronScore.guidance.ZH_TONE||{}).forEach(function(k){out.push("zh:tone:"+k+":"+PronScore.guidance.ZH_TONE[k]);});
  Object.keys(PronScore.guidance.TP_TENSE||{}).forEach(function(k){out.push("tp:tense:"+k+":"+PronScore.guidance.TP_TENSE[k]);});
  Object.keys(PronScore.guidance.TP_FINAL||{}).forEach(function(k){out.push("tp:final:"+k+":"+PronScore.guidance.TP_FINAL[k]);});
  return JSON.stringify(out);})()`));
console.log("TIP COUNT:", tips.length);
const longTips = tips.filter(t => t.split(":").slice(2).join(":").split(/\s+/).length > 30);
check("B kho tip: 208 muc, 0 muc > 30 tu", tips.length === 208 && longTips.length === 0, "count=" + tips.length + " long=" + longTips.join(" | "));
const tipBanned = [];
tips.forEach(t => BANNED.forEach(b => { if (t.includes(b)) tipBanned.push(b + " :: " + t); }));
check("B kho tip: 0 thuat ngu kho/cau mo ho", tipBanned.length === 0, tipBanned.join(" | "));

/* ============ Ngân sách lớp đầu (QT-34) ============ */
check("QT-34 right: lop dau ≤65 tu (thuc te " + right.firstWords + ")", right.firstWords <= 65, right.firstText);
const think = render("en", R(.82, [W("think", .4, [P("θ", .9, .4), P("ɪ", .95), P("ŋ", .95), P("k", .95)])]));
check("QT-34 think: lop dau ≤65 tu (thuc te " + think.firstWords + ")", think.firstWords <= 65, think.firstText);
check("QT-34 lop dau chi 1 % (verdict), khong so ky thuat", (right.firstText.match(/%/g) || []).length === 1 && !/dBFS|RMS|accuracy/.test(right.firstText), right.firstText);

/* ============ D. QT-34 8 chỗ + luồng 7 màn + preload ============ */
function fnBody(name) {
  const i = html.indexOf("function " + name + "(");
  if (i < 0) return "";
  const j = html.indexOf("\nfunction ", i + 10);
  return html.slice(i, j < 0 ? i + 20000 : j);
}
for (const [slot, fin] of [["tcSp10Slot", "tcSpeakFinish"], ["tpSp10Slot", "tpSpeakFinish"]]) {
  const i = html.indexOf('id="' + slot + '"');
  check("D1 " + slot + " trong <details> (noi tu do gap)", i > 0 && html.lastIndexOf("<details", i) > html.lastIndexOf("</details>", i));
  const j = html.indexOf('id="' + fin + '"');
  check("D1 nut Xong " + fin + " ngoai details", j > 0 && html.lastIndexOf("</details>", j) > i);
}
check("D1 khong con <h3>2. Noi tu do lo", !/<h3>2\. Nói tự do/.test(html));
check("D1 khong con <h3>3. Tu doi chieu lo", !/<h3>3\. Tự đối chiếu/.test(html));
check("D2 zhSp10Slot trong <details>", (() => { const i = html.indexOf('id="zhSp10Slot"'); return i > 0 && html.lastIndexOf("<details", i) > html.lastIndexOf("</details>", i); })());
check("D2 video chaohoi trong <details>", /<summary><b>Xem video bài này<\/b><\/summary>/.test(html));
check("D3 percV294 trong <details> o renderPronSrs", /Luyện thêm: nghe phân biệt âm này<\/b><\/summary><div id="percV294">/.test(html));
check("D4 caveat giong may chi khi st.idx===0", /st\.idx === 0 \? ' Giọng máy/.test(html));
check("D4 caveat phien am ZH/TP chi khi st.idx===0", /\(tr === "zh" \|\| tr === "tp"\) && st\.idx === 0/.test(html));
for (const name of ["renderPronLesson", "renderTrackPron"]) {
  const b = fnBody(name);
  check("D5 " + name + ": guong sau khoi cau (sen)", b.indexOf('pronP3BlockHTML(l, "sen"') >= 0 && b.indexOf("phMirrorOpen") > b.indexOf('pronP3BlockHTML(l, "sen"'));
}
check("7 man: PRON_FLOW_SCREEN_NAMES = 7", ev("PRON_FLOW_SCREEN_NAMES.length") === 7);
check("7 man: renderPronLesson kep sub 0..6", /Math\.min\(6, Math\.max\(0, l\.sub/.test(fnBody("renderPronLesson")));
check("7 man: renderTrackPron kep sub 0..6", /Math\.min\(6, Math\.max\(0, \(typeof l\.sub/.test(fnBody("renderTrackPron")));
check("7 man: tieu de man dang x/7", /Màn " \+ \(sub \+ 1\) \+ "\/7/.test(html));
const hasPreload = (name) => /pronPreload\(/.test(fnBody(name));
const PRELOAD_FNS = ["renderPron", "renderTrackPron", "renderPronLesson", "renderPronDiag",
  "renderPronSupra", "renderPronSrs", "renderWeakEx", "renderZhSandhi", "renderZhSpeak",
  "renderTcSpeak", "renderTpSpeak", "renderSkillSpeak", "pronVocabRefill", "pronPerceptionWire"];
for (const f of PRELOAD_FNS) check("preload co trong " + f, hasPreload(f), f);
check("preload: bien am TP goi pronPreload(tp)", /kind === "sandhi"\) \{ pronPreload\("tp"\)/.test(html));
check("preload: the tu buoc>=3 tai truoc (pronVocabRefill)", /vk\.step >= 3\) pronPreload\(track/.test(html));
check("preload: T5 dung model en", /track === "t5" \? "en" : track/.test(html));

done();
