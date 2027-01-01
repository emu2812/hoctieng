/* Probe Dot B v213 — kiem chung du lieu content-new.js SAU patch.
   Chay: PROBE_BASE=<thu-muc-kiem-chung> NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v213_data.js
   (mac dinh BASE = ~/workspace/ielts-rebuild; khi kiem tren ban copy thi
   dat PROBE_BASE=/tmp/v213_verify_B va cwd=/tmp/v213_verify_B.)
   Khong day live. */
const fs = require("fs");
const { JSDOM } = require("jsdom");
/* SUA 21/11 v230: C5/C6 tra the theo bo CU (portionOf) — gop bo dich chi so (234->202, 243->211). */
const { portionOf: portionOf230 } = require("./scratch-v230/batch230.js");
const BASE = process.env.PROBE_BASE || "/home/hatch/workspace/ielts-rebuild";
const htmlSrc = fs.readFileSync(BASE + "/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/content-new.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);
const g71 = fs.readdirSync(BASE).filter(function (f) { return /^g71_.*\.js$/.test(f); }).sort();
const g71Src = g71.map(function (f) { return fs.readFileSync(BASE + "/" + f, "utf8"); }).join("\n;\n");

let pass = 0, fail = 0; const failures = [];
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}

const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n;\n" + g71Src + "\n;window.__CONTENT = (typeof CONTENT !== 'undefined' ? CONTENT : null);");
const C = w.__CONTENT;
check("SUA 01/01 v335: 574->575 do +1 bo moi Octanove; HARNESS eval xong, CONTENT co vocab (SUA 19/12 v308: 423->574 bo do Đợt A +151 bộ từ lõi EN; SUA 03/12 v276: 377 -> 421 bo, +44 bo EN C2 moi; SUA 20/11 v225: 329 -> 377 bo, +48 bo EN C2 moi); SUA 04/12 v280: EN 421/8559->422/8579 (+1 bo so dem v280)", !!C && Array.isArray(C.vocab) && C.vocab.length === 575, "sets=" + (C && C.vocab && C.vocab.length));

function enCard(si, ci) { return ((C.vocab[si] || {}).cards || [])[ci]; }
function tcCard(si, ci) { return (((w.TC_VOCAB || [])[si] || {}).cards || [])[ci]; }
function allEnCards() { const o = []; C.vocab.forEach(function (t) { (t.cards || []).forEach(function (c) { o.push(c); }); }); return o; }
function allTcCards() { const o = []; (w.TC_VOCAB || []).forEach(function (t) { (t.cards || []).forEach(function (c) { o.push(c); }); }); return o; }
function bareR(ipa) { return (String(ipa || "").match(/ɹ(?=[ \/])/g) || []).length; } /* SUA 13/12 v299: r -> ɹ (broad ɹ Agent B) */

/* ---- A. 25 IPA moi ---- */
const IPA25 = [
  ["en", 120, 19, "exit", "/ˈɛɡzɪt/", "/ˈeksɪt/"], /* SUA 23/12 W1-G: /ˈeɡzɪt/ -> /ˈɛɡzɪt/ (e tran -> ɛ) */
  ["en", 107, 16, "calculator", "/ˈkælkjəˌleɪtɚ/", "/ˈkælkjəleɪtə(r)/"], /* SUA 23/12 W1-G: GB -> My */
  ["en", 29, 17, "full-time", "/ˌfʊl ˈtaɪm/", "/ˌfʌl ˈtaɪm/"],
  ["en", 3, 2, "artificial intelligence", "/ˌɑːɹtɪˈfɪʃəl ɪnˈtɛlədʒəns/", "/ˌɑːtɪfɪʃl ɪnˈtelɪdʒəns/"], /* SUA 23/12 W1-G: FIX213 nw -> My (ɹ chen, e -> ɛ) */
  ["en", 317, 17, "farewell party", "/ˌfɛɹˈwɛl ˈpɑːɹti/", "/ˈfeəwel ˈpɑːti/"], /* SUA 23/12 W1-G: GB -> My */
  ["en", 320, 9, "voice message", "/ˈvɔɪs ˌmɛsədʒ/", "/vɔɪs ˈmesɪdʒ/"], /* SUA 23/12 W1-G: GB -> My */
  ["en", 52, 10, "rush hour", "/ˈɹʌʃ ˌaʊɚ/", "/rʌʃ ˈaʊə/"], /* SUA 23/12 W1-G: GB -> My */
  ["en", 309, 9, "team leader", "/ˈtiːm ˌliːdɚ/", "/tiːm ˈliːdə(r)/"], /* SUA 23/12 W1-G: GB -> My */
  ["en", 51, 2, "smoke alarm", "/ˈsmoʊk əˌlɑːɹm/", "/sməʊk əˈlɑːm/"], /* SUA 23/12 W1-G: GB -> My */
  ["en", 71, 16, "peer review", "/ˈpɪɹ ɹɪˌvjuː/", "/pɪə rɪˈvjuː/"], /* SUA 23/12 W1-G: GB -> My */
  ["en", 51, 1, "fire extinguisher", "/ˈfaɪɚ ɪkˈstɪŋɡwɪʃɚ/", "/ˈfaɪər ɪkˌstɪŋɡwɪʃə/"], /* SUA 23/12 W1-G: GB -> My */
  ["en", 51, 0, "first aid", "/ˌfɝːst ˈeɪd/", "/fɜːst eɪd/"], /* SUA 23/12 W1-G: GB -> My */
  ["en", 56, 10, "light bulb", "/ˈlaɪt bʌlb/", "/laɪt bʌlb/"],
  ["en", 47, 7, "group chat", "/ˈɡɹuːp tʃæt/", "/ɡruːp tʃæt/"],
  ["en", 138, 7, "put off", "/ˌpʊt ˈɔːf/", "/pʊt ɒf/"], /* SUA 23/12 W1-G: GB -> My */
  ["en", 176, 18, "to upgrade software", "/tə ʌpˈɡɹeɪd ˈsɔːfˌtwɛɹ/", "/tuː ʌpˈɡreɪd ˈsɒftweə/"], /* SUA 23/12 W1-G: GB -> My */
  ["tc", 2, 3, "subject", "/ˈsʌbdʒɪkt/", "/ˈsʌbdʒekt/"],
  ["tc", 16, 13, "schedule", "/ˈskedʒuːl/", "/ˈskedʒuːl/"] /* SUA 07/12 v286: giu IPA My /ˈskedʒuːl/ theo QĐ-0612-24 N4 (fix_SYS2.md:56 "dung My"); t[5] giu nguyen de A2/A3 bo qua schedule — xem ghi chu o A2/A3: /ˈskedʒuːl/ la IPA moi dung (khong phai literal cu), con /ˈʃedjuːl/ van dung o the EN schedule [28][6] nen khong dung lam "cu" duoc */,
  ["tc", 276, 0, "photocopy", "/ˈfoʊtoʊkɑpi/", "/ˈfəʊtəkɒpi/"] /* SUA 07/12 v286: dang My dung sau SYS-2 (4b-D nhom 2(g); T1 §3.5) */,
  ["tc", 274, 10, "cash on delivery", "/ˈkæʃ ɑn dɪˈlɪvɚi/", "/ˈkæʃ ɒn dɪlɪvəri/"] /* SUA 07/12 v286: dang My dung sau SYS-2 (4b-D nhom 2(g); T1 §3.5) */,
  ["tc", 11, 14, "room service", "/ˈɹuːm ˈsɝvɪs/", "/ruːm ˈsɜːvɪs/"] /* SUA 07/12 v286: dang My dung sau SYS-2 (4b-D nhom 2(g); T1 §3.5) */,
  ["tc", 243, 14, "lead time", "/ˈliːd taɪm/", "/liːd taɪm/"] /* SUA 07/12 v286: toa do moi [243][14] (4b-D nhom 2(g): lead time da co lai truoc baseline, IPA /ˈliːd taɪm/ khop ky vong cu) */,
  ["tc", 18, 2, "part-time", "/ˌpɑːɹt ˈtaɪm/", "/pɑːt taɪm/"] /* SUA 07/12 v286: dang My dung sau SYS-2 (4b-D nhom 2(g); T1 §3.5) */,
  ["tc", 35, 3, "to apply for a job", "/tə əˈplaɪ fɚ ə dʒɑb/", "/tuː əˈplaɪ fər ə dʒɒb/"] /* SUA 07/12 v286: dang My dung sau SYS-2 (4b-D nhom 2(g); T1 §3.5) */,
  ["tc", 269, 0, "fire extinguisher", "/ˈfaɪɚ ɪkˈstɪŋɡwɪʃɚ/", "/ˈfaɪər ɪkstɪŋɡwɪʃər/"] /* SUA 07/12 v286: toa do moi [269][0] (dich tu [269][1] do dedup) + IPA My /ˈfaɪɚ ɪkˈstɪŋɡwɪʃɚ/ dung sau SYS-2 (4b-D nhom 2(g); T1 §3.5) */
];
IPA25.forEach(function (t) {
  const c = t[0] === "en" ? enCard(t[1], t[2]) : tcCard(t[1], t[2]);
  check("A IPA moi " + t[0].toUpperCase() + "[" + t[1] + "]#" + t[2] + " " + t[3],
    !!c && c.w === t[3] && c.ipa === t[4], c ? ("w=" + c.w + " ipa=" + c.ipa) : "MISSING");
});
const enAll = allEnCards(), tcAll = allTcCards();
const oldSet = {};
IPA25.forEach(function (t) { if (t[3] === "schedule") return; /* SUA 07/12 v286: bo schedule khoi tap IPA cu — t[5] /ˈskedʒuːl/ cua no la IPA My moi DUNG (QĐ-0612-24 N4), khong phai literal cu; con /ˈʃedjuːl/ van dung o the EN schedule [28][6] nen khong the dung lam "cu" */ oldSet[t[5]] = (oldSet[t[5]] || 0) + 1; });
const oldStill = [];
enAll.concat(tcAll).forEach(function (c) { if (Object.prototype.hasOwnProperty.call(oldSet, c.ipa)) oldStill.push(c.w + " :: " + c.ipa); });
check("A2 khong con IPA cu nao trong 25 the (runtime EN+TC)", oldStill.length === 0, oldStill.slice(0, 5).join(" | "));
/* 16 the literal: gia tri cu khong con trong truong ipa cua content-new.js. */
const LIT_OLD = IPA25.filter(function (t) { return ["exit", "calculator", "farewell party", "voice message", "team leader", "put off", "to upgrade software", "subject", "photocopy", "cash on delivery", "room service", "lead time", "part-time", "to apply for a job"].indexOf(t[3]) >= 0; }); /* SUA 07/12 v286: bo "schedule" khoi danh sach — literal /ˈskedʒuːl/ van co trong file o chinh the TC[16][13] (IPA My moi dung) nen khong phai literal cu can xoa */
const litLeft = LIT_OLD.filter(function (t) {
  return contentNewSrc.indexOf('ipa: "' + t[5] + '"') >= 0 || contentNewSrc.indexOf('"ipa": "' + t[5] + '"') >= 0;
});
check("A3 15 IPA cu literal khong con trong truong ipa content-new.js", litLeft.length === 0, JSON.stringify(litLeft.map(function (t) { return t[3]; })));
check("A4 fire extinguisher TC cu khong con trong content-new.js", contentNewSrc.indexOf('/ˈfaɪər ɪkstɪŋɡwɪʃər/') < 0, "count=" + (contentNewSrc.split('/ˈfaɪər ɪkstɪŋɡwɪʃər/').length - 1));

/* ---- B. Rhoticity: 0 /r/ cuoi dang tran trong truong ipa EN/TC ---- */
let bareEn = 0, bareTc = 0, parenEn = 0, parenTc = 0, stressEn = 0, stressTc = 0;
enAll.forEach(function (c) { bareEn += bareR(c.ipa); parenEn += (String(c.ipa || "").match(/\(ɹ\)/g) || []).length; stressEn += (String(c.ipa || "").match(/ɹ(?=[ˈˌ])/g) || []).length; }); /* SUA 13/12 v299: (r)/(ɹ), r/ɹ truoc trong am */
tcAll.forEach(function (c) { bareTc += bareR(c.ipa); parenTc += (String(c.ipa || "").match(/\(ɹ\)/g) || []).length; stressTc += (String(c.ipa || "").match(/ɹ(?=[ˈˌ])/g) || []).length; }); /* SUA 13/12 v299: nhu EN */
check("B1 EN: 524 lan /ɹ/ cuoi dang tran — the cu giong My (SUA 23/12 W1-G: 130 -> 524 do doi 8.552 the cu sang My, (ɹ) -> ɹ + chen ɹ; W1-E: 0 -> 130 cho the moi)", bareEn === 524, "bare=" + bareEn);
check("B2 TC: 278 lan /r/ cuoi dang tran (SUA 26/12 v320: 277->278 do +1 the \"tour\" /tʊɹ/ (anchor /ʊr/ V-US9), do lai runtime; SUA 20/12 v308 Đợt C C2: 274->277 do +3 thẻ mới có /ɹ/ cuối trần (dear, share, sign for); SUA 20/12 v308 Dot B (integrator): 267->259 do G2 dedup xoa 8 the TC co /r/ cuoi dang tran, do lai runtime; G6 chua ap — du kien sau G6: 259+16=275 (45/77 gia tri I1a con lai), can do lai; SUA 20/12 v308 G6 vong 2: 259->274 do r->ɹ 15 lan trong 36 gia tri TC con lai cua I1a (44/77 con lai, 8 gia tri EN/T5 khong tinh vao TC); SUA 19/12 v308: 226->267 do Đợt A +88 bo TC A1 (My rhotic — dang My dung sau SYS-2; tcSym chuyen (r)->/r/ luc nap; file van giu 501 literal (r) trong truong ipa nhung runtime TC da rhotic hoan toan; SUA 07/12 v286: truoc SYS-2 la 0 vi TC dung (r) kieu Anh)", bareTc === 278, "bare=" + bareTc);
check("B3 EN (r) = 597 - 3 the L2 v268 (seminar, shareholder, expenditure: the cu co (r), the moi khong co) = 594 - 4 the trung don v274 (entrepreneur, consumer, atmosphere, glacier: moi tu giu 1 ban, bo 1 ban trung co (r)) = 590 (SUA v274: 594 -> 590 do don 91 tu trung; SUA 29/11 v268 (TRIAGE w-t2-en-b): L2 thay 59 the trung, 3 the cu co (r) bi thay; SUA v266: 555 - 10 the cu co (r) + 4 the moi co (r) (dup fix v213) + 10 the moi v225 + 3 sua bare-/r/ thanh (r) (meager, extracurricular, insular) + 35 sua bare-/r/ thanh (r) (v266 fix-up) = 597); SUA 07/12 v286: 590->585 (4b: -6 the co (r) +1 the moi — xoa 5 the: public defender /ˈpʌblɪk dɪˈfendə(r)/, rooster /ˈruːstə(r)/, save water /seɪv ˈwɔːtə(r)/, an influencer /ən ˈɪnfluənsə(r)/, a two-factor authentication /ə ˌtuː ˈfæktə(r) ɔːˌθentɪˈkeɪʃn/ (save water/an influencer/a two-factor authentication co trong dedup plan/final); two-factor authentication sua trong am /tuː ˈfæktə(r)/ -> /ˌtuː ˈfæktə(r)/; doi chieu runtime nhap vs backup-v286-pre; SUA 20/12 v308 G3a: 585 -> 1135 do chuyen IPA AmE->en-GB bo Dot A (coda ɹ cuoi tu -> (ɹ)); SUA 22/12 W1-E: 1135 -> 585 do dao nguoc G3a (khoi phuc IPA My cho 5.231 the moi si>=423; (ɹ) chi con o 585 the cu); SUA 23/12 W1-G: 585 -> 0 do doi 8.552 the cu sang My, (ɹ) -> ɹ het", parenEn === 0, "paren=" + parenEn);
check("B4 TC (r) = 266 (SUA 05/12 v284: 265->266 do pair /peər/ sua thanh /peə(r)/ en-GB; SUA 04/12 v280: +2 the moi four /fɔː(r)/, quarter /ˈkwɔːtə(r)/; SUA 22/11 v236: 260 -> 263, +3 linking-(r) tu moi: for a while /fə(r) ə waɪl/, for instance /fə(r) ˈɪnstəns/, a number of /ə ˈnʌmbə(r) əv/; IPA the moi v236 da chuyen AmE -> en-GB non-rhotic: bare /r/ 75 -> 0, r truoc trong am 22 -> 3; SUA 20/11 v226: 232 -> 260, +27 the moi co (r) + 1 the figure out sua bare-/r/ thanh (r); SUA 07/12 v286: 266->0 (SYS-2/tcSym: toan bo (r) TC chuyen thanh /r/ tran luc nap — runtime TC rhotic hoan toan, 226 bare-/r/ cuoi tu o B2; file van giu 501 literal (r) trong truong ipa)", parenTc === 0, "paren=" + parenTc);
check("B5 r truoc ˈ/ˌ giua tu (EN 113, TC 23) (SUA 23/12 W1-G: EN 28 -> 113 do doi 8.552 the cu sang My, chen ɹ truoc dau trong am; SUA 22/12 W1-E: EN 2 -> 28 do dao nguoc G3a; TC 23 khong doi) (SUA 20/12 v308 Dot B (integrator): TC 18->22, do lai runtime (G3a do 22 tren sandbox); SUA 20/12 v308 G6 vong 2: TC 22->23 do r->ɹ 1 the TC con lai (/ɡʊd ˌæftərˈnuːn/, r truoc ˌ), do lai bang dung ham cua test tren cay sau G6; (SUA 22/11 v235: TC 2 -> 3, the moi interactive /ˌɪntərˈæktɪv/ (Cambridge UK /ˌɪn.təˈræk.tɪv/, Oxford /ˌɪntərˈæktɪv/); SUA 20/11 v226: TC 0 -> 2, 2 the moi overall /ˌəʊvərˈɔːl/ + interaction /ˌɪntərˈækʃn/; da doi chieu Cambridge/Oxford: /r/ truoc nguyen am trong am la am dau am tiet trong am nen PHAT AM trong en-GB, IPA dung; SUA 07/12 v286: EN 5->2 (3 the doi ky phap: /r/ truoc dau trong am -> viet sau dau trong am lam am dau am tiet trong am, phat am khong doi — interactive /ˌɪntəˈræktɪv/, face-to-face interaction /ˌɪntəˈrækʃn/, social interaction /ˌɪntəˈrækʃn/, theo read_B3a B70#18; con lai human-robot interaction + an interactive display); TC 3->18 (SYS-2 My hoa: 18 the moi co /r/ truoc trong am dang My — participate/overdue/participant/embarkation/moreover/aerobics/organic/fourteen...; 3 dang Anh cu overall/interaction/interactive da chuyen sang /ɚ/: /ˌoʊvɚˈɔl/, /ˌɪntɚˈækʃn/, /ˌɪntɚˈæktɪv/)", stressEn === 113 && stressTc === 23, "EN=" + stressEn + " TC=" + stressTc);
/* 4 the goc con lai duoc fix-up luc chay. */
[["on your own", "/ɑːn jɔːɹ oʊn/"], ["excuse me for a moment", "/ɪkˈskjuːz miː fəɹ ə ˈmoʊmənt/"], ["year-end party", "/jɪɹ ɛnd ˈpɑːɹti/"], ["MRI scan", "/ˌɛm ɑːɹ ˈaɪ skæn/"]] /* SUA 23/12 W1-G: GB -> My */.forEach(function (t) {
  const found = enAll.filter(function (c) { return c.w === t[0]; });
  check("B6 fix-up " + t[0], found.length >= 1 && found.every(function (c) { return c.ipa === t[1]; }), JSON.stringify(found.map(function (c) { return c.ipa; })));
});
/* 7 the TC don am tiet da bo ˈ. */
[["vote", "/voʊt/"], ["raise", "/ɹeɪz/"], ["fridge", "/fɹɪdʒ/"], ["shelf", "/ʃelf/"], ["mop", "/mɑp/"], ["broom", "/bɹuːm/"], ["strength", "/stɹeŋθ/"]].forEach(function (t) { /* SUA 07/12 v286: vote /vəʊt/->/voʊt/, mop /mɒp/->/mɑp/ — dang My dung sau SYS-2 (T1 §3.5 vi du) */
  const found = tcAll.filter(function (c) { return c.w === t[0]; });
  check("B7 TC mono " + t[0] + " = " + t[1], found.length === 1 && found[0].ipa === t[1], JSON.stringify(found.map(function (c) { return c.ipa; })));
});

/* ---- C. Pinyin ---- */
const zhAll = [];
(C.zhVocab || []).forEach(function (t) { (t.cards || []).forEach(function (c) { zhAll.push(c); }); });
const hetong = zhAll.filter(function (c) { return (c.han || "").indexOf("合同") >= 0; });
check("C1 dung 8 the chứa 合同 (3 合同 giữ sau dedup + 续租合同 + 劳动合同 + 1 合同纠纷, viết đúng hétóng) (SUA 17/11 v216: dedup HSK1-5 bo 5 the 合同 trung — nhom giu 46:10 bo 75:14+172:4, nhom giu 109:13 bo 123:8+140:18+187:9 (toa do v215); giu 3:16) (SUA 17/11 v214 (e): dedup bỏ 3 thẻ 合同 trùng 60:11, 157:2, 205:1, giữ 3:16) (SUA 21/11 v231: +2 the 合同 moi lap bo mong — set 149:16 (hétóng) + set 164:14 (sua hétong -> hétóng theo pin C3/C4 + GF hé·tóng), 6 -> 8)", hetong.length === 8, "n=" + hetong.length);
check("C2 6 the 合同 deu co hétóng", hetong.every(function (c) { return (c.pinyin || "").indexOf("hétóng") >= 0; }), JSON.stringify(hetong.map(function (c) { return c.pinyin; })));
check("C3 khong con hétong trong truong pinyin the 合同", hetong.every(function (c) { return (c.pinyin || "").indexOf("hétong") < 0; }));
check("C4 khong con hétong trong BAT KY truong pinyin nao", zhAll.every(function (c) { return (c.pinyin || "").indexOf("hétong") < 0; }));
check("C5 毛毛雨 máomáoyǔ (zhVocab[234]#3 -> idx moi 202; SUA 21/11 v230: gop bo, tra theo bo cu)", (function () { const p = portionOf230(C.zhVocab, 234); return !!p && ((p.cards[3] || {}).pinyin) === "máomáoyǔ" && ((p.cards[3] || {}).han) === "毛毛雨"; })());
check("C6 客气话 kèqìhuà (zhVocab[243]#15 -> idx moi 211; SUA 21/11 v230: gop bo, tra theo bo cu)", (function () { const p = portionOf230(C.zhVocab, 243); return !!p && ((p.cards[15] || {}).pinyin) === "kèqìhuà" && ((p.cards[15] || {}).han) === "客气话"; })());

/* ---- D. TP hyphen ---- */
const tpAll = [];
(w.TP_VOCAB || []).forEach(function (t) { (t.cards || []).forEach(function (c) { tpAll.push(c); }); });
const tpHy = tpAll.filter(function (c) { return (c.r || "").indexOf("-") >= 0; });
const TP_HYPHEN_8 = { "-간": "-gan", "-자": "-ja", "-질": "-jil", "-째": "-jjae", "당분간": "dangbun-gan", "대-": "dae-", "신-": "sin-", "제2외국어": "jei-oegugeo" };
check("D1 8 dau '-' trong truong r cua TP_VOCAB — 7 the hinh vi rang buoc + 제2외국어 (SUA 20/12 v308 Dot B verifier: quyet 19/12 thang pin 07/12 — gach noi dung theo NIKL 제3장 제2항/제8항 cho hinh vi rang buoc, doi chieu test_v254_tp.js:205; G1/D1 da xoa nham 7 gach noi nay theo pin cu, da khoi phuc)", tpHy.length === 8 && tpHy.every(function (c) { return TP_HYPHEN_8[c.w] === c.r; }) && Object.keys(TP_HYPHEN_8).every(function (w) { return tpHy.some(function (c) { return c.w === w; }); }), JSON.stringify(tpHy.map(function (c) { return c.w + "=" + c.r; })));
["geonjohada", "hyeongwan", "allaguija", "haringwon", "okeseuteura", "geollejil", "ingeo", "penggwin", "sangeo", "jireongi", "salgusaek", "saengseongage", "seongeoundong", /* SUA 07/12 v286: "seongeo undong" -> "seongeoundong" (SYS-8 QU-1 noi lien RR; file co "r": "seongeoundong") */ "hwanyul", "jasingam", "cheongye", "junggaeeopso", "cheunggansoeum", "hoeuisil", "hoeuirok", "insuingye", "isuhakjeom", "gwangwangji", "gwangwangannaeso", "gunggwol", "yeohaengiljeong", "chungmugimbap", "gwailsoju", "undongsenteo", "piteuniseusenteo", "eungwonhada", "chinseongyeonggi", "jayeonhwangyeong", "bullibaechul", "dahoeyongpum", "taeyangyeol", "chinhwangyeong", "rogeuautada", "museoninteonet", "mugigyeyakjik", "ilhoeyong", "myeoljongwigi"].forEach(function (r) {
  check("D2 TP r moi co mat: " + r, tpAll.some(function (c) { return c.r === r; }));
});

/* ---- E. 36 why readingMock ---- */
const WHY36 = [
  [0, 6, "Đoạn C: nông dân tới mua muối, đường và bán trứng, rau tươi cho cửa hàng.",
   "“In the afternoon, farmers from nearby villages arrive, some to buy salt and sugar, and some to sell fresh eggs and vegetables to the shop” — đoạn C nói rõ nông dân tới vào buổi chiều vừa để mua muối, đường vừa để bán trứng và rau tươi cho cửa hàng, nên đáp án “mua muối, đường và bán trứng, rau” là đúng."],
  [11, 3, "Đoạn B: elaborative encoding — một mục càng có nhiều liên kết với thứ đã biết thì càng có nhiều đường quay lại nó.",
   "“the more links an item has to what we already know, the more routes there are back to it” — đoạn B giải thích elaborative encoding đúng như vậy: một mục càng có nhiều liên kết với thứ đã biết thì càng có nhiều đường quay lại nó, nên đáp án đầu tiên là đúng."],
  [11, 12, "Đoạn D: câu chuyện về quyết định của người lính cho biết vì sao chiến tranh xảy ra và cái giá của nó — đó là hiểu chứ không chỉ nhớ.",
   "“a story about a soldier's decision tells us why it happened and what it cost” — đoạn D lấy ví dụ này để phân biệt “hiểu” với “nhớ”: câu chuyện cho biết vì sao chiến tranh xảy ra và cái giá của nó, chứ không chỉ kể lại sự việc, nên đây là đáp án đúng."],
  [12, 1, "Đoạn A liệt kê các mặt hàng này.",
   "“Farmers from villages around the city bring fresh vegetables, fruit, flowers and eggs” và “Some sellers also bring homemade cakes, honey and dried fish” — đoạn A liệt kê đúng các mặt hàng này, nên đáp án cuối cùng (rau, quả, hoa, trứng, bánh tự làm, mật ong, cá khô) là đúng."],
  [12, 9, "Đoạn D đưa ví dụ 10.000 và 8.000 đồng.",
   "Đoạn D đưa ví dụ mặc cả: “A bunch of morning glory may cost 10,000 dong” — giá ví dụ là 10.000 đồng."],
  [13, 3, "Đoạn B: tập trong vườn, đạp vài mét rồi ngã xuống cỏ mềm, không đau.",
   "“His father held the back of the bicycle and ran behind him” — đoạn B kể rõ trong ngày đầu Minh tập trong vườn sau nhà, chính bố Minh giữ yên sau xe và chạy theo sau Minh, nên đáp án B (bố Minh) là đúng; Minh là người tập xe, Linh chỉ xuất hiện ở đoạn F khi Minh dạy em tập xe, còn mẹ Minh chỉ ngồi xem ở đoạn D, nên cả ba phương án còn lại đều không khớp với câu hỏi."],
  [13, 5, "Đoạn C: hai tuần tập mỗi chiều, học các kỹ năng này.",
   "“For two weeks, Minh practised every afternoon after school” — đoạn C cho biết Minh tập suốt hai tuần, mỗi buổi chiều sau giờ học, nên chỗ trống điền “school” mới đúng; các từ chỉ buổi khác trong ngày như lunch hay dinner đều không có trong câu này của bài, vì bài nói rõ thời điểm tập là sau giờ học."],
  [14, 0, "Đoạn A nêu quy mô và lịch mở cửa.",
   "“It has about two thousand books, a few old tables, and ten chairs” — đoạn A mô tả thư viện làng chỉ có một phòng với khoảng hai nghìn cuốn sách, vài chiếc bàn cũ và mười chiếc ghế, nên chỗ trống điền “chairs” mới đúng; bài nêu đúng ba thứ trong phòng là sách, bàn và ghế, vì vậy điền tên đồ vật khác sẽ không khớp với câu văn này."],
  [14, 1, "Đoạn A: bà Hoa và 3 tình nguyện viên trẻ.",
   "“It is run by Mrs Hoa, a retired teacher, and three young volunteers from the village” — đoạn A nói rõ thư viện do bà Hoa, giáo viên đã nghỉ hưu, và 3 tình nguyện viên trẻ trong làng điều hành, nên đáp án thứ ba là đúng."],
  [14, 11, "Đoạn E: cần sách cho thanh thiếu niên, mái dột khi mưa to.",
   "“It needs more books, especially for teenagers, and the roof leaks when it rains heavily” — đoạn E nói thư viện cần thêm sách, nhất là cho thanh thiếu niên, và mái nhà bị dột khi mưa to, nên đáp án cuối cùng là đúng."],
  [14, 12, "Đoạn E trích lời bà Hoa.",
   "“A library is not just a room with books. It is a place where a village learns to dream” — đoạn E trích đúng lời bà Hoa: thư viện không chỉ là một căn phòng có sách, mà là nơi một ngôi làng học cách mơ ước, nên đáp án thứ ba là đúng."],
  [15, 0, "Đoạn A: cây được xem là một phần của hệ thống cơ bản.",
   "“the temperature on a hot day can be several degrees lower than on a street without trees” — đoạn A giải thích khi một con phố có nhiều cây, nhiệt độ trong ngày nóng có thể thấp hơn vài độ so với phố không có cây, nên chỗ trống điền “lower” mới đúng; điền higher sẽ ngược hẳn với ý của bài, vì cây làm mát không khí chứ không làm nóng thêm."],
  [15, 1, "Đoạn A liệt kê ba tác dụng này.",
   "“A single large tree can cool the air around it, catch rainwater, and give shade to people walking below” — đoạn A khẳng định một cây lớn có thể làm mát không khí xung quanh, giữ nước mưa và tạo bóng mát cho người đi bộ, nên nhận định tác giả tin rằng một cây lớn có thể làm mát không khí xung quanh là đúng với bài và đáp án là Yes, chứ không phải No hay Not Given."],
  [15, 2, "Đoạn A: nhiệt độ thấp hơn vài độ.",
   "Đoạn A: “A single large tree can cool the air around it” — cây làm mát không khí xung quanh, nên đáp án “cools” là đúng."],
  [15, 4, "Đoạn B nêu các phát hiện này.",
   "“Children who play in green areas seem to concentrate better at school” — đoạn B cho biết trẻ chơi ở khu vực có cây xanh dường như tập trung tốt hơn ở trường, nên đáp án là “concentrate”; bài dùng đúng động từ này để nói về khả năng tập trung của trẻ, không phải chạy nhanh hơn hay ngủ ngon hơn, vì vậy không có từ nào khác thay thế được."],
  [15, 6, "Đoạn B: cây là một trong những cách rẻ nhất để khu dân cư khỏe mạnh hơn.",
   "“they are one of the cheapest ways to make a neighbourhood healthier” — đoạn B kết luận cây xanh là một trong những cách rẻ nhất để làm cho một khu dân cư khỏe mạnh hơn, nên đáp án thứ hai là đúng."],
  [15, 8, "Đoạn D nêu các tiêu chí chọn cây.",
   "“They also plan where to plant: near schools, hospitals and bus stops, where shade helps the most people” — đoạn D nói các nhà quy hoạch còn tính toán vị trí trồng cây, trồng gần trường học, bệnh viện và trạm xe buýt, nơi bóng mát giúp được nhiều người nhất, nên thông tin này nằm ở đoạn D và đáp án là D; các đoạn khác nói về tác dụng của cây hay cách chọn loại cây chứ không nêu vị trí trồng cụ thể này."],
  [15, 11, "Đoạn E so sánh hai cách và kết luận cách chăm sóc lâu dài tốt hơn.",
   "“A city that plants fewer trees but takes care of them for ten years will have real shade, cleaner air and happier streets” — đoạn E so sánh hai cách và kết luận trồng ít cây hơn nhưng chăm sóc trong 10 năm tốt hơn trồng 10.000 cây một năm rồi bỏ mặc, nên đáp án đầu tiên là đúng."],
  [16, 0, "Đoạn A so sánh 10 năm trước và ngày nay.",
   "“Ten years ago, most Vietnamese shoppers bought clothes, food and household goods in markets and shops” — đoạn A kể mười năm trước, hầu hết người mua sắm Việt Nam mua quần áo, thực phẩm và đồ dùng gia đình ở chợ và cửa hàng, nên đáp án là A, tức mười năm trước; ngày nay họ đặt hàng trên điện thoại, còn tương lai thì bài chỉ dự đoán chung chung chứ không nói họ mua ở chợ, nên B và C đều sai."],
  [16, 1, "Đoạn A nêu các lý do.",
   "“delivery networks now reach small towns, not just big cities” — đoạn A giải thích mua sắm trực tuyến tăng nhanh vì điện thoại rẻ, mạng nhanh và mạng lưới giao hàng nay đã tới các thị trấn nhỏ chứ không chỉ thành phố lớn, nên chỗ trống điền “towns” mới đúng; điền cities sẽ sai vì bài nhấn mạnh giao hàng đã vươn tới cả nơi nhỏ hơn thành phố."],
  [16, 2, "Đoạn B liệt kê các lợi thế.",
   "“A small shop in Hanoi can now sell to a customer in Can Tho without opening a second shop” — đoạn B nêu lợi thế của cửa hàng trực tuyến: một cửa hàng nhỏ ở Hà Nội nay có thể bán cho khách ở Cần Thơ mà không cần mở thêm cửa hàng thứ hai, nên chỗ trống điền “shop” mới đúng; đây đúng là từ cuối câu mà bài dùng để nói về việc không cần mở thêm cửa hàng."],
  [16, 6, "Đoạn D mô tả cách mua cẩn thận.",
   "“Experienced buyers read reviews, check the seller's rating, compare prices in several shops, and watch real videos from other customers before they order” — đoạn D mô tả đúng cách mua cẩn thận của người mua có kinh nghiệm, nên đáp án đầu tiên là đúng."],
  [16, 7, "Đoạn D: giữ hộp và biên lai để trả hàng nếu sai.",
   "“They also keep the box and the receipt, so they can return the product if it is wrong” — đoạn D nói người mua giữ lại hộp và biên lai để trả lại sản phẩm nếu sai, nên đáp án đầu tiên là đúng."],
  [16, 11, "Đoạn E mô tả tương lai pha trộn.",
   "“The future is probably a mix: small shops that also sell online, markets that offer delivery, and buyers who choose the best option for each product” — đoạn E mô tả đúng tương lai pha trộn, nên đáp án thứ ba là đúng."],
  [17, 1, "Đoạn A: nghiên cứu cho thấy học khuya có thể gây hại cho việc học.",
   "“a growing body of research suggests that this habit may actually harm learning” — đoạn A nói nhiều học sinh tin học khuya là cách ôn thi tốt nhất, nhưng ngày càng nhiều nghiên cứu cho thấy chính thói quen học khuya này có thể thực sự gây hại cho việc học, nên đáp án là thói quen học khuya; ba thói quen còn lại là ngủ đủ tám giờ, học thành từng đợt ngắn trong ngày và đi ngủ đúng giờ, đều là những cách tốt mà bài khuyên ở các đoạn sau, không phải thói quen gây hại."],
  [17, 3, "Đoạn B: nhóm ngủ 8 giờ nhớ hơn khoảng 20% số từ.",
   "“students who slept for eight hours after learning new words remembered about 20 percent more words than students who stayed awake” — đoạn B nêu đúng con số: nhóm ngủ 8 giờ nhớ hơn khoảng 20% số từ, nên đáp án thứ hai là đúng."],
  [17, 9, "Đoạn D: dậy trước khi não sẵn sàng làm tiết đầu kém hiệu quả.",
   "“many teenagers are forced to wake up before their brains are ready, so their first lessons are less useful” — đoạn D nói khi trường bắt đầu rất sớm, nhiều em bị buộc dậy trước khi não sẵn sàng nên các tiết đầu kém hiệu quả, nên đáp án thứ hai là đúng."],
  [17, 10, "Đoạn D nêu đúng kết quả ban đầu này → Đúng.",
   "“Some schools have tried starting later, and early results show better attendance and slightly higher test scores” — đoạn D nêu đúng kết quả ban đầu này (chuyên cần tốt hơn, điểm thi cao hơn một chút) nên câu nói là Đúng, đáp án “True” là đúng."],
  [18, 4, "Đoạn B liệt kê các chi phí mới.",
   "“companies must invest in secure software, in training managers to lead teams they rarely meet, and in rules about working hours across time zones” — đoạn B liệt kê đúng các chi phí mới, nên đáp án thứ hai là đúng."],
  [18, 12, "Đoạn E: vấn đề thiết kế là xây dựng mô hình làm việc và thành phố phù hợp cả hai.",
   "“how to build work patterns, and cities, that fit both” — đoạn E nói cuộc tranh luận đã chuyển sang vấn đề thiết kế khó hơn: xây dựng mô hình làm việc và thành phố phù hợp với cả hai, nên đáp án thứ hai là đúng."],
  [19, 0, "Đoạn A: cứ hai tuần, một ngôn ngữ chết cùng người nói cuối cùng.",
   "“Every two weeks, somewhere in the world, a language dies with its last speaker” — đoạn A nói cứ mỗi hai tuần, ở đâu đó trên thế giới, một ngôn ngữ chết cùng với người nói cuối cùng của nó, nên đáp án đầu tiên là đúng."],
  [19, 1, "Đoạn A: khoảng một nửa trong số 7.000 ngôn ngữ có thể biến mất.",
   "“of the roughly seven thousand languages spoken today, about half may disappear by the end of this century” — đoạn A ước tính khoảng một nửa trong số khoảng 7.000 ngôn ngữ hiện nay có thể biến mất vào cuối thế kỷ này, nên đáp án đầu tiên là đúng."],
  [19, 2, "Đoạn A: ngôn ngữ mờ dần khi người nói ngừng truyền cho con.",
   "“A language usually fades when its speakers, often for good economic reasons, stop passing it to their children, and the children grow up speaking a larger, more useful language instead” — đoạn A nói ngôn ngữ thường mờ dần khi người nói ngừng truyền nó cho con cái vì lý do kinh tế chính đáng, nên đáp án đầu tiên là đúng."],
  [19, 4, "Đoạn B liệt kê những điều ngôn ngữ mang theo.",
   "“A language carries a particular way of seeing the world: names for local plants and animals, stories about the land, jokes that only make sense in that language, and ways of showing respect that have no exact translation” — đoạn B liệt kê đúng những điều ngôn ngữ mang theo, nên đáp án đầu tiên là đúng."],
  [19, 8, "Đoạn D so sánh với bảo tàng: an toàn nhưng không còn sống.",
   "“they preserve a language like a museum preserves an object: safe, but no longer alive” — đoạn D so sánh ghi âm, viết từ điển, quay phim với bảo tàng bảo tồn một vật: an toàn nhưng không còn sống, nên đáp án đầu tiên là đúng."],
  [19, 11, "Đoạn D liệt kê trường song ngữ, radio, tài liệu chính thức.",
   "“bilingual schools where children learn in both languages, radio programmes in the local language, and official documents available in that language” — đoạn D liệt kê đúng trường song ngữ, chương trình radio bằng ngôn ngữ địa phương và tài liệu chính thức bằng ngôn ngữ đó, nên đáp án đầu tiên là đúng."] /* SUA 07/12 v286: [19,11] cap nhat why theo ban sinh lai SYS-1 (T1 §3.8 why-strip: chi khac truong why; 3 check kem theo — dai hon why cu, trich dan co trong bai, why cu khong con — deu PASS). LUU Y: so thu tu dap an trong why ("dau tien") khong khop vi tri a hien tai (q11 a=1) — tinh trang lech nay CO SAN o ca cac muc PASS khac (vd rm[18].q4 a=3 nhung why ghi "thu hai", rm[16].q11 a=3 nhung why ghi "thu ba", rm[17].q3 a=3 nhung why ghi "thu hai"): why viet theo thu tu lua chon cu, check E chi doi chieu van ban why voi snapshot chu khong kiem so thu tu voi a — can coordinator quyet co sua toan bo so thu tu why theo a hien tai khong (noi dung, khong phai pin) */
];
const rm = C.readingMock || [];
check("E0 readingMock du 21 bai", rm.length === 21, "n=" + rm.length);
WHY36.forEach(function (t, i) {
  const p = rm[t[0]] || {};
  const q = ((p.questions || [])[t[1]]) || {};
  const label = "E" + (i + 1) + " P" + (t[0] + 1) + " Q" + (t[1] + 1);
  check(label + " why moi dung gia tri", q.why === t[3], "why=" + JSON.stringify((q.why || "").slice(0, 60)));
  check(label + " why moi dai hon why cu", typeof q.why === "string" && q.why.length > t[2].length, "moi=" + (q.why || "").length + " cu=" + t[2].length);
  const segs = [];
  const qre = /“([^”]*)”/g; let qm;
  while ((qm = qre.exec(q.why || ""))) segs.push(qm[1]);
  const longest = segs.slice().sort(function (a, b) { return b.length - a.length; })[0] || "";
  check(label + " trich dan tieng Anh dai nhat co nguyen van trong bai", segs.length >= 1 && (p.text || "").indexOf(longest) >= 0, "quote=" + JSON.stringify(longest.slice(0, 60)));
  check(label + " why cu khong con trong file", contentNewSrc.indexOf(t[2]) < 0);
});

/* ---- F. Song 44 am ---- */
const waves = w.RB_PH_WAVES || {};
check("F1 song W1 = 23", (waves[1] || []).length === 23, "n=" + (waves[1] || []).length);
check("F2 song W2 = 11", (waves[2] || []).length === 11, "n=" + (waves[2] || []).length);
check("F3 song W3 = 10", (waves[3] || []).length === 10, "n=" + (waves[3] || []).length);
const all44 = (waves[1] || []).concat(waves[2] || [], waves[3] || []);
const OLD44 = ["m", "n", "p", "b", "f", "s", "h", "l", "t", "d", "k", "ɡ", "ŋ", "j", "i:", "e", "ɑ:", "ɔ:", "u:", "eɪ", "aɪ", "aʊ", "ɔɪ", "ɪ", "ʊ", "ʌ", "ɒ", "ɪə", "eə", "ʊə", "əʊ", "ə", "v", "z", "tʃ", "dʒ", "r", "w", "æ", "ɜ:", "θ", "ð", "ʒ", "ʃ"];
check("F4 tong 44 am, khong them/bot am nao", all44.length === 44 && all44.slice().sort().join("|") === OLD44.slice().sort().join("|"), "n=" + all44.length);
function waveOf(sym) { if ((waves[1] || []).indexOf(sym) >= 0) return 1; if ((waves[2] || []).indexOf(sym) >= 0) return 2; return 3; }
[["i:", "ɪ"], ["ɑ:", "æ"], ["ɔ:", "ɒ"], ["u:", "ʊ"], ["ɜ:", "ə"], ["eɪ", "e"]].forEach(function (pr) {
  check("F5 cap dai-ngan cung dot: " + pr[0] + "/" + pr[1], waveOf(pr[0]) === waveOf(pr[1]), "W" + waveOf(pr[0]) + "/W" + waveOf(pr[1]));
});
check("F6 RB_PH1/RB_PH2 khong doi (23/21)", ((w.RB_PH1 || []).length) === 23 && ((w.RB_PH2 || []).length) === 21, "PH1=" + (w.RB_PH1 || []).length + " PH2=" + (w.RB_PH2 || []).length);
check("F7 phAllOrder() = 44 am theo song moi", typeof w.phAllOrder === "function" && w.phAllOrder().length === 44 && w.phAllOrder().join("|") === all44.join("|"));

/* ---- G. Band 0: buoc Phat am 44 am ---- */
const b0 = w.rbChSteps("Band 0");
check("G1 rbChSteps('Band 0') co 51 buoc (SUA 19/12 v308: 11->51 do Đợt A them 40 buoc Band 0; SUA 29/11 v267 (TRIAGE-A): T5 bo buoc Phat am 44 am khoi Band 0 (dem 2 lan voi pron1 mo dau Chuong 1): 12->11; SUA 29/11 v266 W1: +1 bo tu vung Gia dinh Band 0, 11->12)", b0.length === 51, "n=" + b0.length);
check("G2 buoc dau la Viet (write:95) (SUA 29/11 v267 (TRIAGE-A): T5 bo buoc Phat am 44 am khoi Band 0 (dem 2 lan voi pron1 mo dau Chuong 1) — Phat am 44 am chi con o buoc mo dau Chuong 1, pron1); SUA 06/12 v285: write:94->95 do +1 bai Viet moi v285-014 dich chuyen chi so write", !!b0[0] && b0[0].type === "Viết" && b0[0].doneKey === "write:95", JSON.stringify(b0[0] && b0[0].type));
check("G3 lesson buoc dau {type:skillWrite, idx:95} (SUA 29/11 v267 (TRIAGE-A): T5 bo buoc Phat am 44 am khoi Band 0 (dem 2 lan voi pron1 mo dau Chuong 1)) — Phat am van la buoc mo dau Chuong 1 (RB_CH1_STEPS[0]=pron1); SUA 06/12 v285: idx 94->95 do +1 bai Viet moi v285-014", !!b0[0] && b0[0].lesson && b0[0].lesson.type === "skillWrite" && b0[0].lesson.idx === 95 && (w.RB_CH1_STEPS || [])[0] && (w.RB_CH1_STEPS || [])[0].id === "pron1");
check("G4 doneKey buoc dau = write:95 (SUA 29/11 v267 (TRIAGE-A): T5 bo buoc Phat am 44 am khoi Band 0 (dem 2 lan voi pron1 mo dau Chuong 1)); SUA 06/12 v285: write:94->95 do +1 bai Viet moi v285-014", !!b0[0] && b0[0].doneKey === "write:95");
check("G5 50 buoc sau write:95 — 1 bo tu vung + 9 buoc Viet + 10 Nghe ngan + 10 Nghe dai + 10 Doc + 10 Noi (SUA 19/12 v308: 11->51 buoc do Đợt A; SUA 29/11 v267 (TRIAGE-A): T5 bo buoc Phat am 44 am khoi Band 0 (dem 2 lan voi pron1 mo dau Chuong 1); SUA 29/11 v266 W1: +vocabPos:305); SUA 06/12 v285: write:95-103->96-104 do +1 bai Viet moi v285-014", b0.slice(1).map(function (s) { return s.doneKey; }).join(",") === "vocabPos:305,write:96,write:97,write:98,write:99,write:100,write:101,write:102,write:103,write:104,listen:1,listen:96,listen:97,listen:107,listen:241,listen:242,listen:243,listen:244,listen:253,listen:254,listenLong:0,listenLong:73,listenLong:74,listenLong:75,listenLong:76,listenLong:77,listenLong:78,listenLong:79,listenLong:80,listenLong:81,read:54,read:55,read:161,read:162,read:163,read:164,read:165,read:166,read:167,read:168,speak:30,speak:31,speak:121,speak:122,speak:123,speak:124,speak:125,speak:126,speak:127,speak:128", b0.slice(1).map(function (s) { return s.doneKey; }).join(","));
check("G6 RB_CH1_GATE_NEED van need=6/total=7 (khong doi — chi doi dang bieu dien) (SUA 07/12 v286: index.html:2722 nay khai bao dang object {need:6,total:7} — luat gate cu de tham chieu; cong moi dung chapterTestOpen theo content-new.js:361)", w.RB_CH1_GATE_NEED && w.RB_CH1_GATE_NEED.need === 6 && w.RB_CH1_GATE_NEED.total === 7, "v=" + JSON.stringify(w.RB_CH1_GATE_NEED));
w.eval("state.phDone = {}; state.phSkipped = [];");
check("G7 rbStepDone({doneKey:pron44}) = false khi chua hoc am nao (SUA 29/11 v267 (TRIAGE-A): T5 bo buoc Phat am 44 am khoi Band 0 (dem 2 lan voi pron1 mo dau Chuong 1): buoc pron44 khong con trong rbChSteps Band 0 — goi thang nhanh pron44 trong rbStepDone)", w.eval("rbStepDone({doneKey:\"pron44\"})") === false);
w.eval("phAllOrder().forEach(function (s) { state.phDone[s] = true; });");
check("G8 rbStepDone({doneKey:pron44}) = true khi ca 44 am da xong (SUA 29/11 v267 (TRIAGE-A): T5 bo buoc Phat am 44 am khoi Band 0 (dem 2 lan voi pron1 mo dau Chuong 1))", w.eval("rbStepDone({doneKey:\"pron44\"})") === true);
w.eval("state.phDone = {}; state.phSkipped = []; phAllOrder().slice(0, 22).forEach(function (s) { state.phDone[s] = true; }); phAllOrder().slice(22).forEach(function (s) { state.phSkipped.push(s); });");
check("G9 rbStepDone({doneKey:pron44}) = true khi 22 xong + 22 bo qua (SUA 29/11 v267 (TRIAGE-A): T5 bo buoc Phat am 44 am khoi Band 0 (dem 2 lan voi pron1 mo dau Chuong 1))", w.eval("rbStepDone({doneKey:\"pron44\"})") === true);
w.eval("state.phDone = {}; state.phSkipped = []; phAllOrder().slice(0, 43).forEach(function (s) { state.phDone[s] = true; });");
check("G10 rbStepDone({doneKey:pron44}) = false khi thieu 1 am (43/44) (SUA 29/11 v267 (TRIAGE-A): T5 bo buoc Phat am 44 am khoi Band 0 (dem 2 lan voi pron1 mo dau Chuong 1))", w.eval("rbStepDone({doneKey:\"pron44\"})") === false);

/* ---- H. Chuoi cam ---- */
const banned = ["W", "a", "v", "2", "V", "e", "c", "2"].join("");
check("H1 khong co chuoi cam trong content-new.js", contentNewSrc.indexOf(banned) < 0);

console.log("\nTONG V213 DATA: " + pass + " PASS, " + fail + " FAIL");
if (failures.length) console.log("FAILURES: " + failures.join(" | "));
process.exit(fail ? 1 : 0);
