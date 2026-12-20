// v285-082(a): lint — cấm mẫu nhãn đỗ "Đỗ ≥"/"Đỗ (" trong nội dung ZH.
// "Đỗ" còn xuất hiện hợp lệ ở Đỗ Phủ/đỗ xe nên CHỈ cấm mẫu nhãn đỗ, không cấm cả từ.
// Ngoại lệ duy nhất: template động zhMockScaled trong index.html — chỉ render cho HSK 1–4
// (cấp có ngưỡng đỗ chính thức 120/200 và 180/300); HSK 5–6 dùng passNote riêng, không có "Đỗ"
// (CTI bãi bỏ ngưỡng đỗ cố định cho HSK 5–6 từ 02/2013; v285-007).
// Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v285_lint_do_label.js
//   tại ~/workspace/ielts-rebuild/ (không cần jsdom — chỉ quét text).
const fs = require("fs");
const DIR = "/home/hatch/workspace/ielts-rebuild";
let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra === undefined ? "" : extra); } else { console.log("PASS:", name); } }
const cn = fs.readFileSync(DIR + "/content-new.js", "utf8");
const cj = fs.readFileSync(DIR + "/content.js", "utf8");
const ix = fs.readFileSync(DIR + "/index.html", "utf8");
const patG = /Đỗ\s*\(?\s*≥/g;
const pat1 = /Đỗ\s*\(?\s*≥/;
const cnHits = cn.match(patG) || [];
const cjHits = cj.match(patG) || [];
check("a1 content-new.js: 0 mẫu nhãn đỗ 'Đỗ ≥'/'Đỗ ('", cnHits.length === 0, JSON.stringify(cnHits.slice(0, 3)));
check("a2 content.js: 0 mẫu nhãn đỗ 'Đỗ ≥'/'Đỗ ('", cjHits.length === 0, JSON.stringify(cjHits.slice(0, 3)));
const ixHits = ix.match(patG) || [];
check("a3 index.html: đúng 1 mẫu nhãn đỗ (template zhMockScaled HSK 1–4)", ixHits.length === 1, JSON.stringify(ixHits));
const ixLine = ix.split("\n").find(function (l) { return pat1.test(l); });
check("a4 mẫu duy nhất đó nằm trong passNote của zhMockScaled", !!ixLine && ixLine.indexOf("passNote") >= 0, ixLine ? ixLine.slice(0, 140) : "không tìm thấy dòng");
check("a5 'Đỗ' hợp lệ vẫn còn (Đỗ Phủ/đỗ xe — không cấm cả từ)", /Đỗ Phủ|đỗ xe/.test(cn + cj + ix));
console.log("TOTAL " + total + " FAIL " + fails);
process.exit(fails ? 1 : 0);
