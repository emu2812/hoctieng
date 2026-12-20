/* PHA 3 — test dem so luong sau khi ghep 5 batch (ZH truoc, Anh sau).
   Khong sua test cu. Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_phase3_counts.js
   So lieu goc (probe 27/10 truoc pha 3): ban do 788 buoc; vocab 95/1906; grammar 64; reading 78/393;
   listeningPlus 26/130; speaking 79; roleplay 30; writing 58; drills 36; typing 95/950;
   zhVocab 18/360; module ZH 145 (G30 R20 L25 S30 RO20 W20). */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/english-web-standalone/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/english-web-standalone/content.js", "utf8");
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
      + ZH_LISTENING.filter(function(r){ return JSON.stringify(r.lines||[]).indexOf("bù rènzhēn")>=0; }).length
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
  const expCh = { "Band 2,0": 91, "Band 2,5": 96, "Band 3,0": 110, "Band 3,5": 87, "Band 4,0": 93, "Band 4,5": 95, "Band 5,0": 152, "Band 5,5": 140, "Band 6,0": 148, "Band 6,5": 148, "Band 7,0": 260, "Band 7,5+": 98 }; /* SUA 31/10 dot expand18: +112 buoc; SUA 31/10 dot expand19: 7,5+ +5 buoc Noi */
Object.keys(expCh).forEach(function (b) { check("P3 chuong " + b + " = " + expCh[b] + " buoc", P.chapters[b] === expCh[b], "got " + P.chapters[b]); });
check("P3 tong ban do = 1518 buoc (SUA 31/10 dot expand15: 1359 + 18; SUA 31/10 dot expand18: +112; SUA 31/10 dot expand19: +5 buoc Noi 7,5+; SUA 02/11 dot 14: +24 buoc Band 5,0)", P.chaptersTotal === 1518, "got " + P.chaptersTotal);
/* SUA 28/10 (dot trung T-V6): the 2626 -> 2646 (20 tu cu duoc doi len bo band cao, giu nguyen trong khoa hoc).
   SUA 28/10 (UI A-G1): the 2646 -> 2652 (bo 25 them four-nine, 6 the). */
  /* SUA 29/10 (spec 4): vocab 131 bo / 2652 the -> 143 bo / 2892 the (+12 bo x 20 the). */
  check("P3 vocab 323 bo / 6492 the (SUA 31/10 dot expand13: 260 + 43 bo Band 7,0; SUA 02/11 dot 14: +20 bo Band 5,0)", P.en.vocabSets === 323 && P.en.vocabCards === 6492, JSON.stringify({ s: P.en.vocabSets, c: P.en.vocabCards }));
check("P3 typing 131 bo / 1310 cau", P.en.typingSets === 131 && P.en.typingQs === 1310, JSON.stringify({ s: P.en.typingSets, q: P.en.typingQs }));
/* SUA 28/10 (dot trung): grammar 94 / reading 120-603 la pin loi thoi truoc dot (do lai tren backup: grammar 99, reading 123/618) — cap nhat ve so that; nghe dai 63/315 giu nguyen. */
  check("P3 grammar 111, reading 169/848, nghe dai 130/640 (SUA 31/10 dot expand15; SUA 31/10 dot expand18: +56 bai Nghe dai; SUA 31/10 dot expand19: +8 bai Doc Band 0)", P.en.grammar === 111 && P.en.reading === 169 && P.en.readingQs === 848 && P.en.listeningPlus === 130 && P.en.listeningPlusQs === 640, JSON.stringify(P.en));
/* SUA 28/10 (dot trung): roleplay 75 -> 82 (so that kho du lieu; pin 75 loi thoi) — speaking 121 / viet 94 / luyen viet 66 giu nguyen. Luu y: buoc "Noi" trong chuong khong con dem speaking Roleplay (xem T-V5) nhung du lieu goc giu nguyen. */
  check("P3 noi goc 159, nhap vai 82, viet 146, luyen viet 86 (SUA 31/10 dot expand16: viet 94 + 10 bai Viet Band 0; SUA 31/10 dot expand18: noi +21, viet +42; SUA 31/10 dot expand19: noi +5 bai 7,5+; SUA 02/11 dot 14: noi +4 bai Band 5,0)", P.en.speaking === 159 && P.en.roleplay === 82 && P.en.writing === 146 && P.en.drills === 86, JSON.stringify({ sp: P.en.speaking, ro: P.en.roleplay, w: P.en.writing, d: P.en.drills }));
Object.keys(expCh).forEach(function (b) { check("P3 kiem tra cuoi chuong " + b + " du 30 cau (SUA 31/10 dot expand14: lat cat 8+6+6 -> 10+10+10 theo tieu chi du >=30 cau)", P.en.chapterTestQs[b] === 30, "got " + P.en.chapterTestQs[b]); });
check("P3 zhVocab 271 bo / 5400 the (SUA 31/10 dot expand12: 187 + 41 bo; SUA 02/11 dot (e1): +9 bo/177 the; SUA 03/11 dot (e2): +34 bo/678 the)", P.zh.vocabSets === 271 && P.zh.vocabCards === 5400, JSON.stringify({ s: P.zh.vocabSets, c: P.zh.vocabCards }));
check("P3 module ZH 347 (G65 R61 L63 S61 RO32 W65, SUA 31/10 dot 17: cu 283 G52 R51 L52 S51 RO32 W45; SUA 31/10 dot expand18: L60->61 do +1 bai Nghe mock L1; SUA 01/11 dot noi-dung-giai-tri: +cum 7 chang 1; SUA 03/11 dot (e2): G+4, W+4)", P.zh.G === 65 && P.zh.R === 61 && P.zh.L === 63 && P.zh.S === 61 && P.zh.RO === 32 && P.zh.W === 65, JSON.stringify(P.zh));
check("P3 chang Trung 2: 11/10/10/10/6/10, chang 3: 12/10/10/10/7/10 (SUA 31/10 dot 17: cu 11/9/10/8/6/7 va 11/9/10/9/7/9)", JSON.stringify(P.zh.byStage["2"]) === JSON.stringify({ G: 11, R: 10, L: 10, S: 10, RO: 6, W: 10 }) && JSON.stringify(P.zh.byStage["3"]) === JSON.stringify({ G: 12, R: 10, L: 10, S: 10, RO: 7, W: 10 }), JSON.stringify(P.zh.byStage));
check("P3 chang Trung 4: 10/10/10/10/6/10, chang 5: 10/10/10/10/6/12, chang 6: 10/10/10/10/6/12 (SUA 31/10 dot 17: cu 9/10/8/8/6/6, 8/10/9/8/6/6, 8/8/10/8/6/7; SUA 03/11 dot (e2): chang 5/6 moi cap G+2, W+2)", JSON.stringify(P.zh.byStage["4"]) === JSON.stringify({ G: 10, R: 10, L: 10, S: 10, RO: 6, W: 10 }) && JSON.stringify(P.zh.byStage["5"]) === JSON.stringify({ G: 10, R: 10, L: 10, S: 10, RO: 6, W: 12 }) && JSON.stringify(P.zh.byStage["6"]) === JSON.stringify({ G: 10, R: 10, L: 10, S: 10, RO: 6, W: 12 }), JSON.stringify(P.zh.byStage));
check("P3 lo trinh chang 1 = 76 buoc (17 bo tu + 59 mo-dun, SUA 01/11 dot noi-dung-giai-tri: 12G+11R+13L+11S+1RO+11W — them cum 7)", P.zh.stageSeqLen["1"] === 76, "got " + P.zh.stageSeqLen["1"]);
check("P3 kiem tra cuoi chang Trung 2-6 deu 30 cau, chang 1 = 30 (SUA 30/10 dot expand2: 10+10+10)", P.zh.chapterTest["2"] === 30 && P.zh.chapterTest["3"] === 30 && P.zh.chapterTest["4"] === 30 && P.zh.chapterTest["5"] === 30 && P.zh.chapterTest["6"] === 30 && P.zh.chapterTest["1"] === 30, JSON.stringify(P.zh.chapterTest));
/* MO CONG 13:11 27/10 (Bui chon "Day pha 3 va mo cong chang 5/6 luon"): lat co chu y tu assert cu "VAN DONG" sang "DA MO". */
check("P3 cong chang 5/6 DA MO theo lenh 13:11 27/10 (map open, thi thu liet ke)", P.zh.gates["map5"] === "open" && P.zh.gates["map6"] === "open" && P.zh.gates.exam.indexOf("5:listed") >= 0 && P.zh.gates.exam.indexOf("6:listed") >= 0, JSON.stringify(P.zh.gates));
check("P3 sua tieu de trung: chi con 1 'Cooking Rice with Grandma', 1 'Grandma's Sunday Rice'", P.fixes.cookingGrandma === 1 && P.fixes.sundayRice === 1, JSON.stringify(P.fixes));
check("P3 sua 不认真: khong con 'bù rènzhēn' trong doc/nghe Trung moi", P.fixes.buRenzhen === 0, JSON.stringify(P.fixes));
console.log("\nTONG PHA 3: " + pass + " PASS, " + fail + " FAIL");
if (fail) { console.log("FAILURES: " + failures.join(" | ")); process.exit(1); }
process.exit(0);
