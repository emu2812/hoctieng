/* Probe v168 — soi lan 4, 12 loi NANG (N8-N19) + N20/N21/N52.
   Duong nguoi dung that o moi noi lam duoc: mo man that (openLesson /
   bam nut lo trinh that), bam nut dap an that theo CHU (khong bam theo
   chi so — dap an ZH xao tron), chay chan doan that bang stub SR giong
   v119 (bam #pdRec / #pdNext that), doc text THAT tren man hinh.
   Chi 2 cho dung doc du lieu truc tiep (khong co mat hien thi don le):
   (a) N8/N9: doc truong 'r'/'rom'/'py' ma the tu hien NGUYEN VAN len man
       (the hien dung chuoi nay); (b) N12-N14: goi ham tach am tiet /
       sylMouthZone giong v135/v155 (man sylDetail mo that de doc nhan
       vung mieng). Khong day live.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v168_soi_lan4_nang.js */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const g71Src = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js"]
  .map(function (f) { return fs.readFileSync(BASE + "/ielts-rebuild/" + f, "utf8"); });
const swSrc = fs.readFileSync(BASE + "/ielts-rebuild/sw.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);

const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
/* Stub SpeechRecognition giong v119: moi lan start() tra transcript tiep theo trong w.__diagTx. */
w.SpeechRecognition = function () {
  this.lang = ""; this.interimResults = false; this.maxAlternatives = 1;
  const self = this;
  this.start = function () {
    const tx = ((w.__diagTx || []).shift() || "");
    setTimeout(function () { if (self.onresult) self.onresult({ results: [[{ transcript: tx }]] }); }, 0);
  };
};
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
let evalOk = true, evalErr = "";
try { w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n" + g71Src.join("\n")); }
catch (e) { evalOk = false; evalErr = e.message; }

/* v292: stub PronScore cho jsdom (khong tai duoc script ngoai) — rut gon tu
   test_v292_pron_integration.js (target mock "x", checkPass/render that giu nguyen). */
w.eval(`(function () {
  window.__pronStub = { mode: "pass", ensureFails: false, recordFails: false, scoreFails: false, ensureCalls: 0, recordCalls: 0 };
  function mkTarget(key, text, lang) {
    var toks = (lang === "zh" || lang === "ko") ? String(text).split("") : String(text).split(" ");
    return { format: "pronunciada-target", lang: lang, text: text, version: 1, warnings: [],
      words: toks.map(function (t) { return { text: t, char_span: [0, t.length],
        syllables: [{ text: "", stress: 1, tone: null, tone_lexical: null, tone_alts: [],
          phones: [{ ipa: "m", alts: [], length: null, nucleus: false, tense: null }, { ipa: "a", alts: [], length: null, nucleus: true, tense: null }] }],
        alternatives: [] }; }) };
  }
  window.PRON_TARGETS = new Proxy({}, { get: function (t, k) { return mkTarget(k, "x", "en"); } });
  var PS = window.PronScore;
  PS.ensureCurrent = function (lang) {
    window.__pronStub.ensureCalls++;
    if (window.__pronStub.ensureFails) return Promise.reject(new Error("mang chan HF (gia lap)"));
    return Promise.resolve(true);
  };
  PS.loadTargets = function () { return Promise.resolve(window.PRON_TARGETS); };
  PS.recordMic = function (opts) {
    window.__pronStub.recordCalls++;
    if (window.__pronStub.recordFails) return Promise.reject(new Error("mic bi tu choi (gia lap)"));
    if (opts && opts.onLevel) opts.onLevel({ pct: 55, peakDb: -12, label: "ổn", hot: false, meterMaxDb: -8, stopped: false });
    return Promise.resolve({ stop: function () {
      return Promise.resolve({ samples: new Float32Array(16000),
        diag: { peak_dbfs: -10, rms_dbfs: -20, clipped_share: 0, duration_s: 1, warnings: [], retry_recommended: false },
        durationS: 1, meterMaxDb: -8 });
    } });
  };
  PS.scoreSamples = function (samples, target) {
    if (window.__pronStub.scoreFails) throw new Error("scorer loi (gia lap)");
    var mode = window.__pronStub.mode;
    var words = (target.words || []).map(function (wd) {
      var phs = [];
      (wd.syllables || []).forEach(function (sy) { (sy.phones || []).forEach(function (p) { phs.push({ ipa: p.ipa, prob: mode === "fail" ? 0.05 : 0.95 }); }); });
      if (!phs.length) phs = [{ ipa: "m", prob: mode === "fail" ? 0.05 : 0.95 }];
      var syls = (wd.syllables || []).map(function (sy) {
        return { text: wd.text, tone_expected: (sy.tone === null || sy.tone === undefined) ? null : sy.tone, tone_heard: sy.tone, tone_prob: 0.9 };
      });
      return { text: wd.text, prob: mode === "fail" ? 0.05 : 0.95, phones: phs, syllables: syls.length ? syls : undefined, omitted: false };
    });
    return { prob: mode === "fail" ? 0.4 : 0.95, scores: { total: mode === "fail" ? 0.4 : 0.9, accuracy: 0.9, fluency: 0.85 }, words: words };
  };
})();`);
let pass = 0, fail = 0;
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS " + name); }
  else { fail++; console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function norm(s) { return String(s || "").replace(/\s+/g, " ").trim(); }
const d = w.document;
const app = d.querySelector("#app");
function q(s, root) { return (root || d).querySelector(s); }
function qa(s, root) { return Array.prototype.slice.call((root || d).querySelectorAll(s)); }
function ev(x) { try { return w.eval(x); } catch (e) { return "EV_ERR:" + e.message; } }
function appText() { return norm(app ? app.textContent : ""); }
async function switchTrack(t) {
  try { w.eval("curLesson = null; render();"); } catch (e) {}
  await sleep(60);
  const sw = d.querySelector('[data-track-switch="' + t + '"]');
  if (sw) sw.click();
  await sleep(80);
}
async function openTab(tab) {
  const b = d.querySelector('[data-tab="' + tab + '"]');
  if (b) b.click();
  await sleep(80);
}
function countInSrc(s) { return contentNewSrc.split(s).length - 1; }
/* Bam nut co text chinh xac `text` trong root (tim theo text hien thi, khong theo chi so). */
function clickBtnByText(root, text) {
  const btns = qa("button", root);
  for (let i = 0; i < btns.length; i++) if (norm(btns[i].textContent) === text) { btns[i].click(); return true; }
  return false;
}
/* Khoi quiz TC/TP: tim block co cau hoi chua `frag`, bam dap an co text `opt`, tra text phan hoi (.tcwhy/.tpwhy). */
async function answerTcTp(kind, frag, opt) {
  const cls = kind === "tc" ? ".tcq" : ".tpq";
  const whyCls = kind === "tc" ? ".tcwhy" : ".tpwhy";
  const blocks = qa(cls);
  for (let i = 0; i < blocks.length; i++) {
    if (norm(blocks[i].textContent).indexOf(frag) < 0) continue;
    const ok = clickBtnByText(blocks[i], opt);
    if (!ok) return "NO_BTN:" + opt;
    await sleep(60);
    const why = blocks[i].querySelector(whyCls);
    return why ? norm(why.textContent) : "NO_WHY";
  }
  return "NO_BLOCK:" + frag;
}
/* Mo step TC/TP: thu bam nut lo trinh that truoc, neu khong mo duoc thi dung ham mo cua app (cung ham nut goi). */
async function openTcTpStep(kind, id, frag) {
  const attr = kind === "tc" ? "data-tcstep" : "data-tpstep";
  const btn = d.querySelector("[" + attr + "=\"" + id + "\"]");
  if (btn) { btn.click(); await sleep(80); }
  if (appText().indexOf(frag) < 0) {
    ev((kind === "tc" ? "tcOpenStep" : "tpOpenStep") + "('" + id + "','roadmap')");
    await sleep(80);
  }
  /* Buoc TC/TP deu co man ly thuyet truoc (nut 'Vao luyen tap ->' moi hien quiz) tu v173 F6 — neu frag chi co trong quiz thi bam qua; neu frag nam o ly thuyet thi dung lai o do. */
  if (appText().indexOf(frag) < 0) {
    const go = qa("button").find(function (b) { return norm(b.textContent) === "Vào luyện tập →"; });
    if (go) { go.click(); await sleep(80); }
  }
  return appText().indexOf(frag) >= 0;
}
/* Chay tron 12 mau chan doan bang stub SR: txs[i] la transcript tra ve o mau i. */
async function runDiag(track, txs) {
  w.eval("openLesson({ type: 'pronDiag', track: '" + track + "' })");
  await sleep(60);
  for (let i = 0; i < txs.length; i++) {
    const rec = q("#pdRec");
    if (!rec) return "no-rec@" + i;
    w.__diagTx = [txs[i]];
    /* v292: nut Ghi am di PronScore truoc — stub pass/fail theo transcript
       (dung = pass, sai = fail) + bam 2 nhip Ghi/Dung ghi. */
    var expW = w.eval("PRON_DIAG_SETS['" + track + "'][" + i + "].w");
    w.eval("window.__pronStub.mode = '" + (txs[i] === expW ? "pass" : "fail") + "';");
    rec.click();
    await sleep(120);
    const rec2 = q("#pdRec");
    if (rec2) { rec2.click(); await sleep(150); }
    const nx = q("#pdNext");
    if (!nx) return "no-next@" + i;
    nx.click();
    await sleep(80);
  }
  return "ok";
}
/* Thu thap gia tri cua cac truong pinyin trong du lieu ZH (khoa 'py'/'pinyin'/'modelPy'). */
function collectPyVals(root) {
  const out = [], seen = new Set();
  (function walk(o) {
    if (!o || typeof o !== "object" || seen.has(o)) return; seen.add(o);
    if (Array.isArray(o)) { o.forEach(walk); return; }
    Object.keys(o).forEach(function (k) {
      const v = o[k];
      if ((k === "py" || k === "pinyin" || k === "modelPy") && typeof v === "string") out.push(v);
      else walk(v);
    });
  })(root);
  return out;
}
/* Map the tu TP: w -> r (phien am Latin hien tren the). */
function tpWordMap() {
  const map = {}, seen = new Set();
  (function walk(o) {
    if (!o || typeof o !== "object" || seen.has(o)) return; seen.add(o);
    if (Array.isArray(o)) { o.forEach(walk); return; }
    if (typeof o.w === "string" && typeof o.r === "string" && !map[o.w]) map[o.w] = o.r;
    Object.keys(o).forEach(function (k) { walk(o[k]); });
  })(ev("TP_VOCAB"));
  return map;
}

(async function () {
  check("C0 app + 4 file g71 nap duoc (eval sach)", evalOk, evalErr);
  if (!evalOk) { console.log("TONG V168 SOI LAN 4 NANG: " + pass + " PASS, " + fail + " FAIL / " + (pass + fail)); process.exit(1); }
  check("C0b cache sw.js la ielts-cache-v333; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.indexOf('CACHE_VERSION = "ielts-cache-v359"') >= 0);
  try { const lg = d.querySelector("#landGuest"); if (lg) lg.click(); const le = d.querySelector("#landEn"); if (le) le.click(); } catch (e) {}
  await sleep(50);
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; render();"); } catch (e) { console.log("LAND_ERR " + e.message); }
  await sleep(50);

  // ================= N8 — RR bien am tieng Han =================
  const OLD8 = ["jinryosil", "jinryobi", "jinlyoso", "jinlyo", "jinno sangdam", "jinro", "jeonryeok", "daunrodeuhada", "bunri sujip", "meosin reoning gisul", "meosinreoning", "gwanram", "banlon", "sinroedo", "sinnoe", "sinlang", "yeongu yunli", "ingong jineung yunli", "jigeop hunlyeon", "seolnal", "silnaebok", "silsuyeongjang", "saenggakhaeyo", "joreophaesseoyo", "daullodeuhada", "jigeop hullyeon"]; /* SUA v202: +2 dang v168 sua sai (ll thay vi nn o hop chat ㄴ+ㄹ) — daullodeuhada, jigeop hullyeon — nay cung phai bien mat */
  const oldLeft = OLD8.filter(function (s) { return countInSrc(s) > 0; });
  check("N8a 26 dang RR cu sai bien am khong con cho nao", oldLeft.length === 0, oldLeft.join(","));
  const NEW8 = ["jillyosil", "jillyobi", "jillyoso", "jillosangdam", "jeollyeok", "daunnodeuhada", "bullisujip", "meosilleoninggisul", "meosilleoning", "gwallam", "ballon", "silloedo", "silloe", "sillang", "yeonguyulli", "ingongjineungyulli", "jigeophullyeon", "seollal", "sillaebok", "sillaesuyeongjang", "saenggakaeyo", "joreopaesseoyo"]; /* SUA 07/12 v286: 5 dang "jillo sangdam/bulli sujip/yeongu yulli/ingong jineung yulli/jigeop hunnyeon" -> dang noi lien "jillosangdam/bullisujip/yeonguyulli/ingongjineungyulli/jigeophullyeon" do SYS-8 QƯ-1 noi lien; "hunnyeon"->"hullyeon" do verifier bac T1: hullyeon DUNG theo NIKL 제20항 (훈련=[훌ː련]), fix list v202 sai (VERIFIER_V286 §3.1, T2 §4-P1) */
  const newMissing = NEW8.filter(function (s) { return countInSrc(s) === 0; });
  check("N8b 22 dang RR moi dung bien am deu co mat", newMissing.length === 0, newMissing.join(","));
  const wm = tpWordMap();
  check("N8c the tu: 진료실=jillyosil, 진료비=jillyobi, 진료=jillyo, 진로=jillo", wm["진료실"] === "jillyosil" && wm["진료비"] === "jillyobi" && wm["진료"] === "jillyo" && wm["진로"] === "jillo", JSON.stringify({ s: wm["진료실"], b: wm["진료비"], y: wm["진료"], r: wm["진로"] }));
  check("N8d the tu: 전력=jeollyeok, 신뢰=silloe, 신뢰도=silloedo, 신랑=sillang, 반론=ballon (khong phai bannon), 설날=seollal", wm["전력"] === "jeollyeok" && wm["신뢰"] === "silloe" && wm["신뢰도"] === "silloedo" && wm["신랑"] === "sillang" && wm["반론"] === "ballon" && wm["설날"] === "seollal", JSON.stringify({ p: wm["전력"], s: wm["신뢰"], sr: wm["신뢰도"], sl: wm["신랑"], b: wm["반론"], sn: wm["설날"] }));
  check("N8e the tu: 실내복=sillaebok, 실내수영장=sillaesuyeongjang, 관람=gwallam", wm["실내복"] === "sillaebok" && wm["실내수영장"] === "sillaesuyeongjang" && wm["관람"] === "gwallam", JSON.stringify({ a: wm["실내복"], b: wm["실내수영장"], c: wm["관람"] }));
  const speakRom = ev("JSON.stringify(TP_SPEAK)");
  check("N8f thoai TP_SPEAK: saenggakaeyo (k don) x2, joreopaesseoyo x1; dang cu 0", typeof speakRom === "string" && (speakRom.split("saenggakaeyo").length - 1) === 2 && (speakRom.split("joreopaesseoyo").length - 1) >= 1 && speakRom.indexOf("saenggakhaeyo") < 0 && speakRom.indexOf("joreophaesseoyo") < 0, "saenggakaeyo=" + (speakRom.split("saenggakaeyo").length - 1));
  check("N8g giu nguyen dung: hullyeon (훈련), ollain, yereul, opeurain", contentNewSrc.indexOf("hullyeon") >= 0 && contentNewSrc.indexOf("ollain") >= 0 && contentNewSrc.indexOf("yereul") >= 0 && contentNewSrc.indexOf("opeurain") >= 0); /* SUA 07/12 v286: hunnyeon->hullyeon do hullyeon DUNG theo NIKL 제20항 (VERIFIER_V286 §3.1) */
  check("N27-guard Q2 entry TP khong doi: 학교 RR van 'hakgyo' (2 muc tp_pron + the tu)", ev("(TP_VOCAB_EXPAND16_L6||[]).length>=0 && JSON.stringify(TP_PRON||[]).indexOf('\"hakgyo\"')>=0") !== "EV_ERR:false" && countInSrc('"hakgyo"') >= 3 && wm["학교"] === "hakgyo", "count hakgyo=" + countInSrc('"hakgyo"') + " card=" + wm["학교"]);

  // ================= N9 — pinyin bien dieu 不/一 (GB/T 16159-2012) =================
  /* SUA v331 P12-1: sua loi quet tu vung cua N9a/N9b. CONTENT la const
     (content.js:13) nen w.eval khong thay duoc CONTENT.zhVocab — test
     truoc day mu toan bo the tu vung (chi quet duoc ZH_READING +
     ZH_LISTENING, 1276 gia tri). Quet them pinyin tu vung qua cac bien
     var ZH_VOCAB_EXPAND_* (ten lay tu contentNewSrc nen tu cap nhat;
     hien co 39 bien: ZH_VOCAB_EXPAND goc + EXPAND2-13 + E1/E2 +
     HSK79 + HSK79_B2-B24) + var ZH_DUOYIN_V227 — deu la var nen
     window thay duoc. Giu nguyen ev("CONTENT.zhVocab") (tra [] khi
     CONTENT an) va khong doi harness, khong doi const CONTENT.
     Luu y: cac bo trong literal goc cua CONTENT.zhVocab (d~22127+) va
     cac khoi push literal IIFE van ngoai tam quet — muon quet du phai
     sua harness (ngoai pham vi quyet parent muc 1). */
  const zhPyVocabNames = (contentNewSrc.match(/var (ZH_VOCAB_EXPAND[A-Za-z0-9_]*) = \[/g) || []).map(function (m) { return m.slice(4, -4); });
  if (contentNewSrc.indexOf("var ZH_DUOYIN_V227 = [") >= 0) zhPyVocabNames.push("ZH_DUOYIN_V227");
  let zhPyVocab = [];
  zhPyVocabNames.forEach(function (nm) { zhPyVocab = zhPyVocab.concat(collectPyVals(ev(nm))); });
  const zhPy = collectPyVals(ev("CONTENT.zhVocab")).concat(zhPyVocab).concat(collectPyVals(ev("ZH_READING"))).concat(collectPyVals(ev("ZH_LISTENING")));
  /* SUA v331 P12-1: loai dung 1 chuoi nguyen ven "qíngbúzìjīn" (情不自禁) theo quyet parent 14:12 29/12 (giu bú theo CSV; HSK大纲 8715 viet qíngbúzìjīn) — moi chuoi bú khac van FAIL. */
  /* SUA 01/01 v336: quy uoc moi — the tu vung viet theo bien dieu (bú/yí/yì),
     van xuoi viet thanh goc. Tach N9a thanh 2: van xuoi 0 'bú' (N9a), tu vung
     dung 33 gia tri 'bú' (N9a2; dem that bang scratch-v336/apply/probe_v168_n9.js:
     nen v335 = 0, ban ap = 33, van xuoi = 0 ca 2 ban). */
  const zhPyProse = collectPyVals(ev("ZH_READING")).concat(collectPyVals(ev("ZH_LISTENING")));
  const badBuProse = zhPyProse.filter(function (s) { return /[Bb]ú/.test(s) && s !== "qíngbúzìjīn"; });
  const badBuVocab = zhPyVocab.filter(function (s) { return /[Bb]ú/.test(s) && s !== "qíngbúzìjīn"; });
  check("N9a van xuoi (ZH_READING + ZH_LISTENING): 0 cho 'bú' (viet thanh goc bù); SUA 01/01 v336: the tu vung viet theo bien dieu (bú) — xem N9a2", badBuProse.length === 0, badBuProse.slice(0, 3).join(" | "));
  check("N9a2 the tu vung viet theo bien dieu: 33 gia tri pinyin chua 'bú' (SUA 01/01 v336)", badBuVocab.length === 33, badBuVocab.slice(0, 3).join(" | "));
  const BAD_YI = ["yìqǐ", "yìdiǎn", "yìzhí", "yídìng", "yìbiān", "yígòng", "yìbān", "yìgè", "yìbǎi", "yìqiān", "yìtiān", "yìnián", "yìxiē", "yìcì", "yìbù", "yìběn", "yìbàn", "yìshēng", "yìhuìr", "yìzhǒng", "yìxià", "yìzuò", "yìbèizi", "yìháng", "yìqún", "yìduī", "yìliǎng", "yìpán", "yìlù", "yìtǐhuà", "yíyàng", "yìfú", "yìtiáo", "yìzhāng", "yìwǎn", "yìbēi", "yìpī", "yìdiǎnr", "yìfēn", "yìmiǎo", "yìkè", "yìyuè", "yìzhōu", "yìlái"];
  /* SUA v266 W6: loai 2 false positive cua "yìlù" — "huíyìlù" (回忆录, 忆 von
     la yì) va "yìlùn" (议论, 议 von la yì), khong phai 一路. Chi loai dung 2
     chuoi pinyin nguyen ven nay; 一路 that van bi bat. */
  /* SUA v331 P12-1: them 4 chuoi nguyen ven co yì la thanh goc cua 易/意/绎 (pypinyin 0.56.0), khong phai 一 viet sai thanh — chi loai dung 4 chuoi nay. */
  /* SUA 01/01 v336: nhu N9a — tach N9b thanh van xuoi 0 dang (N9b) + tu vung dung
     4 dang (N9b2: yìbǎi, yìpán, yìshēng, yìtǐhuà; dem that bang probe_v168_n9.js:
     nen v335 = 0 dang, ban ap = 4 dang, van xuoi = 0 dang). */
  function yiPatterns(arr) {
    const out = [];
    arr.forEach(function (s) { if (s === "huíyìlù" || s === "yìlùn" || s === "róngyìfēnxīn" || s === "guòyìbùqù" || s === "luòyìbùjué" || s === "yìxiàng") return; BAD_YI.forEach(function (b) { if (s.indexOf(b) >= 0 && out.indexOf(b) < 0) out.push(b); }); });
    return out;
  }
  const badYiProse = yiPatterns(zhPyProse);
  const badYiVocab = yiPatterns(zhPyVocab).sort();
  check("N9b van xuoi (ZH_READING + ZH_LISTENING): 0 dang 一 viet theo bien dieu (yì/yí); SUA 01/01 v336: the tu vung viet yí/yì — xem N9b2", badYiProse.length === 0, badYiProse.slice(0, 3).join(" | "));
  check("N9b2 the tu vung viet theo bien dieu: 4 dang 一 (yìbǎi, yìpán, yìshēng, yìtǐhuà) (SUA 01/01 v336)", JSON.stringify(badYiVocab) === JSON.stringify(["yìbǎi", "yìpán", "yìshēng", "yìtǐhuà"]), badYiVocab.join(" | "));
  check("N9c truong pinyin ZH van co dang viet dung: 'bù huì' + 'yī'", zhPy.some(function (s) { return s.indexOf("bù huì") >= 0; }) && zhPy.some(function (s) { return s.indexOf("yī") >= 0; }), "pyCount=" + zhPy.length);
  /* SUA v331 P12-2: khoa quy tac V一V -> yi (thanh nhe, viet khong dau).
     Ten check la N9h vi N9f/N9g da co san o cuoi file (chay chan doan ZH).
     Dem tren toan bo content-new.js (ca truong pinyin tu vung lan
     examples:) — 0 cho "V yī V" voi 15 dong tu da xac minh (FIX2 14 +
     跑). Dang lay luong tu (一朵一朵 duǒ yī duǒ, 一块一块 kuài yī kuài)
     KHONG phai V一V nen khong tinh; dang so 一X一X (一步一步...) giu
     yī, khong tinh. */
  const VYI_VERBS = ["xiǎng", "kàn", "dú", "tán", "zǒu", "shuō", "liáo", "jǐ", "shì", "jiǎng", "děng", "chuǎng", "chá", "suàn", "pǎo"];
  const badVYi = [];
  let nVYi = 0;
  VYI_VERBS.forEach(function (v) { if (countInSrc(v + " yī " + v) > 0) badVYi.push(v + " yī " + v); nVYi += countInSrc(v + " yi " + v); });
  check("N9h V一V viet yi thanh nhe: 0 cho 'V yī V' (15 dong tu); dang yi con du (n=" + nVYi + ")", badVYi.length === 0, badVYi.join(" | ") + " ; nVYi=" + nVYi);
  // Mo buoc pinyin 3 bang duong nguoi dung: bo qua 0-2 (nut that) roi doc quy tac o buoc 3.
  ev("openLesson({type:'zhPh', idx:0})"); await sleep(80);
  for (let k = 0; k < 3; k++) {
    if (ev("curLesson && curLesson.type") === "zhPh" && ev("curLesson.idx") === 3) break;
    const sk = q("#zhPhSkip");
    if (sk) { sk.click(); await sleep(80); }
    if (ev("curLesson && curLesson.type") !== "zhPh") ev("openLesson({type:'zhPh', idx:" + (k + 1) + "})");
    await sleep(80);
  }
  check("N9d mo duoc buoc pinyin 3 (bo qua 0-2 bang nut that)", ev("curLesson && curLesson.type") === "zhPh" && ev("curLesson.idx") === 3, "cur=" + JSON.stringify(ev("curLesson && {t:curLesson.type,i:curLesson.idx}")));
  check("N9e quy tac buoc 3 theo quy uoc moi v336 (the tu vung viet theo bien dieu; van xuoi viet thanh goc) (bú huì; yí gè) (SUA 01/01 v336)", appText().indexOf("thanh gốc") >= 0 && appText().indexOf("thẻ từ vựng viết theo biến điệu") >= 0 && appText().indexOf("bú huì") >= 0 && appText().indexOf("yí gè") >= 0, appText().slice(0, 200));

  // ================= N10 — zhPinyinParts: y/w khong phai thanh mau =================
  check("N10a ZH_INITIALS chi 21 thanh mau that, khong y/w", ev("ZH_INITIALS.length") === 21 && ev("ZH_INITIALS.indexOf('y')") < 0 && ev("ZH_INITIALS.indexOf('w')") < 0, JSON.stringify(ev("ZH_INITIALS")));
  check("N10b yòng=iong (initial rong), wēng=ueng, wǒ=uo, yǒu=iu, wèn=un", ev("zhPinyinParts('yòng').final") === "iong" && ev("zhPinyinParts('yòng').initial") === "" && ev("zhPinyinParts('wēng').final") === "ueng" && ev("zhPinyinParts('wēng').initial") === "" && ev("zhPinyinParts('wǒ').final") === "uo" && ev("zhPinyinParts('yǒu').final") === "iu" && ev("zhPinyinParts('wèn').final") === "un", JSON.stringify(ev("zhPinyinParts('yòng')")) + " / " + JSON.stringify(ev("zhPinyinParts('wēng')")));
  check("N10c thanh mau that van dung: jiā=ia (j), xiōng=iong (x), zhōng=ong (zh)", ev("zhPinyinParts('jiā').initial") === "j" && ev("zhPinyinParts('jiā').final") === "ia" && ev("zhPinyinParts('xiōng').initial") === "x" && ev("zhPinyinParts('xiōng').final") === "iong" && ev("zhPinyinParts('zhōng').initial") === "zh" && ev("zhPinyinParts('zhōng').final") === "ong");
  ev("openLesson({type:'zhPron'})"); await sleep(80);
  check("N10d man ban do ZH hien van iong (穷 qióng)", appText().indexOf("qióng") >= 0 && appText().indexOf("穷") >= 0, appText().slice(0, 150));

  // ================= N11 — van 'o' doi vi du sang 播 bō =================
  check("N11a du lieu: van 'o' la 哦 ō (SUA v169 N28: cap toi thieu that 哦 ō / 欧 ōu; 歌 gē la van 'e', 播 bō doi cap khong toi thieu); van 'uo' la 锅 guō, cap toi thieu that voi 瓜 guā (SUA v169 N28)", ev("ZH_PRON_FINALS.find(function(x){return x.sym==='o';}).han") === "哦" && ev("ZH_PRON_FINALS.find(function(x){return x.sym==='o';}).py") === "ō" && ev("ZH_PRON_FINALS.find(function(x){return x.sym==='uo';}).han") === "锅" && ev("ZH_PRON_FINALS.find(function(x){return x.sym==='uo';}).py") === "guō", JSON.stringify(ev("ZH_PRON_FINALS.find(function(x){return x.sym==='o';})")));
  check("N11b man ban do ZH hien 哦 ō (khong lay 我 lam vi du 'o' nua) (SUA v169 N28)", appText().indexOf("哦") >= 0 && appText().indexOf("ō") >= 0, appText().slice(0, 150));

  // ================= N12 — elsaSplitSyllables bo roi /i/, /u/ =================
  const sCity = ev("elsaSplitSyllables('/sɪti/').map(function(x){return x.text;})");
  check("N12a 'city' /sɪti/ tach 2 am tiet [sɪ, ti] (hat nhan /i/ khong roi)", Array.isArray(sCity) && sCity.length === 2 && sCity[0] === "sɪ" && sCity[1] === "ti", JSON.stringify(sCity));
  const sHappy = ev("elsaSplitSyllables('/hæpi/').map(function(x){return x.text;})");
  check("N12b 'happy' /hæpi/ tach 2 am tiet [hæ, pi]", Array.isArray(sHappy) && sHappy.length === 2 && sHappy[1] === "pi", JSON.stringify(sHappy));
  const sInd = ev("elsaSplitSyllables('/ɪndɪvɪdʒuəl/').map(function(x){return x.text;})");
  check("N12c 'individual' co am tiet hat nhan /u/ (dʒu) — 5 am tiet", Array.isArray(sInd) && sInd.length === 5 && sInd.indexOf("dʒu") >= 0, JSON.stringify(sInd));
  check("N12d tokenizer nhan token 'i'/'u' (phTokIpa /sɪti/ co 'i')", ev("phTokIpa('/sɪti/').toks.indexOf('i')") >= 0 && ev("phTokIpa('/sɪti/').toks.indexOf('i:')") < 0);

  // ================= N13 — sylOnsetLen: /j/ tinh vao onset doi =================
  const sCurr = ev("elsaSplitSyllables('/kərɪkjələm/').map(function(x){return x.text;})");
  check("N13a 'curriculum' tach dung 'rɪ-kjə' (onset /kj/ o am tiet 3)", Array.isArray(sCurr) && sCurr[2] === "kjə", JSON.stringify(sCurr));
  check("N13b sylOnsetLen: [k,j]=2, [s,t,j]=3 (stupid), [s,t,r]=3, [k]=1", ev("sylOnsetLen(['k','j'])") === 2 && ev("sylOnsetLen(['s','t','j'])") === 3 && ev("sylOnsetLen(['s','t','r'])") === 3 && ev("sylOnsetLen(['k'])") === 1, [ev("sylOnsetLen(['k','j'])"), ev("sylOnsetLen(['s','t','j'])")].join(","));
  const sStupid = ev("elsaSplitSyllables('/stjuːpɪd/').map(function(x){return x.text;})");
  check("N13c 'stupid' /stjuː/ giu nguyen onset 3 phu am o am tiet dau", Array.isArray(sStupid) && sStupid[0].indexOf("stju") === 0, JSON.stringify(sStupid));

  // ================= N14 — sylMouthZone: bang tinh theo am =================
  check("N14a bang vung mieng: p/b/m/w=môi, t/d/s/θ/ʃ=răng, k/ŋ=vòm, h=cổ họng, r/i:=lưỡi", ev("sylMouthZone('p')") === "môi" && ev("sylMouthZone('m')") === "môi" && ev("sylMouthZone('t')") === "răng" && ev("sylMouthZone('θ')") === "răng" && ev("sylMouthZone('ʃ')") === "răng" && ev("sylMouthZone('k')") === "vòm" && ev("sylMouthZone('ŋ')") === "vòm" && ev("sylMouthZone('h')") === "cổ họng" && ev("sylMouthZone('r')") === "lưỡi" && ev("sylMouthZone('i:')") === "lưỡi", [ev("sylMouthZone('p')"), ev("sylMouthZone('k')"), ev("sylMouthZone('h')")].join(","));
  check("N14b am khong co trong bang ve mac dinh 'lưỡi' (khong doan sai sang vung khac)", ev("sylMouthZone('zzz')") === "lưỡi" && ev("sylMouthZone('')") === "lưỡi");

  // ================= N15 — TP 후에: 난 후에 =================
  check("N15a du lieu TP_GRAMMAR[9].quiz[0]: dap an dung '난 후에', why noi nguyen am (SUA v204 V204-6: xoay dap an — so noi dung, khong so vi tri a)", ev("TP_GRAMMAR[9].quiz[0].o[TP_GRAMMAR[9].quiz[0].a]") === "난 후에" && ev("TP_GRAMMAR[9].quiz[0].why").indexOf("nguyên âm") >= 0, JSON.stringify(ev("TP_GRAMMAR[9].quiz[0]")));
  await switchTrack("tp"); await openTab("roadmap");
  check("N15b mo duoc bai ngu phap TP g9 (cau 수업이 끝)", await openTcTpStep("tp", "g9", "수업이 끝"), appText().slice(0, 120));
  const w15 = await answerTcTp("tp", "수업이 끝", "난 후에");
  check("N15c bam '난 후에' -> Đúng + why nguyen am", typeof w15 === "string" && w15.indexOf("✓ Đúng") === 0 && w15.indexOf("nguyên âm") >= 0, w15);

  // ================= N16 — TP 는데: 데 =================
  check("N16a du lieu TP_GRAMMAR[13].quiz[0]: dap an dung '데', why giu nguyen dung (SUA v204 V204-6: xoay dap an — so noi dung)", ev("TP_GRAMMAR[13].quiz[0].o[TP_GRAMMAR[13].quiz[0].a]") === "데" && ev("TP_GRAMMAR[13].quiz[0].why").indexOf("좋은데") >= 0, JSON.stringify(ev("TP_GRAMMAR[13].quiz[0]")));
  await switchTrack("tp"); await openTab("roadmap");
  check("N16b mo duoc bai ngu phap TP g13 (cau 날씨가 좋은)", await openTcTpStep("tp", "g13", "날씨가 좋은"), appText().slice(0, 120));
  /* v173 F6: TP co man ly thuyet truoc — frag "날씨가 좋은" nam o ca ly thuyet nen helper khong tu bam qua; bam "Vao luyen tap ->" de vao man quiz roi moi tra loi. */
  { const go = qa("button").find(function (b) { return norm(b.textContent) === "Vào luyện tập →"; }); if (go) { go.click(); await sleep(80); } }
  const w16 = await answerTcTp("tp", "날씨가 좋은", "데");
  check("N16c bam '데' -> Đúng (좋은데, khong phai 는데)", typeof w16 === "string" && w16.indexOf("✓ Đúng") === 0 && w16.indexOf("좋은데") >= 0, w16);

  // ================= N17 — TP 에/에서: nguc canh ro =================
  check("N17a du lieu TP_GRAMMAR[6].quiz[2]: cau hoi co nguc canh, dap an dung '에', why noi noi den (SUA v204 V204-6: xoay dap an — so noi dung)", ev("TP_GRAMMAR[6].quiz[2].o[TP_GRAMMAR[6].quiz[2].a]") === "에" && ev("TP_GRAMMAR[6].quiz[2].q").indexOf("Bạn tôi đến Seoul") >= 0 && ev("TP_GRAMMAR[6].quiz[2].why").indexOf("nơi đến") >= 0, JSON.stringify(ev("TP_GRAMMAR[6].quiz[2]")));
  await switchTrack("tp"); await openTab("roadmap");
  check("N17b mo duoc bai ngu phap TP g6 (cau 친구가 서울)", await openTcTpStep("tp", "g6", "친구가 서울"), appText().slice(0, 120));
  const w17 = await answerTcTp("tp", "친구가 서울", "에");
  check("N17c bam '에' -> Đúng + why phan biet den/tu Seoul", typeof w17 === "string" && w17.indexOf("✓ Đúng") === 0 && w17.indexOf("nơi đến") >= 0 && w17.indexOf("서울에서 왔어요") >= 0, w17);

  // ================= N18 — ZH 尽管…但是 dung duoc =================
  check("N18a du lieu: rule moi (还是/但是/可是/却 deu duoc), Q1 + Q5 dap an dung chua '所以' (SUA v204 V204-6: xoay dap an — so noi dung, khong so vi tri a)", ev("ZH_GRAMMAR[24].rule").indexOf("đều được") >= 0 && ev("ZH_GRAMMAR[24].rule").indexOf("但是") >= 0 && ev("ZH_GRAMMAR[24].quiz[0].o[ZH_GRAMMAR[24].quiz[0].a]").indexOf("所以") >= 0 && ev("ZH_GRAMMAR[24].quiz[4].o[ZH_GRAMMAR[24].quiz[4].a]").indexOf("所以") >= 0, JSON.stringify(ev("ZH_GRAMMAR[24].quiz[0]")) + " / " + JSON.stringify(ev("ZH_GRAMMAR[24].quiz[4]")));
  ev("openLesson({type:'zhGram', idx:24})"); await sleep(80);
  check("N18b man ly thuyet hien rule moi, khong con lenh cam 'khong di voi 但是'", appText().indexOf("还是 (vẫn làm), 但是 / 可 là (nhưng)") >= 0 || (appText().indexOf("还是") >= 0 && appText().indexOf("但是 / 可是") >= 0 && appText().indexOf("đều được") >= 0) && appText().indexOf("không đi với 但是") < 0, appText().slice(0, 200));
  const gs = q("#zhGramStart");
  check("N18c man ly thuyet co nut 'Vào luyện tập'", !!gs);
  if (gs) { gs.click(); await sleep(80); }
  async function zhAnswer(optText) {
    const ok = clickBtnByText(app, optText);
    if (!ok) return "NO_BTN:" + optText;
    await sleep(60);
    const why = q(".why.show") || q(".why");
    return why ? norm(why.textContent) : "NO_WHY";
  }
  async function zhNext() { const nx = q("#zhQuizNext"); if (nx) { nx.click(); await sleep(80); return true; } return false; }
  const w18q1 = await zhAnswer("尽管下雨，所以他来了。");
  check("N18d Q1 'Câu nào SAI?': bam 所以 -> Đúng rồi! (但是/可是 van dung)", typeof w18q1 === "string" && w18q1.indexOf("Đúng rồi!") >= 0 && w18q1.indexOf("đều được") >= 0, w18q1);
  await zhNext();
  const w18q2 = await zhAnswer("还是");
  check("N18e Q2 dien 还是 -> Đúng rồi!", typeof w18q2 === "string" && w18q2.indexOf("Đúng rồi!") >= 0, w18q2);
  await zhNext();
  const w18q3 = await zhAnswer("尽管路很远，我们还是走到了山顶。");
  check("N18f Q3 dich 'vẫn' -> 还是 -> Đúng rồi!", typeof w18q3 === "string" && w18q3.indexOf("Đúng rồi!") >= 0, w18q3);
  await zhNext();
  const w18q4 = await zhAnswer("Dù… (trang trọng hơn)");
  check("N18g Q4 nghia 尽管 -> Đúng rồi!", typeof w18q4 === "string" && w18q4.indexOf("Đúng rồi!") >= 0, w18q4);
  await zhNext();
  const w18q5 = await zhAnswer("尽管大家都反对，所以他决定试一试。");
  check("N18h Q5 'Câu nào SAI?': bam 所以 -> Đúng rồi! (khong phat nguoi dung vi 但是 nua)", typeof w18q5 === "string" && w18q5.indexOf("Đúng rồi!") >= 0 && w18q5.indexOf("đều được") >= 0, w18q5);

  // ================= N19 — TC Although =================
  check("N19a du lieu TC_GRAMMAR[5].quiz[2]: cau moi '___ it rained', a=0 (Although)", ev("TC_GRAMMAR[5].quiz[2].a") === 0 && ev("TC_GRAMMAR[5].quiz[2].q").indexOf("___ it rained") === 0 && ev("TC_GRAMMAR[5].quiz[2].o[0]") === "Although", JSON.stringify(ev("TC_GRAMMAR[5].quiz[2]")));
  await switchTrack("tc"); await openTab("roadmap");
  check("N19b mo duoc bai ngu phap TC g5 (cau ___ it rained)", await openTcTpStep("tc", "g5", "___ it rained"), appText().slice(0, 120));
  const w19 = await answerTcTp("tc", "we went to work", "Although");
  check("N19c bam 'Although' -> Đúng + why nhuong bo", typeof w19 === "string" && w19.indexOf("✓ Đúng") === 0 && w19.indexOf("nhượng bộ") >= 0, w19);

  // ================= N20/N21/N52 — bo 'bat hoi' sai o /dʒ/ /tʃ/ /θ/ =================
  check("N20a du lieu tc[9] message: symVi moi (nhu /tʃ/ nhung rung day thanh; khong bat hoi)", ev("PRON_DIAG_SETS.tc[9].symVi") === "âm /dʒ/ — như /tʃ/ nhưng rung dây thanh; chặn hơi rồi xát ra, không bật hơi", ev("PRON_DIAG_SETS.tc[9].symVi"));
  check("N21a du lieu en[9] watch: symVi moi (chan hoi nhu /t/ roi xat ra nhu /ʃ/)", ev("PRON_DIAG_SETS.en[9].symVi") === "âm /tʃ/ — chặn hơi như /t/ rồi xát ra như /ʃ/; môi hơi chu", ev("PRON_DIAG_SETS.en[9].symVi"));
  check("N52a du lieu en[0] think + tc[0] three: symVi moi (dau luoi dat giua hai ham rang)", ev("PRON_DIAG_SETS.en[0].symVi") === "âm /θ/ — đầu lưỡi đặt giữa hai hàm răng, thò ra một chút, thổi hơi qua" && ev("PRON_DIAG_SETS.tc[0].symVi") === "âm /θ/ — đầu lưỡi đặt giữa hai hàm răng, thò ra một chút, thổi hơi qua", ev("PRON_DIAG_SETS.en[0].symVi"));
  check("N52b guard: /ð/ (this/that) khong doi — van 'dau luoi cham rang, rung day thanh'", ev("PRON_DIAG_SETS.en[1].symVi") === "âm /ð/ — đầu lưỡi chạm răng, rung dây thanh" && ev("PRON_DIAG_SETS.tc[1].symVi") === "âm /ð/ — đầu lưỡi chạm răng, rung dây thanh");
  // Chay chan doan EN that: chi think + watch doc sai -> ket qua hien symVi moi.
  const enTx = ["xyz", "this", "she", "measure", "sheep", "ship", "cats", "dogs", "sing", "xyz", "book", "cat"];
  const rEn = await runDiag("en", enTx);
  check("N20b/21b/52c chay xong chan doan EN (12 mau)", rEn === "ok", rEn);
  const enRes = appText();
  check("N52d ket qua EN: am yeu /θ/ hien mo ta moi (dau luoi dat giua hai ham rang)", enRes.indexOf("đầu lưỡi đặt giữa hai hàm răng") >= 0, enRes.slice(0, 300));
  check("N21c ket qua EN: am yeu /tʃ/ hien mo ta moi (chặn hơi như /t/ rồi xát ra như /ʃ/)", enRes.indexOf("chặn hơi như /t/ rồi xát ra như /ʃ/") >= 0, enRes.slice(0, 300));
  check("N52e ket qua EN khong con chu 'bật hơi' hay 'chạm răng cửa trên'", enRes.indexOf("bật hơi") < 0 && enRes.indexOf("chạm răng cửa trên") < 0, enRes.slice(0, 300));
  // Man chi tiet am tiet that (mo bang sylOpen — cung ham nut chip goi): nhan vung mieng /θ/ = Rang tren.
  ev("sylOpen('en', {word:'think', ipa:'/θɪŋk/', sym:'θ'})"); await sleep(80);
  check("N14c man sylDetail think that: nhan 'Nhìn vào: Răng trên' + tach am tiet θɪŋk /* SUA 12/12 v297: B doi nhan so do mieng 'Chỗ cần chú ý:' -> 'Nhìn vào:' ('chú ý' trong danh sach cam viet doi thuong); vung mieng van 'Răng trên', tach am tiet giu nguyen */", appText().indexOf("Nhìn vào: Răng trên") >= 0 && appText().indexOf("θɪŋk") >= 0, appText().slice(0, 200));
  // Chay chan doan TC that: chi three + message doc sai.
  const tcTx = ["xyz", "though", "schedule", "decision", "leave", "ticket", "minutes", "terms", "booking", "xyz", "fulfill", "plan", "channel", "available", "report", "welcome", "service", "place", "focus", "client"];
  const rTc = await runDiag("tc", tcTx);
  check("N20c/52f chay xong chan doan TC (20 mau)", rTc === "ok", rTc);
  const tcRes = appText();
  check("N20d ket qua TC: am yeu /dʒ/ hien mo ta moi (như /tʃ/ nhưng rung dây thanh; không bật hơi)", tcRes.indexOf("như /tʃ/ nhưng rung dây thanh") >= 0 && tcRes.indexOf("không bật hơi") >= 0, tcRes.slice(0, 300));
  check("N52g ket qua TC: am yeu /θ/ hien mo ta moi; khong con 'bật hơi nhẹ' / 'chạm răng cửa trên'", tcRes.indexOf("đầu lưỡi đặt giữa hai hàm răng") >= 0 && tcRes.indexOf("bật hơi nhẹ") < 0 && tcRes.indexOf("chạm răng cửa trên") < 0, tcRes.slice(0, 300));
  // Chay chan doan ZH that (toan dung): ket qua liet ke du 12 mau, #12 giu dung 'bù huì · đọc bú huì'.
  const zhTx = ["妈", "麻", "马", "骂", "吗", "知", "吃", "师", "绿", "人", "你好", "不会"];
  const rZh = await runDiag("zh", zhTx);
  check("N9f chay xong chan doan ZH (12 mau)", rZh === "ok", rZh);
  const zhRes = appText();
  check("N9g ket qua ZH: mau #12 hien 'bù huì · đọc bú huì' (chan doan dung, giu nguyen)", zhRes.indexOf("bù huì · đọc bú huì") >= 0 && zhRes.indexOf("不会") >= 0, zhRes.slice(0, 300));

  console.log("TONG V168 SOI LAN 4 NANG: " + pass + " PASS, " + fail + " FAIL / " + (pass + fail));
  process.exit(fail ? 1 : 0);
})();