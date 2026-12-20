// test_v290_wave2_a10.js — pin v290 W2 A10 (chuyen tu scratch-v290/probe_w2_a10.js, 10/12/2026).
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v290_wave2_a10.js
/* v290 W2 — S2-A10: nut "Choi thu ngay (5 cau)" (game) ra khoi G4 Thi, sang G5 Giai tri.
   G4 chi giu kiem tra/thi. Hoi quy: G4-TC/TP/ZH khong doi. */
const H = require("fs").readFileSync("/home/hatch/workspace/ielts-rebuild/scratch-v290/_harness.js", "utf8");
eval(H);
var __check0 = check; var __total = 0;
check = function (name, cond, got) { __total++; __check0(name, cond, got); };

(function () {
  const { w } = loadWindow();
  const d = goPractice(w, "#landEn", "en");
  const btn = d.querySelector("#u7PlayNowPractice");
  check("en: nut Choi thu ngay ton tai", !!btn, null);
  check("en: nut co onclick", !!(btn && btn.onclick), null);
  check("en: nut nam trong G5 Giai tri", !!(btn && btn.closest('[data-g6="G5"]')), null);
  check("en: nut KHONG con trong G4 Thi", !(btn && btn.closest('[data-g6="G4"]')), null);
  const g4 = d.querySelector("#practiceG4");
  check("en: G4 van co thi thu, khong con kiem tra dau vao (F1) (SUA 14/12 v300 vong 2 funcsep F1: kiem tra dau vao doi sang Lo trinh ca nhan #myPathEntryBtn, khong con trong G4 Luyen tap — do that /tmp/probe_pins2s.js: G4 co 'Thi thử IELTS', khong co 'Kiểm tra trình độ đầu vào')", g4.textContent.indexOf("Thi thử IELTS") >= 0 && g4.textContent.indexOf("Kiểm tra trình độ đầu vào") < 0, null);
  check("en: G4 khong con nut game nao", g4.querySelectorAll("#u7PlayNowPractice").length === 0, null);
  // Bam that: mo dung van thu 5 cau (man thu khong co h2 — kiem nut chon dap an + chu "Choi thu ngay", nhu test_u7_proposals P2)
  let err = "";
  try { btn.click(); } catch (e) { err = e.message; }
  check("en: bam nut mo van thu (co nut chon dap an, khong throw)", !err && !!d.querySelector(".u7trial-opt") && d.querySelector("#app").textContent.indexOf("Chơi thử ngay") >= 0, { hasOpt: !!d.querySelector(".u7trial-opt"), err: err });
})();

// Hoi quy: G4 cac track khac khong doi
[["tc", "#landTc"], ["tp", "#landTp"], ["zh", "#landZh"]].forEach(function (t) {
  const { w } = loadWindow();
  const d = goPractice(w, t[1], t[0]);
  const g4 = d.querySelector('[data-g6="G4"]');
  check(t[0] + ": G4 van co Thi", !!g4 && g4.textContent.indexOf("Thi") >= 0, null);
  check(t[0] + ": G4 khong co nut Choi thu ngay (chi EN co)", !d.querySelector("#u7PlayNowPractice"), null);
});

console.log("TONG " + __total + " FAIL " + FAIL);
process.exit(FAIL ? 1 : 0);
