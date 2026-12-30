// test_v290_wave2_a7.js — pin v290 W2 A7 (chuyen tu scratch-v290/probe_w2_a7.js, 10/12/2026).
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v290_wave2_a7.js
/* v290 W2 — S2-A7: hang 10 nut tron G3-EN da tach (6 Sac thai rieng + 3 nut le vao
   muc "Luyen moi" co tieu de); nut "Phat am · 44 am" trung da xoa. Hoi quy TC/ZH. */
const H = require("fs").readFileSync("/home/hatch/workspace/ielts-rebuild/scratch-v290/_harness.js", "utf8");
eval(H);
var __check0 = check; var __total = 0;
check = function (name, cond, got) { __total++; __check0(name, cond, got); };

(function () {
  const { w } = loadWindow();
  const d = goPractice(w, "#landEn", "en");
  const g3 = d.querySelector("#practiceG3");
  check("en: G3 ton tai", !!g3, null);
  const toneRow = d.querySelector("#enToneRow");
  check("en: hang Sac thai rieng #enToneRow ton tai trong G3", !!(toneRow && g3.contains(toneRow)), null);
  check("en: #enToneRow dung 6 nut Sac thai", toneRow ? toneRow.querySelectorAll("[data-bktone]").length === 6 : false, toneRow ? toneRow.querySelectorAll("[data-bktone]").length : null);
  check("en: 6 nut Sac thai van trong G3 (pin B5 test_content_books)", d.querySelectorAll("#practiceG3 [data-bktone]").length === 6, d.querySelectorAll("#practiceG3 [data-bktone]").length);
  /* PIN-B3 v304 S2: muc "Luyen moi" #enNewPracticeCard da giai tan theo nhom ky nang L1
     (Phat am -> Nghe -> Noi -> Doc -> Viet -> Video): cloze + Analyzer vao nhom Noi,
     video-danh-dau-khong-biet vao nhom Video. Khong con card rieng. */
  check("en: khong con muc 'Luyen moi' #enNewPracticeCard rieng (S2 giai tan)", !d.querySelector("#enNewPracticeCard"), null);
  const speakGrp = d.querySelector("#practiceGrpSpeak"), videoGrp = d.querySelector("#s2-en-video");
  [["clozespeak", speakGrp, "nhom Noi"], ["speechanalyzer", speakGrp, "nhom Noi"], ["videounknown", videoGrp, "nhom Video"]].forEach(function (t) {
    const b = t[1] ? t[1].querySelector("[data-" + t[0] + "]") : null;
    check("en: nut le " + t[0] + " nam trong " + t[2] + " cua G3", !!(b && g3.contains(b)), null);
    check("en: nut le " + t[0] + " co onclick", !!(b && b.onclick), null);
  });
  check("en: khong con .g1-row tran nao trong G3", g3.querySelectorAll(":scope > .g1-row").length === 0, g3.querySelectorAll(":scope > .g1-row").length);
  check("en: khong con nut 'Phát âm · 44 âm' trung trong G3", g3.querySelectorAll('[data-practice="pron1"]').length === 0, g3.querySelectorAll('[data-practice="pron1"]').length);
  check("en: muc Phat am dau G3 van co (#enPronCard)", !!d.querySelector("#enPronCard") && g3.contains(d.querySelector("#enPronCard")), null);
  check("en: nut tron de van o G4", !!d.querySelector('#practiceG4 [data-mixedquiz]'), null);
  // Bam that 3 nut le: mo bai, khong throw, roi khoi trang Luyen tap
  [["clozespeak", "cloze"], ["speechanalyzer", "speech"], ["videounknown", "video"]].forEach(function (t) {
    const b = d.querySelector("#practiceG3 [data-" + t[0] + "]");
    let h2 = "", err = "";
    try { b.click(); h2 = (d.querySelector("h2") || {}).textContent || ""; } catch (e) { err = e.message; }
    check("en: bam " + t[0] + " mo bai (roi Luyen tap, khong throw)", !err && h2.indexOf("Luyện tập") < 0, { h2: h2.slice(0, 50), err: err });
    w.eval("go('practice');");
    /* PIN-B3: quay lai tab Luyen tap thi cum bi park (nhu v300 N4 o a4a5) — mo het cum truoc nut ke. */
    ["G1", "G2", "G3", "G4", "G5", "G6"].forEach(function (g6) { var c = d.querySelector('#app details.g1-cluster[data-g6="' + g6 + '"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } });
  });
})();

// Hoi quy TC/ZH: G3 khong doi
(function () {
  const { w } = loadWindow();
  const d = goPractice(w, "#landTc", "tc");
  check("tc: G3 van co tcSpeakSec 18 nut (A4) (SUA 19/12 v308: 12->18 do Đợt A +6 bai Noi TC)", d.querySelector("#tcSpeakSec") ? d.querySelector("#tcSpeakSec").querySelectorAll("[data-tcstep]").length === 18 : false, null);
})();
(function () {
  const { w } = loadWindow();
  const d = goPractice(w, "#landZh", "zh");
  const g3 = g3Of(d);
  check("zh: G3 van co Noi 90 / Nhap vai 48 / Viet 118 (SUA 30/12 v328: 68/39/77 -> 90/48/118 do chặng 7)", g3.textContent.indexOf("90 kịch bản") >= 0 && g3.textContent.indexOf("48 tình huống") >= 0 && g3.textContent.indexOf("118 bài") >= 0, null);
})();

console.log("TONG " + __total + " FAIL " + FAIL);
process.exit(FAIL ? 1 : 0);
