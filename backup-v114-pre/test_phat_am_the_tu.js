/* Test jsdom dot "Phat am day du cho moi the tu" + 4 bo sung (26/10/2026).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_phat_am_the_tu.js
   Do: 4 thanh phan tren tung mat the (nghe mau, IPA/pinyin, guong + AI cham
   hoac guong + ghi am + bao cho nang cap voi the Trung, khung video ban dia);
   panel ket qua gon (toi da 2 dong hanh dong) + nut Doc lai/Bo qua o thanh duoi;
   thu vien 1 clip dung nhat moi khoa, bo han luu tay; bo cuc the 2 cot;
   khu lap theo luat 1 thong tin 1 lan / man.
   Khong hoan doi file that. */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/english-web-standalone/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/english-web-standalone/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g;
let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);
if (!inlines.length) { console.log("FAIL: không tách được script inline"); process.exit(1); }

/* ---- IndexedDB giả (đủ cho mrDb/mrVidAll/mrVidAddFull/mrVidDelete/mrVidClear) ---- */
function makeFakeIDB() {
  const dbs = {};
  function mkReq() {
    const r = { result: undefined, error: undefined, onsuccess: null, onerror: null, onupgradeneeded: null };
    r._ok = (v) => { r.result = v; setTimeout(() => { if (r.onsuccess) r.onsuccess({ target: r }); }, 0); };
    r._err = (e) => { r.error = e; setTimeout(() => { if (r.onerror) r.onerror({ target: r }); }, 0); };
    return r;
  }
  function mkStore(st) {
    return {
      getAll() { const r = mkReq(); r._ok(st.records.slice()); return r; },
      add(v) { const r = mkReq(); const c = Object.assign({}, v); if (st.autoIncrement && c[st.keyPath] == null) c[st.keyPath] = st.nextId++; st.records.push(c); r._ok(c[st.keyPath]); return r; },
      delete(id) { const r = mkReq(); st.records = st.records.filter((x) => x[st.keyPath] !== id); r._ok(undefined); return r; },
      clear() { const r = mkReq(); st.records = []; r._ok(undefined); return r; },
      openCursor() {
        const r = mkReq(); let i = 0;
        const fire = () => {
          if (i < st.records.length) { const cur = { value: st.records[i], continue: () => { i++; setTimeout(fire, 0); } }; r.result = cur; if (r.onsuccess) r.onsuccess({ target: r }); }
          else { r.result = null; if (r.onsuccess) r.onsuccess({ target: r }); }
        };
        setTimeout(fire, 0); return r;
      },
    };
  }
  function mkDB(rec) {
    return {
      objectStoreNames: { contains: (n) => !!rec.stores[n] },
      createObjectStore(n, opts) { const st = { name: n, keyPath: opts && opts.keyPath, autoIncrement: !!(opts && opts.autoIncrement), records: [], nextId: 1 }; rec.stores[n] = st; return st; },
      transaction(names) { return { objectStore: (n) => mkStore(rec.stores[n]) }; },
      close() {},
    };
  }
  return {
    open(name, version) {
      const r = mkReq();
      setTimeout(() => {
        let rec = dbs[name]; const isNew = !rec;
        if (isNew) { rec = { version: version || 1, stores: {} }; dbs[name] = rec; }
        const db = mkDB(rec); r.result = db;
        if (isNew && r.onupgradeneeded) r.onupgradeneeded({ target: r });
        if (r.onsuccess) r.onsuccess({ target: r });
      }, 0);
      return r;
    },
  };
}

function loadWindow() {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  w.indexedDB = makeFakeIDB();
  try {
    Object.defineProperty(w.navigator, "mediaDevices", {
      value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) },
      configurable: true,
    });
  } catch (e) { w.navigator.mediaDevices = { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }; }
  w.FaceMesh = class { setOptions() {} onResults() {} send() {} };
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n;window.__TEST_CONTENT = CONTENT;");
  try { const g = w.document.querySelector("#landGuest"); if (g) g.click(); const e2 = w.document.querySelector("#landEn"); if (e2) e2.click(); } catch (e) {}
  return { dom, w };
}
function click(w, sel) { const el = w.document.querySelector(sel); if (!el) throw new Error("không thấy " + sel); el.click(); return el; }
function txt(w, sel) { const el = w.document.querySelector(sel); return el ? el.textContent : null; }
function qa(w, sel) { return [...w.document.querySelectorAll(sel)]; }
const tick = (ms) => new Promise((r) => setTimeout(r, ms || 60));
let pass = 0, fail = 0;
const failures = [];
function check(name, cond, extra) {
  if (cond) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}
function barBtn(w, label) {
  return qa(w, "#bottombar [data-bar-result]").find((b) => (b.textContent || "").includes(label));
}
function openPronTable(w) {
  click(w, '.tab[data-tab="roadmap"]');
  click(w, '[data-step="pron1"]');
  const nudge = w.document.querySelector("#nudgeModal");
  if (nudge && nudge.style.display === "flex") click(w, "#nudgeGo");
}
function openSound(w, sym) {
  const b = qa(w, ".ph-btn").find((x) => x.dataset.s === sym);
  if (!b) throw new Error("không thấy nút âm " + sym);
  b.click(); return b;
}

async function main() {
  /* ============ A: thẻ bài học tiếng Anh — đủ 4 thành phần + bố cục ============ */
  console.log("\n== A: thẻ Anh ==");
  {
    const { w } = loadWindow();
    w.eval("lessonStart = Date.now(); runWrong = []; runFirstTry = {}; openLesson({type:'vocab', setIdx:0})");
    const word = w.eval("__TEST_CONTENT.vocab[0].cards[0].w");
    const ipa = w.eval("__TEST_CONTENT.vocab[0].cards[0].ipa");
    const vi = w.eval("__TEST_CONTENT.vocab[0].cards[0].vi");
    const band = w.eval("__TEST_CONTENT.vocab[0].band");
    const mainTxt = txt(w, ".vocab-main") || "";
    check("A1 thẻ Anh: từ + IPA + nghĩa đủ trong cột trái", txt(w, "#cardBig") === word && mainTxt.includes(ipa) && mainTxt.includes(vi), "big=" + txt(w, "#cardBig") + " main=" + mainTxt.slice(0, 120));
    check("A2 thẻ Anh: có nút Nghe + nút Phát âm", !!w.document.querySelector("#btnSpeak") && !!w.document.querySelector("#btnPronounce"));
    check("A3 thẻ Anh: có slot gương + vùng kết quả trong cột phải", !!w.document.querySelector("#vocabCheckSlot") && !!w.document.querySelector("#vocabCheckResult") && !!w.document.querySelector(".vocab-pron #vocabCheckSlot"));
    const yg = w.document.querySelector("#ygBox");
    check("A4 thẻ Anh: khung video bản địa đúng từ + ngôn ngữ english", !!yg && yg.dataset.nativeWord === word && yg.dataset.nativeLang === "english" && !!w.document.querySelector("#ygLoadBtn"), yg ? yg.dataset.nativeWord + "/" + yg.dataset.nativeLang : "không có ygBox");
    const order = qa(w, ".vocab-layout > *").map((el) => (el.className || "").includes("vocab-main") ? "main" : (el.className || "").includes("vocab-pron") ? "pron" : (el.className || "").includes("vocab-actions") ? "actions" : (el.className || "").includes("vocab-foot") ? "foot" : (el.className || "").includes("mr-lib-section") ? "lib" : el.tagName === "DETAILS" ? "more" : "?");
    check("A5 thứ tự DOM: nội dung trái → cột phát âm phải → nút hành động → chân thẻ → khối Thêm (SUA 02/11 D4: meo nho/video/ghi chu gom vao details cuoi)", JSON.stringify(order) === JSON.stringify(["main", "pron", "actions", "foot", "more"]), JSON.stringify(order));
    check("A6 1 dòng trạng thái: Thẻ x/y + Vòng + Nấc (giữ id cũ cho test khác)", (txt(w, "#cardCounter") || "").includes("Thẻ 1/") && (txt(w, "#vocabRound") || "").includes("Vòng 1/"), "counter=" + txt(w, "#cardCounter"));
    check("A7 cột phụ bài học đã bỏ: không còn lesson-side / sideRoadmap / sideReview", !w.document.querySelector(".lesson-side") && !w.document.querySelector("#sideRoadmap") && !w.document.querySelector("#sideReview"));
    const appTxt = txt(w, "#app") || "";
    check("A8 màn thẻ không còn chữ lưu tay / Lưu video mẫu", !appTxt.includes("Video lưu tay") && !appTxt.includes("Lưu video mẫu") && !appTxt.includes("lưu tay"));
    check("A9 band chỉ xuất hiện đúng 1 lần trên màn thẻ (ở tiêu đề phụ)", band ? (appTxt.split(band).length - 1 === 1) : true, "band=" + band + " count=" + (band ? appTxt.split(band).length - 1 : "?"));
  }

  /* ============ B: panel gọn + nút ở thanh dưới ============ */
  console.log("\n== B: panel gọn + thanh dưới ==");
  {
    const { w } = loadWindow();
    w.eval("lessonStart = Date.now(); runWrong = []; runFirstTry = {}; openLesson({type:'vocab', setIdx:0})");
    const first = txt(w, "#cardBig");
    const xp0 = w.eval("state.xp");
    click(w, "#btnPronounce");
    await tick(150);
    check("B1 bấm Phát âm: cổng chạy (VK.active), chưa qua thẻ", w.eval("VK.active") === true && txt(w, "#cardBig") === first);
    w.eval("vocabKnownSimulateGrade(70, 90)");
    const res = txt(w, "#vocabCheckResult") || "";
    check("B2 panel gọn: đủ 2 điểm số, không còn tiêu đề/lý do dài", res.includes("70/100") && res.includes("90%") && !res.includes("Kết quả AI chấm:") && !res.includes("Cần chỉnh sửa gì") && !res.includes("Hai điểm này chấm riêng"), res.slice(0, 200));
    /* SUA v93 (06/11/2026): panel them khoi verdict ELSA 2 dong (loi theo tung
       am + huong dan sua) theo lenh Bui — toi da 5 dong <p>: diem + verdict 2
       dong + hanh dong + bo qua. Van gon, khong them tieu de/ly do dai. */
    check("B3 panel gọn: tối đa 2 dòng hành động + 1 dòng nhỏ bỏ qua + 2 dòng verdict ELSA (SUA v93)", qa(w, "#vocabCheckResult p").length <= 5, "p=" + qa(w, "#vocabCheckResult p").length + " :: " + res.slice(0, 200));
    check("B4 panel KHÔNG còn nút Đọc lại/Bỏ qua trong panel", !w.document.querySelector("#vocabCheckResult .vocab-retry") && !w.document.querySelector("#vocabCheckResult .vocab-skip"));
    check("B5 thanh dưới có đủ [Quay lại] [Đọc lại] [Bỏ qua thẻ này]", !!w.document.querySelector("#bottombar #bbBack") && !!barBtn(w, "Đọc lại") && !!barBtn(w, "Bỏ qua thẻ này"), "bar=" + (txt(w, "#bottombar") || ""));
    barBtn(w, "Đọc lại").click();
    await tick(150);
    check("B6 bấm Đọc lại ở thanh dưới: quay lại khung tập, nút thanh dưới biến mất", w.eval("VK.active") === true && qa(w, "#bottombar [data-bar-result]").length === 0);
    w.eval("vocabKnownSimulateGrade(70, 90)");
    const xpBeforeSkip = w.eval("state.xp");
    barBtn(w, "Bỏ qua thẻ này").click();
    await tick(60);
    check("B7 bấm Bỏ qua ở thanh dưới: thẻ vào diện ôn lại, không tính đạt, không XP", (w.eval("state.vocabSkipped") || []).includes("s0:0") && w.eval("state.pos['vocab:0']") === 1 && w.eval("state.xp") === xpBeforeSkip, "skipped=" + JSON.stringify(w.eval("state.vocabSkipped")) + " pos=" + w.eval("state.pos['vocab:0']"));
    check("B8 thẻ bỏ qua giữ nguyên nấc + có hẹn ôn để gặp lại", w.eval("state.cards['s0:0'] && state.cards['s0:0'].box === 0 && !!state.cards['s0:0'].due") === true, JSON.stringify(w.eval("state.cards['s0:0']")));
  }

  /* ============ C: thẻ đến hạn tab Ôn tập — nút Nghe ============ */
  console.log("\n== C: thẻ ôn tập ==");
  {
    const { w } = loadWindow();
    w.SpeechSynthesisUtterance = function (t) { this.text = t; };
    w.speechSynthesis = { cancel() {}, speak(u) { w.__spoken = u; }, getVoices() { return []; } };
    w.eval("state.cards = {'s0:0': {box: 0, due: '2000-01-01'}}; go('review');");
    const word = w.eval("__TEST_CONTENT.vocab[0].cards[0].w");
    /* SUA 28/10 (L10): danh sach den han test-truoc-hien-sau — khong con nut Nghe/Phat am
       trong danh sach (nghe la lo dap an); chi co nut "Bat dau on the nay" mo man test 1 the. */
    check("C1 thẻ đến hạn có nút Bắt đầu ôn thẻ này, không còn nút Nghe/Phát âm trong danh sách", !!w.document.querySelector("[data-card-review='s0:0']") && !w.document.querySelector("[data-card-listen='s0:0']") && !w.document.querySelector("[data-card-speak='s0:0']"));
    click(w, "[data-card-review='s0:0']");
    w.eval("curLesson.rc.kind = 'listen'; render();");
    w.document.querySelector("#rcListen").click();
    check("C2 bấm Nghe ở câu nghe của màn ôn 1 thẻ: đọc đúng từ bằng giọng en-GB", !!w.__spoken && w.__spoken.text === word && w.__spoken.lang === "en-GB", w.__spoken ? w.__spoken.text + "/" + w.__spoken.lang : "không đọc");
    check("C3 luồng ôn tập KHÔNG có nút Bỏ qua mới", !w.document.querySelector("#app .vocab-skip") && !barBtn(w, "Bỏ qua thẻ này"));
  }

  /* ============ D: thẻ từ track Trung ============ */
  console.log("\n== D: thẻ Trung ==");
  {
    const { w } = loadWindow();
    w.eval("lessonStart = Date.now(); openLesson({type:'zhVocab', setKey:'starter'})");
    const han = w.eval("ZH_STARTER.cards[0].han");
    const pinyin = w.eval("ZH_STARTER.cards[0].pinyin");
    check("D1 thẻ Trung: chữ Hán + pinyin + nghĩa đủ", txt(w, "#zhCardHan") === han && (txt(w, ".vocab-main") || "").includes(pinyin), "han=" + txt(w, "#zhCardHan"));
    check("D2 thẻ Trung: có nút Nghe + nút Soi gương + ghi âm", !!w.document.querySelector("#zhListen") && !!w.document.querySelector("#zhMirrorBtn"));
    check("D3 thẻ Trung: có slot gương + vùng kết quả + khung video bản địa chinese", !!w.document.querySelector("#zhMirrorSlot") && !!w.document.querySelector("#zhMirrorResult") && w.document.querySelector("#ygBox") && w.document.querySelector("#ygBox").dataset.nativeLang === "chinese" && w.document.querySelector("#ygBox").dataset.nativeWord === han);
    const order = qa(w, ".vocab-layout > *").map((el) => (el.className || "").includes("vocab-main") ? "main" : (el.className || "").includes("vocab-pron") ? "pron" : (el.className || "").includes("vocab-actions") ? "actions" : el.id === "zhStrokeArea" ? "zhStrokeArea" : (el.className || "").includes("vocab-foot") ? "foot" : el.tagName === "DETAILS" ? "more" : "?");
    /* SUA 28/10: the Trung co them khoang tap viet (zhStrokeArea) sau hang nut — muc rieng cua tieng Trung, da duoc test_got_chu_phat_am (GIU) chot cau truc. Thu tu cot loi main → pron → actions van giu, foot cuoi cung. SUA 02/11 D4: tra tu/danh dau kho gom vao details 'Thêm' giua actions va zhStrokeArea. */
    check("D4 thẻ Trung cùng bố cục: nội dung → cột phát âm → nút hành động → khối Thêm → khoảng tập viết → chân thẻ", JSON.stringify(order) === JSON.stringify(["main", "pron", "actions", "more", "zhStrokeArea", "foot"]), JSON.stringify(order));
    click(w, "#zhMirrorBtn");
    await tick(200);
    check("D5 bấm Soi gương: slot gương hiện, ghi rõ đang tập chữ nào", w.document.querySelector("#zhMirrorSlot").style.display === "block" && (txt(w, "#zhMirrorSlot") || "").includes(han), "slot=" + (txt(w, "#zhMirrorSlot") || "").slice(0, 120));
    w.eval("mrFinishAudio(document.querySelector('#zhMirrorSlot'))");
    const zr = txt(w, "#zhMirrorResult") || "";
    check("D6 kết thúc ghi âm Trung không có bản ghi: báo chưa ghi được âm thanh, KHÔNG có điểm AI (LẬT CÓ CHỦ Ý v5 27/10/2026 — v5 đã nối AI chấm zh nên không còn chữ chờ nâng cấp; nửa an toàn 'không điểm AI' giữ nguyên)", zr.includes("Chưa ghi được âm thanh") && !zr.includes("Điểm tiếng (AI chấm)") && !zr.includes("đang chờ nâng cấp"), zr.slice(0, 200));
  }

  /* ============ E: thư viện 1 clip/khóa, bỏ hẳn lưu tay ============ */
  console.log("\n== E: thư viện video ==");
  {
    const { w } = loadWindow();
    w.eval("VK.active = false; MR.sym = 'a';");
    await w.eval("mrSaveSessionClip(null, null, 85, 'shot1', 'moment')");
    await tick(150);
    let list = await w.eval("mrVidAll()");
    check("E1 clip đầu (85) được lưu", list.length === 1 && list[0].score === 85, JSON.stringify(list.map((v) => v.score)));
    w.eval("MR.sessionMoment = null;");
    await w.eval("mrSaveSessionClip(null, null, 90, 'shot2', 'moment')");
    await tick(150);
    list = await w.eval("mrVidAll()");
    check("E2 clip mới cao điểm (90) THAY clip cũ — vẫn 1 clip/khóa", list.length === 1 && list[0].score === 90, JSON.stringify(list.map((v) => v.score)));
    w.eval("MR.sessionMoment = null;");
    await w.eval("mrSaveSessionClip(null, null, 80, 'shot3', 'moment')");
    await tick(150);
    list = await w.eval("mrVidAll()");
    check("E3 clip mới thấp điểm (80) KHÔNG thay clip cũ (90)", list.length === 1 && list[0].score === 90, JSON.stringify(list.map((v) => v.score)));
    await w.eval("mrVidAddFull({key:'a', sym:'a', auto:false, kind:'video', score:null, ts:1, shot:''})");
    await w.eval("mrVidAddFull({key:'b', sym:'b', auto:true, kind:'moment', score:85, ts:2, shot:''})");
    await w.eval("mrVidAddFull({key:'b', sym:'b', auto:true, kind:'moment', score:95, ts:3, shot:''})");
    await tick(150);
    await w.eval("mrPruneLibBest()");
    await tick(250);
    list = await w.eval("mrVidAll()");
    const byKey = {};
    list.forEach((v) => { byKey[v.key || v.sym] = (byKey[v.key || v.sym] || []).concat(v.score); });
    check("E4 dọn kho: mỗi khóa 1 clip tốt nhất, clip lưu tay cũ bị xóa", list.length === 2 && byKey.a && byKey.a[0] === 90 && byKey.b && byKey.b[0] === 95, JSON.stringify(byKey));
    /* v113 B-V10: thu vien video mau da CAT khoi man the tu — chi con tren
       man phat am (renderPronLesson). Mo man phat am thay vi mo bai tu vung. */
    openPronTable(w);
    openSound(w, "m");
    const sec = w.document.querySelector(".mr-lib-section");
    await w.eval("mrRenderLib(document.querySelector('.mr-lib-section'))");
    await tick(200);
    const secTxt = sec ? sec.textContent : "";
    check("E5 thu vien tren man phat am: chi con 1 muc dung, dem dung dang moi, khong con ve luu tay", secTxt.includes("Video mẫu đúng của bạn") && !secTxt.includes("lưu tay") && (sec.querySelector(".mr-lib-count") || {}).textContent === "Thư viện: 2 video mẫu đúng.", secTxt.slice(0, 200));
    check("E6 DOM không còn nút lưu tay / ghi chú lưu tay", !w.document.querySelector(".mr-save") && !w.document.querySelector(".mr-save-note"));
  }

  /* ============ F: khung video bản địa (YouGlish, stub YG) ============ */
  console.log("\n== F: video bản địa ==");
  {
    const { w } = loadWindow();
    w.eval("lessonStart = Date.now(); runWrong = []; runFirstTry = {}; openLesson({type:'vocab', setIdx:0})");
    const word = w.eval("__TEST_CONTENT.vocab[0].cards[0].w");
    w.YG = { Widget: function (el, opts) { this.el = el; this.opts = opts; const self = this; this.fetch = function (q, l) { self.q = q; self.l = l; if (opts.events && opts.events.onFetchDone) opts.events.onFetchDone({ totalResult: 7, query: q, lang: l }); }; } };
    w.eval("window.__YG_WIDGET = null;");
    click(w, "#ygLoadBtn");
    const got = w.eval("YG_WIDGET");
    check("F1 bấm xem video: widget tìm đúng từ + ngôn ngữ english", !!got && got.q === word && got.l === "english", got ? got.q + "/" + got.l : "không tạo widget");
    check("F2 widget bật chế độ hạn chế, không tự phát, có phụ đề + điều khiển", !!got && got.opts.restrictionMode === 1 && got.opts.autoStart === 0 && (got.opts.components & 8) !== 0 && (got.opts.components & 64) !== 0, got ? JSON.stringify(got.opts) : "?");
    check("F3 có kết quả thì trạng thái báo số kết quả, không bịa clip", (txt(w, "#ygBox .yg-status") || "").includes("7 kết quả"), txt(w, "#ygBox .yg-status"));
    check("F4 khung ghi rõ nguồn + Powered by YouGlish", (txt(w, "#ygBox") || "").includes("Powered by YouGlish.com"));
  }

  /* ============ G: panel gọn mặt bài luyện âm ============ */
  console.log("\n== G: panel luyện âm ==");
  {
    const { w } = loadWindow();
    openPronTable(w);
    openSound(w, "m");
    check("G1 khung tập luyện âm không còn nút lưu tay", !w.document.querySelector("#phPracticeSlot .mr-save"));
    w.eval("phPracticeFinish(document.querySelector('#app'), curLesson.step, curLesson, curLesson.sound, 70, 90)");
    const res = txt(w, "#phPracticeResult") || "";
    check("G2 panel luyện âm gọn: đủ 2 điểm, không lặp đoạn 'Chưa đạt chuẩn: ...' dài", res.includes("70/100") && res.includes("90%") && !res.includes("Chưa đạt chuẩn: Điểm tiếng"), res.slice(0, 200));
    /* SUA 28/10 (theo E5 ph3): dong trang thai them nhan ket qua 'Chua dat chuan' + hanh dong thu lai; ly do chi tiet (diem) van chi o panel ket qua, khong lap lai o day. */
    check("G3 dòng trạng thái ghi verdict + hành động thử lại (không lặp lý do chi tiết)", txt(w, "#phPassStatus") === "Chưa đạt chuẩn — bấm lại nút “Phát âm” để tập lại.", txt(w, "#phPassStatus"));
    check("G4 nút Bỏ qua âm này lên thanh dưới, không còn #phSkipBtn trong màn", !w.document.querySelector("#phSkipBtn") && !!barBtn(w, "Bỏ qua âm này"));
    barBtn(w, "Bỏ qua âm này").click();
    check("G5 bấm Bỏ qua âm: sang âm khác, âm cũ chưa xong + vào danh sách bỏ qua", w.eval("curLesson.sound") !== "m" && (w.eval("state.phSkipped") || []).includes("m") && w.eval("!!state.phDone['m']") === false, "sound=" + w.eval("curLesson.sound"));
    check("G6 sang âm mới thì nút thanh dưới đã dọn (không sót nút bài cũ)", qa(w, "#bottombar [data-bar-result]").length === 0);
  }

  /* ============ H: khử lặp các màn chính ============ */
  console.log("\n== H: khử lặp ==");
  {
    const { w } = loadWindow();
    w.eval("go('review');");
    const appTxt = txt(w, "#app") || "";
    check("H1 màn Ôn tập trống: câu 'không có mục đến hạn' chỉ 1 lần", appTxt.split("Hôm nay không có mục nào đến hạn ôn").length - 1 === 1, appTxt.slice(0, 200));
    w.eval("lessonStart = Date.now(); runWrong = []; runFirstTry = {}; openLesson({type:'vocab', setIdx:0})");
    const appTxt2 = txt(w, "#app") || "";
    /* v108c: HOAN B2 — ghi chu "Buoc 4/5 doc lai..." la thong tin DUNG cua the
       (chan the .vocab-foot), khong phai thong tin thua theo buoc: G4h/R2d khoa
       no hien ngay tu buoc 1 (the tu CHI AI cham, doc trong luc soi guong).
       Chi dong diem lan gan nhat (lastPronLine) moi chi hien o buoc 4. */
    check("H2 cau huong dan Phat am chi 1 lan", appTxt2.split("Bước 4/5 đọc lại: soi gương + AI chấm từng âm").length - 1 === 1, appTxt2.slice(0, 200));
    check("H3 không còn nút điều hướng lặp ở cột phụ trên mọi màn bài học", !w.document.querySelector("#sideRoadmap") && !w.document.querySelector("#sideReview"));
  }

  /* ============ I: cầu nối HSK 2–3 (câu chữ khớp hành vi) ============ */
  console.log("\n== I: cầu nối HSK ==");
  {
    const { w } = loadWindow();
    w.eval("lessonStart = Date.now(); openLesson({type:'zhEntry', quiz:true, qi:10, score:5, picked:-1, finished:false, wrong:[]})");
    const t = txt(w, "#app") || "";
    check("I1 xếp chặng 2: kết quả nói tới bộ từ gần nhất (học nối)", t.includes("bộ từ gần nhất") && t.includes("chặng 2"), t.slice(0, 300));
    check("I2 không còn câu cũ 'ôn lại mạch pinyin chặng 1'", !t.includes("ôn lại mạch pinyin chặng 1"), t.slice(0, 300));
  }

  console.log("\nTỔNG: " + pass + " PASS, " + fail + " FAIL");
  if (fail) { console.log("FAILURES: " + failures.join(" | ")); process.exit(1); }
  process.exit(0);
}
main().catch((e) => { console.log("ERROR " + (e && e.stack || e)); process.exit(1); });
