// test_v267_home.js — SONG A v267: Trang chu + Thanh ben (A1-A12, B1-B7, C1, C6, S-10, S-13).
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v267_home.js
// tai ~/workspace/ielts-rebuild/ — phai 0 FAIL.
// Luu y: probe cu test_v213_ui.js C4/C8 assert adaptiveNext CO tren trang chu (hanh vi
// v213) — v267 xoa co chu dich theo A1 nen 2 assert do se FAIL, khong phai hoi quy.
const fs = require("fs");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
const CANON = JSON.parse(fs.readFileSync(DIR + "/p0_canonical.json", "utf8")); // QT-38: nguon chuan duy nhat cho band0_steps (P0-4)
let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra === undefined ? "" : extra); } else { console.log("PASS:", name); } }

const htmlSrc = fs.readFileSync(DIR + "/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(DIR + "/content.js", "utf8"); // NHAP, khong dung ban cu o english-web-standalone
const cnSrc = fs.readFileSync(DIR + "/content-new.js", "utf8");
const inlines = [...htmlSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
const g71Src = fs.readdirSync(DIR).filter(f => /^g71_.*\.js$/.test(f)).sort()
  .map(f => fs.readFileSync(DIR + "/" + f, "utf8")).join("\n");
function loadWindow() {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  try {
    w.eval(configSrc + "\n" + contentSrc + "\n" + cnSrc + "\n" + inlines + "\n" + g71Src + "\n;window.__C = CONTENT;");
    console.log("LOAD OK");
  } catch (e) { console.log("LOAD FAIL:", e.message); process.exit(1); }
  return w;
}
const q = (w, s) => w.document.querySelector(s);
const qa = (w, s) => [...w.document.querySelectorAll(s)];
const txt = (w, s) => { const e = q(w, s); return e ? e.textContent : ""; };
function enterApp(w) { // qua landing nhu nguoi that: khach -> chon EN
  try { const g = q(w, "#landGuest"); if (g) g.click(); const e2 = q(w, "#landEn"); if (e2) e2.click(); } catch (e) {}
}
function learner(w, xp) {
  enterApp(w);
  try { const sk = q(w, "#onbSkip"); if (sk) sk.click(); } catch (e) {}
  w.eval("state.track='en'; state.trackChosen=true; state.xp=" + (xp || 1250) + "; saveState(); go('home');");
}
function countSub(s, sub) { return s.split(sub).length - 1; }

// ---------- 0. Source: khong co chuoi cam, khong bump cache (song pin moi lam) ----------
check("0.1 khong co chuoi cam (QT-09)", htmlSrc.indexOf("Wav" + "2Vec2") < 0);
check("0.2 sw.js da len v267 (song pin bump cache); SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", fs.readFileSync(DIR + "/sw.js", "utf8").includes('CACHE_VERSION = "ielts-cache-v359"'));

// ---------- C1 + S-13: thu tu menu Bui chot 20:24 27/11 ----------
{
  const w = loadWindow();
  const order = w.eval("HOME_NAV_MAP.map(function(e){return e.target})");
  check("C1 thu tu menu (SUA v304 S1: bo mypath, gop vao roadmap): home,roadmap,practice,review,native,games,mine,guide",
    JSON.stringify(order) === JSON.stringify(["home", "roadmap", "practice", "review", "native", "games", "mine", "guide"]),
    JSON.stringify(order));
  learner(w);
  const labels = qa(w, "#appSidebarNav .home-navbtn").map(b => b.textContent.trim());
  check("C1 sidebar render dung thu tu moi (SUA v304 S1: khong con Lo trinh ca nhan)", labels[1].includes("Thế giới cấp độ")
    && labels[4].includes("Luyện nói với AI") && labels[5].includes("Trò chơi"), JSON.stringify(labels));
  check("C1 ke phan cach truoc muc Ho so (SUA v304 S1: Ho so o vi tri 6)", qa(w, "#appSidebarNav .home-navbtn").findIndex(b => b.classList.contains("nav-sep")) === 6);
  const btns = qa(w, "#appSidebarNav .home-navbtn");
  btns[1].click();
  check("C1 bam 'The gioi cap do' sang dung tab roadmap", w.eval("curTab") === "roadmap", "curTab=" + w.eval("curTab"));
  check("C1b ten menu giu nguyen (C3/C4 chua chot; C5/A-C5 doi ten tab AI): 'Bắt đầu', 'Thế giới cấp độ', 'Luyện nói với AI'",
    labels[0].includes("Bắt đầu") && labels[1].includes("Thế giới cấp độ") && labels[4].includes("Luyện nói với AI"));
}

// ---------- A1: trang chu 1 viec tiep theo ----------
{
  const w = loadWindow();
  learner(w);
  check("A1 khong con the goi y thich ung tren trang chu", !q(w, "#adaptiveNext-en"));
  check("A1 khong con the chan doan lon tren trang chu", !q(w, "#pronDiagInviteCard"));
  check("A1 khong con the tom tat cuoi ngay tren trang chu (ban ngay)", !w.document.getElementById("app").innerHTML.includes("DaySum"));
  check("A1 trang chu learner co 2 nut chinh (SUA v304 S1: home gon — chi con nut chinh Hoc tiep; SUA v312 GĐ2-3 D5: them nut On nhanh flashcard #homeFlashcardBtn — khoi On nhanh hien tren trang chu theo track, N>0 lon truoc hero, N=0 thu 1 dong; SUA r2: khong dem nut link nho #homeSideLinks — buoi toi (>=18h) co them nut 'Tom tat cuoi ngay' theo DaySum_isEvening, hanh vi co tu v303, A1f cung doi link nay hien)", (function () { var bs = qa(w, "#app button").filter(function(b) { return !b.closest("#homeSideLinks"); }); return bs.length === 2 && !!q(w, "#nextBtn") && !!q(w, "#homeFlashcardBtn"); })(), "got total " + qa(w, "#app button").filter(function(b) { return !b.closest("#homeSideLinks"); }).length);
  check("A1 hero chi co 1 nut primary, ghi ten bai (SUA v304 S1: 'Học tiếp: Kiểm tra trình độ đầu vào →')", qa(w, "#nextCard .btn-primary").length === 1 && txt(w, "#nextBtn") === "Học tiếp: Kiểm tra trình độ đầu vào →");
  // dong link nho: can chan doan -> bam mo thang bai pronDiag
  w.eval("state.entryPlaced={band:'Band 5.0',part:'four',score:10,total:20,at:Date.now()}; state.pronDiag={}; state.pronDiagInviteDismissed={}; saveState(); go('home');");
  const link = q(w, "#homeSideLinks [data-pd-invite-go]");
  check("A1b khi can chan doan: dong link nho co nut 'Làm chẩn đoán phát âm'", !!link && link.textContent.includes("Làm chẩn đoán phát âm"));
  if (link) link.click();
  check("A1b bam link chan doan mo thang bai pronDiag", w.eval("curLesson && curLesson.type") === "pronDiag", "got " + w.eval("curLesson && curLesson.type"));
  // da lam chan doan / da bam De sau -> khong con link
  w.eval("curLesson=null; state.pronDiag={en:{scores:[]}}; saveState(); go('home');");
  check("A1c da lam chan doan: khong con link chan doan", !q(w, "#homeSideLinks [data-pd-invite-go]"));
  w.eval("state.pronDiag={}; state.pronDiagInviteDismissed={en:true}; saveState(); go('home');");
  check("A1d da bam 'Để sau': khong con link chan doan", !q(w, "#homeSideLinks [data-pd-invite-go]"));
  // buoi toi: link tom tat cuoi ngay -> sang Ho so
  check("A1e helper buoi toi co link tom tat", w.eval("homeSideLinksHTML('en', 19)").includes("Tóm tắt cuối ngày"));
  check("A1e helper ban ngay khong co link tom tat", !w.eval("homeSideLinksHTML('en', 10)").includes("Tóm tắt cuối ngày"));
  try {
    w.eval("var __OD=Date; Date=function(){ return new __OD(2026,10,29,19,30,0); }; Date.now=__OD.now; Date.parse=__OD.parse; Date.UTC=__OD.UTC;");
    w.eval("state.pronDiagInviteDismissed={}; saveState(); go('home');");
    const ds = q(w, "[data-home-daysum]");
    check("A1f buoi toi (19:30 gia lap): link tom tat hien tren trang chu", !!ds);
    if (ds) ds.click();
    check("A1f bam link tom tat sang tab Ho so", w.eval("curTab") === "mine", "curTab=" + w.eval("curTab"));
    w.eval("Date=__OD;");
  } catch (e) { check("A1f buoi toi (gia lap Date)", false, "err " + e.message); }
  // the goi y thich ung VAN con o noi khac (cuoi bai hoc ZH + Ho so), khong bi xoa ham
  check("A1g adaptiveNextHTML van ton tai (dung o noi khac)", w.eval("typeof adaptiveNextHTML") === "function");
}

// ---------- A2: Goi y dong mac dinh, gop Tu moi + Kiem tra nhanh ----------
{
  const w = loadWindow();
  learner(w);
  const sm = q(w, "#homeSuggestMore");
  check("A2 homeSuggestMore khong con (SUA v304 S1: bo Goi y hoc hom nay khoi home)", !sm);
  check("A2 khong con 'Nghe hom nay' tren trang chu", !w.document.getElementById("app").textContent.includes("Nghe hôm nay"));
  check("A2 khong con 'Nhiem vu cuoi chang' tren trang chu", !w.document.getElementById("app").textContent.includes("nhiệm vụ cuối chặng"));
  check("A2 khong con the 'Luyện nhanh' rieng", !w.document.getElementById("app").textContent.includes("Luyện nhanh —"));
  check("A2 'Câu biểu đạt mỗi ngày' KHONG con tren trang chu (SUA v304 S1: bo khoi home cung Goi y; vi tri dat lai CHO QUYET PARENT — B2x, theo doi o test_home_unified_v92.js)", !w.document.getElementById("app").textContent.includes("Câu biểu đạt mỗi ngày"));
  check("A2 the Tu moi khong con tren trang chu (SUA v304 S1: bo the Tu moi khoi home gon)", !q(w, "[data-home-vocabset]") && !q(w, "[data-home-quick]"));
  // bai Kiem tra nhanh / The tu van mo duoc truc tiep (duong vao tren home da bo theo S1, bai hoc con nguyen)
  w.eval("openLesson({type:'vocabQuick', setIdx:0});");
  check("A2b bai 'Kiểm tra nhanh cả bộ' (vocabQuick) van mo duoc", w.eval("curLesson && curLesson.type") === "vocabQuick", "got " + w.eval("curLesson && curLesson.type"));
  w.eval("curLesson=null; go('home'); openLesson({type:'vocab', setIdx:0});");
  check("A2c bai 'Học bộ từ này' (vocab) van mo duoc", w.eval("curLesson && curLesson.type") === "vocab", "got " + w.eval("curLesson && curLesson.type"));
  // ca 4 track deu dong + co the tu gop
  ["zh", "tc", "tp"].forEach(function (t) {
    const w2 = loadWindow();
    enterApp(w2);
    try { const sk = q(w2, "#onbSkip"); if (sk) sk.click(); } catch (e) {}
    w2.eval("state.track='" + t + "'; state.trackChosen=true; state.xp=1250; saveState(); go('home');");
    const s2 = q(w2, "#homeSuggestMore");
    check("A2-" + t + " suggest khong con, khong con Nghe/Nhiem vu rieng (SUA v304 S1)",
      !s2 && !w2.document.getElementById("app").textContent.includes("Nghe hôm nay")
      && !w2.document.getElementById("app").textContent.includes("nhiệm vụ cuối chặng"));
    check("A2-" + t + " the Tu moi khong con tren trang chu (SUA v304 S1)",
      !q(w2, "[data-home-" + t + "quick]") && !q(w2, "[data-home-zhquick]") && !q(w2, "[data-home-quick]"));
  });
}

// ---------- A3 + A4 + A9: khong lap so lieu ----------
{
  const w = loadWindow();
  learner(w);
  check("A3 stat-strip khong con 'Tiến độ chặng'", !txt(w, "#homeStatusStrip").includes("Tiến độ chặng"));
  check("A3 tien do chang khong con trong hero (QT-38 19/12 v308: 0/58 suy tu 7 buoc mo dau + CANON.band0_steps, khong pin literal; SUA v304 S1: bo #yourJourney khoi home; tien do chang hien o Ban do)", !q(w, "#yourJourney") && (function () { w.eval("go('roadmap');"); var t = w.document.getElementById("app").textContent; w.eval("go('home');"); return t.includes("0/" + (7 + CANON.band0_steps) + " bước đã xong"); })());
  w.eval("authState.user={email:'test@x.vn'}; render(); go('home');");
  check("A4 sidebar khi dang nhap khong hien XP", !txt(w, "#sbProfile").includes("XP") && txt(w, "#sbProfile").includes("test@x.vn"));
  check("A4 XP van co o stat-strip trang chu", txt(w, "#homeStatusStrip").includes("1250 XP"));
  check("A9 khong con tbTrackLabel tren topbar", !q(w, "#tbTrackLabel"));
  check("A9 trackSwitch da doi sang sidebar #sbTrackSwitch (SUA 13/12 v300 B: #trackSwitch bo khoi #app, chuyen sang sidebar thanh #sbTrackSwitch)", !q(w, "#trackSwitch") && !!q(w, "#sbTrackSwitch"));
  ["zh", "tc", "tp"].forEach(function (t) {
    const w2 = loadWindow();
    enterApp(w2);
    try { const sk = q(w2, "#onbSkip"); if (sk) sk.click(); } catch (e) {}
    w2.eval("state.track='" + t + "'; state.trackChosen=true; state.xp=10; saveState(); go('home');");
    check("A3-" + t + " stat-strip khong con 'Tiến độ chặng'", !txt(w2, "#homeStatusStrip").includes("Tiến độ chặng"));
  });
}

// ---------- A5 + C6: Lo trinh chi con 1 cho chinh ----------
{
  const w = loadWindow();
  learner(w);
  w.eval("authState.user={email:'test@x.vn'}; render(); go('mine');");
  const set = q(w, "#mineGrpSettings");
  check("A5/C6 Cai dat khong con the Lo trinh (ppCard)", !(set && set.querySelector("#ppCard")));
  check("A5/C6 Cai dat khong con chu 'Lộ trình cá nhân'", !(set && set.textContent.includes("Lộ trình cá nhân")));
  check("A5/C6 dau nhom Tien trinh co link 'Xem lộ trình cá nhân'", !!q(w, "#minePathLinkTop"));
  const mpl = q(w, "#minePathLinkTop"); if (mpl) mpl.click();
  check("A5/C6 bam link sang dung tab Lo trinh ca nhan (SUA v304 S1: redirect sang roadmap)", w.eval("curTab") === "roadmap", "curTab=" + w.eval("curTab"));
  w.eval("go('mine');");
  check("A5 Ho so khong render lai adaptiveProfile day du", !q(w, "#adaptiveProfile"));
  check("A5 Ho so co 2 link gon thay the (thich ung + am yeu)", !!q(w, "#mineAdaptiveLink") && !!q(w, "#mineWeakLink"));
  const mal = q(w, "#mineAdaptiveLink"); if (mal) mal.click();
  check("A5b bam 'Xem lộ trình thích ứng' sang tab mypath (SUA v304 S1: redirect sang roadmap)", w.eval("curTab") === "roadmap", "curTab=" + w.eval("curTab"));
  check("A5c personalPathCardHTML van ton tai cho tab mypath (ham khong bi xoa)", w.eval("typeof personalPathCardHTML") === "function"
    && w.eval("personalPathCardHTML()").includes("Lộ trình cá nhân"));
  check("A5c Lo trinh ca nhan nay o details #myPathMerge tren Ban do (SUA v304 S1: nap luoi, mo details moi co #ppCard)", (function () { var d = q(w, "#myPathMerge"); if (!d) return false; d.open = true; d.dispatchEvent(new w.Event("toggle")); return !!q(w, "#ppCard"); })());
}

// ---------- A6: AI — topbar + Ho so ----------
{
  const w = loadWindow();
  learner(w);
  const tf = q(w, "#tutorFloatBtn");
  check("A6 topbar la 'Hỏi gia sư AI' (ten ro chuc nang)", !!tf && tf.textContent.includes("Hỏi gia sư AI")
    && (tf.getAttribute("title") || "").includes("hỏi bài"));
  check("A6 sidebar 'Luyện nói với AI' (C5/A-C5 doi ten)", qa(w, "#appSidebarNav .home-navbtn").some(b => b.textContent.includes("Luyện nói với AI")));
  w.eval("authState.user={email:'test@x.vn'}; authState.vip=true; render(); go('mineSettings');"); // v313: AI + tai khoan o man Cai dat & tai khoan
  const grp = q(w, "#app");
  check("A6 AI gom thanh 1 details o man Cai dat (v313: #mineGrpAccount cu da mat; AI gom thanh 1 details '🤖 AI — Hỏi gia sư AI' o man Cai dat)", !!grp && [...grp.querySelectorAll("details summary")].filter(s => s.textContent.includes("Hỏi gia sư AI")).length === 1, // 1 details AI gop
    grp ? ("details=" + grp.querySelectorAll("details").length) : "no grp");
  check("A6b details AI gop co gia su, KHONG con 'Trò chuyện với AI' (SUA v304 S3: go cua Hoi thoai AI khoi Ho so; cua AI duy nhat la tab Hoi thoai AI)", !!grp && grp.textContent.includes("Hỏi gia sư AI") && !grp.textContent.includes("Trò chuyện với AI"));
  check("A6b khong con 2 details AI rieng", !!grp && [...grp.querySelectorAll("details summary")].filter(s => s.textContent.trim() === "Gia sư AI" || s.textContent.trim() === "Trò chuyện với AI").length === 0);
  check("A6d nut gia su (tutorTry) van con trong details gop (SUA v270 F: chi VIP thay nut AI)", !!q(w, "#tutorTry"));
  const mng = q(w, "#mineNativeGo");
  check("A6c khong con nut 'Mở Luyện nói với AI' trong Ho so (SUA v304 S3)", !mng);
  const sbNative = qa(w, "#appSidebarNav .home-navbtn").find(b => (b.dataset || {}).tab === "native"); if (sbNative) sbNative.click();
  check("A6c bam tab 'Luyện nói với AI' o thanh ben sang dung tab native", w.eval("curTab") === "native", "curTab=" + w.eval("curTab"));
}

// ---------- A7 + A8: bo homeMore, kiem tra dau vao ve Ho so ----------
{
  const w = loadWindow();
  learner(w);
  check("A7/A8 khong con homeMore tren trang chu", !q(w, "#homeMore"));
  check("A7/A8 khong con loginLink tren trang chu", !q(w, "#loginLink"));
  check("A8 khong con nut 'Trò chơi'/'bản đồ' thua tren trang chu", !q(w, "#homeGamesGo") && !q(w, "#mapGo"));
  w.eval("go('mine');");
  check("A8 Ho so → Tien trinh co 'Làm lại kiểm tra đầu vào'", !!q(w, "#mineEntryRedoBtn"));
  const mer = q(w, "#mineEntryRedoBtn"); if (mer) mer.click();
  check("A8b bam link mo dung bai xep lop EN (entryPlace)", w.eval("curLesson && curLesson.type") === "entryPlace", "got " + w.eval("curLesson && curLesson.type"));
}

// ---------- A10 + A11: onboarding 1 lop ----------
{
  const w = loadWindow();
  enterApp(w);
  // SUA v311 ONB-1 (Linh 08:47 21/12): onboarding chi con 1 man (#onbOneCard); khach moi CO nut "Để sau" hien LUON (khong dieu kien trackChosen) + nut chinh "Bắt đầu học →".
  check("A10 onboarding wizard man 1: co #onbOneCard + nut chinh 'Tiếp tục →' + nut 'Để sau' voi khach moi (v313 QT-49)", !!q(w, "#onbOneCard") && !!q(w, "#onbOneGo") && txt(w, "#onbOneGo") === "Tiếp tục →" && !!q(w, "#onbOneSkip") && txt(w, "#onbOneSkip") === "Để sau");
  check("A10 man 1 wizard chi con 7 nut on dinh (v313: 5 vien ngon ngu + Tiep tuc + De sau)", qa(w, "#app button").length === 7, "got total " + qa(w, "#app button").length);
  // di het wizard 3 man roi bam "Hoc ngay voi tu cach khach" -> mo thang bai dau (khong con man #entryWelcome)
  const tr = q(w, '[data-onb1-track="en"]'); if (tr) tr.click();
  const go1 = q(w, "#onbOneGo"); if (go1) go1.click(); // man 1 -> man 2
  const st = q(w, '[data-onb1-start="fresh"]'); if (st) st.click();
  const go2 = q(w, "#onbOneGo"); if (go2) go2.click(); // man 2 -> man 3
  const goBtn = q(w, "#onbOneGo"); if (goBtn) goBtn.click(); // man 3: hoc ngay voi tu cach khach
  check("A10b hoan thanh onboarding mo thang bai dau (pron), khong con man #entryWelcome", w.eval("state.onboardingDone") === true && !q(w, "#onbOneCard") && !q(w, "#entryWelcome") && w.eval("curLesson && curLesson.type") === "pron", "onboardingDone=" + w.eval("state.onboardingDone") + " type=" + w.eval("curLesson && curLesson.type"));
  check("A11 khong con khoi Why/FAQ tren trang chu", !q(w, "#homeWelcomeMore"));
  check("A11 Why/FAQ van con o tab Tro giup (da doi tu trang chu sang)", (function () { learner(w); w.eval("go('guide');"); const t = w.document.getElementById("app").textContent; return t.includes("Câu hỏi thường gặp") && t.includes("Vì sao học kiểu này nhớ lâu"); })());
}

// ---------- A12: Am yeu chi con strip + ke hoach (khong con the thu 3) ----------
{
  const w = loadWindow();
  learner(w);
  w.eval("state.pronDiag={en:{scores:[{sym:'æ',score:0,w:'cat',show:'cat',read:'',vi:'con mèo'}]}}; saveState(); go('home');");
  const strip = txt(w, "#homeStatusStrip");
  check("A12 strip co 1 nut dimlink 'Âm yếu: /æ/'", strip.includes("Âm yếu") && strip.includes("/æ/") && !!q(w, "#homeWeakLink"));
  const appHtml = w.document.getElementById("app").innerHTML;
  check("A12 'Âm yếu' xuat hien toi da 2 lan tren trang chu (strip + ke hoach)", countSub(appHtml, "Âm yếu") <= 2, "count=" + countSub(appHtml, "Âm yếu"));
  check("A12 khong con the goi y am yeu thu 3 (adaptiveNext)", !q(w, "#adaptiveNext-en"));
  const hwl = q(w, "#homeWeakLink"); if (hwl) hwl.click();
  check("A12b bam nut Am yeu mo dung luyen am yeu (pron)", w.eval("curLesson && curLesson.type") === "pron", "got " + w.eval("curLesson && curLesson.type"));
}

// ---------- B1: topbar mobile khong bi nuot nut ☰ ----------
{
  check("B1 CSS: mobile (<=900px) topbar-hidden bi vo hieu", htmlSrc.includes("@media(max-width:900px){body.topbar-hidden .app-topbar{transform:none}}"));
  const w = loadWindow();
  learner(w);
  w.document.documentElement.scrollTop = 200;
  w.dispatchEvent(new w.Event("scroll"));
  check("B1 cuon xuong qua 90px topbar an (class topbar-hidden)", w.document.body.classList.contains("topbar-hidden"));
  w.document.documentElement.scrollTop = 0;
  w.dispatchEvent(new w.Event("scroll"));
  check("B1 cuon len topbar hien lai", !w.document.body.classList.contains("topbar-hidden"));
}

// ---------- B2: drawer mobile mo duoc, dong duoc ----------
{
  const w = loadWindow();
  learner(w);
  Object.defineProperty(w, "innerWidth", { value: 360, configurable: true });
  check("B2 co lop phu + nut dong drawer", !!q(w, "#sbOverlay") && !!q(w, "#sbCloseBtn"));
  const mb = q(w, "#tbMenuBtn"); if (mb) mb.click();
  check("B2 bam ☰ (360px) mo drawer", w.document.body.classList.contains("sidebar-open"));
  const ov = q(w, "#sbOverlay"); if (ov) ov.click();
  check("B2 bam lop phu dong drawer", !w.document.body.classList.contains("sidebar-open"));
  if (mb) mb.click();
  check("B2 mo lai drawer de thu nut ✕", w.document.body.classList.contains("sidebar-open"));
  const cb = q(w, "#sbCloseBtn"); if (cb) cb.click();
  check("B2 bam ✕ dong drawer", !w.document.body.classList.contains("sidebar-open"));
  if (mb) mb.click();
  const nav = qa(w, "#appSidebarNav .home-navbtn")[1]; if (nav) nav.click();
  check("B2 bam 1 muc menu dong drawer + sang dung tab (SUA v304 S1: muc 2 = The gioi cap do)", !w.document.body.classList.contains("sidebar-open") && w.eval("curTab") === "roadmap", "curTab=" + w.eval("curTab"));
  w.eval("go('home');");
  if (mb) mb.click();
  const nav2 = qa(w, "#appSidebarNav .home-navbtn")[2]; if (nav2) nav2.click();
  check("B2b bam muc Luyen tap dong drawer + sang dung tab (SUA v304 S1: muc 3 = Luyen tap)", !w.document.body.classList.contains("sidebar-open") && w.eval("curTab") === "practice", "curTab=" + w.eval("curTab"));
}

// ---------- B3: thu gon thanh ben ----------
{
  const w = loadWindow();
  learner(w);
  const navBtns = qa(w, "#appSidebarNav .home-navbtn");
  check("B3 moi nut thanh ben co title + aria-label (SUA v304 S1: 8 nut)", navBtns.length === 8 && navBtns.every(b => (b.getAttribute("title") || "").length > 0 && (b.getAttribute("aria-label") || "").length > 0));
  w.eval("authState.user={email:'test@x.vn'}; render();");
  w.document.body.classList.add("sidebar-collapsed");
  check("B3 thu gon: nut Tai khoan van co title", (q(w, "#sbLoginBtn") || {}).title === "Tài khoản");
  check("B3 CSS: thu gon van giu khoi profile (chi an dong chu)", htmlSrc.includes("body.sidebar-collapsed .sb-profile{display:block}")
    && htmlSrc.includes("body.sidebar-collapsed .sb-profile p{display:none}"));
}

// ---------- B4/B5/B6/B7: CSS (khong tran 360px — kiem that bang mat tren may that, xem status) ----------
check("B4 chi con 1 dinh nghia .stat-strip dang grid (bo flex trung)", !htmlSrc.includes(".stat-strip{display:flex") && htmlSrc.includes(".stat-strip{display:grid"));
check("B4 o strip co min-width:0 + overflow-wrap", htmlSrc.includes(".stat-strip>*{min-width:0;overflow-wrap:break-word}"));
check("B5 h2 hero giam xuong 22px tren <=699px", htmlSrc.includes("@media(max-width:699px){#nextCard h2") && htmlSrc.includes("font-size:22px}"));
check("B6 nut chuyen track co overflow-wrap + min-width:0", htmlSrc.includes(".tracksw .btn{") && htmlSrc.includes("overflow-wrap:break-word;min-width:0}"));
check("B7 topbar <=699px co rule gap/padding rieng", htmlSrc.includes("@media(max-width:699px){.app-topbar{gap:6px;padding:8px 0;flex-wrap:wrap}"));

// ---------- S-10: dai vi tri chi o The gioi cap do + trang Hoc ----------
{
  const w = loadWindow();
  learner(w);
  const pos = () => { const el = q(w, "#u7Position"); return el && el.style.display !== "none" ? el.textContent : ""; };
  check("S-10 trang chu KHONG hien dai vi tri", pos() === "", "got " + JSON.stringify(pos()));
  w.eval("go('practice');");
  check("S-10 Luyen tap KHONG hien dai vi tri", pos() === "");
  w.eval("go('review');");
  check("S-10 On tap KHONG hien dai vi tri", pos() === "");
  w.eval("go('games');");
  check("S-10 Tro choi KHONG hien dai vi tri", pos() === "");
  w.eval("go('mine');");
  check("S-10 Ho so KHONG hien dai vi tri", pos() === "");
  w.eval("go('roadmap');");
  check("S-10 The gioi cap do CO hien dai vi tri", pos().length > 0, "got " + JSON.stringify(pos()));
  w.eval("openLesson({type:'quickcheck'});");
  check("S-10 trang Hoc (bai kiem tra nhanh) CO hien dai vi tri", pos().length > 0, "got " + JSON.stringify(pos()));
  w.eval("curLesson=null; go('home');");
  check("S-10 thoat bai ve trang chu lai an dai vi tri", pos() === "");
}

console.log("\nTOTAL " + total + " FAIL " + fails);
process.exit(fails ? 1 : 0);
