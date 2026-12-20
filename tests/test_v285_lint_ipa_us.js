// v285-082(b): lint — cấm ký tự IPA riêng giọng Mỹ (oʊ, ɚ, ɝ) trong trường ipa (track giọng Anh en-GB).
// Lưu ý: chuỗi oʊ còn xuất hiện HỢP LỆ trong trường err (cảnh báo "không đọc theo giọng Mỹ",
// vd "không phải /oʊktoʊ/") — test này CHỈ quét giá trị trường "ipa", không quét toàn file.
// Đã xác minh 06/12: 0/13.865 trường ipa chứa các ký tự này (EN worker v285).
// SUA 07/12 v286: GIỚI HẠN QUÉT VỀ EN — TC là track Mỹ (Mỹ hóa IPA TC theo T1 §3.5) nên ipa
// TC chứa oʊ/ɚ/ɝ là ĐÚNG chủ ý (1.576 trường trong content-new.js lúc đo); test này che
// (mask) 20 mảng TC_VOCAB* trước khi quét, chỉ kiểm ipa EN còn lại (9.616 trường, 0 lỗi).
// Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v285_lint_ipa_us.js
//   tại ~/workspace/ielts-rebuild/ (không cần jsdom — chỉ quét text).
const fs = require("fs");
const DIR = "/home/hatch/workspace/ielts-rebuild";
let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra === undefined ? "" : extra); } else { console.log("PASS:", name); } }
const usPat = /oʊ|ɚ|ɝ/;
let grandTotal = 0, grandBad = 0, grandMasked = 0;
// Che các literal TC_VOCAB* (track Mỹ) để chỉ quét ipa EN còn lại.
// SUA 11/12 v293: che them PH_WORDS_TC (bo tu phat am TC giong My, 344 truong ipa,
// 36 truong chua oʊ/ɚ/ɝ dung chu y; PH_WORDS_EN 382 truong 0 loi da do rieng).
function maskTcVocab(src) {
  function extractEnd(startIdx) {
    let i = startIdx, depth = 0, inStr = null, esc = false;
    for (; i < src.length; i++) {
      const ch = src[i];
      if (inStr) { if (esc) esc = false; else if (ch === "\\") esc = true; else if (ch === inStr) inStr = null; continue; }
      if (ch === '"' || ch === "'") { inStr = ch; continue; }
      if (ch === "[" || ch === "{") depth++;
      else if (ch === "]" || ch === "}") { depth--; if (depth === 0) return i + 1; }
    }
    return -1;
  }
  const arr = src.split("");
  let maskedFields = 0;
  for (const m of src.matchAll(/var (TC_VOCAB[A-Z0-9_]*|PH_WORDS_TC)\s*=\s*[\[{]/g)) {
    const end = extractEnd(m.index + m[0].length - 1);
    if (end > 0) {
      for (let i = m.index + m[0].length - 1; i < end; i++) arr[i] = " ";
      maskedFields++;
    }
  }
  return { text: arr.join(""), maskedArrays: maskedFields };
}
["content-new.js", "content.js"].forEach(function (f) {
  const src = fs.readFileSync(DIR + "/" + f, "utf8");
  const masked = maskTcVocab(src);
  const vals = Array.from(masked.text.matchAll(/"ipa"\s*:\s*"([^"]*)"/g)).map(function (m) { return m[1]; });
  const maskedVals = Array.from(src.matchAll(/"ipa"\s*:\s*"([^"]*)"/g)).length - vals.length;
  const bad = vals.filter(function (v) { return usPat.test(v); });
  grandTotal += vals.length; grandBad += bad.length; grandMasked += maskedVals;
  check("b-" + f + ": 0 trường ipa EN chứa oʊ/ɚ/ɝ (" + vals.length + " trường EN, " + maskedVals + " trường TC đã che)", bad.length === 0, JSON.stringify(bad.slice(0, 3)));
});
check("b-tổng: đã quét " + grandTotal + " trường ipa EN, 0 lỗi (" + grandMasked + " trường TC đã che) (SUA 07/12 v286: gioi han quet ve EN)", grandTotal > 9000 && grandBad === 0, "bad=" + grandBad);
console.log("TOTAL " + total + " FAIL " + fails);
process.exit(fails ? 1 : 0);
