// test_v289_track5_vocab.js — pin du lieu track 5 (Lop IELTS 0-3, Daily Vocabulary WEEK 1 & 2).
// Can cu: scratch-v288/track5/track5-data.json + ARCH_MAP.md §2/§8.3 + C1/C2 (AGENT_v288_STATUS.md).
// So dem chot W2-L7/L8: T5_VOCAB 12 bo / 211 the (28/24/20/10/15/11/15/14/23/20/15/16); SUA 31/12 W2-L7/L8: +s17 House & Home 16 the, +12 bai s16e1-s16e3/s17e1-s17e9 / 215 cau, Nghe 18/19 / 11 cau. T5_STAGES 9 chang / 99 buoc;
// T5_GRAMMAR 12 muc; T5_EX 69 bai / 957 dap an; pool kiem tra c0=57, c1=41, c2=45, c3=74, c4=41 (khong doi — L7/L8 khong co bai kiem tra moi); SUA 23/12 v315 W3-E: tach 3 the gop eat/have (s11 20->23); W2 v315 (dryrun): 177 the.
// IPA en-US khong dau cham ngat am tiet; 13 ghi chu (12 tren the + 1 ghi chu You o bang dai tu s4).
// KHONG dong CONTENT.vocab: EN giu 422 bo / 8.532 the. TP runtime 4.865 (lech +11 so voi stats.json v286,
// ARCH_MAP §2.3 da ghi — pin theo so do that tren dia, khong theo stats.json).
// Cache v294: sw.js ielts-cache-v333 (bump cache v293->v294, chuan bi day live).
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v289_track5_vocab.js
//   tai ~/workspace/ielts-rebuild/.
"use strict";
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra === undefined ? "" : String(extra).slice(0, 300)); } else { console.log("PASS:", name); } }
const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const swSrc = fs.readFileSync(path.join(DIR, "sw.js"), "utf8");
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

/* ---------- A. T5_VOCAB: so dem + shape ---------- */
check("A1 T5_VOCAB 12 bo / 211 the (SUA 25/12 v317 W2-L5: 180->195 do +s14 Lesson 5, 15 the; SUA 23/12 v315 W3-E: 177->180 do tach 3 the gop eat/have s11 thanh 6 the; W2 v315: +s12 Hobbies 20 the; SUA 31/12 W2-L7/L8: 195->211 do +s17 House & Home 16 the)", ev("T5_VOCAB.length") === 12 &&
  ev("T5_VOCAB.reduce(function(n,s){return n+(s.cards||[]).length;},0)") === 211,
  "bo=" + ev("T5_VOCAB.length") + " the=" + ev("T5_VOCAB.reduce(function(n,s){return n+(s.cards||[]).length;},0)"));
check("A2 T5_VOCAB tung bo 28/24/20/10/15/11/15/14/23/20/15/16 (SUA 23/12 v315 W3-E: s11 20->23; SUA 25/12 v317 W2-L5: +s14 15 the; SUA 31/12 W2-L7/L8: +s17 16 the)",
  JSON.stringify(ev("T5_VOCAB.map(function(s){return (s.cards||[]).length;})")) === "[28,24,20,10,15,11,15,14,23,20,15,16]",
  JSON.stringify(ev("T5_VOCAB.map(function(s){return (s.cards||[]).length;})")));
check("A3 T5_VOCAB du 12 section s1/s3/s5/s6/s7/s8/s9/s10/s11/s12/s14/s17 (s2 gio + s4 dai tu la ly thuyet, khong phai the; SUA 25/12 v317 W2-L5: +s14; SUA 31/12 W2-L7/L8: +s17)",
  JSON.stringify(ev("T5_VOCAB.map(function(s){return s.section;})")) === '["s1","s3","s5","s6","s7","s8","s9","s10","s11","s12","s14","s17"]',
  JSON.stringify(ev("T5_VOCAB.map(function(s){return s.section;})")));
check("A4 moi the T5 deu co w + ipa + vi khong rong",
  ev("T5_VOCAB.every(function(s){return (s.cards||[]).every(function(c){return c.w && c.ipa && c.vi;});})") === true);
check("A5 IPA 0 dau cham trong toan bo 211 the T5 (en-US, khong ngat am tiet) (SUA 25/12 v317 W2-L5: 180->195; SUA 31/12 W2-L7/L8: 195->211)",
  ev("T5_VOCAB.reduce(function(n,s){return n+(s.cards||[]).filter(function(c){return (c.ipa||'').indexOf('.')>=0;}).length;},0)") === 0,
  "the co dau cham=" + ev("T5_VOCAB.reduce(function(n,s){return n+(s.cards||[]).filter(function(c){return (c.ipa||'').indexOf('.')>=0;}).length;},0)"));
check("A6 moi IPA T5 nam trong /.../",
  ev("T5_VOCAB.every(function(s){return (s.cards||[]).every(function(c){return c.ipa.indexOf('/')===0 && c.ipa.lastIndexOf('/')===c.ipa.length-1;});})") === true);
check("A7 211 the co ex (28 the cu s8/s11 chua co exv + 183 the co exv), 183 the co exv (SUA 25/12 v317 W2-L5: +15 the s14 co ex+exv; SUA 23/12 v315 W3-E: +6 the moi co ex+exv; SUA 19/12 v308: A4-T5 gop 126 vi du ex+exv, 28 the cu van chua co exv (s8 11 + s11 17); W2 v315: +20 the s12 co ex+exv; SUA 31/12 W2-L7/L8: +16 the s17 co ex+exv)",
  ev("T5_VOCAB.reduce(function(n,s){return n+(s.cards||[]).filter(function(c){return !!c.ex;}).length;},0)") === 211 &&
  ev("T5_VOCAB.reduce(function(n,s){return n+(s.cards||[]).filter(function(c){return !!c.exv;}).length;},0)") === 183);

/* ---------- B. 13 ghi chu ---------- */
check("B1 12 ghi chu note tren the T5",
  ev("T5_VOCAB.reduce(function(n,s){return n+(s.cards||[]).filter(function(c){return !!c.note;}).length;},0)") === 12,
  "note tren the=" + ev("T5_VOCAB.reduce(function(n,s){return n+(s.cards||[]).filter(function(c){return !!c.note;}).length;},0)"));
check("B2 ghi chu autumn: fall chi la bien the My",
  ev("T5_VOCAB[1].cards.filter(function(c){return c.w==='autumn';})[0].note") === "fall chỉ là biến thể Mỹ của autumn.");
check("B3 ghi chu so nhieu: glasses/sunglasses/headphones/shoes/trousers/shorts/socks",
  ["glasses", "sunglasses", "headphones", "shoes", "trousers", "shorts", "socks"].every(function (wd) {
    return ev("T5_VOCAB.reduce(function(a,s){return a.concat(s.cards||[]);},[]).filter(function(c){return c.w==='" + wd + "';})[0].note") &&
      String(ev("T5_VOCAB.reduce(function(a,s){return a.concat(s.cards||[]);},[]).filter(function(c){return c.w==='" + wd + "';})[0].note")).indexOf("số nhiều") >= 0;
  }));
check("B4 ghi chu Parents/Grandparents/Child (so it/so nhieu)",
  String(ev("T5_VOCAB[2].cards.filter(function(c){return c.w==='Parents';})[0].note")).indexOf("parents") >= 0 &&
  String(ev("T5_VOCAB[2].cards.filter(function(c){return c.w==='Child';})[0].note")).indexOf("Children") >= 0);
check("B5 ghi chu thu 13: You o bang dai tu s4 (T5_GRAMMAR[3].notes.You) — khong phai the tu",
  ev("(T5_GRAMMAR[3].notes||{}).You") === "You có thể dùng dạng số ít hoặc số nhiều");
check("B6 2 ghi chu nguon IPA charger/water bottle KHONG dua len the nguoi hoc",
  ev("T5_VOCAB.reduce(function(a,s){return a.concat(s.cards||[]);},[]).filter(function(c){return c.w==='charger'||c.w==='water bottle';}).every(function(c){return !c.note;})") === true);

/* ---------- C. 4 track cu: so dem runtime khong doi ---------- */
check("SUA 01/01 v335: 574->575, 13806->13821 do +1 bo/+15 the moi Octanove; SUA 30/12 v330: EN 13.801->13.798 do xoa 3 the programer/programing/phenix (VC-TC); SUA 26/12 v320: 13.800->13.801 do +1 the minster; SUA 25/12 v317 doi chieu: 13785->13800 do +15 the CEFR-J v1.6; SUA 23/12 v315 F5a: 13.784->13.785 do +1 the recess bo 53; C1 EN van 574 bo / 13.798 the (SUA 19/12 v308: A2 +151 bo EN, 423/8.552->574/13.783; SUA W1-INT v315: W1-G them 1 the speciality -> 13.784; cam dong CONTENT.vocab)",
  ev("__C.vocab.length") === 575 &&
  ev("__C.vocab.reduce(function(n,s){return n+(s.cards||[]).length;},0)") === 13821,
  "bo=" + ev("__C.vocab.length") + " the=" + ev("__C.vocab.reduce(function(n,s){return n+(s.cards||[]).length;},0)"));
check("SUA 31/12 v332: 14355->14400 do +45 the moi A12 (ZH); SUA 31/12 v331: 14351->14355 (+4 the moi); SUA 30/12 v328: 14346->14351 (+5 the moi); C2 ZH 561 bo / 14.346 the (SUA 19/12 v308: A1e +1 the 凳子, 9649->14346; SUA 14/12 v301 DU-C-13: +2 thẻ 一千 HSK1 / 一万 HSK2, 9647->9649)", ev("__C.zhVocab.length") === 561 && /* SUA 29/12 v327: HSK7 */
  ev("__C.zhVocab.reduce(function(n,s){return n+(s.cards||[]).length;},0)") === 14400); /* SUA 29/12 v327: HSK7 */
check("SUA 26/12 v320: 6.227->6.228 do +1 the tour (V-US9); SUA 23/12 v315 F5a: 6.226->6.227 do +1 the railway bo 389; C3 TC 469 bo / 6.228 the (SUA 20/12 v308 Đợt C C2: 6154->6226 do +72 thẻ (9 bộ mỏng 385/393/395/397/399/409/412/420/425 lên 10 thẻ/bộ); SUA 20/12 v308 Dot B (integrator): 6497->6154 do xoa 343 the trung headword (G2 fix_06), do lai runtime; SUA 19/12 v308: A4/A4-b +88 bo, 381/5.473->469/6.497)", ev("TC_VOCAB.length") === 469 &&
  ev("TC_VOCAB.reduce(function(n,s){return n+(s.cards||[]).length;},0)") === 6228);
check("SUA 01/01 v337: 14268->14270 do +2 the 고/로맨틱하다; SUA 29/12 v324: 460->539 bo, 10373->14263 the do +79 bo/+3890 the NIKL moi vao lo trinh; SUA 23/12 v315 F4: 429->460 bo, 8916->10373 the (NIKL 2003 +31 bo, +1457 the); SUA 21/12 v311: 428->429 bo, 8896->8916 the do +v428 (20 the); SUA 20/12 V-BB-3: 427->428 bo, 8807->8896 the; C4 TP 460 bo / 10.373 the (SUA 19/12 v308: A1e +3 bo, A2 +100 bo, 324/4.865->427/8.807; runtime; stats.json v286 ghi 4.854 da lech +11 tu v287 — pin theo so do that)",
  ev("TP_VOCAB.length") === 539 &&
  ev("TP_VOCAB.reduce(function(n,s){return n+(s.cards||[]).length;},0)") === 14270,
  "the=" + ev("TP_VOCAB.reduce(function(n,s){return n+(s.cards||[]).length;},0)"));

/* ---------- D. Stages / grammar / bai tap / check ---------- */
check("D1 T5_STAGES 9 chang / 99 buoc (14+14+24+14+10+4+6+3+10) (SUA 28/12 W2-L6: +on tap Hobbies 6 buoc; SUA 31/12 W2-L7/L8: +on tap thi hien tai 3 buoc + on tap House & Home 10 buoc)",
  ev("T5_STAGES.length") === 9 &&
  ev("T5_STAGES.reduce(function(n,s){return n+s.steps.length;},0)") === 99 &&
  JSON.stringify(ev("T5_STAGES.map(function(s){return s.steps.length;})")) === "[14,14,24,14,10,4,6,3,10]");
check("D2 T5_STAGES: WEEK 1 p0->c0; WEEK 2 g4->c1; WEEK 3 g7->c2 (24 buoc); WEEK 4 g8->c3; WEEK 5 g11->c4 (10 buoc); on tap L3 x39->x42; on tap L6 x51->x56; on tap L7 x57->x59; on tap L8 v11+x60->x68 (SUA 28/12 W2-L6: them chang on tap Hobbies [6]; SUA 31/12 W2-L7/L8: them chang on tap thi hien tai [7] + on tap House & Home [8])",
  ev("T5_STAGES[0].steps[0]") === "p0" && ev("T5_STAGES[0].steps[13]") === "c0" &&
  ev("T5_STAGES[1].steps[0]") === "g4" && ev("T5_STAGES[1].steps[13]") === "c1" &&
  ev("T5_STAGES[2].steps[0]") === "g7" && ev("T5_STAGES[2].steps[23]") === "c2" &&
  ev("T5_STAGES[3].steps[0]") === "g8" && ev("T5_STAGES[3].steps[13]") === "c3" &&
  ev("T5_STAGES[4].steps[0]") === "g11" && ev("T5_STAGES[4].steps[9]") === "c4" &&
  ev("T5_STAGES[5].steps[0]") === "x39" && ev("T5_STAGES[5].steps[3]") === "x42" &&
  ev("T5_STAGES[6].steps[0]") === "x51" && ev("T5_STAGES[6].steps[5]") === "x56" &&
  ev("T5_STAGES[7].steps[0]") === "x57" && ev("T5_STAGES[7].steps[2]") === "x59" &&
  ev("T5_STAGES[8].steps[0]") === "v11" && ev("T5_STAGES[8].steps[9]") === "x68");
check("D3 T5_GRAMMAR 12 muc ly thuyet (s1/s2/s3/s4/s6 + gioi tu + ... + hien tai don g7 + hien tai tiep dien g8 + duoi -s/-es g9 + trang tu tan suat g10 + Wh-questions g11) (SUA 25/12 v317 W2-L5: +g11)",
  ev("T5_GRAMMAR.length") === 12);
check("D4 T5_EX 69 bai / 957 dap an (F2: s12e8 32->36; SUA 28/12 W2-L6: +6 bai s15e1-s15e6 / 82 cau; SUA 31/12 W2-L7/L8: +12 bai s16e1-s16e3/s17e1-s17e9 / 215 cau)", ev("T5_EX.length") === 69 &&
  ev("T5_EX.reduce(function(n,e){return n+(e.items||[]).length;},0)") === 957);
check("D5 T5_EX tung bai 20/20/7/5/5/7/15/3/5/14/6/8/6/10/10/5 + W4/W3B/review + W5 3/1/5/8/6/10/20 + W6 20/7/10/20/20/5 + W7 43/10/5 + W8 20/20/10/10/6/8/5/58/20 (SUA W2 v315: +28 bai; SUA 25/12 v317 W2-L5: +7 bai s14e*; SUA 28/12 W2-L6: +6 bai s15e*; SUA 31/12 W2-L7/L8: +12 bai s16e*/s17e*)",
  JSON.stringify(ev("T5_EX.map(function(e){return (e.items||[]).length;})")) === "[20,20,7,5,5,7,15,3,5,14,6,8,6,10,10,5,10,5,8,5,24,26,8,36,8,23,30,24,6,16,9,10,10,33,31,37,23,20,6,7,20,10,10,6,3,1,5,8,6,10,20,20,7,10,20,20,5,43,10,5,20,20,10,10,6,8,5,58,20]");
check("D6 T5_CHECK 5 bai, pool goc rong (status \"pool\" — bai kiem tra chay tu pool luc runtime, khong phai \"sap mo\") (SUA 23/12 v315 F5b P2-S3-05; SUA 25/12 v317 W2-L5: +c4 WEEK 5)",
  ev("T5_CHECK.length") === 5 && ev("T5_CHECK.every(function(c){return (c.qs||[]).length===0;})") === true);

/* ---------- E. Pool kiem tra cuoi tuan ---------- */
check("E1 pool c0 = 57 cau, c1 = 41 cau, c2 = 45 cau, c3 = 74 cau, c4 = 41 cau (SUA 19/12 v308 A4: c2 21->45 do pool Doc W3 vao pool; W2 v315: them c3 WEEK 4; SUA 25/12 v317 W2-L5: them c4 WEEK 5)",
  ev("t5CheckQuestions(0).length") === 57 && ev("t5CheckQuestions(1).length") === 41 && ev("t5CheckQuestions(2).length") === 45 && ev("t5CheckQuestions(3).length") === 74 && ev("t5CheckQuestions(4).length") === 41,
  "c0=" + ev("t5CheckQuestions(0).length") + " c1=" + ev("t5CheckQuestions(1).length") + " c2=" + ev("t5CheckQuestions(2).length") + " c3=" + ev("t5CheckQuestions(3).length") + " c4=" + ev("t5CheckQuestions(4).length"));
check("E2 c0 toan SA (57 SA, 0 MC)", ev("t5CheckQuestions(0).filter(function(q){return q.type==='MC';}).length") === 0);
check("E3 c1 = 12 SA + 29 MC (15 tranh phong + 14 tranh quan ao)",
  ev("t5CheckQuestions(1).filter(function(q){return q.type==='MC';}).length") === 29 &&
  ev("t5CheckQuestions(1).filter(function(q){return q.type==='SA';}).length") === 12);
check("E4 s8e1 (3 cau viet) KHONG nam trong pool: khong cau pool nao co q cua s8e1",
  ev("T5_EX[7].items.every(function(it){return t5CheckQuestions(0).concat(t5CheckQuestions(1)).every(function(q){return q.q!==it.q;});})") === true);
check("E5 pool key duy nhat moi cau (c0+c1+c2+c3+c4 = 258 key khac nhau) (SUA 19/12 v308 A4: 119->143; W2 v315: +74 key c3; SUA 25/12 v317 W2-L5: +41 key c4)",
  ev("(function(){var k={};t5CheckQuestions(0).concat(t5CheckQuestions(1)).concat(t5CheckQuestions(2)).concat(t5CheckQuestions(3)).concat(t5CheckQuestions(4)).forEach(function(q){k[q.key]=1;});return Object.keys(k).length;})()") === 258);
check("E6 c2 = 14 MC + 31 SA (SUA 19/12 v308 A4: 6 MC+15 SA -> 20 MC+25 SA do pool Doc W3 vao pool; W2 v315: s11e3 mcq->fill_table nen 20 MC+25 SA -> 14 MC+31 SA, tong van 45)",
  ev("t5CheckQuestions(2).filter(function(q){return q.type==='MC';}).length") === 14 &&
  ev("t5CheckQuestions(2).filter(function(q){return q.type==='SA';}).length") === 31);

/* ---------- F. Switch / landing / intro / norm ---------- */
check("F1 nut chuyen track t5 'Lớp IELTS 0–3' nam o sidebar #sbTrackSwitch (5 nut); trackSwitchHTML() tra '' (SUA 13/12 v300 B/N13: #trackSwitch bo khoi #app, chuyen sang sidebar thanh #sbTrackSwitch — trackSwitchHTML tra '' o moi tab)",
  ev("trackSwitchHTML()") === "" &&
  ev("(document.querySelectorAll('#sbTrackSwitch [data-track-switch]').length)") === 5 &&
  ev("document.querySelector('#sbTrackSwitch [data-track-switch=\"t5\"]') && document.querySelector('#sbTrackSwitch [data-track-switch=\"t5\"]').textContent.indexOf('Lớp IELTS 0–3')") >= 0);
check("F2 landingHTML co nut landT5 'Lớp IELTS 0–3'",
  ev("landingHTML().indexOf('landT5')") >= 0 && ev("landingHTML().indexOf('Lớp IELTS 0–3')") >= 0);
check("F3 introContentHTML: '5 con đường học' + doan mo ta T5",
  ev("introContentHTML().indexOf('5 con đường học')") >= 0 &&
  ev("introContentHTML().indexOf('Lớp IELTS 0–3')") >= 0);
check("F4 normZh() khong reset track t5 ve en (whitelist R1)",
  ev("state.track='t5'; normZh(); state.track") === "t5");
check("F5 tieu de trang t5 = 'Lớp IELTS 0–3' (nhanh R10)",
  ev("state.track='t5'; state.trackChosen=true; render(); document.title") === "Lớp IELTS 0–3 — Bản mới");

/* ---------- G. Cache: DA bump v305 ---------- */
check("G1 sw.js CACHE_VERSION ielts-cache-v359 (bump v304->v305); SUA 17/12 v305: cache v304->v305 (slot am v293->v304 theo mau 2 slot, bay v228); SUA 29/12 v326 W2-L6: pin v338->v339 (theo sw.js main, QT-36); SUA 30/12 v328: pin v340->v341 (theo sw.js main, QT-36); SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 31/12 W2-L7/L8: pin v352->v353 (theo sw.js main, QT-36); SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359",
  swSrc.indexOf('CACHE_VERSION = "ielts-cache-v359"') >= 0 && swSrc.indexOf("ielts-cache-v304") < 0);
check("G2 CACHE_ASSETS co track5-pic.js + 3 anh track5",
  swSrc.indexOf('"track5-pic.js"') >= 0 && swSrc.indexOf('"assets/track5/t5-room.png"') >= 0 &&
  swSrc.indexOf('"assets/track5/t5-prepositions.png"') >= 0 && swSrc.indexOf('"assets/track5/t5-clothes.png"') >= 0);
check("G3 index.html nap <script src=\"track5-pic.js\">",
  htmlSrc.indexOf('<script src="track5-pic.js"></script>') >= 0);
check("G4 3 file anh track5 ton tai tren dia",
  ["t5-room.png", "t5-prepositions.png", "t5-clothes.png"].every(function (f) {
    return fs.existsSync(path.join(DIR, "assets", "track5", f));
  }));

console.log("TONG " + total + " FAIL " + fails);
process.exit(fails ? 1 : 0);
