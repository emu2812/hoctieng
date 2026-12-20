// test_v290_wave2_a6.js — pin v290 W2 A6 (chuyen tu scratch-v290/probe_w2_a6.js, 10/12/2026).
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v290_wave2_a6.js
/* v290 W2 — S2-A6: G4-TP co du 5 thi thu (m0 TOPIK I + m1–m4 TOPIK II Cap 3–6).
   Hoi quy: G4-TC van 4 mock; EN G4 van du. */
const H = require("fs").readFileSync("/home/hatch/workspace/ielts-rebuild/scratch-v290/_harness.js", "utf8");
eval(H);
var __check0 = check; var __total = 0;
check = function (name, cond, got) { __total++; __check0(name, cond, got); };

(function () {
  const { w } = loadWindow();
  const d = goPractice(w, "#landTp", "tp");
  const g4 = d.querySelector('[data-g6="G4"]');
  check("tp: G4 ton tai", !!g4, null);
  ["m0", "m1", "m2", "m3", "m4"].forEach(function (id) {
    const btn = g4.querySelector('[data-tpstep="' + id + '"]');
    check("tp: G4 co nut " + id, !!btn, null);
    check("tp: nut " + id + " co onclick", !!(btn && btn.onclick), null);
    check("tp: nut " + id + " dung ten tpStepMeta", !!btn && btn.textContent.indexOf(w.eval("tpStepMeta('" + id + "').title")) >= 0, btn ? btn.textContent : null);
  });
  check("tp: G4 dung 5 nut thi thu (khong them nut la)", g4.querySelectorAll("[data-tpstep]").length >= 5, g4.querySelectorAll("[data-tpstep]").length);
  // Bam that m1 + m4: mo dung man thi thu TOPIK II
  ["m1", "m4"].forEach(function (id) {
    const btn = g4.querySelector('[data-tpstep="' + id + '"]');
    let h2 = "";
    try { btn.click(); h2 = (d.querySelector("h2") || {}).textContent || ""; } catch (e) { h2 = "THROW:" + e.message; }
    check("tp: bam " + id + " mo thi thu TOPIK II", h2.indexOf("Thi thử TOPIK II") >= 0, h2.slice(0, 60));
    w.eval("go('practice');");
  });
  // Bam that m0: van mo TOPIK I
  const b0 = g4.querySelector('[data-tpstep="m0"]');
  let h2 = "";
  try { b0.click(); h2 = (d.querySelector("h2") || {}).textContent || ""; } catch (e) { h2 = "THROW:" + e.message; }
  check("tp: bam m0 van mo thi thu TOPIK I", h2.indexOf("Thi thử TOPIK I") >= 0, h2.slice(0, 60));
})();

// Hoi quy TC + EN
(function () {
  const { w } = loadWindow();
  const d = goPractice(w, "#landTc", "tc");
  const g4 = d.querySelector('[data-g6="G4"]');
  check("tc: G4 van 4 mock (m450/m600/m750/m0)", ["m450", "m600", "m750", "m0"].every(function (id) { return !!g4.querySelector('[data-tcstep="' + id + '"]'); }), null);
})();
(function () {
  const { w } = loadWindow();
  const d = goPractice(w, "#landEn", "en");
  const g4 = d.querySelector("#practiceG4");
  check("en: G4 van co thi thu Academic + GT", g4.textContent.indexOf("Thi thử IELTS Academic") >= 0 && g4.textContent.indexOf("Thi thử IELTS General Training") >= 0, null);
})();

console.log("TONG " + __total + " FAIL " + FAIL);
process.exit(FAIL ? 1 : 0);
