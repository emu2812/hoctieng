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
// SUA 07/12 v286: doi duong nap config.js/content.js tu cay cu sang cay nhap
const configSrc = fs.readFileSync(DIR + "/config.js", "utf8");
const contentSrc = fs.readFileSync(DIR + "/content.js", "utf8");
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
check("Co cau cong moi o dau Ban do EN (SUA 07/12 v286: cau cong cu -> cau moi 'mo luon'; SUA v306 (b); SUA v106: rut thanh 1 dong ngan, khong con cau cu '80% bước tính cổng của chính chương đó' lap o tung chuong)", htmlSrc.includes("Bài kiểm tra cuối chương mở luôn — nên làm khi đã xong 80% số bước của chương đó (80% là chuẩn nội bộ của web) để kết quả phản ánh đúng trình độ.") && !htmlSrc.includes("80% bước tính cổng của chính chương đó"));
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
  w.SpeechRecognition = class { constructor() { w.__srInstance = this; this.onresult = null; this.onerror = null; } start() { const self = this; setTimeout(() => { if (w.__srErr) { if (self.onerror) self.onerror({ error: w.__srErr }); return; } if (self.onresult) self.onresult({ results: [[{ transcript: w.__srTx || "" }]] }); }, 10); } stop() {} };
  w.eval("window.PRON_TARGETS={};window.PRON_VOCAB_TARGETS_EN={};window.PRON_VOCAB_TARGETS_TC={};window.PRON_VOCAB_TARGETS_ZH={};window.PRON_VOCAB_TARGETS_TP={};"); /* SUA 11/12 v293: buoc 4/SRS/am yeu di PronScore nap luoi file vocab+targets (jsdom khong tai script ngoai -> treo 60s); preset map rong de ep duong fallback SR cu, giu nguyen y do kiem verdict SR (duong PronScore da pin test_v293_vocab/contrast) */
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
    check("SUA 31/12 v332: TC_GRAMMAR 58->60 (+2 tram A13 g58/g59); TOEIC that: 469 bo / 60 tram (SUA 20/12 v310 F3: TC_GRAMMAR 52->58, +6 tram g52-g57; SUA 19/12 v308: 381/40 -> 469/52 do Đợt A (TC vocab 469 bo, TC_GRAMMAR 52); SUA 20/11 v226: 290 -> 319 bo; SUA 22/11 v235: 319 -> 333 bo; SUA 22/11 v236: 333 -> 374 bo; SUA 23/11 v242: 374 -> 378 bo) (SUA v191: +10 tram ngu phap; SUA 15/11 v193: +2 tram; SUA 17/11 v213: +1 tram; SUA 27/11 v262: +5 tram); SUA 04/12 v280: TC 378/5645->381/5696 (+3 bo so dem v280)", tcV === 469 && tcG === 60, tcV + "/" + tcG);
    check("SUA 29/12 v324: 460->539 bo, 10373->14263 the do +79 bo/+3890 the NIKL moi vao lo trinh; SUA 23/12 v315 F4: 429/8.916->460/10.373 do +31 bo/+1.457 the NIKL; SUA 21/12 v311 run13-fix: 428->429 bo, 8896->8916 the (bo moi v428 'Chao hoi va gioi thieu' 20 the, L-08 GĐ2); SUA 20/12 V-BB-3: 427->428 bo, 8807->8896 the; TOPIK that: 539 bo / 327 tram (SUA 22/12 W1-A: +20 muc L6 co dien/van chuong, 305->325) (SUA 19/12 v308: 324 -> 427 do Đợt A (TP vocab 427 bo; TP_GRAMMAR 305 giu); khong phai 8/6 cu; SUA 02/11 dot 14: +6 bo; SUA 02/11 dot (d1): +57 bo tu vung Cap 5; SUA v190: +58 tram ngu phap; SUA v195: +42 tram Kinh ngu/Thanh ngu; SUA 17/11 v213: +2 tram chinh; SUA 27/11 v263: +102 tram; SUA 29/11 v266 W5: +5 bo the loi, 319 -> 324)", tpV === 539 && tpG === 327, tpV + "/" + tpG);
    check("Hangul 5 bai (nhan cu dung, giu nguyen)", tpH === 5, String(tpH));
    check("Ban do Anh 18 chuong (nhan '18 chuong' dung) (SUA 23/12 v315 F5b P2-S2-13: +4 chang dem/nang cao; SUA 20/11 v225: +1 chuong Band 8,5 moi)", w.eval("RB_CHAPTER_MAP.length") === 18);
    w.eval("var __app=document.querySelector('#app'); viewPracticeTc(__app);");
    /* SUA 13/12 v300 N4: nhan dem bo/tram o tieu de nhom trong cum bi park luc mo tab — mo het 6 cum truoc roi moi doc text. */
    ["G1", "G2", "G3", "G4", "G5", "G6"].forEach(function (g6) { var c = w.document.querySelector('#app details.g1-cluster[data-g6="' + g6 + '"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } });
    const tcTxt = txt(w, "#app") || "";
    check("SUA 31/12 v332: render TOEIC 58 tram -> 60 tram (+2 tram A13); Render Luyen tap TOEIC hien '469 bo' + '60 tram' (SUA 20/12 v310 F3: 52 -> 58 tram; SUA 19/12 v308: 381/40 -> 469/52 do Đợt A; SUA 20/11 v226: 290 -> 319 bo; SUA 22/11 v235: 319 -> 333 bo; SUA 22/11 v236: 333 -> 374 bo; SUA 23/11 v242: 374 -> 378 bo) (dong; SUA v191; SUA 15/11 v193: 32 -> 34 tram; SUA 17/11 v213: 34 -> 35 tram; SUA 27/11 v262: 35 -> 40 tram); SUA 04/12 v280: TC 378/5645->381/5696 (+3 bo so dem v280)", tcTxt.includes("Từ vựng công sở (469 bộ)") && tcTxt.includes("Ngữ pháp trọng tâm (60 trạm)"));
    w.eval("var __app=document.querySelector('#app'); viewPracticeTp(__app);");
    /* SUA 13/12 v300 N4: nhan dem bo/tram o tieu de nhom trong cum bi park luc mo tab — mo het 6 cum truoc roi moi doc text. */
    ["G1", "G2", "G3", "G4", "G5", "G6"].forEach(function (g6) { var c = w.document.querySelector('#app details.g1-cluster[data-g6="' + g6 + '"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } });
    const tpTxt = txt(w, "#app") || "";
    check("SUA 29/12 v324: render 456->535 bo do +79 bo NIKL moi vao TP_STAGES; SUA 27/12 v321: render 425->456 bo do +31 bo NIKL 2003 vao TP_STAGES; SUA 21/12 v311 run13-fix: render 424->425 bo (bo v428 nam trong TP_STAGES chang 1, L-08 GĐ2; 4 bo 324/325/326/427 van ngoai stage); SUA 20/12 v308 Dot B G1: render chi dem 425 bo trong TP_STAGES (4 bo 324/325/326/427 khong nam trong stage; 427 chi trong kho the); Render Luyen tap TOPIK hien '425 bo' + '283 tram' (SUA 22/12 W1-A: 263->283 do +20 muc, 325-42; SUA 19/12 v308: 324 -> 427 do Đợt A (tram chinh 263 giu — TP_GRAMMAR 305 khong doi); SUA 29/11 v266 W5: +5 bo the loi, 319 -> 324) (dong; SUA v190; SUA 17/11 v213: 86 -> 88 tram chinh; SUA 26/11 v259: 88 -> 161 tram chinh do +73 muc TOPIK con thieu; SUA 27/11 v263: 161 -> 263 tram chinh do +102 muc TOPIK con thieu — render chi dem tram chinh, khong dem 12 tram Kinh ngu + 30 tram Thanh ngu; tong TP_GRAMMAR 130 -> 203 -> 305)", tpTxt.includes("Từ vựng đời sống (535 bộ)") && tpTxt.includes("Ngữ pháp trọng tâm (285 trạm)"));
    const zhTxt = w.eval("zhPracticeExamHTML()");
    check("Footer Luyen tap HSK: mock cap 1 du 40 cau (20+20+0 Viet luyen them), khong 'cho phan he' (SUA 01/11 dot noi-dung-giai-tri; SUA 17/11 v213: 50 -> 40 cau — cap 1 khong co phan Viet, lat cat 20+20+0)",
      zhTxt.includes("Thi thử HSK cấp 1 đã có 40 câu (Nghe 20 + Đọc 20)") /* SUA 29/11 v267 (TRIAGE-A): T14 bo "+ Viết luyện thêm 0" khi write.n=0 (index.html:30043); van 40 cau */ && !zhTxt.includes("chờ phân hệ"), zhTxt.slice(-260));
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
    check("chapterTestOpen tinh 80% tren CHINH chuong do (band 2,0: 108 buoc cong, can 87) (SUA 19/12 v308: cong 92->108, can 74->87 do Đợt A mo rong Band 2,0; SUA 04/12 v280: cong 91->92 do +1 bo so dem EN Band 2,0; SUA 29/11 v267 (TRIAGE-A): S7 doi gram2 'Toi ten la...' tu ch1 xuong Band 2,0: 94->95 buoc (93->94 buoc hoc), cong 90->91; SUA 29/11 v266: cong 89 -> 90; SUA 15/11 v193: cong 88 -> 89 do +1 tram ngu phap 2,0)",
      w.eval("rbGateSteps('Band 2,0').length") === 108 && Math.ceil(108 * 0.8) === 87 && w.eval("chapterTestOpen('Band 2,0')") === false);
  }

  console.log("\n== B: lich su thi thu TOEIC/TOPIK — mau so dong ==");
  {
    const { w } = loadWindow();
    w.eval("state.tcMockTests=[{at:Date.now(),l:73,r:81,est:650}]; var __app=document.querySelector('#app'); viewReviewTc(__app);");
    const tcHist = txt(w, "#app") || "";
    check("Lich su TOEIC: 'Nghe 73/100 · Đọc 81/100' (khong phai /10) (SUA 23/12 v315 W3-B: TC_MOCK_R 103->100; SUA 23/12 v315 F1: TC_MOCK_R 100->103)", tcHist.includes("Nghe 73/100") && tcHist.includes("Đọc 81/100"), tcHist.slice(tcHist.indexOf("Lịch sử"), tcHist.indexOf("Lịch sử") + 160));
    w.eval("state.tpMockTests=[{at:Date.now(),l:20,r:25,est:120,level:'cap 2'},{at:Date.now(),l:40,r:38,est:160,level:'TOPIK II',kind:'II'}]; var __app=document.querySelector('#app'); viewReviewTp(__app);");
    const tpHist = txt(w, "#app") || "";
    check("Lich su TOPIK I: '20/30 · 25/40'; TOPIK II: '40/50 · 38/50' (SUA 02/12 v272 R: MOCK2_R 52->50; SUA 29/11 v268 V8: MOCK2_R 50->52; SUA 28/11 v265: TOPIK I theo de that: Nghe 30 + Doc 40)",
      tpHist.includes("Nghe 20/30") && tpHist.includes("Đọc 25/40") && tpHist.includes("Nghe 40/50") && tpHist.includes("Đọc 38/50"),
      tpHist.slice(tpHist.indexOf("Lịch sử"), tpHist.indexOf("Lịch sử") + 260));
  }

  console.log("\n== C1 (v120): KHONG con nut Bo qua — the khong the bo qua, buoc chi xong khi hoc that ==");
  {
    const { w } = loadWindow();
    const stepExpr = "rbChSteps('Band 6,5').filter(function(s){return s.doneKey==='vocabPos:0';})[0]";
    check("Ton tai buoc vocabPos:0 o Band 6,5", !!w.eval(stepExpr));
    w.eval("lessonStart = Date.now(); runWrong = []; runFirstTry = {}; openLesson({type:'vocab', setIdx:0})");
    const xp0 = w.eval("state.xp");
    check("C1a (v120) KHONG con nut 'Bỏ qua thẻ này' (ca trong the lan thanh duoi)", !w.document.querySelector("#vocabSkipBtn") && ![...w.document.querySelectorAll("button")].some((b) => (b.textContent || "").trim() === "Bỏ qua thẻ này"));
    check("C1b (v120) khong bo qua duoc: van o the 1, pos 0, vocabSkipped rong", (w.eval("state.pos['vocab:0'] || 0")) === 0 && (w.eval("state.vocabSkipped") || []).length === 0, "pos=" + w.eval("state.pos['vocab:0']"));
    check("C1c (v120) the chua hoc khong bi gan due/nac vi bo qua, khong +XP", !w.eval("state.cards['s0:0'] && state.cards['s0:0'].due") && w.eval("state.xp") === xp0);
    const gateFalse = w.eval("rbStepDone(" + stepExpr + ")") === false;
    check("rbStepDone(vocabPos:0) = false (chua hoc xong)", gateFalse === true);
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
        /* v124: tang 1 — tu lay qua DOM #cardBig (khong eval cards[pos]),
           doc dung qua #enT1Rec, roi bam #vocabPronNext moi sang buoc go. */
        const word = (w.document.querySelector("#cardBig") || { textContent: "" }).textContent.trim();
        if (!word) throw new Error("không thấy từ ở thẻ " + card);
        w.__srTx = word; w.__srErr = null;
        click(w, "#enT1Rec"); await tick(150);
        if (!w.document.querySelector("#vocabPronNext")) throw new Error("không thấy nút Tiếp tục sau đọc to ở thẻ " + card);
        click(w, "#vocabPronNext"); await tick(60);
        const inp = w.document.querySelector("#vocabTypeInp"); if (!inp) throw new Error("không thấy ô gõ ở thẻ " + card);
        inp.value = word; click(w, "#vocabTypeCheck");
        if (w.document.querySelector("#vocabMultiFinish")) click(w, "#vocabMultiFinish");
        const posNow = w.eval("state.pos['vocab:0']");
        if (posNow !== card + 1) { ok = false; why = "thẻ " + card + ": pos=" + posNow + " (muốn " + (card + 1) + ")"; }
      } catch (e) { ok = false; why = "thẻ " + card + ": " + e.message; }
    }
    check("Hoc that het 20 the qua UI (nghe->chon x2->doc to tang 1->go dung)", ok, why);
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
    try { w.eval("state.track='tc'; var __app=document.querySelector('#app'); viewRoadmapTc(__app);"); check("Mo Lo trinh TOEIC khong crash", !!(txt(w, "#app") || "").includes("Thế giới cấp độ · TOEIC")); } catch (e) { check("Mo Lo trinh TOEIC khong crash", false, e.message); }
    try { w.eval("state.track='en'; var __app=document.querySelector('#app'); viewRoadmap(__app);"); const t = txt(w, "#app") || ""; check("Mo The gioi cap do Anh khong crash", t.includes("Thế giới cấp độ: 17 chương còn lại"), t.slice(0, 120)); /* v170 N3: tieu de doi thanh 13 chuong con lai (Chuong 1 o the tren) */ } catch (e) { check("Mo Ban do Anh khong crash", false, e.message); }
  }

  console.log("\nTONG: " + pass + " PASS, " + fail + " FAIL");
  process.exit(fail ? 1 : 0);
})().catch(function (e) { console.log("FAIL: crash test :: " + (e && e.stack || e)); process.exit(1); });
