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
/* SUA 13/12 v300 N4: cum Luyen tap bi park luc mo tab — mo cum truoc roi moi dem/bam
   nut ben trong. Dong cum khong park lai (chi mo lan dau moi tra noi dung ve). */
function openCluster(w, g6) { var c = q(w, '#app details.g1-cluster[data-g6="' + g6 + '"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } }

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
w.eval("state.track = 'en'; state.trackChosen = true; state.onboardingDone = true; saveState();"); /* SUA v304 S1: bo qua onboarding bang state */
check("sw.js CACHE_VERSION đã lên v86 (SUA 05/11 lat cat Rong Lua v77; SUA 05/11 v86: bump cache v85 -> v86); SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.indexOf("ielts-cache-v359") >= 0);

/* ---- A. Điều hướng mobile: MỘT điều hướng, nhãn nhất quán ---- */
{
  const sbTxt = qa(w, "#appSidebarNav .home-navbtn .sb-txt").map(function (el) { return (el.textContent || "").trim(); });
  check("A1 (v182) thanh ben la dieu huong duy nhat, du 8 muc — thu tu Bui chot 20:24 27/11 (Hoi thoai AI truoc Tro choi; SUA v304 S1: bo tab Lo trinh ca nhan, gop vao The gioi cap do)",
    JSON.stringify(sbTxt) === JSON.stringify(["Bắt đầu", "Thế giới cấp độ", "Luyện tập", "Ôn tập", "Luyện nói với AI", "Trò chơi", "Hồ sơ của tôi", "Trợ giúp"]),
    sbTxt.join(" | "));
  check("A2 (v182) thanh ben du 8 muc, khong con Chu de, khong con hang chip tren #tabBar",
    sbTxt.length === 8 && !sbTxt.includes("Chủ đề") && !w.document.querySelector("#tabBar"),
    sbTxt.join(" | "));
  const mq = htmlSrc.indexOf("@media(max-width:900px)");
  check("A3 CSS mobile HIỆN danh sách nav trong ngăn kéo (ĐẢO v76 theo lệnh Bùi 17:24 05/11: chip ngang sang thanh bên) + vẫn ẩn nút Thu gọn",
    mq >= 0 && htmlSrc.indexOf("#appSidebarNav{display:none}", mq) < 0 && htmlSrc.indexOf("#sbCollapseBtn{display:none}", mq) > mq);
  click(w, '#appSidebarNav [data-tab="games"]');
  check("A4 bấm chip Trò chơi mở đúng hub game (H2 Trò chơi + Luyện Gõ)",
    txt(w, "#app h2").includes("Trò chơi") && txt(w, "#app").includes("Luyện Gõ"));
  const onSb = qa(w, "#appSidebarNav .home-navbtn.on").map(function (b) { return (b.textContent || "").trim(); });
  check("A5 sidebar vẫn tô active đúng khi ở Trò chơi", onSb.some(function (t) { return t.includes("Trò chơi"); }), onSb.join(","));
  ev(w, "go('home')");
}

/* ---- B. Vị trí: MỘT tín hiệu (chỉ tiến độ; tên tab ở H1 + chip) ----
   v267 A-S10: dòng vị trí CHỈ hiện ở Thế giới cấp độ + trang Học (bài học);
   ở các tab còn lại dòng bị ẩn hẳn (text rỗng + display:none). Tiến độ chặng
   "0/18 bước" vẫn còn đúng ở chỗ thay thế: tab Thế giới cấp độ (SUA v288 Đ1 S1-C2 (09/12/2026): mẫu số Chương 1 7->18). ---- */
function pos() { return txt(w, "#u7Position"); }
function posHidden() { var el = q(w, "#u7Position"); return !!el && (el.textContent || "") === "" && el.style.display === "none"; }
ev(w, "go('review')");
check("B1 tab Ôn tập: dòng vị trí ẨN hẳn theo v267 A-S10 (chỉ hiện ở Thế giới cấp độ + trang Học)",
  pos() === "" && posHidden(), pos() + " hidden=" + posHidden());
ev(w, "go('home')");
check("B2 tab Học: dòng vị trí cũng ẨN hẳn (không tên tab, không 'Vị trí: ', không tiến độ ở đây)",
  pos() === "" && posHidden(), pos() + " hidden=" + posHidden());
ev(w, "go('practice')");
var posPracticeHidden = pos() === "" && posHidden();
ev(w, "go('roadmap')");
var posRoadmap = pos();
ev(w, "go('practice')");
check("B3 tab Luyện tập: dòng vị trí ẨN hẳn; tiến độ chặng vẫn đúng ở Thế giới cấp độ 'Chương 1 · 0/58 bước đã xong' (v170 N2: chương 1 = 58 bước (7 mở đầu + 51 học); SUA 19/12 v308: 18 -> 58 do mở rộng Band 0 11 -> 51; SUA 17/11 v213 P4-5; SUA v288 Đ1 S1-C2 (09/12/2026): mẫu số 7->18)",
  posPracticeHidden && posRoadmap === "Chương 1 · 0/58 bước đã xong", "practiceHidden=" + posPracticeHidden + " roadmap=" + posRoadmap);
check("B4 tên tab vẫn hiện đúng 1 lần ở H1 + chip đang chọn (không lặp ở dòng vị trí)",
  txt(w, "#app h2") === "Luyện tập" && !!q(w, '#appSidebarNav [data-tab="practice"].on'));
{
  ev(w, "go('roadmap')");
  click(w, '[data-step="classroom"]');
  const nudge = q(w, "#nudgeModal");
  if (nudge && nudge.style.display === "flex") click(w, "#nudgeGo");
  check("SUA 31/12 v332: bo 24 20->21 the do +1 the like A12, bo dem 1/20->1/21 (aria-valuenow giu 5 vi round(1/21*100)=5); B5 (v120) trong bài học từ vựng: dòng vị trí ẨN; tien do o thanh tren .vk-progress 1/21 + bo dem 'Thẻ 1/21 · Bước 1/5' (v170 N4)",
    pos() === "" && ((txt(w, "#app") || "").includes("Thẻ 1/21 · Bước 1/5")) && !!w.document.querySelector(".vk-progress") && (w.document.querySelector(".vk-progress") || {}).getAttribute("aria-valuenow") === "5", pos());
  ev(w, "go('practice')");
}

/* ---- C. Luyện tập: GỘP khối liên quan, không xóa bài học thật ---- */
ev(w, "go('practice')");
check("C1 không còn vỏ bọc details trùng (ppWeak/ppSkill/ppExam + nút chương/kiểm tra trùng Bản đồ)",
  !q(w, "#ppWeak") && !q(w, "#ppSkill") && !q(w, "#ppExam") && !q(w, ".practice-purpose")
  && qa(w, "[data-ppch]").length === 0 && qa(w, "[data-ppchtest]").length === 0);
/* SUA v304 S2: "On diem yeu" doi khoi Luyen tap sang tab On tap dang hang thuong #s2WeakRow (nut .btn, data-s2weak) — khong con #practiceGrpWeak o Luyen tap. */
check("C2 GỘP Ôn điểm yếu v117: thẻ yếu đứng ngoài nhóm, nay ở tab Ôn tập (không còn ở Luyện tập)",
  !q(w, "#practiceGrpWeak") && (ev(w, "go('review')"), !!q(w, "#s2WeakRow") && !q(w, '[data-g6] #s2WeakRow')));
ev(w, "go('practice')");
check("C3 thẻ Ôn điểm yếu mang tiêu đề đã gộp (SUA v304 S2: #s2WeakRow ở tab Ôn tập — tiêu đề 'Ôn điểm yếu', nội dung 'Lỗi sai + âm yếu', nút .btn không primary)",
  (ev(w, "go('review')"), txt(w, "#s2WeakRow h3").includes("Ôn điểm yếu") && txt(w, "#s2WeakRow").includes("Lỗi sai")
  && !txt(w, "#s2WeakRow").includes("Buổi Ôn điểm yếu tự sinh")
  && !!q(w, '#s2WeakRow [data-s2weak="en"]') && !(q(w, '#s2WeakRow [data-s2weak="en"]').className || "").includes("btn-primary")));
ev(w, "go('practice')");
openCluster(w, "G4"); /* SUA 13/12 v300 N4: the Thi thu o cum G4 bi park — mo truoc roi moi dem */
check("C4 GỘP Thi v117: thẻ Thi thử nằm trong nhóm G4, đủ Đợt 1-3 + 8 mốc thi thử (4 Academic + 4 GT) + video đối chiếu (SUA 04/12 v279: 4 nut mocktest -> 8 nut)",
  !!q(w, '[data-g6="G4"] #practiceGrpExam')
  && qa(w, '[data-g6="G4"] #practiceGrpExam [data-phaseexam]').length === 3 && qa(w, '[data-g6="G4"] #practiceGrpExam [data-mocktest]').length === 8
  && txt(w, '[data-g6="G4"] #practiceGrpExam').includes("Xem thêm sau thi thử"));
{
  /* SUA 13/12 v300 N4: id cum doi #practiceG1..G6 -> details.g1-cluster[data-g6];
     mo G1/G2/G3 truoc roi moi kiem nhom ben trong (noi dung bi park luc mo tab). */
  openCluster(w, "G1"); openCluster(w, "G2"); openCluster(w, "G3");
  /* SUA 22/12 v313 GD3 (muc 5 khu tru): 5 cum G1–G5 nay gop trong #s2SkillFold (dong mac dinh), khong con la con truc tiep cua #app — dem thu tu ben trong fold. */
  const kids = [...w.document.querySelectorAll("#s2SkillFold > details.g1-cluster")];
  const order = kids.map(function (el) { return el.getAttribute("data-g6"); });
  const okOrder = JSON.stringify(order) === JSON.stringify(["G1", "G2", "G3", "G4", "G5"]);
  const inside = function (cl, id) { return !!q(w, '[data-g6="' + cl + '"] #' + id); };
  check("C5 GỘP Theo kỹ năng v117: 5 nhóm G1–G5 trong #s2SkillFold theo đúng thứ tự, nhóm kỹ năng nằm đúng nhóm (Nghe-Nói-Đọc-Viết gộp G3) (SUA 22/12 v313 muc 5: cum gop vao fold; SUA v304 S2: bỏ G6; dictation gộp vào mục Nghe G3, không còn #practiceGrpDict riêng)",
    okOrder && inside("G1", "practiceGrpVocab") && inside("G2", "practiceGrpGram")
    && inside("G3", "practiceGrpListen") && txt(w, '[data-g6="G3"]').includes("Nghe chép chính tả") && qa(w, '[data-g6="G3"] [data-dictation]').length >= 1 && inside("G3", "practiceGrpPod")
    && inside("G3", "practiceGrpRead") && inside("G3", "practiceGrpStory")
    && inside("G3", "practiceGrpSpeak") && inside("G3", "practiceGrpWrite") && inside("G3", "practiceGrpTyping"),
    "clusters=" + order.join(","));
}
check("C6 GỘP Theo chặng v117: vỏ #ppStage đã gỡ (nhóm G thay thế); Kiểm tra đầu vào đã dời khỏi G4 sang Lộ trình cá nhân (funcsep F1 v300 — xem C12); Bổ trợ chương 1 đã gỡ (trùng 100% bước chương 1 ở Bản đồ) (SUA 14/12 v300 vong 2)",
  !q(w, "#ppStage") && !q(w, '[data-g6="G4"] #practiceGrpEntry') && !q(w, "#practiceGrpSupport")); /* SUA 13/12 v300 N4: #practiceG4 -> [data-g6="G4"] (G4 da mo o C4) */
check("C7 GỘP Tìm bài v117: hàng loại bài nằm TRONG thẻ lọc (1 thẻ tìm duy nhất, nay là details đứng ngoài nhóm ngay sau thẻ Tiếp theo), đủ 3 select + chủ đề + nút; SUA 30/12 v328 B1: 7->8 nut (+nut Dich; ZH co bai Dich that, EN nut tat theo luat nut thieu, TC/TP van 7 do an nut thieu; SUA 30/12 v328 FIX2-UI: TP an nut Dich thieu; SUA 30/12 v328 FIX2-UI bo sung: EN 8->7 do an nut Dich thieu theo luat DOT SOI-D9b nhu TC/TP, chi ZH co bai Dich that)",
  !!q(w, "#practiceFilterCard #typeEntryRow") && qa(w, "#practiceFilterCard #typeEntryRow button").length === 7
  && q(w, "#practiceFilterCard #typeEntryRow").closest("details.card").id === "practiceFilterCard"
  && !!q(w, "#pfSkill") && !!q(w, "#pfBand") && !!q(w, "#pfExam") && !!q(w, "#pfTopic")
  && !!q(w, "#pfGo.btn-amber"));
check("C8 thẻ Tìm bài chỉ còn MỘT dòng giải thích đã gộp (v267 WB T12: bỏ h3 trùng + câu ghi chú cơ chế; chỉ còn 'Chọn kỹ năng, chặng, chủ đề rồi bấm Tìm bài.' + nhãn hàng loại 'Vào nhanh theo loại:')",
  txt(w, "#practiceFilterCard").includes("Chọn kỹ năng, chặng, chủ đề rồi bấm Tìm bài.")
  && txt(w, "#practiceFilterCard").indexOf("Vào nhanh theo loại bài") < 0
  && txt(w, "#practiceFilterCard").indexOf("Lọc chỉ để tìm bài luyện thêm") < 0
  && txt(w, "#practiceFilterCard").indexOf("không đổi lộ trình") < 0
  && txt(w, "#practiceFilterCard").includes("Vào nhanh theo loại:"));
openCluster(w, "G3"); /* SUA 13/12 v300 N4: the Noi o cum G3 bi park — mo truoc */
check("C9 GỘP trỏ sang Giao tiếp bản địa: hết đoạn chữ trùng, chỉ còn nút 'Sang trang Giao tiếp bản địa'",
  !txt(w, "#practiceGrpSpeak").includes("Muốn nói tự do") && !!q(w, "#speakToNative"));
openCluster(w, "G1"); openCluster(w, "G6"); /* SUA 13/12 v300 N4: bo tu o G1, tro giang o G6 */
check("C10 bài học thật còn đủ v117: bộ từ + bài đọc + 3 thẻ chế độ (chép/truyện/podcast) + cửa Trò chuyện AI (SUA v304 S2: dictation gộp vào G3, G6 bỏ — chỉ còn link #s2AiLink/#s2AiGo sang tab Luyện nói với AI)",
  qa(w, "[data-vocabset]").length > 0 && qa(w, "[data-skillread]").length > 0
  && qa(w, '[data-g6="G3"] [data-dictation]').length > 0 && !!q(w, "#practiceGrpStory") && !!q(w, "#practiceGrpPod")
  && !!q(w, "#s2AiLink") && !!q(w, "#s2AiGo"));
check("C10b bấm link Trò chuyện AI sang đúng tab Luyện nói với AI (SUA v304 S2: thay thẻ trợ giảng G6)",
  (function () { var g = q(w, "#s2AiGo"); if (!g) return false; g.click(); return ev(w, "curTab") === "native"; })());
ev(w, "go('practice')");
{
  const kids = [...w.document.querySelectorAll("#app > *")];
  const idx = function (el) { return kids.indexOf(el); };
  const srcDet = qa(w, "#app > details").find(function (d) { return (d.querySelector("summary") || {}).textContent.includes("Xem nguồn nội dung"); });
  check("C11 khối 'Xem nguồn nội dung' đã gỡ khỏi trang Luyện tập theo v106, nguồn nội dung còn ở Cài đặt (SUA v106: details practice đã xóa, mục Nguồn nội dung còn nguyên ở #mineGrpSources)",
    !srcDet && htmlSrc.includes('id="mineGrpSources"'));
}

/* SUA 14/12 v300 vong 2 (funcsep F1): kiem tra dau vao doi khoi Luyen tap (G4) sang Lo trinh ca nhan — nut #myPathEntryBtn mo dung entryPlace; do that /tmp/probe_pins2_p2.js. */
ev(w, "go('mypath')"); /* SUA v304 S1: go('mypath') redirect sang roadmap — nút kiểm tra là #mapEntryBtn */
check("C12 v300 F1: kiểm tra đầu vào chỉ ở Thế giới cấp độ (#mapEntryBtn mở entryPlace), không còn ở Luyện tập G4",
  !!q(w, "#mapEntryBtn") && (function () { q(w, "#mapEntryBtn").click(); return ev(w, "curLesson && curLesson.type") === "entryPlace"; })());
ev(w, "go('practice')");

/* ---- D. Thanh trên mobile: ô tìm đủ rộng, nút Gia sư AI còn nguyên ---- */
{
  const mq = htmlSrc.indexOf("@media(max-width:900px)");
  check("D1 CSS mobile ẩn spacer cạnh tranh chỗ + thu nút Gia sư AI còn icon",
    mq >= 0 && htmlSrc.indexOf(".tb-spacer{display:none}", mq) > mq && htmlSrc.indexOf("#tutorFloatBtn span{display:none}", mq) > mq);
}
check("D2 nút Gia sư AI còn đủ: icon 🤖 + chữ trong span + aria-label (v267 A-A6: nhãn mới 'Hỏi gia sư AI', sidebar 'Luyện nói với AI')",
  !!q(w, "#tutorFloatBtn") && !!q(w, "#tutorFloatBtn span") && txt(w, "#tutorFloatBtn span") === "Hỏi gia sư AI"
  && q(w, "#tutorFloatBtn").getAttribute("aria-label") === "Hỏi gia sư AI"
  && (q(w, "#tutorFloatBtn").textContent || "").indexOf("🤖") >= 0);
check("D3 ô tìm kiếm thanh trên vẫn flex:1 (tự giãn khi spacer ẩn)",
  htmlSrc.indexOf(".app-topbar input{flex:1;min-width:0;max-width:420px}") >= 0 && !!q(w, "#tbSearchInp"));
check("D3b v312 ô tìm kiếm khi mở vẫn giãn đủ rộng + thu gọn đúng luật (literal CSS mới đo thật sau sửa)",
  htmlSrc.indexOf("body.tb-phone #tbSearchInp.tb-search-open{display:block;position:static;flex:1 1 100%;order:20;width:auto;max-width:none;min-height:44px") >= 0
  && htmlSrc.indexOf("body.tb-phone #tbSearchInp.tb-search-collapsed{display:none}") >= 0
  && htmlSrc.indexOf("body.tb-desktop #tbSearchInp{display:block}") >= 0
  && !!q(w, "#tbFlashBtn") && !!q(w, "#tbSearchBtn") && !!q(w, "#tbSearchInp"));

/* ---- E. Các track khác không bị vạ lây (gộp chỉ ở trang Luyện tập EN) ---- */
w.eval("state.track='zh'; curTab='practice'; render();");
openCluster(w, "G1"); /* SUA 13/12 v300 N4: nhom Tu vung ZH o cum G1 bi park — mo truoc */
check("E1 track Trung: trang Luyện tập vẫn đủ hàng loại bài + nhóm Từ vựng chặng 1, không có #ppStage của EN",
  !!q(w, "#typeEntryRow") && txt(w, "#app").includes("Từ vựng chặng 1") && !q(w, "#ppStage"));
w.eval("state.track='tc'; curTab='practice'; render();");
check("E2 track TOEIC: trang Luyện tập vẫn đủ hàng loại bài (7 nút — v127: +nút Nói; SUA v152 S15: +nút Viết), không có #ppStage của EN",
  !!q(w, "#typeEntryRow") && qa(w, "#typeEntryRow button").length === 7 && !q(w, "#ppStage"));
w.eval("state.track='en'; curTab='practice'; render();");

console.log("TONG V76: " + pass + " PASS, " + fail + " FAIL");
if (failures.length) console.log("FAILURES: " + failures.join(" | "));
process.exit(fail ? 1 : 0);