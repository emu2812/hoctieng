/* Probe giao diện v76: GỘP trùng lặp (lệnh Bùi 12:38 05/11 "Gộp các cái trùng
   cái liên quan logic với nhau lại") — 1 điều hướng mobile + nhãn nhất quán,
   vị trí 1 tín hiệu, Luyện tập gộp khối liên quan (không xóa bài học thật),
   thanh trên mobile đủ chỗ cho ô tìm.
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_interface_v76.js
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

let pass = 0, fail = 0; const failures = [];
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}
function q(w, sel) { return w.document.querySelector(sel); }
function qa(w, sel) { return [...w.document.querySelectorAll(sel)]; }
function ev(w, expr) { return w.eval(expr); }
function txt(w, sel) { const el = q(w, sel); return el ? (el.textContent || "") : ""; }
function click(w, sel) { const el = q(w, sel); if (el) el.click(); return !!el; }

const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
let evalOk = true, evalErr = "";
try { w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n" + g71Src.join("\n")); }
catch (e) { evalOk = false; evalErr = e.message; }
check("app + 4 file g71 nạp được (eval sạch)", evalOk, evalErr);
if (!evalOk) { console.log("TONG V76: " + pass + " PASS, " + fail + " FAIL"); process.exit(1); }

try { const g = w.document.querySelector("#landGuest"); if (g) g.click(); const e2 = w.document.querySelector("#landEn"); if (e2) e2.click(); } catch (e) {}
w.eval("state.track = 'en'; state.trackChosen = true; saveState();");
check("sw.js CACHE_VERSION đã lên v86 (SUA 05/11 lat cat Rong Lua v77; SUA 05/11 v86: bump cache v85 -> v86)", swSrc.indexOf("ielts-cache-v113") >= 0);

/* ---- A. Điều hướng mobile: MỘT điều hướng, nhãn nhất quán ---- */
{
  const chips = qa(w, "#tabBar .tab").map(function (b) { return (b.textContent || "").trim(); });
  check("A1 hàng chip đủ 9 mục v113 (Trò chơi ở vị trí 5, Hướng dẫn cuối)",
    JSON.stringify(chips) === JSON.stringify(["Học", "Bản đồ", "Luyện tập", "Ôn tập", "Trò chơi", "Giao tiếp bản địa", "Lộ trình riêng", "Của tôi", "Hướng dẫn"]),
    chips.join(" | "));
  const sbTxt = qa(w, "#appSidebarNav .home-navbtn .sb-txt").map(function (el) { return (el.textContent || "").trim(); });
  check("A2 sidebar đủ 8 mục, cùng tập nhãn với chip (Bản đồ cả hai, không còn Chủ đề)",
    JSON.stringify(sbTxt.slice().sort()) === JSON.stringify(chips.slice().sort()) && !sbTxt.includes("Chủ đề"),
    sbTxt.join(" | "));
  const mq = htmlSrc.indexOf("@media(max-width:900px)");
  check("A3 CSS mobile HIỆN danh sách nav trong ngăn kéo (ĐẢO v76 theo lệnh Bùi 17:24 05/11: chip ngang sang thanh bên) + vẫn ẩn nút Thu gọn",
    mq >= 0 && htmlSrc.indexOf("#appSidebarNav{display:none}", mq) < 0 && htmlSrc.indexOf("#sbCollapseBtn{display:none}", mq) > mq);
  click(w, '.tab[data-tab="games"]');
  check("A4 bấm chip Trò chơi mở đúng hub game (H2 Trò chơi + Luyện Gõ)",
    txt(w, "#app h2").includes("Trò chơi") && txt(w, "#app").includes("Luyện Gõ"));
  const onSb = qa(w, "#appSidebarNav .home-navbtn.on").map(function (b) { return (b.textContent || "").trim(); });
  check("A5 sidebar vẫn tô active đúng khi ở Trò chơi", onSb.some(function (t) { return t.includes("Trò chơi"); }), onSb.join(","));
  ev(w, "go('home')");
}

/* ---- B. Vị trí: MỘT tín hiệu (chỉ tiến độ; tên tab ở H1 + chip) ---- */
function pos() { return txt(w, "#u7Position"); }
ev(w, "go('review')");
check("B1 tab Ôn tập: dòng vị trí chỉ còn tiến độ 'Chương 1 · 0/7 bước đã xong'",
  pos() === "Chương 1 · 0/7 bước đã xong", pos());
ev(w, "go('home')");
check("B2 tab Học: dòng vị trí cũng chỉ còn tiến độ (không tên tab, không 'Vị trí: ')",
  pos() === "Chương 1 · 0/7 bước đã xong", pos());
ev(w, "go('practice')");
check("B3 tab Luyện tập: dòng vị trí chỉ còn tiến độ, không chứa 'Luyện tập'",
  pos() === "Chương 1 · 0/7 bước đã xong" && pos().indexOf("Luyện tập") < 0, pos());
check("B4 tên tab vẫn hiện đúng 1 lần ở H1 + chip đang chọn (không lặp ở dòng vị trí)",
  txt(w, "#app h2") === "Luyện tập" && !!q(w, '.tab[data-tab="practice"].on'));
{
  ev(w, "go('roadmap')");
  click(w, '[data-step="classroom"]');
  const nudge = q(w, "#nudgeModal");
  if (nudge && nudge.style.display === "flex") click(w, "#nudgeGo");
  check("B5 trong bài học: dòng vị trí còn loại bài + chương + tiến độ, không tiền tố 'Vị trí: '",
    pos().indexOf("Bước 1/") >= 0 && pos().indexOf("Vị trí:") < 0, pos());
  ev(w, "go('practice')");
}

/* ---- C. Luyện tập: GỘP khối liên quan, không xóa bài học thật ---- */
ev(w, "go('practice')");
check("C1 không còn vỏ bọc details trùng (ppWeak/ppSkill/ppExam + nút chương/kiểm tra trùng Bản đồ)",
  !q(w, "#ppWeak") && !q(w, "#ppSkill") && !q(w, "#ppExam") && !q(w, ".practice-purpose")
  && qa(w, "[data-ppch]").length === 0 && qa(w, "[data-ppchtest]").length === 0);
check("C2 GỘP Ôn điểm yếu v113: thẻ yếu nằm trong cụm K8 (không còn lồng trong details vỏ cũ)",
  !!q(w, "#practiceK8 #practiceGrpWeak") && !!q(w, "#practiceK8"));
check("C3 thẻ Ôn điểm yếu mang tiêu đề đã gộp (tiêu đề vỏ cũ + nội dung thẻ)",
  txt(w, "#practiceGrpWeak summary").includes("Ôn điểm yếu") && txt(w, "#practiceGrpWeak summary").includes("lỗi sai")
  && !txt(w, "#practiceGrpWeak summary").includes("Buổi Ôn điểm yếu tự sinh"));
check("C4 GỘP Thi v113: thẻ Thi thử nằm trong cụm K7, đủ Đợt 1-3 + 4 mốc thi thử + video đối chiếu",
  !!q(w, "#practiceK7 #practiceGrpExam")
  && qa(w, "#practiceK7 #practiceGrpExam [data-phaseexam]").length === 3 && qa(w, "#practiceK7 #practiceGrpExam [data-mocktest]").length === 4
  && txt(w, "#practiceK7 #practiceGrpExam").includes("Xem thêm sau thi thử"));
{
  const kids = [...w.document.querySelectorAll("#app > *")];
  const idx = function (id) { return kids.findIndex(function (el) { return el.id === id; }); };
  const clusters = ["practiceK0", "practiceK1", "practiceK2", "practiceK3", "practiceK4", "practiceK5", "practiceK6", "practiceK7", "practiceK8", "practiceK9"];
  const okOrder = clusters.every(function (id) { return idx(id) >= 0; })
    && clusters.map(idx).every(function (v, i, a) { return i === 0 || v > a[i - 1]; });
  const inside = function (cl, id) { return !!q(w, "#" + cl + " #" + id); };
  check("C5 GỘP Theo kỹ năng v113: 10 cụm K0–K9 đứng trực tiếp theo đúng thứ tự, nhóm kỹ năng nằm đúng cụm",
    okOrder && inside("practiceK1", "practiceGrpVocab") && inside("practiceK2", "practiceGrpGram")
    && inside("practiceK3", "practiceGrpListen") && inside("practiceK3", "practiceGrpDict") && inside("practiceK3", "practiceGrpPod")
    && inside("practiceK4", "practiceGrpRead") && inside("practiceK4", "practiceGrpStory")
    && inside("practiceK5", "practiceGrpSpeak") && inside("practiceK6", "practiceGrpWrite") && inside("practiceK6", "practiceGrpTyping"),
    "clusters=" + clusters.map(idx).join(","));
}
check("C6 GỘP Theo chặng v113: vỏ #ppStage đã gỡ (cụm K thay thế); Kiểm tra đầu vào nằm trong K7; Bổ trợ chương 1 đã gỡ (trùng 100% bước chương 1 ở Bản đồ)",
  !q(w, "#ppStage") && !!q(w, "#practiceK7 #practiceGrpEntry") && !q(w, "#practiceGrpSupport"));
check("C7 GỘP Tìm bài v113: hàng loại bài nằm TRONG thẻ lọc (1 thẻ tìm duy nhất, nay là details trong cụm K0), đủ 3 select + chủ đề + nút",
  !!q(w, "#practiceFilterCard #typeEntryRow") && qa(w, "#practiceFilterCard #typeEntryRow button").length === 7
  && q(w, "#practiceFilterCard #typeEntryRow").closest("details.card").id === "practiceFilterCard"
  && !!q(w, "#pfSkill") && !!q(w, "#pfBand") && !!q(w, "#pfExam") && !!q(w, "#pfTopic")
  && !!q(w, "#pfGo.btn-amber"));
check("C8 thẻ Tìm bài chỉ còn MỘT dòng giải thích đã gộp (vào nhanh + lọc + luật không đổi lộ trình)",
  txt(w, "#practiceFilterCard").includes("Vào nhanh theo loại bài") && txt(w, "#practiceFilterCard").includes("Lọc chỉ để tìm bài luyện thêm"));
check("C9 GỘP trỏ sang Giao tiếp bản địa: hết đoạn chữ trùng, chỉ còn nút 'Sang trang Giao tiếp bản địa'",
  !txt(w, "#practiceGrpSpeak").includes("Muốn nói tự do") && !!q(w, "#speakToNative"));
check("C10 bài học thật còn đủ v113: bộ từ + bài đọc + 3 thẻ chế độ (chép/truyện/podcast) + trợ giảng (nay tách 2 nút Nói/Viết vào K5/K6)",
  qa(w, "[data-vocabset]").length > 0 && qa(w, "[data-skillread]").length > 0
  && !!q(w, "#practiceGrpDict") && !!q(w, "#practiceGrpStory") && !!q(w, "#practiceGrpPod")
  && !!q(w, '#practiceK5 [data-spectutor="speak"]') && !!q(w, '#practiceK6 [data-spectutor="write"]'));
{
  const kids = [...w.document.querySelectorAll("#app > *")];
  const idx = function (el) { return kids.indexOf(el); };
  const srcDet = qa(w, "#app > details").find(function (d) { return (d.querySelector("summary") || {}).textContent.includes("Xem nguồn nội dung"); });
  check("C11 khối 'Xem nguồn nội dung' đã gỡ khỏi trang Luyện tập theo v106, nguồn nội dung còn ở Cài đặt (SUA v106: details practice đã xóa, mục Nguồn nội dung còn nguyên ở #mineGrpSources)",
    !srcDet && htmlSrc.includes('id="mineGrpSources"'));
}

/* ---- D. Thanh trên mobile: ô tìm đủ rộng, nút Gia sư AI còn nguyên ---- */
{
  const mq = htmlSrc.indexOf("@media(max-width:900px)");
  check("D1 CSS mobile ẩn spacer cạnh tranh chỗ + thu nút Gia sư AI còn icon",
    mq >= 0 && htmlSrc.indexOf(".tb-spacer{display:none}", mq) > mq && htmlSrc.indexOf("#tutorFloatBtn span{display:none}", mq) > mq);
}
check("D2 nút Gia sư AI còn đủ: icon 🤖 + chữ trong span + aria-label (không bị xóa)",
  !!q(w, "#tutorFloatBtn") && !!q(w, "#tutorFloatBtn span") && txt(w, "#tutorFloatBtn span") === "Gia sư AI"
  && q(w, "#tutorFloatBtn").getAttribute("aria-label") === "Gia sư AI");
check("D3 ô tìm kiếm thanh trên vẫn flex:1 (tự giãn khi spacer ẩn)",
  htmlSrc.indexOf(".app-topbar input{flex:1;min-width:0;max-width:420px}") >= 0 && !!q(w, "#tbSearchInp"));

/* ---- E. Các track khác không bị vạ lây (gộp chỉ ở trang Luyện tập EN) ---- */
w.eval("state.track='zh'; curTab='practice'; render();");
check("E1 track Trung: trang Luyện tập vẫn đủ hàng loại bài + nhóm Từ vựng chặng 1, không có #ppStage của EN",
  !!q(w, "#typeEntryRow") && txt(w, "#app").includes("Từ vựng chặng 1") && !q(w, "#ppStage"));
w.eval("state.track='tc'; curTab='practice'; render();");
check("E2 track TOEIC: trang Luyện tập vẫn đủ hàng loại bài (5 nút), không có #ppStage của EN",
  !!q(w, "#typeEntryRow") && qa(w, "#typeEntryRow button").length === 5 && !q(w, "#ppStage"));
w.eval("state.track='en'; curTab='practice'; render();");

console.log("TONG V76: " + pass + " PASS, " + fail + " FAIL");
if (failures.length) console.log("FAILURES: " + failures.join(" | "));
process.exit(fail ? 1 : 0);
