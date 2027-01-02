// test_w2_step2.js — kiem W2 Buoc 2 (Dot 1-4) tren ban sao da patch.
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_w2_step2.js
//   (DIR mac dinh /tmp/w2dry; doi DIR thanh cay nhap de kiem lai sau khi ap patch that.)
"use strict";
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild"; /* SUA W1-INT 23/12: DIR goc /tmp/w2dry la ban dry-run cua worker — doi sang cay nhap da ap W2 de kiem that */
const BASE = "/home/hatch/workspace";
let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra === undefined ? "" : String(extra).slice(0, 300)); } else { console.log("PASS:", name); } }
const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const configSrc = fs.readFileSync(path.join(BASE, "ielts-rebuild", "config.js"), "utf8");
const contentSrc = fs.readFileSync(path.join(DIR, "content.js"), "utf8");
const cnSrc = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
const inlines = [...htmlSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
const g71Src = fs.readdirSync(DIR).filter(f => /^g71_.*\.js$/.test(f)).sort()
  .map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try {
  w.eval(configSrc + "\n" + contentSrc + "\n" + cnSrc + "\n" + inlines + "\n" + g71Src + "\n;window.__C = CONTENT;");
  console.log("LOAD OK");
} catch (e) { console.log("LOAD FAIL:", e.message); process.exit(1); }
const get = (n) => { try { return w.eval(n); } catch (e) { return "ERR:" + String(e && e.message).slice(0, 120); } };
const ev = (s) => get(s);

/* ---------- A. T5_VOCAB: 11 bo / 195 the, IPA My (SUA 25/12 v317 W2-L5: +s14 Lesson 5, 15 the) ---------- */
check("A1 T5_VOCAB 12 bo / 211 the (SUA 23/12 v315 W3-E: 177->180; SUA 25/12 v317 W2-L5: +s14 15 the; SUA 31/12 W2-L7/L8: +s17 16 the)",
  ev("T5_VOCAB.length") === 12 &&
  ev("T5_VOCAB.reduce(function(n,s){return n+(s.cards||[]).length;},0)") === 211,
  "bo=" + ev("T5_VOCAB.length") + " the=" + ev("T5_VOCAB.reduce(function(n,s){return n+(s.cards||[]).length;},0)"));
check("A2 T5_VOCAB tung bo 28/24/20/10/15/11/15/14/23/20/15/16 (SUA 23/12 v315 W3-E: s11 20->23; SUA 25/12 v317 W2-L5: +s14 15 the; SUA 31/12 W2-L7/L8: +s17 16 the)",
  JSON.stringify(ev("T5_VOCAB.map(function(s){return (s.cards||[]).length;})")) === "[28,24,20,10,15,11,15,14,23,20,15,16]",
  JSON.stringify(ev("T5_VOCAB.map(function(s){return (s.cards||[]).length;})")));
check("A3 bo moi s12 Hobbies 20 the, du w/ipa/vi/ex/exv",
  ev("T5_VOCAB[9].section") === "s12" && ev("T5_VOCAB[9].topic") === "Hobbies — Sở thích" &&
  ev("T5_VOCAB[9].cards.every(function(c){return c.w && c.ipa && c.vi && c.ex && c.exv;})") === true);
check("A3b bo moi s14 15 the, section s14, week WEEK 5, du w/ipa/vi/ex/exv/use/err (SUA 25/12 v317 W2-L5)",
  ev("T5_VOCAB[10].section") === "s14" && ev("T5_VOCAB[10].week") === "WEEK 5" &&
  ev("T5_VOCAB[10].cards.length") === 15 &&
  ev("T5_VOCAB[10].cards.every(function(c){return c.w && c.ipa && c.vi && c.ex && c.exv && c.use && c.err;})") === true);
check("A3c bo moi s17 House & Home 16 the, section s17, week ÔN TẬP, du w/ipa/vi/ex/exv (SUA 31/12 W2-L7/L8)",
  ev("T5_VOCAB[11].section") === "s17" && ev("T5_VOCAB[11].week") === "ÔN TẬP" &&
  ev("T5_VOCAB[11].cards.length") === 16 &&
  ev("T5_VOCAB[11].cards.every(function(c){return c.w && c.ipa && c.vi && c.ex && c.exv;})") === true);
check("A4 IPA khong con marker Anh (ː/əʊ/ɒ/ɜː; eə/ɪə/ʊə chi chap nhan truoc ɹ) trong 211 the — ngoai tru 'ɔɪə' o enjoyable + 'aɪə' o quiet (duoi diphthong ɔɪ/aɪ + schwa, khong phai nguyen am doi ɪə kieu Anh) (SUA 25/12 v317 W2-L5: 180->195; SUA 31/12 W2-L7/L8: 195->211)",
  ev("T5_VOCAB.reduce(function(a,s){return a.concat(s.cards||[]);},[]).every(function(c){var i=(c.ipa||'').replace(/ɔɪə/g, 'ɔɪX').replace(/aɪə/g, 'aɪX'); /* SUA 25/12 v317 W2-L5: 'ɔɪə' o enjoyable /ɪnˈdʒɔɪəbəl/ la duoi ɔɪ + schwa, khong phai ɪə Anh; SUA 31/12 W2-L7/L8: 'aɪə' o quiet /ˈkwaɪət/ la duoi aɪ + schwa, khong phai ɪə Anh */ if(i.indexOf('ː')>=0||i.indexOf('əʊ')>=0||i.indexOf('ɒ')>=0||i.indexOf('ɜ')>=0) return false; var m; var re=/(eə|ɪə|ʊə)(?!ɹ)/g; return !re.test(i);})") === true);
check("A5 IPA My mau: two /tu/, four /fɔɹ/, Tuesday /ˈtuzdeɪ/, aunt /ænt/, February /ˈfebɹʊəɹi/",
  (function () {
    var all = ev("T5_VOCAB.reduce(function(a,s){return a.concat(s.cards||[]);},[])");
    var m = {}; all.forEach(function (c) { m[c.w] = c.ipa; });
    return m["two"] === "/tu/" && m["four"] === "/fɔɹ/" && m["Tuesday"] === "/ˈtuzdeɪ/" &&
      m["Aunt"] === "/ænt/" && m["February"] === "/ˈfebɹʊəɹi/";
  })());
check("A6 211 the co ex, 183 the co exv (126 cu + 20 moi s12 + 6 moi W3-E + 15 moi s14 + 16 moi s17) (SUA 25/12 v317 W2-L5: 180/152->195/167; SUA 31/12 W2-L7/L8: 195/167->211/183)",
  ev("T5_VOCAB.reduce(function(n,s){return n+(s.cards||[]).filter(function(c){return !!c.ex;}).length;},0)") === 211 &&
  ev("T5_VOCAB.reduce(function(n,s){return n+(s.cards||[]).filter(function(c){return !!c.exv;}).length;},0)") === 183,
  "ex=" + ev("T5_VOCAB.reduce(function(n,s){return n+(s.cards||[]).filter(function(c){return !!c.ex;}).length;},0)") +
  " exv=" + ev("T5_VOCAB.reduce(function(n,s){return n+(s.cards||[]).filter(function(c){return !!c.exv;}).length;},0)"));

/* ---------- B. T5_GRAMMAR: 12 muc (SUA 25/12 v317 W2-L5: +g11 Wh-questions) ---------- */
check("B1 T5_GRAMMAR 12 muc, g8/g9/g10 dung vi tri, g11 Wh-questions cuoi",
  ev("T5_GRAMMAR.length") === 12 && ev("T5_GRAMMAR[11].name") === "Đặt câu hỏi với từ để hỏi (Wh-questions)" && ev("T5_GRAMMAR[8].name") === "Thì hiện tại tiếp diễn (Present Continuous)" &&
  ev("T5_GRAMMAR[9].name") === "Phát âm: Cách đọc đuôi -s, -es" &&
  ev("T5_GRAMMAR[10].name") === "Trạng từ chỉ tần suất (Adverbs of Frequency)");
check("B2 g7 them 2 rules to-be (10->12), note co rarely + dan g10, note shadowing L1 co URL KtUSwIxCskc",
  ev("T5_GRAMMAR[7].rules.length") === 12 &&
  String(ev("T5_GRAMMAR[7].notes['Ghi chú của cô (lề phiếu)']")).indexOf("rarely") >= 0 &&
  String(ev("T5_GRAMMAR[7].notes['Ghi chú của cô (lề phiếu)']")).indexOf("g10") >= 0 &&
  String(ev("T5_GRAMMAR[7].notes['Shadowing buổi 1 (tham khảo)']")).indexOf("KtUSwIxCskc") >= 0);
check("B3 g8 co 7 rules + 1 bang cong thuc; g9 co 5 rules + 5 vi du; g10 co 3 rules + 8 vi du",
  ev("T5_GRAMMAR[8].rules.length") === 7 && (ev("T5_GRAMMAR[8].tables") || []).length === 1 &&
  ev("T5_GRAMMAR[9].rules.length") === 5 && ev("T5_GRAMMAR[9].examples.length") === 5 &&
  ev("T5_GRAMMAR[10].rules.length") === 3 && ev("T5_GRAMMAR[10].examples.length") === 8);
check("B5 g11 co 17 rules (11 tu de hoi + 3 cong thuc + -ing/-ed + mau cau + gerund chu ngu), 1 bang 3 cong thuc (SUA 25/12 v317 W2-L5)",
  ev("T5_GRAMMAR[11].rules.length") === 17 && (ev("T5_GRAMMAR[11].tables") || []).length === 1 &&
  ev("T5_GRAMMAR[11].tables[0].rows.length") === 3);
check("B4 g8 note co Shorts L4 vedyHqlTR-E",
  String(ev("T5_GRAMMAR[8].notes['Shadowing buổi 4 (tham khảo)']")).indexOf("vedyHqlTR-E") >= 0);

/* ---------- C. T5_EX: 69 bai / 957 cau (F2 v315: s12e8 32->36; SUA 25/12 v317 W2-L5: +7 bai s14e1-s14e7 / 53 cau; SUA 28/12 W2-L6: +6 bai s15e1-s15e6 / 82 cau; SUA 31/12 W2-L7/L8: +12 bai s16e1-s16e3/s17e1-s17e9 / 215 cau) ---------- */
check("C1 T5_EX 69 bai / 957 cau (F2: s12e8 32->36)",
  ev("T5_EX.length") === 69 &&
  ev("T5_EX.reduce(function(n,e){return n+(e.items||[]).length;},0)") === 957,
  "bai=" + ev("T5_EX.length") + " cau=" + ev("T5_EX.reduce(function(n,e){return n+(e.items||[]).length;},0)"));
check("C2 thu tu id moi: x16-x26 s12e*, x27-x38 s11e7-s11e17 + s2e2, x39 s11e18, x40-x43 s13e*, x44-x50 s14e*, x51-x56 s15e*, x57-x59 s16e*, x60-x68 s17e* (SUA 28/12 W2-L6: +s15e1-s15e6; SUA 31/12 W2-L7/L8: +s16e1-s16e3/s17e1-s17e9)",
  JSON.stringify(ev("T5_EX.slice(16).map(function(e){return e.id;})")) ===
  '["s12e1","s12e2","s12e3","s12e4","s12e5","s12e6","s12e7","s12e8","s12e9","s12e10","s12e11","s11e7","s11e8","s11e9","s11e10","s11e11","s2e2","s11e12","s11e13","s11e14","s11e15","s11e16","s11e17","s11e18","s13e1","s13e2","s13e3","s13e4","s14e1","s14e2","s14e3","s14e4","s14e5","s14e6","s14e7","s15e1","s15e2","s15e3","s15e4","s15e5","s15e6","s16e1","s16e2","s16e3","s17e1","s17e2","s17e3","s17e4","s17e5","s17e6","s17e7","s17e8","s17e9"]',
  JSON.stringify(ev("T5_EX.slice(16).map(function(e){return e.id;})")));
check("C3 so cau tung bai moi W4 10/5/8/5/24/26/8/36/8/23/30, W3B 24/6/16/9/10/10/33/31/37/23/20/6/7, review 20/10/10/6, W5 3/1/5/8/6/10/20, W6 20/7/10/20/20/5, W7 43/10/5, W8 20/20/10/10/6/8/5/58/20 (F2: s12e8 32->36; SUA 25/12 v317 W2-L5: +7 bai s14e*; SUA 28/12 W2-L6: +6 bai s15e*; SUA 31/12 W2-L7/L8: +12 bai s16e*/s17e*)",
  JSON.stringify(ev("T5_EX.slice(16).map(function(e){return (e.items||[]).length;})")) ===
  "[10,5,8,5,24,26,8,36,8,23,30,24,6,16,9,10,10,33,31,37,23,20,6,7,20,10,10,6,3,1,5,8,6,10,20,20,7,10,20,20,5,43,10,5,20,20,10,10,6,8,5,58,20]",
  JSON.stringify(ev("T5_EX.slice(16).map(function(e){return (e.items||[]).length;})")));
check("C4 s11e2 Q6 giu Nina (a=2), why chi ro chi Nina nhac chi phi, a_note co xac nhan 22:22 22/12",
  (function () {
    var e2 = ev("T5_EX[11]");
    var q6 = e2.items[5];
    return q6.a === 2 && String(q6.why).indexOf("Chỉ Nina") >= 0 &&
      String(q6.why).indexOf("Ava") >= 0 && String(q6.why).indexOf("Michael") >= 0 &&
      String(q6.a_note).indexOf("22:22 22/12") >= 0;
  })());
check("C5 s11e3 mcq->fill_table 6 cau, cau 1 dap an 'giặt quần áo'",
  ev("T5_EX[12].type") === "fill_table" && ev("T5_EX[12].items.length") === 6 &&
  ev("T5_EX[12].items[0].a") === "giặt quần áo");
check("C6 moi item bai moi co q + a; mcq a trong khoang options",
  ev("T5_EX.slice(16).every(function(e){return (e.items||[]).every(function(it){if(!it.q||it.a===undefined||it.a===null) return false; if(e.type==='mcq') return typeof it.a==='number'&&it.a>=0&&it.a<(it.o||[]).length; return typeof it.a==='string'&&it.a.length>0;});})") === true);

/* ---------- D. T5_CHECK: 5 bai, pool (SUA 25/12 v317 W2-L5: +c4 WEEK 5) ---------- */
check("D1 T5_CHECK 5 bai (c0-c4), c4 week 5",
  ev("T5_CHECK.length") === 5 && ev("T5_CHECK[4].week") === 5 && ev("T5_CHECK[4].title").indexOf("WEEK 5") >= 0);
check("D2 pool c0=57, c1=41, c2=45 (MC 14 + SA 31), c3=74 (MC 46 + SA 28), c4=41 (MC 0 + SA 41) (SUA 25/12 v317 W2-L5: +c4)",
  (function () {
    function pool(w) { var q = ev("t5CheckQuestions(" + w + ")"); return q; }
    var c0 = pool(0), c1 = pool(1), c2 = pool(2), c3 = pool(3), c4 = pool(4);
    function cnt(q, t) { return q.filter(function (x) { return x.type === t; }).length; }
    return c0.length === 57 && c1.length === 41 && c2.length === 45 && cnt(c2, "MC") === 14 && cnt(c2, "SA") === 31 &&
      c3.length === 74 && cnt(c3, "MC") === 46 && cnt(c3, "SA") === 28 &&
      c4.length === 41 && cnt(c4, "MC") === 0 && cnt(c4, "SA") === 41;
  })(),
  "c0=" + ev("t5CheckQuestions(0).length") + " c1=" + ev("t5CheckQuestions(1).length") +
  " c2=" + ev("t5CheckQuestions(2).length") + " c3=" + ev("t5CheckQuestions(3).length") + " c4=" + ev("t5CheckQuestions(4).length"));
check("D3 cong mo kiem tra: W3 can 19/23, W4 can 11/13, W5 can 8/9 (SUA 25/12 v317 W2-L5: +W5)",
  (function () {
    var g2 = ev("t5CheckOpen(2)"), g3 = ev("t5CheckOpen(3)"), g4 = ev("t5CheckOpen(4)");
    return g2.total === 23 && g2.need === 19 && g3.total === 13 && g3.need === 11 && g4.total === 9 && g4.need === 8;
  })(),
  JSON.stringify(ev("t5CheckOpen(2)")) + " / " + JSON.stringify(ev("t5CheckOpen(3)")) + " / " + JSON.stringify(ev("t5CheckOpen(4)")));

/* ---------- E. T5_STAGES: 9 chang / 99 buoc (SUA 31/12 W2-L7/L8: +on tap thi hien tai 3 buoc + on tap House & Home 10 buoc) ---------- */
check("E1 T5_STAGES 9 chang / 99 buoc [14,14,24,14,10,4,6,3,10]",
  ev("T5_STAGES.length") === 9 &&
  ev("T5_STAGES.reduce(function(n,s){return n+(s.steps||[]).length;},0)") === 99 &&
  JSON.stringify(ev("T5_STAGES.map(function(s){return (s.steps||[]).length;})")) === "[14,14,24,14,10,4,6,3,10]",
  JSON.stringify(ev("T5_STAGES.map(function(s){return (s.steps||[]).length;})")));
check("E2 W3 steps [g7,v8,x10-x15,g9,g10,x27-x38,x43,c2]",
  JSON.stringify(ev("T5_STAGES[2].steps")) === '["g7","v8","x10","x11","x12","x13","x14","x15","g9","g10","x27","x28","x29","x30","x31","x32","x33","x34","x35","x36","x37","x38","x43","c2"]',
  JSON.stringify(ev("T5_STAGES[2].steps")));
check("E3 W4 steps [g8,v9,x16-x26,c3]; W5 steps [g11,v10,x44-x50,c4]; on tap L3 [x39,x40,x41,x42]; on tap L6 [x51-x56]; on tap L7 [x57-x59]; on tap L8 [v11+x60-x68] (SUA 28/12 W2-L6: +chang on tap Hobbies [6]; SUA 31/12 W2-L7/L8: +chang on tap thi hien tai [7] + on tap House & Home [8])",
  JSON.stringify(ev("T5_STAGES[3].steps")) === '["g8","v9","x16","x17","x18","x19","x20","x21","x22","x23","x24","x25","x26","c3"]' &&
  JSON.stringify(ev("T5_STAGES[4].steps")) === '["g11","v10","x44","x45","x46","x47","x48","x49","x50","c4"]' &&
  JSON.stringify(ev("T5_STAGES[5].steps")) === '["x39","x40","x41","x42"]' &&
  ev("T5_STAGES[5].title").indexOf("ÔN TẬP") === 0 &&
  JSON.stringify(ev("T5_STAGES[6].steps")) === '["x51","x52","x53","x54","x55","x56"]' &&
  ev("T5_STAGES[6].title").indexOf("ÔN TẬP — Hobbies") === 0 &&
  JSON.stringify(ev("T5_STAGES[7].steps")) === '["x57","x58","x59"]' &&
  ev("T5_STAGES[7].title").indexOf("ÔN TẬP — Thì hiện tại") === 0 &&
  JSON.stringify(ev("T5_STAGES[8].steps")) === '["v11","x60","x61","x62","x63","x64","x65","x66","x67","x68"]' &&
  ev("T5_STAGES[8].title").indexOf("ÔN TẬP — House & Home") === 0);
check("E4 moi buoc trong 99 buoc resolve qua t5StepMeta (SUA 28/12 W2-L6: 80->86; SUA 31/12 W2-L7/L8: 86->99)",
  ev("T5_STAGES.reduce(function(a,s){return a.concat(s.steps||[]);},[]).every(function(id){return !!t5StepMeta(id);})") === true);
check("E5 T5_STAGE_GOALS 9 muc (them W4 + W5 + on tap) (SUA 25/12 v317 W2-L5: +W5; SUA 28/12 W2-L6: +on tap Hobbies; SUA 31/12 W2-L7/L8: +on tap thi hien tai + on tap House & Home)",
  ev("T5_STAGE_GOALS.length") === 9 &&
  String(ev("T5_STAGE_GOALS[3].goal")).indexOf("tiếp diễn") >= 0 &&
  String(ev("T5_STAGE_GOALS[4].goal")).indexOf("Đặt câu hỏi với từ để hỏi") === 0 &&
  String(ev("T5_STAGE_GOALS[5].goal")).indexOf("Ôn tập") >= 0 &&
  String(ev("T5_STAGE_GOALS[6].goal")).indexOf("Ôn tập Hobbies") === 0 &&
  String(ev("T5_STAGE_GOALS[7].goal")).indexOf("(buổi 1–6)") >= 0 &&
  String(ev("T5_STAGE_GOALS[8].goal")).indexOf("House & Home") >= 0);
check("E6 T5_GRAM_EX co g8->x16, g10->x30, g11->x44 (SUA 25/12 v317 W2-L5: +g11)",
  ev("T5_GRAM_EX.g8") === "x16" && ev("T5_GRAM_EX.g10") === "x30" && ev("T5_GRAM_EX.g11") === "x44");

/* ---------- F. T5_LISTEN: 19 bai / 158 cau (SUA 31/12 W2-L7/L8: +Nghe 18/19, 11 cau) ---------- */
check("F1 T5_LISTEN 19 bai / 158 cau",
  ev("T5_LISTEN.length") === 19 &&
  ev("T5_LISTEN.reduce(function(n,l){return n+(l.qs||[]).length;},0)") === 158,
  "bai=" + ev("T5_LISTEN.length") + " cau=" + ev("T5_LISTEN.reduce(function(n,l){return n+(l.qs||[]).length;},0)"));
check("F2 Nghe 7-13 so cau 15/10/10/6/8/18/12, week/part deu 3/3; Nghe 14 23 cau, week/part 5/5; Nghe 15/16/17 so cau 5/10/12, week/part 6/6; Nghe 18/19 so cau 6/5, week/part 7/7 (SUA 28/12 W2-L6: +Nghe 15/16/17; SUA 31/12 W2-L7/L8: +Nghe 18/19)",
  JSON.stringify(ev("T5_LISTEN.slice(6).map(function(l){return (l.qs||[]).length;})")) === "[15,10,10,6,8,18,12,23,5,10,12,6,5]" &&
  ev("T5_LISTEN.slice(6,13).every(function(l){return l.week===3 && l.part===3;})") === true &&
  ev("T5_LISTEN[13].week") === 5 && ev("T5_LISTEN[13].part") === 5 &&
  ev("T5_LISTEN.slice(14,17).every(function(l){return l.week===6 && l.part===6 && l.src===\"class\";})") === true &&
  ev("T5_LISTEN.slice(17).every(function(l){return l.week===7 && l.part===7 && l.src===\"class\";})") === true,
  JSON.stringify(ev("T5_LISTEN.slice(6).map(function(l){return (l.qs||[]).length;})")));
check("F3 moi cau nghe moi co q/o/a/why, a trong khoang",
  ev("T5_LISTEN.slice(6).every(function(l){return (l.qs||[]).every(function(q){return q.q && (q.o||[]).length>=2 && typeof q.a==='number' && q.a>=0 && q.a<q.o.length && q.why;});})") === true);
check("F4 Nghe 7 dap an Task 1 (F2 sua theo phieu L2: brother F reading(0), sister D art(0), mum C garden(0), dad E repairing(0), grandma A cooking(0))",
  (function () {
    var q = ev("T5_LISTEN[6].qs");
    return q[0].a === 0 && q[1].a === 0 && q[2].a === 0 && q[3].a === 0 && q[4].a === 0
      && q[0].o[q[0].a] === "reading books" && q[1].o[q[1].a] === "doing art"
      && q[2].o[q[2].a] === "taking care of the garden" && q[3].o[q[3].a] === "repairing things"
      && q[4].o[q[4].a] === "cooking";
  })());

check("F5 Nghe 14 Task 1 dap an [2,2,1,0,0,2], Task 2 17 cho trong dap an dung la lua chon dau (a=0) (SUA 25/12 v317 W2-L5)",
  JSON.stringify(ev("T5_LISTEN[13].qs.slice(0,6).map(function(q){return q.a;})")) === "[2,2,1,0,0,2]" &&
  ev("T5_LISTEN[13].qs.slice(6).every(function(q){return q.a===0;})") === true);
check("F6 Nghe 15/16/17 dap an (SUA 28/12 W2-L6)",
  JSON.stringify(ev("T5_LISTEN[14].qs.map(function(q){return q.a;})")) === "[4,2,1,3,0]" &&
  JSON.stringify(ev("T5_LISTEN[15].qs.map(function(q){return q.a;})")) === "[0,1,1,1,0,2,0,1,1,2]" &&
  JSON.stringify(ev("T5_LISTEN[16].qs.map(function(q){return q.a;})")) === "[1,0,1,0,1,0,1,2,0,1,0,2]");
check("F7 Nghe 18/19 dap an (SUA 31/12 W2-L7/L8)",
  JSON.stringify(ev("T5_LISTEN[17].qs.map(function(q){return q.a;})")) === "[1,0,2,1,2,2]" &&
  JSON.stringify(ev("T5_LISTEN[18].qs.map(function(q){return q.a;})")) === "[2,3,4,0,1]");

/* ---------- G. index.html: speakT5, the, nhan ---------- */
check("G1 speakT5 ton tai (en-US), t5OpenListen dung speakT5 2 cho",
  ev("typeof speakT5") === "function" &&
  (inlines.match(/speakT5\(l\.script\)/g) || []).length === 2);
check("G2 the Quizlet co du 11 link (quizlet.com, phan-1..phan-11)",
  (htmlSrc.match(/t5QuizletCard/g) || []).length === 1 &&
  (htmlSrc.match(/quizlet\.com\/vn\/\d+\/tong-on-tu-vuc-lop-mat-goc-01-phan-\d+-flash-cards/g) || []).length === 11);
check("G3 khong con '3 tuần đầu' / '3 tuần, 37 bước, 157 thẻ từ'; co '99 bước, 211 thẻ từ' (SUA 23/12 v315 W3-E: 177->180; SUA 25/12 v317 W2-L5: 70 buoc/180 the -> 80 buoc/195 the; SUA 28/12 W2-L6: 80->86 buoc; SUA 31/12 W2-L7/L8: 86->99 buoc/195->211 the)",
  htmlSrc.indexOf("3 tuần đầu") < 0 && htmlSrc.indexOf("3 tuần, 37 bước, 157 thẻ từ") < 0 &&
  htmlSrc.indexOf("99 bước, 211 thẻ từ") >= 0);
check("G4 roadLabel t5 = '5 tuần + 4 ôn tập' (SUA 28/12 W2-L6: 5 tuan + 1 on tap -> 5 tuan + 2 on tap; SUA 31/12 W2-L7/L8: 5 tuan + 2 on tap -> 5 tuan + 4 on tap)",
  (function () { w.eval("state.track='t5';"); return ev("trackMeta89().roadLabel") === "5 tuần + 4 ôn tập"; })());
check("G5 the Thi co nut c4; the Ngu phap 12 bai; the Nghe 19 bai (SUA 28/12 W2-L6: 14->17 bai; SUA 31/12 W2-L7/L8: 17->19 bai)",
  htmlSrc.indexOf('t5StepBtnHTML("c4")') >= 0 &&
  htmlSrc.indexOf("Ngữ pháp trọng tâm (12 bài)") >= 0 &&
  htmlSrc.indexOf("🎧 Nghe — 19 bài nghe hiểu") >= 0);

console.log("TOTAL: " + total + " checks, FAIL: " + fails);
process.exit(fails ? 1 : 0);
