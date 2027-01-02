"use strict";
/* v294 F: probe sua verifier E (S1 quarantine 145 + S2/S3). */
const fs = require("fs"), path = require("path");
const { load, checker, read, DIR } = require("./v294_harness.js");
const { w, doc, html, loadErr, ev } = load();
const { check, done } = checker();
check("load", !loadErr, loadErr && loadErr.stack);
for (const f of ["pronunciada-targets.js", "pron-v294-perception-en.js", "pron-v294-perception-tc.js", "pron-v294-perception-zh.js", "pron-v294-perception-tp.js", "pron-v294-suprasegmental.js"]) {
  try { w.eval(read(f)); } catch (e) { check("eval " + f, false, e.message); }
}
// S1 quarantine 145 dung 10 key correct_v2.fail ngoai tap cu
const TEN = ["en:phr:ɜ::alt", "tp:exp:ㄸ:1:alt", "tp:exp:ㅂ:1:alt", "tp:exp:ㅛ:1:alt", "tp:exp:받침 ㅂ/ㅍ:1:alt", "zh:exs:iao:1:alt", "zh:exs:thanh 4:0:alt", "zh:sen:ou:alt", "zh:sen:ün:alt", "zh:spk:34:6:alt"];
const q = JSON.parse(ev(`JSON.stringify(Object.keys(window.PRON_ALT_META).filter(function(k){return window.PRON_ALT_META[k].quarantine;}))`));
check("S1 quarantine 145", q.length === 145, q.length);
check("S1 du 10 key correct_v2", TEN.every(k => q.includes(k)), TEN.filter(k => !q.includes(k)).join(","));
check("S1 quarantine chi phan hoi khong chan (guard source)", /meta\.feedbackOnly \|\| meta\.quarantine/.test(html) && /feedbackOnly \? true : con\.passed/.test(html));
/* SUA 23/12 W1-INT (W1-B3 S1-7): 9 am TC viet lai theo giong My (bo "am dai" o i:/u:/ɑ:/ɔ:, r-color thay truot ve 'ơ' o ɪə/eə/ʊə/ɜ:, /oʊ/ bat dau tu /o/) nen tipText EN goc (kieu Anh) khong con xuat hien nguyen van trong dong khau hinh TC — kiem dung noi dung My cua tung am thay vi chuoi EN goc. 34 am con lai giu kiem nguyen van. */
// S2-1 tipText 44 EN + 43 TC o dong khau hinh; tcSen 43/43 trong bai TC
const tip = JSON.parse(ev(`(function(){
  var enOk=0,enN=0,tcOk=0,tcN=0,tcSenOk=0;
  phAllOrder().forEach(function(sym){enN++;var usM=(typeof phEnFrame==="function"&&phEnFrame()==="us");var p=phEntry(usM?phUsKey(sym):sym, usM);
    if(p&&p.tipText&&pronFlowMouthLines("en",sym).some(function(ln){return ln.indexOf(p.tipText)>=0;}))enOk++;});
  tcPhKeys().map(tcEnKey).forEach(function(sym){tcN++;var p=phEntry(sym);var d=pronFlowAnchorData("tc",sym);
    var want=({"i:":"không phải ở độ dài","ɑ:":"không tách /ɒ/ riêng","ɔ:":"đừng đọc thành 'o' dẹt","u:":"không phải độ dài","ɜ:":"mang màu /r/ suốt cả âm","əʊ":"đừng bắt đầu từ âm giữa","ɪə":"không trượt về âm 'ơ' ở giữa miệng","eə":"đừng lướt về 'ơ'","ʊə":"đừng thả về 'ơ'"})[sym]||p.tipText;
    if(d.mouthLines.some(function(ln){return ln.indexOf(want)>=0;}))tcOk++;
    var senAll=[d.sentence].concat(d.extraSentences.map(function(x){return x.text;}));
    if(p.tcSen&&senAll.indexOf(p.tcSen)>=0)tcSenOk++;});
  return JSON.stringify({enOk:enOk,enN:enN,tcOk:tcOk,tcN:tcN,tcSenOk:tcSenOk});})()`));
console.log("TIP_TCSEN " + JSON.stringify(tip));
check("S2-1 tipText EN 44/44 + TC 43/43 (SUA 30/12 v330: so tipText theo khung dang bat (My mac dinh) — 10 am My co tipText My rieng, khong so voi tip Anh cu; SUA 23/12 W1-INT: 9 am TC kiem noi dung My)", tip.enOk === 44 && tip.tcOk === 43, JSON.stringify(tip));
check("S2-1 tcSen trong bai TC 43/43", tip.tcSenOk === 43, tip.tcSenOk);
// S2-2 note ZH content-new
const cn = read("content-new.js");
/* SUA 30/12 v328: ngoai le S7 — 2 hang note ZH_S7_NOTE_SPEAK / ZH_S7_NOTE_ROLE (moi hang
   dinh nghia 2 lan: khoi speak.js + speak_b.js, role.js + role_b.js) ghi that bai Noi /
   Nhap vai chặng 7 chua co AI cham tieng Trung ("chưa chấm điểm — AI chấm tiếng Trung
   chưa có"); day la cong bo that theo thiet ke v328, khong phai loi v294. Strip dung 4 dong
   dinh nghia hang truoc khi dem, theo tien le strip parenthetical o test_v294_integration_c.js
   (SUA 23/12 v315 F5c) va strip the chen o test_v232_zh_accuracy.js — check van siet chat
   voi moi bai khac: bat ky "chưa chấm điểm" nao ngoai 4 dong nay van FAIL; pin nhap vai giu 13. */
const cnS22 = cn.replace(/^var ZH_S7_NOTE_(SPEAK|ROLE) = .*$/gm, "");
check("S2-2 note Noi ZH het 'chua cham diem' (53 ban moi, nhap vai giu 13; SUA 30/12 v328: ngoai le 4 dong dinh nghia ZH_S7_NOTE_SPEAK/ROLE chặng 7 chua co AI cham)",
  (cnS22.match(/luyện nói nhại: nghe mẫu, đọc to từng câu để máy chấm từng âm/g) || []).length === 53 &&
  !cnS22.includes("tự luyện nói nhại, chưa chấm điểm") &&
  (cnS22.match(/tự luyện nhập vai, chưa chấm điểm/g) || []).length === 13);
// S2-4 perception mot tuong phan/session moi anchor, offset 0/8/16
const perc = JSON.parse(ev(`(function(){
  var bad=[],checked=0;
  [["en","EN"],["tc","TC"],["zh","ZH"],["tp","TP"]].forEach(function(pair){
    var data=window["PRON_PERCEPTION_V294_"+pair[1]];
    var anchors={};data.items.forEach(function(it){anchors[it.anchorSound]=1;});
    Object.keys(anchors).forEach(function(a){
      [0,8,16].forEach(function(off){
        var sess=pronPercSessionItems(data,pair[0],a,off);
        if(!sess)return;checked++;
        var cids={};sess.items.forEach(function(it){cids[it.contrastId]=1;});
        if(sess.items.length!==8||Object.keys(cids).length!==1||!sess.contrast||sess.contrast.id!==sess.items[0].contrastId)
          bad.push(pair[0]+":"+a+":"+off+":"+Object.keys(cids).join("+"));
      });
    });
  });
  return JSON.stringify({checked:checked,bad:bad});})()`));
console.log("PERC_ONE_CONTRAST " + JSON.stringify(perc));
check("S2-4 session perception dung mot tuong phan", perc.bad.length === 0 && perc.checked > 100, JSON.stringify(perc.bad.slice(0, 5)));
// S2-5 ZH transcription 128 phan biet duoc khi luu kem transcription
const zhT = JSON.parse(ev(`(function(){
  var items=window.PRON_PERCEPTION_V294_ZH.items.filter(function(it){return it.itemType==="transcription";});
  var dupText=items.filter(function(it){return it.options[0].text===it.options[1].text;}).length;
  var distinct=items.filter(function(it){
    var o=it.options.map(function(x){return x.transcription?(x.text+" ("+x.transcription+")"):x.text;});
    return o[0]!==o[1];}).length;
  return JSON.stringify({n:items.length,dupText:dupText,distinct:distinct});})()`));
check("S2-5 ZH transcription 128/128 phan biet khi kem pinyin", zhT.n === 128 && zhT.distinct === 128, JSON.stringify(zhT));
check("S2-5 recordQuizError luu transcription (source)", /o: it\.options\.map\(function \(o\) \{ return o\.transcription/.test(html));
// S2-6 + S3 chu/caption/TTS/code chet
check("S2-6 gd23 bo 'giu nguyen quiz shadowing'", !html.includes("giữ nguyên quiz shadowing"));
check("S2-6 nhom on TC 43 am", html.includes("trong 43 âm tiếng Anh (TOEIC)") && !html.includes("trong 44 âm tiếng Anh — mỗi âm có video riêng"));
check("S3 caption khong khang dinh qua metadata", !html.includes("dạy bằng tiếng Việt, thấy rõ miệng") && !html.includes("giáo viên hiện hình, thấy rõ miệng"));
check("S3 supra TTS bo dau |", /hearText = .*replace\(\/\\s\*\\\|\\s\*\/g, " "\)/.test(html));
check("S3 code chet da go", ev(`typeof renderEarDisc`) === "undefined" && ev(`typeof renderWeakPronDrill`) === "undefined" && ev(`typeof phDetailHTML`) === "undefined");
// Render jsdom: khau hinh EN sub2 co Meo; TC sub5 co tcSen; diag/SRS khong strip phut/chuoi
function render(code) { ev(code); return doc.querySelector("#app").innerHTML; }
let h = render(`curLesson={type:"pron",sound:"m",sub:2};renderPronLesson(document.querySelector("#app"),curLesson)`);
check("render khau hinh EN co dong Meo", h.includes("Mẹo:"), h.slice(0, 300));
const tcCase = JSON.parse(ev(`(function(){var out=null;tcPhKeys().map(tcEnKey).forEach(function(sym){var p=phEntry(sym);var d=pronFlowAnchorData("tc",sym);if(!out&&p.tcSen&&p.tcSen!==d.sentence)out={sym:sym,tcSen:p.tcSen};});return JSON.stringify(out);})()`));
h = render(`curLesson={type:"pron",sound:${JSON.stringify(tcCase.sym)},sub:5,tcPron:true};renderPronLesson(document.querySelector("#app"),curLesson)`);
check("render TC sub5 co tcSen luyen them", h.includes(tcCase.tcSen) && h.includes("Câu công sở"), tcCase.sym);
h = render(`curLesson={type:"pronDiag",track:"en"};renderPronDiag(document.querySelector("#app"),curLesson)`);
check("S2-3 render chan doan khong phut/chuoi, giu tien do Mau", !h.includes("lessonGoalStrip") && !/Chuỗi \d+ ngày/.test(h) && h.includes("Mẫu 1/"), h.slice(0, 300));
h = render(`state.pronSrs={"s:en:θ":{track:"en",kind:"sound",sym:"θ",symVi:"th",due:"2020-01-01",level:0,streak:0,fails:0}};curLesson={type:"pronSrs",key:"s:en:θ"};renderPronSrs(document.querySelector("#app"),curLesson)`);
check("S2-3 render SRS phat am khong phut/chuoi", !h.includes("lessonGoalStrip") && h.includes("Ôn phát âm"), h.slice(0, 300));
h = render(`curLesson={type:"reviewCard",cardKey:"s0:0"};renderReviewCard(document.querySelector("#app"),curLesson)`);
check("S2-3 render SRS the khong phut/chuoi", !h.includes("lessonGoalStrip") && h.includes("Ôn thẻ đến hạn"), h.slice(0, 300));
// ZH Noi render: note moi + nut may cham, khong mau thuan
h = render(`curLesson={type:"zhSpeak",idx:0};renderZhSpeak(document.querySelector("#app"),curLesson)`);
check("render Noi ZH: nut may cham, khong 'chua cham diem' cua bai Noi", h.includes("máy chấm từng âm") && !h.includes("tự luyện nói nhại, chưa chấm điểm"), h.slice(0, 300));
// cache van v294, vat am dung ban truoc o G1
const sw = read("sw.js");
check("cache v300 x1, v299 x0 trong sw (SUA 13/12 v300: bump cache v299->v300; phu dinh v299 -> v300, cu v298 -> v299); SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", (sw.match(/ielts-cache-v359/g) || []).length === 1 && (sw.match(/ielts-cache-v304/g) || []).length === 0); /* SUA 13/12 v299: phu dinh v297 -> v298 (ban cu vua thay, bay v228) */ /* SUA 13/12 v298: phu dinh v293 (loi thoi) -> v297 (ban cu vua thay, bay v228) */
done("test_v294_fix_f");
