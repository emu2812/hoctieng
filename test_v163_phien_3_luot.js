/* v163: P1 — PHIEN 3 LUOT: MOI LAN TAP LAI CHI SUA 1 LOI (ELSA P1, AnyGen).
   Helper p3 dung chung cho buoc 4 the tu (4 track) + man chi tiet am tiet +
   Drill + vong noi-cham sieu am doan v162. Luot 1: noi tu nhien lay baseline
   (cham tang 1 SR nhi phan). Luot 2: CHI 1 loi quan sat duoc (tu nghe sai
   dau tien / am tiet yeu nhat) + huong dan sua dung loi do, tap lai chi loi
   do. Luot 3: noi lai CA CAU / CA TU o toc do binh thuong. Luot 1 nghe ra
   het thi ghi ro "khong thay loi nao" roi di thang luot 3, KHONG bia loi.
   Khong mic -> nghe + go lai (luat v112). Probe di bang DUONG NGUOI DUNG
   (mo vong tap qua UI, khong goi thang ham render), assert tinh THAY DUOC
   cua nut truoc khi bam. jsdom khong co layout that nen "thay duoc" = nut
   nam trong #app, khong hidden, khong display:none.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v163_phien_3_luot.js */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }
function q(w, sel) { return w.document.querySelector(sel); }
function qa(w, sel) { return [...w.document.querySelectorAll(sel)]; }
function appTxt(w) { const el = w.document.querySelector("#app"); return (el && el.textContent || "").replace(/\s+/g, " "); }
function click(w, sel) { const el = w.document.querySelector(sel); if (!el) throw new Error("không thấy " + sel); el.click(); return el; }
function visible(w, sel) { const el = q(w, sel); return !!el && !el.hidden && el.style.display !== "none" && !!el.closest("#app"); }
function countTxt(w, s) { return (appTxt(w).split(s).length - 1); }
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
  class FakeMR {
    constructor(stream, opts) { this.stream = stream; this.mimeType = (opts && opts.mimeType) || "audio/webm"; this.state = "inactive"; this.ondataavailable = null; this.onstop = null; }
    start() { this.state = "recording"; if (this.ondataavailable) this.ondataavailable({ data: "audio-chunk" }); }
    stop() { this.state = "inactive"; if (this.onstop) this.onstop(); }
  }
  FakeMR.isTypeSupported = function () { return true; };
  w.MediaRecorder = FakeMR;
  w.AudioContext = class { constructor() {} decodeAudioData(buf) { return Promise.resolve({ getChannelData: () => { const a = new Float32Array(48000); for (let i = 0; i < a.length; i++) a[i] = 0.4 * Math.sin(i / 50); return a; } }); } close() {} };
  w.webkitAudioContext = w.AudioContext;
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const g71 = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"].map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
  w.eval("window.PRON_TARGETS={};window.PRON_VOCAB_TARGETS_EN={};window.PRON_VOCAB_TARGETS_TC={};window.PRON_VOCAB_TARGETS_ZH={};window.PRON_VOCAB_TARGETS_TP={};"); /* SUA 11/12 v293: buoc 4/SRS/am yeu di PronScore nap luoi file vocab+targets (jsdom khong tai script ngoai -> treo 60s); preset map rong de ep duong fallback SR cu, giu nguyen y do kiem verdict SR (duong PronScore da pin test_v293_vocab/contrast) */
  w.eval(fs.readFileSync(path.join(BASE, "ielts-rebuild", "config.js"), "utf8") + "\n" +
    fs.readFileSync(path.join(BASE, "ielts-rebuild", "content.js"), "utf8") + "\n" +
    fs.readFileSync(path.join(DIR, "content-new.js"), "utf8") + "\n" + inlines + "\n" + g71 + "\n;window.__CONTENT = CONTENT;");
  w.__supabaseReady = Promise.resolve(null);
  return w;
}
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
async function switchTrack(w, t) {
  try { w.eval("curLesson = null; render();"); } catch (e) {}
  await wait(60);
  const sw = w.document.querySelector('[data-track-switch="' + t + '"]');
  if (sw) sw.click();
  await wait(80);
}
async function openTab(w, tab) {
  /* v182: hang nut tren (#tabBar [data-tab]) da bo — mo tab bang nut thanh ben (#appSidebarNav .home-navbtn, theo HOME_NAV_MAP). */
  const btns = Array.from(w.document.querySelectorAll("#appSidebarNav .home-navbtn"));
  const b = btns.find(function (x) { try { return w.eval("HOME_NAV_MAP[" + x.dataset.homenav + "].target") === tab; } catch (e) { return false; } });
  if (b) b.click();
  await wait(80);
}
async function openCluster(w, g) {
  const cl = w.document.querySelector('[data-g6="' + g + '"]');
  if (!cl) return null;
  if (!cl.open) { const sm = cl.querySelector(":scope > summary"); if (sm) sm.click(); await wait(60); }
  return cl;
}
function noClosedAncestor(w, el) {
  if (!el) return false;
  var n = el;
  while (n) { if (n.tagName === "DETAILS" && !n.open) return false; n = n.parentElement; }
  return true;
}
async function openHiddenAncestors(w, el) {
  let n = el && el.parentElement;
  while (n) {
    if (n.tagName === "DETAILS" && !n.open) { const sm = n.querySelector(":scope > summary"); if (sm) { sm.click(); await wait(50); } }
    n = n.parentElement;
  }
}
async function passChoiceStep(w) {
  for (let i = 0; i < 6; i++) {
    if (w.document.querySelector("#vocabChoiceNext")) return true;
    const btns = qa(w, "[data-vkchoice]");
    if (!btns.length) return false;
    btns[i % btns.length].click();
    await wait(60);
  }
  return false;
}
async function openEnStep4(w) {
  await switchTrack(w, "en");
  await openTab(w, "practice");
  const g1 = await openCluster(w, "G1");
  if (!g1) return false;
  const vg = w.document.querySelector("#practiceGrpVocab");
  if (vg && !vg.open) { const vsm = vg.querySelector(":scope > summary"); if (vsm) vsm.click(); await wait(60); }
  const btn = w.document.querySelector("#practiceGrpVocab [data-vocabset]") || w.document.querySelector("[data-vocabset]");
  if (!btn) return false;
  await openHiddenAncestors(w, btn);
  if (!noClosedAncestor(w, btn)) return false;
  btn.click(); await wait(80);
  const hn = q(w, "#vocabHeardNext"); if (hn) { hn.click(); await wait(60); }
  let ok1 = await passChoiceStep(w); if (ok1) { click(w, "#vocabChoiceNext"); await wait(60); }
  let ok2 = await passChoiceStep(w); if (ok2) { click(w, "#vocabChoiceNext"); await wait(60); }
  return !!q(w, "#enT1Rec");
}
async function openZhStep4(w) {
  await switchTrack(w, "zh");
  await openTab(w, "practice");
  /* SUA 13/12 v300 N4: bo tu ZH o cum G1 bi park luc mo tab — mo cum truoc roi moi tim nut. */
  await openCluster(w, "G1");
  const zhSetBtn = q(w, '[data-zhset="starter"]');
  if (!zhSetBtn) return false;
  await openHiddenAncestors(w, zhSetBtn);
  zhSetBtn.click(); await wait(90);
  if (q(w, "#zhHeardNext")) { q(w, "#zhHeardNext").click(); await wait(80); }
  const zhCh1 = qa(w, "[data-zhchoice]");
  if (zhCh1.length) { zhCh1[0].click(); await wait(60); }
  if (q(w, "#zhChoiceNext")) { q(w, "#zhChoiceNext").click(); await wait(80); }
  const zhCh2 = qa(w, "[data-zhchoice]");
  if (zhCh2.length) { zhCh2[0].click(); await wait(60); }
  if (q(w, "#zhChoiceNext")) { q(w, "#zhChoiceNext").click(); await wait(80); }
  return !!q(w, "#zhT1Block");
}
async function openTcTpStep4(w, track) {
  await switchTrack(w, track);
  await openTab(w, "practice");
  await openCluster(w, "G1");
  const attr = track === "tc" ? "data-tcstep" : "data-tpstep";
  const stepBtn = w.document.querySelector("[" + attr + "=\"v0\"]") || w.document.querySelector("[" + attr + "]");
  if (!stepBtn) return null;
  const stepId = stepBtn.dataset[track === "tc" ? "tcstep" : "tpstep"];
  await openHiddenAncestors(w, stepBtn);
  stepBtn.click(); await wait(90);
  if (q(w, "#ttHeardNext")) { q(w, "#ttHeardNext").click(); await wait(80); }
  const ch1 = qa(w, "[data-ttchoice]");
  if (ch1.length) { ch1[0].click(); await wait(60); }
  if (q(w, "#ttChoiceNext")) { q(w, "#ttChoiceNext").click(); await wait(80); }
  const ch2 = qa(w, "[data-ttchoice]");
  if (ch2.length) { ch2[0].click(); await wait(60); }
  if (q(w, "#ttChoiceNext")) { q(w, "#ttChoiceNext").click(); await wait(80); }
  return stepId;
}
async function speakBtn(w, sel, tx) { w.__srTx = [tx]; click(w, sel); await wait(150); }
function errWordFromGuide(w) {
  const m = appTxt(w).match(/Lỗi duy nhất lần này: “([^”]+)”/);
  return m ? m[1] : "";
}

(async function () {
  const swSrc = fs.readFileSync(path.join(DIR, "sw.js"), "utf8");
  check("S0 cache v163 trong sw.js; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.indexOf('CACHE_VERSION = "ielts-cache-v359"') >= 0);
  const idxSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  check("S0 khong co chuoi cam Wav2Vec2", idxSrc.indexOf("Wav2Vec2") < 0);
  const w0 = loadWindow(); stubSr(w0); await land(w0);
  check("S1 p3New/p3FirstErr/p3GuideHTML/p3BannerHTML/p3AfterRead ton tai",
    w0.eval("typeof p3New==='function' && typeof p3FirstErr==='function' && typeof p3GuideHTML==='function' && typeof p3BannerHTML==='function' && typeof p3AfterRead==='function' && typeof p3Target==='function'") === true);
  check("S2 p3FirstErr: cau EN sai tu dau -> dung tu do",
    w0.eval("p3FirstErr('This is a record.', 'hello world', 'en').word") === "This");
  check("S3 p3FirstErr: ZH tach tung chu Han -> dung chu dau",
    w0.eval("p3FirstErr('妈妈', 'zzz', 'zh').word") === "妈");
  check("S4 p3FirstErr: nghe ra het -> null (khong bia loi)",
    w0.eval("p3FirstErr('This is a record.', 'This is a record.', 'en')") === null);
  check("S5 p3FirstErr: khong nghe duoc gi -> empty (khong dem luot)",
    w0.eval("p3FirstErr('word', '', 'en').empty") === true);
  check("S6 p3AfterRead: luot 1 dung -> di thang luot 3, ghi ro khong thay loi",
    w0.eval("(function(){var p=p3New();var r=p3AfterRead(p,true,'word','word','en',true);return r==='pass3' && p.pass===3 && p.noErr===true && p.msg.indexOf('Không thấy lỗi nào')>=0;})()") === true);
  check("S7 p3AfterRead: luot 1 sai -> luot 2 giu dung 1 loi; luot 2 dung -> luot 3; luot 3 dung -> done",
    w0.eval("(function(){var p=p3New();var r1=p3AfterRead(p,false,'zzz','word','en',true);if(r1!=='pass2'||p.pass!==2||!p.err||p.err.word!=='word')return false;var r2=p3AfterRead(p,true,'word','word','en',true);if(r2!=='pass3'||p.pass!==3)return false;var r3=p3AfterRead(p,true,'word','word','en',true);return r3==='done' && p.done===true;})()") === true);
  check("S8 p3AfterRead: nghe trong -> retry, khong dem luot",
    w0.eval("(function(){var p=p3New();var r=p3AfterRead(p,false,'','word','en',true);return r==='retry' && p.pass===1;})()") === true);

  /* ===== A. Buoc 4 the tu EN: sai -> chi 1 loi -> doc lai ca tu ===== */
  const wA = loadWindow(); stubSr(wA); await land(wA);
  check("A0 mo duoc the tu EN toi buoc 4 (duong nguoi dung)", await openEnStep4(wA));
  const enWord = wA.eval("(function(){var k=curLesson.vk.key;var m=k.match(/s(\\d+):(\\d+)/);return m?__CONTENT.vocab[+m[1]].cards[+m[2]].w:'';})()");
  check("A0b the dau tien co tu that", typeof enWord === "string" && enWord.length > 0, enWord);
  check("A1 luot 1: banner 'Lượt 1/3', nut '🎤 Đọc to' la chinh, chua co 'Đã đọc ✓'",
    appTxt(wA).indexOf("Lượt 1/3") >= 0 && visible(wA, "#enT1Rec") && q(wA, "#enT1Rec").textContent.indexOf("Đọc to") >= 0 && q(wA, "#enT1Rec").className.indexOf("btn-primary") >= 0 && appTxt(wA).indexOf("Đã đọc ✓") < 0);
  await speakBtn(wA, "#enT1Rec", "zzz qqq");
  check("A2 luot 1 sai: sang 'Lượt 2/3', CHI 1 loi ('Lỗi duy nhất lần này' dung 1 lan), co nut nghe mau tu loi",
    appTxt(wA).indexOf("Lượt 2/3") >= 0 && countTxt(wA, "Lỗi duy nhất lần này") === 1 && visible(wA, "#p3ErrHear"));
  check("A3 luot 2: nut 'Đọc lại từ' la chinh khi truot (SUA 11/12 v294), chua 'Đã đọc ✓'",
    q(wA, "#enT1Rec") && q(wA, "#enT1Rec").textContent.indexOf("Đọc lại từ") >= 0 && !!q(wA, "#vocabPronNext") && appTxt(wA).indexOf("Đã đọc ✓") < 0);
  const enErr = errWordFromGuide(wA);
  check("A4 loi hien ra la dung tu cua the (" + enWord + ")", enErr === enWord, "guide=" + enErr);
  await speakBtn(wA, "#enT1Rec", enErr);
  check("A5 luot 2 dung: sang 'Lượt 3/3' + yeu cau 'tốc độ bình thường', nut doi thanh doc lai ca tu",
    appTxt(wA).indexOf("Lượt 3/3") >= 0 && appTxt(wA).indexOf("tốc độ bình thường") >= 0 && q(wA, "#enT1Rec").textContent.indexOf("tốc độ bình thường") >= 0);
  await speakBtn(wA, "#enT1Rec", enWord);
  check("A6 luot 3 dung: 'Đã đọc ✓' + nut Tiep tuc la chinh",
    appTxt(wA).indexOf("Đã đọc ✓") >= 0 && visible(wA, "#vocabPronNext") && q(wA, "#vocabPronNext").className.indexOf("btn-primary") >= 0);
  click(wA, "#vocabPronNext"); await wait(80);
  check("A7 bam Tiep tuc -> sang buoc go (khong ket o buoc 4)", !!q(wA, "#vocabTypeInp"));

  /* ===== A2. Buoc 4 EN: luot 1 dung ngay -> khong bia loi, di thang luot 3 ===== */
  const wA2 = loadWindow(); stubSr(wA2); await land(wA2);
  check("A8 mo lai the tu EN toi buoc 4", await openEnStep4(wA2));
  const enWord2 = wA2.eval("(function(){var k=curLesson.vk.key;var m=k.match(/s(\\d+):(\\d+)/);return m?__CONTENT.vocab[+m[1]].cards[+m[2]].w:'';})()");
  await speakBtn(wA2, "#enT1Rec", enWord2);
  check("A9 luot 1 dung: ghi ro 'Không thấy lỗi nào', KHONG hien hop loi, sang luot 3",
    appTxt(wA2).indexOf("Không thấy lỗi nào") >= 0 && countTxt(wA2, "Lỗi duy nhất lần này") === 0 && appTxt(wA2).indexOf("Lượt 3/3") >= 0);
  await speakBtn(wA2, "#enT1Rec", enWord2);
  check("A10 luot 3 dung: 'Đã đọc ✓' + nut Tiep tuc la chinh",
    appTxt(wA2).indexOf("Đã đọc ✓") >= 0 && visible(wA2, "#vocabPronNext") && q(wA2, "#vocabPronNext").className.indexOf("btn-primary") >= 0);

  /* ===== B. Buoc 4 the tu ZH: sai 1 chu -> sua dung chu do ===== */
  const wB = loadWindow(); stubSr(wB); await land(wB);
  check("B0 mo duoc the tu ZH toi buoc 4", await openZhStep4(wB));
  const zhHan = wB.eval("zhSetByKey('starter').set.cards[0].han");
  check("B1 luot 1: banner 'Lượt 1/3' + khoi doc to ZH", appTxt(wB).indexOf("Lượt 1/3") >= 0 && visible(wB, "#zhT1Rec"));
  await speakBtn(wB, "#zhT1Rec", "zzz");
  check("B2 luot 1 sai: sang 'Lượt 2/3', CHI 1 loi, co pinyin cua chu loi",
    appTxt(wB).indexOf("Lượt 2/3") >= 0 && countTxt(wB, "Lỗi duy nhất lần này") === 1 && visible(wB, "#p3ErrHear"));
  const zhErr = errWordFromGuide(wB);
  check("B3 loi hien ra la 1 chu Han dau cua tu (" + zhHan + ")", zhErr === String(zhHan)[0], "guide=" + zhErr);
  await speakBtn(wB, "#zhT1Rec", zhErr);
  check("B4 luot 2 dung chu loi: sang 'Lượt 3/3' + 'tốc độ bình thường'",
    appTxt(wB).indexOf("Lượt 3/3") >= 0 && appTxt(wB).indexOf("tốc độ bình thường") >= 0);
  await speakBtn(wB, "#zhT1Rec", zhHan);
  check("B5 luot 3 dung ca tu: 'Nghe ra đúng' + luu wordPron ai=100",
    appTxt(wB).indexOf("Nghe ra đúng") >= 0 && wB.eval("Object.keys(state.wordPron).some(function(k){return k.indexOf('zh:')===0 && state.wordPron[k].ai===100;})") === true);

  /* ===== C. Buoc 4 the tu TC ===== */
  const wC = loadWindow(); stubSr(wC); await land(wC);
  const tcStep = await openTcTpStep4(wC, "tc");
  check("C0 mo duoc the tu TC toi buoc 4 (buoc " + tcStep + ")", !!tcStep && visible(wC, "#tcT1Rec"));
  const tcWord = wC.eval("tcTpVocab5Set('tc','" + tcStep + "').cards[0].w");
  check("C1 luot 1: banner 'Lượt 1/3'", appTxt(wC).indexOf("Lượt 1/3") >= 0);
  await speakBtn(wC, "#tcT1Rec", "zzz qqq");
  check("C2 luot 1 sai: sang 'Lượt 2/3', CHI 1 loi", appTxt(wC).indexOf("Lượt 2/3") >= 0 && countTxt(wC, "Lỗi duy nhất lần này") === 1);
  check("C3 loi hien ra la dung tu cua the (" + tcWord + ")", errWordFromGuide(wC) === tcWord);
  await speakBtn(wC, "#tcT1Rec", tcWord);
  check("C4 luot 2 dung: sang 'Lượt 3/3' + 'tốc độ bình thường'", appTxt(wC).indexOf("Lượt 3/3") >= 0 && appTxt(wC).indexOf("tốc độ bình thường") >= 0);
  await speakBtn(wC, "#tcT1Rec", tcWord);
  check("C5 luot 3 dung: 'Đã đọc ✓' + nut Tiep tuc la chinh",
    appTxt(wC).indexOf("Đã đọc ✓") >= 0 && visible(wC, "#ttPronNext") && q(wC, "#ttPronNext").className.indexOf("btn-primary") >= 0);

  /* ===== D. Buoc 4 the tu TP ===== */
  const wD = loadWindow(); stubSr(wD); await land(wD);
  const tpStep = await openTcTpStep4(wD, "tp");
  check("D0 mo duoc the tu TP toi buoc 4 (buoc " + tpStep + ")", !!tpStep && visible(wD, "#ttT1Rec"));
  const tpWord = wD.eval("tcTpVocab5Set('tp','" + tpStep + "').cards[0].w");
  check("D1 luot 1: banner 'Lượt 1/3'", appTxt(wD).indexOf("Lượt 1/3") >= 0);
  await speakBtn(wD, "#ttT1Rec", "zzz");
  check("D2 luot 1 sai: sang 'Lượt 2/3', CHI 1 loi", appTxt(wD).indexOf("Lượt 2/3") >= 0 && countTxt(wD, "Lỗi duy nhất lần này") === 1);
  check("D3 loi hien ra la dung tu cua the (" + tpWord + ")", errWordFromGuide(wD) === tpWord);
  await speakBtn(wD, "#ttT1Rec", tpWord);
  check("D4 luot 2 dung: sang 'Lượt 3/3' + 'tốc độ bình thường'", appTxt(wD).indexOf("Lượt 3/3") >= 0 && appTxt(wD).indexOf("tốc độ bình thường") >= 0);
  await speakBtn(wD, "#ttT1Rec", tpWord);
  check("D5 luot 3 dung: 'Nghe ra đúng' + luu wordPron ai=100",
    appTxt(wD).indexOf("Nghe ra đúng") >= 0 && wD.eval("Object.keys(state.wordPron).some(function(k){return k.indexOf('tp:')===0 && state.wordPron[k].ai===100;})") === true);

  /* ===== E. Man chi tiet am tiet EN: 3 luot ===== */
  const wE = loadWindow(); stubSr(wE); await land(wE);
  wE.eval("document.querySelector('#app').innerHTML = pronWordChipsHTML([{word:'think', ok:false}], [{word:'think', heard:'tink', sound:'θ', ipa:'/θɪŋk/'}], {words:[{word:'think', ok:false}], issues:[{word:'think', heard:'tink', sound:'θ'}], transcript:'tink', score:0}, 'en');");
  click(wE, '[data-elsa-word="think"]'); await wait(80);
  check("E0 mo duoc man chi tiet think", wE.eval("curLesson && curLesson.type") === "sylDetail" && wE.eval("curLesson.word") === "think");
  check("E1 luot 1: banner 'Lượt 1/3' + nut '🎤 Đọc to'", appTxt(wE).indexOf("Lượt 1/3") >= 0 && visible(wE, "#sylRec"));
  await speakBtn(wE, "#sylRec", "tink");
  check("E2 luot 1 sai: sang 'Lượt 2/3', CHI 1 loi, co nut nghe mau tu loi",
    appTxt(wE).indexOf("Lượt 2/3") >= 0 && countTxt(wE, "Lỗi duy nhất lần này") === 1 && visible(wE, "#p3ErrHear"));
  check("E3 loi hien ra la dung tu think", errWordFromGuide(wE) === "think");
  await speakBtn(wE, "#sylRec", "think");
  check("E4 luot 2 dung: sang 'Lượt 3/3' + 'tốc độ bình thường'", appTxt(wE).indexOf("Lượt 3/3") >= 0 && appTxt(wE).indexOf("tốc độ bình thường") >= 0);
  await speakBtn(wE, "#sylRec", "think");
  check("E5 luot 3 dung: ket qua 'Máy nghe ra' + khong mat waveform mau",
    appTxt(wE).indexOf("Máy nghe ra") >= 0 && !!wE.document.querySelector('#sylWave path[data-lane="model"]'));

  /* ===== F. Drill EN: 3 luot tren cau 1, roi het 5 cau ===== */
  const wF = loadWindow(); stubSr(wF); await land(wF);
  await switchTrack(wF, "en");
  await openTab(wF, "practice");
  await openCluster(wF, "G5"); /* SUA 13/12 v300 N4: the video VOA o cum G5 bi park luc mo tab. */
  const drBtn = wF.document.querySelector('#u7PlayCardPractice [data-vvideo="voa-break-the-news"][data-vkind="drill"]')
    || wF.document.querySelector('[data-vvideo="voa-break-the-news"][data-vkind="drill"]');
  check("F0 tim thay nut Drill tren the video VOA", !!drBtn);
  drBtn.click(); await wait(60);
  const s0 = wF.eval("VIDEO_LINES['voa-break-the-news'][0].en");
  check("F1 man Drill: cau 1 + banner 'Lượt 1/3' + ghi ro 3 luot",
    appTxt(wF).indexOf(s0) >= 0 && appTxt(wF).indexOf("Lượt 1/3") >= 0 && appTxt(wF).indexOf("chỉ sửa 1 lỗi") >= 0);
  await speakBtn(wF, "#drSpeak", "hoan toan sai cau nay");
  check("F2 doc sai cau 1: van o cau 1/5, dem lap = 1, sang 'Lượt 2/3', CHI 1 loi",
    appTxt(wF).indexOf("Câu 1/5") >= 0 && wF.eval("curLesson.drillTries[0]") === 1 && appTxt(wF).indexOf("Lượt 2/3") >= 0 && countTxt(wF, "Lỗi duy nhất lần này") === 1);
  const drErr = errWordFromGuide(wF);
  check("F3 loi hien ra la tu sai dau tien cua cau 1", drErr === wF.eval("p3FirstErr(" + JSON.stringify(s0) + ", 'hoan toan sai cau nay', 'en').word"), "guide=" + drErr);
  await speakBtn(wF, "#drSpeak", drErr);
  check("F4 luot 2 dung tu loi: sang 'Lượt 3/3', van o cau 1/5 (luot 2 khong tinh lap)",
    appTxt(wF).indexOf("Lượt 3/3") >= 0 && appTxt(wF).indexOf("Câu 1/5") >= 0 && wF.eval("curLesson.drillTries[0]") === 1);
  await speakBtn(wF, "#drSpeak", s0);
  check("F5 luot 3 dung ca cau: sang cau 2/5, cau 1 khong tinh dung ngay lan dau",
    appTxt(wF).indexOf("Câu 2/5") >= 0 && wF.eval("curLesson.drillFirst") === 0);
  for (let i = 1; i < 5; i++) {
    const si = wF.eval("VIDEO_LINES['voa-break-the-news'][" + i + "].en");
    await speakBtn(wF, "#drSpeak", si); /* luot 1 dung -> luot 3 */
    await speakBtn(wF, "#drSpeak", si); /* luot 3 dung -> sang cau sau */
  }
  check("F6 het 5 cau: man tong ket", appTxt(wF).indexOf("Xong lượt Drill!") >= 0);
  check("F7 tong ket: dung ngay lan dau 4/5 cau", appTxt(wF).indexOf("Đúng ngay lần đầu: 4/5 câu") >= 0);
  check("F8 tong ket: lap lai 1 lan", appTxt(wF).indexOf("Lặp lại: 1 lần") >= 0);
  check("F9 tong ket: cau lap nhieu nhat la cau 1 (2 lan)", appTxt(wF).indexOf("Câu lặp nhiều nhất (2 lần)") >= 0 && appTxt(wF).indexOf(s0) >= 0);
  check("F10 cau lap nhieu nhat da vao So loi sai", wF.eval("(function(){var ks=Object.keys(state.hard).filter(function(k){return k.indexOf('quiz:drill:video:voa-break-the-news:0')===0;});if(ks.length!==1)return false;var h=state.hard[ks[0]];return h.fails===1 && h.streak===0 && h.due===addDaysStr(todayStr(),1);})()"));

  /* ===== G. Vong noi-cham sieu am doan EN: 3 luot tung cau ===== */
  const wG = loadWindow(); stubSr(wG); await land(wG);
  wG.eval("openLesson({type:'skillPronTopic', band:'Band 2,0', title:'Phát âm'})"); await wait(80);
  click(wG, "#pronTopicSpeak"); await wait(80);
  click(wG, "#ptStart"); await wait(80);
  click(wG, '[data-ptdisc="0"]'); await wait(80);
  click(wG, "#ptDiscNext"); await wait(80);
  const gS0 = wG.eval("RB_PRON_TOPICS[0].examples[0]");
  check("G1 cau 1: nut Doc to thay duoc + banner 'Lượt 1/3' + dong 'tốc độ bình thường'",
    visible(wG, "#ptSpeak") && appTxt(wG).indexOf("Lượt 1/3") >= 0 && appTxt(wG).indexOf("tốc độ bình thường") >= 0);
  await speakBtn(wG, "#ptSpeak", "hello world");
  check("G2 doc sai cau 1: verdict chua nghe ra + sang 'Lượt 2/3' + CHI 1 loi",
    appTxt(wG).indexOf("Máy chưa nghe ra đúng câu này") >= 0 && appTxt(wG).indexOf("Lượt 2/3") >= 0 && countTxt(wG, "Lỗi duy nhất lần này") === 1);
  const gErr = errWordFromGuide(wG);
  check("G3 loi hien ra la tu sai dau tien cua cau 1", gErr === wG.eval("p3FirstErr(" + JSON.stringify(gS0) + ", 'hello world', 'en').word"), "guide=" + gErr);
  check("G3b sau khi doc sai: co nut Doc tiep luot 2 (khong reset)", visible(wG, "#ptContinue") && q(wG, "#ptContinue").textContent.indexOf("Đọc lại từ") >= 0);
  click(wG, "#ptContinue"); await wait(80);
  await speakBtn(wG, "#ptSpeak", gErr);
  check("G4 luot 2 dung tu loi: sang 'Lượt 3/3', van o cau 1, chua co nut Cau tiep theo, co nut Doc tiep luot 3",
    appTxt(wG).indexOf("Lượt 3/3") >= 0 && appTxt(wG).indexOf("Câu 1/3") >= 0 && !q(wG, "#ptNext") && visible(wG, "#ptContinue") && q(wG, "#ptContinue").textContent.indexOf("tốc độ bình thường") >= 0);
  click(wG, "#ptContinue"); await wait(80);
  await speakBtn(wG, "#ptSpeak", gS0);
  check("G5 luot 3 dung ca cau: verdict nghe ra + co nut Cau tiep theo",
    appTxt(wG).indexOf("Máy nghe ra đúng câu này") >= 0 && visible(wG, "#ptNext"));
  click(wG, "#ptNext"); await wait(80);
  const gS1 = wG.eval("RB_PRON_TOPICS[0].examples[1]");
  check("G6 sang cau 2/3", appTxt(wG).indexOf("Câu 2/3") >= 0 && appTxt(wG).indexOf(gS1) >= 0);
  await speakBtn(wG, "#ptSpeak", gS1);
  check("G7 cau 2 luot 1 dung: ghi ro khong thay loi, sang luot 3, CHUA co nut Cau tiep theo, co nut Doc tiep",
    appTxt(wG).indexOf("Không thấy lỗi nào") >= 0 && appTxt(wG).indexOf("Lượt 3/3") >= 0 && !q(wG, "#ptNext") && visible(wG, "#ptContinue"));
  click(wG, "#ptContinue"); await wait(80);
  await speakBtn(wG, "#ptSpeak", gS1);
  check("G8 cau 2 luot 3 dung: co nut Cau tiep theo", visible(wG, "#ptNext"));
  click(wG, "#ptNext"); await wait(80);
  const gS2 = wG.eval("RB_PRON_TOPICS[0].examples[2]");
  check("G9 sang cau 3/3", appTxt(wG).indexOf("Câu 3/3") >= 0 && appTxt(wG).indexOf(gS2) >= 0);
  await speakBtn(wG, "#ptSpeak", gS2);
  click(wG, "#ptContinue"); await wait(80);
  await speakBtn(wG, "#ptSpeak", gS2);
  check("G10 cau 3 xong 3 luot: co nut Cau tiep theo", visible(wG, "#ptNext"));
  click(wG, "#ptNext"); await wait(80);
  check("G11 man noi tu do hien", appTxt(wG).indexOf("Nói tự do") >= 0);
  click(wG, "#ptFreeRec"); await wait(60);
  click(wG, "#ptFreeRec"); await wait(150);
  click(wG, "#ptFreeDone"); await wait(80);
  check("G12 tong ket: dung ngay lan dau 2/3, lap lai 1 lan",
    appTxt(wG).indexOf("Đúng ngay lần đầu: 2/3") >= 0 && appTxt(wG).indexOf("Lặp lại: 1 lần") >= 0);

  /* ===== H. Vong noi-cham khong mic: nghe + go lai theo tung luot ===== */
  const wH = loadWindow(); stubSr(wH); await land(wH);
  wH.eval("MR_HAS_AUDIO = false");
  wH.eval("openLesson({type:'skillPronTopic', band:'Band 2,0', title:'Phát âm'})"); await wait(80);
  click(wH, "#pronTopicSpeak"); await wait(80);
  click(wH, "#ptStart"); await wait(80);
  click(wH, '[data-ptdisc="0"]'); await wait(80);
  click(wH, "#ptDiscNext"); await wait(80);
  check("H1 khong mic: khong co nut Doc to, co o go + Kiem tra + banner luot 1",
    !q(wH, "#ptSpeak") && visible(wH, "#ptType") && visible(wH, "#ptCheck") && appTxt(wH).indexOf("Lượt 1/3") >= 0);
  q(wH, "#ptType").value = "sai hoan toan";
  click(wH, "#ptCheck"); await wait(80);
  check("H2 go sai cau 1: verdict chua nghe ra + sang luot 2, nut Doc lai doi thanh 'Gõ lại'",
    appTxt(wH).indexOf("Máy chưa nghe ra đúng câu này") >= 0 && appTxt(wH).indexOf("Lượt 2/3") >= 0 && q(wH, "#ptRetry") && q(wH, "#ptRetry").textContent.indexOf("Gõ lại") >= 0);
  const hErr = errWordFromGuide(wH);
  check("H3 co nut Go tiep luot 2 (khong reset ve luot 1)", visible(wH, "#ptContinue") && q(wH, "#ptContinue").textContent.indexOf("Gõ lại đúng từ") >= 0, "err=" + hErr);
  click(wH, "#ptContinue"); await wait(80);
  check("H3b bam Go tiep: tro lai o go, goi y go lai dung tu loi", visible(wH, "#ptType") && q(wH, "#ptType").placeholder.indexOf("Gõ lại đúng từ") >= 0);
  q(wH, "#ptType").value = hErr;
  click(wH, "#ptCheck"); await wait(80);
  check("H4 go dung tu loi: sang luot 3, co nut Go tiep ca cau o toc do binh thuong",
    appTxt(wH).indexOf("Lượt 3/3") >= 0 && visible(wH, "#ptContinue") && q(wH, "#ptContinue").textContent.indexOf("tốc độ bình thường") >= 0);
  click(wH, "#ptContinue"); await wait(80);
  q(wH, "#ptType").value = gS0;
  click(wH, "#ptCheck"); await wait(80);
  check("H5 go dung ca cau luot 3: verdict nghe ra + co nut Cau tiep theo",
    appTxt(wH).indexOf("Máy nghe ra đúng câu này") >= 0 && visible(wH, "#ptNext"));

  console.log("TONG V163: " + total + " PASS " + (total - fails) + " FAIL " + fails);
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error("ERROR", e); process.exit(2); });