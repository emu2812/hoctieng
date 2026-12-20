/* Test jsdom ROADMAP (28/10/2026): lo trinh chuan viet vao web — 13 chang + N1-N10.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_roadmap_chuan.js
   Chi ghim thay doi co chu y cua dot ROADMAP (thang phat am N1, dời tram/bộ,
   them tram/bai moi, buoc on xen ke, kiem tra nhanh, can-do, INF). */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/english-web-standalone/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/english-web-standalone/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g;
let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);
if (!inlines.length) { console.log("FAIL: không tách được script inline"); process.exit(1); }

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }

async function main() {
  const dom = new JSDOM(htmlSrc, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n;window.__TEST_CONTENT = CONTENT;");
  const doc = w.document;
  const app = () => doc.querySelector("#app");
  try { const lg = doc.querySelector("#landGuest"); if (lg) lg.click(); const le = doc.querySelector("#landEn"); if (le) le.click(); } catch (e) {}
  const C = w.__TEST_CONTENT;
  const BANDS = ["Band 2,0", "Band 2,5", "Band 3,0", "Band 3,5", "Band 4,0", "Band 4,5", "Band 5,0", "Band 5,5", "Band 6,0", "Band 6,5", "Band 7,0", "Band 7,5+"];
  const ALLBANDS = ["Band 0"].concat(BANDS);

  /* ---- 13 chang: stage info du truong ---- */
  check("R1 stage info du 13 band", ALLBANDS.every((b) => !!w.eval("RB_STAGE_INFO[" + JSON.stringify(b) + "]")));
  check("R1 moi chang du 7 truong (stage/job/cefr/learn/next/std/easyBand)", ALLBANDS.every((b) => { const s = w.eval("RB_STAGE_INFO[" + JSON.stringify(b) + "]"); return s && s.stage && s.job && s.cefr && s.learn && s.next && s.std && s.easyBand; }));
  check("R1 CEFR theo dung chuan (Pre-A1 -> C1-; 7,5+ moi la dau C1)", w.eval("RB_STAGE_INFO['Band 0'].cefr") === "Pre-A1" && w.eval("RB_STAGE_INFO['Band 6,5'].cefr") === "B2" && w.eval("RB_STAGE_INFO['Band 7,5+'].cefr") === "C1-" && w.eval("RB_STAGE_INFO['Band 7,5+'].std").indexOf("chưa phải C2") >= 0);
  check("R1 chuoi easyBand: moi chang de hon dung 1 nac", (function () { const want = { "Band 0": "Band 0", "Band 2,0": "Band 0", "Band 2,5": "Band 2,0", "Band 3,0": "Band 2,5", "Band 3,5": "Band 3,0", "Band 4,0": "Band 3,5", "Band 4,5": "Band 4,0", "Band 5,0": "Band 4,5", "Band 5,5": "Band 5,0", "Band 6,0": "Band 5,5", "Band 6,5": "Band 6,0", "Band 7,0": "Band 6,5", "Band 7,5+": "Band 7,0" }; return ALLBANDS.every((b) => w.eval("RB_STAGE_INFO[" + JSON.stringify(b) + "].easyBand") === want[b]); })());

  /* ---- N10: can-do dau/cuoi chuong ---- */
  check("R10 moi chuong co dung 3 cau can-do (ban lo trinh)", w.eval("RB_CHAPTER_MAP").every((c) => c.can && c.can.length === 3));
  check("R10 helper can-do cuoi chuong tra 3 <li>", (w.eval("rbChapterCanDoHTML('Band 6,5')").match(/<li>/g) || []).length === 3);

  /* ---- N1: thang phat am co dinh (khong them buoc, chi sua noi dung) ---- */
  const pronTitles = (b) => w.eval("RB_PRON_TOPICS_BY_BAND[" + JSON.stringify(b) + "].title");
  check("N1 thu tu thang: 2,0 trong am tu -> 3,0 trong am cau + dang yeu", pronTitles("Band 2,0").indexOf("Trọng âm từ") >= 0 && pronTitles("Band 3,0") === "Phát âm — Trọng âm câu + dạng yếu");
  check("N1 3,5 dang yeu tiep + noi am don gian; 4,0 noi am + ngu dieu hoi/tran thuat", pronTitles("Band 3,5") === "Phát âm — Dạng yếu (tiếp) + nối âm đơn giản" && pronTitles("Band 4,0") === "Phát âm — Nối âm + ngữ điệu câu hỏi và câu trần thuật");
  check("N1 5,0 noi lien + ngu dieu thai do; 6,0 ngu dieu thai do vung + ngat cum", pronTitles("Band 5,0") === "Phát âm — Nói nối liền + ngữ điệu biểu thái độ" && pronTitles("Band 6,0") === "Phát âm — Ngữ điệu thái độ vững + ngắt cụm khi nói câu dài");
  check("N1 7,5+ giong dieu tinh te + ngat cum tu nhien (cuoi thang C1)", pronTitles("Band 7,5+") === "Phát âm — Giọng điệu tinh tế + ngắt cụm tự nhiên");
  check("N1 van 12 buoc phat am, doneKey khong doi (pronTopic:<band>)", BANDS.every((b) => w.eval("rbChSteps(" + JSON.stringify(b) + ").filter((s) => s.type === 'Phát âm').length") === 1));

  /* ---- N2: khong co tu vuot cap B2/C1 o band thap (da ra, khong can doi bo) ---- */
  const overWords = ["consequently", "nevertheless", "diagnosis", "logistics", "archaeology", "infrastructure", "sustainable", "phenomenon", "negotiate", "legislation", "hypothesis"];
  check("N2 0 tu danh dau B2/C1 trong bo 2,0-3,5", (function () { let hit = 0; C.vocab.forEach((s) => { if (["Band 2,0", "Band 2,5", "Band 3,0", "Band 3,5"].indexOf(s.band) >= 0) (s.cards || []).forEach((c) => { if (overWords.indexOf((c.w || "").toLowerCase()) >= 0) hit++; }); }); return hit === 0; })());

  /* ---- N3 wordbuilding + N4 mediation + N5 nghe nhanh ---- */
  check("N3 4 tram ho tu 3,0/4,0/5,0/6,0 (chi so 94-97)", C.grammar[94].fam === "Họ từ" && C.grammar[94].level === "Band 3,0" && C.grammar[95].level === "Band 4,0" && C.grammar[96].level === "Band 5,0" && C.grammar[97].level === "Band 6,0" && C.grammar.filter((g) => g.fam === "Họ từ").length === 4);
  check("N4 7 bai mediation 4,5-7,5+ (chi so 75-81, truong band)", C.roleplay.length === 82 && C.roleplay.slice(75).every((r) => r.title.indexOf("Mediation") === 0) && C.roleplay[75].band === "Band 4,5" && C.roleplay[81].band === "Band 7,5+" && BANDS.every((b, i) => i < 5 ? true : w.eval("rbChSteps(" + JSON.stringify(b) + ").filter((s) => s.type === 'Nhập vai').some((s) => s.lesson.idx === " + (70 + i) + ")")));
  check("N5 8 bai nghe nhanh 4,0-7,5+ (chi so 245-252, section Nghe nhanh) (SUA 31/10 dot expand18: tong nghe don 253 -> 256, slice gioi han 245-252 vi 3 bai moi them o cuoi 253-255)", C.listening.length === 256 && C.listening.slice(245, 253).every((x) => x.fast === true && x.section === "Nghe nhanh") && C.listening[245].band === "Band 4,0" && C.listening[252].band === "Band 7,5+");

  /* ---- N6 hedging da co san o 6,5 (khong them trung) ---- */
  check("N6 hedging #21 co san o 6,5 (khong them tram trung)", C.grammar[21].level === "Band 6,5" && C.grammar[21].name.indexOf("Hedging") >= 0 && C.grammar.filter((g) => g.name.indexOf("Hedging") >= 0).length === 1);

  /* ---- N7 on xen ke ---- */
  check("N7 moi chuong 2-13 co dung 1 buoc on xen ke, la buoc cuoi, khong tinh cong", BANDS.every((b) => { const s = w.eval("rbChSteps(" + JSON.stringify(b) + ")"); return s.filter((x) => x.review).length === 1 && s[s.length - 1].review === true; }) && BANDS.every((b) => w.eval("rbGateSteps(" + JSON.stringify(b) + ").every((s) => !s.review)")));
  check("N7 loai buoc moi 'Ôn xen kẽ' trong RB_CH_STEP_TYPES", w.eval("RB_CH_STEP_TYPES").indexOf("Ôn xen kẽ") >= 0 && w.eval("RB_CH_STEP_TYPES.length") === 12);

  /* ---- N8 doc suy luan + doc de ---- */
  check("N8 3 bai doc suy luan moi (120-122) + 13 cau INF (SUA 31/10 dot expand15: kho doc 161 bai, 3 bai 120-122 giu nguyen tieu de, INF van 13 cau — bai moi khong them cau INF)", C.reading.length === 169 && C.reading[120].title === "The Quiet Neighbour" && C.reading[121].title === "The Office That Never Sleeps" && C.reading[122].title === "The Green Label" && C.reading.reduce((a, r) => a + (r.questions || []).filter((q) => q.type === "INF").length, 0) === 13);
  check("N8 dang INF co trong bang loai + huong dan dang", w.eval("RB_READ_TYPE_VN.INF") === "Suy luận (ý ngầm)" && !!w.eval("RB_READ_FORM_GUIDE.INF"));

  /* ---- N9 kich hoat lai ---- */
  check("N9 tram day 3,5 (#8) du dieu kien; tram on 5,5 (#85) va tram 6,5 (#21) khong", w.eval("rbQuickcheckEligible(__TEST_CONTENT.grammar[8])") === true && w.eval("rbQuickcheckEligible(__TEST_CONTENT.grammar[85])") === false && w.eval("rbQuickcheckEligible(__TEST_CONTENT.grammar[21])") === false);

  /* ---- Doi tram/bai theo lo trinh ---- */
  check("R-doi menh de quan he day #8 ve 3,5 (chuan A2)", C.grammar[8].level === "Band 3,5" && C.grammar[8].name.indexOf("Mệnh đề quan hệ cơ bản") >= 0);
  check("R-doi tram rut gon 5,5 moi (chi so 98, fam Menh de quan he)", C.grammar[98].level === "Band 5,5" && C.grammar[98].fam === "Mệnh đề quan hệ" && C.grammar[98].name.indexOf("rút gọn") >= 0);
  check("R-doi nhan manh do #33 ve 4,5 (B1, khong phai C1)", C.grammar[33].level === "Band 4,5");
  check("R-doi Task 1 quy trinh #85 + ban do #5 ve 5,5 (truong band)", C.writing[85].band === "Band 5,5" && C.writing[5].band === "Band 5,5" && w.eval("rbChSteps('Band 5,5').filter((s) => s.type === 'Viết').length") === 12 && w.eval("rbChSteps('Band 5,5').filter((s) => s.type === 'Viết').map((s) => s.lesson.idx)").indexOf(85) >= 0 && w.eval("rbChSteps('Band 5,5').filter((s) => s.type === 'Viết').map((s) => s.lesson.idx)").indexOf(5) >= 0);
  check("R-doi 3 bo chuyen 6,0 -> 6,5 (SUA 30/10: 6,0 con 24 bo, 6,5 len 13 bo) + SUA 02/11 dot label70: 6,0 len 28 bo, 6,5 len 15 bo (6 bo tu 7,0 xuong)", C.vocab.filter((s) => s.band === "Band 6,0").length === 28 && C.vocab.filter((s) => s.band === "Band 6,5").length === 15 && C.vocab[21].band === "Band 6,5" && C.vocab[83].band === "Band 6,5" && C.vocab[86].band === "Band 6,5");
  check("R-san Go cau band cao: moi band 6,0/6,5/7,0/7,5+ con 8 buoc chuong (con lai chi o Luyen tap)", BANDS.filter((b) => ["Band 6,0", "Band 6,5", "Band 7,0", "Band 7,5+"].indexOf(b) >= 0).every((b) => w.eval("rbChSteps(" + JSON.stringify(b) + ").filter((s) => s.type === 'Gõ câu').length") === 8));

  /* ---- Tong buoc / cong sau ROADMAP ---- */
  const tot = w.eval("RB_CHAPTER_MAP.slice(1).reduce((a, c) => a + rbChSteps(c.band).length, 0)");
  const gate = w.eval("RB_CHAPTER_MAP.slice(1).reduce((a, c) => a + rbGateSteps(c.band).length, 0)");
  /* SUA 28/10 (dot trung): buoc 1139 -> 1127 (-12 Noi Roleplay); cong 1122 -> 1108 (-12 Roleplay -2 familiar Part 2). */
  /* SUA 29/10 (spec 4): tong buoc 1127 -> 1139, cong 1108 -> 1120 (+12 bo moi). */
  check("R-tong tong buoc 1518 / cong 1499 (SUA 31/10 dot expand15: +18 bai Doc; SUA 31/10 dot expand18: +112 buoc; SUA 31/10 dot expand19: +5 buoc Noi 7,5+; SUA 02/11 dot 14: +24 buoc Band 5,0)", tot === 1518 && gate === 1499, "got " + tot + "/" + gate);
  /* SUA 28/10 (dot trung): nguong 80% tinh lai tu cong moi (2,0:72->58, 2,5:76->61, 4,5:78->63, 5,0:97->78, 5,5:111->89, 6,0:116->93; cac chuong khac giu nguyen). */
  /* SUA 29/10 (spec 4): can 80% doi o 3 chuong co bo moi: 4,5: 63->64, 5,0: 78->82, 5,5: 89->93. */
  check("R-tong can 80% moi chuong (SUA 31/10 dot expand18: 2,0:71 2,5:75 3,0:87 3,5:68 4,0:73 4,5:76 5,0:102 5,5:112 6,0:115 6,5:116 7,0:212 7,5+:78 = ceil(cong*0,8) tu cong moi; SUA 31/10 dot expand19: 7,5+ 74 -> 78 do cong 92 -> 97; SUA 02/11 dot label70: 6,0:115->118, 6,5:116->118, 7,0:212->208)", (function () { const want = { "Band 2,0": 71, "Band 2,5": 75, "Band 3,0": 87, "Band 3,5": 68, "Band 4,0": 73, "Band 4,5": 76, "Band 5,0": 121, "Band 5,5": 112, "Band 6,0": 118, "Band 6,5": 118, "Band 7,0": 208, "Band 7,5+": 78 }; return BANDS.every((b) => Math.ceil(w.eval("rbGateSteps(" + JSON.stringify(b) + ").length") * 0.8) === want[b]); })());

  /* ---- Render: man Lo trinh co khoi chang + nut doc them ---- */
  w.eval("go('roadmap')");
  const rh = app().innerHTML;
  check("R-render 13 khoi chang tren man Lo trinh", (rh.match(/data-ch-stage=/g) || []).length === 13);
  check("R-render 26 nut doc them (13 chang x 2)", (rh.match(/data-readeasy=/g) || []).length === 26);
  check("R-render hang buoc on xen ke co nhan khong tinh cong", rh.indexOf("không tính cổng") >= 0 && rh.indexOf("bước ôn xen kẽ") >= 0);

  console.log("TỔNG: PASS " + (total - fails) + " / FAIL " + fails + " / TOTAL " + total);
  process.exit(fails ? 1 : 0);
}
main();
