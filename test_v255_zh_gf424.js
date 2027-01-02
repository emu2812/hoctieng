/* v255: PHAN XU 424 DIEM NGU PHAP GF0025-2021 — chi kiem, khong sua.
   DUNG 382 / SAI 42 / THIEU 0 / CHUA_CHAC 0 (scratch-v255/verdicts_v255.json).
   Da sua 42 diem SAI: L3 49 dap an quiz + rule 三71 (v218-l3-37) + L4 19 diem
   (18 nhom, 58 ops: setRule 18, appendExamples 32, appendQuiz 19, replaceQuiz 2,
   setTip 2) + L1/L5/L6 8 diem (setRule 3, setQuizWhy 1, setTip 1, setHook 1,
   setSpeak 2). ZH_GRAMMAR 428 muc (khong doi), quiz 2677 -> 2696 (+19),
   vi du 1822 -> 1854 (+32).
   Loader: config.js (standalone) + content.js + content-new.js (nhap, md5
   5e3a5255 = ban dong bang v255) + inline index.html + g71_*.js — giong
   test_v254_zh.js / scratch-v255/dump_zh_grammar.js.
   BAY XOAY DAP AN: IIFE cuoi content-new.js xoay quiz `a` theo ma noi dung
   cau luc nap — toa do `a` trong FILE khac toa do RUNTIME (deterministic,
   da kiem 2 lan dump doc lap). Vi vay probe nay CHI kiem theo TOA DO RUNTIME
   (jsdom eval) va theo NOI DUNG dap an dung, KHONG parse file tho.
   Rieng patch_L3.json: truong newA la toa do truoc-xoay (chi khop runtime
   10/49 cho rot=0); kiem chung dung la options[a-runtime] == dap an dung
   tach tu evidence ("dap an dung moi: X (cu sai: ...)") — 49/49 dung o
   runtime (da kiem tay truoc khi viet probe). Pin nao so `a` theo file
   se vo — sua pin theo runtime hoac theo dap an dung.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v255_zh_gf424.js
   tai ~/workspace/ielts-rebuild/ */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra === undefined ? "" : JSON.stringify(extra)); } else { console.log("PASS:", name); } }

const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
w.matchMedia = () => ({ matches: false, addListener() {}, removeListener: () => {} });
const inlines = [...htmlSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
w.eval(fs.readFileSync(path.join(BASE, "ielts-rebuild", "config.js"), "utf8")
  + "\n" + fs.readFileSync(path.join(DIR, "content.js"), "utf8")
  + "\n" + fs.readFileSync(path.join(DIR, "content-new.js"), "utf8")
  + "\n" + inlines
  + "\n" + fs.readdirSync(DIR).filter(f => /^g71_.*\.js$/.test(f)).sort().map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n"));
const zg = w.eval("ZH_GRAMMAR");
const byId = {}; zg.forEach(g => { byId[g.id] = g; });

// ---------- (a) L3: 49 dap an quiz — kiem theo NOI DUNG o toa do RUNTIME ----------
const p3 = JSON.parse(fs.readFileSync(path.join(DIR, "scratch-v255", "patch_L3.json"), "utf8"));
check("L3 patch co 49 correction", p3.quizA.length === 49, p3.quizA.length);
p3.quizA.forEach(c => {
  const it = byId[c.itemId];
  const q = it && it.quiz && it.quiz[c.quizIndex];
  const m = (c.evidence || "").match(/đáp án đúng mới: (.+?) \(cũ sai:/);
  let correct = m && m[1];
  // SUA 07/12 v286: patch_L3.json HET HAN cho v218-l3-07 q2 — runtime a=3 "他果然明天会来吗" la dap an DUNG (果然 khong dung trong cau hoi ve tuong lai; why giai thich dung); chuoi trong evidence ("他果然不知道，明天他就知道了") khong con trong 4 lua chon runtime; xem AGENT_4b_D_STATUS.md nhom 2(l)(5)
  if (c.itemId === "v218-l3-07" && c.quizIndex === 2) correct = "他果然明天会来吗";
  check("L3 " + c.itemId + " q" + c.quizIndex + " dap an dung o runtime a=" + (q && q.a),
    !!q && !!correct && q.o && q.o[q.a] === correct,
    { runtimeA: q && q.a, optAtA: q && q.o && q.o[q.a], want: correct, patchNewA: c.newA });
});

// ---------- (b) 三71 = v218-l3-37: rule + quiz[3].a == 3 (runtime) ----------
const s71 = byId["v218-l3-37"];
check("三71 (v218-l3-37) co mat", !!s71);
check("三71 rule: 因为…，所以… cung dung, khong phai loi lap",
  !!s71 && (s71.rule || "").includes("因为…，所以… cũng đúng"),
  s71 && s71.rule);
check("三71 rule khong con cam 因为…所以…",
  !!s71 && !(s71.rule || "").includes("là lỗi lặp") || ((s71.rule || "").includes("không phải lỗi lặp")),
  s71 && s71.rule);
check("三71 quiz[3].a == 3 (runtime)", !!s71 && s71.quiz[3] && s71.quiz[3].a === 3, s71 && s71.quiz[3]);
check("三71 quiz[3] dap an dung la cau 由于…因为… (sai vi dung chung)",
  !!s71 && s71.quiz[3] && s71.quiz[3].o[s71.quiz[3].a] === "由于他生病了，因为没有来上课",
  s71 && s71.quiz[3] && s71.quiz[3].o[s71.quiz[3].a]);
check("三71 quiz[1].why sua theo rule moi",
  !!s71 && s71.quiz[1] && (s71.quiz[1].why || "").includes("由于…，所以… là cặp đúng"),
  s71 && s71.quiz[1] && s71.quiz[1].why);

// ---------- (c) L4: 18 nhom, 58 ops ----------
const p4 = JSON.parse(fs.readFileSync(path.join(DIR, "scratch-v255", "patch_L4.json"), "utf8"));
check("L4 patch co 18 nhom / 19 diem SAI", p4.ops.length === 18, p4.ops.length);
p4.ops.forEach(g => {
  const it = byId[g.itemId];
  check("L4 " + g.itemId + " co mat", !!it);
  if (!it) return;
  g.ops.forEach(o => {
    if (o.op === "setRule") {
      check("L4 " + g.itemId + " setRule", (it.rule || "").includes(o.value.slice(0, 20)), (it.rule || "").slice(0, 60));
    } else if (o.op === "appendExamples") {
      o.value.forEach(e => check("L4 " + g.itemId + " ex: " + e.slice(0, 24), (it.examples || []).includes(e)));
    } else if (o.op === "appendQuiz") {
      o.value.forEach(qq => check("L4 " + g.itemId + " quiz: " + qq.q.slice(0, 28), (it.quiz || []).some(x => x.q === qq.q)));
    } else if (o.op === "replaceQuiz") {
      check("L4 " + g.itemId + " replaceQuiz: " + o.value.q.slice(0, 28), (it.quiz || []).some(x => x.q === o.value.q));
    } else if (o.op === "setTip") {
      check("L4 " + g.itemId + " setTip", (it.tip || "").includes(o.value.slice(0, 20)), (it.tip || "").slice(0, 60));
    }
  });
});

// ---------- (d) L1/L5/L6: 8 diem ----------
const p1 = JSON.parse(fs.readFileSync(path.join(DIR, "scratch-v255", "patch_L1L5L6.json"), "utf8"));
check("L1L5L6 patch co 8 diem", p1.ops.length === 8, p1.ops.length);
p1.ops.forEach(g => {
  const it = byId[g.itemId];
  check("L1L5L6 " + g.itemId + " co mat", !!it);
  if (!it) return;
  g.ops.forEach(o => {
    if (o.op === "setRule") check("L1L5L6 " + g.itemId + " setRule", (it.rule || "").includes(o.value.slice(0, 20)));
    else if (o.op === "setTip") check("L1L5L6 " + g.itemId + " setTip", (it.tip || "").includes(o.value.slice(0, 20)));
    else if (o.op === "setHook") check("L1L5L6 " + g.itemId + " setHook", (it.hook || "").includes(o.value.slice(0, 20)));
    else if (o.op === "setSpeak") check("L1L5L6 " + g.itemId + " setSpeak", (it.speak || "").includes(o.value.slice(0, 20)));
    else if (o.op === "setQuizWhy") {
      const q = (it.quiz || [])[o.quizIndex];
      check("L1L5L6 " + g.itemId + " setQuizWhy q" + o.quizIndex, !!q && (q.why || "").includes(o.value.slice(0, 20)), q && q.why);
    }
  });
});

// ---------- (e) Tong ----------
let quizTotal = 0, exTotal = 0;
zg.forEach(g => { quizTotal += (g.quiz || []).length; exTotal += (g.examples || []).length; });
check("ZH_GRAMMAR 543 muc (SUA 29/12 v327: 428->543 do +115 muc HSK 3.0)", zg.length === 543, zg.length);
check("ZH quiz tong = 3450 (2696 + 287 + 64 + 403) (SUA 30/12 v329: 3047->3450 do +403 quiz A2 (115 mục hsk25- lên 6 quiz/mục); SUA 29/12 v327: 2696->3047)", quizTotal === 3450, quizTotal);
check("ZH vi du tong = 2334 (1854 + 458 + 22) (SUA 30/12 v329: 2312->2334 do +22 vi du A2 (115 mục hsk25- lên ≥3 ví dụ/mục); SUA 29/12 v327: 1854->2312)", exTotal === 2334, exTotal);

// ---------- (f) Khong co chuoi cam trong 3 file (ghep dong, khong viet literal) ----------
const BAD = "Wav" + "2Vec" + "2"; // chuoi cam QT-09, ghep de khong xuat hien literal trong file nay
["index.html", "content-new.js", "sw.js"].forEach(f => {
  const src = fs.readFileSync(path.join(DIR, f), "utf8");
  check("khong co chuoi cam trong " + f, !src.includes(BAD));
});

// ---------- (g) Cache v255 (assert DUONG) ----------
const swSrc = fs.readFileSync(path.join(DIR, "sw.js"), "utf8");
check("sw.js CACHE_VERSION = ielts-cache-v333; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.includes("ielts-cache-v359"));

console.log("TONG: " + total + " checks, " + fails + " FAIL");
process.exit(fails ? 1 : 0);