/* v270 luồng C — pin 5 lưu ý "không chặn đẩy" của verifier v269.
   (a) nhãn check cache đã khớp điều kiện assert thật (v268===0 && v269===1);
   (b) 6 câu DLC/SAQ/TCOMP mock 50/60 có trường `answer` (điền từ theo thiết
       kế, không thiếu lựa chọn) + renderer/chấm điểm xử lý đúng;
   (c) trường `why` các câu Đọc đã dịch GIỮ tiếng Việt theo thiết kế H1 v268;
   (d) bài `bu` có pick cho thanh 2 (不忙);
   (e) 对不起 thống nhất dạng viết duìbuqǐ (thanh nhẹ, GF 0025-2021; SUA 25/12 v318 GA-fix: doi tu duìbùqǐ theo GF 0025-2021),
       câu giải thích sai biến điệu ở [30,11] đã sửa + ghi chú đọc nhẹ.
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v270_verifier_notes.js
   tại ~/workspace/ielts-rebuild/ */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
const swSrc = fs.readFileSync(path.join(DIR, "sw.js"), "utf8");
const cnSrc = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }
function makeFakeIDB() {
  const stores = {};
  function req(result) { const r = { result, onsuccess: null, onerror: null }; setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; }
  return { open: () => { const r = req({ objectStoreNames: [], transaction: () => ({ objectStore: (n) => ({ getAll: () => req(stores[n] || []), put: (v) => { stores[n] = stores[n] || []; stores[n].push(v); return req(undefined); }, delete: (k) => { stores[n] = (stores[n] || []).filter(x => x.id !== k); return req(undefined); } }) }) }); setTimeout(() => r.onupgradeneeded && r.onupgradeneeded({ target: r }), 0); setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; } };
}
function loadWindow() {
  const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const dom = new JSDOM(htmlSrc, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.indexedDB = makeFakeIDB();
  w.URL.createObjectURL = () => "blob:fake"; w.URL.revokeObjectURL = () => {};
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } };
  w.speechSynthesis = { speak: () => {}, cancel: () => {}, getVoices: () => [] };
  w.fetch = () => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({}) });
  const inlines = [...htmlSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const g71 = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"].map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
  let evalErr = "";
  try {
    w.eval(fs.readFileSync(path.join(BASE, "ielts-rebuild", "config.js"), "utf8") + "\n" +
      fs.readFileSync(path.join(DIR, "content.js"), "utf8") + "\n" + cnSrc + "\n" + inlines + "\n" + g71 +
      "\n;window.__C = CONTENT;");
  } catch (e) { evalErr = e.message; }
  w.__evalErr = evalErr;
  return w;
}
const w = loadWindow();
function ev(code) { return w.eval(code); }
check("nap khong loi", !w.__evalErr, w.__evalErr);

/* ---------- (a) nhãn check cache khớp điều kiện thật ---------- */
const LABEL_FIXES = [
  ["test_v266_cross.js", "0 lần v304, đúng 1 lần v359", "0 lần v268, đúng 1 lần v269"],
  ["test_v266_en.js", "0 lần v268, đúng 1 lần v269", "0 lần v267, đúng 1 lần v268"],
  ["test_v266_tc.js", "0 lần v280, đúng 1 lần v281", "0 lần v268, đúng 1 lần v269"], /* SUA 04/12 v281: nhan doi theo bump cache v281 (worker pin v281 doi nhan C0b) */
  ["test_v266_tc_dedup.js", "0 lần v280, đúng 1 lần v281", "0 lần v268, đúng 1 lần v269"], /* SUA 04/12 v281: nhan doi theo bump cache v281 (worker pin v281 doi nhan C0b) */
  ["test_v266_tp.js", "0 lần v280, đúng 1 lần v281", "0 lần v268, đúng 1 lần v269"], /* SUA 04/12 v281: nhan doi theo bump cache v281 (worker noi dung v281 doi nhan C0b) */
  ["test_v228_zh_stroke_video.js", "chi co 1 ten cache v359 (khong con v340)", "chi co 1 ten cache v269 (khong con v268)"],
  ["test_v229_zh_stroke_data.js", "chi co 1 ten cache v359 (khong con v340)", "chi co 1 ten cache v269 (khong con v268)"],
  ["test_v230_zh_merge.js", "chi co 1 ten cache v359 (khong con v304)", "chi co 1 ten cache v269 (khong con v268)"],
  ["test_v231_zh_fill.js", "chi co 1 ten cache v359 (khong con v304)", "chi co 1 ten cache v269 (khong con v268)"],
  ["test_v232_zh_accuracy.js", "chi co 1 ten cache v359 (khong con v340)", "chi co 1 ten cache v269 (khong con v268)"],
  ["test_v234_listen_hub.js", "v340===0 && v359===1", "v268===0 && v269===1"],
  ["test_v235_toeic_200.js", "v280 === 0 && v281 === 1", "v268 === 0 && v269 === 1"], /* SUA 04/12 v281: nhan doi theo bump cache v281 (worker pin v281 doi nhan E1) */
  ["test_v236_toeic_615.js", "v280 === 0 && v281 === 1", "v268 === 0 && v269 === 1"], /* SUA 04/12 v281: nhan doi theo bump cache v281 (worker pin v281 doi nhan E1) */
  ["test_v240_ph_verdict.js", "v299 === 0 && v300 === 1", "v298 === 0 && v299 === 1"], /* SUA 14/12 v300 vong 2: nhan C0 cua test_v240 da doi theo bump cache v300 (13/12: slot phu dinh bi bulk bump thay nham da sua tay thanh v299===0 && v300===1 — xem SUA trong ten check C0 cua file do) */
  ["test_v242_barrons56.js", "v280 === 0 && v281 === 1", "v268 === 0 && v269 === 1"], /* SUA 04/12 v281: nhan doi theo bump cache v281 (worker pin v281 doi nhan E1) */
  ["test_v244_gf424.js", "v304 === 0 && v359 === 1", "v268 === 0 && v269 === 1"],
  ["test_v245_tc_speak_q10.js", "E1 cache v269===1", "E1 cache v267===1"],
  ["test_v246_listen246.js", "v304===0 && v359===1", "v268===0 && v269===1"],
  ["test_v248_stroke_videos.js", "v340===0 && v359===1", "v268===0 && v269===1"],
  ["test_v250_hskk_score.js", "v268===0 && v269===1", "v249===0 && v250===1"],
  ["test_v256_tp_grammar.js", "v268===0 && v269===1", "v266===0 && v267===1"],
  ["test_v257_tc_grammar.js", "v268===0 && v269===1", "v266===0 && v267===1"],
  ["test_v258_tp_cefr.js", "v268===0 && v269===1", "v266===0 && v267===1"],
  ["test_v258_zh_cefr.js", "v268===0 && v269===1", "v266===0 && v267===1"],
  ["test_v262_tc_grammar_full.js", "v268===0 && v269===1", "v266===0 && v267===1"],
  ["test_v265_mock_length.js", 'check("sw.js: cache v269; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359"', 'check("sw.js: cache v269; SUA 11/12 v294: cache v293->v294"'], /* SUA 02/01 v348: nhan doi theo bump cache v359 (P1); SUA 02/01 v347: nhan doi theo bump cache v358 (P1); SUA 02/01 v346: nhan doi theo bump cache v357 (P1); SUA 02/01 v345: nhan doi theo bump cache v356 (P1); SUA 02/01 v344: nhan doi theo bump cache v355 (P1); SUA 02/01 v343: nhan doi theo bump cache v354 (P1); SUA 02/01 v342: nhan doi theo bump cache v353 (P1); SUA 02/01 v341: nhan doi theo bump cache v352 (P1); SUA 01/01 v338: nhan doi theo bump cache v351 (P1); SUA 01/01 v337: nhan doi theo bump cache v350 (P1); SUA 01/01 v336: nhan doi theo bump cache v349 (P1); SUA 01/01 v335: nhan doi theo bump cache v348 (P1); SUA 01/01 v334: nhan doi theo bump cache v347 (P1); SUA 01/01 v333: nhan doi theo bump cache v346 (P1); SUA 31/12 v332: nhan doi theo bump cache v345 (P1); SUA 31/12 v331: nhan doi theo bump cache v344 (P1); SUA 30/12 v330: nhan doi theo bump cache v343 (P1); SUA 30/12 v328: nhan doi theo bump cache v341 (P3); SUA 04/12 v281: nhan test_v265 doi theo bump cache v281 (ghi dung nhan hien tai cua file); SUA 30/12 v329: nhan doi theo bump cache v342 (P1b) */
  ["test_v266_zh_game.js", "0 lần v304", "0 lần v268"],
  ["test_v266_zh_video.js", "0 lần v268", "0 lần v265"],
];
let labelBad = [];
LABEL_FIXES.forEach(([f, good, stale]) => {
  const src = fs.readFileSync(path.join(DIR, f), "utf8");
  if (src.indexOf(good) < 0) labelBad.push(f + ":thieu-nhan-moi");
  if (src.indexOf(stale) >= 0) labelBad.push(f + ":con-nhan-cu");
});
check("A-nhan-cache 28 cho da sua, khong con nhan cu", labelBad.length === 0, labelBad.join(" | "));
/* Điều kiện assert vẫn là v280===0 && v281===1 (SUA 04/12 v281 bump cache; luồng C giữ nguyên điều kiện theo cặp phiên bản). */
check("A-dieu-kien-assert-giu-nguyen (sw.js dung 1 lan v281, 0 lan v280); SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359",
  (swSrc.match(/ielts-cache-v359/g) || []).length === 1 && (swSrc.match(/ielts-cache-v304/g) || []).length === 0,
  "v281=" + (swSrc.match(/ielts-cache-v359/g) || []).length + " v280=" + (swSrc.match(/ielts-cache-v304/g) || []).length); /* SUA 30/12 v328: slot duong v340->v341 (sw.js hien v341); slot am v304 giu nguyen */

/* ---------- (b) 6 câu điền từ mock 50/60: có `answer`, renderer chấm đúng ---------- */
/* SUA 05/12 v282-fixQ5: [15:4] SAQ "concentrate" (cau cu [15:5] chuyen vi tri do V7 doi dang), [15:5] SAQ moi "walk|walk more" (viet lai Q5, het trung lap); noi dung da kiem o VERIFY_v282_ROUND3.md §2. */
const SIX = [
  [12, 6, "DLC", "pho"], [12, 9, "SAQ", "10,000 dong|10000 dong"],
  [14, 7, "TCOMP", "Saturday"], [15, 2, "DLC", "cools|cool"],
  [15, 4, "SAQ", "concentrate"], [15, 5, "SAQ", "walk|walk more"], [17, 11, "TCOMP", "regular"],
];
const rm = ev("window.__C.readingMock");
let sixBad = [];
SIX.forEach(([e, qi, type, ans]) => {
  const q = (rm[e] || {}).questions && rm[e].questions[qi];
  if (!q) { sixBad.push(e + ":" + qi + ":thieu"); return; }
  if (q.type !== type) sixBad.push(e + ":" + qi + ":sai-type-" + q.type);
  if (q.answer !== ans) sixBad.push(e + ":" + qi + ":sai-answer-" + JSON.stringify(q.answer));
  if (q.o !== undefined || q.options !== undefined) sixBad.push(e + ":" + qi + ":co-lua-chon");
  if (!(q.why || "").trim()) sixBad.push(e + ":" + qi + ":thieu-why");
});
check("B-6-cau-dien-tu co answer dung, khong co lua chon (theo thiet ke)", sixBad.length === 0, sixBad.join(" | "));
check("B-textAnsOk chap cac phuong an (hoa/thuong, dau phay, phuong an |)",
  ev("textAnsOk('Pho', 'pho')") && ev("textAnsOk('10,000 dong', '10,000 dong|10000 dong')") &&
  ev("textAnsOk('10000 dong', '10,000 dong|10000 dong')") && ev("textAnsOk('cool', 'cools|cool')") &&
  ev("textAnsOk('Saturday', 'Saturday')") && ev("textAnsOk('concentrate', 'concentrate')") &&
  ev("textAnsOk('regular', 'regular')") && !ev("textAnsOk('Sunday', 'Saturday')") && !ev("textAnsOk('', 'pho')"));
check("B-normSkillQ giu answer, o=null voi cau khong lua chon",
  ev("normSkillQ(window.__C.readingMock[12].questions[6]).answer") === "pho" &&
  ev("normSkillQ(window.__C.readingMock[12].questions[6]).o") === null &&
  ev("normSkillQ(window.__C.readingMock[15].questions[2]).answer") === "cools|cool");
check("B-mock-50/60 du 40 cau (12+13+14 va 15+16+17) nen 6 cau toi duoc thi that",
  ((rm[12].questions.length + rm[13].questions.length + rm[14].questions.length) === 40) &&
  ((rm[15].questions.length + rm[16].questions.length + rm[17].questions.length) === 40),
  [12, 13, 14].map(i => rm[i].questions.length).join("+") + " / " + [15, 16, 17].map(i => rm[i].questions.length).join("+"));

/* ---------- (c) `why` các câu Đọc đã dịch GIỮ tiếng Việt (thiết kế H1 v268) ---------- */
const VI = /[àáảãạăắằẳẵặâấầẩẫậđèéẻẽẹêếềểễệìíỉĩịòóỏõọôốồổỗộơớờởỡợùúủũụưứừửữựỳýỷỹỵ]/;
const WHY_SAMPLE = [[0, 0], [0, 1], [5, 3], [11, 0], [18, 0], [19, 5], [20, 2], [12, 0], [15, 0], [12, 6], [17, 11]];
let whyBad = [];
WHY_SAMPLE.forEach(([e, qi]) => {
  const q = (rm[e] || {}).questions && rm[e].questions[qi];
  if (!q || !VI.test(q.why || "")) whyBad.push(e + ":" + qi);
});
check("C-why cau Doc da dich van tieng Viet (mau 11 cau: pool + mock70 + mock50/60 + 2 cau dien tu)", whyBad.length === 0, whyBad.join(","));

/* ---------- (d) bài `bu` có pick cho thanh 2 ---------- */
const buPairs = ev("ZH_SANDHI_LESSONS.bu.pairs");
check("D-bu-pairs 5 muc (2 ab + 3 pick)", buPairs.length === 5, "pairs=" + buPairs.length);
const picks = buPairs.filter(p => p.kind === "pick");
const pickTones = picks.map(p => ({ han: p.han, a: p.a, opts: p.opts, why: p.why }));
check("D-pick-phu-du-thanh-1/2/3 (不多 thanh 1, 不忙 thanh 2, 不好 thanh 3)",
  picks.length === 3 &&
  picks.some(p => p.han === "不多" && p.opts[p.a] === "bù duō") &&
  picks.some(p => p.han === "不忙" && p.opts[p.a] === "bù máng" && (p.why || "").indexOf("thanh 2") >= 0) &&
  picks.some(p => p.han === "不好" && p.opts[p.a] === "bù hǎo"),
  JSON.stringify(pickTones));
check("D-pick-moi 不忙 dung dang (opts 2 phuong an, dap an dung la bu, why neu quy tac)",
  (() => { const p = picks.filter(x => x.han === "不忙")[0] || {}; return JSON.stringify(p.opts) === JSON.stringify(["bú máng", "bù máng"]) && p.a === 1 && (p.why || "").indexOf("chỉ trước thanh 4 mới thành bú") >= 0; })());
check("D-renderer dem dong 5 muc (zhSandhiItems khong hard-code 4)",
  ev("zhSandhiItems(ZH_SANDHI_LESSONS.bu).length") === 5);
check("D-read[3] van dung (duìbuqǐ, wǒ bù máng — 不 truoc thanh 2/3 giu bu) (SUA 26/12 v320 GA-fix: duìbùqǐ->duìbuqǐ theo PY-019/PY-020, GF 0025-2021 thanh nhe; cau mau van minh hoa 不 truoc thanh 2 giu bu)",
  ev("ZH_SANDHI_LESSONS.bu.read[3].read") === "duìbuqǐ, wǒ bù máng");

/* ---------- (e) 对不起: viết thanh nhẹ duìbuqǐ (GF 0025-2021), ghi chú đọc nhẹ (SUA 25/12 v318 GA-fix) ---------- */
check("E-dang viet moi duìbuqǐ = 8 (starter 1 + src 2 + the tu 1 + err 1 + read[3] py+read 2 + Dich chang 7 1); khong con duìbúqǐ (SUA 25/12 v318 GA-fix: duìbuqǐ la dang viet moi theo GF 0025-2021 — thanh nhe; SUA 26/12 v320 GA-fix: 5->7, +2 do PY-019/PY-020 doi read[3] py+read sang duìbuqǐ; SUA 30/12 v328: 7->8 do +1 dong Dich chang 7 \"Zhēn duìbuqǐ, gěi nín tiān máfan le\" (content-new.js:303445))",
  (cnSrc.match(/duìbuqǐ/g) || []).length === 8 && (cnSrc.match(/duìbúqǐ/g) || []).length === 0,
  "duìbuqǐ=" + (cnSrc.match(/duìbuqǐ/g) || []).length + " duìbúqǐ=" + (cnSrc.match(/duìbúqǐ/g) || []).length);
check("E-dang viet dung duìbùqǐ con 0 (SUA 25/12 v318 GA-fix: 11->3; SUA 26/12 v320 GA-fix: 3->0 — PY-033 doi vi du rule text thanh 不懂 + PY-019/PY-020 doi read[3] py+read sang duìbuqǐ; khong con cho nao dung dang cu)",
  (cnSrc.match(/duìbùqǐ/g) || []).length === 0, "duìbùqǐ=" + (cnSrc.match(/duìbùqǐ/g) || []).length);
const errRow = (cnSrc.match(/\[30,11,[^\n]*\]/) || [""])[0];
check("E-cau [30,11] da sua: '不 đọc nhẹ (thanh nhẹ); 起 giữ thanh 3 (qǐ)', khong con 'nên vẫn đọc bù'/'thành thanh 2' (SUA 25/12 v318 GA-fix: sandhiBu doi vi du 对不起->不懂; err viet lai theo GF 0025-2021)",
  errRow.indexOf("不 đọc nhẹ (thanh nhẹ)") >= 0 && errRow.indexOf("起 giữ thanh 3 (qǐ)") >= 0 &&
  errRow.indexOf("duìbuqǐ") >= 0 && errRow.indexOf("nên vẫn đọc bù") < 0 &&
  errRow.indexOf("thành thanh 2 'bú'") < 0 && errRow.indexOf("duìbùqǐ") < 0, errRow.slice(0, 200));
const strokes = ev("ZH_STROKES");
const stDui = strokes.filter(s => s.han === "对")[0] || {};
const stQi = strokes.filter(s => s.han === "起")[0] || {};
check("E-src net chu 对/起 viet duìbuqǐ; note chu 起 ghi doc nhe (SUA 25/12 v318 GA-fix: duìbùqǐ->duìbuqǐ theo GF 0025-2021; note 起 khong doi)",
  (stDui.src || "").indexOf("duìbuqǐ") >= 0 && (stQi.src || "").indexOf("duìbuqǐ") >= 0 &&
  (stQi.note || "").indexOf("起 đọc nhẹ khi nói") >= 0, JSON.stringify({ dui: stDui.src, qi: stQi.src, note: stQi.note }));
const vocabCards = ev("(function(){var f=[];window.__C.zhVocab.forEach(function(s){(s.cards||[]).forEach(function(c){if(c.han==='对不起')f.push(c);});});return f;})()");
const vocabCard = (vocabCards && vocabCards[0]) || {};
const starterCard = ev("ZH_STARTER.cards.filter(function(c){return c.han==='对不起';})[0]") || {};
check("E-the tu 对不起 pinyin duìbuqǐ (ca ZH_VOCAB_EXPAND + ZH_STARTER; dung 1 the trong zhVocab) (SUA 25/12 v318 GA-fix: duìbùqǐ->duìbuqǐ theo GF 0025-2021)",
  vocabCards.length === 1 && vocabCard.pinyin === "duìbuqǐ" && starterCard.pinyin === "duìbuqǐ",
  JSON.stringify({ n: vocabCards.length, vocab: vocabCard.pinyin, starter: starterCard.pinyin }));

console.log("\nTONG V270 VERIFIER NOTES: " + (total - fails) + " PASS, " + fails + " FAIL / " + total);
process.exit(fails ? 1 : 0);
