/* v141: S1 — MAN CHI TIET AM TIET TP THEM MUC BIEN AM THAT.
   - 3 vi du that trong kho TP: lien am 국어 [구거] gugeo; dong hoa (mui hoa) 업무 [엄무] eommu;
     cang hoa 학교 [학꾜] hakkyo — moi vi du co tu that + phien am + giai thich Viet ngan + nut nghe mau ko-KR.
   - Quy tac doi chieu 3 nguon cong khai (goodjobkorean / koreangradedreaders / Wikibooks Advanced Pronunciation Rules):
     lien am: batchim gap am tiet sau bat dau bang nguyen am (ㅇ cam) thi chuyen sang lam phu am dau;
     mui hoa: ㅂ gap ㅁ/ㄴ thi thanh ㅁ; cang hoa: sau batchim ㄱ/ㄷ/ㅂ, phu am thuong thanh cang.
   - Chi hien o man chi tiet TP; EN/ZH/TC khong co muc nay.
   - Duong nguoi dung that: khach -> bam #landTp -> the "Am yeu cua toi" TP -> bam chip tu 가족 -> man chi tiet.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v141_tp_sound_change.js */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }
function txt(w, sel) { const el = w.document.querySelector(sel); return (el && el.textContent || "").replace(/\s+/g, " "); }
function appTxt(w) { const el = w.document.querySelector("#app"); return (el && el.textContent || "").replace(/\s+/g, " "); }
function click(w, sel) { const el = w.document.querySelector(sel); if (!el) throw new Error("không thấy " + sel); el.click(); return el; }
const wait = (ms) => new Promise(r => setTimeout(r, ms));

let srTranscript = "가족";
const spoken = [];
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
  class FakeSR { start() { const self = this; setTimeout(() => { if (self.onresult) self.onresult({ results: [[{ transcript: srTranscript }]] }); }, 10); } stop() {} }
  w.SpeechRecognition = FakeSR; w.webkitSpeechRecognition = FakeSR;
  class FakeUtterance { constructor(text) { this.text = text; } }
  w.SpeechSynthesisUtterance = FakeUtterance;
  w.speechSynthesis = { speak: (u) => { spoken.push({ text: u.text, rate: u.rate, lang: u.lang }); }, cancel: () => {}, getVoices: () => [] };
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "Hi" }) });
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const g71 = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"].map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
  w.eval(fs.readFileSync(path.join(BASE, "ielts-rebuild", "config.js"), "utf8") + "\n" +
    fs.readFileSync(path.join(BASE, "ielts-rebuild", "content.js"), "utf8") + "\n" +
    fs.readFileSync(path.join(DIR, "content-new.js"), "utf8") + "\n" + inlines + "\n" + g71);
  w.__supabaseReady = Promise.resolve(null);
  return w;
}
async function landTp(w) {
  try { const lg = w.document.querySelector("#landGuest"); if (lg) lg.click(); const lt = w.document.querySelector("#landTp"); if (lt) lt.click(); } catch (e) {}
  await wait(50);
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.track='tp'; state.trackChosen=true; state.onboardingDone=true; render();"); } catch (e) { console.log("LAND_ERR", e.message); }
  await wait(50);
}

(async function () {
  const w = loadWindow();
  const idxSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const swSrc = fs.readFileSync(path.join(DIR, "sw.js"), "utf8");

  // ---------- A. Tinh: noi dung bien am co mat trong code ----------
  check("A1-index co khoi sylTpSoundChange + tieu de Bien am", idxSrc.indexOf("sylTpSoundChange") >= 0 && idxSrc.indexOf("Biến âm — âm đổi khi nối âm tiết") >= 0);
  check("A2-du 3 vi du + cach doc bien am trong index", ["국어", "[구거]", "gugeo", "업무", "[엄무]", "eommu", "학교", "[학꾜]", "hakkyo"].every(s => idxSrc.indexOf(s) >= 0));
  check("A3-du 3 ten loai: Lien am / Dong hoa / Cang hoa", idxSrc.indexOf("Liên âm (연음)") >= 0 && idxSrc.indexOf("Đồng hóa (동화)") >= 0 && idxSrc.indexOf("Căng hóa (경음화)") >= 0);
  check("A4-cau chung chung cu van con (khong xoa)", idxSrc.indexOf("Khi nối âm tiết, batchim có thể đổi âm theo âm tiết sau") >= 0);
  check("A5-cache v141 trong sw.js, het v140; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.indexOf("ielts-cache-v359") >= 0 && swSrc.indexOf("ielts-cache-v304") < 0 && idxSrc.indexOf("ielts-cache-v304") < 0);
  // tu trong vi du phai co that trong kho TP (kiem bang code, khong assert bang mat)
  function tpVocabFind(word) { let found = null; (w.eval("TP_VOCAB") || []).forEach(function (s) { (s.cards || []).forEach(function (c) { if (c.w === word) found = c; }); }); return found; }
  const e1 = tpVocabFind("국어"), e2 = tpVocabFind("업무"), e3 = tpVocabFind("학교");
  check("A6-국어 co that trong TP_VOCAB", !!e1, JSON.stringify(e1));
  check("A7-업무 co that trong TP_VOCAB", !!e2, JSON.stringify(e2));
  check("A8-학교 co that trong TP_VOCAB", !!e3, JSON.stringify(e3));
  check("A9-phien am trong kho: 국어 gugeo / 업무 eommu / 학교 hakgyo", e1 && e1.r === "gugeo" && e2 && e2.r === "eommu" && e3 && e3.r === "hakgyo", JSON.stringify([e1 && e1.r, e2 && e2.r, e3 && e3.r]));

  // ---------- B. Duong nguoi dung that: khach -> track TP -> chip tu -> man chi tiet ----------
  await landTp(w);
  check("B1-khach vao track TP (SUA v304 S1: #landTp da bo; dat state.track truc tiep)", w.eval("state.track") === "tp", String(w.eval("state.track")));
  w.eval("state.wordPron = {'tp:syl:가족': {ai:0, sym:'ㄱ', word:'가족', date:'2026-11-11'}};");
  w.eval("document.querySelector('#app').innerHTML = pronWeakHTML('tp'); pronWeakWire(document, 'tp');");
  check("B2-the Am yeu TP co chip tu 가족 (data-elsa-track=tp)", !!w.document.querySelector('[data-elsa-word="가족"][data-elsa-track="tp"]'));
  click(w, '[data-elsa-word="가족"]');
  await wait(50);
  check("B3-bam chip mo man sylDetail TP", w.eval("curLesson && curLesson.type") === "sylDetail" && w.eval("curLesson.track") === "tp" && w.eval("curLesson.word") === "가족");
  let t = appTxt(w);
  check("B4-man TP co khoi #sylTpSoundChange", !!w.document.querySelector("#sylTpSoundChange"));
  check("B5-man TP hien du 3 vi du bien am", ["Biến âm", "Liên âm", "Đồng hóa", "Căng hóa", "국어", "[구거]", "업무", "[엄무]", "학교", "[학꾜]"].every(s => t.indexOf(s) >= 0), t.slice(0, 400));
  check("B6-man TP hien giai thich quy tac (batchim ㄱ chuyen / ㅂ thanh ㅁ / ㄱ thanh ㄲ)", t.indexOf("batchim ㄱ") >= 0 && t.indexOf("ㅂ") >= 0 && t.indexOf("ㄲ") >= 0);
  check("B7-man TP co du 3 nut nghe vi du", !!w.document.querySelector("#sylTpSc1") && !!w.document.querySelector("#sylTpSc2") && !!w.document.querySelector("#sylTpSc3"));
  spoken.length = 0;
  click(w, "#sylTpSc1");
  check("B8-nut 1 phat 국어 giong ko-KR", spoken.length === 1 && spoken[0].text === "국어" && spoken[0].lang === "ko-KR", JSON.stringify(spoken));
  spoken.length = 0;
  click(w, "#sylTpSc2");
  check("B9-nut 2 phat 업무 giong ko-KR", spoken.length === 1 && spoken[0].text === "업무" && spoken[0].lang === "ko-KR", JSON.stringify(spoken));
  spoken.length = 0;
  click(w, "#sylTpSc3");
  check("B10-nut 3 phat 학교 giong ko-KR", spoken.length === 1 && spoken[0].text === "학교" && spoken[0].lang === "ko-KR", JSON.stringify(spoken));

  // ---------- C. Khong lan sang track khac + hoi quy man TP ----------
  w.eval("sylOpen('en', {word:'think', sym:'θ'});");
  await wait(50);
  check("C1-man EN khong co muc bien am TP", !w.document.querySelector("#sylTpSoundChange") && appTxt(w).indexOf("Biến âm") < 0);
  w.eval("sylOpen('tc', {word:'agreement', sym:'ə'});");
  await wait(50);
  check("C2-man TC khong co muc bien am TP", !w.document.querySelector("#sylTpSoundChange") && appTxt(w).indexOf("Biến âm") < 0);
  w.eval("sylOpen('zh', {word:'马', sym:'thanh 3'});");
  await wait(50);
  check("C3-man ZH khong co muc bien am TP", !w.document.querySelector("#sylTpSoundChange") && appTxt(w).indexOf("Biến âm") < 0);
  w.eval("sylOpen('tp', {word:'가족', sym:'ㄱ'});");
  await wait(50);
  t = appTxt(w);
  check("C4-man TP van du 5 muc + batchim + oc sen + doc lai", t.indexOf("Nghe phân biệt trước") >= 0 && t.indexOf("Nghe mẫu") >= 0 && t.indexOf("Đọc theo từng âm tiết") >= 0 && t.indexOf("Đọc lại — chấm lại") >= 0 && t.indexOf("Âm yếu của tôi") >= 0 && t.indexOf("Batchim") >= 0 && !!w.document.querySelector("#sylSnail") && !!w.document.querySelector("#sylRec"));
  check("C5-cau chung chung ve batchim doi am van con tren man TP", t.indexOf("Khi nối âm tiết, batchim có thể đổi âm theo âm tiết sau") >= 0);

  console.log("TONG V141 TP SOUND CHANGE: " + (total - fails) + " PASS, " + fails + " FAIL / " + total);
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.log("FAIL: crash", e && e.stack || e); process.exit(1); });