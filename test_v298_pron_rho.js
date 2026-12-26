"use strict";
/* v298 probe ROOT (Agent C — tích hợp): khôi phục ɹ chuẩn quốc tế ở mọi chỗ hiển thị.
   Gộp kiểm Agent A (probe_a_rho.js 94/94) + kiểm quét "không còn 'r' thay ɹ trong màn chấm".
   Quy ước v298 (Linh chốt 06:45 13/12/2026, đảo v297): hiển thị cho người học dùng ɹ;
   khóa tra cứu nội bộ giữ "r" (video/bài âm/target); ZH ɻ + pinyin "r" + RR TP giữ nguyên.
   Chạy: NODE_PATH=~/workspace/tools/jsdomtest/node_modules node test_v298_pron_rho.js */
const fs = require("fs"), path = require("path"), vm = require("vm");
const { load, checker } = require("./v294_harness.js");
const { w, doc, html, loadErr, ev } = load();
const { check, done } = checker();
check("load index.html", !loadErr, loadErr && loadErr.stack);
const R = "ɹ";

/* ---------- 1. File: số lượng ɹ + dispPhone identity + 1 replace duy nhất ---------- */
const idxSrc = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
check("index.html co 45 ky tu ɹ (SUA 20/12 v308 vong 3 (integrator): 42->44 do that — G6 I1b doi r->ɹ trong 2 chuoi IPA o index.html (/ˈθɝroʊ/ dong 15854, /ɹɪˈpɔːrt/ dong 15868); kiem ke Agent A + SUA 13/12 v299 B: +9 token gop ɪɹ/ɛɹ/ʊɹ x 3 danh sach PH_TOK_ORDER/SYL_VOWELS/SYL_MOUTH_MAP; SUA 13/12 v299 C: +13 do sua goc tach am tiet sylOnsetLen — code +3 (t3[2]==='ɹ', ['l','r','ɹ','w','j'], SYL_MOUTH_MAP 'ɹ':'lưỡi') + comment SUA +10; SUA 26/12 v319: 44->45 do V-US9 thêm video San Diego JEKYr4WRY88, slot /ʊɹ/ thêm 1 ký tự ɹ)", (idxSrc.match(/ɹ/g) || []).length === 45, "count=" + (idxSrc.match(/ɹ/g) || []).length);
check("dispPhone dinh nghia dung 1 lan, la identity", (idxSrc.match(/function dispPhone\(s\)/g) || []).length === 1 && idxSrc.includes('function dispPhone(s) { return String(s == null ? "" : s); }'));
check("chi con 1 replace(/ɹ/g,\"r\") — trong phoneKey (tra cuu, khong hien thi)", (idxSrc.match(/replace\(\/ɹ\/g, "r"\)/g) || []).length === 1 && idxSrc.includes("function phoneKey(s)"));
check("PH_TOK_ORDER co ɹ truoc \"r\"", idxSrc.includes('"l", "ɹ", "r", "w", "j"'));

/* ---------- 2. Helper tách hiển thị / khóa ---------- */
const dp = JSON.parse(ev(`JSON.stringify({a:dispPhone("ɹ"),b:dispPhone("/ˈɹaɪt/"),c:dispPhone("ɑɻ"),d:dispPhone("r"),e:phoneKey("ɹ"),f:phoneKey("/ˈɹaɪt/"),g:firstSymFromIpa("/ˈɹaɪt/"),h:dispSymKey("r"),i:dispSymKey("ɹ"),j:dispSymKey("l"),k:dispSymTrack("en","r"),l:dispSymTrack("tc","r"),m:dispSymTrack("t5","r"),n:dispSymTrack("zh","r"),o:dispSymTrack("tp","r"),p:phTokIpa("ɹaɪt").toks,q:phTokIpa("raɪt").toks,r:elsaSplitSyllables("/ˈɹaɪt/").map(function(s){return s.text;})})`));
check("dispPhone('ɹ')='ɹ', dispPhone('/ˈɹaɪt/')='/ˈɹaɪt/' (identity)", dp.a === "ɹ" && dp.b === "/ˈɹaɪt/", JSON.stringify(dp));
check("dispPhone('ɑɻ')='ɑɻ' (ZH ɻ khong doi), dispPhone('r')='r' (khoa/TP giu)", dp.c === "ɑɻ" && dp.d === "r", JSON.stringify(dp));
check("phoneKey('ɹ')='r', phoneKey('/ˈɹaɪt/')='/ˈraɪt/' (chi tra cuu)", dp.e === "r" && dp.f === "/ˈraɪt/", JSON.stringify(dp));
check("firstSymFromIpa('/ˈɹaɪt/')='r' (khoa bai am giu nguyen)", dp.g === "r", dp.g);
check("dispSymKey('r')='ɹ', dispSymKey('ɹ')='ɹ', dispSymKey('l')='l'", dp.h === "ɹ" && dp.i === "ɹ" && dp.j === "l", JSON.stringify(dp));
check("dispSymTrack: en/tc/t5 'r'->ɹ; zh/tp 'r' GIU NGUYEN", dp.k === "ɹ" && dp.l === "ɹ" && dp.m === "ɹ" && dp.n === "r" && dp.o === "r", JSON.stringify(dp));
check("phTokIpa('ɹaɪt')=['ɹ','aɪ','t']; phTokIpa('raɪt')=['r','aɪ','t']", JSON.stringify(dp.p) === '["ɹ","aɪ","t"]' && JSON.stringify(dp.q) === '["r","aɪ","t"]', JSON.stringify(dp));
check("elsaSplitSyllables('/ˈɹaɪt/')=['ɹaɪt'] (khong roi ɹ)", JSON.stringify(dp.r) === '["ɹaɪt"]', JSON.stringify(dp.r));

/* ---------- 3. Khóa tra cứu vẫn "r" (video/target/anchor) ---------- */
const tk = JSON.parse(ev(`JSON.stringify({a:pronTargetKey("en","word","ɹ",null),b:pronTargetKey("tc","word","ɹ",null),c:pronTargetKey("tc","exw","ɹ",0),d:pronTargetKey("en","exw","ɹ",0),e:pronFlowAnchorData("en","r").dispSym,f:pronFlowAnchorData("en","r").wordTargetKey,g:phStepGoal(0,"r"),h:phBtnHTML("r",false),i:(function(){try{return pronVideoEntry("en","ɹ").sym;}catch(e){return "ERR:"+e.message;}})()})`));
check("pronTargetKey('ɹ')='en:word:r' + tc='tc:word:r'", tk.a === "en:word:r" && tk.b === "tc:word:r", JSON.stringify(tk));
check("pronTargetKey exw 'ɹ' -> tc:exw:r:0 / en:exw:r:0", tk.c === "tc:exw:r:0" && tk.d === "en:exw:r:0", JSON.stringify(tk));
check("anchor EN 'r': dispSym='ɹ' NHUNG wordTargetKey='en:anchor:r:word'", tk.e === "ɹ" && tk.f === "en:anchor:r:word", JSON.stringify(tk));
check("phStepGoal(0,'r') hien /ɹ/, khong /r/", typeof tk.g === "string" && tk.g.includes("/ɹ/") && !tk.g.includes("/r/"), tk.g);
check("phBtnHTML('r') hien /ɹ/, data-s giu khoa 'r'", typeof tk.h === "string" && tk.h.includes("/ɹ/") && tk.h.includes('data-s="r"'), String(tk.h).slice(0, 300));
check("pronVideoEntry('en','ɹ') van tim video am /r/ (sym='r')", tk.i === "r", JSON.stringify(tk));
// target thật đầu ɹ (kiểm trực tiếp data file, harness không nạp PRON_TARGETS)
const ctx = { window: {}, console }; ctx.globalThis = ctx; vm.createContext(ctx);
for (const f of ["pronunciada-targets.js"]) vm.runInContext(fs.readFileSync(path.join(__dirname, f), "utf8"), ctx, { filename: f });
const T = ctx.window.PRON_TARGETS;
const flat = t => t.words.flatMap(x => x.syllables.flatMap(s => s.phones.map(p => p.ipa)));
check("target that tc:exw:r:0 + en:exw:r:0 co am dau ɹ", !!T["tc:exw:r:0"] && !!T["en:exw:r:0"] && flat(T["tc:exw:r:0"])[0] === "ɹ" && flat(T["en:exw:r:0"])[0] === "ɹ", JSON.stringify(T["tc:exw:r:0"] ? flat(T["tc:exw:r:0"]) : null));

/* ---------- 4. Màn chấm: không còn "r" thay ɹ (quét mọi bề mặt) ---------- */
function render(lang, result, target) {
  return JSON.parse(ev(`(function(){
    var el=document.createElement("div");document.body.appendChild(el);
    var chk=PronScore.renderPhonemeResult(el,${JSON.stringify(result)},{lang:${JSON.stringify(lang)},target:${JSON.stringify(target || null)}});
    var phs=[].slice.call(el.querySelectorAll(".pron-ipa .pron-ph"));
    var ipaEl=el.querySelector(".pron-ipa");
    var first=el.innerHTML.split("<details")[0];
    var tmp=document.createElement("div");tmp.innerHTML=first;
    return JSON.stringify({passed:chk.passed,html:el.innerHTML,
      ipaText:ipaEl?ipaEl.textContent.replace(/\\s+/g," "):"",
      ipaAria:ipaEl?ipaEl.getAttribute("aria-label"):"",
      dataIpa:phs.map(function(b){return b.getAttribute("data-ipa");}),
      firstText:tmp.textContent.replace(/\\s+/g," "),
      detailText:(el.querySelector("details.pron-detail")||{textContent:""}).textContent.replace(/\\s+/g," "),
      phones:phs.map(function(b){return {t:b.textContent,cls:b.className,aria:b.getAttribute("aria-label"),ipa:b.getAttribute("data-ipa")};}),
      notes:[].slice.call(el.querySelectorAll(".pron-notes li")).map(function(li){return li.textContent;})});
  })()`));
}
const P = (ipa, prob, score) => score === undefined ? { ipa, prob } : { ipa, prob, score };
const W = (text, prob, phones, extra) => Object.assign({ text, prob, phones }, extra || {});
const Rr = (total, words, extra) => Object.assign({ scores: { total }, prob: total, words }, extra || {});
const TGT = (text, phones) => ({ words: [{ text, syllables: [{ phones: phones.map(p => ({ ipa: p })), stress: 1 }] }] });
// Quét chung: dãy âm + aria + data-ipa + lớp đầu + ghi chú + chi tiết đều không còn "r" thay ɹ
function noRhoSub(name, r, wantPhones) {
  check(name + ": day hien [" + wantPhones.join(" ") + "] dung thu tu", r.phones.map(p => p.t).join("|") === wantPhones.join("|"), JSON.stringify(r.phones.map(p => p.t)));
  check(name + ": khong nut am nao hien 'r' thay ɹ", !r.phones.some(p => p.t === "r"), JSON.stringify(r.phones.map(p => p.t)));
  check(name + ": aria + data-ipa deu ɹ goc", r.ipaAria.includes(R) && JSON.stringify(r.dataIpa) === JSON.stringify(wantPhones), "aria=" + r.ipaAria + " dataIpa=" + JSON.stringify(r.dataIpa));
  check(name + ": lop dau + ghi chu + chi tiet khong con /r/ thay ɹ", !/\/r\//.test(r.firstText + "|" + r.notes.join("|") + "|" + r.detailText), (r.firstText + " || " + r.notes.join(" || ")).slice(0, 400));
  return r;
}
const rightT = TGT("right", ["ɹ", "aɪ", "t"]);
const rr = noRhoSub("EN right (anh Linh)", render("en", Rr(.56, [W("right", .26, [P("ɹ", .95, 1.8), P("aɪ", .9, 1.8), P("t", .45, .9)])], { _contrast: { passed: false, wordIdx: 0, phoneIdx: -1, altText: "righ", targetText: "right", targetIpa: "t", altIpa: "(mất âm cuối)", reason: "contrast" } }), rightT), ["ɹ", "aɪ", "t"]);
check("EN right: ɹ + aɪ xanh, t do (dung anh Linh)", /is-good/.test(rr.phones[0].cls) && /is-good/.test(rr.phones[1].cls) && /is-bad/.test(rr.phones[2].cls), rr.phones.map(p => p.cls).join(" // "));
check("EN right: KHONG con dong liet ke 'Đã đạt:' (SUA 21/12 v311 SCORE-1, Linh quyet 06:49 21/12: bo han dong liet ke 'Đã đạt:'/'Chưa đạt:' khoi ghi chu cham); chi con 1 dong sua ngan cho /t/ chua dat", rr.notes.length === 1 && !rr.notes.join("|").includes("Đã đạt:") && /\/t\//.test(rr.notes[0]), JSON.stringify(rr.notes));
const ww = noRhoSub("EN write (ɹ do)", render("en", Rr(.63, [W("write", .26, [P("ɹ", .2, 1.8), P("aɪ", .95, 1.8), P("t", .95, 1.8)])]), { words: [{ text: "write", syllables: [{ phones: [{ ipa: "ɹ" }, { ipa: "aɪ" }, { ipa: "t" }], stress: 1 }] }] }), ["ɹ", "aɪ", "t"]);
check("EN write: ɹ do, aɪ/t xanh + ✗ ghi /ɹ/ dau", /is-bad/.test(ww.phones[0].cls) && /\/ɹ\/ đầu/.test(ww.notes[0]), ww.notes.join(" || "));
noRhoSub("TC three (/θɹi/)", render("tc", Rr(.8, [W("three", .8, [P("θ", .95, 1.8), P("ɹ", .95, 1.8), P("i", .95, 1.8)])]), TGT("three", ["θ", "ɹ", "i"])), ["θ", "ɹ", "i"]);
noRhoSub("T5 right (giong EN)", render("t5", Rr(.6, [W("right", .26, [P("ɹ", .95, 1.8), P("aɪ", .9, 1.8), P("t", .45, .9)])]), TGT("right", ["ɹ", "aɪ", "t"])), ["ɹ", "aɪ", "t"]);
// ZH ɻ + TP r giữ nguyên (không quét nhầm sang ɹ)
const zhEr = render("zh", Rr(.6, [W("点儿", .5, [P("d", .95), P("i", .95), P("ɑɻ", .1)])]), { words: [{ text: "点儿", syllables: [{ phones: [{ ipa: "d" }, { ipa: "i" }, { ipa: "ɑɻ" }] }] }] });
check("ZH erhua: ɻ GIU NGUYEN (khong doi thanh r/ɹ)", zhEr.phones.some(p => p.t.includes("ɻ")), JSON.stringify(zhEr.phones));
const tp = render("tp", Rr(.6, [W("라디오", .5, [P("ɾ", .95), P("a", .95), P("d", .95), P("i", .95), P("o", .95)])]), { words: [{ text: "라디오", syllables: [{ phones: [{ ipa: "ɾ" }, { ipa: "a" }, { ipa: "d" }, { ipa: "i" }, { ipa: "o" }] }] }] });
check("TP radio: am r hien 'r' thuong (GIU NGUYEN, SUA v298 khong doi TP)", tp.phones[0].t === "r" || tp.phones[0].t === "ɾ", JSON.stringify(tp.phones));
// Contrast 2 chiều
const conRL = render("en", Rr(.6, [W("right", .3, [P("ɹ", .3, 1.8), P("aɪ", .95, 1.8), P("t", .95, 1.8)])], { _contrast: { passed: false, wordIdx: 0, phoneIdx: 0, altIpa: "l", altText: "light", targetText: "right", targetIpa: "ɹ" } }), rightT);
check("contrast ɹ→l: ghi chu hien /ɹ/, khong /r/", /\/ɹ\//.test(conRL.notes.join(" ")) && !/\/r\//.test(conRL.notes.join(" ")), conRL.notes.join(" || "));
const conLR = render("en", Rr(.6, [W("light", .3, [P("l", .3, 1.8), P("aɪ", .95, 1.8), P("t", .95, 1.8)])], { _contrast: { passed: false, wordIdx: 0, phoneIdx: 0, altIpa: "ɹ", altText: "right", targetText: "light", targetIpa: "l" } }), TGT("light", ["l", "aɪ", "t"]));
check("contrast l→ɹ: 'Nghe gan nhu /ɹ/'", /Nghe gần như \/ɹ\//.test(conLR.notes.join(" ")), conLR.notes.join(" || "));
// Âm yếu / verdict / chips (case sound=ɹ mới hiện ɹ)
const weak = ev(`pronWeakSymInfo("en","ɹ").symVi`);
check("am yeu: symVi hien 'am /ɹ/'", /âm \/ɹ\//.test(String(weak)), String(weak));
const weakZh = ev(`pronWeakSymInfo("zh","r").symVi`);
check("am yeu ZH: symVi GIU 'thanh mau r' (khong ɹ)", String(weakZh).includes("thanh mẫu r") && !/ɹ/.test(String(weakZh)), String(weakZh));
const evv = JSON.parse(ev(`(function(){
  var h = elsaSoundVerdictHTML("ɹ", "right", { words: [{ word: "right", ok: false }], issues: [{ word: "right", sound: "ɹ", heard: "light" }], transcript: "light", score: 40 }, false);
  var tmp = document.createElement("div"); tmp.innerHTML = h;
  var c = pronWordChipsHTML([{ word: "right", ok: false }], [{ word: "right", sound: "ɹ", heard: "light" }], { words: [{ word: "right", ok: false }], issues: [{ word: "right", sound: "ɹ", heard: "light" }], transcript: "light", score: 40 }, "en");
  var d = document.createElement("div"); d.innerHTML = c;
  return JSON.stringify({ verdictText: tmp.textContent.replace(/\\s+/g, " "), chipsText: d.textContent.replace(/\\s+/g, " ") });
})()`));
check("elsa verdict sym ɹ: hien /ɹ/ + 'loi o dung am /ɹ/'", evv.verdictText.includes("/ɹ/") && /lỗi ở đúng âm \/ɹ\//.test(evv.verdictText), evv.verdictText.slice(0, 300));
check("AI chips sound ɹ: dong sua hien /ɹ/, khong '/r/'", evv.chipsText.includes("/ɹ/") && !evv.chipsText.includes("/r/"), evv.chipsText.slice(0, 400));
// Chuỗi tĩnh v298
const dg = JSON.parse(ev(`JSON.stringify({rep:(function(){var s=(PRON_DIAG_SETS.tc||[]).filter(function(x){return x.w==="report";})[0];return s?{read:s.read,symVi:s.symVi,sym:s.sym}:null;})(),pair:PronScore.guidance.PAIR.en["l>r"],guess:(function(){var g=SYL_GUESS_EN.filter(function(x){return x.w==="r"&&x.h==="l";})[0];return g?g.msg:"";})()})`));
check("diag TC 'report': read '/ɹɪˈpɔːɹt/', symVi 'am /ɹ/', khoa sym GIU 'r'", dg.rep && dg.rep.read === "/ɹɪˈpɔːɹt/" && dg.rep.symVi.indexOf("/ɹ/") === 3 && dg.rep.sym === "r", JSON.stringify(dg.rep));
check("pair 'l>r': 'Đang nghe như /ɹ/'", typeof dg.pair === "string" && dg.pair.includes("/ɹ/"), dg.pair);
check("SYL_GUESS r>l: 'co the ban doc /ɹ/ thanh /l/'", dg.guess.includes("/ɹ/") && dg.guess.includes("/l/"), dg.guess);

done("test_v298_pron_rho");
