"use strict";
/* v296: ket qua cham tung am sau anh Linh 12:45 12/12/2026.
   (A) Du lieu: khoi phuc 5630 am ɹ onset EN bi strip-all xoa (write du ɹ-aɪ-t
       moi key, mau red/very/three/car/card, census targets 2012 + vocab 3618,
       moi ɹ EN truoc nguyen am, alt meta EN khop phoneIdx, perception r).
   (B) Giao dien/ghi chu: mau do/xanh dam tung am tach biet (ca hon hop write
       2 chieu, xam chua do + legend), lop dau SRS khong tuong so (so ky thuat
       trong details), khong cap ghi chu lap ca-tu/diem-tong, kho meo 0 thuat
       ngu kho, mau EN/TC/ZH/TP/T5, AI VIP chips/verdict/ZH, prompt AI doi thuong.
   Gop tu scratch-v296/probe_a_data.js + probe_b_ui_notes.js, khong phu thuoc scratch.
   Chay: NODE_PATH=~/workspace/tools/jsdomtest/node_modules node test_v296_pron_result.js */
const fs = require("fs"), path = require("path"), vm = require("vm");
const { load, checker } = require(path.join(__dirname, "v294_harness.js"));
const { w, doc, html, loadErr, ev } = load();
const { check, done } = checker();
if (loadErr) { console.log("LOADERR " + loadErr.stack); process.exit(2); }

/* ===== A. Du lieu target EN: ɹ onset khoi phuc ===== */
(function dataA() {
  const ctx = { window: {}, console }; ctx.globalThis = ctx; vm.createContext(ctx);
  for (const f of ["pronunciada-targets.js", "pronunciada-vocab-en.js",
                   "pronunciada-vocab-tc.js", "pronunciada-vocab-zh.js",
                   "pronunciada-vocab-tp.js", "pron-v294-perception-en.js"])
    vm.runInContext(fs.readFileSync(path.join(__dirname, f), "utf8"), ctx, { filename: f });
  const W = ctx.window, T = W.PRON_TARGETS, M = W.PRON_ALT_META, VE = W.PRON_VOCAB_TARGETS_EN;
  const seq = t => t.words.map(x => x.syllables.flatMap(s => s.phones.map(p => p.ipa)));
  const flat = t => seq(t).flat();
  check("A globals targets/meta/vocab-en co mat", !!(T && M && VE));
  const samples = { write: ["ɹ","aɪ","t"], red: ["ɹ","ɛ","d"], very: ["v","ɛ","ɹ","i"],
    three: ["θ","ɹ","i"], car: ["k","ɑ"], card: ["k","ɑ","d"], teacher: ["t","i","tʃ","ɜ˞"] };
  for (const [word, want] of Object.entries(samples)) {
    const hits = [];
    if (VE[word]) hits.push(["vocab:" + word, VE[word]]);
    for (const [k, v] of Object.entries(T))
      if (k.startsWith("en:") && v.text.toLowerCase() === word) hits.push([k, v]);
    const bad = hits.filter(([, v]) => JSON.stringify(flat(v)) !== JSON.stringify(want))
                    .map(([k, v]) => k + ":" + flat(v).join("-"));
    check("A mau " + word + " = " + want.join("-") + " (" + hits.length + " key EN)",
      hits.length >= 1 && bad.length === 0, bad.join(" | ") || "khong co key");
  }
  /* write du ɹ-aɪ-t o MOI key lien quan (targets base+alt + vocab) */
  let writeKeys = 0, writeBad = [];
  for (const [k, v] of Object.entries(T))
    if (v.text.toLowerCase() === "write") { writeKeys++;
      if (JSON.stringify(flat(v)) !== JSON.stringify(samples.write)) writeBad.push(k + ":" + flat(v)); }
  for (const [k, v] of Object.entries(VE))
    if (k.toLowerCase() === "write") { writeKeys++;
      if (JSON.stringify(flat(v)) !== JSON.stringify(samples.write)) writeBad.push("vocab:" + k); }
  check("A write du ɹ-aɪ-t moi key (" + writeKeys + " key)", writeKeys >= 1 && writeBad.length === 0, writeBad.join(" | "));
  /* census ɹ onset EN: targets 2247 + vocab 4951 = 7198; moi ɹ truoc nguyen am (SUA 26/12 v320: targets 2246->2247, tong 7197->7198 do v320 sinh lai targets — the "ardour" (en:exs:ɑ::0) nay phien am /ɑ-ɹ-d-ɜ˞/ them 1 ɹ, khop IPA the tu /ˈɑːɹdɚ/; do bang ham census that; SUA 25/12 v318 GA-fix: vocab 4946->4951, +5 onset-ɹ tu 15 the CEFR-J v1.6 — storey x1 (/ˈstɔːɹi/, ɹ truoc /i/), programer x2 + programing x2 (/pɹoʊɡɹæm.../, 2 ɹ/the), do bang ham census that — probe_en.js, khop GA run 51764706449; targets 2246 khong doi; SUA 23/12 v315 F5a: vocab 4943->4946, +3 the moi co onset-ɹ: hang out with friends (friends /fɹɛndz/), try new food (try /tɹaɪ/), recess (/ɹiˈsɛs/)) */
  const VOWELS = new Set(["i","ɪ","e","ɛ","æ","a","ɑ","ɒ","ɔ","o","ʊ","u","ʌ","ə","ɜ",
    "aɪ","aʊ","ɔɪ","eɪ","oʊ","ɪə","eə","ʊə","iː","uː","ɑː","ɔː","ɜː","ɜ˞","ə˞"]);
  let rhoticT = 0, rhoticV = 0, codaBad = [];
  const scan = (t, isVocab) => { for (const word of seq(t)) word.forEach((p, i) => {
    if (p === "ɹ") { if (isVocab) rhoticV++; else rhoticT++;
      if (!(i + 1 < word.length && VOWELS.has(word[i + 1]))) codaBad.push(t.text + ":" + word.join("-")); } }); };
  for (const [k, v] of Object.entries(T)) if (k.startsWith("en:")) scan(v, false);
  for (const v of Object.values(VE)) scan(v, true);
  check("SUA 01/01 v335: vocab 4957->4960, tong 7204->7207 do +3 onset-ɹ trong 15 target moi (tranquility t-ɹ-æ, pressurization p-ɹ-ɛ, pressurize p-ɹ-ɛ — do bang ham census that); SUA 31/12 v332: vocab 4955->4957, tong 7202->7204 do +2 target moi co ɹ (storybooks, telegraph); SUA 30/12 v330: vocab 4954->4955, tong 7201->7202 do sua entry orthopaedics trong pronunciada-vocab-en.js (v329 garbled ɔ-θ-oʊ-p-ɛ-d-ɪ-k-s -> dung ɔ-ɹ-θ-ə-p-i-d-ɪ-k-s, +1 ɹ; do bang ham census that); A census ɹ EN targets=2247 vocab=4960 tong=7207", /* SUA 28/12 v323: vocab 4951->4954, tong 7198->7201 do v323 sua target G2P (+3 ɹ onset: irately, luridly, surreptitious — do bang ham census that, probe_census_v323.js); codaBad van 1 (ardour), phuong an (b) khong them coda moi */
    rhoticT === 2247 && rhoticV === 4960 && rhoticT + rhoticV === 7207,
    "targets=" + rhoticT + " vocab=" + rhoticV);
  /* SUA 20/12 v308 Dot C (C0): vocab 3618->4943 (+1325 ɹ onset tu 5196 target EN moi sinh du; targets 2246 khong doi, codaBad=0). */
  /* SUA 20/12 v308 vong 3 (integrator): targets 2012->2246, tong 5630->5864 do that — G3b sinh lai targets (+82: spk EN +58 cau, TC +24; targets 8393->8475, enKeys 2333->2391); +234 ɹ deu tu 58 cau spk EN moi (moi cau nhieu tu chua ɹ dau am tiet; chung minh bang census tren sandbox pre-G3b: rhoticT=2012, totalT=8393); vocab giu 3618, codaBad=0. */
  /* SUA 17/12 v305: vocab 3616->3618 (+2 ɹ onset tu the W3 v8 Daily Routine: "get ready" (ready ɹ-ɛ-d-i) + "chat with friends" (friends f-ɹ-ɛ-n-d-z); pronunciada-vocab-en.js them 6 key W3, 0 xoa/doi, targets 2012 khong doi) */
  /* SUA 26/12 v320: 1 coda hop le duy nhat — ɹ trong "ardour" /ɑ-ɹ-d-ɜ˞/ (en:exs:ɑ::0 "Nothing could dampen her youthful ardour for painting..."), ɹ truoc /d/ nhung la rhotic My dung (khop IPA the tu /ˈɑːɹdɚ/), do bang ham census that; khong mo long — chi dung 1 coda nay. */
  check("SUA 30/12 v330: 2 coda hop le — ardour /ɑ-ɹ-d-ɜ˞/ + orthopaedics /ɔ-ɹ-θ/ (ɹ My truoc /θ/, dung nhu ardour; entry orthopaedics da sua dung o v330); A moi ɹ EN la onset (truoc nguyen am), tru 2 coda hop le ardour /ɑ-ɹ-d-ɜ˞/ + orthopaedics /ɔ-ɹ-θ/", codaBad.length === 2 && codaBad.some(function(x){return x.indexOf("ardour")>=0&&x.indexOf(":ɑ-ɹ-d-ɜ˞")>=0;}) && codaBad.some(function(x){return x.indexOf("orthopaedics")>=0&&x.indexOf(":ɔ-ɹ-θ-")>=0;}), codaBad.slice(0, 5).join(" | "));
  /* alt meta EN: phoneIdx tro dung targetIpa/altIpa ca hai phia, 0 rong */
  const vocabs = { en: VE, tc: W.PRON_VOCAB_TARGETS_TC, zh: W.PRON_VOCAB_TARGETS_ZH, tp: W.PRON_VOCAB_TARGETS_TP };
  const resolve = key => { if (T[key]) return T[key];
    const p = key.split(":"); return p[1] === "vocab" ? vocabs[p[0]][p.slice(2).join(":")] : null; };
  let metaChecked = 0, metaBad = [];
  for (const [key, m] of Object.entries(M)) {
    if (!key.startsWith("en:") || m.phoneIdx < 0) continue;
    for (const [kkey, ipa] of [[key.slice(0, -4), m.targetIpa], [key, m.altIpa]]) {
      if (ipa === "") { metaBad.push(key + " rong"); continue; }
      const t = resolve(kkey);
      if (!t) { metaBad.push(key + " khong resolve " + kkey); continue; }
      metaChecked++;
      if (seq(t)[m.wordIdx][m.phoneIdx] !== ipa) metaBad.push(key + " " + kkey);
    }
  }
  check("A alt meta EN khop phoneIdx (" + metaChecked + " phia), 0 rong/lec", metaChecked > 0 && metaBad.length === 0, metaBad.slice(0, 5).join(" | "));
  const seen = {};
  for (const it of W.PRON_PERCEPTION_V294_EN.items) for (const o of it.options) seen[o.text] = o.transcription;
  const percBad = ["right","rice","three","very","tree","thread"].filter(x => seen[x] && !seen[x].includes("ɹ")); /* SUA 13/12 v299: transcription perception EN nay dung ɹ (broad ɹ Agent B) */
  check("A perception EN tu chua r giu ɹ trong transcription (SUA 13/12 v299)", percBad.length === 0, percBad.join(","));
  /* cache v296: duong tinh literal (bump sau thay duoc), phu dinh dung so hoc
     de bulk bump khong lat assert phu dinh (bay v228) */
  const sw = fs.readFileSync(path.join(__dirname, "sw.js"), "utf8");
  const nNew = (sw.match(/ielts-cache-v355/g) || []).length; /* SUA 30/12 v328 GA-fix: bump cache v340->v341 (P3, bo sung ghi chu SUA — dong nay tung la v340) */
  const nOld = (sw.match(new RegExp("ielts-cache-v" + (300 - 1), "g")) || []).length;
  check("A sw.js cache v300 dung 1, v299 con 0 (SUA 13/12 v300: bump cache v299->v300 + pin; SUA 30/12 v329: cache v341->v342)", nNew === 1 && nOld === 0, "v300=" + nNew + " v299=" + nOld); /* SUA 13/12 v300: bump cache v299->v300 + pin (phu dinh so hoc 299-1 -> 300-1, doi tuong cu nay la v299) */ /* SUA 13/12 v299: bump cache v298->v299 + pin (phu dinh so hoc 298-1 -> 299-1, doi tuong cu nay la v298) */ /* SUA 12/12 v297: bump cache v296->v297 + pin */ /* SUA 13/12 v298: bump cache v297->v298 + pin (phu dinh so hoc 297-1 -> 298-1, doi tuong cu nay la v297) */
})();

/* ===== B. Giao dien/ghi chu ===== */
function render(lang, result, target) {
  return JSON.parse(ev(`(function(){
    var el=document.createElement("div");document.body.appendChild(el);
    var check=PronScore.renderPhonemeResult(el,${JSON.stringify(result)},{lang:${JSON.stringify(lang)},target:${JSON.stringify(target||null)}});
    var phs=[].slice.call(el.querySelectorAll(".pron-ipa .pron-ph"));
    var first=el.innerHTML.split("<details")[0];
    var tmp=document.createElement("div");tmp.innerHTML=first;
    return JSON.stringify({passed:check.passed,reasons:check.reasons,html:el.innerHTML,
      firstText:tmp.textContent.replace(/\\s+/g," "),
      detailText:(el.querySelector("details.pron-detail")||{textContent:""}).textContent.replace(/\\s+/g," "),
      phones:phs.map(function(b){var cl=b.cloneNode(true);var t=cl.querySelector(".pron-tense");if(t)t.remove();
        return {t:cl.textContent,cls:b.className,aria:b.getAttribute("aria-label")};}),
      notes:[].slice.call(el.querySelectorAll(".pron-notes li")).map(function(li){return li.textContent;}),
      legend:(el.querySelector(".pron-legend")||{textContent:""}).textContent});
  })()`));
}
const P=(ipa,prob,score)=>score===undefined?{ipa,prob}:{ipa,prob,score};
const W=(text,prob,phones,extra)=>Object.assign({text,prob,phones},extra||{});
const R=(total,words,extra)=>Object.assign({scores:{total},prob:total,words},extra||{});

/* 1. write hon hop: ɹ dat xanh, aɪ/t truot do - du 3 am dung thu tu (anh Linh) */
const write1 = render("en", R(.63,[W("write",.26,[P("ɹ",.95,1.8),P("aɪ",.30,1.8),P("t",.45,.9)])]),
  {words:[{text:"write",syllables:[{phones:[{ipa:"ɹ"},{ipa:"aɪ"},{ipa:"t"}],stress:1}]}]});
check("write du 3 am ɹ/aɪ/t dung thu tu (v298: khoi phuc ɹ, dao v297)", write1.phones.map(p=>p.t).join("|")==="ɹ|aɪ|t", JSON.stringify(write1.phones));
check("write ɹ xanh, aɪ+t do", /is-good/.test(write1.phones[0].cls)&&/is-bad/.test(write1.phones[1].cls)&&/is-bad/.test(write1.phones[2].cls),
  write1.phones.map(p=>p.cls).join(" // "));
check("write ghi chu du 2 dong sua cho 2 am do (V311-SCORE-1: bo han 2 dong tong ket)", write1.notes.length===2 && write1.notes.some(n=>n.includes("/aɪ/")) && write1.notes.some(n=>n.includes("/t/")) && !write1.notes.some(n=>n.includes("/ɹ/")) && !write1.notes.some(n=>/Đã đạt:|Chưa đạt:/.test(n)), write1.notes.join(" | "));
check("write KHONG cap lap ca-tu/diem-tong", !write1.notes.some(n=>/Cả từ .* chưa đạt — sửa|Điểm tổng chưa đạt/.test(n)), write1.notes.join(" | "));
check("write lop dau chi 1 % (verdict), khong nguong/can", (write1.firstText.match(/%/g)||[]).length===1 && !/cần ≥|nấc|chuỗi/.test(write1.firstText), write1.firstText);
check("write so ky thuat nam trong details", /63%|cần ≥/.test(write1.detailText), write1.detailText);
console.log("SAMPLE write notes:", write1.notes.join(" || "));

/* nguoc lai: ɹ truot, aɪ/t dat */
const write2 = render("en", R(.8,[W("write",.8,[P("ɹ",.2,1.8),P("aɪ",.95,1.8),P("t",.95,1.8)])]));
check("write nguoc: ɹ do, aɪ/t xanh", /is-bad/.test(write2.phones[0].cls)&&/is-good/.test(write2.phones[1].cls)&&/is-good/.test(write2.phones[2].cls));
check("write nguoc ghi chu ɹ doi thuong (V311-SCORE-1: chi 1 dong sua)", write2.notes.length===1 && /cong lên/.test(write2.notes[0]) && !/nướu/.test(write2.notes[0]), write2.notes.join("|"));

/* am chua do: xam + legend ghi ro, khong gia xanh/do */
const unk = render("en", R(.5,[W("cat",.1,[{ipa:"k"},{ipa:"æ",prob:.95,score:1.8},{ipa:"t",prob:.1,score:1.8}])]));
check("chua do = is-unknown, xanh/do dung verdict", /is-unknown/.test(unk.phones[0].cls)&&/is-good/.test(unk.phones[1].cls)&&/is-bad/.test(unk.phones[2].cls), unk.phones.map(p=>p.cls).join("//"));
check("legend xam ghi ro", /Xám = máy chưa nghe rõ/.test(unk.legend), unk.legend);

/* CSS mau dam tach biet */
const css = ev(`(function(){var s=document.getElementById("pronScoreStyle");return s?s.textContent:"";})()`);
check("CSS do dam #B71C1C chu trang", /\.is-bad[^{]*\{[^}]*background:#B71C1C;color:#fff/.test(css), css.slice(0,300));
check("CSS xanh dam #146C2E chu trang", /\.is-good[^{]*\{[^}]*background:#146C2E;color:#fff/.test(css));
check("CSS xam unknown rieng", /\.is-unknown[^{]*\{[^}]*background:#ECEFF1/.test(css));
check("CSS tung am tach nhau margin + vien trong", /\.pron-ph\{[^}]*margin:0 \.05em/.test(css) && /inset 0 0 0 2px/.test(css));
check("CSS khong vet hong nhat cu, khong gach ca tu", !/#ffcdd2|#c8e6c9/i.test(css) && !/pron-word-bad\{border-bottom/.test(css));
check("CSS ai-seg do/xanh dam hon", html.includes(".ai-seg-red{background:#F5B7B1") && html.includes(".ai-seg-green{background:#A9DFBF"));

/* 2. SRS lop dau: psMsg cau ngan, khong %/nguong/nac/chuoi */
const srs = JSON.parse(ev(`(function(){
  var out={};
  window.__origJudge=pronSrsJudge; window.__origSave=saveState; window.__origRender=render;
  saveState=function(){}; render=function(){};
  pronSrsJudge=function(){return {done:false,streak:0,due:"2026-12-13"};};
  var l={key:"s:en:t"};
  pronSrsMark(l,false,"","",{passed:false,reasons:["điểm tổng 63% (cần ≥ 70%)"],worstPhone:{ipa:"t"},mainKind:"phone"});
  out.failPhone=l.psMsg;
  pronSrsMark(l,false,"","",{passed:false,reasons:["điểm tổng 63% (cần ≥ 70%)"],mainKind:"total"});
  out.failTotal=l.psMsg;
  pronSrsMark(l,false,"","",null);
  out.failSr=l.psMsg;
  pronSrsJudge=function(){return {done:false,streak:1,due:"2026-12-13"};};
  pronSrsMark(l,true,"","",null);
  out.pass=l.psMsg;
  pronSrsJudge=function(){return {done:true,streak:2};};
  pronSrsMark(l,true,"","",null);
  out.done=l.psMsg;
  pronSrsJudge=window.__origJudge; saveState=window.__origSave; render=window.__origRender;
  return JSON.stringify(out);
})()`));
console.log("SAMPLE SRS:", JSON.stringify(srs));
for (const [k,v] of Object.entries(srs))
  check("SRS "+k+" khong tuong so", !/%|cần ≥|nấc|chuỗi|\/2/.test(v), v);
check("SRS truot am do: sua am do + mai on lai", /sửa âm đỏ/.test(srs.failPhone) && /Mai ôn lại/.test(srs.failPhone), srs.failPhone);

/* scope don: word-only / total-only / ca hai chi 1 dong */
const wordOnly = render("en", R(.9,[W("think",.1,[P("θ",.95,1.8),P("ɪ",.95,1.8),P("ŋ",.95,1.8),P("k",.95,1.8)])]));
const totalOnly = render("en", R(.6,[W("think",.95,[P("θ",.95,1.8),P("ɪ",.95,1.8),P("ŋ",.95,1.8),P("k",.95,1.8)])]));
const bothScope = render("en", R(.6,[W("think",.1,[P("θ",.95,1.8),P("ɪ",.95,1.8)])]));
check("word-only 1 dong pham vi de hieu (V311-SCORE-1: bo 2 dong tong ket)", wordOnly.notes.length===1 && /Đọc liền cả từ “think” chưa đạt/.test(wordOnly.notes[0]), wordOnly.notes.join("|"));
check("total-only 1 dong pham vi de hieu (V311-SCORE-1: bo 2 dong tong ket)", totalOnly.notes.length===1 && /Đọc liền cả câu chưa đạt/.test(totalOnly.notes[0]), totalOnly.notes.join("|"));
check("word+total cung truot chi 1 dong pham vi (V311-SCORE-1: bo 2 dong tong ket)", bothScope.notes.length===1, bothScope.notes.join("|"));

/* 3. Kho meo: khong thuat ngu kho, do dai hop ly, mau tung track */
const HARD = /nướu|vòm mềm|vòm cứng|batchim|âm tiết|dây thanh|cuống lưỡi|mặt lưỡi|lưng lưỡi|ma sát|tắc-xát/i;
const tips = JSON.parse(ev(`(function(){
  var G=PronScore.guidance, out={};
  ["en","zh","tp"].forEach(function(l){out[l]=Object.entries(G.TIPS[l]).map(function(e){return e[0]+"="+e[1];});});
  out.zhTone=Object.values(G.ZH_TONE); out.tpTense=Object.values(G.TP_TENSE); out.tpFinal=Object.values(G.TP_FINAL);
  out.pair=[]; Object.values(G.PAIR).forEach(function(t){Object.values(t).forEach(function(v){out.pair.push(v);});});
  return JSON.stringify(out);
})()`));
for (const [k,arr] of Object.entries(tips)) {
  const bad = arr.filter(t=>HARD.test(t));
  check("meo "+k+" khong thuat ngu kho ("+arr.length+")", bad.length===0, bad.join(" | "));
}
const allTips = [...tips.en,...tips.zh,...tips.tp].map(t=>t.split("=").slice(1).join("="));
check("meo do dai 10-115 ky tu", allTips.every(t=>t.length>=10&&t.length<=115),
  allTips.filter(t=>t.length>115).join(" | "));
console.log("SAMPLE EN t:", tips.en.find(t=>t.startsWith("t=")));
console.log("SAMPLE TC(=EN) θ:", tips.en.find(t=>t.startsWith("θ=")));
console.log("SAMPLE ZH tɕʰ:", tips.zh.find(t=>t.startsWith("tɕʰ=")));
console.log("SAMPLE ZH tone3:", tips.zhTone[2]);
console.log("SAMPLE TP tense k:", tips.tpTense[0]);
console.log("SAMPLE TP final k:", tips.tpFinal[0]);

/* mau ghi chu render tung track EN/TC/ZH/TP/T5(=en) */
const samples = {
  EN: render("en", R(.8,[W("think",.8,[P("θ",.2,1.8),P("ɪ",.95,1.8),P("ŋ",.95,1.8),P("k",.95,1.8)])])),
  TC: render("tc", R(.8,[W("schedule",.8,[P("s",.95,1.8),P("k",.2,1.8),P("e",.95,1.8)])])),
  ZH: render("zh", R(.85,[W("你好",.8,[P("n",.95),P("i",.1),P("x",.95),P("aʊ",.95)],
    {syllables:[{text:"你",tone_expected:3,tone_heard:2,tone_prob:.02},{text:"好",tone_expected:3,tone_heard:3,tone_prob:.9}]})]),
    {words:[{text:"你好",syllables:[{phones:[{ipa:"n"},{ipa:"i"}]},{phones:[{ipa:"x"},{ipa:"aʊ"}]}]}]}),
  TP: render("tp", R(.85,[W("학교",.85,[P("h",.95),P("a",.95),P("k",.1),P("k",.95),P("pʰ",.1),P("o",.95)])]),
    {words:[{text:"학교",syllables:[{phones:[{ipa:"h"},{ipa:"a"},{ipa:"k"}]},{phones:[{ipa:"k",tense:true},{ipa:"pʰ"},{ipa:"o"}]}]}]}),
  T5: render("en", R(.8,[W("write",.8,[P("ɹ",.95,1.8),P("aɪ",.2,1.8),P("t",.95,1.8)])]))
};
for (const [k,v] of Object.entries(samples)) {
  console.log("SAMPLE "+k+" notes:", v.notes.join(" || "));
  check(k+" ghi chu khong thuat ngu kho + khong cap lap",
    v.notes.length>0 && v.notes.every(n=>!HARD.test(n)) && !v.notes.some(n=>/Cả từ.*chưa đạt — sửa|Điểm tổng chưa đạt/.test(n)),
    v.notes.join("|"));
  check(k+" lop dau 1 %", (v.firstText.match(/%/g)||[]).length===1, v.firstText);
}

/* v296 Linh 14:55 (DAO 21/12 V311-SCORE-1, Linh 06:49 21/12): ghi chu chi con
   dong sua tung am do — BO HAN 2 y liet ke "chua dat"/"da dat" bang chu (mau
   o da cho biet); am xanh khong bi liet ke trong ghi chu. Dung day mau tung track */
const threeIdeas = {
  EN: { bad: ["/θ/"], good: ["/ɪ/", "/ŋ/", "/k/"] },
  TC: { bad: ["/k/"], good: ["/s/", "/e/"] },
  ZH: { bad: ["/i/", "thanh 3"], good: ["/n/", "/x/", "/aʊ/", "thanh 3"] },
  TP: { bad: ["/k/", "/pʰ/"], good: ["/h/", "/a/", "/o/"] },
  T5: { bad: ["/aɪ/"], good: ["/ɹ/", "/t/"] } /* SUA 13/12 v298: khoi phuc ɹ (dao v297) */
};
for (const [k, exp] of Object.entries(threeIdeas)) {
  const v = samples[k];
  console.log("SAMPLE 3Y " + k + ":", v.notes.join(" || "));
  check(k + " SCORE-1: khong dong liet ke 'Đã đạt:'/'Chưa đạt:'", v.notes.every(n => !/Đã đạt:|Chưa đạt:/.test(n)), v.notes.join(" | "));
  check(k + " y1 am do co trong dong sua", exp.bad.every(x => v.notes.some(n => n.includes(x))), v.notes.join(" | "));
  check(k + " y2 am xanh khong bi liet ke trong ghi chu", exp.good.filter(x => !(k === "ZH" && x === "thanh 3")).every(x => !v.notes.some(n => n.includes(x))), v.notes.join(" | "));
  check(k + " y3 dung so dong sua = so am/chu do", v.notes.length === exp.bad.length, v.notes.join(" | "));
}
/* v296 Linh 15:33 (DAO 21/12 V311-SCORE-1): moi am do chi con 1 dong sua
   ngan (meo mieng/luoi/hoi) — BO cau lap chung chung "may nghe am nay chua
   ro (do chac chan thap)"; chi giu nguyen nhan CU THE: nghe thanh am khac
   ("Nghe gan nhu /e/") hoac thanh lech ("Dang nghe nhu thanh 2"). */
for (const [k, v] of Object.entries(samples)) {
  check(k + " moi am do co dong sua ngan, khong cau lap chung chung",
    v.notes.length > 0 && v.notes.every(n => !/máy nghe âm này chưa rõ \(độ chắc chắn thấp\)|máy chấm âm này chưa đạt/.test(n)),
    v.notes.join(" | "));
}
check("EN sua = tho dau luoi, khong cau lap chung chung", /Thò đầu lưỡi giữa hai răng/.test(samples.EN.notes[0]) && !/máy nghe âm này chưa rõ/.test(samples.EN.notes[0]), samples.EN.notes[0]);
check("TC sua = phan sau luoi, khong cau lap chung chung", /Phần sau của lưỡi/.test(samples.TC.notes[0]) && !/máy nghe âm này chưa rõ/.test(samples.TC.notes[0]), samples.TC.notes[0]);
check("ZH am /i/ sua khong cau lap; thanh giu nguyen nhan cu the 'nghe nhu thanh 2'",
  !/máy nghe âm này chưa rõ/.test(samples.ZH.notes[0]) && /Đang nghe như thanh 2/.test(samples.ZH.notes[1]) && /hạ giọng xuống thật thấp/.test(samples.ZH.notes[1]),
  samples.ZH.notes.join(" | "));
check("TP sua tung am cu the, khong cau lap chung chung", samples.TP.notes.every(n => !/máy nghe âm này chưa rõ/.test(n)) && /chặn lại rồi dừng/.test(samples.TP.notes[0]) && /Mím môi rồi bật/.test(samples.TP.notes[1]), samples.TP.notes.join(" | "));
check("T5/write 2 dong sua, khong cau lap chung chung", write1.notes.length === 2 && write1.notes.every(n => !/máy nghe âm này chưa rõ/.test(n)), write1.notes.join(" | "));

/* contrast that: am do nghe thanh am khac phai neu dung am do */
const writeCon = render("en", R(.6,[W("write",.3,[P("ɹ",.95,1.8),P("aɪ",.3,1.8),P("t",.95,1.8)])],
  { _contrast: { passed: false, wordIdx: 0, phoneIdx: 1, altIpa: "e", altText: "wet", targetText: "write", targetIpa: "aɪ" } }),
  {words:[{text:"write",syllables:[{phones:[{ipa:"ɹ"},{ipa:"aɪ"},{ipa:"t"}],stress:1}]}]});
console.log("SAMPLE contrast:", writeCon.notes.join(" || "));
check("contrast do dau = may nghe thanh /e/ (khong bia nguyen nhan khac)",
  writeCon.notes.some(n => /Nghe gần như \/e\//.test(n)), writeCon.notes.join(" | "));
check("contrast van co sua the nao", writeCon.notes.some(n => /Há miệng/.test(n)), writeCon.notes.join(" | "));

check("write chi 2 dong sua (aɪ+t), ɹ dat khong bi liet ke (V311-SCORE-1, dao v297/v298)",
  write1.notes.length === 2 && write1.notes[0].includes("/aɪ/") && write1.notes[1].includes("/t/") && !write1.notes.some(n => n.includes("/ɹ/")),
  write1.notes.join(" | "));

/* AI VIP be mat tu render */
const ai = JSON.parse(ev(`(function(){
  var chips=pronWordChipsHTML([{word:"think",ok:false},{word:"cat",ok:true}],
    [{word:"think",sound:"θ",heard:"sink"}],{words:[{word:"think",ok:false},{word:"cat",ok:true}],issues:[{word:"think",sound:"θ",heard:"sink"}],transcript:"sink cat",score:70},"en");
  var verdict=elsaSoundVerdictHTML("t","write",{words:[{word:"write",ok:false}],issues:[{word:"write",sound:"t",heard:"wry"}],transcript:"wry",score:50},false);
  var zh=elsaZhSyllableHTML({words:[{word:"妈",ok:false},{word:"好",ok:true}],toneIssues:[{char:"妈",pinyin:"mā",heardTone:3}]});
  return JSON.stringify({chips:chips,verdict:verdict,zh:zh});
})()`));
console.log("SAMPLE AI chips:", ai.chips.replace(/<[^>]+>/g," ").replace(/\s+/g," "));
console.log("SAMPLE AI verdict:", ai.verdict.replace(/<[^>]+>/g," ").replace(/\s+/g," "));
check("AI chips heading ngan + % giai thich trong details",
  /Từng từ: xanh = đúng, đỏ = chưa đúng/.test(ai.chips) && /<details[^>]*>.*Vì sao có %/.test(ai.chips) && !/suy ra từ kết quả nghe theo từ/.test(ai.chips.split("<details")[0]));
check("AI chips ghi chu co meo cu the (v297: bo 'chu y am', meo /θ/ cu the)", /\/θ\//.test(ai.chips) && /giữa hai răng/.test(ai.chips), ai.chips);
check("AI verdict cach sua doi thuong truoc details", /Cách sửa:/.test(ai.verdict.split("<details")[0]) && /chỗ lợi sau răng trên/.test(ai.verdict.split("<details")[0]), ai.verdict);
check("AI ZH ghi chu thanh doi thuong", /máy nghe như thanh 3/.test(ai.zh), ai.zh);
check("AI chips 3 y (V311-SCORE-1): khong dong liet ke, con dong sua think + /θ/ (v297: bo 'chu y am')",
  !/Đã đạt:|Chưa đạt:/.test(ai.chips) && /\/θ\//.test(ai.chips), ai.chips);
check("AI verdict 3 y (V311-SCORE-1): khong dong liet ke, con 'Cách sửa:'",
  !/Đã đạt:|Chưa đạt:/.test(ai.verdict) && /Cách sửa:/.test(ai.verdict), ai.verdict);
check("AI chips do dau = may nghe duoc sink, sua = meo /θ/ cu the (v297: bo 'chu y am')",
  /máy nghe được “sink”/.test(ai.chips) && /\/θ\//.test(ai.chips) && /giữa hai răng/.test(ai.chips), ai.chips);
check("AI verdict do dau = AI nghe duoc wry, sua = cach sua co meo",
  /AI nghe được “wry”/.test(ai.verdict) && /Cách sửa:/.test(ai.verdict), ai.verdict);
check("AI ZH 3 y (V311-SCORE-1): khong dong liet ke, con dong sua thanh (máy nghe như thanh 3)",
  !/Đã đạt:|Chưa đạt:/.test(ai.zh) && /máy nghe như thanh 3/.test(ai.zh), ai.zh);

/* prompt AI de hieu */
check("prompt AI co chi dan doi thuong", (html.match(/Nhận xét bằng tiếng Việt đời thường/g)||[]).length>=8,
  String((html.match(/Nhận xét bằng tiếng Việt đời thường/g)||[]).length));



done("v296");
