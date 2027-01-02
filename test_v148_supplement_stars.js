/* Probe v148 S11: form "Nội dung của bạn" — chỉ ô phiên âm của track đang học mới gắn (*).
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v148_supplement_stars.js
   Đường người dùng thật: khách → chọn track → tab Của tôi → form "Nội dung của bạn".
   Không đẩy live. */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const g71Src = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js"]
  .map(function (f) { return fs.readFileSync(BASE + "/ielts-rebuild/" + f, "utf8"); });
const swSrc = fs.readFileSync(BASE + "/ielts-rebuild/sw.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);

let pass = 0, fail = 0;
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS " + name); }
  else { fail++; console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}
function q(w, sel) { return w.document.querySelector(sel); }
function qa(w, sel) { return [...w.document.querySelectorAll(sel)]; }
function ev(w, expr) { return w.eval(expr); }
function setVal(w, sel, v) { const el = q(w, sel); if (el) el.value = v; return !!el; }
function starText(w, id) { const el = q(w, "#" + id); return el ? (el.textContent || "").trim() : null; }
function labelText(w, inputId) { const el = q(w, "#" + inputId); return el && el.closest("label") ? el.closest("label").textContent : ""; }
function starOf(w, inputId, starId) {
  // đúng 1 trạng thái: nhãn của ô input chứa đúng dấu sao tương ứng, không chứa dấu còn lại
  const lab = labelText(w, inputId), st = starText(w, starId);
  return { star: st, inLabel: lab.indexOf(st) >= 0 };
}
function expectStars(w, want) {
  // want: {ipa: "(*)"|"(không bắt buộc)", pinyin: ..., r: ...}
  const a = starOf(w, "myFIpa", "myFIpaStar");
  const b = starOf(w, "myFPinyin", "myFPinyinStar");
  const c = starOf(w, "myFR", "myFRStar");
  return a.star === want.ipa && a.inLabel && b.star === want.pinyin && b.inLabel && c.star === want.r && c.inLabel;
}
function fireChange(w, sel) {
  const el = q(w, sel); if (!el) return false;
  el.dispatchEvent(new w.Event("change", { bubbles: true })); return true;
}
function switchTrack(w, t) {
  const b = w.document.querySelector('[data-track-switch="' + t + '"]');
  if (!b) return false; b.click(); return true;
}

const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
let evalOk = true, evalErr = "";
try { w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n" + g71Src.join("\n")); }
catch (e) { evalOk = false; evalErr = e.message; }
check("app + 4 file g71 nạp được (eval sạch)", evalOk, evalErr);
if (!evalOk) { console.log("TONG V148 SUPPLEMENT STARS: " + pass + " PASS, " + fail + " FAIL / " + (pass + fail)); process.exit(1); }

try { const g = w.document.querySelector("#landGuest"); if (g) g.click(); const e2 = w.document.querySelector("#landEn"); if (e2) e2.click(); } catch (e) {}
w.eval("state.track = 'en'; state.trackChosen = true; saveState();");

/* ---- A. Chuỗi tĩnh: helper + span + wiring + cache ---- */
check("A1 code có helper phStar + 3 span id + updatePhonStars",
  htmlSrc.indexOf("phStar") >= 0 && htmlSrc.indexOf("myFIpaStar") >= 0 && htmlSrc.indexOf("myFPinyinStar") >= 0
  && htmlSrc.indexOf("myFRStar") >= 0 && htmlSrc.indexOf("updatePhonStars") >= 0,
  "thiếu chuỗi");
check("A2 nhãn cũ 3 ô đều (*) không còn trong code",
  htmlSrc.indexOf('IPA (tiếng Anh / TOEIC) (*):') < 0 && htmlSrc.indexOf('Pinyin + thanh điệu (tiếng Trung) (*):') < 0
  && htmlSrc.indexOf('Phiên âm Latin (tiếng Hàn) (*):') < 0);
check("A3 sw.js đã bump cache v148; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.indexOf("ielts-cache-v359") >= 0);

/* ---- B. Track EN (mặc định): chỉ IPA có (*) ---- */
ev(w, "go('mineSettings')"); /* SUA 22/12 v313 GD3 (muc 2): form Bo sung doi sang man Cai dat. */
check("B1 form 'Nội dung của bạn' hiện", !!q(w, "#mineGrpSupplement"));
ev(w, "(function(){var d=document.getElementById('mineGrpSupplement'); if(d){d.open=true; d.dispatchEvent(new Event('toggle'));}})(); /* v170 V8: mo details Noi dung cua ban de nap than form */");
check("B2 EN: IPA (*) + Pinyin/R không bắt buộc (cả span lẫn nhãn)",
  expectStars(w, { ipa: "(*)", pinyin: "(không bắt buộc)", r: "(không bắt buộc)" }),
  "ipa=" + starText(w, "myFIpaStar") + " py=" + starText(w, "myFPinyinStar") + " r=" + starText(w, "myFRStar"));
check("B3 số input trong form vẫn đủ như cũ (>= 13, đúng check kd J-supplement-13plus)",
  qa(w, "#mineGrpSupplement input, #mineGrpSupplement select, #mineGrpSupplement textarea").length >= 13,
  "inputs=" + qa(w, "#mineGrpSupplement input, #mineGrpSupplement select, #mineGrpSupplement textarea").length);
check("B4 3 ô phiên âm vẫn đủ trong DOM (không xóa/ẩn ô nào)",
  !!q(w, "#myFIpa") && !!q(w, "#myFPinyin") && !!q(w, "#myFR"));

/* ---- C. Đổi track NGAY TRONG FORM (#myFTrack): sao chạy theo ---- */
setVal(w, "#myFTrack", "zh"); fireChange(w, "#myFTrack");
check("C1 đổi #myFTrack sang zh: chỉ Pinyin (*)",
  expectStars(w, { ipa: "(không bắt buộc)", pinyin: "(*)", r: "(không bắt buộc)" }),
  "ipa=" + starText(w, "myFIpaStar") + " py=" + starText(w, "myFPinyinStar") + " r=" + starText(w, "myFRStar"));
setVal(w, "#myFTrack", "tp"); fireChange(w, "#myFTrack");
check("C2 đổi #myFTrack sang tp: chỉ phiên âm Latin (*)",
  expectStars(w, { ipa: "(không bắt buộc)", pinyin: "(không bắt buộc)", r: "(*)" }),
  "ipa=" + starText(w, "myFIpaStar") + " py=" + starText(w, "myFPinyinStar") + " r=" + starText(w, "myFRStar"));
setVal(w, "#myFTrack", "tc"); fireChange(w, "#myFTrack");
check("C3 đổi #myFTrack sang tc: IPA (*) (TC dùng IPA như EN)",
  expectStars(w, { ipa: "(*)", pinyin: "(không bắt buộc)", r: "(không bắt buộc)" }),
  "ipa=" + starText(w, "myFIpaStar") + " py=" + starText(w, "myFPinyinStar") + " r=" + starText(w, "myFRStar"));
setVal(w, "#myFTrack", "en"); fireChange(w, "#myFTrack");
check("C4 đổi #myFTrack về en: lại chỉ IPA (*)",
  expectStars(w, { ipa: "(*)", pinyin: "(không bắt buộc)", r: "(không bắt buộc)" }));

/* ---- D. Đổi track TOÀN CỤC (nút chuyển track): form render lại đúng sao ---- */
check("D1 chuyển track toàn cục sang zh", switchTrack(w, "zh"));
ev(w, "go('mineSettings')"); /* SUA 22/12 v313 GD3 (muc 2): form Bo sung doi sang man Cai dat. */
ev(w, "(function(){var d=document.getElementById('mineGrpSupplement'); if(d){d.open=true; d.dispatchEvent(new Event('toggle'));}})(); /* v170 V8: mo details Noi dung cua ban de nap than form */");
check("D2 track zh toàn cục: chỉ Pinyin (*)",
  expectStars(w, { ipa: "(không bắt buộc)", pinyin: "(*)", r: "(không bắt buộc)" }),
  "ipa=" + starText(w, "myFIpaStar") + " py=" + starText(w, "myFPinyinStar") + " r=" + starText(w, "myFRStar"));
check("D3 chuyển track toàn cục sang tp", switchTrack(w, "tp"));
ev(w, "go('mineSettings')"); /* SUA 22/12 v313 GD3 (muc 2): form Bo sung doi sang man Cai dat. */
ev(w, "(function(){var d=document.getElementById('mineGrpSupplement'); if(d){d.open=true; d.dispatchEvent(new Event('toggle'));}})(); /* v170 V8: mo details Noi dung cua ban de nap than form */");
check("D4 track tp toàn cục: chỉ phiên âm Latin (*)",
  expectStars(w, { ipa: "(không bắt buộc)", pinyin: "(không bắt buộc)", r: "(*)" }));
check("D5 chuyển track toàn cục sang tc", switchTrack(w, "tc"));
ev(w, "go('mineSettings')"); /* SUA 22/12 v313 GD3 (muc 2): form Bo sung doi sang man Cai dat. */
ev(w, "(function(){var d=document.getElementById('mineGrpSupplement'); if(d){d.open=true; d.dispatchEvent(new Event('toggle'));}})(); /* v170 V8: mo details Noi dung cua ban de nap than form */");
check("D6 track tc toàn cục: IPA (*)",
  expectStars(w, { ipa: "(*)", pinyin: "(không bắt buộc)", r: "(không bắt buộc)" }));
check("D7 về lại track en", switchTrack(w, "en"));
ev(w, "go('mineSettings')"); /* SUA 22/12 v313 GD3 (muc 2): form Bo sung doi sang man Cai dat. */
ev(w, "(function(){var d=document.getElementById('mineGrpSupplement'); if(d){d.open=true; d.dispatchEvent(new Event('toggle'));}})(); /* v170 V8: mo details Noi dung cua ban de nap than form */");
check("D8 track en toàn cục: chỉ IPA (*)",
  expectStars(w, { ipa: "(*)", pinyin: "(không bắt buộc)", r: "(không bắt buộc)" }));

/* ---- E. Validation vẫn chỉ bắt đúng 1 ô theo track ---- */
function fillBase(w, word, vi) {
  setVal(w, "#myFSet", "0");
  setVal(w, "#myFW", word); setVal(w, "#myFVi", vi);
  setVal(w, "#myFIpa", ""); setVal(w, "#myFPinyin", ""); setVal(w, "#myFR", "");
}
function saveClick(w) { q(w, "#myFSave").click(); }
function myWordCount(w) { return ev(w, "(state.myWords || []).length"); }
// E1: EN thiếu IPA -> không lưu + báo lỗi nhắc IPA
fillBase(w, "supp148en", "nghĩa thử en");
saveClick(w);
check("E1 EN thiếu IPA: không lưu + báo lỗi nhắc IPA",
  myWordCount(w) === 0 && (q(w, "#myFMsg").textContent || "").indexOf("IPA") >= 0,
  "myWords=" + myWordCount(w) + " msg=" + q(w, "#myFMsg").textContent);
// E2: EN đủ IPA, bỏ trống 2 ô kia -> lưu được (2 ô kia thật sự không bắt buộc)
setVal(w, "#myFIpa", "/test/");
saveClick(w);
check("E2 EN đủ IPA, trống Pinyin + Latin: lưu được",
  myWordCount(w) === 1, "myWords=" + myWordCount(w));
// E3: ZH thiếu pinyin -> không lưu + báo lỗi nhắc pinyin
setVal(w, "#myFTrack", "zh"); fireChange(w, "#myFTrack");
fillBase(w, "supp148zh", "nghĩa thử zh");
saveClick(w);
check("E3 ZH thiếu pinyin: không lưu + báo lỗi nhắc pinyin",
  myWordCount(w) === 1 && (q(w, "#myFMsg").textContent || "").indexOf("pinyin") >= 0,
  "myWords=" + myWordCount(w) + " msg=" + q(w, "#myFMsg").textContent);
// E4: ZH đủ pinyin, bỏ trống 2 ô kia -> lưu được
setVal(w, "#myFPinyin", "ceshici");
saveClick(w);
check("E4 ZH đủ pinyin, trống IPA + Latin: lưu được",
  myWordCount(w) === 2, "myWords=" + myWordCount(w));
// E5: TP thiếu phiên âm Latin -> không lưu + báo lỗi nhắc phiên âm Latin
setVal(w, "#myFTrack", "tp"); fireChange(w, "#myFTrack");
fillBase(w, "supp148tp", "nghĩa thử tp");
saveClick(w);
check("E5 TP thiếu phiên âm Latin: không lưu + báo lỗi",
  myWordCount(w) === 2 && (q(w, "#myFMsg").textContent || "").indexOf("Latin") >= 0,
  "myWords=" + myWordCount(w) + " msg=" + q(w, "#myFMsg").textContent);
// E6: TP đủ Latin, bỏ trống 2 ô kia -> lưu được
setVal(w, "#myFR", "iut");
saveClick(w);
check("E6 TP đủ Latin, trống IPA + pinyin: lưu được",
  myWordCount(w) === 3, "myWords=" + myWordCount(w));
// E7: TC thiếu IPA -> không lưu (TC dùng IPA như EN)
setVal(w, "#myFTrack", "tc"); fireChange(w, "#myFTrack");
fillBase(w, "supp148tc", "nghĩa thử tc");
saveClick(w);
check("E7 TC thiếu IPA: không lưu + báo lỗi nhắc IPA",
  myWordCount(w) === 3 && (q(w, "#myFMsg").textContent || "").indexOf("IPA") >= 0,
  "myWords=" + myWordCount(w) + " msg=" + q(w, "#myFMsg").textContent);
setVal(w, "#myFIpa", "/test/");
saveClick(w);
check("E8 TC đủ IPA, trống 2 ô kia: lưu được",
  myWordCount(w) === 4, "myWords=" + myWordCount(w));

console.log("TONG V148 SUPPLEMENT STARS: " + pass + " PASS, " + fail + " FAIL / " + (pass + fail));
process.exit(fail ? 1 : 0);