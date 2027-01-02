/* v155: MAN CHI TIET AM TIET CO WAVEFORM 2 DUONG (MAU VS MINH) — S18.
   - Duong mau: duong bao tham chieu tu cau truc am tiet (trong am EN/TC,
     duong thanh ZH, so am tiet TP) — KHONG phai song do duoc (giong mau la
     TTS, khong lay duoc du lieu am thanh); ghi ro ngay duoi hinh.
   - Duong minh: song that 60 diem tu ban ghi MediaRecorder (sylStartWave,
     da co tu v131) — ve cung truc thoi gian, cung thang voi duong mau.
   - May khong mic: chi duong mau + nut "Tiep tuc →" (luat v112).
   - Giu nguyen: sylBeep, sylWaveSVG (v131 B18), 5 muc, oc sen, guong.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v155_syllable_waveform.js */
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
function seedPeaks() {
  const p = new Array(60).fill(0.2);
  p[30] = 1.0; p[10] = 0.9; p[50] = 0.1;
  return p;
}
function laneLCount(w, lane) {
  const el = w.document.querySelector('#sylWave path[data-lane="' + lane + '"]');
  if (!el) return -1;
  const d = el.getAttribute("d") || "";
  return (d.match(/L/g) || []).length;
}

(async function () {
  const w = loadWindow();
  await land(w);

  // ---------- A. Duong bao mau: sylModelPeaks ----------
  let m = w.eval("sylModelPeaks('en', elsaSplitSyllables('/ˈmiːtɪŋ/'), [], [])");
  check("A1-meeting: duong mau 60 diem, gia tri trong [0,1]", Array.isArray(m) && m.length === 60 && m.every(v => v >= 0.05 && v <= 1), JSON.stringify(m && m.slice(0, 5)));
  const s1max = Math.max.apply(null, m.slice(0, 34)), s2max = Math.max.apply(null, m.slice(35, 60));
  check("A2-meeting: am tiet trong am (miː) cao hon am tiet khong trong am (tɪŋ)", s1max > 0.9 && s2max < 0.6, "s1max=" + s1max.toFixed(2) + " s2max=" + s2max.toFixed(2));
  m = w.eval("sylModelPeaks('en', elsaSplitSyllables('/θɪŋk/'), [], [])");
  check("A3-think 1 am tiet: 60 diem, dinh gan 0,95", Array.isArray(m) && m.length === 60 && Math.max.apply(null, m) > 0.9, "max=" + (m && Math.max.apply(null, m).toFixed(2)));
  m = w.eval("sylModelPeaks('zh', [], [{ch:'马', py:'mǎ', tone:3, init:'m', fin:'a'}], [])");
  check("A4-ZH 马 thanh 3: duong mau co dang lom (giua thap hon 2 dau)", Array.isArray(m) && m.length === 60 && m[30] < m[0] && m[30] < m[59], "m0=" + m[0].toFixed(2) + " m30=" + m[30].toFixed(2) + " m59=" + m[59].toFixed(2));
  m = w.eval("sylModelPeaks('zh', [], [{ch:'大', py:'dà', tone:4, init:'d', fin:'a'}], [])");
  check("A5-ZH 大 thanh 4: duong mau di xuong (dau cao hon cuoi)", Array.isArray(m) && m.length === 60 && m[0] > m[59], "m0=" + m[0].toFixed(2) + " m59=" + m[59].toFixed(2));
  m = w.eval("sylModelPeaks('zh', [], [{ch:'麻', py:'má', tone:2, init:'m', fin:'a'}], [])");
  check("A6-ZH 麻 thanh 2: duong mau di len (cuoi cao hon dau)", Array.isArray(m) && m.length === 60 && m[59] > m[0], "m0=" + m[0].toFixed(2) + " m59=" + m[59].toFixed(2));
  m = w.eval("sylModelPeaks('tp', [], [], [{ch:'가', init:'ㄱ', med:'ㅏ', fin:''}, {ch:'족', init:'ㅈ', med:'ㅗ', fin:'ㄱ'}])");
  check("A7-TP 가족 2 am tiet: 60 diem, co khoang nghi giua 2 am tiet", Array.isArray(m) && m.length === 60 && Math.min.apply(null, m) < 0.1, "min=" + Math.min.apply(null, m).toFixed(2));
  check("A8-khong co du lieu am tiet -> null", w.eval("sylModelPeaks('en', [], [], [])") === null);

  // ---------- B. SVG cap: sylWavePairSVG ----------
  const pair = w.eval("sylWavePairSVG(sylModelPeaks('en', elsaSplitSyllables('/θɪŋk/'), [], []), " + JSON.stringify(seedPeaks()) + ")");
  check("B1-cap co ca 2 lane model + mine", pair.indexOf('data-lane="model"') >= 0 && pair.indexOf('data-lane="mine"') >= 0);
  const mineD = pair.match(/data-lane="mine" d="([^"]+)"/);
  check("B2-duong minh co 119 doan L (60 diem)", !!mineD && (mineD[1].match(/L/g) || []).length === 119, mineD ? ("L=" + (mineD[1].match(/L/g) || []).length) : "khong thay path mine");
  check("B3-duong minh phan anh dung dinh gieo (1.0 -> y 61.0)", !!mineD && mineD[1].indexOf(",61.0") >= 0, mineD ? mineD[1].slice(0, 120) : "");
  check("B4-ghi ro duong mau chi la minh hoa nhịp doc", pair.indexOf("Đường mẫu là hình minh họa nhịp đọc, không phải sóng đo được từ giọng mẫu") >= 0);
  check("B5-cap co nhan Mau + Minh + 2 mau khac nhau", pair.indexOf(">Mẫu<") >= 0 && pair.indexOf(">Mình<") >= 0 && pair.indexOf("#B45309") >= 0 && pair.indexOf("#0D9488") >= 0);
  const pairNoMine = w.eval("sylWavePairSVG(sylModelPeaks('en', elsaSplitSyllables('/θɪŋk/'), [], []), null)");
  check("B6-chua ghi: co lane mau, khong co lane mine, co chu cho ban ghi", pairNoMine.indexOf('data-lane="model"') >= 0 && pairNoMine.indexOf('data-lane="mine"') < 0 && pairNoMine.indexOf("Chưa có bản ghi") >= 0);
  const pairNone = w.eval("sylWavePairSVG(null, null)");
  check("B7-khong co du lieu: ghi ro chua ve duoc duong mau", pairNone.indexOf("Chưa vẽ được đường mẫu") >= 0);
  check("B8-sylWaveSVG cu van ve duoc svg (hoi quy v131)", w.eval("sylWaveSVG([0.1,0.5,0.9,0.3]).indexOf('<svg') >= 0"));
  check("B9-sylBeep khong crash (hoi quy v131)", w.eval("sylBeep(true); sylBeep(false); 'ok'") === "ok");

  // ---------- C. Duong nguoi dung EN: bam chip -> man chi tiet ----------
  injectChipsEn(w);
  click(w, '[data-elsa-word="think"]');
  await wait(50);
  check("C1-mo man sylDetail think", w.eval("curLesson && curLesson.type") === "sylDetail" && w.eval("curLesson.word") === "think");
  check("C2-man hien khoi #sylWave co lane mau + ghi ro minh hoa", !!w.document.querySelector('#sylWave path[data-lane="model"]') && txt(w, "#sylWave").indexOf("Đường mẫu là hình minh họa nhịp đọc") >= 0);
  check("C3-chua ghi: khong co lane mine, co chu cho ban ghi", !w.document.querySelector('#sylWave path[data-lane="mine"]') && txt(w, "#sylWave").indexOf("Chưa có bản ghi") >= 0);
  // gieo ban ghi (mo phong MediaRecorder da ghi xong + giai ma duoc 60 dinh)
  w.eval("curLesson.sylWave = { peaks: " + JSON.stringify(seedPeaks()) + ", url: 'blob:fake' }; render();");
  await wait(50);
  check("C4-sau khi co ban ghi: hien ca 2 lane + audio phat lai", !!w.document.querySelector('#sylWave path[data-lane="model"]') && !!w.document.querySelector('#sylWave path[data-lane="mine"]') && !!w.document.querySelector('#sylWave audio'));
  check("C5-duong minh ve dung 60 diem da gieo (119 doan L, dinh 1.0 -> y 61.0)", laneLCount(w, "mine") === 119 && (w.document.querySelector('#sylWave path[data-lane="mine"]').getAttribute("d") || "").indexOf(",61.0") >= 0, "L=" + laneLCount(w, "mine"));
  check("C6-2 lane cung truc thoi gian (cung data-points=60)", (w.document.querySelector('#sylWave svg') || { getAttribute: () => "" }).getAttribute("data-points") === "60");
  // doc lai bang SR gia (khong co MediaRecorder -> sylStartWave null, khong crash)
  srTranscript = "think";
  click(w, "#sylRec");
  await wait(200);
  check("C7-doc lai dung van cham duoc + khong mat waveform", txt(w, "#sylRecRes").indexOf("Máy nghe ra") >= 0 && !!w.document.querySelector('#sylWave path[data-lane="model"]'));
  check("C8-cac muc khac con nguyen (1-5, oc sen) + KHONG con guong (SUA 17/11 v213: guong chi o buoc 4 bai am, da xoa khoi man chi tiet am tiet)", !!w.document.querySelector("#sylSnail") && !w.document.querySelector("#phMirrorOpen") && appTxt(w).indexOf("Âm yếu của tôi") >= 0);

  // ---------- D. Duong khong-mic ----------
  // Mo theo dung duong nguoi dung that: chip/verdict luon kem IPA (v131 B0)
  // — sylFindRead('en','think') tra "" (tu chua co trong kho IPA CONTENT.vocab,
  // han che co san tu v131, khong phai loi S18); mo khong IPA thi man van hien
  // dong "Chưa vẽ được đường mẫu — cần đối chiếu giáo trình".
  w.eval("MR_HAS_AUDIO=false;");
  w.eval("sylOpen('en', {word:'think', sym:'θ', ipa:'/θɪŋk/'});");
  await wait(50);
  check("D1-khong mic: chi duong mau, khong co lane mine", !!w.document.querySelector('#sylWave path[data-lane="model"]') && !w.document.querySelector('#sylWave path[data-lane="mine"]'));
  check("D2-khong mic: co nut Tiep tuc, khong co nut Doc to", !!w.document.querySelector("#sylNoMicNext") && !w.document.querySelector("#sylRec"));
  check("D3-khong mic: ghi ro duong mau la minh hoa", txt(w, "#sylWave").indexOf("Đường mẫu là hình minh họa nhịp đọc") >= 0);
  w.eval("MR_HAS_AUDIO=null;");

  // ---------- E. ZH: 马 (thanh 3) ----------
  injectChipsZh(w);
  click(w, '[data-elsa-syl="马"]');
  await wait(50);
  check("E1-mo man sylDetail ZH 马", w.eval("curLesson && curLesson.type") === "sylDetail" && w.eval("curLesson.track") === "zh" && w.eval("curLesson.word") === "马");
  check("E2-ZH: co lane mau + ghi ro minh hoa", !!w.document.querySelector('#sylWave path[data-lane="model"]') && txt(w, "#sylWave").indexOf("Đường mẫu là hình minh họa nhịp đọc") >= 0);
  w.eval("curLesson.sylWave = { peaks: " + JSON.stringify(seedPeaks()) + ", url: 'blob:fake' }; render();");
  await wait(50);
  check("E3-ZH: sau khi co ban ghi, hien ca 2 lane", !!w.document.querySelector('#sylWave path[data-lane="model"]') && !!w.document.querySelector('#sylWave path[data-lane="mine"]'));

  // ---------- F. TP: 가족 ----------
  w.eval("sylOpen('tp', {word:'가족', sym:'ㄱ'});");
  await wait(50);
  check("F1-mo man sylDetail TP 가족", w.eval("curLesson && curLesson.type") === "sylDetail" && w.eval("curLesson.track") === "tp" && w.eval("curLesson.word") === "가족");
  check("F2-TP: co lane mau (2 am tiet) + ghi ro minh hoa", !!w.document.querySelector('#sylWave path[data-lane="model"]') && txt(w, "#sylWave").indexOf("Đường mẫu là hình minh họa nhịp đọc") >= 0);
  w.eval("curLesson.sylWave = { peaks: " + JSON.stringify(seedPeaks()) + ", url: 'blob:fake' }; render();");
  await wait(50);
  check("F3-TP: sau khi co ban ghi, hien ca 2 lane", !!w.document.querySelector('#sylWave path[data-lane="model"]') && !!w.document.querySelector('#sylWave path[data-lane="mine"]'));
  check("F4-TP: cac muc khac con nguyen (bien am, oc sen, doc lai)", !!w.document.querySelector("#sylSnail") && !!w.document.querySelector("#sylRec") && appTxt(w).indexOf("Biến âm") >= 0);

  // ---------- G. TC: agreement (he am tieng Anh nhu EN) ----------
  w.eval("sylOpen('tc', {word:'agreement', sym:'ə'});");
  await wait(50);
  check("G1-mo man sylDetail TC agreement", w.eval("curLesson && curLesson.type") === "sylDetail" && w.eval("curLesson.track") === "tc");
  check("G2-TC: co lane mau + ghi ro minh hoa", !!w.document.querySelector('#sylWave path[data-lane="model"]') && txt(w, "#sylWave").indexOf("Đường mẫu là hình minh họa nhịp đọc") >= 0);

  // ---------- H. Cache v155 ----------
  const swSrc = fs.readFileSync(path.join(DIR, "sw.js"), "utf8");
  check("H1 cache v155 trong sw.js, het v154 (SUA v155 S18); SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.indexOf('CACHE_VERSION = "ielts-cache-v359"') >= 0 && swSrc.indexOf("ielts-cache-v304") < 0);

  console.log("TONG V155 SYLLABLE WAVEFORM: " + (total - fails) + " PASS, " + fails + " FAIL / " + total);
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.log("FAIL: crash", e && e.stack || e); process.exit(1); });