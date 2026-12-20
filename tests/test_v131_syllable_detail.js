/* v131: MAN CHI TIET TUNG AM TIET (ELSA muc 6 + P2 oc sen + TID U1) + va loi ZH.
   - Tach am tiet EN/TC: think 1, meeting 2, television 4, agreement 3 (trong am dung cho).
   - Bam chip tu EN mo dung man chi tiet (tu + IPA + tach am tiet + verdict + cap de nham);
     bam chip am tiet ZH mo dung man ZH (chu + pinyin + duong thanh + thanh sai).
   - Nut oc sen 0,5x doi toc do mau; doc lai tang 1 dung/sai luu wordPron + doan U1 "co the".
   - Bam "Hoc ngay" ZH sau doc sai buoc 4 mo dung bai am ZH (khong mo ban do EN);
     sym ngoai bo chan doan ("thanh 5") cung mo ban do ZH, khong roi ve EN.
   - Duong khong-mic co "Tiep tuc →" (luat v112); khong co % tung am gia moi.
   - Man chi tiet TC (agreement) + TP (가족: batchim + bo ba cang/chung/bat hoi).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v131_syllable_detail.js */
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

let srTranscript = "think";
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
  w.eval("window.PRON_TARGETS={};window.PRON_VOCAB_TARGETS_EN={};window.PRON_VOCAB_TARGETS_TC={};window.PRON_VOCAB_TARGETS_ZH={};window.PRON_VOCAB_TARGETS_TP={};"); /* SUA 11/12 v293: buoc 4/SRS/am yeu di PronScore nap luoi file vocab+targets (jsdom khong tai script ngoai -> treo 60s); preset map rong de ep duong fallback SR cu, giu nguyen y do kiem verdict SR (duong PronScore da pin test_v293_vocab/contrast) */
  w.eval(fs.readFileSync(path.join(BASE, "ielts-rebuild", "config.js"), "utf8") + "\n" +
    fs.readFileSync(path.join(BASE, "ielts-rebuild", "content.js"), "utf8") + "\n" +
    fs.readFileSync(path.join(DIR, "content-new.js"), "utf8") + "\n" + inlines + "\n" + g71);
  w.__supabaseReady = Promise.resolve(null);
  return w;
}
async function land(w) {
  try { const lg = w.document.querySelector("#landGuest"); if (lg) lg.click(); const le = w.document.querySelector("#landEn"); if (le) le.click(); } catch (e) {}
  await wait(50);
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; render();"); } catch (e) { console.log("LAND_ERR", e.message); }
  await wait(50);
}
function injectChipsEn(w) {
  w.eval("document.querySelector('#app').innerHTML = pronWordChipsHTML([{word:'think', ok:false}], [{word:'think', heard:'tink', sound:'θ', ipa:'/θɪŋk/'}], {words:[{word:'think', ok:false}], issues:[{word:'think', heard:'tink', sound:'θ'}], transcript:'tink', score:0}, 'en');");
}
function injectChipsZh(w) {
  w.eval("document.querySelector('#app').innerHTML = elsaZhSyllableHTML({words:[{word:'马', ok:false}], toneIssues:[{char:'马', pinyin:'mǎ', heardTone:2}], transcript:'麻', score:0});");
}

(async function () {
  const w = loadWindow();
  await land(w);

  // ---------- A. Tach am tiet EN/TC ----------
  let s = w.eval("elsaSplitSyllables('/θɪŋk/')");
  check("A1-think 1 am tiet", s.length === 1 && s[0].text === "θɪŋk" && s[0].stressed === true, JSON.stringify(s));
  s = w.eval("elsaSplitSyllables('/ˈmiːtɪŋ/')");
  check("A2-meeting 2 am tiet, trong am 1", s.length === 2 && s[0].text === "miː" && s[1].text === "tɪŋ" && s[0].stressed === true, JSON.stringify(s));
  s = w.eval("elsaSplitSyllables('/ˈtelɪvɪʒn/')");
  check("A3-television 4 am tiet", s.length === 4 && s.map(x => x.text).join("-") === "te-lɪ-vɪʒ-n", JSON.stringify(s));
  s = w.eval("elsaSplitSyllables('/əˈɡriːmənt/')");
  check("A4-agreement 3 am tiet, trong am 2", s.length === 3 && s[1].stressed === true && s.map(x => x.text).join("-") === "ə-ɡriː-mənt", JSON.stringify(s));
  check("A5-tra IPA curriculum tu kho EN (SUA 18/12 v306: /kəˈrɪkjələm/->/kəˈɹɪkjələm/ — r tieng Anh chuan ɹ (v299 broad ɹ, content.js:1544))", w.eval("sylFindRead('en','curriculum')") === "/kəˈɹɪkjələm/");
  check("A6-tra IPA agreement tu kho TC", w.eval("sylFindRead('tc','agreement')") === "/əˈɡɹiːmənt/"); /* SUA 13/12 v299: r -> ɹ (broad ɹ Agent B) */
  check("A7-tra romanization 가족 tu kho TP", w.eval("sylFindRead('tp','가족')") === "gajok");

  // ---------- B. Bam chip tu EN -> man chi tiet ----------
  injectChipsEn(w);
  check("B0-chip EN co data-elsa-track + data-elsa-ipa", !!w.document.querySelector('[data-elsa-word="think"][data-elsa-track="en"][data-elsa-ipa="/θɪŋk/"]'));
  click(w, '[data-elsa-word="think"]');
  await wait(50);
  check("B1-mo man sylDetail", w.eval("curLesson && curLesson.type") === "sylDetail" && w.eval("curLesson.word") === "think");
  let t = appTxt(w);
  check("B2-man hien IPA + tach am tiet", t.indexOf("/θɪŋk/") >= 0 && t.indexOf("Tách âm tiết") >= 0 && !!w.document.querySelector("#sylSplit"));
  check("B3-verdict Sai + AI nghe duoc tink", t.indexOf("✗ Sai") >= 0 && t.indexOf("tink") >= 0);
  check("B4-doan U1 ghi 'co the' /θ/ -> /t/", t.indexOf("có thể bạn đọc /θ/ thành /t/") >= 0);
  check("B5-muc 1 nghe phan biet co nut A/B + hien dap an", !!w.document.querySelector("#sylDiffA") && !!w.document.querySelector("#sylDiffB") && !!w.document.querySelector("#sylDiffShow"));
  click(w, "#sylDiffShow");
  check("B6-hien dap an cap think/sink", txt(w, "#sylDiffAns").indexOf("think") >= 0 && txt(w, "#sylDiffAns").indexOf("sink") >= 0);
  check("B7-muc 2 co nut nghe mau + oc sen + muc 3/4/5 + KHONG con guong (SUA 17/11 v213: guong chi o buoc 4 bai am, da xoa khoi man chi tiet am tiet)", !!w.document.querySelector("#sylHear") && !!w.document.querySelector("#sylSnail") && !!w.document.querySelector("#sylRec") && !!w.document.querySelector("#sylWeakGo") && !w.document.querySelector("#phMirrorOpen") && t.indexOf("Đọc theo từng âm tiết") >= 0 && t.indexOf("Đọc lại — chấm lại") >= 0 && t.indexOf("Âm yếu của tôi") >= 0);
  check("B8-khong co % tung am gia moi", !/\d+%/.test(t), t.slice(0, 200));
  check("B9-so do mieng SVG co mat", !!w.document.querySelector("#app svg"));
  // oc sen + nghe mau
  spoken.length = 0;
  click(w, "#sylSnail");
  check("B10-oc sen phat 0,5x", spoken.length === 1 && spoken[0].text === "think" && spoken[0].rate === 0.5, JSON.stringify(spoken));
  spoken.length = 0;
  click(w, "#sylHear");
  check("B11-nghe mau phat giong en-GB", spoken.length === 1 && spoken[0].text === "think" && spoken[0].lang === "en-GB", JSON.stringify(spoken));
  // doc lai dung
  srTranscript = "think";
  click(w, "#sylRec");
  await wait(200);
  check("B12-doc lai dung -> verdict dung", txt(w, "#sylRecRes").indexOf("Máy nghe ra") >= 0 && txt(w, "#sylRecRes").indexOf("think") >= 0);
  check("B13-doc lai dung luu wordPron ai 100", w.eval("state.wordPron['en:syl:think'] && state.wordPron['en:syl:think'].ai") === 100);
  // doc lai sai
  srTranscript = "tink";
  click(w, "#sylRec");
  await wait(200);
  check("B14-doc lai sai -> chua nghe ra + doan U1", txt(w, "#sylRecRes").indexOf("chưa nghe ra") >= 0 && appTxt(w).indexOf("có thể bạn đọc /θ/ thành /t/") >= 0);
  check("B15-doc lai sai luu wordPron ai 0", w.eval("state.wordPron['en:syl:think'] && state.wordPron['en:syl:think'].ai") === 0);
  // chuong/buzz + waveform khong crash khi khong co MediaRecorder
  check("B16-sylBeep khong crash khi khong co AudioContext", w.eval("sylBeep(true); sylBeep(false); 'ok'") === "ok");
  check("B17-sylStartWave tra null khi khong co MediaRecorder", w.eval("sylStartWave(function(){})") === null);
  check("B18-sylWaveSVG ve duoc svg", w.eval("sylWaveSVG([0.1,0.5,0.9,0.3]).indexOf('<svg') >= 0"));
  // nut Am yeu -> hub bai phat am (SUA 14/12 v300 vong 2 funcsep F3: #sylWeakGo goi pronWeakGo(track) mo thang hub bai phat am, khong qua Luyen tap nua — index.html:13843 + pronWeakGo index.html:15980)
  click(w, "#sylWeakGo");
  await wait(50);
  check("B19-nut Am yeu mo thang hub bai phat am EN (F3)", w.eval("curLesson && curLesson.type") === "pron" && !!w.document.querySelector("#enPronWeakCard"));

  // ---------- C. Bam chip am tiet ZH -> man ZH ----------
  injectChipsZh(w);
  check("C0-chip ZH co data-elsa-pinyin + heard-tone", !!w.document.querySelector('[data-elsa-syl="马"][data-elsa-pinyin="mǎ"][data-elsa-heard-tone="2"]'));
  click(w, '[data-elsa-syl="马"]');
  await wait(50);
  check("C1-mo man sylDetail ZH", w.eval("curLesson && curLesson.type") === "sylDetail" && w.eval("curLesson.track") === "zh" && w.eval("curLesson.word") === "马");
  t = appTxt(w);
  check("C2-man ZH hien chu + pinyin + thanh 3", t.indexOf("马") >= 0 && t.indexOf("mǎ") >= 0 && t.indexOf("thanh 3") >= 0);
  check("C3-verdict thanh sai (noi thanh 2, dung thanh 3)", t.indexOf("Thanh sai") >= 0 && t.indexOf("thanh 2") >= 0);
  check("C4-duong thanh SVG + huong dan thanh 3", !!w.document.querySelector("#app svg") && t.indexOf("Thanh 3 — đọc xuống rồi lên") >= 0);
  check("C5-man ZH co oc sen + doc lai + cap phan biet", !!w.document.querySelector("#sylSnail") && !!w.document.querySelector("#sylRec") && !!w.document.querySelector("#sylDiffA"));
  spoken.length = 0;
  click(w, "#sylSnail");
  check("C6-oc sen ZH phat zh-CN 0,5x", spoken.length === 1 && spoken[0].text === "马" && spoken[0].rate === 0.5 && spoken[0].lang === "zh-CN", JSON.stringify(spoken));

  // ---------- D. Va loi ZH: "Hoc ngay" tu muc Am yeu ----------
  w.eval("state.wordPron = {'zh:k1:0': {ai:0, sym:'thanh 3', word:'马', date:'2026-11-10'}};");
  w.eval("document.querySelector('#app').innerHTML = pronWeakHTML('zh'); pronWeakWire(document, 'zh');");
  check("D0-muc Am yeu ZH co nut Hoc ngay", !!w.document.querySelector("[data-pd-weak-learn]"));
  check("D0b-tu trong muc Am yeu co the bam mo chi tiet", !!w.document.querySelector('[data-elsa-word="马"][data-elsa-track="zh"]'));
  w.eval("zhPronSounds().slice(0, zhPronSounds().findIndex(function(x){return x.sym==='thanh 3';})).forEach(function(x){ state.zhPronDone[x.sym] = true; })"); /* SUA v211: mo khoa cac am truoc 'thanh 3' de link Hoc ngay mo dung bai am */
  click(w, "[data-pd-weak-learn]");
  await wait(50);
  check("D1-Hoc ngay thanh 3 mo dung bai am ZH", w.eval("curLesson && curLesson.type") === "zhPron" && w.eval("curLesson.sound") === "thanh 3");
  // sym ngoai bo chan doan ("thanh 5") — truoc day roi ve ban do EN
  w.eval("state.wordPron = {'zh:k1:0': {ai:0, sym:'thanh 5', word:'ma5', date:'2026-11-10'}};");
  w.eval("document.querySelector('#app').innerHTML = pronWeakHTML('zh'); pronWeakWire(document, 'zh');");
  click(w, "[data-pd-weak-learn]");
  await wait(50);
  check("D2-sym la 'thanh 5' van mo ban do ZH (khong mo ban do EN)", w.eval("curLesson && curLesson.type") === "zhPron");
  // bam tu trong muc Am yeu -> man chi tiet
  w.eval("state.wordPron = {'zh:k1:0': {ai:0, sym:'thanh 3', word:'马', date:'2026-11-10'}};");
  w.eval("document.querySelector('#app').innerHTML = pronWeakHTML('zh'); pronWeakWire(document, 'zh');");
  click(w, '[data-elsa-word="马"]');
  await wait(50);
  check("D3-bam tu trong Am yeu mo man chi tiet ZH", w.eval("curLesson && curLesson.type") === "sylDetail" && w.eval("curLesson.word") === "马");

  // ---------- E. Duong khong-mic ----------
  w.eval("MR_HAS_AUDIO=false;");
  w.eval("sylOpen('en', {word:'think', sym:'θ'});");
  await wait(50);
  check("E1-khong mic: co nut Tiep tuc, khong co nut Doc to", !!w.document.querySelector("#sylNoMicNext") && txt(w, "#sylNoMicNext").indexOf("Tiếp tục") >= 0 && !w.document.querySelector("#sylRec"));
  check("E2-khong mic: ghi ro khong tinh diem phat am", appTxt(w).indexOf("không tính điểm phát âm") >= 0);
  w.eval("MR_HAS_AUDIO=null;");

  // ---------- F. Man chi tiet TC + TP ----------
  w.eval("sylOpen('tc', {word:'agreement', sym:'ə'});");
  await wait(50);
  t = appTxt(w);
  check("F1-TC: IPA tu kho + tach 3 am tiet + trong am", t.indexOf("/əˈɡɹiːmənt/") >= 0 && t.indexOf("Tách âm tiết") >= 0); /* SUA 13/12 v299: r -> ɹ (broad ɹ Agent B) */
  check("F2-TC: co du 5 muc + oc sen", !!w.document.querySelector("#sylSnail") && !!w.document.querySelector("#sylRec") && t.indexOf("Nghe phân biệt trước") >= 0);
  w.eval("sylOpen('tp', {word:'가족', sym:'ㄱ'});");
  await wait(50);
  t = appTxt(w);
  check("F3-TP: romanization gajok + batchim", t.indexOf("gajok") >= 0 && t.indexOf("Batchim") >= 0);
  check("F4-TP: bo ba cang/chung/bat hoi", t.indexOf("căng/chùng/bật hơi") >= 0 || t.indexOf("căng, gằn") >= 0);
  check("F5-TP: co oc sen + doc lai", !!w.document.querySelector("#sylSnail") && !!w.document.querySelector("#sylRec"));
  spoken.length = 0;
  click(w, "#sylSnail");
  check("F6-oc sen TP phat ko-KR 0,5x", spoken.length === 1 && spoken[0].text === "가족" && spoken[0].rate === 0.5 && spoken[0].lang === "ko-KR", JSON.stringify(spoken));

  // ---------- G. Nut chi tiet trong khoi verdict ----------
  injectChipsEn(w);
  w.eval("document.querySelector('#app').innerHTML += elsaSoundVerdictHTML('θ', 'think', {words:[{word:'think', ok:false}], issues:[{word:'think', heard:'tink', sound:'θ'}], transcript:'tink', score:0});");
  check("G1-khoi verdict co nut xem chi tiet", !!w.document.querySelector('[data-syl-detail-word="think"]'));
  click(w, '[data-syl-detail-word="think"]');
  await wait(50);
  check("G2-nut verdict mo man chi tiet", w.eval("curLesson && curLesson.type") === "sylDetail" && w.eval("curLesson.word") === "think");

  console.log("TONG: " + (total - fails) + " PASS, " + fails + " FAIL / " + total);
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.log("FAIL: crash", e && e.stack || e); process.exit(1); });
