/* v181: NGHE-CHỌN-PHIÊN-ÂM — luyện tai phân biệt âm.
   Probe đi bằng ĐƯỜNG NGƯỜI DÙNG (bấm nút G3 trong tab Luyện tập, bấm nút
   Nghe/Nghe chậm, chọn đáp án), assert tính THẤY ĐƯỢC trước khi bấm.
   Kiểm: (a) đủ 4 track đều có nút trong G3, cùng cấu trúc; (b) mỗi câu hỏi:
   nghe mẫu phát được (ghi lại lời TTS), 4 lựa chọn phiên âm khác nhau, chấm
   ngay + giải thích 1 câu, sai vào Sổ lỗi sai; (c) cặp tối thiểu đúng chuẩn:
   EN θ/ð, s/ʃ; ZH thanh 1–4 + j/q/x + biến điệu; TP ㅈ/ㅉ/ㅊ + batchim —
   đối chiếu phiên âm với kho thật (PRON_DIAG_SETS / ZH_PH_STEPS);
   (d) buổi 10 câu có trộn cặp đã sai (~20%) + ưu tiên âm yếu;
   (e) đúng 2 lần liên tiếp cách quãng thì cặp tốt nghiệp;
   (f) nghe chậm 0,5x có mặt, TTS đọc đúng từ;
   (g) v179-fix: nút Nghe mẫu ở buổi luyện âm yếu đọc đúng TỪ, không đọc
   tên track ("en"); (h) không phá vỡ bài âm 6 bước + chẩn đoán cũ.
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v181_nghe_phien_am.js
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
function visible(w, sel) { const el = q(w, sel); return !!el && !el.hidden && el.style.display !== "none" && !!el.closest("#app"); }
const wait = (ms) => new Promise(r => setTimeout(r, ms));

function makeFakeIDB() {
  const stores = {};
  function req(result) { const r = { result, onsuccess: null, onerror: null }; setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; }
  return { open: () => { const r = req({ objectStoreNames: [], transaction: () => ({ objectStore: (n) => ({ getAll: () => req(stores[n] || []), put: (v) => { stores[n] = stores[n] || []; stores[n].push(v); return req(undefined); }, delete: (k) => { stores[n] = (stores[n] || []).filter(x => x.id !== k); return req(undefined); } }) }) }); setTimeout(() => r.onupgradeneeded && r.onupgradeneeded({ target: r }), 0); setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; } };
}
function loadWindow(withSR, seedLS) {
  const html = htmlSrc;
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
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
  if (withSR) {
    w.navigator.mediaDevices = { getUserMedia: () => Promise.resolve({ getTracks: () => [] }) };
    w.__srTx = [];
    w.SpeechRecognition = function () {
      const self = this;
      this.lang = ""; this.interimResults = false; this.maxAlternatives = 1;
      this.start = function () { setTimeout(function () { const tx = w.__srTx.length ? w.__srTx.shift() : ""; if (self.onresult) self.onresult({ results: [[{ transcript: tx }]] }); }, 0); };
      this.stop = function () {};
    };
    w.webkitSpeechRecognition = w.SpeechRecognition;
  }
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
async function openPractice(w, track) {
  ev(w, "state.track='" + track + "'; state.trackChosen=true; curTab='practice'; render();");
  await wait(80);
}
async function clickCorrect(w) {
  const t = ev(w, "curLesson.qs[curLesson.i].t");
  const b = qa(w, "#edOpts .ear-opt").find(function (x) { return norm(x.textContent) === t; });
  if (!b) return "NO_BTN:" + t;
  b.click(); await wait(60);
  return "OK";
}
async function clickNext(w) {
  const nx = q(w, "#edNext");
  if (!nx) return false;
  nx.click(); await wait(60);
  return true;
}

(async function () {
  /* ---------- C0. Cache + chuỗi cấm ---------- */
  check("C0-cache-v181; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.indexOf('CACHE_VERSION = "ielts-cache-v359"') >= 0, "sw.js phải bump ielts-cache-v201");
  check("C0-no-wav2vec2", htmlSrc.indexOf("Wav2Vec2") < 0 && cnSrc.indexOf("Wav2Vec2") < 0, "không có chuỗi cấm trong index/content-new");

  /* ---------- A. Cấu trúc dữ liệu ---------- */
  {
    const w = loadWindow(); await wait(80);
    check("A0-eval-ok", !w.__evalErr, "eval lỗi: " + w.__evalErr);
    check("A1-4-track-8-cap", ev(w, "['en','tc','zh','tp'].every(function(t){return EAR_DISC[t] && EAR_DISC[t].length===8;})"), "đủ 4 track, mỗi track 8 cặp");
    check("A2-cap-du-truong", ev(w, "['en','tc','zh','tp'].every(function(t){return EAR_DISC[t].every(function(p){return p.key && p.label && p.syms && p.syms.length && p.tip && p.items && p.items.length>=2 && p.items.every(function(it){return it.w && it.t && it.vi;});});})"), "mọi cặp đủ key/label/syms/tip/items(w/t/vi)");
    check("A3-en-th-dh", ev(w, "EAR_DISC.en[0].key==='en-th-dh' && EAR_DISC.en[0].items[0].w==='think' && EAR_DISC.en[0].items[0].t==='/θɪŋk/' && EAR_DISC.en[0].items[1].w==='this' && EAR_DISC.en[0].items[1].t==='/ðɪs/'"), "EN θ/ð: think /θɪŋk/ – this /ðɪs/");
    check("A4-en-s-sh-ee-i", ev(w, "EAR_DISC.en[2].items[0].t==='/si:/' && EAR_DISC.en[2].items[1].t==='/ʃi:/' && EAR_DISC.en[3].items[0].t==='/ʃi:p/' && EAR_DISC.en[3].items[1].t==='/ʃɪp/'"), "EN s/ʃ see–she, i:/ɪ sheep–ship");
    check("A5-tc-tu-chan-doan; SUA 06/12 v285: leave: /li:v/ -> /liːv/ theo N-06 v285-021 (/i:/->/iː/); SUA v285 (pins3): three: /θri:/ -> /θriː/ theo N-06 (see van /si:/ — lech noi dung, can doi chieu); SUA 10/12 v291 B5: schedule /ˈʃedjuːl/ -> special /ˈspeʃl/ o cap tc-sh-zh (vi du /ʃ/ cu chi dung Anh; special /ʃ/ giong nhau Anh-My)", ev(w, "EAR_DISC.tc[0].items[0].t==='/θɹiː/' && EAR_DISC.tc[1].items[0].t==='/ˈspeʃl/' && EAR_DISC.tc[2].items[0].t==='/liːv/' && EAR_DISC.tc[3].items[0].t==='/ɹɪˈpɔ:ts/'"), "TC three/special/leave/reports đúng IPA chẩn đoán TC");
    check("A6-zh-thanh-1234", ev(w, "EAR_DISC.zh[0].items.map(function(x){return x.t;}).join(',')==='mā,má,mǎ,mà'"), "ZH thanh 1–4: mā/má/mǎ/mà");
    check("A7-zh-jqx-anang", ev(w, "EAR_DISC.zh[2].items.map(function(x){return x.t;}).join(',')==='jī,qī,xī' && EAR_DISC.zh[3].items.map(function(x){return x.t;}).join(',')==='ān,áng'"), "ZH j/q/x: jī/qī/xī; -n/-ng: ān/áng");
    check("A8-zh-bien-dieu", ev(w, "EAR_DISC.zh[4].items[0].t==='ní hǎo' && EAR_DISC.zh[4].items[1].t==='nǐ hǎo' && EAR_DISC.zh[5].items[0].t==='bú huì' && EAR_DISC.zh[6].items[0].t==='yí gè'"), "ZH biến điệu: ní hǎo / bú huì / yí gè đúng quy tắc");
    check("A9-tp-j-ss", ev(w, "EAR_DISC.tp[0].items.map(function(x){return x.t;}).join(',')==='ja,jja,cha' && EAR_DISC.tp[1].items.map(function(x){return x.t;}).join(',')==='sa,ssa'"), "TP ㅈ/ㅉ/ㅊ ja/jja/cha; ㅅ/ㅆ sa/ssa");
    check("A10-tp-batchim-dip", ev(w, "EAR_DISC.tp[2].items.map(function(x){return x.t;}).join(',')==='dal,bam,bang' && EAR_DISC.tp[4].items.map(function(x){return x.t;}).join(',')==='hoe,uisa,wa'"), "TP batchim dal/bam/bang; nguyên âm đôi hoe/uisa/wa");
    check("A11-phien-am-doi-chieu-kho", ev(w, "PRON_DIAG_SETS.en.filter(function(s){return s.w==='think';})[0].read==='/θɪŋk/' && PRON_DIAG_SETS.zh.filter(function(s){return s.w==='你好';})[0].read.indexOf('ní hǎo')>=0 && PRON_DIAG_SETS.tp.filter(function(s){return s.w==='자';})[0].read==='ja'"), "phiên âm trong EAR_DISC khớp PRON_DIAG_SETS đã xác minh");
  }

  /* ---------- B. Build buổi: 10 câu, ưu tiên cặp sai + âm yếu ---------- */
  {
    const w = loadWindow(); await wait(80);
    const today = ev(w, "todayStr()");
    const yday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    ev(w, "state.pronDiag={en:{scores:[{sym:'θ',score:0,symVi:'âm /θ/',target:{kind:'ph',sym:'θ'},w:'think',show:'think',read:'/θɪŋk/',vi:'nghĩ'}]}}; state.earDisc={en:{'en-l-r':{streak:0,fails:2,lastDay:'" + today + "'}}}; saveState();");
    const qs = ev(w, "earDiscBuildQs('en')");
    check("B1-10-cau", qs.length === 10, "buổi có 10 câu, thực tế " + qs.length);
    check("B2-cap-sai-len-dau", qs[0].pair === "en-l-r", "cặp đã sai (en-l-r) lên đầu buổi, thực tế " + qs[0].pair);
    check("B3-am-yeu-uu-tien", qs[1].pair === "en-th-dh" || qs[1].pair === "en-th-s", "cặp chứa âm yếu θ xếp ngay sau cặp đã sai, thực tế " + qs[1].pair);
    check("B4-moi-cau-4-lua-chon", qs.every(function (qq) { return qq.opts.length === 4 && new Set(qq.opts).size === 4 && qq.opts[qq.a] === qq.t && qq.tip; }), "mỗi câu 4 lựa chọn khác nhau, đáp án đúng có trong đó, có tip");
    check("B5-cap-sai-lap-lai-20pct", qs.filter(function (qq) { return qq.pair === "en-l-r"; }).length >= 2, "cặp đã sai xuất hiện >=2 lần trong 10 câu (~20%)");
    /* Tốt nghiệp: streak 1 từ hôm qua + đúng hôm nay -> streak 2, grad true */
    ev(w, "state.earDisc={en:{'en-l-r':{streak:1,fails:0,lastDay:'" + yday + "'}}}; saveState();");
    ev(w, "earDiscGrade('en','en-l-r',true)");
    check("B6-tot-nghiep-cach-quang", ev(w, "state.earDisc.en['en-l-r'].streak===2 && state.earDisc.en['en-l-r'].grad===true"), "đúng lần 2 cách quãng -> streak 2, tốt nghiệp");
    ev(w, "earDiscGrade('en','en-th-dh',false)");
    check("B7-sai-reset-streak", ev(w, "state.earDisc.en['en-th-dh'].fails===1 && state.earDisc.en['en-th-dh'].streak===0 && state.earDisc.en['en-th-dh'].grad!==true"), "sai -> fails+1, streak về 0, chưa tốt nghiệp");
  }

  /* SUA 11/12 v294 QT-34: be mat EAR_DISC/drill rieng da bo; perception o sub3 bai am + SRS. */
  {
    const w = loadWindow(); await wait(80);
    await openPractice(w, "en");
    check("C1-khong-nut-earDisc-rieng", !q(w, "#earDiscBtnEn"));
    ev(w, "openLesson({type:'earDisc', track:'en'})"); await wait(80);
    check("C2-route-earDisc-bi-chan", ev(w, "curLesson && curLesson.type") !== "earDisc");
    ev(w, "openLesson({type:'pron', step:stepById('pron1'), sound:'m', sub:3})"); await wait(80);
    check("C3-nghe-phan-biet-sub3", !!q(w, "#diffHear1") && !!q(w, "#diffHear2"));
  }

  console.log("==== V181_NGHE_PHIEN_AM passes=" + (total - fails) + " fails=" + fails + " total=" + total + " ====");
  process.exit(fails ? 1 : 0);
})();