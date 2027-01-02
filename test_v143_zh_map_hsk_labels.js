/* v143: S6 — BAN DO ZH GHI RO CAP HSK TUNG CHANG.
   - The chang ZH: "Chặng N: <tieu de>" -> "Chặng N · HSK N: <tieu de>" (ham zhStageBanner,
     dung chung cho ca 6 chang: chang 1 o zhMapHTML + chang 2-6 o zhStageMapBlock).
   - Anh xa chang N = HSK N chung minh bang code (khong doan):
     (1) nguong xep chang entry ZH 16 cau: 0-3→1, 4-6→2, 7-9→3, 10-12→4, 13-14→5, 15-16→6;
     (2) option loc Luyen tap ZH: "HSK " + st.stage;
     (3) chang 2-3 da co bo tu rieng HSK2/HSK3;
     (4) thi thu HSK1-6 song song kiem tra cuoi chang 1-6 (zhPracticeExamHTML).
   - 3 track con lai DA CO nhan cap tren the chang (khong sua):
     TC: tieu de chang "Chặng 450/600/750/900 — ..." (TC_STAGES);
     TP: tieu de chang "Hangul — bảng chữ", "TOPIK I — Cấp 1/2", "Hướng lên TOPIK II — nền tảng" (TP_STAGES);
     EN: the chuong "PHẦN N · Chương Band X: <tieu de>" (RB_CHAPTER_MAP band).
   - Duong nguoi dung that: khach -> chon track -> tab Ban do -> doc the chang.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v143_zh_map_hsk_labels.js */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }
function appTxt(w) { const el = w.document.querySelector("#app"); return (el && el.textContent || "").replace(/\s+/g, " "); }
const wait = (ms) => new Promise(r => setTimeout(r, ms));

function makeFakeIDB() {
  const stores = {};
  function req(result) { const r = { result, onsuccess: null, onerror: null }; setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; }
  return { open: () => { const r = req({ objectStoreNames: [], transaction: () => ({ objectStore: (n) => ({ getAll: () => req(stores[n] || []), put: (v) => { stores[n] = stores[n] || []; stores[n].push(v); return req(undefined); }, delete: (k) => { stores[n] = (stores[n] || []).filter(x => x.id !== k); return req(undefined); } }) }) }); setTimeout(() => r.onupgradeneeded && r.onupgradeneeded({ target: r }), 0); setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; } };
}
function loadWindow() {
  const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.indexedDB = makeFakeIDB();
  w.URL.createObjectURL = () => "blob:fake"; w.URL.revokeObjectURL = () => {};
  w.navigator.mediaDevices = { getUserMedia: () => Promise.resolve({ getTracks: () => [] }) };
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  class FakeSR { start() { const self = this; setTimeout(() => { if (self.onresult) self.onresult({ results: [[{ transcript: "" }]] }); }, 10); } stop() {} }
  w.SpeechRecognition = FakeSR; w.webkitSpeechRecognition = FakeSR;
  class FakeUtterance { constructor(text) { this.text = text; } }
  w.SpeechSynthesisUtterance = FakeUtterance;
  w.speechSynthesis = { speak: () => {}, cancel: () => {}, getVoices: () => [] };
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "Hi" }) });
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const g71 = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"].map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
  w.eval(fs.readFileSync(path.join(BASE, "ielts-rebuild", "config.js"), "utf8") + "\n" +
    fs.readFileSync(path.join(BASE, "ielts-rebuild", "content.js"), "utf8") + "\n" +
    fs.readFileSync(path.join(DIR, "content-new.js"), "utf8") + "\n" + inlines + "\n" + g71);
  w.__supabaseReady = Promise.resolve(null);
  w.__CONTENT = w.eval("typeof CONTENT !== 'undefined' ? CONTENT : null");
  return w;
}
async function landTrack(w, landId) {
  /* PIN-B3 v304 S1: #land* da bo, onboarding 1 man chan tab — dat state truc tiep
     (track theo landId) roi render. */
  const tr = landId.replace("#land", "").toLowerCase();
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; state.onboardingDone=true; state.track='" + tr + "'; render();"); } catch (e) { console.log("LAND_ERR", e.message); }
  await wait(50);
}
async function openRoadmap(w) {
  const tab = w.document.querySelector('[data-tab="roadmap"]');
  if (!tab) throw new Error("không thấy tab Bản đồ");
  tab.click();
  await wait(80);
}

const ZH_TITLES = [
  "Phát âm và chào hỏi",
  "Thanh điệu và so sánh bước đầu",
  "Từ hội thoại sang đoạn văn",
  "Học theo chủ đề, mở rộng theo chữ",
  "Học qua từ, đoạn văn dài",
  "Văn bản dài và viết lại"
];

(async function () {
  const idxSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const swSrc = fs.readFileSync(path.join(DIR, "sw.js"), "utf8");
  const newSrc = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");

  // ---------- A. Tinh: sua dung cho, anh xa chung minh duoc ----------
  check("A1-zhStageBanner ghi 'Chặng N · HSK N · CEFR ...:' chi o chang 1 (SUA v212: them nhan CEFR sau HSK N; SUA 13/12 v300 D I23: chi giu khi st.stage===1 — CEFR day du chuyen sang Tro giup #guideStandards)", idxSrc.indexOf("Chặng ' + st.stage + ' · HSK ' + st.stage + (zhCefr && st.stage === 1 ? ' · CEFR ' + esc(zhCefr.label) : '') + ': '") >= 0);
  check("A2-khong con dang cu 'Chặng N:' trong zhStageBanner", !/function zhStageBanner[\s\S]{0,400}Chặng ' \+ st\.stage \+ ': '/.test(idxSrc));
  check("A3-cache v143 trong sw.js, het v142; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.indexOf("ielts-cache-v359") >= 0 && swSrc.indexOf("ielts-cache-v304") < 0 && idxSrc.indexOf("ielts-cache-v304") < 0);
  check("A4-nguong entry ZH 0-3→1 ... 15→6, 16→7 co trong code (SUA 29/12 v327: 15-16→6 truoc day)", idxSrc.indexOf("0–3 → chặng 1, 4–6 → chặng 2, 7–9 → chặng 3, 10–12 → chặng 4, 13–14 → chặng 5, 15 → chặng 6, 16 → chặng 7") >= 0);
  check("A5-loc Luyen tap ZH dung 'HSK ' + st.stage", idxSrc.indexOf('"HSK " + st.stage') >= 0);
  check("A6-TC tieu de chang da co muc diem 450/600/750/900", ["Chặng 450 — Nền công sở", "Chặng 600 — Giao tiếp công việc", "Chặng 750 — Làm việc độc lập", "Chặng 900 — Thành thạo và thi thử"].every(s => newSrc.indexOf(s) >= 0));
  check("A7-TP tieu de chang da co cap (Hangul / TOPIK I Cap 1-2 / TOPIK II)", ["Hangul — bảng chữ", "TOPIK I — Cấp 1", "TOPIK I — Cấp 2", "Hướng lên TOPIK II — nền tảng"].every(s => newSrc.indexOf(s) >= 0));
  check("A8-EN the chuong hien band ('Chương ' + ch.band)", idxSrc.indexOf("Chương ' + esc(ch.band) + ': '") >= 0);

  // ---------- B. Duong nguoi dung that: ZH -> Ban do ----------
  const w = loadWindow();
  await landTrack(w, "#landZh");
  await openRoadmap(w);
  const t = appTxt(w);
  check("B1-Ban do ZH hien du 6 nhan 'Chặng N · HSK N'", [1, 2, 3, 4, 5, 6].every(n => t.indexOf("Chặng " + n + " · HSK " + n) >= 0), t.slice(0, 300));
  ZH_TITLES.forEach((title, i) => {
    const n = i + 1;
    check("B2-chang " + n + " dung tieu de '" + title + "' (SUA v212: banner them '· CEFR ...' sau HSK N; SUA 13/12 v300 D I23: CEFR chi con o chang 1, chang 2-6 chi 'Chặng N · HSK N: <tieu de>')", n === 1 ? t.indexOf("Chặng " + n + " · HSK " + n + " · CEFR A1 (ước lượng): " + title) >= 0 : t.indexOf("Chặng " + n + " · HSK " + n + ": " + title) >= 0);
  });
  const order = [1, 2, 3, 4, 5, 6].map(n => t.indexOf("Chặng " + n + " · HSK " + n));
  check("B3-thu tu chang 1..6 dung", order.every((v, i) => v >= 0 && (i === 0 || v > order[i - 1])), JSON.stringify(order));
  check("B4-khong con dang cu 'Chặng 1: Phát âm và chào hỏi'", t.indexOf("Chặng 1: Phát âm và chào hỏi") < 0);
  const banners = [...w.document.querySelectorAll(".unit-banner")].map(el => el.textContent.replace(/\s+/g, " "));
  const stageBanners = banners.filter(b => /Chặng \d · HSK \d/.test(b));
  check("B5-du 7 unit-banner chang co nhan HSK (SUA 29/12 v327: 6->7 do +chặng 7)", stageBanners.length === 7, "tim thay " + stageBanners.length + " / tong banner " + banners.length);
  check("B6-mo ta chang + tien do van con (khong mat noi dung)", t.indexOf("Mạch pinyin 7 bước") >= 0 && t.indexOf("Từ tích lũy") >= 0);

  // ---------- C. 3 track con lai: the chang van hien nhan cap (khong hoi quy) ----------
  const wTc = loadWindow();
  await landTrack(wTc, "#landTc");
  await openRoadmap(wTc);
  const tTc = appTxt(wTc);
  check("C1-Ban do TC van hien du 4 chang theo muc diem", ["Chặng 450", "Chặng 600", "Chặng 750", "Chặng 900"].every(s => tTc.indexOf(s) >= 0), tTc.slice(0, 200));

  const wTp = loadWindow();
  await landTrack(wTp, "#landTp");
  await openRoadmap(wTp);
  const tTp = appTxt(wTp);
  check("C2-Ban do TP van hien nhan cap (Hangul / TOPIK I Cap 1-2)", ["Hangul — bảng chữ", "TOPIK I — Cấp 1", "TOPIK I — Cấp 2"].every(s => tTp.indexOf(s) >= 0), tTp.slice(0, 200));

  const wEn = loadWindow();
  await landTrack(wEn, "#landEn");
  await openRoadmap(wEn);
  const tEn = appTxt(wEn);
  check("C3-Ban do EN van hien band tung chuong", tEn.indexOf("Chương Band 4,5") >= 0 && tEn.indexOf("Chương Band 6,5") >= 0, tEn.slice(0, 300));

  console.log("TONG V143 ZH MAP HSK LABELS: " + (total - fails) + " PASS, " + fails + " FAIL / " + total);
  process.exit(fails ? 1 : 0);
})();