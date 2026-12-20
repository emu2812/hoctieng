// v285-082(c): lint — mỗi phần mock phải chứa từ khóa dạng bài chính thức của nó.
// Các cặp (màn mock → từ khóa) đã đối chiếu với đề thật trước khi ghi:
//   HSK6 Viết = 缩写 (tóm tắt ~1000 chữ → ~400 chữ, không quan điểm cá nhân);
//   HSK5 Viết = 连词成句 (đề thật: sắp xếp từ thành câu, tự viết câu);
//   TOPIK II IBT Viết = dạng 51 + 53 + 54 (IBT bỏ dạng 52);
//   IELTS Task 1 = biểu đồ hỗn hợp (Mixed charts — 2 bài cột+đường + 1 bài tròn+bảng, v285-014);
//   TOEIC Part 2 = 3 lựa chọn (đề thật Part 2 chỉ có 3 phương án trả lời, ETS).
// Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v285_lint_mock_keywords.js
//   tại ~/workspace/ielts-rebuild/ (không cần jsdom — chỉ quét text).
const fs = require("fs");
const DIR = "/home/hatch/workspace/ielts-rebuild";
let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra === undefined ? "" : extra); } else { console.log("PASS:", name); } }
const ix = fs.readFileSync(DIR + "/index.html", "utf8");
const cj = fs.readFileSync(DIR + "/content.js", "utf8");
function windowAfter(hay, anchor, len) { const i = hay.indexOf(anchor); if (i < 0) return null; return hay.slice(i, i + len); }
let w;
w = windowAfter(ix, "✓ Đủ 101 câu", 1500);
check("c1 HSK6 Viết chứa '缩写'", w !== null && w.indexOf("缩写") >= 0, w ? w.slice(0, 100) : "không thấy anchor '✓ Đủ 101 câu'");
w = windowAfter(ix, "✓ Đủ 100 câu", 1500);
check("c2 HSK5 Viết chứa '连词成句'", w !== null && w.indexOf("连词成句") >= 0, w ? w.slice(0, 100) : "không thấy anchor '✓ Đủ 100 câu'");
w = windowAfter(ix, "Thi thử TOPIK II (IBT) · 63 nhiệm vụ", 3000);
check("c3 TOPIK II IBT Viết chứa 'dạng 51 + 53 + 54'", w !== null && w.indexOf("dạng 51 + 53 + 54") >= 0, w ? w.slice(0, 100) : "không thấy anchor IBT2");
check("c4 IELTS Task 1 có bài Mixed (biểu đồ hỗn hợp tròn và bảng)", cj.indexOf("Biểu đồ hỗn hợp tròn và bảng: nguồn điện và mức tiêu thụ điện") >= 0);
check("c5 TOEIC Part 2 ghi '3 lựa chọn'", ix.indexOf("trả lời 1 câu (3 lựa chọn)") >= 0);
const ibtLabel = ix.match(/mô phỏng TOPIK IBT/g) || [];
check("c6 mock IBT ghi rõ 'mô phỏng TOPIK IBT' (2 màn intro IBT1/IBT2)", ibtLabel.length === 2, "tìm thấy " + ibtLabel.length);
console.log("TOTAL " + total + " FAIL " + fails);
process.exit(fails ? 1 : 0);
