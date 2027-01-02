// Test dot chuan hoa 30/10: trang rieng "Giao tiep ban dia" giua On tap va Cua toi;
// 2 loai tro chuyen mo duoc tu trang moi; diem vao cu tro ve trang moi (khong mo tai cho);
// thanh ngon ngu 5 cot tren moi man chinh (SUA 10/12 v289: track 5 them nut t5); moi man chinh toi da 1 nut chinh.
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = process.env.PROBE_BASE || "/home/hatch/workspace/ielts-rebuild";
let fails = 0, total = 0;
function check(name, ok) { total++; if (!ok) { fails++; console.log("FAIL:", name); } else { console.log("PASS:", name); } }
function txt(el) { return (el && el.textContent || "").replace(/\s+/g, " "); }
function makeFakeIDB() {
  const stores = {};
  function req(result) { const r = { result, onsuccess: null, onerror: null }; setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; }
  return { open: () => { const r = req({ objectStoreNames: [], transaction: () => ({ objectStore: (n) => ({ getAll: () => req(stores[n] || []), put: (v) => { stores[n] = stores[n] || []; stores[n].push(v); return req(undefined); }, delete: (k) => { stores[n] = (stores[n] || []).filter(x => x.id !== k); return req(undefined); } }) }) }); setTimeout(() => r.onupgradeneeded && r.onupgradeneeded({ target: r }), 0); setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; } };
}
function loadWindow(opts) {
  opts = opts || {};
  const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.indexedDB = makeFakeIDB();
  w.URL.createObjectURL = () => "blob:fake"; w.URL.revokeObjectURL = () => {};
  w.navigator.mediaDevices = { getUserMedia: () => Promise.resolve({ getTracks: () => [] }) };
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  class FakeSR { constructor() { this.started = false; this.onresult = null; this.onerror = null; this.onend = null; } start() { this.started = true; } stop() { this.started = false; if (this.onend) this.onend(); } }
  w.SpeechRecognition = FakeSR; w.webkitSpeechRecognition = FakeSR;
  class FakeUtterance { constructor(text) { this.text = text; this.lang = ""; this.onstart = null; this.onend = null; this.onerror = null; } }
  w.SpeechSynthesisUtterance = FakeUtterance;
  w.speechSynthesis = { speak: (u) => { if (u.onstart) u.onstart(); }, cancel: () => {}, getVoices: () => [] };
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "Hello! Nice to meet you." }) });
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const contentJs = fs.readFileSync(path.join(DIR, "content.js"), "utf8");
  const contentNew = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
  const configJs = fs.readFileSync(path.join(DIR, "config.js"), "utf8");
  w.eval(configJs + "\n" + contentJs + "\n" + contentNew + "\n" + inlines + "\n;window.__TEST_CONTENT = CONTENT;");
  if (opts.loggedIn) w.__supabaseReady = Promise.resolve({ auth: { getSession: () => Promise.resolve({ data: { session: { access_token: "tok123" } } }) } });
  else w.__supabaseReady = Promise.resolve(null);
  try { var lg = w.document.querySelector("#landGuest"); if (lg) lg.click(); var le = w.document.querySelector("#landEn"); if (le) le.click(); } catch (e) {}
  /* SUA v304 S1: man mo dau moi la onboarding 1 man (#onbOneCard); #landGuest/#landEn khong con,
     khach chua chon track thi khong co link De sau — dat trang thai khach truc tiep roi bam De sau. */
  try { w.eval("state.authSkipped=true; state.trackChosen=true; state.track='en'; saveState(); render();"); var __sk = w.document.querySelector("#onbOneSkip"); if (__sk) __sk.click(); } catch (e) {}
  /* SUA v270 (cong F/F2): nut go tay/noi live chi mo bai tro chuyen cho VIP —
     pin VIP (CA user + vip; chi vip=true ma khong co user van la khach) de
     giu y do goc cua N7/N9 (bam nut mo dung bai). Pin sau cac click land. */
  if (opts.loggedIn) w.eval("authState.user = {id:'u1', email:'vip@test.vn'}; authState.vip = true; render();");
  return w;
}
function click(w, sel) { const el = w.document.querySelector(sel); if (el) el.click(); return el; }
function goTab(w, t) { click(w, '#appSidebarNav [data-tab="' + t + '"]'); }

async function main() {
  // ---- 1. Thu tu man: ... On tap -> Giao tiep ban dia -> Cua toi ----
  {
    const w = loadWindow({});
    const tabs = [...w.document.querySelectorAll("#appSidebarNav .home-navbtn")].map(b => b.dataset.tab);
    check("N1 thu tu tab: roadmap ngay sau home (SUA v304 S1: mypath gop vao roadmap, khong con tab rieng), review -> native -> games -> mine (SUA v267: thu tu Bui chot 20:24 27/11 — home,roadmap,practice,review,native,games,mine,guide)", !tabs.includes("mypath") && tabs.indexOf("roadmap") === tabs.indexOf("home") + 1 && tabs.indexOf("native") === tabs.indexOf("review") + 1 && tabs.indexOf("games") === tabs.indexOf("native") + 1 && tabs.indexOf("mine") === tabs.indexOf("games") + 1, tabs.join(","));
    const nativeBtn = w.document.querySelector('#appSidebarNav [data-tab="native"] .sb-txt');
    check("N2 nut tab hien dung ten 'Hoi thoai AI'", !!nativeBtn && nativeBtn.textContent.trim() === "Luyện nói với AI");
  }
  // ---- 2. Trang moi: noi dung + 2 nut mo dung bai tro chuyen ----
  {
    const w = loadWindow({ loggedIn: true });
    goTab(w, "native");
    const app = w.document.querySelector("#app");
    check("N3 trang moi co tieu de Hoi thoai AI", !!app.querySelector("h2") && app.querySelector("h2").textContent.includes("Luyện nói với AI"));
    check("N4 trang moi neu ro hop dong: AI khong phai nguoi that + noi live chi tieng Anh + khong cham diem", txt(app).includes("không phải người thật") && txt(app).includes("CHỈ TIẾNG ANH") && txt(app).includes("không chấm điểm trong lúc nói"));
    check("N5 trang moi co ca 2 nut go tay + noi live", !!app.querySelector('[data-chat="type"]') && !!app.querySelector('[data-chat="voice"]'));
    check("N6 trang moi co dung 1 nut chinh la nut Gui nhanh (SUA 13/12 v300 N8/C-3.1: trang Hoi thoai AI them cua phan biet khach/thuong/VIP — VIP co the #nativeQuick + nut chinh #nativeQuickSend 'Gửi'; 2 lua chon go tay/noi live van ngang nhau, khong phai nut chinh)", app.querySelectorAll(".btn-primary").length === 1 && !!app.querySelector("#nativeQuickSend"));
    click(w, '[data-chat="type"]');
    check("N7 nut go tay mo dung bai tro chuyen go tay", txt(w.document.querySelector("#app")).includes("Trò chuyện gõ tay với AI"));
    click(w, "#btnBack");
    check("N8 quay lai tu bai tro chuyen ve dung trang Giao tiep ban dia", !!w.document.querySelector('#appSidebarNav [data-tab="native"].on'));
    click(w, '[data-chat="voice"]');
    check("N9 nut noi live mo dung bai tro chuyen noi live", txt(w.document.querySelector("#app")).includes("Trò chuyện nói live với AI"));
  }
  // ---- 3. Diem vao cu tro ve trang moi, khong mo tai cho ----
  {
    const w = loadWindow({});
    goTab(w, "roadmap");
    check("N10 Ban do khong con nut mo tro chuyen tai cho", !w.document.querySelector("#mapChatType") && !w.document.querySelector("#mapChatVoice"));
    check("N11 (SUA v304 S1: cua AI da go khoi Lo trinh — AI chi con 1 cua la tab Hoi thoai AI) Ban do khong con nut #mapToNative; bam tab Hoi thoai AI o sidebar thi sang dung trang", !w.document.querySelector("#mapToNative") && (function () { click(w, '#appSidebarNav [data-tab="native"]'); return !!w.document.querySelector('#appSidebarNav [data-tab="native"].on') && (txt(w.document.querySelector("#app")) || "").includes("Luyện nói với AI"); })());
    goTab(w, "practice");
    /* SUA 13/12 v300 N4: nut #speakToNative o cum Luyen nghe-nói-doc-viet (G3) bi park luc mo tab — mo cum truoc. */
    { const g3 = w.document.querySelector('#app details.g1-cluster[data-g6="G3"]'); if (g3) { g3.open = true; g3.dispatchEvent(new w.Event("toggle")); } }
    check("N12 Luyen tap -> Noi khong con nut mo tro chuyen tai cho", !w.document.querySelector('[data-chat="type"]') && !w.document.querySelector('[data-chat="voice"]'));
    const stn = click(w, "#speakToNative");
    check("N13 nut Luyen tap -> Noi sang dung trang Giao tiep ban dia", !!stn && !!w.document.querySelector('#appSidebarNav [data-tab="native"].on'));
    goTab(w, "mine");
    /* SUA v304 S3: cua Hoi thoai AI da go khoi Ho so theo brief (checklist tung noi giu 1 link) — Ho so khong con muc "Tro chuyen voi AI" / duong cu "Luyen tap -> Noi"; cua AI duy nhat la tab "Hoi thoai AI" tren thanh tab. */
    check("N14 Ho so khong con muc tro chuyen AI (S3 go cua AI khoi Ho so); cua AI duy nhat la tab Hoi thoai AI", !txt(w.document.querySelector("#app")).includes("Trò chuyện với AI") && !txt(w.document.querySelector("#app")).includes("vào Luyện tập → Nói") && (function () { w.eval("go('native')"); const ok = ((w.document.querySelector("#app h2") || {}).textContent || "") === "Luyện nói với AI"; w.eval("go('mine')"); return ok; })());
    check("N15 toan bo text khong con cau 'Mo ngay qua Luyen tap -> Noi' cho tro chuyen", !(w.document.body.textContent || "").includes("Mở ngay qua Luyện tập → Nói"));
  }
  // ---- 4. Thanh ngon ngu + nut chinh tren moi man chinh ----
  {
    const w = loadWindow({});
    ["home", "roadmap", "practice", "review", "native", "mine"].forEach(function (t) {
      goTab(w, t);
      const app = w.document.querySelector("#app");
      check("N16 man " + t + " co thanh ngon ngu 5 cot 1 lan o sidebar (SUA 13/12 v300 N4/B: #trackSwitch doi khoi #app sang sidebar thanh #sbTrackSwitch, 5 nut data-track-switch; SUA 10/12 v289: track 5 them nut t5)", w.document.querySelectorAll("#sbTrackSwitch").length === 1 && w.document.querySelectorAll("#sbTrackSwitch .btn").length === 5);
      check("N17 man " + t + " nut chinh theo v267 (SUA v267: roadmap chi 1 #mapNextGo — WB S6 bo #mapCh1; SUA v304 S1: mypath gop vao roadmap — khach mo details Lo trinh ca nhan moi thay nut, khong tinh nut chinh rieng; cac man khac toi da 1 — RIENG practice 2 nut chinh la NGHI HOI QUY v300 (nut the thi thu + nut Tiep theo), cho coordinator quyet, khong pin thanh 2)", t === "roadmap" ? (app.querySelectorAll(".btn-primary").length === 1 && !!app.querySelector("#mapNextGo") && !app.querySelector("#mapCh1")) : app.querySelectorAll(".btn-primary").length <= 1);
    });
  }
  // ---- 5. Cache len v30 khi day (SUA 01/11 dot day v30: bump cache v29 -> v30 cho ban day v30) ----
  {
    const sw = fs.readFileSync(path.join(DIR, "sw.js"), "utf8");
    check("N18 sw.js da ielts-cache-v333 (SUA 05/11 lat cat Rong Lua v77: bump cache v76 -> v77; SUA 05/11 v76: bump cache v75 -> v76; SUA 05/11 dot v74: bump cache v73 -> v74; SUA 05/11 dot v73: bump cache v72 -> v73; SUA 05/11 dot v72: bump cache v71 -> v72; SUA 05/11 dot v71: bump cache v70 -> v71; SUA 04/11 dot go game v70: bump cache v69 -> v70; SUA 04/11 dot ve/animation 2D v69: bump cache v68 -> v69; SUA 04/11 dot can doi bo cuc v68: bump cache v67 -> v68; SUA 04/11 dot gan hub v67: bump cache v66 -> v67; SUA 04/11 dot UI trang chu + workspace: bump cache v65 -> v66; SUA 04/11 dot tab Giai tri: bump cache v63 -> v65; SUA 04/11 dot Bento v63: bump cache v62 -> v63; SUA 04/11 dot v59: bump cache v58 -> v59; SUA 04/11 dot v58: bump cache v57 -> v58; SUA 04/11 dot v57: bump cache v56 -> v57; SUA 04/11 dot v56: bump cache v55 -> v56; SUA 04/11 dot v55: bump cache v54 -> v55; SUA 04/11 dot v54: bump cache v53 -> v54; SUA 03/11 dot dan-xen v47: bump cache v46 -> v47; SUA 03/11 dot Parroto: bump cache v47 -> v48; SUA 03/11 dot do hoa Parroto 4: bump cache v48 -> v49; SUA dot game 03/11: bump cache v49 -> v50; SUA dot link game ngoai 03/11: bump cache v50 -> v51; SUA dot video 03/11: bump cache v51 -> v52; SUA 04/11 dot v53: bump cache v52 -> v53); SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", sw.includes("ielts-cache-v359"));
  }
  console.log("TONG: " + total + " PASS, " + fails + " FAIL");
  process.exit(fails ? 1 : 0);
}
main();