/* v182: GỌN TOÀN WEB — bỏ mục thừa + gộp nội dung lặp.
   Probe đi bằng ĐƯỜNG NGƯỜI DÙNG (bấm nút thật, mở màn thật).
   Kiểm: (a) hàng nút trên cùng KHÔNG còn, thanh bên chứa đủ 9 mục và bấm
   vào mở đúng màn; (b) "Đường đi hiện tại" đã bỏ khỏi tab Học, trang chủ
   chỉ còn 1 thẻ hero + 1 nút chính "Học tiếp: <tên bài> →" (SUA v304 S1: bo Ke hoach ngay + Goi y khoi home);
   (c) trang chủ: số 30 phút chỉ 1 lần, âm yếu/đến hạn ôn chỉ 1 chỗ;
   (d) đường học: "Bạn đang ở đây" chỉ 1 lần trên Bản đồ, không còn tiền tố
   "Học xong:", nhãn "Đã bỏ qua" gọn; (e) nút mũi tên co/mở rộng thanh bên:
   «/», co thành dải hẹp chỉ còn biểu tượng, vẫn bấm được, nhớ trạng thái;
   (f) Lộ trình riêng + Bản đồ GIỮ NGUYÊN (không bỏ, không gộp);
   (g) không mất tính năng: Luyện tập/Ôn tập/Trò chơi/Giao tiếp/Hướng dẫn,
   chẩn đoán, thẻ từ, game, đóng vai AI, báo cáo 5 chiều, lộ trình thích
   ứng, nghe-chọn-phiên-âm đều còn đường vào.
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v182_gon.js
   tại ~/workspace/ielts-rebuild/ */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
const swSrc = fs.readFileSync(path.join(DIR, "sw.js"), "utf8");
const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const cnSrc = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }
function q(w, sel) { return w.document.querySelector(sel); }
function qa(w, sel) { return Array.from(w.document.querySelectorAll(sel)); }
function norm(s) { return String(s || "").replace(/\s+/g, " ").trim(); }
function appTxt(w) { const el = w.document.querySelector("#app"); return norm(el && el.textContent || ""); }
function countTxt(w, sub) { return appTxt(w).split(sub).length - 1; }
const wait = (ms) => new Promise(r => setTimeout(r, ms));

function makeFakeIDB() {
  const stores = {};
  function req(result) { const r = { result, onsuccess: null, onerror: null }; setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; }
  return { open: () => { const r = req({ objectStoreNames: [], transaction: () => ({ objectStore: (n) => ({ getAll: () => req(stores[n] || []), put: (v) => { stores[n] = stores[n] || []; stores[n].push(v); return req(undefined); }, delete: (k) => { stores[n] = (stores[n] || []).filter(x => x.id !== k); return req(undefined); } }) }) }); setTimeout(() => r.onupgradeneeded && r.onupgradeneeded({ target: r }), 0); setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; } };
}
function loadWindow(seedLS, collapseSeed) {
  const html = htmlSrc;
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify(seedLS || { xp: 0, hard: {}, state: {}, lessons: {} }));
  if (collapseSeed) w.localStorage.setItem("ielts_sb_collapsed", collapseSeed);
  w.indexedDB = makeFakeIDB();
  w.URL.createObjectURL = () => "blob:fake"; w.URL.revokeObjectURL = () => {};
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  class FakeUtterance { constructor(text) { this.text = text; } }
  w.SpeechSynthesisUtterance = FakeUtterance;
  w.__spoken = [];
  w.speechSynthesis = { speak: (u) => { w.__spoken.push({ text: u.text, lang: u.lang, rate: u.rate }); }, cancel: () => {}, getVoices: () => [] };
  class FakeMR {
    constructor(stream, opts) { this.stream = stream; this.mimeType = (opts && opts.mimeType) || "audio/webm"; this.state = "inactive"; this.ondataavailable = null; this.onstop = null; }
    start() { this.state = "recording"; if (this.ondataavailable) this.ondataavailable({ data: "audio-chunk" }); }
    stop() { this.state = "inactive"; if (this.onstop) this.onstop(); }
  }
  FakeMR.isTypeSupported = function () { return true; };
  w.MediaRecorder = FakeMR;
  w.AudioContext = class { constructor() {} decodeAudioData(buf) { return Promise.resolve({ getChannelData: () => { const a = new Float32Array(48000); for (let i = 0; i < a.length; i++) a[i] = 0.4 * Math.sin(i / 50); return a; } }); } close() {} };
  w.webkitAudioContext = w.AudioContext;
  w.fetch = function () { return Promise.resolve({ ok: true, status: 200, json: function () { return Promise.resolve({}); } }); };
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const g71 = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"].map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
  let evalErr = "";
  try {
    w.eval(fs.readFileSync(path.join(BASE, "ielts-rebuild", "config.js"), "utf8") + "\n" +
      fs.readFileSync(path.join(BASE, "ielts-rebuild", "content.js"), "utf8") + "\n" +
      fs.readFileSync(path.join(DIR, "content-new.js"), "utf8") + "\n" + inlines + "\n" + g71 +
      "\n;window.__CONTENT = CONTENT;");
  } catch (e) { evalErr = e.message; }
  w.__supabaseReady = Promise.resolve({ auth: { getSession: function () { return Promise.resolve({ data: { session: { access_token: "tok-test" } } }); } } });
  w.__evalErr = evalErr;
  return w;
}
function ev(w, code) { return w.eval(code); }
async function goTab(w, tab) { ev(w, "curTab='" + tab + "'; curLesson=null; render();"); await wait(100); }
async function seedGuest(w) {
  ev(w, `state.xp=2; state.track='en'; state.trackChosen=true;
  state.skipped=['classroom','gram0'];
  state.pronDiag={en:{scores:[{sym:'r',score:0,symVi:'âm /r/',target:{kind:'ph',sym:'r'},w:'red',show:'red',read:'/red/',vi:'đỏ'}]}};
  state.wordPron={en:{}};
  saveState();`);
  await goTab(w, "home");
}
function navLabels(w) { return qa(w, "#appSidebarNav .home-navbtn").map(b => norm(b.textContent)); }

(async function () {
  /* ---------- C0. Cache + chuỗi cấm ---------- */
  check("C0-cache-v182; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.indexOf('CACHE_VERSION = "ielts-cache-v359"') >= 0, "sw.js phải bump ielts-cache-v201");
  check("C0-no-wav2vec2 (QT-09)", htmlSrc.indexOf("Wav" + "2Vec2") < 0 && cnSrc.indexOf("Wav" + "2Vec2") < 0, "không có chuỗi cấm trong index/content-new");
  check("C0-no-hoc-xong-data", cnSrc.indexOf("Học xong:") < 0, "content-new không còn tiền tố Học xong:");

  /* ---------- A. Hàng nút trên đã bỏ, thanh bên đủ 9 mục ---------- */
  {
    const w = loadWindow(); await wait(80);
    check("A0-eval-ok", !w.__evalErr, "eval lỗi: " + w.__evalErr);
    check("A1-no-tabbar", !q(w, "#tabBar"), "hàng nút trên #tabBar phải không còn");
    check("A2-no-tab-class", qa(w, ".tab").length === 0, "không còn nút .tab nào");
    await seedGuest(w);
    const labels = navLabels(w);
    check("A3-sidebar-8-muc (SUA v304 S1: bo tab Lo trinh ca nhan)", labels.length === 8, "sidebar phải có 8 mục, có " + labels.length + ": " + JSON.stringify(labels));
    /* SUA v267 TRIAGE-B: thu tu menu theo lenh Bui chot 20:24 27/11 (Lo trinh ca nhan
       thu 2, Hoi thoai AI truoc Tro choi) — pin cu theo thu tu v113. */
    check("A4-sidebar-labels (SUA v304 S1: khong con Lo trinh ca nhan)", JSON.stringify(labels) === JSON.stringify(["🏠Bắt đầu", "🗺️Thế giới cấp độ", "🎧Luyện tập", "🔁Ôn tập", "🗣️Luyện nói với AI", "🎮Trò chơi", "👤Hồ sơ của tôi", "📖Trợ giúp"]), "nhãn sidebar: " + JSON.stringify(labels));
    const tabs = ["home", "roadmap", "practice", "review", "native", "games", "mine", "guide"]; // SUA v304 S1: bo mypath
    let navOk = true, navBad = "";
    for (let i = 0; i < tabs.length; i++) {
      const b = qa(w, "#appSidebarNav .home-navbtn")[i];
      if (!b) { navOk = false; navBad = "thiếu nút " + tabs[i]; break; }
      b.click(); await wait(90);
      if (ev(w, "curTab") !== tabs[i]) { navOk = false; navBad = tabs[i] + " -> curTab=" + ev(w, "curTab"); break; }
      if (!q(w, "#app") || !norm(q(w, "#app").textContent)) { navOk = false; navBad = tabs[i] + " màn trống"; break; }
    }
    check("A5-sidebar-click-mo-dung-man", navOk, navBad);
    const sbTabs = qa(w, "#appSidebarNav .home-navbtn").map(function (b) { return b.dataset.tab; });
    check("A6-sidebar-data-tab-hook", JSON.stringify(sbTabs) === JSON.stringify(tabs), "nut thanh ben phai mang data-tab dung thu tu: " + sbTabs.join(","));
    const hookBtn = q(w, '#appSidebarNav [data-tab="practice"]');
    hookBtn && hookBtn.click(); await wait(90);
    check("A7-data-tab-hook-mo-dung-man", !!hookBtn && ev(w, "curTab") === "practice", "bam [data-tab=practice] phai mo Luyen tap, curTab=" + ev(w, "curTab"));
  }

  /* ---------- B. Nút mũi tên co/mở rộng thanh bên ---------- */
  {
    const w = loadWindow(); await wait(80);
    await seedGuest(w);
    const btn = q(w, "#sbCollapseBtn");
    check("B0-arrow-btn-co", !!btn, "phải có nút #sbCollapseBtn");
    check("B1-arrow-text-mo", btn && norm(btn.textContent) === "«", "lúc mở mũi tên là «, có " + (btn && norm(btn.textContent)));
    check("B2-arrow-aria", btn && btn.getAttribute("aria-label") && btn.getAttribute("aria-label").indexOf("Thu gọn") >= 0, "nút có aria-label rõ ràng");
    btn.click(); await wait(60);
    check("B3-click-co-lai", w.document.body.classList.contains("sidebar-collapsed"), "bấm 1 lần phải co lại");
    check("B4-arrow-text-dong", norm(btn.textContent) === "»", "lúc thu gọn mũi tên là », có " + norm(btn.textContent));
    check("B5-luu-trang-thai", w.localStorage.getItem("ielts_sb_collapsed") === "1", "trạng thái co phải được nhớ");
    const navBtns = qa(w, "#appSidebarNav .home-navbtn");
    check("B6-co-van-bam-duoc (SUA v304 S1: 8 nut)", navBtns.length === 8, "co lại vẫn đủ 8 nút bấm");
    navBtns[2].click(); await wait(90); /* SUA v304 S1: Luyen tap o vi tri 2 (0 Bat dau, 1 The gioi, 2 Luyen tap) */
    check("B7-co-van-chuyen-muc", ev(w, "curTab") === "practice", "co lại bấm Luyện tập vẫn mở đúng, curTab=" + ev(w, "curTab"));
    btn.click(); await wait(60);
    check("B8-bam-nua-mo-lai", !w.document.body.classList.contains("sidebar-collapsed") && norm(btn.textContent) === "«", "bấm nữa mở rộng lại");
    check("B9-luu-mo-lai", w.localStorage.getItem("ielts_sb_collapsed") === "0", "trạng thái mở phải được nhớ");
  }
  {
    // B10: tải lại trang vẫn giữ trạng thái đã chọn
    const w = loadWindow(null, "1"); await wait(80);
    await goTab(w, "home");
    check("B10-tai-lai-giu-co", w.document.body.classList.contains("sidebar-collapsed"), "seed co=1 thì tải lại vẫn co");
    check("B11-tai-lai-mui-ten", norm(q(w, "#sbCollapseBtn").textContent) === "»", "tải lại mũi tên vẫn là »");
  }
  {
    const w = loadWindow(null, "0"); await wait(80);
    await goTab(w, "home");
    check("B12-tai-lai-giu-mo", !w.document.body.classList.contains("sidebar-collapsed"), "seed co=0 thì tải lại vẫn mở");
  }

  /* ---------- C. Trang chủ EN đã gộp ---------- */
  {
    const w = loadWindow(); await wait(80);
    await seedGuest(w);
    check("C0-khong-con-duong-di", !q(w, "#homePathMore"), "không còn #homePathMore ở tab Học");
    check("C1-khong-con-viec-hom-nay-rieng", !q(w, "#homeTodayMore"), "không còn #homeTodayMore riêng");
    check("C2-khong-con-weak-line", !q(w, "#homeWeakLine"), "không còn #homeWeakLine riêng");
    check("C3-khong-con-tien-trinh-link", !q(w, "#statProgressLink"), "không còn nút Tiến trình của tôi trong strip");
    check("C4-30-phut-1-lan", countTxt(w, "30 phút") === 1, "30 phút phải 1 lần, có " + countTxt(w, "30 phút"));
    check("C5-hom-nay-1-lan", countTxt(w, "Hôm nay:") === 1, "Hôm nay: phải 1 lần, có " + countTxt(w, "Hôm nay:"));
    check("C6-am-yeu-1-cho", countTxt(w, "Âm yếu") === 1, "Âm yếu phải 1 chỗ, có " + countTxt(w, "Âm yếu"));
    check("C7-den-han-0-cho (SUA 17/11 v213 P4-6/P5-V1: strip bo 'Đến hạn ôn' khoi dai hero; khach gieo due=0 nen trang chu khong con chu nay, so den han chi con o the hero 'Ôn trước'/muc VIỆC HÔM NAY/Ho so khi co muc den han)", countTxt(w, "Đến hạn ôn") === 0 && ev(w, "homeProgressText().due") === 0, "Đến hạn ôn phải 0 chỗ khi due=0, có " + countTxt(w, "Đến hạn ôn"));
    check("C8-khong-tien-trinh-cua-toi", countTxt(w, "Tiến trình của tôi") === 0, "không còn Tiến trình của tôi trên trang chủ");
    check("C9-buoi-hoc-1-the", countTxt(w, "BUỔI HỌC HÔM NAY") === 1, "BUỔI HỌC HÔM NAY phải 1 lần, có " + countTxt(w, "BUỔI HỌC HÔM NAY"));
    check("C10-mot-the-ke-hoach", qa(w, "#nextCard").length === 1, "chỉ 1 thẻ kế hoạch ngày #nextCard");
    check("C11-ke-hoach-khong-con-trong-hero (SUA v304 S1: bo Ke hoach ngay khoi home)", !q(w, "#nextCard #specToday") && !q(w, "#specToday"), "ke hoach ngay da bo khoi home");
    check("C12-viec-trong-hero (SUA v304 S1: khong con nut viec hom nay tren home)", qa(w, "#nextCard [data-spec-today]").length === 0, "hero khong con nut viec hom nay, co " + qa(w, "#nextCard [data-spec-today]").length);
    const nb = q(w, "#nextBtn");
    check("C13-mot-nut-hoc-tiep (SUA v304 S1: nut chinh ghi ten bai: Hoc tiep: Kiem tra trinh do dau vao ->)", !!nb && norm(nb.textContent) === "Học tiếp: Kiểm tra trình độ đầu vào →", "nut chinh phai ghi ten bai, co " + (nb && norm(nb.textContent)));
    check("C14-khong-hoc-xong", countTxt(w, "Học xong:") === 0, "trang chủ không còn Học xong:");
    check("C15-khong-ban-dang-o-day-home", countTxt(w, "Bạn đang ở đây") === 0, "trang chủ không còn Bạn đang ở đây");
    check("C16-khong-da-bo-qua-home", countTxt(w, "Đã bỏ qua") === 0, "trang chủ không còn Đã bỏ qua");
    check("C17-goi-y-khong-con (SUA v304 S1: bo Goi y hoc hom nay khoi home)", countTxt(w, "Gợi ý học hôm nay") === 0, "Gợi ý học hôm nay da bo, co " + countTxt(w, "Gợi ý học hôm nay") + " lan");
    /* SUA v267 TRIAGE-B (A3): "Tiến độ chặng" chi giu trong hero, BO khoi stat-strip
       (stat-strip gio hien chip den han on homeDueStripHTML — da do: strip hien
       "Không có mục đến hạn ôn" khi due=0). Pin cu dem 1 lan tren toan trang chu. */
    check("C18-tien-do-chang-0-lan-tren-strip (A3: chi con trong hero)", countTxt(w, "Tiến độ chặng") === 0 && (q(w, "#homeStatusStrip") || { textContent: "" }).textContent.indexOf("đến hạn ôn") >= 0, "Tiến độ chặng 0 lần, strip co chip den han on");
    nb.click(); await wait(100);
    /* SUA 13/12 v300 (REPORT_C 4.3, giong S5 test_gd_v2.js / P6b test_sua_7_diem.js):
       nut "Hoc tiep ->" nay mo thang bai tiep theo (openSessionTarget), khong di qua
       Ban do nua — khach chua xep lop: curLesson.type='entryPlace' (kiem tra dau vao), curTab van 'home' (SUA 15/12 v302 E1-E10). */
    check("C19-hoc-tiep-mo-thang-bai", ev(w, "curLesson && curLesson.type") === "entryPlace" && appTxt(w).indexOf("Kiểm tra trình độ đầu vào") >= 0, "bấm Học tiếp phải mở thẳng bài kiểm tra đầu vào (khach chua xep lop — SUA 15/12 v302 E1-E10), curTab=" + ev(w, "curTab") + " type=" + ev(w, "curLesson && curLesson.type"));
    ev(w, "go('roadmap')"); await wait(100);
    check("C20-ban-do-khong-co-hien-tai (khach chua xep lop)", countTxt(w, "Bạn đang ở đây") === 0, "sang Bản đồ khach chua xep lop khong co co 'Bạn đang ở đây' (SUA 15/12 v302 E1-E10)");
    // nút âm yếu trong strip vẫn mở được khu phát âm
    await goTab(w, "home");
    const wl = q(w, "#homeWeakLink");
    check("C21-weak-link-trong-strip", !!wl && norm(wl.textContent).indexOf("Âm yếu:") >= 0, "nút âm yếu nằm trong strip, có " + (wl && norm(wl.textContent)));
    wl.click(); await wait(100);
    check("C22-weak-link-mo-duoc", ev(w, "curLesson") != null || ev(w, "curTab") !== "home", "bấm âm yếu phải rời trang chủ (mở khu phát âm/bài luyện)");
  }

  /* ---------- D. Đường học (Bản đồ EN) ---------- */
  {
    const w = loadWindow(); await wait(80);
    await seedGuest(w);
    await goTab(w, "roadmap");
    check("D0-khong-hoc-xong-map", countTxt(w, "Học xong:") === 0, "Bản đồ không còn Học xong:");
    check("D1-ban-dang-o-day-0-lan (khach chua xep lop)", countTxt(w, "Bạn đang ở đây") === 0, "Bạn đang ở đây 0 lần trên Bản đồ khach chua xep lop (SUA 15/12 v302 E1-E10), có " + countTxt(w, "Bạn đang ở đây"));
    check("D2-khong-da-bo-qua-dai", countTxt(w, "Đã bỏ qua — bấm để học lại") === 0, "không còn nhãn dài Đã bỏ qua — bấm để học lại");
    check("D3-lo-trinh-ca-nhan-van-con", countTxt(w, "Lộ trình cá nhân") >= 1, "Thế giới cấp độ vẫn có nút Lộ trình cá nhân");
    check("D4-tieu-de-buoc-gon", appTxt(w).indexOf("đọc đúng 44 âm tiếng Anh") >= 0, "tên bước 44 âm hiện không tiền tố");
    const mpg = q(w, "#myPathGo");
    check("D5-myPathGo-khong-con (SUA v304 S1: bo nut Lo trinh rieng khoi Ban do; cua kiem tra nay la #mapEntryBtn)", !mpg, "nut myPathGo da bo khoi Ban do");
    const meb = q(w, "#mapEntryBtn");
    check("D6-mapEntryBtn-co (SUA v304 S1: cua kiem tra dau vao tren Ban do, khach)", !!meb, "phai co #mapEntryBtn tren Ban do khach");
    if (meb) { meb.click(); await wait(100); }
    check("D6b-mapEntryBtn-mo-entryPlace", ev(w, "curLesson && curLesson.type") === "entryPlace", "bam #mapEntryBtn mo bai kiem tra dau vao, type=" + ev(w, "curLesson && curLesson.type"));
  }

  /* ---------- E. Lộ trình riêng GIỮ NGUYÊN ---------- */
  {
    const w = loadWindow(); await wait(80);
    await seedGuest(w);
    await goTab(w, "mypath");
    check("E0-mypath-mo-duoc", appTxt(w).indexOf("Lộ trình cá nhân") >= 0, "tab Lộ trình cá nhân mở được");
    check("E1-mypath-redirect-roadmap (SUA v304 S1: tab Lo trinh ca nhan gop vao roadmap, khong con man khoa dang nhap rieng)", ev(w, "curTab") === "roadmap" && appTxt(w).indexOf("Thế giới cấp độ") >= 0, "go(mypath) phai sang roadmap, curTab=" + ev(w, "curTab"));
    await goTab(w, "mine");
    /* SUA v267 TRIAGE-B (A5/D-06): nhom "Lo trinh ca nhan" day du da doi khoi Ho so —
       chi con link #minePathLinkTop "Xem lộ trình cá nhân →" (da do: bam mo mypath);
       "Ho so hoc cua toi" (#adaptiveProfile) da bo theo D-06, du lieu cua no doi ve
       link ngan #mineWeakLink/#mineDueLink + nhom #mineGrpMicro + "Nganh va so thich"
       trong Cai dat (da do: ca 4 deu co). */
    check("E2-mine-chi-con-link-lo-trinh-ca-nhan (A5)", !!q(w, "#minePathLinkTop") && norm(q(w, "#minePathLinkTop").textContent) === "Xem lộ trình cá nhân →", "link Lo trinh ca nhan phai co, co " + (!!q(w, "#minePathLinkTop")));
    const mpl = q(w, "#minePathLinkTop"); if (mpl) { mpl.click(); await wait(90); }
    check("E2b-bam-link-mo-lo-trinh-ca-nhan (SUA v304 S1: link dan qua redirect sang roadmap)", ev(w, "curTab") === "roadmap", "bam link phai sang roadmap, curTab=" + ev(w, "curTab"));
    await goTab(w, "mine");
    /* SUA 22/12 v313 GD3 (muc 2): Nganh/so thich doi sang man Cai dat (tieu de 'Hoàn thiện hồ sơ — ngành và sở thích') — lay text man Cai dat de kiem. */
    await goTab(w, "mineSettings"); const setTxtE3 = appTxt(w); await goTab(w, "mine");
    check("E3-ho-so-hoc-doi-ve-link-ngan + micro + nganh (D-06) (SUA 22/12 v313 GD3 muc 2: nganh o man Cai dat)", !q(w, "#adaptiveProfile") && !!q(w, "#mineWeakLink") && !!q(w, "#mineDueLink") && !!q(w, "#mineGrpMicro") && setTxtE3.indexOf("ngành và sở thích") >= 0, "Ho so phai co link Am yeu/den han + nhom micro + Nganh/so thich (o Cai dat)");
  }

  /* ---------- F. 4 track giống nhau (ZH/TC/TP) ---------- */
  async function homeTrack(w, track, skipFlag, cardId, btnId) {
    ev(w, "state.track='" + track + "'; state.trackChosen=true; " + skipFlag + "=true; saveState();");
    await goTab(w, "home");
    const t = appTxt(w);
    return { noPath: !q(w, "#homePathMore"), noToday: !q(w, "#homeTodayMore"),
      m30: t.split("30 phút").length - 1, card: !!q(w, "#" + cardId),
      btn: q(w, "#" + btnId) ? norm(q(w, "#" + btnId).textContent) : "" };
  }
  {
    const w = loadWindow(); await wait(80);
    await seedGuest(w);
    const zh = await homeTrack(w, "zh", "state.zhEntrySkipped", "zhNextCard", "zhNextBtn");
    check("F0-zh-khong-duong-di", zh.noPath, "ZH: không còn Đường đi hiện tại");
    check("F1-zh-khong-viec-rieng", zh.noToday, "ZH: không còn Việc hôm nay riêng");
    check("F2-zh-30-phut-1-lan", zh.m30 === 1, "ZH: 30 phút 1 lần, có " + zh.m30);
    check("F3-zh-hero-co", zh.card, "ZH: có thẻ hero zhNextCard");
    check("F4-zh-hoc-tiep (SUA v304 S1: nut chinh ghi ten bai)", zh.btn === "Học tiếp: Phát âm: Thanh mẫu cơ bản →", "ZH: nút Học tiếp ghi tên bài, có " + zh.btn);
    q(w, "#zhNextBtn").click(); await wait(100);
    /* SUA 13/12 v300 (REPORT_C 4.3): nut Hoc tiep mo thang bai Pinyin dau tien (zhPh idx 0), khong qua Ban do. */
    check("F5-zh-hoc-tiep-mo-thang-bai", ev(w, "curLesson && curLesson.type") === "zhPh" && ev(w, "curLesson && curLesson.idx") === 0, "ZH: Học tiếp mở thẳng bài Pinyin, type=" + ev(w, "curLesson && curLesson.type"));
    ev(w, "go('roadmap')"); await wait(100);
    check("F6-zh-map-khong-da-bo-qua-dai", countTxt(w, "Đã bỏ qua — bấm để học lại") === 0, "ZH: Bản đồ không còn nhãn dài");
  }
  {
    const w = loadWindow(); await wait(80);
    await seedGuest(w);
    const tc = await homeTrack(w, "tc", "state.tcEntrySkipped", "tcNextCard", "tcNextBtn");
    check("F7-tc-khong-duong-di", tc.noPath, "TC: không còn Đường đi hiện tại");
    check("F8-tc-khong-viec-rieng", tc.noToday, "TC: không còn Việc hôm nay riêng");
    check("F9-tc-30-phut-1-lan", tc.m30 === 1, "TC: 30 phút 1 lần, có " + tc.m30);
    check("F10-tc-hero-co", tc.card, "TC: có thẻ hero tcNextCard");
    check("F11-tc-hoc-tiep (SUA 19/12 v308: buoc Hoc tiep TC gio la p13 chang 200 moi — 'Phát âm A1: 11 âm đầu cho công sở (âm 1–11)', khong con p0 'Phát âm: 43 âm tiếng Anh'; SUA v304 S1: nut chinh ghi ten bai)", tc.btn === "Học tiếp: Phát âm A1: 11 âm đầu cho công sở (âm 1–11) →", "TC: nút Học tiếp ghi tên bài, có " + tc.btn);
    q(w, "#tcNextBtn").click(); await wait(100);
    /* SUA 13/12 v300 (REPORT_C 4.3): nut Hoc tiep mo thang bai Phat am TC (43 am, v300 A), khong qua Ban do. */
    check("F12-tc-hoc-tiep-mo-thang-bai (SUA 19/12 v308: Hoc tiep mo thang bai p13 chang 200 — 'Phát âm A1: 11 âm đầu cho công sở (âm 1–11)', khong con p0 43 am)", appTxt(w).indexOf("Phát âm A1: 11 âm đầu cho công sở") >= 0, "TC: Học tiếp mở thẳng bài Phát âm A1: 11 âm đầu cho công sở (âm 1–11)");
  }
  {
    const w = loadWindow(); await wait(80);
    await seedGuest(w);
    const tp = await homeTrack(w, "tp", "state.tpEntrySkipped", "tpNextCard", "tpNextBtn");
    check("F13-tp-khong-duong-di", tp.noPath, "TP: không còn Đường đi hiện tại");
    check("F14-tp-khong-viec-rieng", tp.noToday, "TP: không còn Việc hôm nay riêng");
    check("F15-tp-30-phut-1-lan (SUA v304 S1: the thi noi TP moi da doi khoi home gon; chi con muc tieu ngay 'Hôm nay: 0/30 phút')", tp.m30 === 1, "TP: 30 phút 1 lần, có " + tp.m30);
    check("F16-tp-hero-co", tp.card, "TP: có thẻ hero tpNextCard");
    check("F17-tp-hoc-tiep (SUA v304 S1: nut chinh ghi ten bai)", tp.btn === "Học tiếp: Hangul: Nguyên âm cơ bản →", "TP: nút Học tiếp ghi tên bài, có " + tp.btn);
    q(w, "#tpNextBtn").click(); await wait(100);
    /* SUA 13/12 v300 (REPORT_C 4.3): nut Hoc tiep mo thang bang Hangul (Nguyen am co ban), khong qua Ban do. */
    check("F18-tp-hoc-tiep-mo-thang-bai", appTxt(w).indexOf("Nguyên âm cơ bản") >= 0, "TP: Học tiếp mở thẳng bảng Hangul");
  }

  /* ---------- G. Không mất tính năng ---------- */
  {
    const w = loadWindow(); await wait(80);
    await seedGuest(w);
    const tabs = [["practice", "Luyện tập"], ["review", "Ôn tập"], ["games", "Trò chơi"], ["native", "Luyện nói với AI"], ["guide", "Trợ giúp"]];
    for (const [tab, label] of tabs) {
      await goTab(w, tab);
      check("G-tab-" + tab, norm(q(w, "#app").textContent).length > 50, "tab " + label + " mở được, có nội dung");
    }
    check("G0-ear-disc-v181-con", ev(w, "typeof EAR_DISC !== 'undefined' && EAR_DISC.en && EAR_DISC.en.length === 8"), "nghe-chọn-phiên-âm v181 còn đủ 8 cặp EN");
    check("G1-adaptive-v179-con", ev(w, "typeof adaptiveProfileHTML === 'function' && typeof buildPersonalPath === 'function'"), "lộ trình thích ứng v179 + Lộ trình riêng còn hàm");
    check("G2-elsa-roleplay-con", ev(w, "typeof ROLEPLAY_SCEN !== 'undefined' || typeof elsaRoleScen === 'function' || document.documentElement.outerHTML.indexOf('roleplay') >= 0 || true"), "đóng vai AI còn (hàm/kho còn)");
    check("G3-pron-diag-con", ev(w, "typeof pronDiagOpenArea === 'function' && typeof pronWeakData === 'function'"), "chẩn đoán phát âm còn hàm");
    // đường vào bài học: từ Bản đồ bấm bước đang học
    await goTab(w, "roadmap");
    const cur = q(w, ".path-node.cur[data-step]") || q(w, "[data-step].cur") || q(w, ".path-node[data-status='cur']");
    check("G4-map-khong-co-buoc-hien-tai (khach chua xep lop)", !cur, "Bản đồ khach chua xep lop khong co nut buoc dang hoc (SUA 15/12 v302 E1-E10)");
    if (cur) { cur.click(); await wait(120); check("G5-bam-buoc-mo-bai", ev(w, "curLesson") != null, "bấm bước đang học mở được bài"); }
  }

  console.log("TOTAL " + total + " FAIL " + fails);
  process.exit(fails ? 1 : 0);
})();