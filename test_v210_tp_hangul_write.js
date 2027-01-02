/* v210: Tap viet chu Hangul (TP) — mau ZH (ZH_STROKES + bai zhStroke).
   Du lieu: TP_STROKES 47 muc (40 chu cai + 7 am tiet mau), thu tu net theo
   giao trinh Sejong Korean 1 (net gap tinh 1 net); TP_WRITE_VIDEOS 30/65 muc
   (SUA 24/11 v248: video nhom co chapter YouTube + start/end, da kiem chung — khong bia link).
   Bai hoc: tpStroke 3 dang order (tap theo thu tu) / fill (dien net con
   thieu) / free (viet tu tri nho); canvas + mau mo + tu danh dau SRS
   (tpHard step "tpStroke"). The Luyen tap TP + nut Tap viet o bai Hangul.
   Kiem: D1 shape + so luong; D2 so net theo bang Sejong; D3 phu du
   TP_HANGUL + RR khop; D4 helper; D5 render 3 dang + luong so mau + SRS;
   D6 the Luyen tap; D7 nut bai Hangul; D8 So loi sai TP; D9 cache v210 +
   khong chuoi cam; D10 ZH + luong chang TP nguyen ven.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v210_tp_hangul_write.js
   tai ~/workspace/ielts-rebuild/ */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
const BACKUP = "/home/hatch/workspace/ielts-rebuild/backup-v210-pre"; /* live v209 */

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }
function makeFakeIDB() {
  const stores = {};
  function req(result) { const r = { result, onsuccess: null, onerror: null }; setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; }
  return { open: () => { const r = req({ objectStoreNames: [], transaction: () => ({ objectStore: (n) => ({ getAll: () => req(stores[n] || []), put: (v) => { stores[n] = stores[n] || []; stores[n].push(v); return req(undefined); }, delete: (k) => { stores[n] = (stores[n] || []).filter(x => x.id !== k); return req(undefined); } }) }) }); setTimeout(() => r.onupgradeneeded && r.onupgradeneeded({ target: r }), 0); setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; } };
}
function loadWindow(cjsPath, cnPath, htmlPath) {
  const htmlSrc = fs.readFileSync(htmlPath, "utf8");
  const dom = new JSDOM(htmlSrc, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.indexedDB = makeFakeIDB();
  w.URL.createObjectURL = () => "blob:fake"; w.URL.revokeObjectURL = () => {};
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } };
  w.speechSynthesis = { speak: () => {}, cancel: () => {}, getVoices: () => [] };
  w.fetch = () => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({}) });
  const inlines = [...htmlSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const g71 = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"].map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
  let evalErr = "";
  try {
    w.eval(fs.readFileSync(path.join(BASE, "ielts-rebuild", "config.js"), "utf8") + "\n" +
      fs.readFileSync(cjsPath, "utf8") + "\n" + fs.readFileSync(cnPath, "utf8") + "\n" + inlines + "\n" + g71 +
      "\n;window.__C = CONTENT;");
  } catch (e) { evalErr = e.message; }
  w.__evalErr = evalErr;
  return w;
}
function sliceVar(src, name) {
  const i = src.indexOf("var " + name + " = [");
  if (i < 0) return "";
  return src.slice(i, src.indexOf("\n];", i) + 3);
}

const wNew = loadWindow(path.join(DIR, "content.js"), path.join(DIR, "content-new.js"), path.join(DIR, "index.html"));
check("nap khong loi (nhap v210)", !wNew.__evalErr, wNew.__evalErr);
const T = wNew.eval("TP_STROKES"), H = wNew.eval("TP_HANGUL");
const cnSrc = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
const cnBak = fs.readFileSync(path.join(BACKUP, "content-new.js"), "utf8");

/* D1: shape + so luong. */
check("D1a TP_STROKES 65 muc (40 chu cai + 7 am tiet mau + 18 am tiet batchim) (SUA v214: 47 -> 65)", Array.isArray(T) && T.length === 65, "n=" + (T && T.length));
check("D1b moi muc du 9 truong han/py/vi/nm/src/note/st/d/g + st.length===d.length", Array.isArray(T) && T.every(e => ["han", "py", "vi", "nm", "src", "note", "st", "d", "g"].every(f => f in e) && Array.isArray(e.st) && Array.isArray(e.d) && e.st.length === e.d.length && e.st.length >= 1), "");
check("D1c nhom: Phu am co ban 14, Phu am cang 5, Nguyen am co ban 10, Nguyen am doi 11, Am tiet mau 7, 9 nhom Batchim x 2 (SUA v214: +18 am tiet batchim)", (() => {
  const c = {};
  T.forEach(e => { c[e.g] = (c[e.g] || 0) + 1; });
  return c["Phụ âm cơ bản"] === 14 && c["Phụ âm căng"] === 5 && c["Nguyên âm cơ bản"] === 10 && c["Nguyên âm đôi"] === 11 && c["Âm tiết mẫu"] === 7
    && ["Batchim ㄱ", "Batchim ㄴ", "Batchim ㄷ", "Batchim ㄹ", "Batchim ㅁ", "Batchim ㅂ", "Batchim ㅇ", "Batchim đôi (đọc âm đầu)", "Batchim đôi (đọc âm sau)"].every(g => c[g] === 2);
})(), JSON.stringify(T.reduce((a, e) => { a[e.g] = (a[e.g] || 0) + 1; return a; }, {})));
check("D1d khong trung han; path SVG chi M/L/Q + so; TP_WRITE_VIDEOS 49 muc: 32 {id,start,end} (30 moc chapter + 2 video rieng FIX-4 v334: 밖/읊) + 17 ID tran (SUA 24/11 v248: video nhom co chapter, khong bia ID; SUA 29/11 v268 V21: 15 muc video ca bai khong seg; SUA 26/12 v320 GĐ4-C: +2 am tiet 국/잎; SUA 01/01 v334 audit de-thi-that: +2 am tiet 밖/읊)", (() => {
  const seen = {};
  if (T.some(e => seen[e.han]++)) return false;
  if (!T.every(e => e.d.every(p => /^[MLQ][\d\.,\sLQ-]+$/.test(p)))) return false;
  const v = wNew.eval("TP_WRITE_VIDEOS");
  return v && typeof v === "object" && Object.keys(v).length === 49 && Object.values(v).filter(x => typeof x === "object").length === 32 && Object.values(v).filter(x => typeof x === "string").length === 17 && Object.values(v).every(x => (typeof x === "string" && /^[A-Za-z0-9_-]{11}$/.test(x)) || (x && /^[A-Za-z0-9_-]{11}$/.test(x.id) && typeof x.start === "number" && typeof x.end === "number" && x.end > x.start));
})(), "");

/* D2: so net theo bang Sejong Korean 1 (toggle9 + teuida) + 18 am tiet batchim
   (SUA v214: so net lay tu d.length thuc te tren nhap — sinh bang bien doi affine
   tu chu don, probe v214 (f) F3-11 da kiem hinh hoc: 박 7, 밖 8, 값 9, 읊 9, 눈 4). */
const EXP = { "ㄱ": 1, "ㄴ": 1, "ㄷ": 2, "ㄹ": 3, "ㅁ": 3, "ㅂ": 4, "ㅅ": 2, "ㅇ": 1, "ㅈ": 2, "ㅊ": 3, "ㅋ": 2, "ㅌ": 3, "ㅍ": 4, "ㅎ": 3, "ㄲ": 2, "ㄸ": 4, "ㅃ": 8, "ㅆ": 4, "ㅉ": 4, "ㅏ": 2, "ㅑ": 3, "ㅓ": 2, "ㅕ": 3, "ㅗ": 2, "ㅛ": 3, "ㅜ": 2, "ㅠ": 3, "ㅡ": 1, "ㅣ": 1, "ㅐ": 3, "ㅒ": 4, "ㅔ": 3, "ㅖ": 4, "ㅘ": 4, "ㅙ": 5, "ㅚ": 3, "ㅝ": 4, "ㅞ": 5, "ㅟ": 3, "ㅢ": 2, "가": 3, "어": 3, "한": 6, "학": 6, "국": 4, "말": 8, "집": 7, "박": 7, "밖": 8, "눈": 4, "산": 5, "꽃": 7, "옷": 5, "물": 8, "달": 7, "밤": 9, "봄": 9, "밥": 10, "잎": 6, "방": 7, "강": 4, "값": 9, "읽": 6, "삶": 10, "읊": 9 };
check("D2 so net tung muc khop bang Sejong (40 chu cai + 7 am tiet + 18 am tiet batchim) (SUA v214)", (() => {
  if (!Array.isArray(T) || T.length !== 65) return false;
  return T.every(e => EXP[e.han] !== undefined && e.d.length === EXP[e.han]);
})(), "sai: " + T.filter(e => EXP[e.han] !== e.d.length).map(e => e.han + ":" + e.d.length + "!=" + EXP[e.han]).join(","));

/* D3: phu du TP_HANGUL + RR khop + nhom khop. */
check("D3a phu du 40 chu cai don cua TP_HANGUL (co ca ㅣ)", (() => {
  const letters = new Set();
  H.forEach(g => g.items.forEach(it => { if (it.k.length === 1) letters.add(it.k); }));
  if (letters.size !== 40) return false;
  return [...letters].every(k => T.some(e => e.han === k));
})(), "");
check("D3b py (RR) tung chu cai khop TP_HANGUL r; nhom g khop nhom TP_HANGUL", (() => {
  const byHan = {};
  T.forEach(e => { byHan[e.han] = e; });
  let ok = true;
  H.forEach(g => g.items.forEach(it => {
    if (it.k.length !== 1) return;
    const e = byHan[it.k];
    if (!e || e.py !== it.r) { ok = false; return; }
    const gm = { "Nguyên âm cơ bản": "Nguyên âm cơ bản", "Nguyên âm đôi (có y, có w)": "Nguyên âm đôi", "Phụ âm cơ bản": "Phụ âm cơ bản", "Phụ âm căng": "Phụ âm căng" }[g.title];
    if (gm && e.g !== gm) ok = false;
  }));
  return ok;
})(), "");
check("D3c am tiet mau: thu tu net = phu am dau + nguyen am + phu am cuoi; 한 6 net (ㅎ3+ㅏ2+ㄴ1)", (() => {
  const han = T.find(e => e.han === "한");
  return han && han.d.length === 6 && han.st[0] === "ngang ngắn" && han.st[3] === "sổ" && han.st[5] === "sổ gập sang phải";
})(), "");

/* D4: helper. */
check("D4a tpStrokeByHan tim dung + tra null khi khong co; tpStrokeStart doc M", (() => {
  return wNew.eval("tpStrokeByHan('ㄱ') && tpStrokeByHan('ㄱ').py") === "g/k" &&
    wNew.eval("tpStrokeByHan('한') && tpStrokeByHan('한').d.length") === 6 &&
    wNew.eval("tpStrokeByHan('zzz')") === null &&
    JSON.stringify(wNew.eval("tpStrokeStart('M20,28 L80,28')")) === JSON.stringify({ x: 20, y: 28 });
})(), "");
check("D4b tpStrokeOrderSVG: du N path, badge so o net hien tai, net an hien mo", (() => {
  const svg = wNew.eval("tpStrokeOrderSVG(tpStrokeByHan('ㅂ'), {shown:2, cur:1})");
  const nPath = (svg.match(/<path /g) || []).length;
  return nPath === 4 && svg.includes(">2<") && svg.includes('opacity="0.12"') && svg.includes('viewBox="0 0 100 100"');
})(), "");
check("D4c tpWriteVideoId tra ID video nhom cho chu co video + null cho chu chua co (SUA 24/11 v248; SUA 29/11 v268 V21: ㅢ da co video ca bai nen doi chu chua co sang 어); tpWriteVideoSeg tra moc chapter; tpHangulStrokeHan: chu don -> chinh no, 'ㄱ + ㅏ = 가' -> 가, nhom 받침 -> null", (() => {
  return wNew.eval("tpWriteVideoId('ㄱ')") === "-7RaanNNcJE" &&
    wNew.eval("tpWriteVideoId('어')") === null &&
    JSON.stringify(wNew.eval("tpWriteVideoSeg('ㄱ')")) === JSON.stringify({ start: 12, end: 22 }) &&
    wNew.eval("tpWriteVideoSeg('어')") === null &&
    wNew.eval("tpHangulStrokeHan({k:'ㅏ'})") === "ㅏ" &&
    wNew.eval("tpHangulStrokeHan({k:'ㄱ + ㅏ = 가'})") === "가" &&
    wNew.eval("tpHangulStrokeHan({k:'ㅎ + ㅏ + ㄱ = 학'})") === "학" &&
    wNew.eval("tpHangulStrokeHan({k:'받침 ㄱ/ㄲ/ㅋ'})") === null;
})(), "");

/* D5: render 3 dang + luong so mau + SRS. */
function appHTML() { return wNew.document.getElementById("app").innerHTML; }
check("D5a order mode (ㄱ): tieu de + danh sach net + SVG + canvas + 3 nut dang + nut Net tiep theo", (() => {
  try {
    wNew.eval("curLesson={type:'tpStroke', han:'ㄱ'}; renderTpStroke(document.getElementById('app'), curLesson);");
    const h = appHTML();
    return h.includes("Viết chữ: ㄱ") && h.includes("Nét 1: ngang gập xuống") && h.includes("<svg") && h.includes('id="tpWriteCanvas"') &&
      h.includes("Tập theo thứ tự") && h.includes("Điền nét còn thiếu") && h.includes("Viết từ trí nhớ") && h.includes('id="tpOrderNext"');
  } catch (e) { return false; }
})());
check("D5b nut Net tiep theo tang so net hien; nut Hien het hien du", (() => {
  try {
    wNew.eval("curLesson={type:'tpStroke', han:'ㄹ'}; renderTpStroke(document.getElementById('app'), curLesson);");
    const n1 = (appHTML().match(/<path /g) || []).length;
    wNew.document.getElementById("tpOrderNext").click();
    const h2 = appHTML();
    const n2 = (h2.match(/<path /g) || []).length;
    wNew.document.getElementById("tpOrderAll").click();
    const h3 = appHTML();
    return n1 === 3 && n2 === 3 && h3.includes("Nét 3: sổ gập sang phải") && h3.includes("(3/3)");
  } catch (e) { return false; }
})());
check("D5c fill mode (ㅂ): an net cuoi, noi ro net con thieu la net 4", (() => {
  try {
    wNew.eval("curLesson={type:'tpStroke', han:'ㅂ', tpMode:'fill'}; renderTpStroke(document.getElementById('app'), curLesson);");
    const h = appHTML();
    return h.includes("Điền nét còn thiếu") && h.includes("nét số 4: ngang") && h.includes('opacity="0.12"');
  } catch (e) { return false; }
})());
check("D5d free mode (ㅏ): khong hien chu lon, chi hien py + tong so net; co nut So voi mau", (() => {
  try {
    wNew.eval("curLesson={type:'tpStroke', han:'ㅏ', tpMode:'free'}; renderTpStroke(document.getElementById('app'), curLesson);");
    const h = appHTML();
    return h.includes("Viết chữ từ trí nhớ") && h.includes("Tổng số nét: 2") && !h.includes('style="font-size:34px"') && h.includes('id="tpCompareBtn"');
  } catch (e) { return false; }
})());
check("D5e so mau: chua ve -> nhac viet truoc; da ve -> hien nut Nho roi / Chua nho", (() => {
  try {
    wNew.eval("curLesson={type:'tpStroke', han:'ㅏ', tpMode:'free'}; renderTpStroke(document.getElementById('app'), curLesson);");
    wNew.document.getElementById("tpCompareBtn").click();
    const msg = appHTML().includes("Viết vào khung trước đã");
    wNew.eval("curLesson.writeStrokes=[[{x:10,y:10},{x:90,y:90}]]; renderTpStroke(document.getElementById('app'), curLesson);");
    wNew.document.getElementById("tpCompareBtn").click();
    const h = appHTML();
    return msg && h.includes('id="tpRememberedBtn"') && h.includes('id="tpForgotBtn"') && h.includes("So với mẫu");
  } catch (e) { return false; }
})());
check("D5f 'Chưa nhớ, ôn lại' tao tpHard entry step tpStroke, q doc duoc, ans la chu, why co thu tu net", (() => {
  try {
    wNew.eval("state.tpHard=[]; curLesson={type:'tpStroke', han:'ㄱ', tpMode:'free', compared:true, writeStrokes:[[{x:10,y:10},{x:90,y:90}]]}; renderTpStroke(document.getElementById('app'), curLesson);");
    wNew.document.getElementById("tpForgotBtn").click();
    const hs = wNew.eval("state.tpHard");
    return Array.isArray(hs) && hs.length === 1 && hs[0].step === "tpStroke" && hs[0].q === "Viết chữ ㄱ (g/k)" && hs[0].ans === "ㄱ" && hs[0].why.includes("ngang gập xuống") && hs[0].fails === 1 && !!hs[0].due;
  } catch (e) { return false; }
})(), JSON.stringify(wNew.eval("state.tpHard")));
check("D5g nut Chữ trước/sau chuyen chu lien ke trong danh sach 47 muc", (() => {
  try {
    wNew.eval("curLesson={type:'tpStroke', han:'ㄱ'}; renderTpStroke(document.getElementById('app'), curLesson);");
    wNew.document.getElementById("tpStrokeNextChar").click();
    const h = appHTML();
    return h.includes("Viết chữ: ㄴ") && h.includes("Chữ trước: ㄱ");
  } catch (e) { return false; }
})());

/* D6: the Luyen tap TP. */
check("D6 the Viet chu Hangul o tab Luyen tap TP: du 65 nut, bam nut mo dung bai (SUA v214: 47 -> 65)", (() => {
  try {
    wNew.eval("state.track='tp'; viewPracticeTp(document.getElementById('app'));");
    /* SUA 13/12 v300 N4: the Viet chu Hangul #tpStrokeCard o cum G3 bi park — mo cum truoc roi moi tim the. */
    (function () { var c = wNew.document.querySelector('#app details.g1-cluster[data-g6="G3"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new wNew.Event("toggle")); } })();
    const card = wNew.document.getElementById("tpStrokeCard");
    if (!card) return false;
    const btns = card.querySelectorAll("[data-tpstroke-list]");
    if (btns.length !== 65) return false;
    btns[0].click();
    return appHTML().includes("Viết chữ: ㄱ");
  } catch (e) { return false; }
})());

/* D7: nut Tap viet o bai Hangul chặng 1. */
check("D7 bai Hangul h0 (10 nguyen am co ban): du 10 nut Tap viet; bam nut mo dung bai", (() => {
  try {
    wNew.eval("tpOpenStep('h0','practice');");
    const btns = wNew.document.querySelectorAll(".tpwrite");
    if (btns.length !== 10) return false;
    btns[0].click();
    return appHTML().includes("Viết chữ: ㅏ");
  } catch (e) { return false; }
})());
check("D7b bai Hangul h4 (ghep am tiet): chi 2 nut Tap viet (가, 학), khong nut o muc 받침", (() => {
  try {
    wNew.eval("tpOpenStep('h4','practice');");
    const btns = wNew.document.querySelectorAll(".tpwrite");
    return btns.length === 2 && [...btns].every(b => b.dataset.han === "가" || b.dataset.han === "학");
  } catch (e) { return false; }
})());

/* D8: So loi sai TP. */
check("D8 muc viet chu trong So loi sai TP co nut 'Ôn lại chữ' mo thang bai", (() => {
  try {
    wNew.eval("state.tpHard=[{step:'tpStroke', q:'Viết chữ ㄱ (g/k)', ans:'ㄱ', why:'Thứ tự nét: ngang gập xuống (tổng 1 nét).', level:0, streak:0, fails:1, due:'2026-11-17'}]; state.track='tp'; viewReviewTp(document.getElementById('app'));");
    const btn = wNew.document.querySelector('[data-tpretry="tpStroke"]');
    if (!btn || btn.textContent.indexOf("Ôn lại chữ: ㄱ") < 0) return false;
    btn.click();
    return appHTML().includes("Viết chữ: ㄱ");
  } catch (e) { return false; }
})());

/* D9: cache + khong chuoi cam. */
check("SUA 27/12 v321: cache v333->v334 do dang bump sau v320 (sw.js dong bo live v334); D9a sw.js cache v359 (SUA 29/11 v268: v267->v268); SUA 11/12 v294: cache v293->v294; SUA 30/12 v328 (P1): v340->v341 theo sw.js hien tai (v349 tu v335, khong phai do v336); SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", fs.readFileSync(path.join(DIR, "sw.js"), "utf8").includes("ielts-cache-v359"));
check("D9b khong co chuoi cam trong index.html + content-new.js", !/Wav2Vec2/i.test(fs.readFileSync(path.join(DIR, "index.html"), "utf8")) && !/Wav2Vec2/i.test(cnSrc));

/* D10: ZH + luong chang TP nguyen ven. */
/* SUA 22/11 v232: chuan hoa st/d cua 5 muc sua theo GF (午/再/车/市/打) trong lat cat ZH_STROKES truoc khi so — noi dung moi da kiem o probe v232. */
/* SUA 25/12 v318 GA-fix: +4 muc sua st/d theo GF 0023-2020 (子/小/今/好) — do bang probe_v210.js: 子 st[0] 横->横撇, 小 st[1] 点->撇, 今 st[2..3] 横/竖->点/横折 + d doi, 好 st[3] 横->横撇; noi dung moi da kiem o probe v232 F1 (doi chieu field-level). */
const normV232Stroke = (s) => s.split("\n").map(L => {
  if (/^\s*\{ han: "好",/.test(L)) return L.replace(/vi: "[^"]*"/, 'vi: "tốt; khỏe"').replace(/st: \[[^\]]*\]/, "st: []").replace(/d: \[[^\]]*\]/, "d: []"); /* SUA 06/12 v285: chuan hoa vi 好 ve dang cu ("tốt; hay; rất; lắm (trước tính từ)" la noi dung moi v285, da pin o test_v232 F1); SUA 25/12 v318 GA-fix: + blank st/d 好 (st[3] 横->横撇 theo GF 0023-2020) */
  if (!/^\s*\{ han: "(午|再|车|市|打|子|小|今)",/.test(L)) return L; /* SUA 25/12 v318 GA-fix: + 子/小/今 (GF 0023-2020) */
  return L.replace(/st: \[[^\]]*\]/, "st: []").replace(/d: \[[^\]]*\]/, "d: []");
}).join("\n");
check("D10a ZH_STROKES van 30 chu, giong het backup ngoai 5 muc sua st/d theo GF o v232 + 4 muc sua st/d theo GF 0023-2020 o v318 (子/小/今/好) + vi 好 sua o v285 (khong dong vao ZH); SUA 06/12 v285: chuan hoa vi 好 ve “tốt; khỏe” khi so; SUA 25/12 v318 GA-fix: + blank st/d 子/小/今/好 — do bang probe_v210.js (4 dong doi duy nhat trong lat cat 30 chu)", normV232Stroke(sliceVar(cnSrc, "ZH_STROKES")) === normV232Stroke(sliceVar(cnBak, "ZH_STROKES")), "");
check("SUA 31/12 v332: tong buoc TP 1112->1114, lens 14,155->14,157 do +2 bai ngu phap moi A13 (g325/g326 vao chang 1); SUA 29/12 v324: tong buoc TP 1033->1112, lens 14,154,138,50,145,174,174,184->14,155,138,50,146,174,212,223 do +79 bo NIKL moi vao lo trinh; SUA 27/12 v321: tong buoc TP 1002->1033 do 31 bo NIKL vao lo trinh; SUA 21/12 v311 run13-fix: ch1 152->153, tong 980->981; SUA 22/12 W1-A: 981->1001 (bo v428 vao chang 1, L-08 GĐ2); D10b TP_STAGES luong chang v268: tong 1001 buoc (13/153/138/50/139/168/165/175); SUA 19/12 v308: 880->980 (ch1 +8, ch2 +6, ch4 +34, ch5 +52) (SUA 29/11 v268 L16: phan bo lai van hoa) (SUA 29/11 v266 W6: +12 van hoa; SUA 27/11 v263: 540 -> 817 do +277 buoc ngu phap g28-g304 vao luong chang; khong con giong backup-v210-pre nua)", (() => { const st = wNew.eval("TP_STAGES"); if (!Array.isArray(st)) return false; return st.map(s => (s.steps || []).length).join(",") === "14,157,138,50,146,174,212,223"; })(), "");
check("D10c bai zhStroke cu van render duoc (chữ 人)", (() => {
  try {
    wNew.eval("curLesson={type:'zhStroke', han:'人'}; renderZhStroke(document.getElementById('app'), curLesson);");
    const h = appHTML();
    return h.includes("Viết chữ: 人") && h.includes('id="zhWriteCanvas"');
  } catch (e) { return false; }
})());

console.log("TOTAL " + total + " FAIL " + fails);
process.exit(fails ? 1 : 0);