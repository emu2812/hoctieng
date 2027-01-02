/* v257: SOI 13 MUC NGU PHAP TC MOI (idx 22-34) + LAM DAY idx 1/3/8 — doc noi dung that.
   Ket qua soi (scratch-v257/verdicts_tc_all.json): DUNG 8 / SAI 5 / CHUA_CHAC 0.
   SAI 5 muc: idx 23 (quiz[4].why day sai "anybody khong dung trong cau khang dinh"),
   idx 24 (quiz[5] co 2 dap an dung: "that" cung dung), idx 25 (rule coi "dai tu dung
   giua" la quy tac chung, sai voi look into khong tach duoc), idx 32 (ky tu la "(#0)"
   trong explain/rule + quiz[3] co 2 dap an dung: "worked" cung dung),
   idx 33 (rule sai: "often khong dung cuoi cau" — British Council: often dung cuoi duoc).
   Da sua trong web (15 ops, scratch-v257/apply_tc_patches.py): 5 muc SAI + lam day
   idx 1 (explain 274->582, vi du 2->4), idx 3 (231->613, vi du 1->3),
   idx 8 (282->707, vi du 1->3). TC_GRAMMAR 35 muc / 210 quiz khong doi.
   LUU Y (sua theo kien nghi worker, khac de xuat goc): idx 32 quiz[3] moi KHONG dung
   "While they worked..." (worked van dung ngu phap) ma dung options
   [were working/are working/will work] de chi co 1 dap an dung tuyet doi.
   BAY XOAY DAP AN: IIFE cuoi content-new.js (rotSets) xoay quiz `a` luc nap — probe CHI
   kiem theo TOA DO RUNTIME (jsdom eval) va theo NOI DUNG dap an dung, KHONG parse file tho.
   Cache: sw.js ielts-cache-v262 (assert am dang an toan v256===0 && v257===1).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v257_tc_grammar.js
   tai ~/workspace/ielts-rebuild/ */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra === undefined ? "" : JSON.stringify(extra)); } else { console.log("PASS:", name); } }

const swSrc = fs.readFileSync(path.join(DIR, "sw.js"), "utf8");
check("sw.js CACHE_VERSION v269 (am phu dinh v268===0 && v269===1); SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359",
  (swSrc.match(/ielts-cache-v304/g) || []).length === 0 && (swSrc.match(/ielts-cache-v359/g) || []).length === 1,
  "v268=" + (swSrc.match(/ielts-cache-v304/g) || []).length + " v269=" + (swSrc.match(/ielts-cache-v359/g) || []).length);

const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {} });
const inlines = [...htmlSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
w.eval(fs.readFileSync(path.join(BASE, "ielts-rebuild", "config.js"), "utf8")
  + "\n" + fs.readFileSync(path.join(DIR, "content.js"), "utf8")
  + "\n" + fs.readFileSync(path.join(DIR, "content-new.js"), "utf8")
  + "\n" + inlines
  + "\n;window.__C=CONTENT;");
const G = w.eval("TC_GRAMMAR");

check("SUA 31/12 v332: TC_GRAMMAR 58->60 do +2 muc g58/g59 A13; TC_GRAMMAR 60 muc (SUA 20/12 v310 F3: 52->58, +6 muc g52-g57; SUA 19/12 v308: 40->52, +12 muc g40-g51 Dot A v308; SUA 27/11 v262: 35 -> 40, +5 muc TC-33..TC-37)", G.length === 60, G.length);
check("SUA 31/12 v332: quiz TC 348->360 do +2 muc x 6 cau A13; TC_GRAMMAR quiz 360 cau (SUA 21/12 v310: 312->348, +6 tram F3 x 6 cau; SUA 19/12 v308: 240->312, +12 muc x 6 cau; SUA 27/11 v262: 210 -> 240)", G.reduce((n, g) => n + g.quiz.length, 0) === 360);

// idx 23 — why dung: anybody dung duoc trong cau khang dinh ("Anybody can join")
const g23 = G[23];
check("23 why moi ghi dung anybody (Anybody can join), khong con 'khong dung trong cau khang dinh'",
  g23.quiz[4].why.includes("Anybody can join") && !g23.quiz[4].why.includes("anybody không dùng trong câu khẳng định"));
check("23 q4 dap an dung van la nobody", g23.quiz[4].o[g23.quiz[4].a] === "nobody");

// idx 24 — q5 chi con 1 dap an dung: "that" da doi thanh "which"
const g24 = G[24];
check("24 q5 khong con lua chon 'that'", !g24.quiz[5].o.includes("that"));
check("24 q5 dap an dung la when", g24.quiz[5].o[g24.quiz[5].a] === "when");

// idx 25 — phan biet cum tach duoc / khong tach duoc
const g25 = G[25];
check("25 rule phan biet TACH DUOC / KHONG TACH DUOC + look into it",
  g25.rule.includes("TÁCH ĐƯỢC") && g25.rule.includes("KHÔNG TÁCH ĐƯỢC") && g25.rule.includes("look into it") && g25.rule.includes("không nói look it into"));
check("25 explain dong bo rule (look into it)", g25.explain.includes("look into it") && g25.explain.includes("KHÔNG TÁCH ĐƯỢC"));
check("25 q5 put it off van dung", g25.quiz[5].o[g25.quiz[5].a] === "it off");

// idx 32 — het "(#0)" + q3 moi chi 1 dap an dung
const g32 = G[32];
check("32 khong con '(#0)' trong explain/rule", !g32.explain.includes("(#0)") && !g32.rule.includes("(#0)"));
check("32 q3 moi la cau fire alarm", g32.quiz[3].q.includes("fire alarm"));
check("32 q3 dap an dung were working, khong con 'worked' trong lua chon",
  g32.quiz[3].o[g32.quiz[3].a] === "were working" && !g32.quiz[3].o.includes("worked"));

// idx 33 — often dung duoc o cuoi cau
const g33 = G[33];
check("33 rule moi: often dung cuoi cau, khong con 'cac trang tu khac khong dung cuoi'",
  g33.rule.includes("often có thể đứng cuối câu") && !g33.rule.includes("các trạng từ khác không đứng cuối"));
check("33 explain dong bo rule", g33.explain.includes("often có thể đứng cuối câu") && g33.explain.includes("I go there often"));

// idx 1 — lam day: explain >= 500 ky tu, 4 vi du
const g1 = G[1];
check("1 explain day (>=500 ky tu)", g1.explain.length >= 500, g1.explain.length);
check("1 co 4 vi du", g1.examples.length === 4, g1.examples.length);
check("1 vi du moi was sent + are requested trong explain/rule",
  g1.explain.includes("was sent to all departments") && g1.explain.includes("are requested to sign in") && g1.rule.includes("was sent"));

// idx 3 — lam day: explain >= 500 ky tu, 3 vi du
const g3 = G[3];
check("3 explain day (>=500 ky tu)", g3.explain.length >= 500, g3.explain.length);
check("3 co 3 vi du", g3.examples.length === 3, g3.examples.length);
check("3 rule moi co at night + in the morning",
  g3.rule.includes("at night") && g3.rule.includes("in the morning") && g3.explain.includes("in June at the Hanoi office"));

// idx 8 — lam day: explain >= 500 ky tu, 3 vi du
const g8 = G[8];
check("8 explain day (>=500 ky tu)", g8.explain.length >= 500, g8.explain.length);
check("8 co 3 vi du", g8.examples.length === 3, g8.examples.length);
check("8 rule moi co now -> then + am working -> was working",
  g8.rule.includes("now → then") && g8.rule.includes("am working → was working") && g8.explain.includes("was working then"));

// 8 muc DUNG khong bi dong: ten + 6 quiz moi muc van nguyen
const DUNG = [22, 26, 27, 28, 29, 30, 31, 34];
const EXPECT = ["Danh từ đếm được", "Trật tự từ", "Cấu trúc câu", "Thì tương lai hoàn thành", "Câu bị động với động từ khuyết thiếu", "Causative", "Câu giả định", "Phân từ làm tính từ"];
let dungOk = true;
DUNG.forEach((idx, k) => {
  if (!G[idx].name.includes(EXPECT[k]) || G[idx].quiz.length !== 6) dungOk = false;
});
check("8 muc DUNG giu nguyen ten + 6 quiz/muc", dungOk);

console.log("TOTAL: " + (total - fails) + " PASS, " + fails + " FAIL / " + total);
process.exit(fails ? 1 : 0);