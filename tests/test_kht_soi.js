/* Probe SOI KIEM HOAN THIEN (buoc 1) — chi soi, khong sua web.
   Kiem bang duong nguoi dung (khach, khong dang nhap) x 4 track:
   tab/trang chu, Luyen tap (loc/tro giang/hub nghe/video/phat am/am yeu),
   bai am 6 buoc (nut guong sub 0), chan doan (12 mau/track), lo trinh
   TC/TP (0 Noi/Viet), cot moc Viet (EN co cau truc, 3 track kia chat tho),
   muc tieu ngay (1 muc so, khong 3 muc 10/15/20), On tap SRS, game,
   Huong dan, Cua toi, Lo trinh rieng (khach khoa), Giao tiep ban dia,
   O tap ZH (video on them thu gon), gating 80%, "Khop khau hinh" = 0.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_kht_soi.js
   tai ~/workspace/ielts-rebuild/ */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const g71Src = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"]
  .map(function (f) { return fs.readFileSync(BASE + "/ielts-rebuild/" + f, "utf8"); });
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);

const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }), enumerateDevices: () => Promise.resolve([]) }, configurable: true }); } catch (e) {}
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
let evalErr = "";
try { w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n" + g71Src.join("\n") + "\n;window.__TEST_CONTENT = CONTENT;"); }
catch (e) { evalErr = e.message; }
console.log("EVAL_OK=" + (evalErr === "") + (evalErr ? " ERR=" + evalErr : ""));

function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function norm(s) { return String(s || "").replace(/\s+/g, " ").trim(); }
let fails = 0, passes = 0;
function check(name, ok, extra) {
  if (ok) { passes++; console.log("PASS " + name + (extra ? " | " + extra : "")); }
  else { fails++; console.log("FAIL " + name + (extra ? " | " + extra : "")); }
}
const d = w.document;
const app = d.querySelector("#app");
function q(s) { return d.querySelector(s); }
function qa(s) { return Array.prototype.slice.call(d.querySelectorAll(s)); }
function ev(x) { try { return w.eval(x); } catch (e) { return "EV_ERR:" + e.message; } }
/* v170 L2: tabbar cu (<nav id="tabBar">, nut [data-tab]) da xoa khoi DOM — dieu
   huong tab gio di bang sidebar (#appSidebarNav .home-navbtn, theo nhan hien thi).
   Giua nguyen y do: bam nut that de chuyen tab, khong goi thang ham render. */
var TAB_LABELS = { home: "Bắt đầu", roadmap: "Thế giới cấp độ", practice: "Luyện tập", review: "Ôn tập", games: "Trò chơi", native: "Luyện nói với AI", mypath: "Lộ trình cá nhân", mine: "Hồ sơ của tôi", guide: "Trợ giúp" };
function clickTab(tab) {
  var label = TAB_LABELS[tab];
  var btns = qa("#appSidebarNav .home-navbtn");
  for (var i = 0; i < btns.length; i++) { var t = btns[i].querySelector(".sb-txt"); if (t && norm(t.textContent) === label) { btns[i].click(); if (tab === "practice") openAllPracticeClusters(); return true; } }
  var b = d.querySelector('[data-tab="' + tab + '"]'); if (!b) return false; b.click(); if (tab === "practice") openAllPracticeClusters(); return true;
}
/* SUA 13/12 v300 N4: cum Luyen tap bi park luc mo tab — mo het 6 cum de noi dung ben trong (the am yeu, tro giang, hang video, nghe chep) hien nhu ban cu; dong cum khong park lai. */
function openAllPracticeClusters() { ["G1", "G2", "G3", "G4", "G5", "G6"].forEach(function (g6) { var c = d.querySelector('#app details.g1-cluster[data-g6="' + g6 + '"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } }); }
function switchTrack(t) { const b = d.querySelector('[data-track-switch="' + t + '"]'); if (!b) return false; b.click(); return true; }
function appText() { return norm(app.textContent); }
function openGroup(summaryText) {
  const sms = qa("details summary");
  for (const sm of sms) { if (norm(sm.textContent).indexOf(summaryText) >= 0) { if (!sm.parentElement.open) { sm.click(); } return sm.parentElement; } }
  return null;
}

(async function () {
  /* (v304 S1) #landGuest/#landEn da bo; onboarding moi 1 man #onbOneCard.
     Dat entry moi: da chon track + xong onboarding. */
  try { w.eval("state.trackChosen=true; state.onboardingDone=true; saveState(); render();"); } catch (e) {}
  await sleep(50);
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; render();"); } catch (e) { console.log("LAND_ERR " + e.message); }
  await sleep(50);

  const TABS = ["home", "roadmap", "practice", "review", "games", "native", "mine", "guide"]; /* (v304 S1) tab "Lo trinh ca nhan" (mypath) da gop vao roadmap — khong con trong sidebar; lo trinh ca nhan nay o details #myPathMerge tren roadmap, kiem rieng o L-suite. */
  const TRACKS = ["en", "zh", "tc", "tp"];

  // ---------- A. Tab chung + trang chu ----------
  for (const t of TRACKS) {
    check("A-tab-" + t + "-switch", switchTrack(t));
    await sleep(60);
    for (const tab of TABS) {
      const ok = clickTab(tab); await sleep(40);
      check("A-tab-" + t + "-" + tab, ok && appText().length > 100, "len=" + appText().length);
    }
    clickTab("home"); await sleep(60);
    /* v183: người mới thấy onboarding TRƯỚC thẻ CHÀO BẠN MỚI — bấm Bỏ qua để
       tới đúng màn entry như trước (giữ nguyên ý đồ: nút kiểm tra đầu vào
       phải có mặt cho người mới). */
    const sk183 = q("#onbSkip"); if (sk183) { sk183.click(); await sleep(60); }
    const ht = appText();
    if (t === "en") check("A-home-" + t + "-entry", !!q("#entryToMyPath"), "co duong vao Kiem tra dau vao (SUA v267 WB S6: nut doi sang Lo trinh ca nhan, trang chu chi con link #entryToMyPath)");
    if (t === "zh") check("A-home-" + t + "-entry", !!q("#zhEntryStartBtn"), "co nut Kiem tra HSK");
    if (t === "tc") check("A-home-" + t + "-entry", !!q("#tcEntryStartBtn"), "co nut Kiem tra TOEIC (v125d)");
    if (t === "tp") check("A-home-" + t + "-entry", !!q("#tpEntryStartBtn"), "co nut Kiem tra TOPIK (v125d)");
    check("A-home-" + t + "-today", ht.indexOf("Hôm nay") >= 0 || ht.indexOf("Việc hôm nay") >= 0, "co khoi Hom nay");
    check("A-home-" + t + "-noweakline", !q("#homeWeakLine"), "khach moi chua co du lieu am yeu");
    check("A-home-" + t + "-primarycount", qa("#app .btn-primary").length >= 1, "so nut chinh tren trang chu=" + qa("#app .btn-primary").length);
  }

  // ---------- B. Luyen tap ----------
  const HUB_LEN = { en: 9, zh: 8, tc: 8, tp: 8 }; /* v126: hub ZH them dict/shadowView/podcast qua video zh-e10; SUA 22/11 v234: hub TC/TP them dict/shadowView/podcast qua video tc-e5/tp-e10 (3 -> 6 hang); SUA 23/11 v246: ca 4 track them shadowSteps + passive (EN/ZH 7 -> 8, TC/TP 6 -> 8); SUA 24/11 v252: EN 8 -> 9 (them hang VOA giong that) */
  for (const t of TRACKS) {
    switchTrack(t); await sleep(60); clickTab("practice"); await sleep(80);
    check("B-filter-" + t, !!q("#practiceFilterCard"), "the loc Luyen tap co o ca 4 track");
    check("B-tutor-" + t, !q("#tutorCard" + t) && !!q("#s2AiLink"), "the Tro giang AI da bo khoi Luyen tap " + t + " cung G6 (v304 S2 — REPORT_S2: '6x G6 tutor' theo thiet ke); chi con link #s2AiLink sang tab Hoi thoai AI");
    const hubLen = ev("LISTEN_HUB_ROWS['" + t + "'].length");
    check("B-hubrows-" + t, hubLen === HUB_LEN[t], "hub nghe " + hubLen + " hang (ky vong " + HUB_LEN[t] + ")");
    check("B-videorow-" + t, t === "tc" ? appText().indexOf("Video có 5 câu đúc kết cuối video") >= 0 : appText().indexOf("Video có phụ đề thật") >= 0, "co hang video phu de that" + (t === "tc" ? " (SUA 29/11 v268 W-TC: video Friends tc-e5 khong co phu de that, doi nhan thanh 5 cau duc ket)" : ""));
    if (t === "tc") check("B-tcpronarea", !!q("#tcPronAreaCard"), "TC co the Phat am 44 am trong G3");
    /* SUA 14/12 v300 vong 2 (funcsep F3): full card "Âm yếu của tôi" doi khoi Luyen tap sang hub bai phat am — mo hub theo track roi kiem; practice chi con the duong dan ngan; do that /tmp/probe_pins2.js (EN), /tmp/probe_pins2d.js (TP), /tmp/probe_pins2e.js (ZH/TC). */
    if (t === "en") ev("openLesson({type:'pron', step:stepById('pron1')})");
    else if (t === "zh") ev("openLesson({type:'zhPron'})");
    else if (t === "tc") ev("openLesson({type:'pron', step:stepById('pron1'), tcStep:'p0'})");
    else ev("openLesson({type:'tpPron'})");
    await sleep(80);
    { const hd = q(t === "zh" || t === "tp" ? "#trackPhHubWeak" : "#phHubWeak"); if (hd && !hd.open) { hd.open = true; hd.dispatchEvent(new w.Event("toggle")); } }
    await sleep(60);
    const wk = q("#" + t + "PronWeakCard");
    check("B-weakcard-" + t, !!wk, "the Am yeu cua toi co trong hub bai phat am (F3 doi khoi Luyen tap)");
    ev("curLesson=null; render();"); await sleep(60); /* thoat bai hub truoc khi doi track vong sau */
  }
  check("B-videolines-keys", JSON.stringify(ev("Object.keys(VIDEO_LINES)")) === '["voa-break-the-news","zh-e10","tc-e5","tp-e10","en-e2","en-e3","en-e4","tc-e1","tc-e3","tc-e4","tp-e6","tp-e8"]', "VIDEO_LINES keys=" + JSON.stringify(ev("Object.keys(VIDEO_LINES)")) + " (v126: them zh-e10; v139: them tc-e5 + tp-e10; SUA 05/12 v284: them 8 key VIDEO_LINES P2-18 en-e2/e3/e4, tc-e1/e3/e4, tp-e6/e8)");
  check("B-videolines-count (SUA 07/12 v286: VOA 12->11 cau do transcript viet lai theo video that, ban 11 cau, QD-0612-23)", ev("VIDEO_LINES['voa-break-the-news'].length") === 11, "VOA 11 cau");

  // ---------- C. Bai am 6 buoc: nut guong sub 0 ----------
  switchTrack("en"); await sleep(60);
  ev("phAllOrder().slice(0, phAllOrder().indexOf('æ')).forEach(function(s){ state.phDone[s] = true; })"); /* SUA v211: mo khoa cac am truoc /æ/ de bai am mo duoc */
  ev("openLesson({type:'pron', step:stepById('pron1'), sound:'æ', sub:0})"); await sleep(80);
  check("C-en-sub0-mirror", !q("#phMirrorOpen"), "EN sub 0 (Xem+tap) KHONG co nut guong (SUA 17/11 v213: guong CHI o buoc 4 = sub 3, da go o sub 0/2)");
  check("C-en-sub0-mouthhint (SUA 11/12 v294: sub0 neo, khau hinh o sub2)", appText().indexOf("Neo âm") >= 0, "EN sub 0 la man neo am");
  ev("curLesson.sub = 2; render();"); await sleep(80);
  check("C-en-sub2-mirror", !q("#phMirrorOpen") && appText().indexOf("Khẩu hình") >= 0, "EN sub 2 (Khau hinh) KHONG co nut guong (guong chi o man cum/cau sub5)");
  ev("curLesson.sub = 5; render();"); await sleep(80);
  check("C-en-sub5-mirror (SUA 11/12 v294: guong o man cum/cau sub5)", !!q("#phMirrorOpen"), "EN sub 5 (Cum/cau) CO nut guong");
  ev("curLesson.sub = 0; render();"); await sleep(60);
  const enSounds = ev("phAllOrder().length"); /* v125c: RB_PH_ALL khong ton tai — dem bang phAllOrder() */
  check("C-en-44sounds", enSounds === 44, "ban do EN " + enSounds + " am");
  const zhSym = ev("zhPronSounds()[0].sym");
  ev("openLesson({type:'zhPron', sound:'" + zhSym + "', sub:0})"); await sleep(80);
  check("C-zh-sub0-mirror", !q("#phMirrorOpen"), "ZH sub 0 KHONG co nut guong (sym=" + zhSym + ") (SUA 17/11 v213: guong CHI o buoc 4 = sub 3)");
  check("C-zh-62sounds (SUA v137 M5: +üe/üan/ün)", ev("zhPronSounds().length") === 62, "ban do ZH " + ev("zhPronSounds().length") + " am");
  const tpSym = ev("tpPronSounds()[0].sym");
  ev("openLesson({type:'tpPron', sound:'" + tpSym + "', sub:0})"); await sleep(80);
  check("C-tp-sub0-mirror", !q("#phMirrorOpen"), "TP sub 0 KHONG co nut guong (sym=" + tpSym + ") (SUA 17/11 v213: guong CHI o buoc 4 = sub 3)");
  check("C-tp-49sounds (SUA 09/12 v287 D-tp-49sounds: ban do 49 am, 2 bai ghep rieng; SUA v204 V204-7: +2 muc 겹받침 vao TP_HANGUL, 49 -> 51)", ev("tpPronSounds().length") === 49 && ev("tpPronAllSounds().length") === 51, "ban do TP " + ev("tpPronSounds().length") + " am");

  // ---------- D. Chan doan: EN/ZH 12 mau, TC 20 mau, TP 25 mau (v176 S2; SUA 29/11 v266 W4: TC 12->20) ----------
  const DIAG_N = { en: 12, zh: 12, tc: 20, tp: 25 }; /* SUA 29/11 v266 W4: TC 12->20 */
  for (const t of TRACKS) {
    const n = ev("PRON_DIAG_SETS['" + t + "'].length");
    check("D-diag-" + t + "-" + DIAG_N[t], n === DIAG_N[t], "mau chan doan " + n + "/" + DIAG_N[t]);
  }
  const enSyms = ev("PRON_DIAG_SETS.en.map(function(x){return x.sym;}).join(',')");
  check("D-diag-en-L1", ["θ", "ð", "s", "z", "ŋ"].every(function (s) { return enSyms.indexOf(s) >= 0; }), "EN phu am kho nguoi Viet: " + enSyms);
  check("D-diag-en-nor-nocluster", enSyms.indexOf("r") < 0, "EN KHONG co mau /r/ rieng (ghi nhan thieu)");
  const zhSyms = ev("PRON_DIAG_SETS.zh.map(function(x){return x.sym;}).join(',')");
  check("D-diag-zh-sandhi", zhSyms.indexOf("biến điệu") >= 0, "ZH co mau bien dieu: " + zhSyms);
  const tpSyms = ev("PRON_DIAG_SETS.tp.map(function(x){return x.sym;}).join(',')");
  check("D-diag-tp-batchim", tpSyms.indexOf("batchim") >= 0, "TP co mau batchim: " + tpSyms);

  // ---------- E. Lo trinh TC/TP: TC da co 8 Noi (v127), TP da co 16 Noi (v136); TC da co 8 Viet (v152 S15) ----------
  const tcIds = ev("TC_STAGES.map(function(s){return s.steps;}).flat().join(',')");
  const tpIds = ev("TP_STAGES.map(function(s){return s.steps;}).flat().join(',')");
  const cnt = function (ids, p) { return ids.split(",").filter(function (x) { return new RegExp("^" + p + "\\d+$").test(x); }).length; };
  check("E-tc-18speak (SUA 19/12 v308: 12 -> 18 do Đợt A them 6 bai Noi TC s12-s17; SUA 29/11 v266 W6: +4 bai Noi van hoa s8-s11)", cnt(tcIds, "s") === 18, "TC steps s*=18 (v127: 8 bai Noi s0-s7 + W6: 4 van hoa s8-s11 + Đợt A: 6 bai s12-s17, tong " + tcIds.split(",").length + ")");
  check("E-tc-42write (SUA 19/12 v308: 28 -> 42 do Đợt A them 14 bai Viet TC w28-w41)", cnt(tcIds, "w") === 42, "TC steps w*=42 (SUA 02/12 v273: +14 bai Viet w14-w27, 14->28, 8/8/6/6 moi chang; SUA v152 S15: 8 bai Viet w0-w7, 2 moi chang; SUA v214 (f): +w8-w13, 5/4/2/3 moi chang)");
  check("E-tp-20speak (SUA 29/11 v266 W6: +4 bai Noi van hoa s16-s19)", cnt(tpIds, "s") === 20, "TP steps s*=20 (v136: 16 bai Noi s0-s15 + W6: 4 van hoa s16-s19, tong " + tpIds.split(",").length + ")");
  check("E-tp-12write", cnt(tpIds, "w") === 12, "TP steps w*=12 (thuc te 12 bai Viet w0-w11)");
  check("E-milestones", JSON.stringify(ev("Object.keys(MILESTONES).map(function(k){return k+':'+MILESTONES[k].length;})")) !== "[]", "MILESTONES=" + JSON.stringify(ev("Object.keys(MILESTONES).map(function(k){return k+':'+MILESTONES[k].length;})")));

  // ---------- F. Cot moc Viet: dung chung callAiTutorWriting ca 4 track (v128) ----------
  check("F-ms-write-en-structured", htmlSrc.indexOf('callAiTutorWriting("Nhiệm vụ giao tiếp thật') >= 0, "EN dung callAiTutorWriting");
  check("F-ms-write-shared-v128", htmlSrc.indexOf('callAiTutorChat([{ role: "user", text: prompt2 }])') === -1 && htmlSrc.indexOf('var examLabel = track === "zh" ? "Viết tiếng Trung"') >= 0 && htmlSrc.indexOf('"Viết email công việc tiếng Anh"') >= 0 && htmlSrc.indexOf('"Viết tiếng Hàn"') >= 0, "v128: cot moc Viet dung chung callAiTutorWriting ca 4 track, chi khac nhan de");

  // ---------- G. Muc tieu ngay: 1 muc so, khong 3 muc 10/15/20 ----------
  switchTrack("en"); await sleep(60); clickTab("mine"); await sleep(80);
  check("G-goal-input", !!q("#goalInp"), "o nhap muc tieu ngay (so phut) co");
  check("G-goal-no3levels", !q("#goal10") && !q("#goal15") && !q("#goal20") && appText().indexOf("10 phút (thường)") < 0, "KHONG co lua chon 3 muc 10/15/20");
  check("G-goal-default30", ev("state.goal") === 30, "mac dinh 30 phut");
  check("G-streak-freeze", appText().indexOf("Đóng băng chuỗi") >= 0 || appText().indexOf("đóng băng") >= 0, "co dong bang chuoi");

  // ---------- H. On tap SRS ----------
  /* SUA v287 F-B (D3 muc 1): web chi render #reviewStartBtn khi co muc den han
     (index.html viewReview; man trong render #reviewNextStep thay the).
     Gieo 1 muc loi den han truoc khi vao tab, theo mau test_sua_7_diem.js P1a. */
  ev("state.hard={'quiz:gram0:0':{kind:'quiz',q:'câu cũ',options:['a','b'],a:0,why:'vì',fails:3,due:todayStr()}};");
  clickTab("review"); await sleep(80);
  check("H-review-start", !!q("#reviewStartBtn"), "co nut Bat dau buoi on khi co muc den han");
  check("H-review-srs", appText().indexOf("1-3-7-14-30") >= 0, "lich SRS 1-3-7-14-30 hien");
  check("H-review-2times", appText().indexOf("2 lần liên tiếp") >= 0, "luat tot nghiep dung 2 lan lien tiep hien");
  check("H-review-hardbook", appText().indexOf("Sổ lỗi sai") >= 0, "co So loi sai");

  // ---------- I. Game: 5 game rieng ----------
  clickTab("games"); await sleep(80);
  const gkeys = qa("[data-g71game]").map(function (b) { return b.getAttribute("data-g71game"); });
  const uniq = Array.from(new Set(gkeys)).sort().join(",");
  check("I-games-5", uniq === "bubble,dragon,giaido,go,ronglua", "game keys=" + uniq);

  // ---------- J. Huong dan: bang tinh diem ----------
  clickTab("guide"); await sleep(80);
  check("J-guide-score", appText().indexOf("Cách tính điểm") >= 0, "Huong dan co muc Cach tinh diem");

  // ---------- K. Cua toi: thanh thao theo track ----------
  clickTab("home"); await sleep(60); /* tab Huong dan khong hien nut doi track — ve trang chu truoc khi doi (loi do dieu huong o v126) */
  switchTrack("tc"); await sleep(60); clickTab("mine"); await sleep(80);
  check("K-mine-tc-speak-row", appText().indexOf("0/18 bài") >= 0 && appText().indexOf("không có bài Nói") === -1, "TC hien hang Noi that 0/18 bai, het cau khong co bai Noi (v127 + W6 + Đợt A: TC_SPEAK 12->18)");
  clickTab("home"); await sleep(60);
  switchTrack("tp"); await sleep(60); clickTab("mine"); await sleep(80);
  check("K-mine-tp-speak-row", appText().indexOf("0/20 bài") >= 0 && appText().indexOf("không có bài Nói") === -1 && appText().indexOf("chưa có bài Nói") === -1, "TP hien hang Noi that 0/20 bai, het cau khong co/chua co bai Noi (v136 + W6)");

  // ---------- L. Lo trinh rieng: khach khoa ----------
  /* (v304 S1) tab mypath da gop vao roadmap; lo trinh ca nhan cua khach o
     details #myPathMerge (nap luoi) — mo ra thi thay loi moi dang nhap. */
  clickTab("roadmap"); await sleep(80);
  { const mg = q("#myPathMerge"); if (mg && !mg.open) { mg.open = true; mg.dispatchEvent(new w.Event("toggle")); } }
  await sleep(80);
  check("L-mypath-guest-locked", !!q("#myPathMergeLogin") || !!q("#ppCard"), "khach thay loi moi dang nhap o Lo trinh ca nhan tren roadmap, khong thay lo trinh cua ai");

  // ---------- M. Giao tiep ban dia ----------
  for (const t of TRACKS) {
    switchTrack(t); await sleep(60); clickTab("native"); await sleep(60);
    check("M-native-" + t + "-2btns", qa("[data-chat]").length === 2, "2 nut chat go tay + noi live");
  }

  // ---------- N. On tap ZH: video on them thu gon ----------
  switchTrack("zh"); await sleep(60); clickTab("review"); await sleep(80);
  const zhDet = qa("details").filter(function (el) { return norm(el.textContent).indexOf("Video ôn thêm") >= 0; })[0];
  /* SUA v267 D-S09: "Video on them" doi khoi tab On tap — chi con 1 dong link #reviewVideoLink sang Luyen tap, khong con details. */
  check("N-zh-review-video-collapsed", !!q("#reviewVideoLink") && (q("#reviewVideoLink").textContent || "").indexOf("Mở Luyện tập") >= 0, "Video on them ZH doi thanh dong link #reviewVideoLink sang Luyen tap (SUA v267 D-S09)");

  // ---------- O. Gating 80% + Khop khau hinh = 0 ----------
  switchTrack("en"); await sleep(60); clickTab("roadmap"); await sleep(80);
  check("O-roadmap-80pct", appText().indexOf("80% số bước") >= 0, "Ban do ghi dung luat mo kiem tra cuoi chuong 80%");
  check("O-no-mouthmatch", (htmlSrc.match(/Khớp khẩu hình/g) || []).length === 0, "chuoi 'Khớp khẩu hình' xuat hien 0 lan trong code");

  // ---------- P. Roadmap: nut phat am ----------
  const enPronBtns = qa("[data-ph-sound], [data-pron-sound]").length;
  check("P-roadmap-en-pronbtns", appText().indexOf("Phát âm") >= 0, "Ban do EN co muc phat am (nut dem DOM=" + enPronBtns + ")");

  // ---------- Q. v126: video ZH dau tien co phu de that (zh-e10) + nghe chep ZH ----------
  check("Q-videolines-zh24", ev("VIDEO_LINES['zh-e10'].length") === 24, "zh-e10 24 cau (ky vong 24)");
  check("Q-videolines-zh-full", ev("VIDEO_LINES['zh-e10'].every(function(x){return x.who && x.en && x.py && x.vi;})") === true, "24 cau du who/en/py/vi");
  check("Q-videonew-zh-e10", ev("VIDEO_NEW.filter(function(v){return v.key==='zh-e10';}).length") === 1 && ev("VIDEO_NEW.filter(function(v){return v.key==='zh-e10';})[0].id") === "5IgodoE6WUk", "VIDEO_NEW co zh-e10 (Better in Chinese, 5IgodoE6WUk)");
  check("Q-video-4btns", (function () { var h = ev("videoFormatStatusHTML({key:'zh-e10',kind:'giaitri'})"); return h.indexOf("Nghe chép theo câu") >= 0 && h.indexOf("Shadowing") >= 0 && h.indexOf("Truyện song ngữ") >= 0 && h.indexOf("Podcast") >= 0; })(), "the video zh-e10 hien du 4 nut bai tap");
  check("Q-hub-zh-keys", ev("LISTEN_HUB_ROWS.zh.map(function(r){return r.k;}).join(',')") === "compre,dict,shadowView,shadowSteps,podcast,passive,video,link", "hub ZH 8 hang dung thu tu"); /* SUA v246: them shadowSteps */
  check("Q-split-zh-24", ev("splitSentencesEN(VIDEO_LINES['zh-e10'].map(function(x){return x.en;}).join(' ')).length") === 24, "splitSentencesEN tach dung 24 cau tieng Trung");
  check("Q-scaffold-zh", (function () { var sc = ev("dictScaffold('嗨，小爱，最近怎么样？', dictMaskFor('嗨，小爱，最近怎么样？','medium'))"); return sc.indexOf("＿") >= 0 && sc.indexOf("嗨") === 0 && sc !== "嗨，小爱，最近怎么样？"; })(), "ban chep ZH che theo tung ky tu (co ＿, giu chu dau)");
  switchTrack("zh"); await sleep(60); clickTab("practice"); await sleep(80);
  var zhDictBtn = qa("[data-lhub]").filter(function (el) { return el.dataset.track === "zh" && el.dataset.lhub === "dict"; })[0];
  check("Q-hub-zh-dict-btn", !!zhDictBtn, "hub ZH co nut Nghe chep chinh ta (duong nguoi dung)");
  if (zhDictBtn) { zhDictBtn.click(); await sleep(80); }
  check("Q-dict-zh-theory", !!q("#dcTheoryGo"), "mo bai nghe chep ZH: co nut bat dau ly thuyet");
  if (q("#dcTheoryGo")) { q("#dcTheoryGo").click(); await sleep(80); }
  check("Q-dict-zh-sents", ev("curLesson && curLesson.sents ? curLesson.sents.length : -1") === 24, "bai nghe chep ZH tach dung 24 cau (sents=" + ev("curLesson && curLesson.sents ? curLesson.sents.length : -1") + ")");
  check("Q-dict-zh-scaffold", appText().indexOf("＿") >= 0, "ban chep goi y cau 1 ZH co ky tu che");
  ev("document.querySelector('#dcInp').value = '嗨，小爱，最近怎么样？'");
  q("#dcCheck").click(); await sleep(80);
  check("Q-dict-zh-correct", ev("curLesson && curLesson.res ? curLesson.res[0] : null") === "good" && appText().indexOf("Đúng ngay lần đầu") >= 0, "go dung cau 1 ZH -> res good");
  if (q("#dcNext")) { q("#dcNext").click(); await sleep(80); }
  ev("document.querySelector('#dcInp').value = '你好'");
  q("#dcCheck").click(); await sleep(80);
  check("Q-dict-zh-wrong", ev("curLesson && curLesson.res ? curLesson.res[1] : null") === "wrong" && appText().indexOf("Chưa đúng") >= 0, "go sai cau 2 ZH -> res wrong + hien cau dung");

  console.log("TONG KHT SOI: " + passes + " PASS, " + fails + " FAIL");
  console.log("TONG: " + passes + " PASS, " + fails + " FAIL");
})();
