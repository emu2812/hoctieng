/* Probe "Bổ sung nội dung" v73: form nhập từ tay trong Của tôi.
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_supplement_v73.js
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

const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
let evalOk = true, evalErr = "";
try { w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n" + g71Src.join("\n")); }
catch (e) { evalOk = false; evalErr = e.message; }
check("app + 4 file g71 nạp được (eval sạch)", evalOk, evalErr);
if (!evalOk) { console.log("TONG: " + pass + " PASS, " + fail + " FAIL"); process.exit(1); }

try { const g = w.document.querySelector("#landGuest"); if (g) g.click(); const e2 = w.document.querySelector("#landEn"); if (e2) e2.click(); } catch (e) {}
w.eval("state.track = 'en'; state.trackChosen = true; saveState();");

check("sw.js đã bump v77 (SUA 05/11 lat cat Rong Lua v77); SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.includes("ielts-cache-v359"));

/* ---- Vào trang Của tôi ---- */
ev(w, "go('mineSettings')"); /* SUA 22/12 v313 GD3 (muc 2): form Bo sung doi sang man Cai dat. */
check("trang Của tôi có mục Bổ sung nội dung", !!q(w, "#mineGrpSupplement"));
ev(w, "(function(){var d=document.getElementById('mineGrpSupplement'); if(d){d.open=true; d.dispatchEvent(new Event('toggle'));}})(); /* v170 V8: mo details Noi dung cua ban de nap than form */");
const FORM_IDS = ["myFTrack", "myFSetFilter", "myFSet", "myFW", "myFVi", "myFIpa", "myFPinyin", "myFR", "myFCol", "myFEx", "myFSen", "myFSenVi", "myFPos", "myFTip", "myFNote", "myFSave", "myFMsg"]; // v103 P2.9: them myFR (phien am Latin TP) + myFCol (cum tu) — truong chuan P0.3
check("form đủ đúng các trường đã chốt (không thừa không thiếu)",
  FORM_IDS.every(function (id) { return !!q(w, "#" + id); }),
  "thiếu: " + FORM_IDS.filter(function (id) { return !q(w, "#" + id); }).join(","));
const FORBIDDEN_IDS = ["myFImage", "myFSynonym", "myFAntonym", "myFSnd", "myFWhyText", "myFExv", "myFOk"]; // v103 P2.9: myFCol la truong chuan (cum), khong con cam
check("form KHÔNG có ô nhập hình/đồng-trái nghĩa/trường nội bộ",
  FORBIDDEN_IDS.every(function (id) { return !q(w, "#" + id); }),
  "thừa: " + FORBIDDEN_IDS.filter(function (id) { return !!q(w, "#" + id); }).join(","));

/* ---- Bắt buộc: từ + nghĩa + bộ ---- */
const n0 = ev(w, "(state.myWords || []).length");
setVal(w, "#myFW", ""); setVal(w, "#myFVi", "");
q(w, "#myFSave").click();
check("thiếu từ/nghĩa thì không lưu + báo lỗi",
  ev(w, "(state.myWords || []).length") === n0 && (q(w, "#myFMsg").textContent || "").length > 0,
  "myWords=" + ev(w, "(state.myWords || []).length") + " msg=" + q(w, "#myFMsg").textContent);

/* ---- Lưu từ hợp lệ ---- */
const setSel = q(w, "#myFSet");
check("ô chọn bộ có option (kho EN)", setSel && setSel.options.length > 10, "options=" + (setSel ? setSel.options.length : 0));
setVal(w, "#myFSet", "0");
setVal(w, "#myFW", "testwordzz"); setVal(w, "#myFVi", "nghĩa thử");
setVal(w, "#myFIpa", "/test/"); setVal(w, "#myFEx", "giải thích thử");
setVal(w, "#myFSen", "This is a test sentence."); setVal(w, "#myFSenVi", "Đây là câu thử.");
setVal(w, "#myFPos", "danh từ"); setVal(w, "#myFTip", "mẹo thử"); setVal(w, "#myFNote", "ghi chú thử");
q(w, "#myFSave").click();
const saved = ev(w, "(state.myWords || []).slice(-1)[0]");
check("lưu được từ hợp lệ", !!saved && saved.w === "testwordzz" && saved.vi === "nghĩa thử" && saved.setIdx === 0 && saved.bank === "en",
  JSON.stringify(saved));
const FORBIDDEN_KEYS = ["snd", "whyText", "exv", "ok", "image", "synonym", "antonym"]; // v103 P2.9: col la truong chuan (cum), khong con cam
check("từ đã lưu KHÔNG mang trường nội bộ/hình/đồng nghĩa",
  !!saved && FORBIDDEN_KEYS.every(function (k) { return !(k in saved); }),
  "keys=" + (saved ? Object.keys(saved).join(",") : "none"));

/* ---- Trùng từ: báo + không ghi đè ---- */
const n1 = ev(w, "(state.myWords || []).length");
setVal(w, "#myFW", "TestWordZZ"); setVal(w, "#myFVi", "nghĩa khác");
setVal(w, "#myFIpa", "/test/"); // v103 P2.9: EN can IPA — dien de toi duoc check trung
q(w, "#myFSave").click();
check("trùng từ (kể cả khác hoa/thường) thì báo + không ghi đè",
  ev(w, "(state.myWords || []).length") === n1 && (q(w, "#myFMsg").textContent || "").indexOf("đã có") >= 0,
  "myWords=" + ev(w, "(state.myWords || []).length") + " msg=" + q(w, "#myFMsg").textContent);

/* ---- Tiếng Trung bắt buộc pinyin ---- */
const trZh = q(w, "#myFTrack");
trZh.value = "zh"; if (typeof trZh.onchange === "function") trZh.onchange();
setVal(w, "#myFSet", "0");
setVal(w, "#myFW", "测试词zz"); setVal(w, "#myFVi", "từ thử tiếng Trung"); setVal(w, "#myFPinyin", "");
q(w, "#myFSave").click();
check("tiếng Trung thiếu pinyin thì không lưu + báo lỗi",
  ev(w, "(state.myWords || []).length") === n1 && (q(w, "#myFMsg").textContent || "").indexOf("pinyin") >= 0,
  "myWords=" + ev(w, "(state.myWords || []).length") + " msg=" + q(w, "#myFMsg").textContent);
setVal(w, "#myFPinyin", "cèshìcí");
q(w, "#myFSave").click();
const savedZh = ev(w, "(state.myWords || []).slice(-1)[0]");
check("tiếng Trung đủ pinyin thì lưu được", !!savedZh && savedZh.w === "测试词zz" && savedZh.bank === "zh",
  JSON.stringify(savedZh));

/* ---- esc(): ký tự đặc biệt không phá hiển thị ---- */
const trEn = q(w, "#myFTrack");
trEn.value = "en"; if (typeof trEn.onchange === "function") trEn.onchange();
setVal(w, "#myFSet", "0");
setVal(w, "#myFW", "<b>XSS</b>zz"); setVal(w, "#myFVi", "nghĩa <i>nghiêng</i>");
setVal(w, "#myFIpa", "/test/"); // v103 P2.9: EN can IPA — dien de tu duoc luu roi moi kiem esc()
setVal(w, "#myFPinyin", "");
q(w, "#myFSave").click();
const mineHTML = q(w, "#mineGrpSupplement") ? q(w, "#mineGrpSupplement").innerHTML : "";
check("ký tự đặc biệt được thoát khi hiển thị (không còn thẻ HTML thật)",
  mineHTML.indexOf("&lt;b&gt;") >= 0 && mineHTML.indexOf("<b>XSS</b>") < 0,
  "có &lt;b&gt;=" + (mineHTML.indexOf("&lt;b&gt;") >= 0));

/* ---- Nhãn cá nhân + chèn vào bộ ---- */
check("danh sách từ có nhãn Cá nhân", mineHTML.indexOf("Cá nhân") >= 0);
const injected = ev(w, "myWordBanks().filter(function(b){return b.key==='en';})[0].sets[0].cards.filter(function(c){return c.personal;})");
check("từ cá nhân đã chèn vào cuối bộ EN (luồng flashcard thấy được)",
  Array.isArray(injected) && injected.some(function (c) { return c.w === "testwordzz"; }),
  "personal trong bộ 0=" + (Array.isArray(injected) ? injected.length : "n/a"));
const injZh = ev(w, "myWordBanks().filter(function(b){return b.key==='zh';})[0].sets[0].cards.filter(function(c){return c.personal;})");
check("từ cá nhân tiếng Trung đã chèn vào bộ HSK",
  Array.isArray(injZh) && injZh.some(function (c) { return c.han === "测试词zz"; }),
  "personal trong zh bộ 0=" + (Array.isArray(injZh) ? injZh.length : "n/a"));

/* ---- Luồng ôn tập/SRS: dueCards thấy thẻ cá nhân đến hạn ---- */
const enPos = ev(w, "myWordBanks().filter(function(b){return b.key==='en';})[0].sets[0].cards.findIndex(function(c){return c.w === 'testwordzz';})");
ev(w, "state.cards['s0:" + enPos + "'] = {box: 1, due: todayStr()}; saveState();");
const due = ev(w, "dueCards().filter(function(it){return it.card && it.card.personal;})");
check("thẻ cá nhân đến hạn vào được hàng đợi ôn tập (dueCards)",
  Array.isArray(due) && due.some(function (it) { return it.card.w === "testwordzz"; }),
  "due personal=" + (Array.isArray(due) ? due.length : "n/a"));

/* ---- Gộp khách → tài khoản: từ hai phía đều chèn vào bộ ---- */
ev(w, "var mm = mergeGuestIntoAccount({myWords:[{id:'myg1',bank:'en',setIdx:0,w:'guestwordzz',vi:'nghĩa khách',createdAt:1}]}, {myWords:[{id:'mya1',bank:'en',setIdx:0,w:'accwordzz',vi:'nghĩa tài khoản',createdAt:2}]}); state.myWords = mm.state.myWords; injectMyWords();");
const mergedInj = ev(w, "myWordBanks().filter(function(b){return b.key==='en';})[0].sets[0].cards.filter(function(c){return c.personal && (c.w === 'guestwordzz' || c.w === 'accwordzz');})");
check("gộp khách + tài khoản (union theo id) rồi chèn: cả 2 từ đều vào bộ",
  Array.isArray(mergedInj) && mergedInj.length === 2,
  "merged personal=" + (Array.isArray(mergedInj) ? mergedInj.map(function (c) { return c.w; }).join(',') : 'n/a'));

/* ---- V72 + game không vỡ ---- */
check("khung v72 còn nguyên (sidebar + topbar)", !!q(w, "#appSidebar.home-sidebar") && !!q(w, ".app-topbar"));
const tabs = qa(w, "#appSidebarNav .home-navbtn").map(function (t) { return t.dataset.tab; });
check("top tab vẫn đúng 8 tab học (v113 G1: Tro choi kind tab + them tab Huong dan; SUA v267: thu tu Bui chot 20:24 27/11; SUA v304 S1: bo tab Lo trinh ca nhan)", tabs.join(",") === "home,roadmap,practice,review,native,games,mine,guide", tabs.join(","));

console.log("TONG BO SUNG NOI DUNG v73: " + pass + " PASS, " + fail + " FAIL");
process.exit(fail ? 1 : 0);