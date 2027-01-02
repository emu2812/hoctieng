/* v160: S20 PHAN 2 — STUDY SETS PHAT AM "TU CUA TOI" (ELSA 9).
   Tu bo "Tu cua toi" (myWords) them che do luyen phat am: nut "Luyen phat am
   bo tu nay" trong muc Tu cua toi -> phien toi da 10 tu (nghe mau -> doc to
   cham tang 1 SR nhi phan nhu buoc 4) -> tong ket cuoi buoi + hen on lai sau
   7 ngay. Tu doc sai vao So loi sai + hang doi SRS phat am v159. Khong mic
   -> nghe + go lai. Tu chua co phien am thi canh bao, khong bia IPA.
   Duong nguoi dung that: khach -> luu 3 tu vao Tu cua toi -> bam nut luyen
   -> doc dung/sai co y -> tong ket + hen 7 ngay; khong mic (go lai); ZH
   (pinyin + SR zh-CN); TP (SR ko-KR); bo trong; tu chua co phien am.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v160_mywords_pron_study_sets.js */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }
function q(w, sel) { return w.document.querySelector(sel); }
function appTxt(w) { const el = w.document.querySelector("#app"); return (el && el.textContent || "").replace(/\s+/g, " "); }
function click(w, sel) { const el = w.document.querySelector(sel); if (!el) throw new Error("không thấy " + sel); el.click(); return el; }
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
  return w;
}
/* Stub SR theo hang doi transcript w.__srTx (ghi lai lang SR dung). */
function stubSr(w) {
  w.__srTx = []; w.__srLang = null;
  w.SpeechRecognition = function () {
    const self = this;
    this.lang = ""; this.interimResults = false; this.maxAlternatives = 1;
    this.start = function () {
      w.__srLang = self.lang;
      setTimeout(function () {
        const tx = w.__srTx.length ? w.__srTx.shift() : "";
        if (self.onresult) self.onresult({ results: [[{ transcript: tx }]] });
      }, 0);
    };
    this.stop = function () {};
  };
  w.webkitSpeechRecognition = w.SpeechRecognition;
}
async function land(w) {
  try { const lg = w.document.querySelector("#landGuest"); if (lg) lg.click(); const le = w.document.querySelector("#landEn"); if (le) le.click(); } catch (e) {}
  await wait(50);
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; render();"); } catch (e) { console.log("LAND_ERR", e.message); }
  await wait(50);
}
function seedWords(w, track, list) {
  const js = "state.myWords = " + JSON.stringify(list.map(function (x, i) {
    return { id: "my" + i, bank: track, setIdx: 0, w: x.w, vi: x.vi, ipa: x.ipa || "", pinyin: x.pinyin || "", r: x.r || "", col: "", ex: "", sen: "", senVi: "", pos: "", tip: "", note: "", img: "", unsure: 0, createdAt: 1000 + i };
  })) + "; saveState(); render();";
  w.eval(js);
}
async function openMine(w) {
  w.eval("go('mineSettings')"); await wait(80); /* SUA 22/12 v313 GD3 (muc 2): form Bo sung doi sang man Cai dat. */
  const d = q(w, "#mineGrpSupplement");
  if (d && !d.open) { const s = d.querySelector("summary"); if (s) s.click(); await wait(50); }
}
async function openSession(w, track) {
  await openMine(w);
  const sel = q(w, "#mwPronTrack");
  if (sel) { sel.value = track; }
  click(w, "#myWordsPronBtn"); await wait(80);
}
async function speakOk(w, tx) {
  w.__srTx = [tx];
  click(w, "#mwpSpeak"); await wait(100);
}
async function nextWord(w) { click(w, "#mwpNext"); await wait(60); }

(async function () {
  const swSrc = fs.readFileSync(path.join(DIR, "sw.js"), "utf8");
  check("cache v160 trong sw.js; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.indexOf('CACHE_VERSION = "ielts-cache-v359"') >= 0);
  const idxSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  check("code co che do luyen phat am myWords (myWordsPron)", (idxSrc.match(/myWordsPron/g) || []).length > 0);

  /* ===== A. EN: 3 tu — dung, sai (vao So loi sai + pronSrs), doc lai dung ===== */
  const w = loadWindow(); stubSr(w); await land(w);
  seedWords(w, "en", [
    { w: "think", vi: "nghĩ", ipa: "/θɪŋk/" },
    { w: "ship", vi: "tàu", ipa: "/ʃɪp/" },
    { w: "cat", vi: "mèo", ipa: "/kæt/" }
  ]);
  await openMine(w);
  check("muc Tu cua toi co nut Luyen phat am bo tu nay", !!q(w, "#myWordsPronBtn"));
  check("select track hien IELTS (3 tu)", (q(w, "#mwPronTrack") || { textContent: "" }).textContent.indexOf("3 từ") >= 0);
  await openSession(w, "en");
  check("phien luyen mo dung tu dau tien think + IPA + nut Doc to",
    appTxt(w).indexOf("think") >= 0 && appTxt(w).indexOf("/θɪŋk/") >= 0 && !!q(w, "#mwpSpeak"));
  await speakOk(w, "think");
  check("doc dung think -> hien dung + nut Tu tiep theo",
    appTxt(w).indexOf("✓ Đúng!") >= 0 && !!q(w, "#mwpNext"));
  await nextWord(w);
  check("bam Tu tiep theo -> sang tu 2 (ship)", appTxt(w).indexOf("ship") >= 0 && appTxt(w).indexOf("Từ 2/3") >= 0);
  await speakOk(w, "sheep");
  check("doc sai co y (sheep thay ship) -> van o tu ship, hien may nghe duoc",
    appTxt(w).indexOf("ship") >= 0 && appTxt(w).indexOf("Từ 2/3") >= 0 && appTxt(w).indexOf("sheep") >= 0);
  check("tu sai vao So loi sai (hard myWordsPron:en)",
    w.eval("Object.keys(state.hard || {}).some(function(k){ return k.indexOf('myWordsPron:en') >= 0; })"));
  check("tu sai vao hang doi SRS phat am v159 (w:en:ship, fails=1, hen mai, chuoi 0)",
    w.eval("var e = state.pronSrs && state.pronSrs['w:en:ship']; !!e && e.kind === 'word' && e.fails === 1 && e.streak === 0 && e.due === addDaysStr(todayStr(), 1)"));
  check("tu sai ghi wordPron ai=0 (de pronSrsEnsure nhan dien)",
    w.eval("var p = state.wordPron && state.wordPron['en:mywords:ship']; !!p && p.ai === 0 && p.word === 'ship'"));
  click(w, "#mwpRetry"); await wait(60);
  check("nut Doc lai mo lai man doc (khong con thong bao sai)",
    !!q(w, "#mwpSpeak") && appTxt(w).indexOf("Máy chưa nghe ra") < 0);
  await speakOk(w, "ship");
  await nextWord(w);
  check("doc lai dung ship -> sang tu 3 (cat)", appTxt(w).indexOf("cat") >= 0 && appTxt(w).indexOf("Từ 3/3") >= 0);
  await speakOk(w, "cat");
  await nextWord(w);
  check("tong ket: dung ngay lan dau 2/3 + tu con sai ship",
    appTxt(w).indexOf("Đúng ngay lần đầu: 2/3") >= 0 && appTxt(w).indexOf("Từ còn sai:") >= 0 && appTxt(w).indexOf("ship") >= 0);
  check("tong ket: hen on lai sau 7 ngay (state + UI)",
    w.eval("var n = state.myWordsPronNext && state.myWordsPronNext.en; !!n && n.due === addDaysStr(todayStr(), 7)") &&
    appTxt(w).indexOf("7 ngày") >= 0);
  check("skillDone myWordsPron:en duoc danh dau", w.eval("!!(state.skillDone && state.skillDone['myWordsPron:en'])"));
  await openMine(w);
  check("muc Tu cua toi hien dong hen on lai sau phien",
    (q(w, "#mwPronNext") || { textContent: "" }).textContent.indexOf("hẹn ôn lại") >= 0);

  /* ===== B. Khong mic: che do go lai ===== */
  const w2 = loadWindow(); stubSr(w2); await land(w2);
  seedWords(w2, "en", [{ w: "dog", vi: "chó", ipa: "/dɒɡ/" }]);
  w2.eval("MR_HAS_AUDIO = false");
  await openSession(w2, "en");
  check("khong mic: co o go lai, khong nut Doc to", !!q(w2, "#mwpType") && !q(w2, "#mwpSpeak"));
  q(w2, "#mwpType").value = "bog";
  click(w2, "#mwpCheck"); await wait(80);
  check("go sai (bog) -> van o tu dog", appTxt(w2).indexOf("dog") >= 0 && appTxt(w2).indexOf("Từ 1/1") >= 0);
  click(w2, "#mwpRetry"); await wait(60);
  check("bam Doc lai -> o go lai hien lai", !!q(w2, "#mwpType"));
  q(w2, "#mwpType").value = "dog";
  click(w2, "#mwpCheck"); await wait(80);
  await nextWord(w2);
  check("go dung dog -> tong ket dung ngay lan dau 0/1 (da sai lan 1)",
    appTxt(w2).indexOf("Đúng ngay lần đầu: 0/1") >= 0);

  /* ===== C. ZH: pinyin + SR zh-CN ===== */
  const w3 = loadWindow(); stubSr(w3); await land(w3);
  seedWords(w3, "zh", [
    { w: "妈妈", vi: "mẹ", pinyin: "māma" },
    { w: "你好", vi: "xin chào", pinyin: "nǐ hǎo" }
  ]);
  await openSession(w3, "zh");
  check("ZH: phien mo dung tu 妈妈 + pinyin māma + nut Doc to",
    appTxt(w3).indexOf("妈妈") >= 0 && appTxt(w3).indexOf("māma") >= 0 && !!q(w3, "#mwpSpeak"));
  await speakOk(w3, "妈妈");
  await nextWord(w3);
  check("ZH: doc dung 妈妈 (SR zh-CN) -> sang 你好",
    w3.__srLang === "zh-CN" && appTxt(w3).indexOf("你好") >= 0);
  await speakOk(w3, "你好");
  await nextWord(w3);
  check("ZH: tong ket dung ngay lan dau 2/2", appTxt(w3).indexOf("Đúng ngay lần đầu: 2/2") >= 0);

  /* ===== D. TP: SR ko-KR ===== */
  const w4 = loadWindow(); stubSr(w4); await land(w4);
  seedWords(w4, "tp", [{ w: "이웃", vi: "hàng xóm", r: "iut" }]);
  await openSession(w4, "tp");
  check("TP: phien mo dung tu 이웃 + phien am Latin iut",
    appTxt(w4).indexOf("이웃") >= 0 && appTxt(w4).indexOf("iut") >= 0 && !!q(w4, "#mwpSpeak"));
  await speakOk(w4, "이웃");
  await nextWord(w4);
  check("TP: doc dung 이웃 (SR ko-KR) -> tong ket 1/1",
    w4.__srLang === "ko-KR" && appTxt(w4).indexOf("Đúng ngay lần đầu: 1/1") >= 0);

  /* ===== E. Bo trong: khong mo phien rong ===== */
  const w5 = loadWindow(); stubSr(w5); await land(w5);
  await openMine(w5);
  check("bo trong: nut luyen van co (de bao loi ro)", !!q(w5, "#myWordsPronBtn"));
  click(w5, "#myWordsPronBtn"); await wait(60);
  check("bo trong: bam nut khong mo bai (curLesson van null)",
    w5.eval("!curLesson"));
  w5.eval("openLesson({ type: 'myWordsPron', track: 'en' })"); await wait(60);
  check("bo trong: man trong hien thong bao chua co tu nao",
    appTxt(w5).indexOf("Chưa có từ nào") >= 0 && !!q(w5, "#mwpBack"));

  /* ===== F. Tu chua co phien am: canh bao, khong bia IPA ===== */
  const w6 = loadWindow(); stubSr(w6); await land(w6);
  seedWords(w6, "en", [{ w: "hello", vi: "xin chào", ipa: "" }]);
  await openSession(w6, "en");
  check("tu chua co phien am: hien canh bao + ghi ro giong may (TTS)",
    appTxt(w6).indexOf("Chưa có phát âm mẫu cho từ này") >= 0 && appTxt(w6).indexOf("giọng máy") >= 0);
  await speakOk(w6, "hello");
  await nextWord(w6);
  check("tu chua co phien am: doc dung van qua tong ket 1/1",
    appTxt(w6).indexOf("Đúng ngay lần đầu: 1/1") >= 0);

  /* ===== G. Gioi han 10 tu/luot ===== */
  const w7 = loadWindow(); stubSr(w7); await land(w7);
  seedWords(w7, "en", Array.from({ length: 12 }, function (_, i) { return { w: "word" + i, vi: "từ " + i, ipa: "/wɜːd" + i + "/" }; }));
  await openSession(w7, "en");
  check("12 tu trong bo -> phien chi lay 10 tu (Tu 1/10)",
    appTxt(w7).indexOf("Từ 1/10") >= 0);

  console.log("\nTONG V160 MYWORDS PRON STUDY SETS: " + (total - fails) + " PASS, " + fails + " FAIL / " + total);
  process.exit(fails === 0 ? 0 : 1);
})();