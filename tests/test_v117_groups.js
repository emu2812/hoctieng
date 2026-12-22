/* Probe v117 P1 — Luyện tập chia thành 5 nhóm G1-G5 (Bùi lệnh 19:01 08/11).
   v304 S2: BO G6 (Tro chuyen AI) khoi Luyen tap — AI chi con 1 cua duy nhat la
   tab Hoi thoai AI (#s2AiLink "Mở Hội thoại AI →"). "Ôn điểm yếu" doi sang tab
   Ôn tập (#s2WeakRow). Nghe chép gộp vào mục Nghe trong G3 (#practiceGrpDict
   không còn). Harness chép theo test_v113_g1_groups.js: jsdom + eval config.js,
   content.js, content-new.js, inline index.html, 6 file g71_*.js.
   Assert theo THIẾT KẾ:
   - Mỗi track (EN/ZH/TC/TP): đúng 5 nhóm G1-G5, đúng thứ tự, đúng tiêu đề,
     luật 1-mở (tối đa 1 nhóm mở), G5 luôn đóng khi mới vào.
   - Nội dung gom đúng nhóm: EN G1 từ vựng, G2 ngữ pháp, G3 nghe-nói-đọc-viết
     (hub Nghe + video mới nguyên thẻ), G4 thi (thi thử + kiểm tra đầu vào +
     ván thử 5 câu), G5 giải trí.
   - ZH/TC/TP: hub Nghe ghi rõ vì sao thiếu (không lặng lẽ vắng mặt).
   - Tìm bài/Vào nhanh + Lớp học giữ NGOÀI nhóm; Ôn điểm yếu ở tab Ôn tập.
   Chạy: PROBE_BASE=.../dryrun-merge NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v117_groups.js
   tại ~/workspace/ielts-rebuild/ (mặc định PROBE_BASE = cây thật). */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const TREE = process.env.PROBE_BASE || "/home/hatch/workspace/ielts-rebuild";
const htmlSrc = fs.readFileSync(TREE + "/index.html", "utf8");
const configSrc = fs.readFileSync(TREE + "/config.js", "utf8");
const contentSrc = fs.readFileSync(TREE + "/content.js", "utf8");
const contentNewSrc = fs.readFileSync(TREE + "/content-new.js", "utf8");
const g71Src = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"]
  .map(function (f) { return fs.readFileSync(TREE + "/" + f, "utf8"); });
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);

const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
let evalErr = "";
try { w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n" + g71Src.join("\n")); }
catch (e) { evalErr = e.message; }
console.log("EVAL_OK=" + (evalErr === "") + (evalErr ? " ERR=" + evalErr : ""));
console.log("MD5_INDEX=" + require("crypto").createHash("md5").update(htmlSrc).digest("hex"));

function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function norm(s) { return String(s || "").replace(/\s+/g, " ").trim(); }
let fails = 0, passes = 0;
function check(name, ok, extra) {
  if (ok) { passes++; console.log("PASS " + name + (extra ? " | " + extra : "")); }
  else { fails++; console.log("FAIL " + name + (extra ? " | " + extra : "")); }
}

const d = w.document;
const app = d.querySelector("#app");
function groups() {
  return Array.prototype.slice.call(app.querySelectorAll("details.g1-cluster"))
    .map(function (el) {
      const sm = el.querySelector(":scope > summary");
      return { key: el.getAttribute("data-g6"), open: !!el.open, text: norm(sm ? sm.textContent : "").slice(0, 60), el: el };
    });
}
function groupCheck(track) {
  const cs = groups();
  const keys = cs.map(function (c) { return c.key; });
  check("groups-" + track + "-keys", JSON.stringify(keys) === JSON.stringify(["G1", "G2", "G3", "G4", "G5"]),
    "got=[" + keys.join(",") + "]");
  const titles = cs.map(function (c) { return c.text; }).join(" | ");
  /* SUA 29/11 v267 WB T13: bo tien to "G1 ·" khoi tieu de cum — chi con ten tran.
     SUA v304 S2: bo G6 — khong con "Trò chuyện AI" trong Luyen tap. */
  check("groups-" + track + "-titles", titles.indexOf("Từ vựng") === 0 && titles.indexOf("Ngữ pháp") > 0 && titles.indexOf("Luyện nghe-nói-đọc-viết") > 0 && titles.indexOf("Thi") > 0 && titles.indexOf("Giải trí") > 0 && titles.indexOf("Trò chuyện AI") < 0 && titles.indexOf("G1 ·") < 0, titles);
  const open = cs.filter(function (c) { return c.open; });
  check("groups-" + track + "-one-open", open.length <= 1,
    "open=[" + open.map(function (c) { return c.key; }).join(",") + "]");
  const g5 = cs.find(function (c) { return c.key === "G5"; });
  check("groups-" + track + "-G5-closed", !!g5 && !g5.open);
  const g4 = cs.find(function (c) { return c.key === "G4"; });
  if (g4) {
    /* SUA 22/12 v313 GD3 (muc 5 khu tru): cum G1–G5 nay nam trong #s2SkillFold (dong mac dinh) — do vi tri cua FOLD trong #app + vi tri G4 trong fold (van 3 cum truoc no). */
    const fold = app.querySelector("#s2SkillFold");
    const kids = Array.prototype.slice.call(app.children);
    const idx = fold ? kids.indexOf(fold) : -1;
    const foldClusters = fold ? Array.prototype.slice.call(fold.querySelectorAll("details.g1-cluster")) : [];
    const before = foldClusters.indexOf(g4.el) >= 0 ? foldClusters.slice(0, foldClusters.indexOf(g4.el)).length : -1;
    check("groups-" + track + "-G4-near-top", idx >= 0 && idx < 12 && before === 3,
      "foldIndex=" + idx + " groupsBefore=" + before);
  }
  return cs;
}
function inGroup(key, sel) {
  const g = app.querySelector('[data-g6="' + key + '"]');
  return !!g && !!g.querySelector(sel);
}
function outsideGroups(sel) {
  const el = d.querySelector(sel);
  if (!el) return false;
  let p = el;
  while (p) { if (p.getAttribute && p.getAttribute("data-g6")) return false; p = p.parentNode; }
  return true;
}
/* SUA 13/12 v300 N4: cum Luyen tap bi park luc mo tab — mo het 5 cum truoc roi moi
   dem nhom ben trong (dong cum khong park lai, noi dung van o trong DOM). */
function openAllClusters() {
  ["G1", "G2", "G3", "G4", "G5"].forEach(function (k) {
    var c = app.querySelector('[data-g6="' + k + '"]');
    if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); }
  });
}

(async function () {
  try { const lg = d.querySelector("#landGuest"); if (lg) lg.click(); const le = d.querySelector("#landEn"); if (le) le.click(); } catch (e) {}
  await sleep(50);
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; render();"); } catch (e) { console.log("LAND_ERR " + e.message); }
  await sleep(50);
  const go = async function (expr) { try { w.eval(expr); } catch (e) { console.log("GO_ERR " + expr + " " + e.message); } await sleep(60); };

  // ---- Nguồn: không còn cụm K, tiêu đề K0/K9 đã bỏ ----
  check("src-no-K-clusters", htmlSrc.indexOf('mkCluster("K') < 0 && htmlSrc.indexOf('data-g1="K') < 0);
  check("src-no-K0-title", htmlSrc.indexOf("K0 · Tìm bài") < 0 && htmlSrc.indexOf("K9 · Giải trí") < 0);
  check("src-g6-attr", htmlSrc.indexOf('data-g6') > 0 && htmlSrc.indexOf('setAttribute("data-g6"') > 0);

  // ---- EN ----
  await go("state.track='en'; go('practice')");
  groupCheck("en");
  openAllClusters(); /* SUA 13/12 v300 N4: mo het cum truoc roi moi kiem nhom ben trong */
  check("en-G1-vocab", inGroup("G1", "#practiceGrpVocab"));
  check("en-G2-gram", inGroup("G2", "#practiceGrpGram"));
  check("en-G3-listen", inGroup("G3", "#practiceGrpListen") && inGroup("G3", "#listenHubCard"));
  /* SUA v304 S2: #practiceGrpDict da gop vao muc Nghe trong G3 — khong con the
     tu dien rieng; nghe chep van co trong muc Nghe gop, Doc/Noi/Viet/Go con du. */
  check("en-G3-dict-read-speak-write", !d.querySelector("#practiceGrpDict") && inGroup("G3", "#practiceGrpRead") && inGroup("G3", "#practiceGrpSpeak") && inGroup("G3", "#practiceGrpWrite") && inGroup("G3", "#practiceGrpTyping") && (function () { const g = app.querySelector('[data-g6="G3"]'); return !!g && norm(g.textContent).indexOf("Nghe chép chính tả") >= 0; })());
  check("en-G3-video-whole", inGroup("G3", "#videoNewCarden") && inGroup("G3", "#myListenLinkBox"),
    "video moi nguyen the (link tu gan nam trong the) vao G3");
  check("en-G4-exam-entry", inGroup("G4", "#practiceGrpExam") && !inGroup("G4", "#practiceGrpEntry"),
    "Thi thu van o G4; kiem tra dau vao doi sang Lo trinh ca nhan (funcsep F1 v300 — SUA 14/12 v300 vong 2)");
  await go("go('mypath')");
  check("en-entry-in-mypath", w.eval("curTab") === "roadmap" && !!d.querySelector("#mapEntryBtn") && (function () { d.querySelector("#mapEntryBtn").click(); return w.eval("curLesson && curLesson.type") === "entryPlace"; })(),
    "S1: go('mypath') redirect sang roadmap; kiem tra dau vao la nut #mapEntryBtn tren Ban do, mo entryPlace");
  await go("state.track='en'; go('practice')");
  openAllClusters(); /* khoi phuc cum cho cac check sau */
  check("en-G5-trial", inGroup("G5", "#u7PlayNowPractice"), "van thu 5 cau (game) vao G5 Giai tri, khong phai G4 Thi (SUA 10/12 v290 W2 S2-A10)");
  check("en-G5-ent", inGroup("G5", "#u7PlayCardPractice"));
  /* SUA v304 S2: bo G6 — AI chi con 1 cua duy nhat la tab Hoi thoai AI. */
  check("en-G6-removed", !app.querySelector('[data-g6="G6"]') && !d.querySelector("#practiceGrpTutor") && !d.querySelector("#tutorCarden") && !d.querySelector('[data-tutorfloat="en"]'));
  check("en-G6-ai-link", !!d.querySelector("#s2AiLink") && !!d.querySelector("#s2AiGo") && (function () { d.querySelector("#s2AiGo").click(); return w.eval("curTab") === "native"; })(), "nut #s2AiGo trong the #s2AiLink mo tab Hoi thoai AI");
  await go("state.track='en'; go('practice')");
  check("en-filter-outside", !!d.querySelector("#practiceFilterCard") && outsideGroups("#practiceFilterCard"));
  /* SUA v304 S2: "Ôn điểm yếu" doi sang tab Ôn tập (#s2WeakRow, hang thuong). */
  check("en-weak-in-review", !d.querySelector("#practiceGrpWeak") && (function () { w.eval("state.track='en'; go('review')"); const r = d.querySelector("#s2WeakRow"); if (!r) return false; const b = r.querySelector("button"); return !!b && !b.classList.contains("btn-primary"); })());
  await go("state.track='en'; go('practice')"); openAllClusters(); /* ve lai Luyen tap: weak-check vua sang tab review */
  check("en-class-outside", !!d.querySelector("#practiceGrpClass") && outsideGroups("#practiceGrpClass"));
  check("en-hub-no-missing-note", (function () { const h = d.querySelector("#listenHubCard"); return !!h && norm(h.textContent).indexOf("Chưa có ở track này") < 0; })(), "EN du 8 hang nen khong co ghi chu thieu" /* SUA v246: hub EN 7 -> 8 hang */);
  // v117b L1c: listenHubGo video -> mo thang khong gian nghe chep video VOA (khong mo G3 nua)
  w.eval("listenHubGo('en','video')");
  await sleep(30);
  check("en-hubgo-video-opens-workspace", !!d.querySelector("#wsAutoStopBtn") && !!d.querySelector("#wsTransCol"), "hub video mo workspace VOA");

  // ---- ZH ----
  await go("state.track='zh'; go('practice')");
  groupCheck("zh");
  openAllClusters(); /* SUA 13/12 v300 N4: mo het cum truoc roi moi kiem nhom ben trong */
  check("zh-G1-dict-face", inGroup("G1", "#zhDictCard") && inGroup("G1", "#zhFaceCard"));
  check("zh-G3-hub-video", inGroup("G3", "#listenHubCard") && inGroup("G3", "#videoNewCardzh"));
  check("zh-G3-no-split-link", inGroup("G3", "#myListenLinkBox"), "link tu gan nam trong the video G3, khong tach rieng");
  check("zh-G4-exam", (function () { const g = app.querySelector('[data-g6="G4"]'); return !!g && norm(g.textContent).indexOf("Thi") >= 0; })());
  check("zh-G5-game", inGroup("G5", "#zhGameCardPractice"));
  /* SUA v304 S2: bo G6 — AI chi con 1 cua duy nhat la tab Hoi thoai AI. */
  check("zh-G6-removed", !app.querySelector('[data-g6="G6"]') && !d.querySelector("#tutorCardzh") && !d.querySelector('[data-tutorfloat="zh"]'));
  check("zh-G6-ai-link", !!d.querySelector("#s2AiLink") && !!d.querySelector("#s2AiGo") && (function () { d.querySelector("#s2AiGo").click(); return w.eval("curTab") === "native"; })());
  await go("state.track='zh'; go('practice')"); openAllClusters(); /* cum bi park khi mo tab lai */
  check("zh-hub-note", (function () { const h = d.querySelector("#listenHubCard"); return !!h && norm(h.textContent).indexOf("Chưa có ở track này") < 0 && norm(h.textContent).indexOf("Nghe chép chính tả") >= 0; })(), "hub ZH du 8 hang, khong con ghi chu thieu (SUA v246: note ZH rong)");
  /* SUA v304 S2: "Ôn điểm yếu" doi sang tab Ôn tập (#s2WeakRow, hang thuong). */
  check("zh-entry-outside", !!d.querySelector("#typeEntryRow") && outsideGroups("#typeEntryRow"));
  check("zh-weak-in-review", !d.querySelector("#zhWeakCard") && (function () { w.eval("state.track='zh'; go('review')"); const r = d.querySelector("#s2WeakRow"); if (!r) return false; const b = r.querySelector("button"); return !!b && !b.classList.contains("btn-primary"); })());

  // ---- TC ----
  await go("state.track='tc'; go('practice')");
  groupCheck("tc");
  openAllClusters(); /* SUA 13/12 v300 N4: mo het cum truoc roi moi kiem nhom ben trong */
  check("tc-G1-vocab", inGroup("G1", "#tcVocabGroups"));
  check("tc-G3-hub-video", inGroup("G3", "#listenHubCard") && inGroup("G3", "#videoNewCardtc"));
  check("tc-G4-mock", (function () { const g = app.querySelector('[data-g6="G4"]'); return !!g && norm(g.textContent).indexOf("Thi thử") >= 0; })());
  check("tc-G5-game", inGroup("G5", "#tcGameCardPractice"));
  /* SUA v304 S2: bo G6 — AI chi con 1 cua duy nhat la tab Hoi thoai AI. */
  check("tc-G6-removed", !app.querySelector('[data-g6="G6"]') && !d.querySelector("#tutorCardtc") && !d.querySelector('[data-tutorfloat="tc"]'));
  check("tc-G6-ai-link", !!d.querySelector("#s2AiLink") && !!d.querySelector("#s2AiGo") && (function () { d.querySelector("#s2AiGo").click(); return w.eval("curTab") === "native"; })());
  await go("state.track='tc'; go('practice')"); openAllClusters(); /* cum bi park khi mo tab lai */
  check("tc-hub-note", (function () { const h = d.querySelector("#listenHubCard"); return !!h && norm(h.textContent).indexOf("Chưa có ở track này") < 0 && norm(h.textContent).indexOf("Nghe thụ động") >= 0; })()); /* SUA v246: note TC rong, khong con ghi chu thieu */
  /* SUA v304 S2: "Ôn điểm yếu" doi sang tab Ôn tập (#s2WeakRow, hang thuong). */
  check("tc-weak-in-review", !d.querySelector("#tcWeakCard") && (function () { w.eval("state.track='tc'; go('review')"); const r = d.querySelector("#s2WeakRow"); if (!r) return false; const b = r.querySelector("button"); return !!b && !b.classList.contains("btn-primary"); })());

  // ---- TP ----
  await go("state.track='tp'; go('practice')");
  groupCheck("tp");
  openAllClusters(); /* SUA 13/12 v300 N4: mo het cum truoc roi moi kiem nhom ben trong */
  check("tp-G1-hangul", (function () { const g = app.querySelector('[data-g6="G1"]'); return !!g && norm(g.textContent).indexOf("Hangul") >= 0 && !!g.querySelector("#tpVocabGroups"); })());
  check("tp-G3-hub-video", inGroup("G3", "#listenHubCard") && inGroup("G3", "#videoNewCardtp"));
  check("tp-G3-write", (function () { const g = app.querySelector('[data-g6="G3"]'); return !!g && norm(g.textContent).indexOf("TOPIK II") >= 0; })(), "Viet TOPIK II vao G3 nghe-noi-doc-viet");
  check("tp-G4-mock", (function () { const g = app.querySelector('[data-g6="G4"]'); return !!g && norm(g.textContent).indexOf("Thi thử") >= 0; })());
  check("tp-G5-fun", inGroup("G5", "#tpFunVideoPractice"));
  /* SUA v304 S2: bo G6 — AI chi con 1 cua duy nhat la tab Hoi thoai AI. */
  check("tp-G6-removed", !app.querySelector('[data-g6="G6"]') && !d.querySelector("#tutorCardtp") && !d.querySelector('[data-tutorfloat="tp"]'));
  check("tp-G6-ai-link", !!d.querySelector("#s2AiLink") && !!d.querySelector("#s2AiGo") && (function () { d.querySelector("#s2AiGo").click(); return w.eval("curTab") === "native"; })());
  await go("state.track='tp'; go('practice')"); openAllClusters(); /* cum bi park khi mo tab lai */
  check("tp-hub-note", (function () { const h = d.querySelector("#listenHubCard"); return !!h && norm(h.textContent).indexOf("Chưa có ở track này") < 0; })()); /* SUA v246: note TP rong, khong con ghi chu thieu */
  /* SUA v304 S2: "Ôn điểm yếu" doi sang tab Ôn tập (#s2WeakRow, hang thuong). */
  check("tp-weak-in-review", !d.querySelector("#tpWeakCard") && (function () { w.eval("state.track='tp'; go('review')"); const r = d.querySelector("#s2WeakRow"); if (!r) return false; const b = r.querySelector("button"); return !!b && !b.classList.contains("btn-primary"); })());

  // ---- Luật 1-mở: mở G2 thì G1 đóng ----
  await go("state.track='en'; go('practice')");
  const g1 = app.querySelector('[data-g6="G1"]'), g2 = app.querySelector('[data-g6="G2"]');
  if (g1 && g2) {
    g2.open = true;
    g2.dispatchEvent(new w.Event("toggle", { bubbles: false }));
    await sleep(30);
    check("one-open-toggle", !g1.open && g2.open, "mo G2 thi G1 dong");
  } else check("one-open-toggle", false, "thieu G1/G2");

  console.log("V117_GROUPS_SUMMARY pass=" + passes + " fail=" + fails);
  process.exit(fails ? 1 : 0);
})().catch(function (e) { console.log("PROBE_ERR " + (e && e.stack || e)); process.exit(2); });
