// test_v267_practice.js — SONG B v267: Luyen tap + Trang Hoc (4 track).
// Chay: PROBE_BASE=.../dryrun-merge NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node --max-old-space-size=4096 --expose-gc scratch-v304/tests_updated_merged/test_v267_practice.js
// (mac dinh PROBE_BASE = cay that; config doc tu cay duoc test — md5 config giong nhau o cay that/dryrun-merge).
const fs = require("fs");
const { JSDOM } = require("jsdom");
const DIR = process.env.PROBE_BASE || "/home/hatch/workspace/ielts-rebuild";
const htmlSrc = fs.readFileSync(DIR + "/index.html", "utf8");
const configSrc = fs.readFileSync(DIR + "/config.js", "utf8");
const contentSrc = fs.readFileSync(DIR + "/content.js", "utf8");
const cnSrc = fs.readFileSync(DIR + "/content-new.js", "utf8");
const inlines = [...htmlSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
const g71Src = fs.readdirSync(DIR).filter(f => /^g71_.*\.js$/.test(f)).sort()
  .map(f => fs.readFileSync(DIR + "/" + f, "utf8")).join("\n");
let prevW = null;
function loadWindow() {
  if (prevW) { try { prevW.close(); } catch (e) {} if (typeof global.gc === "function") global.gc(); }
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  prevW = w;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  w.eval(configSrc + "\n" + contentSrc + "\n" + cnSrc + "\n" + inlines + "\n" + g71Src + "\n;window.__C = CONTENT;");
  return w;
}
const q = (w, s) => w.document.querySelector(s);
const qa = (w, s) => [...w.document.querySelectorAll(s)];
let PASS = 0, FAIL = 0;
function check(name, ok, extra) {
  if (ok) { PASS++; console.log("PASS " + name); }
  else { FAIL++; console.log("FAIL " + name + (extra !== undefined ? " :: " + JSON.stringify(extra) : "")); }
}
function guest(w, track) {
  /* SUA v304 S1: vao khach truc tiep qua state (khong con #landGuest/#landEn/#onbSkip) — onboarding da xong. */
  w.eval("state.authSkipped=true; state.trackChosen=true; state.onboardingDone=true; state.track='" + track + "'; saveState(); render();");
}
function practiceText(w, track) { guest(w, track); w.eval("go('practice');"); try { w.eval("practiceEntFlush();"); } catch (e) {} /* SUA 13/12 v300 N4: tab Luyen tap park het cum luc mo — mo het cum truoc roi moi doc/dem, khoi phuc hanh vi v299 (khong mo thi T11/T14/T1/S15 fail hoac crash). SUA v304 S2: G6 da bo — chi mo G1-G5. */ ["G1", "G2", "G3", "G4", "G5"].forEach(function (g6) { var c = w.document.querySelector('#app details.g1-cluster[data-g6="' + g6 + '"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } }); return w.document.querySelector("#app").textContent; }
function roadmapText(w, track) { guest(w, track); w.eval("go('roadmap');"); return w.document.querySelector("#app").textContent; }
function homeText(w, track) { guest(w, track); w.eval("go('home');"); return w.document.querySelector("#app").textContent; }
function mypathText(w, track) { guest(w, track); w.eval("go('mypath');"); return w.document.querySelector("#app").textContent; }
const cnt = (t, re) => (t.match(re) || []).length;

// ---------- DOT 1: C1, T11-T16, C3-C5, T7, T10, T14 ----------
{
  const w = loadWindow();
  check("C1 mapStepEmoji speak -> 🗣️", w.eval("mapStepEmoji('speak')") === "🗣️");
  check("C1 mapStepEmoji check -> ✅", w.eval("mapStepEmoji('check')") === "✅");
  check("C1 mapStepEmoji sandhi -> 🔤", w.eval("mapStepEmoji('sandhi')") === "🔤");
  check("C1 mapStepEmoji skillSpeak van 🗣️", w.eval("mapStepEmoji('skillSpeak')") === "🗣️");
  check("C1 tcTpKindLabel speak -> Nói", w.eval("tcTpKindLabel('speak')") === "Nói");
  check("C1 tcTpKindLabel role -> Nhập vai", w.eval("tcTpKindLabel('role')") === "Nhập vai");
  check("C1 TC roadmap: buoc Noi khong con icon 📝", (function () { const t = roadmapText(w, "tc"); return !/📝 ?\s* Nói/.test(t) && !/📝Nói/.test(t); })());
  check("T7 tcSkipBanner tra '' (khong banner)", w.eval("tcSkipBanner('v100')") === "");
  check("T7 tpSkipBanner tra '' (khong banner)", w.eval("tpSkipBanner('v100')") === "");
  check("T7 source: khong con chu banner", !htmlSrc.includes("Bạn đang học trước bước gợi ý"));
  check("T16 source: khong con TIEN TRINH CUA BAN", !htmlSrc.includes("TIẾN TRÌNH CỦA BẠN"));
  check("C5 css .mr-item min()", /\.mr-item\{width:min\(280px,100%\)/.test(htmlSrc));
  check("C3 css duo-path width min()", htmlSrc.includes("width:min(216px,calc(100vw - 32px))"));
  check("C3 css media pos6 -48px", htmlSrc.includes(".duo-node.pos6{margin-left:-48px}"));
  check("C4 css tip max-width + break-word + can giua", /\.tip:hover::after[^{]*\{[^}]*left:50%;transform:translateX\(-50%\)[^}]*max-width:calc\(100vw - 24px\)[^}]*overflow-wrap:break-word/.test(htmlSrc));
  check("T15 source: 3 cho choiceWhy 'Đúng rồi ✓'", (htmlSrc.match(/choiceWhy = "Đúng rồi ✓"/g) || []).length === 3);
  check("T15 source: khong con 'Bấm Tiếp tục để học tiếp' trong choiceWhy", !htmlSrc.includes("Bấm “Tiếp tục →” để học tiếp"));
}
for (const tr of ["en", "zh", "tc", "tp"]) {
  const w = loadWindow();
  const t = practiceText(w, tr);
  check("T11 [" + tr + "] nut chup anh la '📷 Chụp ảnh'", qa(w, "[data-photoentry]").every(b => b.textContent.trim() === "📷 Chụp ảnh") && qa(w, "[data-photoentry]").length >= 1);
  check("T12 [" + tr + "] khong co h3 trong the Tim bai", !q(w, "#practiceFilterCard h3"));
  check("T12 [" + tr + "] the Tim bai chi 1 dong ngan, khong h3 trung", q(w, "#practiceFilterCard").textContent.includes("Chọn kỹ năng, chặng, chủ đề rồi bấm Tìm bài.") && !q(w, "#practiceFilterCard").textContent.includes("Tìm bài theo kỹ năng"));
  check("T13 [" + tr + "] khong con tieu de cum 'G1 ·'..'G6 ·'", !/G[1-6] ·/.test(t));
  check("T13 [" + tr + "] khong con 'Sách 1 ·'/'Sách 2 ·'", !/Sách [12] ·/.test(t));
}
{
  const w = loadWindow();
  const t = practiceText(w, "zh");
  check("T14 HSK1 ghi 'không có phần Viết'", t.includes("Thi thử HSK1 (Nghe 20 + Đọc 20, không có phần Viết)"));
  check("T14 HSK2 ghi 'không có phần Viết'", t.includes("Thi thử HSK2 (Nghe 35 + Đọc 25, không có phần Viết)"));
  check("T14 khong con 'Viết 0 câu' tren man", !t.includes("Viết 0 câu"));
  check("T10 ZH G2 khong con video mo dau", !t.includes("Video mở đầu phần Ngữ pháp"));
  // T10: video Trật tự từ trong dung bai ngu phap v218-l1-14
  const idx = w.eval("ZH_GRAMMAR.findIndex(function(g){return g.id==='v218-l1-14';})");
  check("T10 bai v218-l1-14 ton tai", idx >= 0, idx);
  if (idx >= 0) {
    w.eval("openLesson({type:'zhGram', idx:" + idx + "});");
    const lt = w.document.querySelector("#app").textContent;
    check("T10 bai v218-l1-14 chua video Trật tự từ", lt.includes("Trật tự từ trong câu"), lt.slice(0, 200));
  }
}
// ---------- DOT 2: T1, T2, T9, S12, S9, S15 ----------
{
  const w = loadWindow();
  const t = practiceText(w, "en");
  const app = w.document.querySelector("#app");
  const g4 = q(w, '[data-g6="G4"]');
  /* SUA v304 S3: Format thi doi khoi G4 sang trang Chuan tham chieu (#stdFormat, 6 khoi .qblock); G4 khong con details/qblock Format. */
  check("T1 G4 khong con details 'Format thi hiện tại'", g4 && ![...g4.querySelectorAll("details")].some(d => (d.querySelector("summary") || {}).textContent.includes("Format thi hiện tại")));
  check("T1 G4 khong con qblock Format thi (con 1 .qblock 'Thi thu dung format' — ghi chu thi thu, khong phai khoi Format thi)", g4 && ![...g4.querySelectorAll(".qblock")].some(function (b) { return (b.textContent || "").includes("Format thi"); }));
  check("T1 Format thi o trang Chuan tham chieu: 29 khoi .qblock (SUA 19/12 v308: 6->24 do Đợt A A3 them khoi Format 3 track (TC/ZH/TP moi track 6 muc, BK_FORMAT_* moi 6; IELTS giu 6; W1-D U9: +5 khoi General Training)", (function () { const w2 = loadWindow(); guest(w2, "en"); w2.eval("go('standards');"); const f = q(w2, "#stdFormat"); return f ? f.querySelectorAll(".qblock").length === 29 : false; })(), "stdFormat qblock");
  check("T1 khong con qblock Format thi le ngoai details", g4 && [...g4.querySelectorAll(":scope > .qblock")].length === 0);
  const g2 = q(w, '[data-g6="G2"]');
  check("T2 G2 khong con details loi 'Band X · N lỗi'", g2 && !/Band [0-9],[0-9] · [0-9]+ lỗi/.test(g2.textContent) && !/Band 0 · 2 lỗi/.test(g2.textContent));
  check("T2 G2 khong con nut [data-bkerr]", g2 && g2.querySelectorAll("[data-bkerr]").length === 0);
  /* SUA v304 S2: "Ôn điểm yếu" doi sang tab On tap (#s2WeakRow, chi 1 nut mo buoi luyen); 11 nhom loi Viet (12 nut [data-bkerr]) doi vao muc Viet o G3 (#practiceGrpWrite, tung details theo band) — G2 sach. */
  check("T2 11 nhom loi Viet nam trong muc Viet G3 (#practiceGrpWrite)", (function () { const wr = q(w, "#practiceGrpWrite"); return !!wr && wr.querySelectorAll("[data-bkerr]").length === 12; })(), q(w, "#practiceGrpWrite") ? q(w, "#practiceGrpWrite").querySelectorAll("[data-bkerr]").length : "no #practiceGrpWrite");
  check("T2 G2 khong con nut loi Viet [data-bkerr] (da doi sang muc Viet G3)", g2 && g2.querySelectorAll("[data-bkerr]").length === 0);
  const gi = [...app.children].findIndex(e => e.textContent.includes("Luyện riêng theo từng kỹ năng"));
  const ni = [...app.children].findIndex(e => e.id === "practiceNextCard");
  check("T9 huong dan mo dau ngay duoi khoi tieu de, truoc the Tiep theo", gi >= 0 && gi < ni && gi <= 4, "guide@" + gi + " next@" + ni);
  /* SUA v304 S2: "Ôn điểm yếu" doi sang tab On tap — #s2WeakRow dung dau nhom on (truoc moi nhom on khac co mat). Dung window rieng de khong lam dong cum Luyen tap cua window chinh. */
  check("S12 'Ôn điểm yếu' o tab On tap, dung dau nhom on", (function () { const w2 = loadWindow(); guest(w2, "en"); w2.eval("go('review');"); const ids = ["s2WeakRow", "reviewStartCard", "reviewGrpHard", "reviewGrpCards", "reviewGrpPron", "reviewGrpSaved", "reviewGrpEval", "reviewGrpSettings"]; const present = ids.filter(function (id) { return !!q(w2, "#" + id); }); return present.length > 0 && present[0] === "s2WeakRow"; })(), "review groups");
  const kids = [...app.children];
  const g1i = kids.findIndex(e => e.getAttribute && e.getAttribute("data-g6") === "G1");
  check("S12 Luyen tap khong con the 'Ôn điểm yếu' cu (#practiceGrpWeak)", !q(w, "#practiceGrpWeak"));
  const g1 = q(w, '[data-g6="G1"]');
  check("S15 EN 'Chụp ảnh thêm từ' la con truc tiep dau G1", g1 && g1.children[1] && g1.children[1].id === "photoEntryBigEn", g1 ? g1.children[1].id : "no G1");
}
for (const tr of ["zh", "tc", "tp"]) {
  const w = loadWindow();
  const t = practiceText(w, tr);
  const app = w.document.querySelector("#app");
  check("S9 [" + tr + "] khong con section 'VÀO NHANH' rieng", !q(w, "#typeEntryRow") || q(w, "#practiceFilterCard #typeEntryRow"));
  check("S9 [" + tr + "] 'Vào nhanh' nam trong the Tim bai", !!q(w, "#practiceFilterCard #typeEntryRow"));
  const g1 = q(w, '[data-g6="G1"]');
  const phId = { zh: "photoEntryBigZh", tc: "photoEntryBigTc", tp: "photoEntryBigTp" }[tr];
  /* SUA v304 S2: G1 ZH them o tim kiem (s2-search) truoc nut chup anh — nut chup la con thu 3 (children[2]); EN/TC/TP van la con thu 2. */
  check("S15 [" + tr + "] 'Chụp ảnh thêm từ' la con truc tiep dau G1", g1 && g1.children[tr === "zh" ? 2 : 1] && g1.children[tr === "zh" ? 2 : 1].id === phId, g1 ? (g1.children[tr === "zh" ? 2 : 1] || {}).id : "no G1");
}
// ---------- DOT 3: T3+S11, T4, T8, S8 ----------
for (const tr of ["en", "zh", "tc", "tp"]) {
  const w = loadWindow();
  guest(w, tr); w.eval("go('practice');"); // KHONG flush tay — S11 kiem fill dong bo ngay trong render
  /* SUA 13/12 v300 N4: cum G3/G5/G6 bi park luc mo tab — mo het cum truoc roi moi kiem (khong phai flush tay; S11 van kiem fill dong bo trong render). */
  (function () { ["G1", "G2", "G3", "G4", "G5"].forEach(function (g6x) { var c = w.document.querySelector('#app details.g1-cluster[data-g6="' + g6x + '"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } }); })(); /* SUA v304 S2: G6 da bo */
  const cap = tr[0].toUpperCase() + tr.slice(1);
  const g3 = q(w, '[data-g6="G3"]');
  const g5 = q(w, '[data-g6="G5"]');
  const g6 = q(w, '[data-g6="G6"]');
  const g4x = q(w, '[data-g6="G4"]');
  const vn = q(w, "#videoNewCard" + tr);
  check("T3 [" + tr + "] the Video moi chi ghi video day", vn && /\(\d+ video dạy\)/.test(vn.textContent) && !vn.textContent.includes("giải trí"), vn ? vn.querySelector("h3").textContent : "no card");
  check("T3 [" + tr + "] G3 khong con details Nghe thu dong", !q(w, "#passiveVideo" + cap));
  const ent = q(w, "#videoNewEnt" + tr);
  check("T3 [" + tr + "] video giai tri nam trong G5", ent && g5 && g5.contains(ent), ent ? "in G5=" + g5.contains(ent) : "no div");
  check("S11 [" + tr + "] G5 hien video ngay, khong can flush tay", ent && ent.querySelectorAll(".vrow").length >= 1, ent ? ent.querySelectorAll(".vrow").length : "no div");
  check("T3 [" + tr + "] G5 co dong dan Nghe thu dong", g5 && g5.textContent.includes("Nghe thụ động — chỉ nghe và xem cho vui"));
  /* SUA v304 S2: G6 da bo toan bo (ke ca roleplayAICard) — Luyen tap chi con link AI #s2AiLink/#s2AiGo sang tab Hoi thoai AI (1 cua duy nhat). */
  check("T8 [" + tr + "] khong con cum G6 trong Luyen tap", !g6);
  check("T8 [" + tr + "] khong con the Tro giang rieng #practiceGrpTutor", !q(w, "#practiceGrpTutor"));
  check("T8 [" + tr + "] khong con the Dong vai AI rieng", !q(w, "#roleplayAICard" + tr));
  check("T8 [" + tr + "] khong con nut Tro giang [data-spectutor] trong Luyen tap", qa(w, "[data-spectutor]").length === 0, qa(w, "[data-spectutor]").length);
  check("T8 [" + tr + "] con link AI #s2AiLink/#s2AiGo sang tab Hoi thoai AI", !!q(w, "#s2AiLink") && !!q(w, "#s2AiGo"));
  check("T8 [" + tr + "] bam #s2AiGo sang tab Hoi thoai AI", (function () { const b = q(w, "#s2AiGo"); if (!b) return false; b.click(); const ok = (w.document.querySelector("#app").textContent || "").indexOf("Luyện nói với AI") >= 0 || (w.document.querySelector("#app h2") || {}).textContent === "Luyện nói với AI"; w.eval("go('practice');"); return ok; })());
}
{
  const w = loadWindow();
  practiceText(w, "en");
  const hub = q(w, "#listenHubCard");
  check("T4 hub EN khong con hang 'Nghe chép chính tả'", hub && !hub.textContent.includes("Nghe chép chính tả"));
  const g3 = q(w, '[data-g6="G3"]');
  /* SUA v304 S2: the Nghe chep chinh ta rieng #practiceGrpDict da gop vao muc Nghe G3 — G3 van co "Nghe chép chính tả" (kiem so lan o check sau). */
  check("T4 G3 EN khong con the Nghe chep chinh ta rieng #practiceGrpDict", !q(w, "#practiceGrpDict") && !!g3 && g3.textContent.includes("Nghe chép chính tả"));
  check("T4 G3 EN chi 1 lan 'Nghe chép chính tả'", g3 && (g3.textContent.match(/Nghe chép chính tả/g) || []).length === 1, g3 ? (g3.textContent.match(/Nghe chép chính tả/g) || []).length : "no G3");
}
{
  const w = loadWindow();
  const items = w.eval("pfBuildItems('HSK')");
  const skills = [...new Set(items.map(i => i.skill))];
  check("S8 Tim bai ZH co du 7 skill", ["Từ vựng", "Ngữ pháp", "Nghe", "Nói", "Đọc", "Viết", "Phát âm"].every(s => skills.includes(s)), skills);
  check("S8 Tim bai ZH co muc Ngu phap", items.some(i => i.skill === "Ngữ pháp"), items.filter(i => i.skill === "Ngữ pháp").length);
  check("S8 Tim bai ZH co muc Phat am Pinyin", items.some(i => i.skill === "Phát âm"), items.filter(i => i.skill === "Phát âm").length);
  check("S8 Tim bai ZH co muc Nghe/Noi/Doc/Viet", ["Nghe", "Nói", "Đọc", "Viết"].every(s => skills.includes(s)), skills);
}
// ---------- DOT 4: S2, S3, S4, S5, S13, S14 ----------
{
  const w = loadWindow();
  practiceText(w, "zh");
  /* SUA v304 S2: G3 tach thanh muc ky nang (s2-zh-pron / s2-zh-write) — Mach pinyin o muc Phat am, Viet chu (#zhStrokeCard) o muc Viet; kiem thu tu DOM: Viet chu sau Mach pinyin, ca hai trong G3. */
  const g3 = q(w, '[data-g6="G3"]');
  const els = [...w.document.querySelector("#app").querySelectorAll("*")];
  const pinyinDet = [...w.document.querySelectorAll("#app details")].find(function (d) { return ((d.querySelector("summary") || {}).textContent || "").includes("Mạch pinyin chặng 1"); });
  const strokeDet = q(w, "#zhStrokeCard") && q(w, "#zhStrokeCard").closest("details");
  check("S2 Viet chu ZH sau Mach pinyin trong G3", !!pinyinDet && !!strokeDet && g3.contains(pinyinDet) && g3.contains(strokeDet) && els.indexOf(pinyinDet) < els.indexOf(strokeDet), "pinyin@" + els.indexOf(pinyinDet) + " stroke@" + els.indexOf(strokeDet));
}
{
  const w = loadWindow();
  practiceText(w, "tp");
  /* SUA v304 S2: G3 tach thanh muc ky nang — Viet chu (#tpStrokeCard) + muc Viet (#tpWriteSec) cung trong muc Viet s2-tp-write (thong nhat voi ZH: Viet chu ZH cung o s2-zh-write, khong con cuoi G1). LUU Y: trong muc Viet, details bai Viet dung truoc details Viet chu (scDet@2 sau wrDet@1) — thu tu nay la thiet ke cua S2, parent xem lai neu muon Viet chu dung truoc bai Viet. */
  const g3 = q(w, '[data-g6="G3"]');
  const sc = q(w, "#tpStrokeCard");
  const wr = q(w, "#tpWriteSec");
  const wsec = q(w, "#s2-tp-write");
  check("S3 Viet chu TP o G3 trong muc Viet (v291 S2-A9: thong nhat voi ZH, khong con cuoi G1)", !!sc && !!wr && !!wsec && wsec.contains(sc) && wsec.contains(wr) && !!g3 && g3.contains(wsec), sc ? (sc.parentNode.getAttribute("data-g6") || sc.parentNode.id) : "no tpStrokeCard");
}
for (const tr of ["en", "zh", "tc", "tp"]) {
  const w = loadWindow();
  practiceText(w, tr);
  const g3 = q(w, '[data-g6="G3"]');
  /* SUA v304 S2: G3 tach thanh muc ky nang — muc Phat am la muc dau G3 (#s2-<tr>-pron), the #<tr>PronCard nam trong muc do. */
  const pronSec = q(w, "#s2-" + tr + "-pron");
  const wrap = q(w, "#" + tr + "PronCard");
  check("S4 [" + tr + "] 1 muc Phat am duy nhat o dau G3", !!pronSec && g3 && g3.children[1] === pronSec && pronSec.contains(wrap), pronSec ? "pronSec@" + [...g3.children].indexOf(pronSec) : "no pronSec");
  check("S4 [" + tr + "] muc Phat am co the Day tung am", wrap && !!wrap.querySelector("#" + tr + "PronAreaCard"));
  /* SUA 14/12 v300 vong 2 (funcsep F3): the Am yeu + Bai kiem tra dau vao day du doi khoi Luyen tap sang hub bai phat am — Luyen tap chi con the duong dan ngan (#<tr>PronAreaCard, "Vao muc phat am..."); do that /tmp/probe_pins2m.js: wrap chi co #<tr>PronAreaCard, khong co #<tr>PronWeakCard/#<tr>PronDiagCard, khong co link roadmap nao trong wrap. */
  check("S4 [" + tr + "] Luyen tap KHONG con the Am yeu day du (F3 doi sang hub)", wrap && !wrap.querySelector("#" + tr + "PronWeakCard") && !q(w, "#" + tr + "PronWeakCard"));
  if (tr === "zh") {
    check("S5 [zh] Luyen tap KHONG con the Chan doan day du, cung khong co link rieng ve roadmap (chi co duong vao hub qua the Day tung am)", !q(w, "#zhPronDiagCard") && !q(w, '[data-roadmap-card="zhPronDiagCard"]'));
  } else {
    check("S4 [" + tr + "] Luyen tap KHONG con Bai kiem tra dau vao day du (F3 doi sang hub)", wrap && !wrap.querySelector("#" + tr + "PronDiagCard") && !q(w, "#" + tr + "PronDiagCard"));
  }
  if (tr === "tc" || tr === "tp") {
    check("S5 [" + tr + "] khong con the Noi day du trong Luyen tap", !q(w, "#" + tr + "SpeakCard"));
    /* SUA v304 S2: link Noi ve The gioi cap do doi tu G3 sang G4 (the Luyen Noi — thi noi rieng). */
    const g4s = q(w, '[data-g6="G4"]');
    check("S5 [" + tr + "] G4 co link Noi ve The gioi cap do", g4s && !!g4s.querySelector('[data-roadmap-card="' + tr + 'SpeakCard"]'));
  }
}
/* SUA 14/12 v300 vong 2 (funcsep F3): the Am yeu + the Chan doan day du nay o hub bai phat am theo track — kiem o hub (mo truc tiep, khong qua Luyen tap); do that /tmp/probe_pins2e.js + /tmp/probe_pins2k.js + /tmp/probe_pins2l.js. Dung CHUNG 1 window cho 4 track (file nay da cham timeout 300s — them 4 loadWindow rieng day vuot gioi han). */
{
  const w = loadWindow();
  for (const tr of ["en", "zh", "tc", "tp"]) {
    w.eval("curLesson = null; state.track = '" + tr + "'; state.trackChosen = true; render();");
    if (tr === "zh") w.eval("openLesson({type:'zhPron'})");
    else if (tr === "tp") w.eval("openLesson({type:'tpPron'})");
    else if (tr === "tc") w.eval("openLesson({type:'pron', step:stepById('pron1'), tcStep:'p0'})");
    else w.eval("openLesson({type:'pron', step:stepById('pron1')})");
    const weakDet = (tr === "zh" || tr === "tp") ? "#trackPhHubWeak" : "#phHubWeak";
    const wd = q(w, weakDet); if (wd && !wd.open) { wd.open = true; wd.dispatchEvent(new w.Event("toggle")); }
    check("S4b [" + tr + "] hub bai phat am co the Am yeu day du (#" + tr + "PronWeakCard)", !!q(w, "#" + tr + "PronWeakCard"));
    const diagDet = (tr === "zh" || tr === "tp") ? "#trackPhHubDiag" : "#phHubDiag";
    const dd = q(w, diagDet); if (dd && !dd.open) { dd.open = true; dd.dispatchEvent(new w.Event("toggle")); }
    const diagBtn = tr === "zh" ? '[data-pd-entry="zh"]' : tr === "tp" ? '[data-pd-entry="tp"]' : "#phEntryBtn";
    check("S4c [" + tr + "] hub bai phat am co nut Chan doan day du (" + diagBtn + " trong " + diagDet + ")", !!q(w, diagDet + " " + diagBtn));
  }
}
for (const tr of ["tp", "tc"]) {
  const w = loadWindow();
  roadmapText(w, tr);
  const t = w.document.querySelector("#app").textContent;
  check("S13 [" + tr + "] tieu de ghi ro buoc hien tai o ngay tren", /Các bước học \(\d+\) · bước hiện tại ở ngay trên — đã xong \d+\/\d+ bước học/.test(t));
}
{
  const w = loadWindow();
  roadmapText(w, "zh");
  const t = w.document.querySelector("#app").textContent;
  check("S13 [zh] banner chang ghi ro buoc hien tai o ngay tren", /Đã xong \d+\/\d+ bước học · bước hiện tại ở ngay trên/.test(t));
}
{
  const w = loadWindow();
  const seq = w.eval("zhStageSeq(1).map(function(it){return it.target.title;})");
  let maxRun = 0, run = 0;
  seq.forEach(t => { if (t.indexOf("Ngữ pháp:") === 0) { run++; if (run > maxRun) maxRun = run; } else run = 0; });
  check("S14 [da het] chặng 1 ZH khong con cum ngu phap don (max run <= 3)", maxRun <= 3, maxRun);
  const ov = w.eval("(function(){function words(topic){var d=null; zhStageSets(1).forEach(function(x){if(x.set.topic===topic)d=x;}); return d?d.set.cards.map(function(c){return c.han;}):[];} var sets=['HSK1 — Gia đình và bản thân','HSK1 — Gia đình và xưng hô','HSK1 — Gia đình và sinh hoạt hằng ngày','HSK1 — Người thân và bạn bè']; var all=sets.map(function(t){return words(t);}); var n=0; for(var i=0;i<all.length;i++)for(var j=i+1;j<all.length;j++){n+=all[i].filter(function(x){return all[j].indexOf(x)>=0;}).length;} return n;})()");
  check("S14 [da het] 4 bo Gia dinh khong trung tu nao", ov === 0, ov);
}
// ---------- DOT 5: T5, T6, S7, S6, S10 ----------
{
  // T5
  const w = loadWindow();
  const rt = roadmapText(w, "en");
  check("SUA 20/12 v308 G5: nhan sua 06:22 20/12: 10 Viet + 40 ky nang + 1 Tu vung (khong con 50 Viet); T5 banner chuong 1: 0/58 buoc (7 mo dau · 10 Viet + 40 ky nang + 1 Tu vung Band 0) (SUA 19/12 v308: 0/18->0/58 do Band 0 11->51 buoc; 7 mo dau + 51 = 58)", /0\/58 bước \(7 mở đầu · 10 Viết \+ 40 kỹ năng \+ 1 Từ vựng Band 0\)/.test(rt));
  check("T5 banner khong con '1 Phat am'", !/10 Viết \+ 1 Phát âm/.test(rt));
  check("T5 rbChSteps Band 0 con 51 buoc (SUA 19/12 v308: 11->51 do Đợt A them 40 buoc Band 0)", w.eval("rbChSteps('Band 0').length") === 51, w.eval("rbChSteps('Band 0').length"));
  /* SUA v304 MERGE roadmap: khoi Viet Band 0 nap luoi trong details dong — mo ra roi moi dem. */
  check("T5 khoi Viet Band 0 co 51 dong (SUA 19/12 v308: 11->51 do Đợt A them 40 buoc Band 0)", (function () { const b0 = q(w, '[data-ch-steps="Band 0"]'); if (!b0) return false; const d = b0.closest("details"); if (d && !d.open) { d.open = true; d.dispatchEvent(new w.Event("toggle")); } return b0.querySelectorAll(".path-node").length === 51; })(), q(w, '[data-ch-steps="Band 0"]') ? q(w, '[data-ch-steps="Band 0"]').querySelectorAll(".path-node").length : "no wrap");
  check("T5 khoi Viet Band 0 khong con dong Phat am 44 am", !/44 âm/.test(q(w, '[data-ch-steps="Band 0"]').textContent));
  // T6
  check("T6 milestone TP ch0: tieu de tinh huong nguoi la", w.eval("MILESTONES.tp[0].title") === "Nói: Chào hỏi và giới thiệu với người lạ");
  check("T6 milestone TP ch0: situation noi nguoi la", /người lạ/.test(w.eval("MILESTONES.tp[0].situation")));
  check("T6 milestone TP ch0: co cau hoi ten moi", w.eval("MILESTONES.tp[0].example.map(function(e){return e.t;}).join('|')").indexOf("이름이 뭐예요?") >= 0);
  check("T6 milestone TP ch0: khong chep dong 'Toi la hoc sinh' cua s0", w.eval("MILESTONES.tp[0].example.map(function(e){return e.t;}).join('|')").indexOf("저는 학생입니다.") < 0);
  check("T6 s0/s1 giu nguyen (TP_SPEAK[0] van la chao hoi lop hoc)", w.eval("TP_SPEAK[0].title") === "Chào hỏi bằng tiếng Hàn");
  // S7 — cấu trúc
  check("S7 7 buoc dau: pron1,classroom,gram0,listen0,speak0,gram1,read0", JSON.stringify(w.eval("RB_CH1_STEPS.filter(function(s){return s.id!=='test';}).map(function(s){return s.id;})")) === JSON.stringify(["pron1", "classroom", "gram0", "listen0", "speak0", "gram1", "read0"]));
  check("S7 speak0 kind speak, speakIdx 30", w.eval("stepById('speak0').kind") === "speak" && w.eval("stepById('speak0').speakIdx") === 30);
  check("S7 gram2 khong con trong RB_CH1_STEPS", !w.eval("RB_CH1_STEPS.some(function(s){return s.id==='gram2';})"));
  check("S7 cong mo kiem tra 41/51 buoc mo dau (Band 0) (SUA 19/12 v308: 9/11->41/51 do Đợt A Band 0 11->51 buoc, ceil(0,8*51)=41; SUA 07/12 v286: 6/7->9/11 do T1 §3.3; RB_CH1_GATE_NEED {need:6,total:7} chi con la tham chieu cu)", w.eval("rbGateSteps('Band 0').length") === 51 && w.eval("learningSteps().length") === 7);
  check("S7 chuong 2 co buoc gram2 (grammar, gIdx 2)", w.eval("rbChSteps('Band 2,0').some(function(s){return s.lesson && s.lesson.type==='grammar' && s.lesson.gIdx===2 && s.title.indexOf('Tôi tên là')===0;})"));
  check("S7 RB_NEW_GRAMMAR[2].level = Band 2,0", w.eval("RB_NEW_GRAMMAR[2].level") === "Band 2,0");
  check("S7 guidebook chuong 1 khong con 'Toi ten la'", w.eval("RB_CH1_GUIDEBOOK.grammar.join('|')").indexOf("Tôi tên là") < 0);
  check("S7 guidebook chuong 2 co 'Toi ten la' len dau", w.eval("CL_GUIDEBOOKS['Band 2,0'].grammar[0]") === "Tôi tên là... (My name is...)");
  // S7 — G2 practice tách theo level
  const pt = practiceText(w, "en");
  check("S7 G2: Tram nen tang Band 0 · 2 tram", /Trạm nền tảng Band 0 · 2 trạm/.test(pt));
  check("S7 G2: Tram nen tang Band 2,0 · 1 tram", /Trạm nền tảng Band 2,0 · 1 trạm/.test(pt));
  // S6 — home + mypath
  const ht = homeText(w, "en");
  check("S6 home khach: khong con nut #entryStartBtn", !q(w, "#entryStartBtn"));
  check("S6 home khach: co link #entryToMyPath", !!q(w, "#entryToMyPath"));
  /* SUA v304 S1: home gon — khong con nut "Bỏ qua, học từ đầu"; nut chinh la "Học tiếp: đọc đúng 44 âm tiếng Anh →". */
  check("S6 home khach: khong con nut Bo qua, hoc tu dau", !/Bỏ qua/.test(ht) && !!q(w, "#nextBtn") && q(w, "#nextBtn").textContent.indexOf("Học tiếp:") === 0, q(w, "#nextBtn") ? q(w, "#nextBtn").textContent : "no #nextBtn");
  const mt = mypathText(w, "en");
  /* SUA v304 S1: go('mypath') redirect sang Ban do — nut kiem tra dau vao la #mapEntryBtn tren Ban do; the #myPathEntry cu khong con. */
  check("S6 mypath khach: redirect sang Ban do, co nut kiem tra dau vao #mapEntryBtn", (w.document.querySelector("#app h2") || {}).textContent === "Thế giới cấp độ" && !!q(w, "#mapEntryBtn"));
  check("S6 mypath khach: the #myPathEntry cu khong con", !q(w, "#myPathEntry") && !q(w, "#myPathEntryBtn"));
  // S6 — roadmap chương 1
  roadmapText(w, "en");
  check("S6 roadmap ch1: khong con nut #mapCh1", !q(w, "#mapCh1"));
  const ch1 = q(w, "section.forest-band-1");
  const sums = [...ch1.querySelectorAll("details > summary")].map(s => s.textContent.trim());
  check("S6 roadmap ch1: 1 details 'Ghi chú lộ trình + Sổ tay chương'", sums.filter(s => s === "Ghi chú lộ trình + Sổ tay chương").length === 1, sums);
  check("S6 roadmap ch1: khong con details rieng 'Ghi chú lộ trình'/'Nội dung sổ tay chương'", !sums.some(s => s === "Ghi chú lộ trình" || s === "Nội dung sổ tay chương"));
  const b0wrap = q(w, '[data-ch-steps="Band 0"]');
  check("S6 roadmap ch1: khoi Viet Band 0 nam trong <details> dong san", !!b0wrap.closest("details") && !b0wrap.closest("details").open);
  // S6 — nút Sổ tay chương vẫn mở được details đã gộp
  const gbBtn = q(w, '[data-gbopen="Band 0"]');
  if (gbBtn) gbBtn.click();
  check("S6 nut So tay chuong mo duoc details da gop", !!q(w, '[data-cl-gb="Band 0"]') && q(w, '[data-cl-gb="Band 0"]').open);
  // S10 — 4 lộ trình cùng kiểu bố cục
  for (const tr of ["en", "zh", "tc", "tp"]) {
    const w2 = loadWindow();
    roadmapText(w2, tr);
    check("S10 [" + tr + "] lo trinh dung .path-v (1 cot)", qa(w2, ".path-v").length >= 1, qa(w2, ".path-v").length);
    check("S10 [" + tr + "] khong co .duo-path", qa(w2, ".duo-path").length === 0);
    check("S10 [" + tr + "] nut buoc cung kieu button.path-node trong .path-v", qa(w2, ".path-v .path-node").length >= 1);
  }
}
{
  // S7 — lái bài Nói speak0 tới khi xong (đường người học thật)
  const w = loadWindow();
  guest(w, "en");
  w.eval("openStep(stepById('speak0'), {noNudge:true});");
  check("S7 bai Noi mo duoc (tieu de Greetings)", /Greetings/.test(w.document.querySelector("#app").textContent));
  const th = q(w, "#spTheoryGo"); if (th) th.click();
  check("S7 bai Noi: qua ly thuyet toi man luyen noi", !!q(w, "#spStart"));
  const ss = q(w, "#spStart"); if (ss) ss.click();
  let guard = 0;
  while (guard++ < 12) {
    const app = w.document.querySelector("#app");
    if (/Hoàn thành bài luyện!/.test(app.textContent)) break;
    const qi = w.eval("curLesson ? (curLesson.qi || 0) : -1");
    if (qi < 0) break;
    const ans = w.eval("(function(){var s=window.__C.speaking[30]; var l=curLesson; if(!l) return -1; var q=s.quiz[l.qi || 0]; return q?q.a:-1;})()");
    if (ans < 0) break;
    const opt = q(w, '.q-opt[data-i="' + ans + '"]');
    if (!opt) break;
    opt.click();
    const nx = q(w, "#quizNext"); if (nx) nx.click();
  }
  check("S7 bai Noi: xong quiz, hien tong ket", /Hoàn thành bài luyện!/.test(w.document.querySelector("#app").textContent));
  check("S7 bai Noi: buoc ch1:speak0 danh dau xong", w.eval("!!(state.progress['ch1:speak0'] && state.progress['ch1:speak0'].done)"));
  const ns = q(w, "#btnNextStep");
  check("S7 bai Noi: nut tong ket la 'Bài tiếp theo →'", !!ns && ns.textContent.indexOf("Bài tiếp theo") === 0, ns ? ns.textContent : null);
  // S7 — cầu nối done gram2 cũ
  check("S7 cau noi: tien trinh ch1:gram2 cu van tinh xong o chuong 2", w.eval("(function(){ state.progress['ch1:gram2']={done:true,at:1}; var st=rbChSteps('Band 2,0').filter(function(s){return s.doneKey==='gram2';})[0]; return rbStepDone(st); })()"));
}

// ---------- DOT 6: S1 — chặng 450 TC đan xen ----------
{
  const w = loadWindow();
  const st = w.eval("TC_STAGES[1].steps"); /* SUA 19/12 v308: TC_STAGES[0]->[1]: chang 450 nay o index 1 do them chang 200 dung truoc */
  const kind = id => ({ p: "pron", v: "vocab", g: "gram", l: "listen", r: "read", s: "speak", w: "write", o: "role", c: "check", x: "strategy" }[id[0]] || (id[0] === "m" ? "mock" : "?")); /* SUA 19/12 v308: them x->strategy: chang 450 co 2 buoc chien luoc x0,x1 */
  const counts = {};
  st.forEach(id => { const k = kind(id); counts[k] = (counts[k] || 0) + 1; });
  check("S1 du 306 buoc, khong trung (SUA 19/12 v308: 304->306 do Đợt A TC them 2 buoc chien luoc x0,x1 vao chang 450; SUA 02/12 v273: +14 bai Viet w14-w27, 298->301; SUA 29/11 v268 V2/V3: +g22+g38); SUA 04/12 v280: buoc TC 301->304 (804->807)", st.length === 306 && new Set(st).size === 306, st.length);
  check("S1 du tung loai: vocab 199, listen 40, read 31, gram 8, speak 3, write 8, role 9, pron 4, strategy 2, check 1, mock 1 (SUA 19/12 v308: them strategy 2 (x0,x1); cac loai khac giu nguyen; SUA 04/12 v280: vocab 196->199, +v378,v379,v380; SUA 02/12 v273: write 5->8, +w14,w15,w24; SUA 29/11 v268 V2/V3: gram 6->8, +g22+g38)",
    counts.vocab === 199 && counts.listen === 40 && counts.read === 31 && counts.gram === 8 && counts.speak === 3 && counts.write === 8 && counts.role === 9 && counts.pron === 4 && counts.strategy === 2 && counts.check === 1 && counts.mock === 1, counts);
  check("S1 neo dau [p0,p4,p5]", st[0] === "p0" && st[1] === "p4" && st[2] === "p5", st.slice(0, 3));
  check("S1 neo duoi [r126,r62,s8,o32,c0,m450]", JSON.stringify(st.slice(-6)) === JSON.stringify(["r126", "r62", "s8", "o32", "c0", "m450"]), st.slice(-6));
  check("S1 X5-order r126<s8<o32<c0 giu nguyen", st.indexOf("r126") < st.indexOf("s8") && st.indexOf("s8") < st.indexOf("o32") && st.indexOf("o32") < st.indexOf("c0"));
  check("S1 p8 (on am) o vi tri 89 (SUA 20/12 v308 vong 3 (integrator): 13->89 do that runtime — fix_01 dan xen lai chang 450 (guard 304->306, ORDER += 'x') day p8 tu 13 xuong 89; SUA 19/12 v308: dan xen lai voi 306 buoc chang 450 moi, p8 84->13; SUA 04/12 v280: dan xen lai voi 304 buoc, p8 81->84; SUA 02/12 v273: dan xen lai voi 301 buoc, p8 84->81; SUA 29/11 v268: dan xen lai, pin X3 moi)", st.indexOf("p8") === 89, st.indexOf("p8"));
  const maxRun = {};
  let cur = null, n = 0;
  st.forEach(id => { const k = kind(id); if (k === cur) n++; else { if (cur) maxRun[cur] = Math.max(maxRun[cur] || 0, n); cur = k; n = 1; } });
  if (cur) maxRun[cur] = Math.max(maxRun[cur] || 0, n);
  check("S1 khong con cum don: vocab<=3, listen<=1, speak<=1, role<=1, write<=1, gram<=1",
    maxRun.vocab <= 3 && maxRun.listen <= 1 && maxRun.speak <= 1 && maxRun.role <= 1 && maxRun.write <= 1 && maxRun.gram <= 1, maxRun);
  check("S1 ngu phap rai deu theo chum (SUA 21/12 v311 run13-fix: thu tu cu g0<g1<g6<g3<g12<g16 + spread >190 la cua dan xen cu v280/v308; gom chum L-09 xep ngu phap theo chu de nen thu tu g doi — moi chum co >=1 ngu phap (1/1/1/5), ngu phap dau @5, cuoi @291, span 286, khong 2 ngu phap lien nhau; do that runtime 21/12)",
    (function () { const rg = w.eval("TC_CH_CLUSTER_RANGES[450]"); if (!rg || rg.length !== 4) return false; const per = rg.map(r => st.slice(r.start, r.end + 1).filter(id => id[0] === "g").length); const gi = st.map((id, i) => id[0] === "g" ? i : -1).filter(i => i >= 0); return per.every(n => n >= 1) && gi[0] <= 10 && gi[gi.length - 1] >= 280 && gi[gi.length - 1] - gi[0] >= 250; })(), ["g0", "g1", "g6", "g3", "g12", "g16", "g22", "g38"].map(g => st.indexOf(g)));
  check("S1 Noi/Viet/Nhap vai khong con don cuoi: s0,s1,w0..w10,w14,w15,w24,o0..o7 deu truoc vi tri 300 (SUA 21/12 v311 run13-fix: bien 288=306-18 la cua dan xen cu; gom chum L-09 giu nguyen tail khoa 6 muc [r126,r62,s8,o32,c0,m450] o 300-305 nen bien moi la 300 — max thuc o7@294; 18 buoc cuoi tron loai, khong cum ky nang; do that runtime 21/12)",
    ["s0", "s1", "w0", "w1", "w8", "w9", "w10", "w14", "w15", "w24", "o0", "o7"].every(id => st.indexOf(id) < 300 && st.indexOf(id) > 0),
    ["s0", "s1", "w0", "w1", "w8", "w9", "w10", "o0", "o7"].map(id => st.indexOf(id)));
  check("S1 thu tu trong tung loai giu nguyen (on dinh, theo snapshot v311 — thu tu chang 450 sau gom chum L-09/L-10, do that tu runtime, luu scratch-v308/s1_expected_order_v311.json; SUA 21/12 v311 run13-fix: snapshot v308 chi dung cho dan xen cu, tap buoc giong het 306/306 chi khac thu tu)", JSON.stringify(st) === JSON.stringify(JSON.parse(fs.readFileSync("/home/hatch/workspace/ielts-rebuild/scratch-v308/s1_expected_order_v311.json", "utf8"))));
  check("SUA 31/12 v332: chang TC [148,306,173,192,143,148]->[149,306,174,192,143,148] do +2 muc g58/g59 A13 (g59 chang 200, g58 chang 600); S1 cac chang TC khac ([149,306,174,192,143,148]; SUA 21/12 v310 GĐ3: 1104->1110 do F3 +6 tram TC; SUA 19/12 v308: 6 chang sau Đợt A: 200=148, 450=306 (pin o tren), 600=173, 750=192, 900=143, 960=148; SUA 08/12 v287 F-D B21: chang 600 +p12, 807->808; SUA 04/12 v280: khoi phuc assertion bi mat — chang 600/750/900 giu 171/189/143)", w.eval("TC_STAGES[0].steps.length") === 149 && w.eval("TC_STAGES[2].steps.length") === 174 && w.eval("TC_STAGES[3].steps.length") === 192 && w.eval("TC_STAGES[4].steps.length") === 143 && w.eval("TC_STAGES[5].steps.length") === 148, w.eval("TC_STAGES.map(function(s){return s.steps.length;})"));
  check("S1 roadmap TC hien buoc g0 giua chang (tieu de bai ngu phap) (SUA 19/12 v308: mo rong chang 450 (node 1) truoc khi doc text — chang 450 khong con la chang dau nen than chang nap luoi)", (function () { roadmapText(w, "tc"); const node = w.document.querySelector('[data-stage-node="1"]'); if (node) node.click(); return w.document.querySelector("#app").textContent.includes("Thì hiện tại và quá khứ trong email công sở"); })());
}
{
  // C2 — đo lại bước 1 thẻ từ ZH: v261 nói 6 nút + nút "Nghe lại"; trên nháp
  // v266 không còn nút "Nghe lại"/"Nghe kỹ" nào, chỉ còn 5 nút (✕ + 4 hành
  // động: Tiếp tục, video người bản địa, Nghe, Xem cách viết). Cả 4 đều là
  // nội dung học riêng của bước 1 theo luật thẻ v108c/v118b/v120 (video +
  // nét chữ chỉ ở bước 1) nên giữ nguyên, không gộp. EN cùng cấu trúc 4 nút.
  const w = loadWindow();
  guest(w, "zh");
  const zhKey = w.eval("zhStageSets(1)[0].key");
  w.eval("openLesson({type:'zhVocab', setKey:'" + zhKey + "'});");
  const zhBtns = qa(w, "#app button").map(b => b.textContent.trim());
  check("C2 [zh] buoc 1 the tu khong con 6 nut (do duoc 5)", zhBtns.length === 5, zhBtns);
  check("C2 [zh] buoc 1 khong co nut 'Nghe lại'/'Nghe kỹ'", !zhBtns.some(t => t.includes("Nghe lại") || t.includes("Nghe kỹ")));
  check("C2 [zh] buoc 1 co du 4 nut hanh dong buoc 1 (Tiep tuc, video, Nghe, Viet chu)", zhBtns.some(t => t.includes("Tiếp tục")) && zhBtns.some(t => t.includes("người bản địa")) && zhBtns.some(t => t.includes("Nghe")) && zhBtns.some(t => t.includes("Xem cách viết")), zhBtns);
  const w2 = loadWindow();
  guest(w2, "en");
  w2.eval("openLesson({type:'vocab', setIdx:0});");
  const enBtns = qa(w2, "#app button").map(b => b.textContent.trim());
  check("C2 [en] buoc 1 the tu cung cau truc 4 nut (khong thua ZH qua 1 nut viet chu)", enBtns.length === 4, enBtns);
}

console.log("\n" + PASS + " PASS, " + FAIL + " FAIL");
process.exit(FAIL ? 1 : 0);
