/* PHA 3 — test dem so luong sau khi ghep 5 batch (ZH truoc, Anh sau).
   Khong sua test cu. Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_phase3_counts.js
   So lieu goc (probe 27/10 truoc pha 3): ban do 788 buoc; vocab 95/1906; grammar 64; reading 78/393;
   listeningPlus 26/130; speaking 79; roleplay 30; writing 58; drills 36; typing 95/950;
   zhVocab 18/360; module ZH 145 (G30 R20 L25 S30 RO20 W20). */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
// SUA 07/12 v286: doi duong nap config.js/content.js tu cay cu sang cay nhap
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);
const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
let pass = 0, fail = 0; const failures = [];
function check(name, cond, extra) { if (cond) { pass++; console.log("PASS " + name); } else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + extra : "")); } }
const probe = `
window.__P3 = (function(){
  var out = { chapters: {}, en: {}, zh: {}, gates: {} };
  var bands = ["Band 2,0","Band 2,5","Band 3,0","Band 3,5","Band 4,0","Band 4,5","Band 5,0","Band 5,5","Band 6,0","Band 6,5","Band 7,0","Band 7,5+"];
  var total = 0;
  bands.forEach(function(b){ var st = rbChSteps(b); out.chapters[b] = st.length; total += st.length; });
  out.chaptersTotal = total;
  var sum = function(arr, f){ return (arr||[]).reduce(function(a,x){ return a + (f(x)||0); }, 0); };
  out.en = {
    vocabSets: CONTENT.vocab.length, vocabCards: sum(CONTENT.vocab, function(s){ return (s.cards||[]).length; }),
    typingSets: CONTENT.typing.length, typingQs: sum(CONTENT.typing, function(s){ return (s.sentences||[]).length; }),
    grammar: CONTENT.grammar.length, reading: CONTENT.reading.length, readingQs: sum(CONTENT.reading, function(r){ return (r.questions||[]).length; }),
    listeningPlus: CONTENT.listeningPlus.length, listeningPlusQs: sum(CONTENT.listeningPlus, function(r){ return (r.questions||[]).length; }),
    speaking: CONTENT.speaking.length, roleplay: CONTENT.roleplay.length, writing: CONTENT.writing.length, drills: CONTENT.writingDrills.length,
    chapterTestQs: {}
  };
  bands.forEach(function(b){ out.en.chapterTestQs[b] = chapterTestQuestions(b).reduce(function(a,p){ return a + p.qs.length; }, 0); });
  out.zh = {
    vocabSets: CONTENT.zhVocab.length, vocabCards: sum(CONTENT.zhVocab, function(s){ return (s.cards||[]).length; }),
    G: ZH_GRAMMAR.length, R: ZH_READING.length, L: ZH_LISTENING.length, S: ZH_SPEAK.length, RO: ZH_ROLE.length, W: ZH_WRITE.length,
    byStage: {}, chapterTest: {}, mock: {}, stageSeqLen: {}
  };
  [1,2,3,4,5,6].forEach(function(st){
    out.zh.byStage[st] = {
      G: ZH_GRAMMAR.filter(function(x){ return x.stage===st; }).length,
      R: ZH_READING.filter(function(x){ return x.stage===st; }).length,
      L: ZH_LISTENING.filter(function(x){ return x.stage===st; }).length,
      S: ZH_SPEAK.filter(function(x){ return x.stage===st; }).length,
      RO: ZH_ROLE.filter(function(x){ return x.stage===st; }).length,
      W: ZH_WRITE.filter(function(x){ return x.stage===st; }).length
    };
    out.zh.chapterTest[st] = zhChapterTestQuestions(st).reduce(function(a,p){ return a + p.qs.length; }, 0);
    out.zh.mock[st] = zhMockBuild(st).total;
    out.zh.stageSeqLen[st] = zhStageSeq(st).length;
    var mp = zhChapterTestMapHTML(st);
    out.zh.gates = out.zh.gates || {};
    out.zh.gates["map"+st] = (mp.indexOf("chưa có")>=0) ? "blocked" : "open";
  });
  var ex = zhPracticeExamHTML();
  out.zh.gates.exam = [2,3,4,5,6].map(function(st){ return st + ":" + (ex.indexOf('data-zhmock="'+st+'"')>=0 ? "listed" : "not-listed"); }).join(",");
  // Kiem tra sua tieu de trung + quy uoc 不 trong file da ghep
  out.fixes = {
    sundayRice: CONTENT.reading.filter(function(r){ return r.title === "Grandma's Sunday Rice"; }).length,
    cookingGrandma: CONTENT.reading.filter(function(r){ return r.title === "Cooking Rice with Grandma"; }).length,
    buRenzhen: ZH_READING.filter(function(r){ return (r.pinyin||"").indexOf("bù rènzhēn")>=0; }).length
      + ZH_LISTENING.filter(function(r){ return JSON.stringify(r.lines||[]).indexOf("bù rènzhēn")>=0; }).length,
    buRenzhenSpoken: ZH_READING.filter(function(r){ return (r.pinyin||"").indexOf("bú rènzhēn")>=0; }).length
      + ZH_LISTENING.filter(function(r){ return JSON.stringify(r.lines||[]).indexOf("bú rènzhēn")>=0; }).length
  };
  return out;
})();
`;
w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n" + probe);
const P = w.__P3;
/* P0 (28/10/2026): 2,0: 74, 2,5: 78, 3,0: 91, 3,5: 67, 4,0: 72, 4,5: 77, 5,0: 98, 5,5: 109, 6,0: 129, 6,5: 131, 7,0: 121, 7,5+: 87; tong 1134. */
/* SUA 28/10 (dot trung): pin chuong cu da loi thoi truoc dot nay (do lai tren backup truoc dot: 75/79/93/69/75/80/102/115/121/130/117/83 = 1139) — cap nhat ve so that sau dot: bo 12 buoc Noi Roleplay (4,5:-1, 5,0:-4, 5,5:-3, 6,0:-4). */
  /* SUA 29/10 (spec 4): 4,5: 79->81, 5,0: 98->103, 5,5: 112->117 (+12 bo moi theo band). */
  /* SUA 30/10 (dot mo rong): 5,0: 103->121, 5,5: 117->138, 6,0: 117->140, 6,5: 130->143, 7,0: 117->122 (cac chuong khac giu nguyen). */
  // SUA 31/10 dot expand15: 6 chuong dau +18 bai Doc (2,0:+3, 2,5:+2, 3,0:+2, 3,5:+3, 4,0:+4, 4,5:+4).
  const expCh = { "Band 2,0": 111, /* SUA 19/12 v308: 95->111 do Đợt A +16 buoc */ /* SUA 04/12 v281: 94->95 do +1 bo so dem v280; SUA 29/11 v267 (TRIAGE-A): S7 doi gram2 'Toi ten la...' tu ch1 xuong Band 2,0: 93->94 */ "Band 2,5": 99, "Band 3,0": 143, /* SUA 19/12 v308: 118->143 do Đợt A +25 buoc */ "Band 3,5": 93, "Band 4,0": 150, /* SUA 19/12 v308: 102->150 do Đợt A +48 buoc */ "Band 4,5": 107, /* SUA 05/12 v282: 102->104 do L1 +2 bo S1 Band 4,5 */ "Band 5,0": 164, /* SUA 14/12 v301 DU-EN-08: +3 bài đọc Band 5,0 (read:191-193), 161->164 */ "Band 5,5": 221, /* SUA 19/12 v308: 159->221 do Đợt A +62 buoc */ /* SUA 05/12 v282: 157->159 do L1 +2 bo S1 Band 5,5 */ "Band 6,0": 163, "Band 6,5": 172, /* SUA 23/12 v315 G3-B2: 170->172 do 2 tram ngu phap gramOld:153 'Thi tuong lai trong qua khu' + gramOld:154 'Bi dong voi get va bi dong hai tan ngu' doi level Band 8,5->Band 6,5 (do that runtime: rbChSteps Band 6,5 draft=172, main live v320=170; CONTENT.grammar 161 ca 2 ban) */ /* SUA 05/12 v282: 164->167 do L1 +2 bo S1 + L4 +1 bo diagram Band 6,5 */ "Band 7,0": 280, /* SUA 05/12 v282: 267->270 do L1 +2 bo S1 + L4 +1 bo diagram Band 7,0 */ "Band 7,5+": 102 }; /* SUA 04/12 v279: Band 4,5 101->102, 5,5 156->157, 6,5 163->164, 7,5+ 99->100 do +4 thu Task 1 GT; SUA 06/12 v285: 3,0 115->118, 4,0 99->102, 4,5 104->107, 7,0 275->278 do +12 muc van hoa v285-012 */ /* SUA 28/11 v266: +30 buoc (8 LP + 1 vocab B0 + 8 Viet + 13 Doc) */ /* SUA 31/10 dot expand18: +112 buoc; SUA 31/10 dot expand19: 7,5+ +5 buoc Noi; SUA 17/11 v213: Band 5,0 156 -> 157 (+1 tram ngu phap moi) */
Object.keys(expCh).forEach(function (b) { check("P3 chuong " + b + " = " + expCh[b] + " buoc", P.chapters[b] === expCh[b], "got " + P.chapters[b]); });
check("P3 tong ban do = 1805 buoc (SUA 19/12 v308: 1652->1803 do Đợt A +151 buoc chuong 2-13; SUA 14/12 v301 DU-EN-08: +3 bài đọc Band 5,0 (read:191-193), 1648->1651; SUA 07/12 v286: 1647->1648 do 4b them 1 buoc (6,0 -1, 6,5 +1, 7,0 +1); SUA 05/12 v284: 1624->1635 do +11 buoc (6,0 +2, 6,5 +2, 7,0 +5, 7,5+ +2); SUA 05/12 v282: 1614->1624 do +10 bo LP (L1 +8 S1: 2/moc 4,5/5,5/6,5/7,0; L4 +2 diagram: 1/moc 6,5/7,0); SUA 04/12 v281: 1613->1614 do +1 bo so dem v280; SUA 04/12 v279: 1609->1613 do +4 thu Task 1 GT; SUA 29/11 v267 (TRIAGE-A): S7 doi gram2 'Toi ten la...' tu ch1 xuong Band 2,0: 1606->1607; SUA 28/11 v266: +29 buoc ngoai Band 0 (8 LP + 8 Viet + 13 Doc); SUA 28/11 v265: +6 buoc labelling (1/band 2,5/3,0/3,5/4,0/4,5/5,5); SUA 31/10 dot expand15: 1359 + 18; SUA 31/10 dot expand18: +112; SUA 31/10 dot expand19: +5 buoc Noi 7,5+; SUA 02/11 dot 14: +24 buoc Band 5,0; SUA 15/11 v193: +23 tram ngu phap EN; SUA 16/11 v203: +14 muc EN trang trong/than mat; SUA 17/11 v213: +1 buoc ngu phap Band 5,0); SUA 06/12 v285: +12 buoc van hoa v285-012", P.chaptersTotal === 1805, "got " + P.chaptersTotal);
/* SUA 28/10 (dot trung T-V6): the 2626 -> 2646 (20 tu cu duoc doi len bo band cao, giu nguyen trong khoa hoc).
   SUA 28/10 (UI A-G1): the 2646 -> 2652 (bo 25 them four-nine, 6 the). */
  /* SUA 29/10 (spec 4): vocab 131 bo / 2652 the -> 143 bo / 2892 the (+12 bo x 20 the). */
  check("SUA 01/01 v335: 574->575, 13806->13821 do +1 bo/+15 the moi Octanove; SUA 31/12 v332: 13798->13806 do +8 the moi A12 (EN); SUA 30/12 v330: 13.801->13.798 do xoa 3 the programer/programing/phenix (VC-TC); SUA 26/12 v320: 13.800->13.801 do +1 the minster; SUA 25/12 v317 doi chieu: 13785->13800 do +15 the CEFR-J v1.6; P3 vocab 574 bo / 13798 the (SUA 19/12 v308: 423/8552->574/13783 do Đợt A +151 bộ/+5.231 thẻ từ lõi EN; SUA 07/12 v286: 8592->8532 do 4b gop 10 cap + xoa 1 ban sao EXPAND4; SUA 05/12 v284: 8579->8590 do +10 the so dem bo 421 + 1 the 'shambles' bo 371; SUA 28/11 v266 E11: +190 the; SUA 31/10 dot expand13: 260 + 43 bo Band 7,0; SUA 02/11 dot 14: +20 bo Band 5,0; SUA 17/11 v213: +6 bo Band 0, 2 -> 8 bo; +120 the; SUA 20/11 v225: +48 bo/950 the EN C2 moi; SUA 03/12 v276: +44 bo/903 the EN C2 moi); SUA 04/12 v280: EN 421/8559->422/8579 (+1 bo so dem v280); SUA 06/12 v285: EN +2 the bo 421", P.en.vocabSets === 575 && P.en.vocabCards === 13821, JSON.stringify({ s: P.en.vocabSets, c: P.en.vocabCards }));
check("P3 typing 131 bo / 1310 cau", P.en.typingSets === 131 && P.en.typingQs === 1310, JSON.stringify({ s: P.en.typingSets, q: P.en.typingQs }));
/* SUA 28/10 (dot trung): grammar 94 / reading 120-603 la pin loi thoi truoc dot (do lai tren backup: grammar 99, reading 123/618) — cap nhat ve so that; nghe dai 63/315 giu nguyen. */
  check("P3 grammar 161, reading 204/1024, nghe dai 174/860 (SUA 19/12 v308: reading 194/974->204/1024, LP 164/810->174/860 do +10 bai moi moi kho C2; SUA 14/12 v301 DU-EN-08: +3 bài đọc Band 5,0 (read:191-193), reading 191/962->194/974; SUA 05/12 v284: Doc 186/916->187/946 do +1 bai van hoa tranh luan + 26 cau chen, LP 156/770->164/810 do +8 bo S4; SUA 28/11 v266 E02: +8 bo completion; SUA 28/11 v266 E16: +13 bo reading; SUA 28/11 v265: +6 bo labelling; SUA 31/10 dot expand15; SUA 31/10 dot expand18: +56 bai Nghe dai; SUA 31/10 dot expand19: +8 bai Doc Band 0; SUA 15/11 v193: grammar 111 -> 134; SUA 17/11 v213: grammar 149 = 148 cu + 1 tram moi; SUA 20/11 v225: grammar 149 -> 161, +12 muc ngu phap EN C2 moi; SUA 05/12 v282: LP 146/720->156/770 do V5+L4 +2 bo diagram + L1 +8 bo S1); SUA 06/12 v285: Doc +4 bai van hoa v285-012", P.en.grammar === 161 /* SUA 20/11 v225: 149 -> 161; SUA v213: 148 -> 149 */ && P.en.reading === 204 && P.en.readingQs === 1024 && P.en.listeningPlus === 174 && P.en.listeningPlusQs === 860, JSON.stringify(P.en));
/* SUA 28/10 (dot trung): roleplay 75 -> 82 (so that kho du lieu; pin 75 loi thoi) — speaking 121 / viet 94 / luyen viet 66 giu nguyen. Luu y: buoc "Noi" trong chuong khong con dem speaking Roleplay (xem T-V5) nhung du lieu goc giu nguyen. */
  check("P3 noi goc 178, nhap vai 91, viet 169, luyen viet 94 (SUA 19/12 v308: noi 168->178, viet 159->169 do +10 bai moi moi kho C2; SUA 07/12 v286: viet 158->159 do 4b them 1 bai Viet Academic; SUA 05/12 v284: noi 163->164 +1 bai P3 van hoa tranh luan, nhap vai 86->87 +1 kich ban tranh luan, drills 86->94 do +8 drills Band 0 + Band 8,5; SUA 04/12 v279: viet 154->158 do +4 thu Task 1 GT; SUA 28/11 v266 E15: +4 pie + 4 map; SUA 31/10 dot expand16: viet 94 + 10 bai Viet Band 0; SUA 31/10 dot expand18: noi +21, viet +42; SUA 31/10 dot expand19: noi +5 bai 7,5+; SUA 02/11 dot 14: noi +4 bai Band 5,0); SUA 06/12 v285: Noi +4, Nhap vai +4 van hoa v285-012", P.en.speaking === 178 && P.en.roleplay === 91 && P.en.writing === 169 && P.en.drills === 94, JSON.stringify({ sp: P.en.speaking, ro: P.en.roleplay, w: P.en.writing, d: P.en.drills }));
Object.keys(expCh).forEach(function (b) { check("P3 kiem tra cuoi chuong " + b + " du 30 cau (SUA 31/10 dot expand14: lat cat 8+6+6 -> 10+10+10 theo tieu chi du >=30 cau)", P.en.chapterTestQs[b] === 30, "got " + P.en.chapterTestQs[b]); });
check("SUA 31/12 v332: 14355->14400 do +45 the moi A12 (ZH); SUA 31/12 v331: 14351->14355 (+4 the moi); SUA 30/12 v328: 14346->14351 (+5 the moi); P3 zhVocab 561 bo / 14346 the (SUA 19/12 v308: 9649->9650 do Đợt A ZH +1 thẻ; SUA 14/12 v301 DU-C-13: +2 thẻ 一千 HSK1 / 一万 HSK2 (9647->9649); SUA 23/11 v243: +842 the GF moi, 8802 -> 9644; SUA 21/11 v231: +266 the lap; SUA 31/10 dot expand12: 187 + 41 bo; SUA 02/11 dot (e1): +9 bo/177 the; SUA 03/11 dot (e2): +34 bo/678 the; SUA 17/11 v213: +10 bo HSK6, 90 -> 100 bo; +200 the; SUA v214: dedup -530 +500 = 1970, 100->108 bo; SUA v216 (1): dedup HSK1-5 -796 the; SUA 18/11 v219: +14 bo/280 the HSK1; SUA 19/11 v220: +27 bo/528 the HSK2; SUA 19/11 v221: +34 bo/675 the HSK3; SUA 19/11 v223: +43 bo/844 the HSK5; SUA 19/11 v224: +23 bo/451 the HSK6); SUA 04/12 v280: ZH 9644->9646 (+美国/美国人; 迟到 HSK4->HSK3); SUA 06/12 v285: ZH +1 the 第一", P.zh.vocabSets === 561 && P.zh.vocabCards === 14400, JSON.stringify({ s: P.zh.vocabSets, c: P.zh.vocabCards })); /* SUA 19/11 v224: 444 -> 467 bo, 8045 -> 8496 the (+23 bo/451 the HSK6 moi); SUA 19/11 v222: 364 -> 401 bo, 6479 -> 7201 the (+37 bo/722 the HSK4 moi) */ /* SUA 29/12 v327: HSK7 */
check("SUA 30/12 v328: tong 961->1127 (R 103->161, L 131->167, S 68->90, RO 39->48, W 77->118; G 543 khong doi); P3 module ZH 1127 (G543 R161 L167 S90 RO48 W118, SUA 29/12 v327: G428->543 do +115 muc ngu phap HSK 7-9, tong 846->961; SUA 21/12 v311: R 97->103 (+6 bai Doc L-08), L 127->131 (+4 bai Nghe L-08), tong 836->846; SUA 05/12 v284: L 125->127 do +2 doan Nghe v284-15 (HSK3-P3 + HSK4-P1), tong 834->836; SUA 05/12 v283: R 89->97, L 69->125, S 67->68, RO 38->39 do V13 + van hoa S4; tong 768->834; SUA 01/12 v270 V13: R 84->89, tong 763->768; SUA 29/11 v268 V13+L11/L16: R 72->84, S 65->67, RO 36->38;, SUA v218: G181->423 do +242 muc ngu phap ZH GF0025-2021; SUA 23/11 v244: G423->428 do +5 muc moi", P.zh.G === 543 && P.zh.R === 161 && P.zh.L === 167 && P.zh.S === 90 && P.zh.RO === 48 && P.zh.W === 118, JSON.stringify(P.zh));
check("P3 chang Trung 2: 89/14/10/11/7/10, chang 3: 88/15/21/11/8/10 (SUA 29/12 v327: G84->89 chang 2, G83->88 chang 3 do +115 muc ngu phap HSK 7-9 (chang 2 +5, chang 3 +5); SUA 05/12 v284: chang 3 L 20->21 do +1 doan Nghe HSK3-P3 v284-15; SUA 05/12 v283: chang 2 R 13->14, chang 3 R 14->15 L 10->20 do V13; SUA 01/12 v270 V13: chang 2 R 12->13 do +1 bai tranh chuyen the; SUA 23/11 v244: G81->84 chang 2, G81->83 chang 3 do +5 muc ngu phap moi; SUA 31/10 dot 17: cu 11/9/10/8/6/7 va 11/9/10/9/7/9; SUA 15/11 v192: G11->19, G12->27; SUA 15/11 v194: G19->25, G27->28; SUA 17/11 v213: G25->30, G28->35; SUA v218: G30->81, G35->81 do +51/+46 muc ngu phap ZH moi)", JSON.stringify(P.zh.byStage["2"]) === JSON.stringify({ G: 89, R: 14, L: 10, S: 11, RO: 7, W: 10 }) && JSON.stringify(P.zh.byStage["3"]) === JSON.stringify({ G: 88, R: 15, L: 21, S: 11, RO: 8, W: 10 }), JSON.stringify(P.zh.byStage));
check("P3 chang Trung 4: 78/16/22/12/8/13, chang 5: 71/19/31/11/7/13, chang 6: 69/17/30/11/7/20 (SUA 29/12 v327: G76->78 chang 4 (+2), G66->69 chang 6 (+3) do +115 muc ngu phap HSK 7-9; SUA 05/12 v284: chang 4 L 21->22 do +1 doan Nghe HSK4-P1 v284-15; SUA 05/12 v283: chang 4 R 14->16 L 13->21 S 11->12 RO 7->8, chang 5 L 11->31, chang 6 R 14->17 L 12->30 do V13 + van hoa S4; SUA 01/12 v270 V13: chang 5 R 17->19 do +2 bai HSK5 P1; SUA 31/10 dot 17: cu 9/10/8/8/6/6, 8/10/9/8/6/6, 8/8/10/8/6/7; SUA 03/11 dot (e2): chang 5/6 moi cap G+2, W+2; SUA 15/11 v192: G10->32, G10->23, G10->20; SUA 15/11 v194: G32->34, G23->25, G20->22; SUA 17/11 v213: G34->38, G25->28, G22->27; SUA v214 (d): chang 4 L10->11/W10->13, chang 5 L10->11/W12->13, chang 6 L10->12/W12->13; SUA v218: G38->76, G28->71, G27->66 do +38/+43/+39 muc ngu phap ZH moi)", JSON.stringify(P.zh.byStage["4"]) === JSON.stringify({ G: 78, R: 16, L: 22, S: 12, RO: 8, W: 13 }) && JSON.stringify(P.zh.byStage["5"]) === JSON.stringify({ G: 71, R: 19, L: 31, S: 11, RO: 7, W: 13 }) && JSON.stringify(P.zh.byStage["6"]) === JSON.stringify({ G: 69, R: 17, L: 30, S: 11, RO: 7, W: 20 }), JSON.stringify(P.zh.byStage));
check("SUA 25/12 GĐ2 B-S3-03: chang 1 148->149 (+1 buoc Viet chu zhStroke); SUA 21/12 v311: chang 1 138->148 (+10 muc L-08: 6 bai Doc + 4 bai Nghe); P3 lo trinh chang 1 = 152 buoc (SUA 29/12 v327: 149->152 do +3 muc ngu phap HSK 7-9 vao chang 1; SUA 19/12 v308: 136->138 do Đợt A ZH +2 buoc; SUA 05/12 v283: 135->136 do +1 bai Doc V13 chang 1; SUA 01/12 v270 V13: 133->135 do +2 bai tranh chuyen the chang 1; SUA 01/12 v269: +1 buoc gateway Pinyin; 31 bo tu + 95 mo-dun, SUA 01/11 dot noi-dung-giai-tri: 12G+11R+13L+11S+1RO+11W — them cum 7; SUA 15/11 v192: G12->18, +6 buoc; SUA 15/11 v194: G18->23, +5 buoc; SUA v218: G23->48, +25 buoc; SUA 18/11 v219: +14 bo tu vung HSK1, 112->126 buoc)", P.zh.stageSeqLen["1"] === 152, "got " + P.zh.stageSeqLen["1"]);
check("P3 kiem tra cuoi chang Trung 2-6 deu 30 cau, chang 1 = 30 (SUA 30/10 dot expand2: 10+10+10)", P.zh.chapterTest["2"] === 30 && P.zh.chapterTest["3"] === 30 && P.zh.chapterTest["4"] === 30 && P.zh.chapterTest["5"] === 30 && P.zh.chapterTest["6"] === 30 && P.zh.chapterTest["1"] === 30, JSON.stringify(P.zh.chapterTest));
/* MO CONG 13:11 27/10 (Bui chon "Day pha 3 va mo cong chang 5/6 luon"): lat co chu y tu assert cu "VAN DONG" sang "DA MO". */
check("P3 cong chang 5/6 DA MO theo lenh 13:11 27/10 (map open, thi thu liet ke)", P.zh.gates["map5"] === "open" && P.zh.gates["map6"] === "open" && P.zh.gates.exam.indexOf("5:listed") >= 0 && P.zh.gates.exam.indexOf("6:listed") >= 0, JSON.stringify(P.zh.gates));
check("P3 sua tieu de trung: chi con 1 'Cooking Rice with Grandma', 1 'Grandma's Sunday Rice'", P.fixes.cookingGrandma === 1 && P.fixes.sundayRice === 1, JSON.stringify(P.fixes));
/* SUA v168 (N9, GB/T 16159-2012): pinyin VIET theo thanh goc — 不 viet 'bù' (chi khi DOC
   moi doi thanh 'bú'). Check cu (28/10) bat dang viet 'bù rènzhēn' = 0, tuc la doi dang
   doc 'bú rènzhēn' trong truong pinyin; nay dao lai: dang viet phai co, dang doc khong
   duoc co trong truong pinyin doc/nghe. */
check("P3 sua 不认真 (v168 N9): pinyin viet 'bù rènzhēn' + khong con 'bú rènzhēn' trong doc/nghe Trung", P.fixes.buRenzhen > 0 && P.fixes.buRenzhenSpoken === 0, JSON.stringify(P.fixes));
console.log("\nTONG PHA 3: " + pass + " PASS, " + fail + " FAIL");
if (fail) { console.log("FAILURES: " + failures.join(" | ")); process.exit(1); }
process.exit(0);
