// test_w2_lesson78.js — kiểm Bài 7 + Bài 8 (ôn tập buổi 1–6 + House & Home, Track 5).
// Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_w2_lesson78.js
//   (DIR mặc định là cây nháp; đổi L78DIR sang bản sao để kiểm dry-run.)
"use strict";
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = process.env.L78DIR || "/home/hatch/workspace/ielts-rebuild"; /* SUA 02/01 v342: DIR goc /tmp/l78dry la ban dry-run cua worker — doi sang cay nhap da ap W7/W8 de kiem that (mau test_w2_step2.js SUA W1-INT 23/12) */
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

/* ---------- A. T5_VOCAB: 12 bộ / 211 thẻ (+s17 House & Home 16 thẻ) ---------- */
check("A1 T5_VOCAB 12 bộ / 211 thẻ [28,24,20,10,15,11,15,14,23,20,15,16]",
  ev("T5_VOCAB.length") === 12 &&
  ev("T5_VOCAB.reduce(function(n,s){return n+(s.cards||[]).length;},0)") === 211 &&
  JSON.stringify(ev("T5_VOCAB.map(function(s){return (s.cards||[]).length;})")) === "[28,24,20,10,15,11,15,14,23,20,15,16]",
  JSON.stringify(ev("T5_VOCAB.map(function(s){return (s.cards||[]).length;})")));
check("A2 bộ mới [11] là s17 'House & Home — Nhà cửa', week 'ÔN TẬP', 16 thẻ",
  ev("T5_VOCAB[11].section") === "s17" &&
  ev("T5_VOCAB[11].topic") === "House & Home — Nhà cửa" &&
  ev("T5_VOCAB[11].week") === "ÔN TẬP" &&
  (ev("T5_VOCAB[11].cards") || []).length === 16);
check("A3 mọi thẻ s17 có w + ipa + vi + ex + exv; IPA không dấu chấm, nằm trong /.../",
  ev("T5_VOCAB[11].cards.every(function(c){return c.w && c.ipa && c.vi && c.ex && c.exv;})") === true &&
  ev("T5_VOCAB[11].cards.every(function(c){return c.ipa.indexOf('.')<0 && c.ipa.indexOf('/')===0 && c.ipa.lastIndexOf('/')===c.ipa.length-1;})") === true);
check("A4 garden có đúng 2 thẻ: động từ s12 + danh từ s17 (vi 'khu vườn (danh từ)')",
  ev("T5_VOCAB.reduce(function(n,s){return n+(s.cards||[]).filter(function(c){return c.w==='garden';}).length;},0)") === 2 &&
  ev("T5_VOCAB[11].cards.filter(function(c){return c.w==='garden';})[0].vi") === "khu vườn (danh từ)" &&
  ev("T5_VOCAB[11].cards.filter(function(c){return c.w==='garden';})[0].ex") === "My grandparents have a beautiful garden.");
check("A5 bathroom / modern / clean KHÔNG thêm thẻ mới (đã có ở s6, mỗi từ đúng 1 thẻ)",
  ev("T5_VOCAB.reduce(function(n,s){return n+(s.cards||[]).filter(function(c){return c.w==='bathroom';}).length;},0)") === 1 &&
  ev("T5_VOCAB.reduce(function(n,s){return n+(s.cards||[]).filter(function(c){return c.w==='modern';}).length;},0)") === 1 &&
  ev("T5_VOCAB.reduce(function(n,s){return n+(s.cards||[]).filter(function(c){return c.w==='clean';}).length;},0)") === 1);
check("A6 15 từ mới s17 đúng thứ tự phiếu: house … comfortable",
  JSON.stringify(ev("T5_VOCAB[11].cards.map(function(c){return c.w;})")) ===
  '["house","apartment","dining room","furniture","balcony","study","garage","garden","noisy","quiet","messy","tidy","old","bright","cozy","comfortable"]',
  JSON.stringify(ev("T5_VOCAB[11].cards.map(function(c){return c.w;})")));
check("A7 thẻ quiet giữ IPA Mỹ đúng /ˈkwaɪət/ (aɪ + schwa, không phải nguyên âm đôi ɪə kiểu Anh)",
  ev("T5_VOCAB[11].cards.filter(function(c){return c.w==='quiet';})[0].ipa") === "/ˈkwaɪət/");

/* ---------- B. T5_GRAMMAR: KHÔNG đổi — 12 mục ---------- */
check("B1 T5_GRAMMAR 12 mục (không đổi)",
  ev("T5_GRAMMAR.length") === 12);

/* ---------- C. T5_EX: 69 bài / 957 câu (+12 bài s16e1–s16e3/s17e1–s17e9 / 215 câu) ---------- */
check("C1 T5_EX 69 bài / 957 câu",
  ev("T5_EX.length") === 69 &&
  ev("T5_EX.reduce(function(n,e){return n+(e.items||[]).length;},0)") === 957,
  "bai=" + ev("T5_EX.length") + " cau=" + ev("T5_EX.reduce(function(n,e){return n+(e.items||[]).length;},0)"));
check("C2 12 bài mới đúng thứ tự, số câu [43,10,5,20,20,10,10,6,8,5,58,20]",
  JSON.stringify(ev("T5_EX.slice(57).map(function(e){return e.id;})")) === '["s16e1","s16e2","s16e3","s17e1","s17e2","s17e3","s17e4","s17e5","s17e6","s17e7","s17e8","s17e9"]' &&
  JSON.stringify(ev("T5_EX.slice(57).map(function(e){return (e.items||[]).length;})")) === "[43,10,5,20,20,10,10,6,8,5,58,20]",
  JSON.stringify(ev("T5_EX.slice(57).map(function(e){return (e.items||[]).length;})")));
check("C3 s16e1 43 chỗ trống: điểm khó — stative, always+continuous, tạm thời",
  ev("T5_EX[57].items[0].a") === "are you doing" &&
  ev("T5_EX[57].items[8].a") === "is staying" &&
  ev("T5_EX[57].items[19].a") === "think" &&
  ev("T5_EX[57].items[21].a") === "want" &&
  ev("T5_EX[57].items[25].a") === "looks" &&
  ev("T5_EX[57].items[26].a") === "doesn't fit" &&
  ev("T5_EX[57].items[27].a") === "don't know" &&
  ev("T5_EX[57].items[34].a") === "are always fighting" &&
  ev("T5_EX[57].items[35].a") === "grow" &&
  ev("T5_EX[57].items[42].a") === "don't understand",
  ev("T5_EX[57].items[26].a") + " / " + ev("T5_EX[57].items[34].a"));
check("C4 s16e2 Reading 'LEARNING FOR FUN': 10 MCQ, đáp án [1,0,1,2,0,2,1,1,2,1]; Q8 thêm 'every Wednesday evening' để chỉ Sally đúng duy nhất (SUA 31/12 recheck v331: câu gốc mơ hồ — Paula cũng học lớp nhiếp ảnh để chụp đẹp hơn)",
  JSON.stringify(ev("T5_EX[58].items.map(function(i){return i.a;})")) === "[1,0,1,2,0,2,1,1,2,1]" &&
  ev("T5_EX[58].passage").indexOf("Paula") >= 0 &&
  ev("T5_EX[58].passage").indexOf("photography") >= 0 &&
  ev("T5_EX[58].items.every(function(i){return i.why;})") === true &&
  ev("T5_EX[58].items[7].q").indexOf("every Wednesday evening") >= 0,
  JSON.stringify(ev("T5_EX[58].items.map(function(i){return i.a;})")));
check("C5 s16e3 Speaking 5 câu, đều có a_note câu mẫu",
  ev("T5_EX[59].items.length") === 5 &&
  ev("T5_EX[59].items.every(function(i){return (i.a_note||'').indexOf('Câu mẫu do Muse soạn') === 0;})") === true &&
  ev("T5_EX[59].items[4].a").indexOf("I like playing football with my friends") >= 0);
check("C6 s17e1 20 câu sửa lỗi: câu 18 sửa cả 2 lỗi ('Their teacher, and they go to work by car.') + why ghi rõ 2 lỗi (SUA 31/12 recheck v331)",
  ev("T5_EX[60].items[17].a") === "Their teacher, and they go to work by car." &&
  ev("T5_EX[60].items[17].why").indexOf("2 lỗi") >= 0 &&
  ev("T5_EX[60].items[17].why").indexOf("Their teacher") >= 0 &&
  ev("T5_EX[60].items[17].why").indexOf("they go") >= 0 &&
  ev("T5_EX[60].items[0].a") === "I go to school by bike every day." &&
  ev("T5_EX[60].items[9].a") === "Does Tom usually play football after school?");
check("C7 s17e2 20 câu viết từ gợi ý: 'Anna usually goes hiking in the mountains.'",
  ev("T5_EX[61].items[8].a") === "Anna usually goes hiking in the mountains." &&
  ev("T5_EX[61].items[12].a") === "What does your brother usually do after school, and what is he doing now?" &&
  ev("T5_EX[61].items[19].a") === "It usually doesn't rain in July. Why is it raining today?");
check("C8 s17e3 10 câu điền từ House & Home: đáp án quiet/tidy/noisy/apartment/messy/balcony/comfortable/garden/study/dining room",
  JSON.stringify(ev("T5_EX[62].items.map(function(i){return i.a;})")) ===
  '["quiet","tidy","noisy","apartment","messy","balcony","comfortable","garden","study","dining room"]',
  JSON.stringify(ev("T5_EX[62].items.map(function(i){return i.a;})")));
check("C9 s17e4 Reading 'Our homes': 10 MCQ, đáp án [2,1,0,1,0,1,2,1,0,2]",
  JSON.stringify(ev("T5_EX[63].items.map(function(i){return i.a;})")) === "[2,1,0,1,0,1,2,1,0,2]" &&
  ev("T5_EX[63].passage").indexOf("My name is Emma") >= 0 &&
  ev("T5_EX[63].passage").indexOf("I am Jack") >= 0 &&
  ev("T5_EX[63].passage").indexOf("My name is Lisa") >= 0,
  JSON.stringify(ev("T5_EX[63].items.map(function(i){return i.a;})")));
check("C10 s17e5 6 câu sửa vị trí trạng từ: 3 câu đã đúng giữ nguyên câu gốc",
  ev("T5_EX[64].items[0].a") === "In my country, people usually live in apartments and not houses." &&
  ev("T5_EX[64].items[2].a") === "Our sink sometimes makes a very strange noise." &&
  ev("T5_EX[64].items[4].a") === "In your country, do people usually celebrate their 18th birthday with a party?" &&
  ev("T5_EX[64].items[5].a") === "Do you prefer to do your homework in your bedroom?" &&
  ev("T5_EX[64].items.every(function(i){return !!i.why;})") === true);
check("C11 s17e6 nối 8 câu hỏi–trả lời: đáp án [2,4,6,0,7,1,3,5]",
  JSON.stringify(ev("T5_EX[65].items.map(function(i){return i.a;})")) === "[2,4,6,0,7,1,3,5]" &&
  ev("T5_EX[65].items[0].o[2]") === "My comfortable bed and my posters." &&
  ev("T5_EX[65].items[7].o[5]") === "Because I can't cook!");
check("C12 s17e7 5 câu dịch Việt→Anh, đều có a_note 'Đáp án do Muse soạn'",
  ev("T5_EX[66].items.length") === 5 &&
  ev("T5_EX[66].items.every(function(i){return (i.a_note||'').indexOf('Đáp án do Muse soạn') === 0;})") === true &&
  ev("T5_EX[66].items[0].a") === "I live with my family in a small apartment in the city center." &&
  ev("T5_EX[66].items[1].a") === "My neighborhood is very noisy.");
check("C13 s17e8 BTVN Task 1: 58 chỗ trống; 'begin' (lịch trình), 'sounds' (stative), 'am not sleeping'",
  ev("T5_EX[67].items.length") === 58 &&
  ev("T5_EX[67].items[11].a") === "begin" &&
  ev("T5_EX[67].items[20].a") === "sounds" &&
  ev("T5_EX[67].items[26].a") === "do you look" &&
  ev("T5_EX[67].items[27].a") === "am not sleeping" &&
  ev("T5_EX[67].items[57].a") === "is studying");
check("C14 s17e9 BTVN Task 2: 20 câu; câu cuối 'like visiting it'",
  ev("T5_EX[68].items.length") === 20 &&
  ev("T5_EX[68].items[0].a") === "I live in a modern house with my family." &&
  ev("T5_EX[68].items[19].a") === "My house is clean and comfortable, so my friends like visiting it.");
check("C15 bài cũ 1–57 không đổi: 57 bài / 742 câu",
  ev("T5_EX.slice(0,57).reduce(function(n,e){return n+(e.items||[]).length;},0)") === 742);

/* ---------- D. T5_STAGES: 9 chặng / 99 bước [14,14,24,14,10,4,6,3,10] ---------- */
check("D1 T5_STAGES 9 chặng / 99 bước [14,14,24,14,10,4,6,3,10]",
  ev("T5_STAGES.length") === 9 &&
  ev("T5_STAGES.reduce(function(n,s){return n+(s.steps||[]).length;},0)") === 99 &&
  JSON.stringify(ev("T5_STAGES.map(function(s){return (s.steps||[]).length;})")) === "[14,14,24,14,10,4,6,3,10]",
  JSON.stringify(ev("T5_STAGES.map(function(s){return (s.steps||[]).length;})")));
check("D2 chặng mới [7] 'ÔN TẬP — Thì hiện tại (Buổi 1–6)' x57–x59; [8] 'ÔN TẬP — House & Home (Buổi 8)' v11+x60–x68",
  ev("T5_STAGES[7].title") === "ÔN TẬP — Thì hiện tại (Buổi 1–6)" &&
  JSON.stringify(ev("T5_STAGES[7].steps")) === '["x57","x58","x59"]' &&
  ev("T5_STAGES[8].title") === "ÔN TẬP — House & Home (Buổi 8)" &&
  JSON.stringify(ev("T5_STAGES[8].steps")) === '["v11","x60","x61","x62","x63","x64","x65","x66","x67","x68"]' &&
  JSON.stringify(ev("T5_STAGES[6].steps")) === '["x51","x52","x53","x54","x55","x56"]',
  JSON.stringify(ev("T5_STAGES[8].steps")));
check("D3 mọi bước trong 99 bước resolve qua t5StepMeta",
  ev("T5_STAGES.reduce(function(a,s){return a.concat(s.steps||[]);},[]).every(function(id){return !!t5StepMeta(id);})") === true);
check("D4 T5_STAGE_GOALS 9 mục; mục [7] ôn tập thì hiện tại buổi 1–6, mục [8] House & Home",
  ev("T5_STAGE_GOALS.length") === 9 &&
  String(ev("T5_STAGE_GOALS[7].goal")).indexOf("(buổi 1–6)") >= 0 &&
  String(ev("T5_STAGE_GOALS[8].goal")).indexOf("House & Home") >= 0 &&
  String(ev("T5_STAGE_GOALS[6].goal")).indexOf("Ôn tập Hobbies") === 0);
check("D5 t5FreshCards đếm đủ 211 thẻ mới (v11 đưa s17 vào lộ trình — không có v11 thì chỉ 195)",
  ev("t5FreshCards().length") === 211 &&
  ev("t5StepMeta('v11').kind") === "vocab" && ev("t5StepMeta('v11').ref") === 11);

/* ---------- E. T5_LISTEN: 19 bài / 158 câu (+Nghe 18/19, 11 câu) ---------- */
check("E1 T5_LISTEN 19 bài / 158 câu",
  ev("T5_LISTEN.length") === 19 &&
  ev("T5_LISTEN.reduce(function(n,l){return n+(l.qs||[]).length;},0)") === 158,
  "bai=" + ev("T5_LISTEN.length") + " cau=" + ev("T5_LISTEN.reduce(function(n,l){return n+(l.qs||[]).length;},0)"));
check("E2 Nghe 18/19 số câu [6,5], week/part 7/7, src 'class'",
  JSON.stringify(ev("T5_LISTEN.slice(17).map(function(l){return (l.qs||[]).length;})")) === "[6,5]" &&
  ev("T5_LISTEN.slice(17).every(function(l){return l.week===7 && l.part===7 && l.src==='class';})") === true,
  JSON.stringify(ev("T5_LISTEN.slice(17).map(function(l){return (l.qs||[]).length;})")));
check("E3 Nghe 18 đáp án [1,0,2,1,2,2]; Nghe 19 đáp án [2,3,4,0,1]",
  JSON.stringify(ev("T5_LISTEN[17].qs.map(function(q){return q.a;})")) === "[1,0,2,1,2,2]" &&
  JSON.stringify(ev("T5_LISTEN[18].qs.map(function(q){return q.a;})")) === "[2,3,4,0,1]",
  JSON.stringify(ev("T5_LISTEN[17].qs.map(function(q){return q.a;})")) + " / " + JSON.stringify(ev("T5_LISTEN[18].qs.map(function(q){return q.a;})")));
check("E4 Nghe 1–17 không đổi: 17 bài / 147 câu",
  ev("T5_LISTEN.slice(0,17).reduce(function(n,l){return n+(l.qs||[]).length;},0)") === 147);
check("E5 Nghe 19 script KHÔNG còn câu 'I'm not a big fan.' (bản 29/12 thêm nhầm); giữ 'I just love to exercise.'",
  ev("T5_LISTEN[18].script").indexOf("I'm not a big fan") < 0 &&
  ev("T5_LISTEN[18].script").indexOf("I just love to exercise") >= 0 &&
  ev("T5_LISTEN[17].script").indexOf("I go to the gym every day") >= 0);
check("E6 Nghe 18/19 title đúng Task 1 / Task 2",
  ev("T5_LISTEN[17].title").indexOf("Nghe 18") === 0 && ev("T5_LISTEN[17].title").indexOf("Task 1") >= 0 &&
  ev("T5_LISTEN[18].title").indexOf("Nghe 19") === 0 && ev("T5_LISTEN[18].title").indexOf("Task 2") >= 0);

/* ---------- F. index.html: số liệu + nhãn ---------- */
check("F1 có '99 bước, 211 thẻ từ'; không còn '86 bước, 195 thẻ từ'",
  htmlSrc.indexOf("99 bước, 211 thẻ từ") >= 0 && htmlSrc.indexOf("86 bước, 195 thẻ từ") < 0);
check("F2 roadLabel t5 = '5 tuần + 4 ôn tập'",
  (function () { w.eval("state.track='t5';"); return ev("trackMeta89().roadLabel") === "5 tuần + 4 ôn tập"; })());
check("F3 thẻ Nghe 19 bài; không còn 'Nghe — 17 bài'",
  htmlSrc.indexOf("🎧 Nghe — 19 bài nghe hiểu") >= 0 && htmlSrc.indexOf("🎧 Nghe — 17 bài nghe hiểu") < 0);
check("F4 điều kiện nguồn nghe đọc l.src (Nghe 18/19 có src 'class')",
  htmlSrc.indexOf("l.src") >= 0);
check("F5 lộ trình nhắc ôn tập thì hiện tại buổi 1–6 + House & Home buổi 8",
  htmlSrc.indexOf("thì hiện tại, buổi 1–6; House & Home, buổi 8") >= 0);

console.log("TOTAL: " + total + " checks, FAIL: " + fails);
process.exit(fails ? 1 : 0);
