/* v215 (5a): U12 — DẤU HIỆU TIẾN BỘ + BIỂU ĐỒ TIẾN ĐỘ + HUY HIỆU.
   Kiểm trên BẢN SAO trong thư mục này (index.html đã áp U12; content-new.js
   và content.js là bản sao nháp v215 sau đợt 2; g71/sw/config chỉ đọc tham
   chiếu từ cây nháp, không sửa). Dữ liệu kiểm là fixture CỐ ĐỊNH gán trực
   tiếp vào `state` trong probe — không đọc dữ liệu thật của người dùng.
   Kiểm: (a) màn "Tiến bộ của tôi" render trong tab Hồ sơ, đủ 7 dấu hiệu;
   (b) 7 dấu hiệu tính đúng từ fixture (EN/ZH/TC + khách trống);
   (c) biểu đồ 7 ngày đúng từng cột phút; chuyển sang theo chặng đúng
   (Band 0 EN 5/8, Pinyin ZH 5/N, chặng 450 TC 3/N) rồi chuyển lại được;
   (d) 7 huy hiệu đúng logic đạt/chưa đạt; (e) TC/TP hiện "chưa lưu" thay
   vì bịa số lỗi đã sửa xong; (f) không ngôn ngữ gây áp lực trong khu
   huy hiệu; (g) khách trống: toàn 0, không số mẫu.
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v215_e_u12.js
   tại ~/workspace/v215-work/u12-progress/ */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const REBUILD = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }
function q(w, sel) { return w.document.querySelector(sel); }
function qa(w, sel) { return Array.from(w.document.querySelectorAll(sel)); }
function norm(s) { return String(s || "").replace(/\s+/g, " ").trim(); }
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
  const g71 = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"].map(f => fs.readFileSync(path.join(REBUILD, f), "utf8")).join("\n");
  let evalErr = "";
  try {
    w.eval(fs.readFileSync(path.join(BASE, "ielts-rebuild", "config.js"), "utf8") + "\n" +
      fs.readFileSync(path.join(DIR, "content.js"), "utf8") + "\n" +
      fs.readFileSync(path.join(DIR, "content-new.js"), "utf8") + "\n" + inlines + "\n" + g71 +
      "\n;window.__CONTENT = CONTENT;");
  } catch (e) { evalErr = e.message; }
  w.__supabaseReady = Promise.resolve({ auth: { getSession: function () { return Promise.resolve({ data: { session: { access_token: "tok-test" } } }); } } });
  w.__evalErr = evalErr;
  try { w.eval("state.trackChosen = true;"); } catch (e) {}
  return w;
}
function ev(w, code) { return w.eval(code); }
function setState(w, obj) { w.eval("Object.assign(state, " + JSON.stringify(obj) + ");"); }
function goMine(w) { w.eval("go('mine')"); }
function signVal(w, id) { const el = q(w, '[data-u12-sign="' + id + '"]'); return el ? el.dataset.u12Value : null; }
function signText(w, id) { const el = q(w, '[data-u12-sign="' + id + '"]'); return el ? norm(el.textContent) : ""; }
function badgeGot(w, id) { const el = q(w, '[data-u12-badge="' + id + '"]'); return el ? el.dataset.u12Got : null; }
function badgeUnknown(w, id) { const el = q(w, '[data-u12-badge="' + id + '"]'); return el ? el.dataset.u12Unknown : null; }
function chartBars(w) { return qa(w, "#u12ChartWrap .u12-bar").map(el => ({ label: el.dataset.u12Label, value: +el.dataset.u12Value, total: el.dataset.u12Total == null ? null : +el.dataset.u12Total })); }
function dstr(w, n) { return w.eval("addDaysStr(todayStr(), " + n + ")"); }

(async function main() {
  console.log("== A: nạp + màn render (khách trống) ==");
  {
    const w = loadWindow();
    check("A0 app nạp không lỗi eval", !w.__evalErr, w.__evalErr);
    goMine(w); await wait(120);
    check("A1 section Tiến bộ của tôi có trong tab Hồ sơ", !!q(w, "#u12ProgressCard"), "");
    check("A2 đủ 6 dấu hiệu (SUA 29/11 v267 D-01: bo dau hieu 'Phút học 7 ngày gần nhất' last7mins — phut 7 ngay van xem o bieu do)", qa(w, "[data-u12-sign]").length === 6, "n=" + qa(w, "[data-u12-sign]").length);
    check("A3 đủ 5 huy hiệu (SUA 29/11 v267 D-D05: bo huy hieu chuoi streak7/streak30 — trung Mốc thưởng theo chuỗi)", qa(w, "[data-u12-badge]").length === 5, "n=" + qa(w, "[data-u12-badge]").length);
    check("A4 khách trống: âm 0/43 (SUA 30/12 v330 PR-SYS INF-08: 0/44->0/43 — U12_sounds EN dem theo khung dang mo, mac dinh My 43 am)", signVal(w, "sounds") === "0/43", signVal(w, "sounds"));
    check("A5 khách trống: âm yếu tốt nghiệp 0", signVal(w, "prongrad") === "0", signVal(w, "prongrad"));
    check("A6 khách trống: lỗi đã sửa xong 0", signVal(w, "fixed") === "0", signVal(w, "fixed"));
    check("A7 khách trống: chuỗi đạt mục tiêu 0", signVal(w, "goalrun") === "0", signVal(w, "goalrun"));
    check("A8 khách trống: ngày học 7 ngày 0/7", signVal(w, "last7days") === "0/7", signVal(w, "last7days"));
    check("A9 khách trống: không còn dấu hiệu 'phút 7 ngày' (D-01) nhưng biểu đồ 7 ngày vẫn hiện (phút xem ở biểu đồ)", !q(w, '[data-u12-sign="last7mins"]') && chartBars(w).length === 7, signVal(w, "last7mins"));
    check("A10 khách trống: tổng ngày học 0", signVal(w, "totaldays") === "0", signVal(w, "totaldays"));
    const bars = chartBars(w);
    check("A11 khách trống: biểu đồ 7 ngày có 7 cột toàn 0", bars.length === 7 && bars.every(b => b.value === 0), JSON.stringify(bars));
    check("A12 khách trống: không huy hiệu nào đạt", qa(w, "[data-u12-badge]").every(el => el.dataset.u12Got === "0"), "");
    check("A13 không có số mẫu: section không chứa số bịa 100/1000", !/1000 XP|100\/100/.test(norm(q(w, "#u12ProgressCard").textContent)), "");
  }

  console.log("\n== B: EN fixture — 7 dấu hiệu + biểu đồ 7 ngày ==");
  {
    const w = loadWindow();
    const syms = w.eval("phAllOrder().slice(0,10)");
    const phDone = {}; syms.forEach(s => phDone[s] = true);
    const pronSrs = {};
    syms.slice(0, 3).forEach(s => pronSrs["s:en:" + s] = { track: "en", kind: "sound", sym: s, done: true });
    pronSrs["s:en:" + syms[3]] = { track: "en", kind: "sound", sym: syms[3], done: false };
    const cards = {}; for (let i = 0; i < 120; i++) cards["s0:" + i] = { box: 5 };
    const progress = {};
    w.eval("learningSteps().slice(0,4).map(function(s){return s.id;})").forEach(id => progress["ch1:" + id] = { done: true });
    const checkin = {}, studyLog = {};
    [0, -1, -2, -4, -5, -6, -10, -20].forEach(n => checkin[dstr(w, n)] = true);
    const mins = { 0: 45, "-1": 30, "-2": 20, "-4": 60, "-5": 10, "-6": 35, "-7": 15 };
    Object.keys(mins).forEach(n => studyLog[dstr(w, +n)] = mins[n]);
    setState(w, {
      track: "en", goal: 30, checkin, studyLog, phDone, pronSrs, cards, progress,
      hard: { h1: { done: true }, h2: { done: true }, h3: { done: true }, h4: { done: false }, h5: { done: false } },
      chapterTestDone: { "Band 0": true }
    });
    goMine(w); await wait(120);
    check("B0 app nạp không lỗi eval", !w.__evalErr, w.__evalErr);
    check("B1 âm đã xong 10/43 (SUA 30/12 v330 PR-SYS INF-08: 10/44->10/43 — nhu A4)", signVal(w, "sounds") === "10/43", signVal(w, "sounds"));
    check("B2 âm yếu đã tốt nghiệp 3", signVal(w, "prongrad") === "3", signVal(w, "prongrad"));
    check("B3 lỗi đã sửa xong 3", signVal(w, "fixed") === "3", signVal(w, "fixed"));
    check("B4 chuỗi đạt mục tiêu 2 (45,30 rồi 20<30)", signVal(w, "goalrun") === "2", signVal(w, "goalrun"));
    check("B5 ngày học 7 ngày 6/7", signVal(w, "last7days") === "6/7", signVal(w, "last7days"));
    check("B6 phút 7 ngày = 200 (không tính ngày -7) — hàm U12_last7() còn, chỉ dấu hiệu hiển thị bị bỏ (D-01)", w.eval("U12_last7().minutes") === 200, "U12_last7().minutes=" + w.eval("U12_last7().minutes"));
    check("B7 tổng ngày học 8", signVal(w, "totaldays") === "8", signVal(w, "totaldays"));
    const bars = chartBars(w);
    check("B8 biểu đồ 7 ngày: 7 cột đúng từng phút [35,10,60,0,20,30,45]", JSON.stringify(bars.map(b => b.value)) === JSON.stringify([35, 10, 60, 0, 20, 30, 45]), JSON.stringify(bars.map(b => b.value)));
    check("B9 biểu đồ có viewBox đọc được trên điện thoại", !!q(w, "#u12ChartWrap svg.u12-chart") && q(w, "#u12ChartWrap svg").getAttribute("viewBox") === "0 0 360 190", "");
    check("B10 huy hiệu tốt nghiệp 100 từ ĐÃ đạt (120 thẻ)", badgeGot(w, "grad100") === "1", badgeGot(w, "grad100"));
    check("B11 huy hiệu chuỗi 7 ngày đã bỏ khỏi U12 (D-D05 — chuỗi xem ở dấu hiệu goalrun + Mốc thưởng theo chuỗi)", !q(w, '[data-u12-badge="streak7"]'), badgeGot(w, "streak7"));
    check("B12 huy hiệu đạt mục tiêu 5 ngày CHƯA đạt (chuỗi 2)", badgeGot(w, "goal5") === "0", badgeGot(w, "goal5"));
    check("B13 huy hiệu xong hết âm CHƯA đạt (10/43)", badgeGot(w, "sounds") === "0", badgeGot(w, "sounds"));
    check("B14 huy hiệu sửa xong 50 lỗi CHƯA đạt (3 lỗi)", badgeGot(w, "fix50") === "0" && badgeUnknown(w, "fix50") === "0", badgeGot(w, "fix50") + "/" + badgeUnknown(w, "fix50"));
    check("B15 huy hiệu chưa đạt có điều kiện rõ ràng (fix50 — streak7 đã bỏ, D-D05)", norm(q(w, '[data-u12-badge="fix50"]').textContent).indexOf("Cần: Sửa xong 50 lỗi") >= 0, norm(q(w, '[data-u12-badge="fix50"]').textContent));
    const badgeTxt = norm(q(w, ".u12-badges").textContent);
    check("B16 khu huy hiệu không có ngôn ngữ gây áp lực", !/xếp hạng|đếm ngược|mất huy hiệu|khóa bài/.test(badgeTxt) || /không mất đi, không khóa bài nào, không có bảng xếp hạng/.test(norm(q(w, "#u12ProgressCard").textContent)), badgeTxt.slice(0, 200));

    console.log("\n== C: chuyển chế độ biểu đồ (EN) ==");
    q(w, "#u12ModeStage").click(); await wait(60);
    check("C1 bấm Theo chặng → svg mode=stage", q(w, "#u12ChartWrap svg").dataset.u12Mode === "stage", "");
    const sbars = chartBars(w);
    const b0 = sbars.filter(b => b.label === "Band 0")[0];
    check("C2 cột Band 0 = 5/8 (4 bước + 1 kiểm tra cuối chương)", !!b0 && b0.value === 5 && b0.total === 8, JSON.stringify(b0));
    check("C3 mọi cột chặng: value <= total, total > 0", sbars.length > 1 && sbars.every(b => b.total > 0 && b.value <= b.total), JSON.stringify(sbars));
    check("C4 số cột chặng khớp U12_stageBars()", sbars.length === w.eval("U12_stageBars().length"), sbars.length + " vs " + w.eval("U12_stageBars().length"));
    q(w, "#u12Mode7d").click(); await wait(60);
    check("C5 bấm lại 7 ngày → svg mode=7d, 7 cột", q(w, "#u12ChartWrap svg").dataset.u12Mode === "7d" && chartBars(w).length === 7, "");
  }

  console.log("\n== D: fixture chuỗi 7 ngày — huy hiệu chuỗi đạt ==");
  {
    const w = loadWindow();
    const checkin = {}, studyLog = {};
    for (let n = 0; n >= -6; n--) { checkin[dstr(w, n)] = true; studyLog[dstr(w, n)] = 30; }
    setState(w, { track: "en", goal: 30, checkin, studyLog });
    goMine(w); await wait(120);
    check("D1 chuỗi 7 ngày: huy hiệu chuỗi 7 ngày đã bỏ khỏi U12 (D-D05 — chuỗi 7 hiện ở dấu hiệu goalrun, xem D4)", !q(w, '[data-u12-badge="streak7"]'), badgeGot(w, "streak7"));
    check("D2 chuỗi đạt mục tiêu 7: huy hiệu 5 ngày ĐÃ đạt", badgeGot(w, "goal5") === "1", badgeGot(w, "goal5"));
    check("D3 chuỗi 7 ngày: huy hiệu 30 ngày đã bỏ khỏi U12 (D-D05)", !q(w, '[data-u12-badge="streak30"]'), badgeGot(w, "streak30"));
    check("D4 dấu hiệu chuỗi đạt mục tiêu = 7", signVal(w, "goalrun") === "7", signVal(w, "goalrun"));
  }

  console.log("\n== E: ZH fixture ==");
  {
    const w = loadWindow();
    const syms = w.eval("zhPronSounds().slice(0,5).map(function(s){return s.sym;})");
    const zhPronDone = {}; syms.forEach(s => zhPronDone[s] = true);
    const stepIds = w.eval("ZH_PH_STEPS.slice(0,5).map(function(s){return s.id;})");
    const zhPhDone = {}; stepIds.forEach(id => zhPhDone[id] = true);
    const zhHard = { a: { done: true }, b: { done: true }, c: { done: false }, d: { done: false } };
    const pronSrs = {};
    syms.slice(0, 2).forEach(s => pronSrs["s:zh:" + s] = { track: "zh", kind: "sound", sym: s, done: true });
    setState(w, { track: "zh", zhPronDone, zhPhDone, zhHard, pronSrs });
    goMine(w); await wait(120);
    const total = w.eval("zhPronSounds().length");
    check("E1 ZH âm đã xong 5/" + total, signVal(w, "sounds") === "5/" + total, signVal(w, "sounds"));
    check("E2 ZH âm yếu tốt nghiệp 2", signVal(w, "prongrad") === "2", signVal(w, "prongrad"));
    check("E3 ZH lỗi đã sửa xong 2", signVal(w, "fixed") === "2", signVal(w, "fixed"));
    q(w, "#u12ModeStage").click(); await wait(60);
    const sbars = chartBars(w);
    const p0 = sbars.filter(b => b.label === "Pinyin")[0];
    check("E4 ZH cột Pinyin = 5/" + w.eval("ZH_PH_STEPS.length"), !!p0 && p0.value === 5 && p0.total === w.eval("ZH_PH_STEPS.length"), JSON.stringify(p0));
    check("E5 ZH có đủ 8 cột chặng (Pinyin + HSK 1-7) (SUA 29/12 v327: 7->8 do +chặng 7)", sbars.length === 8, JSON.stringify(sbars.map(b => b.label)));
  }

  console.log("\n== F: TC fixture — lỗi đã sửa xong KHÔNG đếm được, không bịa ==");
  {
    const w = loadWindow();
    const all44 = w.eval("phAllOrder()");
    const phDone = {}; all44.forEach(s => phDone[s] = true);
    const learn3 = w.eval("(function(){var kinds=[\"vocab\",\"gram\",\"listen\",\"read\",\"speak\",\"write\"];var ids=[];TC_STAGES[0].steps.forEach(function(id){var m=tcStepMeta(id);if(m&&kinds.indexOf(m.kind)>=0)ids.push(id);});return ids.slice(0,3);})()");
    const tcDone = {}; learn3.forEach(id => tcDone[id] = true);
    setState(w, { track: "tc", phDone, tcDone, tcHard: [{ step: "v0", q: "x", done: false }] });
    goMine(w); await wait(120);
    check("F1 TC âm đã xong 43/43 (SUA 23/12 v315 W1-B3: bang am TC 43 am My — tcPhOrder 44 tru /ɒ/ (LOT-PALM gop), them ɪr/ɛr/ʊr hien dang ɪə/eə/ʊə qua tcEnKey; TC_PH_US 9 am; EN mac dinh 43 (khung My), khung Anh 44)", signVal(w, "sounds") === "43/43", signVal(w, "sounds"));
    check("F2 TC lỗi đã sửa xong hiện số thật 0 (SUA 29/11 v266 W6 TC#8: bo dem ben vung tcFixedKeys, khong con '—')", signVal(w, "fixed") === "0", signVal(w, "fixed"));
    check("F3 TC dấu hiệu lỗi hiện số thật đã sửa (0, chua sua loi nao)", signText(w, "fixed").indexOf("Lỗi đã sửa xong: 0") >= 0, signText(w, "fixed"));
    check("F4 TC huy hiệu sửa 50 lỗi đã đếm được (0/50, khong con 'chưa đếm được') (SUA 29/11 v266 W6 TC#8)", badgeUnknown(w, "fix50") === "0" && badgeGot(w, "fix50") === "0", badgeUnknown(w, "fix50") + "/" + badgeGot(w, "fix50"));
    check("F5 TC huy hiệu xong hết âm ĐÃ đạt", badgeGot(w, "sounds") === "1", badgeGot(w, "sounds"));
    q(w, "#u12ModeStage").click(); await wait(60);
    const sbars = chartBars(w);
    const c200 = sbars.filter(b => b.label === "200")[0]; /* SUA 19/12 v308: chang dau TC nay la 200 */
    check("F6 TC cột chặng 200: đã xong 3 bước (SUA 19/12 v308: chặng đầu TC nay là 200, khong còn 450 — seed 3 bước đầu TC_STAGES[0] roi vào chặng 200)", !!c200 && c200.value === 3, JSON.stringify(c200));
    check("F7 TC có đủ 6 cột chặng (SUA 19/12 v308: 4 -> 6 do Đợt A them chặng 200 + 960)", sbars.length === 6, JSON.stringify(sbars.map(b => b.label)));
  }

  console.log("\n== G: TP fixture — như TC, không bịa số lỗi ==");
  {
    const w = loadWindow();
    setState(w, { track: "tp", tpHard: [] });
    goMine(w); await wait(120);
    check("G1 TP lỗi đã sửa xong hiện số thật 0 (SUA 29/11 v266 W6 TP#11: bo dem ben vung tpFixedKeys)", signVal(w, "fixed") === "0", signVal(w, "fixed"));
    check("G2 TP huy hiệu sửa 50 lỗi đã đếm được (khong con 'chưa đếm được') (SUA 29/11 v266 W6 TP#11)", badgeUnknown(w, "fix50") === "0", badgeUnknown(w, "fix50"));
    const total = w.eval("tpPronSounds().length");
    check("G3 TP âm đã xong 0/" + total + " (chưa học âm nào)", signVal(w, "sounds") === "0/" + total, signVal(w, "sounds"));
  }

  console.log("\n== TỔNG: " + (total - fails) + "/" + total + " PASS, " + fails + " FAIL ==");
  process.exit(fails ? 1 : 0);
})().catch(e => { console.log("HARNESS ERROR:", e && e.stack || e); process.exit(2); });
