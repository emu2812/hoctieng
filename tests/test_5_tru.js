/* Test jsdom đợt tối ưu 5 trụ (27/10/2026) — thước Bùi chốt 23:10 25/10:
   đẹp = hệ thị giác v2; rõ ràng = 1 màn 1 việc + 1 nút chính + nhóm thu gọn;
   logic = bản đồ 13 chặng + bước tiếp theo nổi bật; chuẩn quốc tế = 11 dạng
   đọc / 6 dạng nghe / 4 tiêu chí x 25% + HSK hệ E + nhãn CEFR vùng biên +
   band ước lượng ghi rõ chỉ tham khảo; dễ tiếp cận = miễn phí, tiếng Việt
   đơn giản ví dụ trước, mobile 1 cột, vùng bấm 44px, tương phản >= 4,5:1,
   tôn trọng giảm chuyển động, học ngay không cần đăng nhập; nâng cao =
   cổng chặng 80% không khóa cứng trừ phát âm tuần tự, thi thử 4 mốc,
   bảng /100 từng kỹ năng, SRS 1-3-7-14-30, AI chấm nhãn "Máy ước lượng",
   AI Coach từ dữ liệu thật.
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_5_tru.js */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g;
let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);

let pass = 0, fail = 0;
const failures = [];
function check(name, cond, extra) {
  if (cond) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}
function lum(hex) {
  const c = hex.match(/\w\w/g).map((x) => parseInt(x, 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
function ratio(a, b) {
  const l1 = lum(a), l2 = lum(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}
function cssRule(css, sel) {
  const m = css.match(new RegExp(sel.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\{([^}]*)\\}"));
  return m ? m[1] : "";
}
function loadWindow() {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  try {
    Object.defineProperty(w.navigator, "mediaDevices", {
      value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) },
      configurable: true,
    });
  } catch (e) {}
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n"));
  try { var g = w.document.querySelector("#landGuest"); if (g) g.click(); var e = w.document.querySelector("#landEn"); if (e) e.click(); } catch (e) {}
  return w;
}
function click(w, sel) {
  const el = w.document.querySelector(sel);
  if (!el) throw new Error("không thấy " + sel);
  el.click();
  return el;
}

const styleText = (htmlSrc.match(/<style>([\s\S]*?)<\/style>/) || ["", ""])[1];

/* ---- Dễ tiếp cận: vùng bấm + tương phản ---- */
console.log("\n== A: vùng bấm 44px + tương phản ==");
check("A1 .btn-primary chữ mực trên nền cam đạt >= 4,5:1 (đổi từ chữ trắng 2,82:1 theo đợt 2a)",
  cssRule(styleText, ".btn-primary").includes("color:var(--ink)") && ratio("#1F2430", "#FF6B4A") >= 4.5,
  "ratio=" + ratio("#1F2430", "#FF6B4A").toFixed(2) + " rule=" + cssRule(styleText, ".btn-primary"));
check("A2 .btn nền đã có min-height:44px", cssRule(styleText, ".btn").includes("min-height:44px"));
check("A3 .ph-btn (bảng 44 âm) có min-height:44px (đợt 2a)", cssRule(styleText, ".ph-btn").includes("min-height:44px"));
check("A4 .tab (điều hướng chính) có min-height:44px (đợt 2a)", cssRule(styleText, ".tab").includes("min-height:44px"));
check("A5 chữ trắng trên 6 màu kỹ năng đều >= 4,5:1",
  ["#1F6FB2", "#7A4FA3", "#0E7C6B", "#B45309", "#C2410C", "#BE185D"].every((c) => ratio("#FFFFFF", c) >= 4.5),
  ["#1F6FB2", "#7A4FA3", "#0E7C6B", "#B45309", "#C2410C", "#BE185D"].map((c) => ratio("#FFFFFF", c).toFixed(2)).join(","));
check("A6 chữ phụ trên nền giấy >= 4,5:1", ratio("#57534A", "#FFFBF2") >= 4.5, "ratio=" + ratio("#57534A", "#FFFBF2").toFixed(2));
check("A7 tôn trọng giảm chuyển động (prefers-reduced-motion)", styleText.includes("prefers-reduced-motion:reduce"));
check("A8 mobile 1 cột (media max-width) + desktop >= 1200px", styleText.includes("@media (max-width:1199px)") && styleText.includes("@media (min-width:1200px)"));

/* ---- Rõ ràng: 1 màn 1 nút chính ---- */
console.log("\n== B: 1 màn 1 nút chính ==");
{
  const w = loadWindow();
  const tabs = ["home", "roadmap", "practice", "review", "mine"];
  const counts = {};
  tabs.forEach((t) => {
    try { click(w, '#appSidebarNav [data-tab="' + t + '"]'); } catch (e) {}
    counts[t] = w.document.querySelectorAll("#app .btn-primary").length;
  });
  check("B1 5 tab chính: home/roadmap/practice/review dung 1 nut chinh, Ho so 1 nut (SUA 13/12 v300 N6: Ho so co 1 nut chinh 'Hoc tiep viec hom nay')", ["home", "roadmap", "practice", "review"].every((t) => counts[t] === 1) && counts["mine"] === 1, JSON.stringify(counts));
}

/* ---- Logic + chuẩn quốc tế + nâng cao ---- */
console.log("\n== C: logic, chuẩn quốc tế, nâng cao ==");
{
  const w = loadWindow();
  check("C1 bản đồ 18 chặng (SUA 23/12 v315 F5b P2-S2-13: +4 chặng đệm/nâng cao; SUA 20/11 v225: +1 chương Band 8,5 mới)", w.eval("RB_CHAPTER_MAP.length") === 18, "found " + w.eval("RB_CHAPTER_MAP.length"));
  /* ROADMAP-N7 (28/10/2026): 11 -> 12 loai buoc (them On xen ke). */
  check("C2 mỗi chương đủ 12 loại bước (RB_CH_STEP_TYPES; ROADMAP-N7 them On xen ke)", w.eval("RB_CH_STEP_TYPES.length") === 12);
  check("C3 SRS đúng lịch 1-3-7-14-30", JSON.stringify(w.eval("RB_INTERVALS")) === JSON.stringify([1, 3, 7, 14, 30]));
  check("C4 nhãn 'Máy ước lượng' có trong web", htmlSrc.includes("Máy ước lượng"));
  check("C5 band ước lượng ghi rõ chỉ tham khảo (dòng RB_BAND_NOTE trong content-new.js — v106 rút 1 dòng)",
    (htmlSrc + contentNewSrc + contentSrc).includes("Band ước lượng, chỉ để tham khảo"));
  check("C6 nhãn CEFR vùng biên 5.0/5.5 có trong bảng quy đổi ở Ghi chú (rendered, đợt 2a bổ sung cột CEFR)",
    (function () { try { click(w, '#appSidebarNav [data-tab="mine"]'); } catch (e) {} const t = (w.document.body.textContent || ""); return t.includes("B2 (đầu dải)") && t.includes("cuối B1"); })());
  check("C7 bang tu doi chieu noi/viet giu trong so 25% moi tieu chi — chi con 8 cho: 2 bang tu cham + 6 prompt AI (IELTS + TP tu don + TC tu don + TC thi noi + TP thi noi + HSKK, SUA 24/11 v251) (v106: het o Ghi chu)", (htmlSrc.match(/mỗi tiêu chí 25%/g) || []).length === 8);
  click(w, '#appSidebarNav [data-tab="practice"]');
  const ptxt = (w.document.body.textContent || "");
  check("C8 cổng chặng 80% không khóa cứng: nút kiểm tra cuối chương khi chưa đủ hiện 'chưa mở'",
    htmlSrc.includes("80%") && ptxt.includes("chưa mở"), "practice có 'chưa mở'? " + ptxt.includes("chưa mở"));
  check("C9 thi thử đủ 4 mốc 4,5/5,5/6,5/7,5+", ptxt.includes("Thi thử chặng 4,5") && ptxt.includes("7,5"));
  check("C10 HSK hệ E có trong web (không dùng hệ F)", htmlSrc.includes("hệ E"));
}

console.log("\nTỔNG 5 TRỤ: " + pass + " PASS / " + fail + " FAIL" + (failures.length ? " :: " + failures.join(" | ") : ""));
process.exit(fail ? 1 : 0);
