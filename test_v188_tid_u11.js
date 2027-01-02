/* v188: TID U11 — DOC BAO SONG NGU, BAM TU TRA NGAY TRONG BAI.
   Probe đi bằng ĐƯỜNG NGƯỜI DÙNG (mở bài Đọc thật ở tab Luyện tập / bước
   Đọc thật của TC/TP, bấm từ thật trong bài, bấm nút Lưu thật, mở tab Ôn tập
   thật để thấy từ đã lưu).
   Kiểm: (a) bấm 1 từ trong bài đọc → hiện nghĩa + phát âm + nút lưu SRS,
   không rời khỏi bài đọc; (b) bấm lưu → mở Sổ lỗi sai thấy từ đó, đúng kho
   từng track (EN state.hard / ZH state.zhHard / TC state.tcHard /
   TP state.tpHard), SRS M1 nguyên vẹn (hẹn mai, đúng 2 lần cách quãng mới
   tốt nghiệp); (c) từ đã lưu hiện dấu đã lưu trong bài; (d) đủ 4 track
   (EN + ZH đi đủ sâu, TC + TP đủ sâu); (e) bài đọc là tự soạn của web
   (đoạn văn trên màn hình khớp kho bài đọc của web), không lấy báo thật;
   (f) không nhãn VIP/trả phí, không khóa bài; (g) tương thích tra từ cũ
   gd23 (alphabet vẫn tra được, từ lạ vẫn "chưa có trong kho").
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v188_tid_u11.js
   tại ~/workspace/ielts-rebuild/ */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const swSrc = fs.readFileSync(path.join(DIR, "sw.js"), "utf8");

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }
function q(w, sel) { return w.document.querySelector(sel); }
function qa(w, sel) { return Array.from(w.document.querySelectorAll(sel)); }
function norm(s) { return String(s || "").replace(/\s+/g, " ").trim(); }
function appTxt(w) { const el = w.document.querySelector("#app"); return norm(el && el.textContent || ""); }
const wait = (ms) => new Promise(r => setTimeout(r, ms));

function makeFakeIDB() {
  const stores = {};
  function req(result) { const r = { result, onsuccess: null, onerror: null }; setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; }
  return { open: () => { const r = req({ objectStoreNames: [], transaction: () => ({ objectStore: (n) => ({ getAll: () => req(stores[n] || []), put: (v) => { stores[n] = stores[n] || []; stores[n].push(v); return req(undefined); }, delete: (k) => { stores[n] = (stores[n] || []).filter(x => x.id !== k); return req(undefined); } }) }) }); setTimeout(() => r.onupgradeneeded && r.onupgradeneeded({ target: r }), 0); setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; } };
}
function loadWindow(seedLS) {
  const dom = new JSDOM(htmlSrc, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify(seedLS || { xp: 0, hard: {}, state: {}, lessons: {} }));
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
  const inlines = [...htmlSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const g71 = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"].map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
  let evalErr = "";
  try {
    w.eval(fs.readFileSync(path.join(DIR, "config.js"), "utf8") + "\n" + /* SUA 07/12 v286: nạp config.js/content.js từ cây nháp thay cây cũ english-web-standalone do §3.9 */
      fs.readFileSync(path.join(DIR, "content.js"), "utf8") + "\n" +
      fs.readFileSync(path.join(DIR, "content-new.js"), "utf8") + "\n" + inlines + "\n" + g71 +
      "\n;window.__CONTENT = CONTENT;");
  } catch (e) { evalErr = e.message; }
  w.__supabaseReady = Promise.resolve({ auth: { getSession: function () { return Promise.resolve({ data: { session: { access_token: "tok-test" } } }); } } });
  w.__evalErr = evalErr;
  /* người dùng đã chọn đường học (trackChosen) — nếu không, landing "CHÀO BẠN
     MỚI" chặn mọi tab và go('practice')/go('review') chỉ hiện landing. */
  try { w.eval("state.trackChosen = true;"); } catch (e) {}
  return w;
}
function ev(w, code) { return w.eval(code); }
function click(w, sel) { const el = q(w, sel); if (!el) throw new Error("không thấy " + sel); el.click(); }
function txt(w, sel) { const el = q(w, sel); return el ? el.textContent || "" : ""; }
function goPractice(w) { click(w, '#appSidebarNav [data-tab="practice"]'); }
function noVipText(w) {
  const t = appTxt(w).replace("AI chấm Viết 4 tiêu chí — chỉ mở cho VIP", "").replace("AI chấm 4 tiêu chí chỉ mở cho tài khoản VIP. Yêu cầu VIP", "");
  const bad = [];
  if (/\bVIP\b/.test(t)) bad.push("VIP");
  if (t.indexOf("trả phí") >= 0) bad.push("trả phí");
  if (t.indexOf("nâng cấp VIP") >= 0) bad.push("nâng cấp VIP");
  return bad;
}
function tomorrowStr(w) { return w.eval("addDaysStr(todayStr(), 1)"); }

(async function main() {
  console.log("== A: cache v188 ==");
  check("A1 sw.js CACHE_VERSION = ielts-cache-v333; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.indexOf('"ielts-cache-v359"') >= 0);
  check("A2 sw.js không còn ielts-cache-v187", swSrc.indexOf("ielts-cache-v187") < 0);

  console.log("\n== B: EN pha 2 — đường người dùng (Luyện tập → bài Đọc → Đọc kỹ) ==");
  {
    const w = loadWindow();
    check("B0 app nạp không lỗi eval", !w.__evalErr, w.__evalErr);
    goPractice(w);
    await wait(120); /* tab Luyện tập điền lười qua setTimeout(0) — chờ nội dung hiện */
    /* SUA 14/12 v300 vong 2 N4: cum G1-G6 bi park luc mo tab Luyen tap — mo het cum truoc khi bam nut bai Doc (nut [data-skillread] o cum G3, chua mo cum thi chua co trong DOM). */
    ["G1", "G2", "G3", "G4", "G5", "G6"].forEach(function (g6) { var c = w.document.querySelector('#app details.g1-cluster[data-g6="' + g6 + '"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } });
    click(w, '[data-skillread="0"]'); /* bài Đọc 0: The Rise of Urban Farming */
    click(w, "#readTheoryGo");
    const idx = ev(w, "curLesson.idx");
    check("B1 bài đọc có từ bấm được (>10) + hộp tra từ", qa(w, ".u11-word").length > 10 && !!q(w, "#dictBox") && !!q(w, "#dictInp") && !!q(w, "#dictBtn"), "u11-word=" + qa(w, ".u11-word").length + " idx=" + idx);
    /* chọn từ thật đầu tiên trong bài có trong kho (bỏ chữ cái đơn — thẻ chữ cái) */
    let pick = null;
    for (const b of qa(w, ".u11-word")) {
      const cand = b.dataset.u11Word || "";
      if (cand.length < 2) continue;
      const r = ev(w, 'u11Lookup("en",' + JSON.stringify(cand) + ')');
      if (r && r.found) { pick = { word: cand, res: r }; break; }
    }
    check("B1b trong bài có từ nằm trong kho từ của web để bấm tra", !!pick);
    if (pick) {
      const btn = q(w, '[data-u11-word="' + pick.word + '"]');
      btn.click(); await wait(60);
      const res = txt(w, "#dictResult");
      check("B2 bấm từ → hiện nghĩa + phát âm, vẫn ở trong bài đọc", res.indexOf(pick.res.vi) >= 0 && res.indexOf(pick.res.pron) >= 0 && !!q(w, "#readStart"), res.slice(0, 120));
      check("B2b có nút Nghe phát âm + nút Lưu vào SRS", !!q(w, "#u11Hear") && !!q(w, "#u11Save"));
      const spokenBefore = w.__spoken.length;
      click(w, "#u11Hear"); await wait(60);
      check("B3 nút Nghe phát âm đọc đúng từ đã bấm", w.__spoken.length > spokenBefore && w.__spoken[w.__spoken.length - 1].text === pick.res.w, JSON.stringify(w.__spoken.slice(-1)));
      click(w, "#u11Save"); await wait(60);
      const key = "srs:saved:read:" + idx + ":w:" + pick.res.w;
      const entry = ev(w, "state.hard[" + JSON.stringify(key) + "]");
      check("B4 bấm lưu → vào state.hard, kind srs, hẹn ngày mai (SRS M1)", !!entry && entry.kind === "srs" && entry.due === tomorrowStr(w) && entry.streak === 0 && entry.level === 0, JSON.stringify(entry));
      check("B4b sau khi lưu hiện '✓ Đã lưu vào Sổ lỗi sai', nút từ có dấu đã lưu", txt(w, "#dictResult").indexOf("Đã lưu vào Sổ lỗi sai") >= 0 && q(w, '[data-u11-word="' + pick.word + '"]').classList.contains("u11-saved"));
      const inp = q(w, "#dictInp"); inp.value = "zzzzqq"; click(w, "#dictBtn"); await wait(60);
      check("B5 gõ từ lạ → ghi rõ chưa có trong kho, không bịa nghĩa, không nút lưu", txt(w, "#dictResult").indexOf("chưa có trong kho") >= 0 && !q(w, "#u11Save"), txt(w, "#dictResult").slice(0, 120));
      check("B6 tương thích tra từ cũ gd23: alphabet tìm thấy, từ lạ không thấy", ev(w, 'gd23DictLookup("alphabet").found') === true && ev(w, 'gd23DictLookup("zzzzqq").found') === false);
      ev(w, "go('review')");
      check("B7 mở tab Ôn tập thấy từ đã lưu trong Sổ lỗi sai", appTxt(w).indexOf(pick.res.w) >= 0);
      check("B7b từ đã lưu KHÔNG lọt sang kho ZH/TC/TP", Object.keys(ev(w, "state.zhHard || {}")).length === 0 && (ev(w, "state.tcHard || []")).length === 0 && (ev(w, "state.tpHard || []")).length === 0);
    }
    check("B8 màn bài Đọc không nhãn VIP/trả phí", noVipText(w).length === 0, noVipText(w).join(","));
  }

  console.log("\n== C: EN pha quiz — bài đọc vẫn bấm tra được khi làm câu hỏi ==");
  {
    const w = loadWindow();
    ev(w, "openLesson({type:'skillRead', idx:0, theoryDone:true, quiz:true})");
    check("C1 pha quiz: bài đọc có từ bấm được (>10) + hộp tra từ", qa(w, ".u11-word").length > 10 && !!q(w, "#dictBox"), "u11-word=" + qa(w, ".u11-word").length);
    const btn = q(w, '[data-u11-word="water"]');
    check("C1b từ 'water' có trong bài Đọc 0 (The Rise of Urban Farming)", !!btn);
    if (btn) {
      btn.click(); await wait(60);
      const res = txt(w, "#dictResult");
      check("C2 bấm 'water' → nghĩa 'nước' + phát âm /ˈwɔːtɚ/", res.indexOf("nước") >= 0 && res.indexOf("/ˈwɔːtɚ/") >= 0, res.slice(0, 120)); /* SUA W1-INT v315: W1-E/W1-G My hoa IPA the "water" /ˈwɔːtə(ɹ)/ -> /ˈwɔːtɚ/ (r-color My); nghia "nuoc" khong doi. */
    }
    const storeText = ev(w, "window.__CONTENT.reading[0].text").slice(0, 40);
    check("C3 đoạn văn trên màn hình khớp bài đọc tự soạn của web (không lấy báo thật)", appTxt(w).indexOf(norm(storeText).slice(0, 25)) >= 0, storeText);
    check("C4 pha quiz: bài đọc vẫn hiện ngay trên màn làm bài (không khóa/giấu)", !!q(w, "#readPassageToggle") && !!q(w, "#readPassageBody"));
  }

  console.log("\n== D: ZH — pha 1 + pha quiz ==");
  {
    const w = loadWindow();
    ev(w, "state.track='zh'; openLesson({type:'zhRead', idx:0})");
    check("D1 bài Đọc ZH có từ bấm được (>5) + hộp tra từ", qa(w, ".u11-word").length > 5 && !!q(w, "#dictBox"), "u11-word=" + qa(w, ".u11-word").length);
    const btn = q(w, '[data-u11-word="家"]');
    check("D1b chữ 家 có trong bài Đọc ZH 0", !!btn);
    if (btn) {
      btn.click(); await wait(60);
      const res = txt(w, "#dictResult");
      check("D2 bấm 家 → nghĩa 'nhà, gia đình' + pinyin 'jiā', vẫn ở trong bài", res.indexOf("nhà, gia đình") >= 0 && res.indexOf("jiā") >= 0 && !!q(w, "#zhReadStart"), res.slice(0, 120));
      check("D2b có nút Nghe + nút Lưu vào SRS", !!q(w, "#u11Hear") && !!q(w, "#u11Save"));
      click(w, "#u11Save"); await wait(60);
      const entry = ev(w, 'state.zhHard["srs:saved:zhRead:nha:w:家"]');
      check("D3 bấm lưu → vào state.zhHard (kho riêng ZH), dạng quiz để buổi ôn chấm được, hẹn mai (SUA 05/12 v284: vi 家 \"nhà, gia đình; nhà; gia đình\" -> \"nhà, gia đình; (hậu tố) nhà; chuyên gia (chỉ người làm nghề)\" do the lam sau them nghia hau to 画家/科学家; SUA 17/11 v216: vi 家 gop tu 2 the (\"nhà, gia đình\" + \"nhà; gia đình\") -> \"nhà, gia đình; nhà; gia đình\" theo hsk15_merge_log.json, giu tu 18:19)", !!entry && entry.kind === "quiz" && entry.due === tomorrowStr(w) && Array.isArray(entry.options) && entry.options.length === 3 && entry.options[entry.a] === "nhà, gia đình; (hậu tố) nhà; chuyên gia (chỉ người làm nghề)", JSON.stringify(entry));
      check("D3b từ đã lưu KHÔNG vào state.hard (không lọt sang buổi ôn EN)", !ev(w, 'state.hard["srs:saved:zhRead:nha:w:家"]'));
      check("D4 chữ 家 trong bài có dấu đã lưu", q(w, '[data-u11-word="家"]').classList.contains("u11-saved"));
    }
    click(w, "#zhReadStart"); await wait(60);
    check("D5 pha quiz ZH: bài đọc vẫn bấm tra được + hộp tra từ còn đó", qa(w, ".u11-word").length > 5 && !!q(w, "#dictBox"), "u11-word=" + qa(w, ".u11-word").length);
    const btn2 = q(w, '[data-u11-word="客厅"]');
    if (btn2) { btn2.click(); await wait(60); check("D5b pha quiz: bấm 客厅 → nghĩa 'phòng khách'", txt(w, "#dictResult").indexOf("phòng khách") >= 0, txt(w, "#dictResult").slice(0, 120)); }
    else check("D5b pha quiz: bấm 客厅 → nghĩa 'phòng khách'", false, "không thấy nút 客厅 ở pha quiz");
    ev(w, "go('review')");
    check("D6 mở tab Ôn tập (ZH) thấy 家 đã lưu trong Sổ lỗi sai", appTxt(w).indexOf("家") >= 0);
    check("D7 màn bài Đọc ZH không nhãn VIP/trả phí", noVipText(w).length === 0, noVipText(w).join(","));
  }

  console.log("\n== E: TC — pha 1 + pha quiz (bài có passage) ==");
  {
    const w = loadWindow();
    ev(w, "state.track='tc'; tcOpenStep('r8','practice')");
    check("E1 bài Đọc TC có từ bấm được (>5) + hộp tra từ", qa(w, ".u11-word").length > 5 && !!q(w, "#dictBox"), "u11-word=" + qa(w, ".u11-word").length);
    const btn = q(w, '[data-u11-word="workshop"]');
    check("E1b từ 'workshop' có trong bài Đọc TC r8", !!btn);
    if (btn) {
      btn.click(); await wait(60);
      const res = txt(w, "#dictResult");
      check("E2 bấm workshop → nghĩa 'buổi tập huấn' + phát âm /ˈwɝkʃɑp/", res.indexOf("buổi tập huấn") >= 0 && res.indexOf("/ˈwɝkʃɑp/") >= 0, res.slice(0, 120)); /* SUA 07/12 v286: /ˈwɜːkʃɒp/ (GB) -> /ˈwɝkʃɑp/ (Mỹ) do SYS-2 Mỹ hóa IPA TC (T1 §3.5) */
      click(w, "#u11Save"); await wait(60);
      const list = ev(w, "state.tcHard || []");
      const entry = list.find(function (h) { return h && h.kind === "srs" && h.qi === "w:workshop"; });
      check("E3 bấm lưu → vào state.tcHard (kho riêng TC), step = id bước thật r8, có ans để buổi ôn xáo đáp án, hẹn mai", !!entry && entry.step === "r8" && entry.ans === "buổi tập huấn" && entry.due === tomorrowStr(w), JSON.stringify(entry));
      check("E3b từ đã lưu KHÔNG vào state.hard", !ev(w, 'state.hard["srs:saved:tcRead:8:w:workshop"]'));
      check("E4 từ workshop trong bài có dấu đã lưu", q(w, '[data-u11-word="workshop"]').classList.contains("u11-saved"));
    }
    click(w, "#tcReadStart"); await wait(60);
    check("E5 pha quiz TC: bài đọc vẫn bấm tra được + hộp tra từ còn đó", qa(w, ".u11-word").length > 5 && !!q(w, "#dictBox"), "u11-word=" + qa(w, ".u11-word").length);
    const btn2 = q(w, '[data-u11-word="workshop"]');
    if (btn2) { btn2.click(); await wait(60); check("E5b pha quiz: bấm workshop đã lưu → hiện 'Đã lưu vào Sổ lỗi sai'", txt(w, "#dictResult").indexOf("Đã lưu vào Sổ lỗi sai") >= 0, txt(w, "#dictResult").slice(0, 120)); }
    else check("E5b pha quiz: bấm workshop đã lưu", false, "không thấy nút workshop ở pha quiz");
    ev(w, "go('review')");
    check("E6 mở tab Ôn tập (TC) thấy workshop đã lưu trong Sổ lỗi sai", appTxt(w).indexOf("workshop") >= 0);
    check("E7 màn bài Đọc TC không nhãn VIP/trả phí", noVipText(w).length === 0, noVipText(w).join(","));
  }

  console.log("\n== F: TP — pha 1 + pha quiz (bài có passage, tách tiểu từ) ==");
  {
    const w = loadWindow();
    ev(w, "state.track='tp'; tpOpenStep('r10','practice')");
    check("F1 bài Đọc TP có từ bấm được (>5) + hộp tra từ", qa(w, ".u11-word").length > 5 && !!q(w, "#dictBox"), "u11-word=" + qa(w, ".u11-word").length);
    const btn = q(w, '[data-u11-word="학교에"]');
    check("F1b token '학교에' có trong bài Đọc TP r10", !!btn);
    if (btn) {
      btn.click(); await wait(60);
      const res = txt(w, "#dictResult");
      check("F2 bấm 학교에 → tách tiểu từ 에, tra gốc 학교: 'trường học' + 'hakgyo'", res.indexOf("학교") >= 0 && res.indexOf("trường học") >= 0 && res.indexOf("hakgyo") >= 0, res.slice(0, 120));
      click(w, "#u11Save"); await wait(60);
      const list = ev(w, "state.tpHard || []");
      const entry = list.find(function (h) { return h && h.kind === "srs" && h.qi === "w:학교"; });
      check("F3 bấm lưu → vào state.tpHard (kho riêng TP), step = id bước thật r10, qi là gốc 학교, hẹn mai", !!entry && entry.step === "r10" && entry.ans === "trường học" && entry.due === tomorrowStr(w), JSON.stringify(entry));
      check("F3b từ đã lưu KHÔNG vào state.hard", !ev(w, 'state.hard["srs:saved:tpRead:10:w:학교"]'));
      check("F4 token 학교에 trong bài có dấu đã lưu", q(w, '[data-u11-word="학교에"]').classList.contains("u11-saved"));
    }
    click(w, "#tpReadStart"); await wait(60);
    check("F5 pha quiz TP: bài đọc vẫn bấm tra được + hộp tra từ còn đó", qa(w, ".u11-word").length > 5 && !!q(w, "#dictBox"), "u11-word=" + qa(w, ".u11-word").length);
    ev(w, "go('review')");
    check("F6 mở tab Ôn tập (TP) thấy 학교 đã lưu trong Sổ lỗi sai", appTxt(w).indexOf("학교") >= 0);
    check("F7 màn bài Đọc TP không nhãn VIP/trả phí", noVipText(w).length === 0, noVipText(w).join(","));
  }

  console.log("\n== G: nguồn bài đọc — tự soạn của web, không lấy báo thật ==");
  {
    const w = loadWindow();
    ev(w, "openLesson({type:'skillRead', idx:0, theoryDone:true, quiz:true})");
    check("G1 EN: đoạn văn khớp kho bài đọc của web", appTxt(w).indexOf("urban farming") >= 0);
    const w2 = loadWindow();
    ev(w2, "state.track='zh'; openLesson({type:'zhRead', idx:0})");
    check("G2 ZH: đoạn văn khớp kho bài đọc của web", appTxt(w2).indexOf("小明") >= 0);
    const w3 = loadWindow();
    ev(w3, "state.track='tc'; tcOpenStep('r8','practice')");
    check("G3 TC: đoạn văn khớp kho bài đọc của web", appTxt(w3).indexOf("training workshop") >= 0);
    const w4 = loadWindow();
    ev(w4, "state.track='tp'; tpOpenStep('r10','practice')");
    check("G4 TP: đoạn văn khớp kho bài đọc của web", appTxt(w4).indexOf("민준은 학생입니다") >= 0);
  }

  console.log("\n==== v188 TID U11: PASS " + (total - fails) + " / FAIL " + fails + " ====");
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error("HARNESS ERROR:", e && e.stack || e); process.exit(2); });