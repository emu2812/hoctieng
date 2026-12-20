/* Test NHAN+CONG dot 18 (31/10/2026) — CHI BAN NHAP, KHONG day.
   Pham vi: nhan dong TOEIC/TOPIK, footer HSK, cau cong track Anh, cau chu video,
   mau so lich su thi thu TOEIC/TOPIK, va ke ho vocabSkipCard.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_labels18_vocab_gate.js
   KHONG chay full suite (dieu phoi vien chay cuoi dot). */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const DIR = BASE + "/ielts-rebuild";
const htmlSrc = fs.readFileSync(DIR + "/index.html", "utf8");
const contentNewSrc = fs.readFileSync(DIR + "/content-new.js", "utf8");
const configSrc = fs.readFileSync(BASE + "/english-web-standalone/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/english-web-standalone/content.js", "utf8");
const inlines = [];
{ const re = /<script>([\s\S]*?)<\/script>/g; let mm; while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]); }
let pass = 0, fail = 0;
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS: " + name); }
  else { fail++; console.log("FAIL: " + name + (extra !== undefined ? " :: " + extra : "")); }
}
const BANNED = ["VJsg658r_rw", "lOQZo57VCtg", "UKAd3wGYY1Q", "ju7JtM8Kugc", "quIMChzYwWY", "UGs850ewUdk", "fw3GO01-YMA"];
check("ID video cam = 0 ca 2 file", !BANNED.some(id => htmlSrc.includes(id) || contentNewSrc.includes(id)));
check("Khong con '8 bo' / '6 tram' ghi cung", !htmlSrc.includes("(8 bộ)") && !htmlSrc.includes("(6 trạm)"));
check("Khong con 'cho phan he'", !htmlSrc.includes("chờ phân hệ"));
check("Khong con '80% chuong truoc'", !htmlSrc.includes("80% chương trước"));
check("Khong con 'chi video da kiem chung tu kenh chinh thuc'", !htmlSrc.includes("chỉ video đã kiểm chứng từ kênh chính thức"));
check("Khong con mau so /10 o lich su thi thu", !htmlSrc.includes("m.l + '/10") && !htmlSrc.includes("m.r + '/10"));
check("Co cau cong moi o dau Ban do EN (SUA v106: rut thanh 1 dong ngan, khong con cau cu '80% bước tính cổng của chính chương đó' lap o tung chuong)", htmlSrc.includes("Bài kiểm tra cuối chương mở khi bạn học xong 80% số bước của chương đó.") && !htmlSrc.includes("80% bước tính cổng của chính chương đó"));
check("Co cau video moi theo tieu chi 28/10", htmlSrc.includes("chọn clip dạy rõ nhất, dễ theo nhất cho người Việt"));

function makeFakeIDB() {
  const dbs = {};
  function mkReq() { const r = { result: undefined, error: undefined, onsuccess: null, onerror: null, onupgradeneeded: null }; r._ok = (v) => { r.result = v; setTimeout(() => { if (r.onsuccess) r.onsuccess({ target: r }); }, 0); }; return r; }
  function mkStore(st) { return { getAll() { const r = mkReq(); r._ok(st.records.slice()); return r; }, add(v) { const r = mkReq(); const c = Object.assign({}, v); if (st.autoIncrement && c[st.keyPath] == null) c[st.keyPath] = st.nextId++; st.records.push(c); r._ok(c[st.keyPath]); return r; }, delete(id) { const r = mkReq(); st.records = st.records.filter((x) => x[st.keyPath] !== id); r._ok(undefined); return r; }, clear() { const r = mkReq(); st.records = []; r._ok(undefined); return r; }, openCursor() { const r = mkReq(); let i = 0; const fire = () => { if (i < st.records.length) { const cur = { value: st.records[i], continue: () => { i++; setTimeout(fire, 0); } }; r.result = cur; if (r.onsuccess) r.onsuccess({ target: r }); } else { r.result = null; if (r.onsuccess) r.onsuccess({ target: r }); } }; setTimeout(fire, 0); return r; } }; }
  function mkDB(rec) { return { objectStoreNames: { contains: (n) => !!rec.stores[n] }, createObjectStore(n, opts) { const st = { name: n, keyPath: opts && opts.keyPath, autoIncrement: !!(opts && opts.autoIncrement), records: [], nextId: 1 }; rec.stores[n] = st; return st; }, transaction(names) { return { objectStore: (n) => mkStore(rec.stores[n]) }; }, close() {}, }; }
  return { open(name, version) { const r = mkReq(); setTimeout(() => { let rec = dbs[name]; const isNew = !rec; if (isNew) { rec = { version: version || 1, stores: {} }; dbs[name] = rec; } const db = mkDB(rec); r.result = db; if (isNew && r.onupgradeneeded) r.onupgradeneeded({ target: r }); if (r.onsuccess) r.onsuccess({ target: r }); }, 0); return r; } };
}
function loadWindow(seed) {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify(Object.assign(
    { entrySkipped: true, track: "en", trackChosen: true, xp: 0, progress: {}, cards: {}, hard: {}, pos: {}, skipped: [], vocabSkipped: [], skillDone: {}, chapterTestDone: {}, tcDone: {}, tcHard: [], tcMockTests: [], tpDone: {}, tpHard: [], tpMockTests: [] }, seed || {})));
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  w.indexedDB = makeFakeIDB();
  try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
  w.FaceMesh = class { setOptions() {} onResults() {} send() {} };
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n;window.__CONTENT = CONTENT;");
  try { const g = w.document.querySelector("#landGuest"); if (g) g.click(); const e2 = w.document.querySelector("#landEn"); if (e2) e2.click(); } catch (e) {}
  return { dom, w };
}
function click(w, sel) { const el = w.document.querySelector(sel); if (!el) throw new Error("không thấy " + sel); el.click(); return el; }
function txt(w, sel) { const el = w.document.querySelector(sel); return el ? el.textContent : null; }
const tick = (ms) => new Promise((r) => setTimeout(r, ms || 60));

(async function main() {
  console.log("\n== A: so lieu that + render nhan ==");
  {
    const { w } = loadWindow();
    const tcV = w.eval("TC_VOCAB.length"), tcG = w.eval("TC_GRAMMAR.length");
    const tpV = w.eval("TP_VOCAB.length"), tpG = w.eval("TP_GRAMMAR.length"), tpH = w.eval("TP_HANGUL.length");
    console.log("SO LIEU: TC_VOCAB=" + tcV + " TC_GRAMMAR=" + tcG + " TP_VOCAB=" + tpV + " TP_GRAMMAR=" + tpG + " TP_HANGUL=" + tpH);
    check("TOEIC that: 290 bo / 22 tram (SUA 02/11 dot 14: +3 bo)", tcV === 290 && tcG === 22, tcV + "/" + tcG);
    check("TOPIK that: 319 bo / 28 tram (khong phai 8/6 cu; SUA 02/11 dot 14: +6 bo; SUA 02/11 dot (d1): +57 bo tu vung Cap 5)", tpV === 319 && tpG === 28, tpV + "/" + tpG);
    check("Hangul 5 bai (nhan cu dung, giu nguyen)", tpH === 5, String(tpH));
    check("Ban do Anh 13 chuong (nhan '13 chuong' dung)", w.eval("RB_CHAPTER_MAP.length") === 13);
    w.eval("var __app=document.querySelector('#app'); viewPracticeTc(__app);");
    const tcTxt = txt(w, "#app") || "";
    check("Render Luyen tap TOEIC hien '290 bo' + '22 tram' (dong)", tcTxt.includes("Từ vựng công sở (290 bộ)") && tcTxt.includes("Ngữ pháp trọng tâm (22 trạm)"));
    w.eval("var __app=document.querySelector('#app'); viewPracticeTp(__app);");
    const tpTxt = txt(w, "#app") || "";
    check("Render Luyen tap TOPIK hien '319 bo' + '28 tram' (dong)", tpTxt.includes("Từ vựng đời sống (319 bộ)") && tpTxt.includes("Ngữ pháp trọng tâm (28 trạm)"));
    const zhTxt = w.eval("zhPracticeExamHTML()");
    check("Footer Luyen tap HSK: mock cap 1 du 50 cau (20+20+10 Viet luyen them), khong 'cho phan he' (SUA 01/11 dot noi-dung-giai-tri)",
      zhTxt.includes("Thi thử HSK cấp 1 đã có 50 câu (Nghe 20 + Đọc 20 + Viết luyện thêm 10)") && !zhTxt.includes("chờ phân hệ"), zhTxt.slice(-260));
    const zhMap1 = w.eval("zhChapterTestMapHTML(1)");
    check("Ban do HSK chặng 1: co nut kiem tra, khong 'cho phan he'",
      zhMap1.includes("Kiểm tra cuối chặng 1") && !zhMap1.includes("chờ phân hệ"), zhMap1.slice(0, 200));
    const vidTxt = w.eval("videoSlotHTML('khong-co-key-nay')");
    check("Placeholder video hien cau chu moi, khong 'kenh chinh thuc'",
      vidTxt.includes("chọn clip dạy rõ nhất, dễ theo nhất cho người Việt") && !vidTxt.includes("kênh chính thức"), vidTxt.slice(0, 200));
    // Cau cong 1796 chi render khi chuong chua co buoc; hien tai ca 13 chuong deu co buoc
    // nen kiem chung bang code + source (da check o tren), ghi ro o day:
    const emptyBands = w.eval("RB_CHAPTER_MAP.filter(function(c){return rbChSteps(c.band).length===0;}).length");
    console.log("GHI CHU: so chuong khong co buoc (cau cong 1796 moi render) = " + emptyBands + " — cau cong kiem chung bang source + code chapterTestOpen, khong render truc tiep duoc.");
    check("chapterTestOpen tinh 80% tren CHINH chuong do (band 2,0: 88 buoc cong, can 71)",
      w.eval("rbGateSteps('Band 2,0').length") === 88 && Math.ceil(88 * 0.8) === 71 && w.eval("chapterTestOpen('Band 2,0')") === false);
  }

  console.log("\n== B: lich su thi thu TOEIC/TOPIK — mau so dong ==");
  {
    const { w } = loadWindow();
    w.eval("state.tcMockTests=[{at:Date.now(),l:73,r:81,est:650}]; var __app=document.querySelector('#app'); viewReviewTc(__app);");
    const tcHist = txt(w, "#app") || "";
    check("Lich su TOEIC: 'Nghe 73/100 · Đọc 81/100' (khong phai /10)", tcHist.includes("Nghe 73/100") && tcHist.includes("Đọc 81/100"), tcHist.slice(tcHist.indexOf("Lịch sử"), tcHist.indexOf("Lịch sử") + 160));
    w.eval("state.tpMockTests=[{at:Date.now(),l:20,r:25,est:120,level:'cap 2'},{at:Date.now(),l:40,r:38,est:160,level:'TOPIK II',kind:'II'}]; var __app=document.querySelector('#app'); viewReviewTp(__app);");
    const tpHist = txt(w, "#app") || "";
    check("Lich su TOPIK I: '20/35 · 25/35'; TOPIK II: '40/50 · 38/50'",
      tpHist.includes("Nghe 20/35") && tpHist.includes("Đọc 25/35") && tpHist.includes("Nghe 40/50") && tpHist.includes("Đọc 38/50"),
      tpHist.slice(tpHist.indexOf("Lịch sử"), tpHist.indexOf("Lịch sử") + 260));
  }

  console.log("\n== C1: bo qua HET bo tu -> KHONG tinh cong, the van hen on ==");
  {
    const { w } = loadWindow();
    const stepExpr = "rbChSteps('Band 6,5').filter(function(s){return s.doneKey==='vocabPos:0';})[0]";
    check("Ton tai buoc vocabPos:0 o Band 6,5", !!w.eval(stepExpr));
    w.eval("lessonStart = Date.now(); runWrong = []; runFirstTry = {}; openLesson({type:'vocab', setIdx:0})");
    const xp0 = w.eval("state.xp");
    let guard = 0;
    while (w.eval("state.pos['vocab:0'] || 0") < 20 && w.document.querySelector("#vocabSkipBtn") && guard++ < 30) click(w, "#vocabSkipBtn");
    const pos = w.eval("state.pos['vocab:0']");
    const skipped = w.eval("state.vocabSkipped") || [];
    const allDue = w.eval("[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19].every(function(i){var c=state.cards['s0:'+i]; return c && !!c.due;})");
    const noXpGain = w.eval("state.xp") === xp0;
    const boxes0 = w.eval("[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19].every(function(i){var c=state.cards['s0:'+i]; return c && c.box===0;})");
    const gateFalse = w.eval("rbStepDone(" + stepExpr + ")") === false;
    const appTxt = txt(w, "#app") || "";
    check("Bo qua het 20 the: pos=20", pos === 20, "pos=" + pos);
    check("Ca 20 the vao vocabSkipped", skipped.length === 20 && skipped.indexOf("s0:0") >= 0 && skipped.indexOf("s0:19") >= 0, JSON.stringify(skipped).slice(0, 120));
    check("Ca 20 the deu co due hen on, nac 0, khong XP", allDue === true && boxes0 === true && noXpGain === true, "due=" + allDue + " box0=" + boxes0 + " xp=" + w.eval("state.xp"));
    check("rbStepDone(vocabPos:0) = false (ke ho da bit)", gateFalse === true);
    check("Man ket thuc noi ro 'buoc chua tinh xong'", appTxt.includes("bước chưa tính xong"), appTxt.slice(0, 160));
  }

  console.log("\n== C2: hoc THAT het bo -> tinh cong nhu cu ==");
  {
    const { w } = loadWindow();
    const stepExpr = "rbChSteps('Band 6,5').filter(function(s){return s.doneKey==='vocabPos:0';})[0]";
    w.eval("lessonStart = Date.now(); runWrong = []; runFirstTry = {}; openLesson({type:'vocab', setIdx:0})");
    let ok = true, why = "";
    for (let card = 0; card < 20 && ok; card++) {
      try {
        click(w, "#vocabHeardNext");
        for (let st = 1; st <= 2; st++) {
          const a = w.eval("(function(){var pos=state.pos['vocab:0'] || 0;var c=__CONTENT.vocab[0].cards[pos];return vkStepChoice(__CONTENT.vocab[0], c, __CONTENT.vocab[0].cards, pos, " + st + ").a;})()");
          const btn = w.document.querySelector('[data-vkchoice="' + a + '"]'); if (!btn) throw new Error("không thấy đáp án " + a + " ở thẻ " + card + " bước " + st);
          btn.click(); click(w, "#vocabChoiceNext");
        }
        click(w, "#btnPronounce"); await tick(150);
        w.eval("vocabKnownSimulateGrade(90, 90)"); await tick(60);
        const word = w.eval("__CONTENT.vocab[0].cards[state.pos['vocab:0'] || 0].w");
        const inp = w.document.querySelector("#vocabTypeInp"); if (!inp) throw new Error("không thấy ô gõ ở thẻ " + card);
        inp.value = word; click(w, "#vocabTypeCheck");
        if (w.document.querySelector("#vocabMultiFinish")) click(w, "#vocabMultiFinish");
        const posNow = w.eval("state.pos['vocab:0']");
        if (posNow !== card + 1) { ok = false; why = "thẻ " + card + ": pos=" + posNow + " (muốn " + (card + 1) + ")"; }
      } catch (e) { ok = false; why = "thẻ " + card + ": " + e.message; }
    }
    check("Hoc that het 20 the qua UI (nghe->chon x2->phat am 90/90->go dung)", ok, why);
    const pos = w.eval("state.pos['vocab:0']");
    const skipped = w.eval("state.vocabSkipped") || [];
    const gateTrue = w.eval("rbStepDone(" + stepExpr + ")") === true;
    check("Sau hoc that: pos=20, khong the nao bi bo qua", pos === 20 && skipped.length === 0, "pos=" + pos + " skipped=" + JSON.stringify(skipped));
    check("rbStepDone(vocabPos:0) = true (luong thuong khong vo)", gateTrue === true);
  }

  console.log("\n== D: hoi quy nhan — mo tab Luyen tap / Lo trinh / Ban do khong crash ==");
  {
    const { w } = loadWindow();
    try { w.eval("var __app=document.querySelector('#app'); viewPracticeTc(__app);"); check("Mo Luyen tap TOEIC khong crash", !!(txt(w, "#app") || "").includes("Luyện tập")); } catch (e) { check("Mo Luyen tap TOEIC khong crash", false, e.message); }
    try { w.eval("state.track='tc'; var __app=document.querySelector('#app'); viewRoadmapTc(__app);"); check("Mo Lo trinh TOEIC khong crash", !!(txt(w, "#app") || "").includes("Bản đồ TOEIC")); } catch (e) { check("Mo Lo trinh TOEIC khong crash", false, e.message); }
    try { w.eval("state.track='en'; var __app=document.querySelector('#app'); viewRoadmap(__app);"); const t = txt(w, "#app") || ""; check("Mo Ban do Anh khong crash", t.includes("Bản đồ 13 chương"), t.slice(0, 120)); } catch (e) { check("Mo Ban do Anh khong crash", false, e.message); }
  }

  console.log("\nTONG: " + pass + " PASS, " + fail + " FAIL");
  process.exit(fail ? 1 : 0);
})().catch(function (e) { console.log("FAIL: crash test :: " + (e && e.stack || e)); process.exit(1); });
