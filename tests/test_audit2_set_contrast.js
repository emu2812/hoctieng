/* AUDIT2 — LỖI THẬT §3 "tương phản chữ >= 4,5:1" (TRỪ .btn-primary đã chốt).
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_audit2_set_contrast.js
   (Test này không cần jsdom: đọc CSS trong index.html và tính tỷ lệ WCAG.)
   Bằng chứng: index.html dòng CSS .ai-good/.ai-mid/.ai-bad và
   .path-node.done .pn-st đều dùng màu sáng trên nền trắng/giấy:
     .ai-good #1E9E6A trên trắng = 3,41:1 (chữ "Đạt", chú thích "Xanh — …")
     .ai-mid  #B7791F trên trắng = 3,64:1 (chữ "Vàng — gần giống")
     .ai-bad  #D9534F trên trắng = 3,96:1 (chữ "Chưa đạt", "Đỏ — …")
     .pn-st đã xong #1E9E6A trên trắng/giấy = 3,41/3,3x:1 ("Đã xong")
   Hành vi đúng: mọi chữ trên (không thuộc ngoại lệ .btn-primary) phải
   đạt >= 4,5:1 trên cả nền trắng (#FFFFFF) và nền giấy (#FFFBF2).
   Đối chứng ngoại lệ: .btn-primary (chữ #1F2430 trên cam #FF6B4A = 5,51:1)
   vẫn đạt và KHÔNG bị test này chạm tới. */
const fs = require("fs");
const htmlSrc = fs.readFileSync("/home/hatch/workspace/ielts-rebuild/index.html", "utf8");
const styleText = (htmlSrc.match(/<style>([\s\S]*?)<\/style>/) || ["", ""])[1];
function lum(hex) {
  const c = hex.match(/\w\w/g).map((x) => parseInt(x, 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
function ratio(a, b) {
  const l1 = lum(a), l2 = lum(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}
function cssColor(sel) {
  const m = styleText.match(new RegExp(sel.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\{([^}]*)\\}"));
  if (!m) return null;
  const cm = m[1].match(/color:\s*(#[0-9A-Fa-f]{6}|var\(--[\w-]+\))/);
  if (!cm) return null;
  if (cm[1].startsWith("var(")) {
    const vn = cm[1].slice(4, -1);
    const vm = styleText.match(new RegExp(vn.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\s*:\\s*(#[0-9A-Fa-f]{6})"));
    return vm ? vm[1].toUpperCase() : null;
  }
  return cm[1].toUpperCase();
}
let pass = 0, fail = 0;
function check(name, cond, extra) {
  if (cond) { pass++; console.log("PASS " + name); }
  else { fail++; console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}
const cases = [
  [".ai-good", cssColor(".ai-good")],
  [".ai-mid", cssColor(".ai-mid")],
  [".ai-bad", cssColor(".ai-bad")],
  [".path-node.done .pn-st", cssColor(".path-node.done .pn-st")],
];
cases.forEach(([sel, col]) => {
  const rw = col ? ratio(col, "#FFFFFF").toFixed(2) : "?";
  const rp = col ? ratio(col, "#FFFBF2").toFixed(2) : "?";
  check("TUONGPHAN " + sel + " (" + col + ") >= 4,5:1 trên trắng và giấy",
    !!col && ratio(col, "#FFFFFF") >= 4.5 && ratio(col, "#FFFBF2") >= 4.5,
    "trắng=" + rw + " giấy=" + rp);
});
// Đối chứng: ngoại lệ .btn-primary vẫn đạt, và chữ phụ .mut vẫn đạt.
check("DOICHUNG .btn-primary (ngoại lệ chốt) vẫn >= 4,5:1",
  ratio("#1F2430", "#FF6B4A") >= 4.5, "ratio=" + ratio("#1F2430", "#FF6B4A").toFixed(2));
check("DOICHUNG .mut trên giấy vẫn >= 4,5:1",
  ratio("#57534A", "#FFFBF2") >= 4.5, "ratio=" + ratio("#57534A", "#FFFBF2").toFixed(2));
console.log("\nTỔNG CONTRAST: " + pass + " PASS, " + fail + " FAIL");
process.exit(fail ? 1 : 0);
