/* Test jsdom ROADMAP (28/10/2026): lo trinh chuan viet vao web — 13 chang + N1-N10.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_roadmap_chuan.js
   Chi ghim thay doi co chu y cua dot ROADMAP (thang phat am N1, dời tram/bộ,
   them tram/bai moi, buoc on xen ke, kiem tra nhanh, can-do, INF). */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8"); /* (v304 A3) nap tu cay that — truoc do nap ban cu 16/11 o english-web-standalone, do nham cay v303 */
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g;
let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);
if (!inlines.length) { console.log("FAIL: không tách được script inline"); process.exit(1); }

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }


function openAllLazy(w, tr) {
  /* v170 N3: ban do nap luoi — mo het than chuong/chang chua nap truoc khi dem.
     EN: bam nut [data-chapter] cua section chua [data-lazy-body];
     ZH: bam summary cua details[data-zhlazy]; TC/TP: bam nut [data-stage-node]
     cua section chua [data-lazy-stage]. Nap dong bo ngay khi bam. */
  var guard = 0;
  if (tr === "en") {
    while (w.document.querySelector("#app [data-lazy-body]") && guard++ < 20) {
      var sec = w.document.querySelector("#app [data-lazy-body]").closest("section");
      var btn = sec && sec.querySelector("[data-chapter]");
      if (!btn) break;
      btn.click();
    }
    /* (v304 S1) ban do EN nap luoi 2 lop: lop 2 la details [data-lazy-rest-en]
       trong than chuong — mo het moi du khoi chang + nut doc them + buoc on. */
    var g2 = 0;
    while (w.document.querySelector("#app [data-lazy-rest-en]") && g2++ < 30) {
      var det = w.document.querySelector("#app [data-lazy-rest-en]");
      var sum = det && det.querySelector("summary");
      if (!sum) break;
      sum.click();
      if (det.open && det.hasAttribute("data-lazy-rest-en")) det.dispatchEvent(new w.Event("toggle"));
    }
  } else if (tr === "zh") {
    while (w.document.querySelector("#app [data-zhlazy]") && guard++ < 10) {
      var det = w.document.querySelector("#app [data-zhlazy]");
      var sum = det && det.querySelector("summary");
      if (!sum) break;
      sum.click();
      if (det.open && det.hasAttribute("data-zhlazy")) det.dispatchEvent(new w.Event("toggle"));
    }
  } else {
    while (w.document.querySelector("#app [data-lazy-stage]") && guard++ < 10) {
      var sec2 = w.document.querySelector("#app [data-lazy-stage]").closest("section");
      var btn2 = sec2 && sec2.querySelector("[data-stage-node]");
      if (!btn2) break;
      btn2.click();
    }
  }
}

async function main() {
  const dom = new JSDOM(htmlSrc, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n;window.__TEST_CONTENT = CONTENT;");
  const doc = w.document;
  const app = () => doc.querySelector("#app");
  /* (v304 S1) #landGuest/#landEn da bo; onboarding moi 1 man #onbOneCard.
     Dat entry moi: da chon track + xong onboarding. */
  try { w.eval("state.trackChosen=true; state.onboardingDone=true; saveState(); render();"); } catch (e) {}
  const C = w.__TEST_CONTENT;
  const BANDS = ["Band 2,0", "Band 2,5", "Band 3,0", "Band 3,5", "Band 4,0", "Band 4,5", "Band 5,0", "Band 5,5", "Band 6,0", "Band 6,5", "Band 7,0", "Band 7,5+"];
  const ALLBANDS = ["Band 0"].concat(BANDS);

  /* ---- 13 chang: stage info du truong ---- */
  check("R1 stage info du 13 band", ALLBANDS.every((b) => !!w.eval("RB_STAGE_INFO[" + JSON.stringify(b) + "]")));
  check("R1 moi chang du 7 truong (stage/job/cefr/learn/next/std/easyBand)", ALLBANDS.every((b) => { const s = w.eval("RB_STAGE_INFO[" + JSON.stringify(b) + "]"); return s && s.stage && s.job && s.cefr && s.learn && s.next && s.std && s.easyBand; }));
  check("R1 CEFR theo dung chuan (Pre-A1 -> C1-; 7,5+ moi la dau C1)", w.eval("RB_STAGE_INFO['Band 0'].cefr") === "Pre-A1" && w.eval("RB_STAGE_INFO['Band 6,5'].cefr") === "B2" && w.eval("RB_STAGE_INFO['Band 7,5+'].cefr") === "C1-" && w.eval("RB_STAGE_INFO['Band 7,5+'].std").indexOf("chưa phải C2") >= 0);
  check("R1 chuoi easyBand: moi chang de hon dung 1 nac", (function () { const want = { "Band 0": "Band 0", "Band 2,0": "Band 0", "Band 2,5": "Band 2,0", "Band 3,0": "Band 2,5", "Band 3,5": "Band 3,0", "Band 4,0": "Band 3,5", "Band 4,5": "Band 4,0", "Band 5,0": "Band 4,5", "Band 5,5": "Band 5,0", "Band 6,0": "Band 5,5", "Band 6,5": "Band 6,0", "Band 7,0": "Band 6,5", "Band 7,5+": "Band 7,0" }; return ALLBANDS.every((b) => w.eval("RB_STAGE_INFO[" + JSON.stringify(b) + "].easyBand") === want[b]); })());

  /* ---- N10: can-do dau/cuoi chuong ---- */
  /* R10 ngoai le (quyet parent 22:27 23/12, GĐ3-fix2): 3 chang dem/nang cao dung
     lai bai chuong khac ("chua co bai rieng") — Band 1,5 (chang dem), Band 8,0/9,0
     (dung lai bai Band 8,5) — duoc phep co it hon 3 cau can-do. Ep du 3 cau se la
     hua rong, xung dot p0_canonical (khong hua rong; G3-A vua cat 4 hua o 4 chang
     moi). Chi dung 3 chang nay; cac chuong khac van dung 3 cau. */
  const R10_EX = ["Band 1,5", "Band 8,0", "Band 9,0"];
  check("R10 moi chuong co dung 3 cau can-do (ban lo trinh, tru 3 chang ngoai le GĐ3-fix2)", w.eval("RB_CHAPTER_MAP").every((c) => c.can && (c.can.length === 3 || (R10_EX.indexOf(c.band) >= 0 && c.can.length >= 1))));
  check("R10 chi dung 3 chang ngoai le co it hon 3 cau can-do", (function () { const low = w.eval("RB_CHAPTER_MAP").filter((c) => c.can && c.can.length < 3).map((c) => c.band); return low.length === 3 && R10_EX.every((b) => low.indexOf(b) >= 0); })());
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
  check("N4 7 bai mediation 4,5-7,5+ (chi so 75-81, truong band; SUA 05/12 v284: roleplay 86->87 do +1 kich ban tranh luan Band 7,0 (idx 86, cuoi kho), slice 75-81 khong doi; SUA 29/11 v266 W6: +4 role-play van hoa o cuoi, 82->86); SUA 06/12 v285: roleplay 87->91 do +4 kich ban van hoa v285-012 idx 87-90", C.roleplay.length === 91 && C.roleplay.slice(75, 82).every((r) => r.title.indexOf("Mediation") === 0) && C.roleplay[75].band === "Band 4,5" && C.roleplay[81].band === "Band 7,5+" && BANDS.every((b, i) => i < 5 ? true : w.eval("rbChSteps(" + JSON.stringify(b) + ").filter((s) => s.type === 'Nhập vai').some((s) => s.lesson.idx === " + (70 + i) + ")")));
  check("N5 8 bai nghe nhanh 4,0-7,5+ (chi so 245-252, section Nghe nhanh) (SUA 19/12 v308: tong nghe don 256 -> 266 do Dot A (10 bai moi them o cuoi 256-265, slice 245-252 khong doi); SUA 31/10 dot expand18: tong nghe don 253 -> 256, slice gioi han 245-252 vi 3 bai moi them o cuoi 253-255)", C.listening.length === 266 && C.listening.slice(245, 253).every((x) => x.fast === true && x.section === "Nghe nhanh") && C.listening[245].band === "Band 4,0" && C.listening[252].band === "Band 7,5+");

  /* ---- N6 hedging da co san o 6,5 (khong them trung) ---- */
  check("N6 hedging #21 co san o 6,5 (khong them tram trung)", C.grammar[21].level === "Band 6,5" && C.grammar[21].name.indexOf("Hedging") >= 0 && C.grammar.filter((g) => g.name.indexOf("Hedging") >= 0).length === 1);

  /* ---- N7 on xen ke ---- */
  check("N7 moi chuong 2-13 co dung 1 buoc on xen ke, la buoc cuoi, khong tinh cong", BANDS.every((b) => { const s = w.eval("rbChSteps(" + JSON.stringify(b) + ")"); return s.filter((x) => x.review).length === 1 && s[s.length - 1].review === true; }) && BANDS.every((b) => w.eval("rbGateSteps(" + JSON.stringify(b) + ").every((s) => !s.review)")));
  check("N7 loai buoc moi 'Ôn xen kẽ' trong RB_CH_STEP_TYPES", w.eval("RB_CH_STEP_TYPES").indexOf("Ôn xen kẽ") >= 0 && w.eval("RB_CH_STEP_TYPES.length") === 12);

  /* ---- N8 doc suy luan + doc de ---- */
  check("N8 3 bai doc suy luan moi (120-122) + 0 cau INF (SUA 19/12 v308: kho Doc 194 -> 204 do Dot A (10 bai moi them o cuoi, 120-122 khong doi); SUA 14/12 v301 DU-EN-08: +3 bài đọc Band 5,0 (read:191-193), reading 191->194; SUA 05/12 v284: reading 186->187 do +1 bai van hoa tranh luan o cuoi kho (idx 186), 120-122 khong doi; SUA 28/11 v266 E03: 13 cau INF chuyen sang dang that, INF ve 0; SUA 31/10 dot expand15: kho doc 161 bai, 3 bai 120-122 giu nguyen tieu de); SUA 06/12 v285: reading 187->191 do +4 bai Doc van hoa v285-012 idx 187-190", C.reading.length === 204 && C.reading[120].title === "The Quiet Neighbour" && C.reading[121].title === "The Office That Never Sleeps" && C.reading[122].title === "The Green Label" && C.reading.reduce((a, r) => a + (r.questions || []).filter((q) => q.type === "INF").length, 0) === 0);
  check("N8 dang INF co trong bang loai + huong dan dang", w.eval("RB_READ_TYPE_VN.INF") === "Suy luận (ý ngầm)" && !!w.eval("RB_READ_FORM_GUIDE.INF"));

  /* ---- N9 kich hoat lai ---- */
  check("N9 tram day 3,5 (#8) du dieu kien; tram on 5,5 (#85) va tram 6,5 (#21) khong", w.eval("rbQuickcheckEligible(__TEST_CONTENT.grammar[8])") === true && w.eval("rbQuickcheckEligible(__TEST_CONTENT.grammar[85])") === false && w.eval("rbQuickcheckEligible(__TEST_CONTENT.grammar[21])") === false);

  /* ---- Doi tram/bai theo lo trinh ---- */
  check("R-doi menh de quan he day #8 ve 3,5 (chuan A2)", C.grammar[8].level === "Band 3,5" && C.grammar[8].name.indexOf("Mệnh đề quan hệ cơ bản") >= 0);
  check("R-doi tram rut gon 5,5 moi (chi so 98, fam Menh de quan he)", C.grammar[98].level === "Band 5,5" && C.grammar[98].fam === "Mệnh đề quan hệ" && C.grammar[98].name.indexOf("rút gọn") >= 0);
  check("R-doi nhan manh do #33 ve 4,5 (B1, khong phai C1)", C.grammar[33].level === "Band 4,5");
  check("R-doi Task 1 quy trinh #85 + ban do #5 ve 5,5 (truong band; SUA 04/12 v279: +1 thu Task 1 GT Band 5,5, 14->15; SUA 28/11 v266 E15: +2 bai Viet 5,5, 12->14)", C.writing[85].band === "Band 5,5" && C.writing[5].band === "Band 5,5" && w.eval("rbChSteps('Band 5,5').filter((s) => s.type === 'Viết').length") === 15 && w.eval("rbChSteps('Band 5,5').filter((s) => s.type === 'Viết').map((s) => s.lesson.idx)").indexOf(85) >= 0 && w.eval("rbChSteps('Band 5,5').filter((s) => s.type === 'Viết').map((s) => s.lesson.idx)").indexOf(5) >= 0);
  check("R-doi 3 bo chuyen 6,0 -> 6,5 (SUA 30/10: 6,0 con 24 bo, 6,5 len 13 bo) + SUA 02/11 dot label70: 6,0 len 28 bo, 6,5 len 15 bo (6 bo tu 7,0 xuong)", C.vocab.filter((s) => s.band === "Band 6,0").length === 28 && C.vocab.filter((s) => s.band === "Band 6,5").length === 15 && C.vocab[21].band === "Band 6,5" && C.vocab[83].band === "Band 6,5" && C.vocab[86].band === "Band 6,5");
  check("R-san Go cau band cao: moi band 6,0/6,5/7,0/7,5+ con 8 buoc chuong (con lai chi o Luyen tap)", BANDS.filter((b) => ["Band 6,0", "Band 6,5", "Band 7,0", "Band 7,5+"].indexOf(b) >= 0).every((b) => w.eval("rbChSteps(" + JSON.stringify(b) + ").filter((s) => s.type === 'Gõ câu').length") === 8));

  /* ---- Tong buoc / cong sau ROADMAP ---- */
  const tot = w.eval("RB_CHAPTER_MAP.slice(1).reduce((a, c) => a + rbChSteps(c.band).length, 0)");
  const gate = w.eval("RB_CHAPTER_MAP.slice(1).reduce((a, c) => a + rbGateSteps(c.band).length, 0)");
  /* SUA 28/10 (dot trung): buoc 1139 -> 1127 (-12 Noi Roleplay); cong 1122 -> 1108 (-12 Roleplay -2 familiar Part 2). */
  /* SUA 29/10 (spec 4): tong buoc 1127 -> 1139, cong 1108 -> 1120 (+12 bo moi). */
  check("SUA 01/01 v335: 1989/1964->1990/1965 do +1 buoc/+1 cong tu vung Octanove Band 8,5; R-tong tong buoc 1990 / cong 1965 (SUA 23/12 v315 F5b P2-S2-13: 1963/1942 -> 1989/1964 do +26 buoc/+22 cong 4 chang moi; S2-08 chuyen 2 muc ngu phap 8,5->6,5 khong doi tong) (SUA 19/12 v308: 1762/1741 -> 1963/1942 do Dot A mo rong Band 2,0/3,0/4,0/5,5 (+201 buoc/+201 cong); v304 A3: 1761/1740 chi dung voi content.js cu 16/11 o english-web-standalone — cay that v303 da 1762/1741, doi chieu backup_v303_pre_apply; SUA 14/12 v301 DU-EN-08: +3 bài đọc Band 5,0 (read:191-193), 1757/1737->1760/1740; SUA 05/12 v284: 1730/1710->1745/1725 do +15 buoc/+15 cong; SUA 05/12 v282: 1720/1700->1730/1710 do +10 bo Nghe dai §6.8; SUA 04/12 v281: 1719/1699->1720/1700 do +1 bo so dem v280; SUA 04/12 v279: +4 thu Task 1 GT, 1715/1695 -> 1719/1699; SUA 03/12 v276: +44 buoc/cong tu vung Band 8,5, 1671/1651 -> 1715/1695; SUA 29/11 v268 V5: 1669/1649 -> 1671/1651 do +2 bo Nghe (6,5 +1, 7,0 +1); SUA 29/11 v267 (TRIAGE-A): S7 doi gram2 'Toi ten la...' tu ch1 xuong Band 2,0: 1668/1648 -> 1669/1649; SUA 29/11 v266 W6: +12 van hoa + W1; SUA 29/11 v266: sua 1680/1660 -> 1668/1648 do test tinh qua RB_CHAPTER_MAP.slice(1), tru Band 0 co 12 buoc) (SUA 28/11 v265: +6 buoc/+6 cong labelling; SUA 20/11 v225: 1556 + 62 buoc / 1537 + 61 cong chuong Band 8,5 moi; SUA 31/10 dot expand15: +18 bai Doc; SUA 31/10 dot expand18: +112 buoc; SUA 31/10 dot expand19: +5 buoc Noi 7,5+; SUA 02/11 dot 14: +24 buoc Band 5,0; SUA 15/11 v193: +23 tram ngu phap EN; SUA 16/11 v203: +14 muc EN trang trong/than mat; SUA v213 17/11: +1 muc ngu phap EN moi o Band 5,0, EN grammar 148->149; SUA v213: 1555/1536 -> 1556/1537); SUA 06/12 v285: +12 buoc/+12 cong van hoa v285-012", tot === 1990 && gate === 1965, "got " + tot + "/" + gate);
  /* SUA 28/10 (dot trung): nguong 80% tinh lai tu cong moi (2,0:72->58, 2,5:76->61, 4,5:78->63, 5,0:97->78, 5,5:111->89, 6,0:116->93; cac chuong khac giu nguyen). */
  /* SUA 29/10 (spec 4): can 80% doi o 3 chuong co bo moi: 4,5: 63->64, 5,0: 78->82, 5,5: 89->93. */
  check("R-tong can 80% moi chuong (SUA 19/12 v308: 2,0: 74->87, 3,0: 93->113, 4,0: 80->119, 5,5: 127->176 do Dot A mo rong 4 chuong (cong 108/141/148/220); SUA 14/12 v301 DU-EN-08: +3 bài đọc Band 5,0 (read:191-193), cong 160->163, can 128->131; SUA 05/12 v284: 6,0: 129->131, 6,5: 133->135, 7,0: 216->220, 7,5+: 80->81 do cong +2/+2/+5/+2; SUA 05/12 v282: 4,5: 81->83, 5,5: 125->127, 6,5: 131->133, 7,0: 213->216 do cong +2/+2/+3/+3 tu +10 bo Nghe dai §6.8; SUA 04/12 v281: 2,0: 73->74 do cong 91->92 (+1 bo so dem v280); SUA 04/12 v279: 4,5: 80->81, 5,5: 124->125, 6,5: 130->131, 7,5+: 79->80 do cong +1 moi chuong (thu Task 1 GT); SUA 29/11 v268 V5: 6,5: 129->130, 7,0: 212->213 do cong +1 moi chuong; SUA 29/11 v267 (TRIAGE-A): S7 doi gram2 'Toi ten la...' tu ch1 xuong Band 2,0: 2,0: 72->73 (cong 91, ceil(91*0,8)); SUA 28/11 v265: 3,0:89->90, 4,0:76->77, 4,5:79->80, 5,5:116->117 (cong +1 moi chuong); SUA 31/10 dot expand18: 2,0:71 2,5:75 3,0:87 3,5:68 4,0:73 4,5:76 5,0:102 5,5:112 6,0:115 6,5:116 7,0:212 7,5+:78 = ceil(cong*0,8) tu cong moi; SUA 31/10 dot expand19: 7,5+ 74 -> 78 do cong 92 -> 97; SUA 02/11 dot label70: 6,0:115->118, 6,5:116->118, 7,0:212->208; SUA 15/11 v193: 2,0:71->72 2,5:75->76 3,0:87->88 3,5:68->69 4,0:73->76 4,5:76->77 5,0:121->122 5,5:112->114 6,0:118->120 6,5:118->121 7,0:208 7,5+:78->79; SUA 16/11 v203: 3,5:69->71 4,5:77->79 5,0:122->124 5,5:114->116 6,0:120->123 6,5:121->122; SUA v213 17/11: 5,0:124->125 do cong Band 5,0 +1 buoc ngu phap moi)", (function () { const want = { "Band 2,0": 87, "Band 2,5": 77, "Band 3,0": 113, "Band 3,5": 73, "Band 4,0": 119, "Band 4,5": 85, "Band 5,0": 131, "Band 5,5": 176, "Band 6,0": 130, "Band 6,5": 137, "Band 7,0": 223, "Band 7,5+": 81 } /* SUA 23/12 v315 F5b P2-S2-08: 6,5: 136->137 do gate 169->171 (ceil(171*0,8)=137) */; /* (v304 A3) 6,0: 131->130 (cong 163->162), 6,5: 135->136 (cong 168->169), 7,0: 222->223 (cong 277->278) — so cong tren cay that, doi chieu backup_v303_pre_apply; so cu chi dung voi content.js cu 16/11 */ /* SUA 14/12 v301 DU-EN-08: Band 5,0 128->131 (cong 160->163, ceil(163*0,8)=131); SUA 29/11 v266 W6: cong moi do W1+W6, can=ceil(cong*0,8) do that; SUA 06/12 v285: 3,0 91->93, 4,0 78->80, 4,5 83->85, 7,0 220->222 do cong +3 moi chuong van hoa v285-012 */ return BANDS.every((b) => Math.ceil(w.eval("rbGateSteps(" + JSON.stringify(b) + ").length") * 0.8) === want[b]); })());

  /* ---- Render: man Lo trinh co khoi chang + nut doc them ---- */
  w.eval("go('roadmap')");
  openAllLazy(w, "en"); /* v170 N3: khoi chang + nut doc them o than chuong nap luoi */
  const rh = app().innerHTML;
  check("R-render 18 khoi chang tren man Lo trinh (SUA 23/12 v315 F5b P2-S2-13: 14->18 do +4 chang; SUA 20/11 v225: +1 khoi chuong Band 8,5 moi)", (rh.match(/data-ch-stage=/g) || []).length === 18);
  check("R-render 36 nut doc them (18 chang x 2) (SUA 23/12 v315 F5b P2-S2-13: 28->36 do +4 chang; SUA 20/11 v225: +1 chuong Band 8,5 moi)", (rh.match(/data-readeasy=/g) || []).length === 36);
  check("R-render hang buoc on xen ke co nhan khong tinh cong", rh.indexOf("không tính cổng") >= 0 && rh.indexOf("bước ôn xen kẽ") >= 0);

  console.log("TỔNG: PASS " + (total - fails) + " / FAIL " + fails + " / TOTAL " + total);
  process.exit(fails ? 1 : 0);
}
main();
