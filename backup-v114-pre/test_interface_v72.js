/* Probe giao diện v72: khung Parroto (thanh bên + thanh trên + cột giữa) +
   bản đồ đường uốn nút sao kiểu Duolingo + trang Học đầy nội dung thật.
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_interface_v72.js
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
function txt(w, sel) { const el = q(w, sel); return el ? (el.textContent || "") : ""; }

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

/* ---- Khung ứng dụng ---- */
check("khung: có thanh bên .home-sidebar + thanh trên + chân trang", !!q(w, "#appSidebar.home-sidebar") && !!q(w, ".app-topbar") && !!q(w, "#appFooter"));
const sideBtns = qa(w, ".home-sidebar .home-navbtn");
check("thanh bên có 9 mục điều hướng (v113 G1: +tab Hướng dẫn, thứ tự mới)", sideBtns.length === 9, "buttons=" + sideBtns.length);
check("thanh bên có đúng 1 mục Trò chơi", sideBtns.filter(function (b) { return b.textContent.indexOf("Trò chơi") >= 0; }).length === 1);
check("thanh bên có nút Thu gọn + thẻ hồ sơ (V75: ô tìm kiếm chỉ còn ở thanh trên)", !!q(w, "#sbCollapseBtn") && !!q(w, "#sbProfile"));
check("thanh trên có nút menu + ô tìm kiếm + nhãn track + nút Gia sư AI + Tài khoản", !!q(w, "#tbMenuBtn") && !!q(w, "#tbSearchInp") && !!q(w, "#tbTrackLabel") && !!q(w, "#tutorFloatBtn") && !!q(w, "#tbAccountBtn"));
const tabs = qa(w, ".tab").map(function (t) { return t.dataset.tab; });
check("top tab vẫn đúng 9 tab học (v113 G1: Tro choi kind tab + them tab Huong dan, thu tu moi)", tabs.join(",") === "home,roadmap,practice,review,games,native,mypath,mine,guide", tabs.join(","));

/* ---- Trang Học (tab Học) ---- */
ev(w, "go('home')");
check("thanh bên tô đậm đúng mục Học (V75: Trang chủ đổi tên thành Học)", !!q(w, ".home-sidebar .home-navbtn.on") && q(w, ".home-sidebar .home-navbtn.on").textContent.indexOf("Học") >= 0);
const homePath = q(w, "#homePath");
check("trang Học: có đường uốn .duo-path", !!homePath && !!homePath.querySelector(".duo-path"));
const homeNodes = qa(w, "#homePath .path-node");
check("trang Học: đường chương 1 có 8 nút (7 học + kiểm tra)", homeNodes.length === 8, "nodes=" + homeNodes.length);
const homeCur = q(w, "#homePath .path-node.cur");
check("trang Học: nút hiện tại có sao + linh vật rồng + 'Bạn đang ở đây'", !!homeCur && homeCur.textContent.indexOf("Bạn đang ở đây") >= 0 && !!homeCur.querySelector('svg use[href="#msc-dragon"]'));
const homeBanner = txt(w, "#homePath .unit-banner");
check("trang Học: biểu ngữ có PHẦN 1 + Chương 1 + số nấc", homeBanner.indexOf("PHẦN 1") >= 0 && homeBanner.indexOf("Chương 1") >= 0 && homeBanner.indexOf("nấc") >= 0, homeBanner.slice(0, 80));
const homeTxt = txt(w, "#app");
check("trang Học: có khối Từ mới thật", homeTxt.indexOf("Từ mới") >= 0 && qa(w, "[data-home-vocabset]").length >= 1, "vocabbtns=" + qa(w, "[data-home-vocabset]").length); /* v103 P2.10: cua vao gon — chi 1 nut "Hoc bo tu nay", khong liet ke tu */
check("trang Học: có khối Nghe hôm nay đủ 3 bài", homeTxt.indexOf("Nghe hôm nay") >= 0 && qa(w, "[data-home-dict]").length === 3, "dictbtns=" + qa(w, "[data-home-dict]").length);
check("trang Học: có khối Luyện nhanh (kiểm tra nhanh cả bộ)", homeTxt.indexOf("Luyện nhanh") >= 0 && qa(w, "[data-home-quick]").length === 1);
const tbSearch = q(w, "#tbSearchInp");
if (tbSearch) { tbSearch.value = "nghe"; tbSearch.dispatchEvent(new w.Event("input", { bubbles: true })); }
check("tìm kiếm ở thanh trên chạy ra kết quả bài học", !!q(w, "#homeSearchResults") && q(w, "#homeSearchResults").children.length > 0, "results=" + (q(w, "#homeSearchResults") ? q(w, "#homeSearchResults").children.length : "none"));

/* ---- Bản đồ ---- */
ev(w, "go('roadmap')");
const banners = qa(w, ".chapter-row .unit-banner");
check("bản đồ: 13 biểu ngữ đơn vị chương", banners.length === 13, "banners=" + banners.length);
check("bản đồ: biểu ngữ nào cũng có PHẦN", banners.length > 0 && banners.every(function (b) { return (b.textContent || "").indexOf("PHẦN") >= 0; }));
check("bản đồ: mỗi chương có nút Sổ tay chương mở sổ tay (v113: bỏ chữ HƯỚNG DẪN khỏi nhãn, nút vẫn mở sổ tay)", qa(w, "[data-gbopen]").length >= 13 && txt(w, "#app").indexOf("Sổ tay chương") >= 0, "gbopen=" + qa(w, "[data-gbopen]").length);
const det20 = q(w, '[data-ch-steps="Band 2,0"]');
if (det20) det20.open = true;
const b20rows = det20 ? det20.querySelectorAll(".path-v .step-row") : [];
const b20data = ev(w, "rbChSteps('Band 2,0').length");
check("bản đồ: chương Band 2,0 mở ra đường uốn đủ số bước thật của kho", b20rows.length === b20data, "rows=" + b20rows.length + " data=" + b20data);
const dots20 = det20 ? det20.querySelectorAll(".step-row .dot") : [];
check("bản đồ: nút bước có emoji theo loại bài (SUA 06/11 v88: doi sao ★/☆ sang emoji loai bai theo mau HSK)", dots20.length > 0 && Array.prototype.every.call(dots20, function (d) { return ["📚", "📖", "📄", "🎧", "🎤", "🗣️", "🎭", "✍️", "⌨️", "🔁"].indexOf((d.textContent || "").trim()) >= 0; }), "dots=" + dots20.length);
const allCur = qa(w, "#app .step-row.cur");
check("bản đồ: toàn trang chỉ 1 nút .cur mang 'Bạn đang ở đây'", allCur.length === 1 && allCur[0].textContent.indexOf("Bạn đang ở đây") >= 0, "cur=" + allCur.length);
const chests = qa(w, "[data-chchest]");
check("bản đồ: có rương cuối chương ở các chương có bước", chests.length >= 1 && chests.every(function (c) { return !!c.closest(".path-v"); }), "chests=" + chests.length);
if (chests.length) {
  chests[0].click();
  const toastTxt = txt(w, "#toast");
  check("bấm rương chương chưa mở báo rõ luật cổng", toastTxt.indexOf("chưa mở") >= 0 || toastTxt.indexOf("Kiểm tra cuối chương") >= 0, toastTxt.slice(0, 80));
}
check("bản đồ: có cúp cuối lộ trình + số kiểm tra đã qua", !!q(w, "#mapCupBtn") && txt(w, "#mapCupCard").indexOf("Cúp cuối lộ trình") >= 0 && txt(w, "#mapCupCard").indexOf("kiểm tra cuối chương") >= 0);

/* ---- Không phá v71 + không lấy đồ cấm ---- */
ev(w, "go('games')");
check("hub Trò chơi vẫn đủ 5 game g71 + 1 nút G0 Bắt đầu với Rồng Lửa (v113 G1)", (function () { var bs = qa(w, "[data-g71game]"); var keys = {}; bs.forEach(function (b) { keys[b.dataset.g71game] = 1; }); return bs.length === 6 && Object.keys(keys).length === 5; })(), "btns=" + qa(w, "[data-g71game]").length);
check("không còn chuỗi game cũ / trò chơi cũ", !htmlSrc.includes("game-world") && !htmlSrc.includes("viewEntertainment") && !htmlSrc.includes("entGameGrid"));
check("không có bảng xếp hạng / cửa hàng / gem (tiền tệ game)", !htmlSrc.includes("Bảng xếp hạng") && !htmlSrc.includes("Cửa hàng") && !/\bgems?\b/i.test(htmlSrc));
check("sw.js bump v77 + nạp 6 file g71, không nạp file cũ (SUA 05/11 v85: bump cache v84 -> v85; SUA 05/11 v86: bump cache v85 -> v86)", swSrc.includes("ielts-cache-v113")
  && ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_dau_bai.js"].every(function (f) { return swSrc.includes(f); })
  && !/word_adventure|language_quest|coop_room/.test(swSrc));

console.log("TONG: " + pass + " PASS, " + fail + " FAIL");
process.exit(fail ? 1 : 0);
