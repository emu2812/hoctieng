/* Probe v121 — Cân đối giao diện khi bàn phím hiện (Bùi phán 12:12 09/11,
   ảnh Luyện Gõ trên điện thoại thật): hộp kết thúc "Gõ đúng 0/20 từ" che mất
   chip từ phía sau; khu game bị bóp mỏng giữa hộp kết quả và bàn phím;
   ô "Chạm để gõ" + thanh nghĩa bị dồn; ảnh đang 0/20 — chưa rõ là không gõ
   hay gõ không ăn điểm.
   Sửa ở v121:
   (1) viewport meta thêm interactive-widget=resizes-content — bàn phím mở
       thì layout viewport co lại, sân khấu (fixed inset:0) co theo, ô nhập
       ở cuối sân khấu vẫn nằm trên bàn phím thay vì chui sau bàn phím.
   (2) endScreen thành MỘT MÀN RIÊNG: ẩn khung canvas + mọi ô nhập (blur
       trước để bàn phím tự tắt), thẻ kết thúc nằm trong luồng cuộn riêng
       (flex:1, overflow-y:auto) — không còn hộp phủ che chip từ/thanh Nghĩa.
   (3) openStage: chế độ gọn .g71-kb khi viewport thấp (<560px — bàn phím
       đang mở): thu hẹp tiêu đề/HUD/ô nhập; nghe cả window resize +
       visualViewport resize.
   (4) Giải Đố: thẻ câu hỏi cuộn được (overflow-y:auto + margin:auto) thay
       vì bị cắt khi khung thấp.
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v121_keyboard.js
   jsdom không mở được bàn phím điện thoại thật — probe mô phỏng viewport thu
   hẹp (innerHeight nhỏ + dispatch resize) và kiểm cơ chế: class .g71-kb,
   màn kết thúc là màn riêng, ô nhập còn gõ được + ghi điểm. Bàn phím thật
   trên điện thoại Bùi vẫn cần Bùi thử mới chốt.
   Không hoàn đổi file thật. */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const swSrc = fs.readFileSync(BASE + "/ielts-rebuild/sw.js", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const g71Src = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"]
  .map(function (f) { return fs.readFileSync(BASE + "/ielts-rebuild/" + f, "utf8"); });
const g71CommonSrc = fs.readFileSync(BASE + "/ielts-rebuild/g71_common.js", "utf8");
const g71GoSrc = fs.readFileSync(BASE + "/ielts-rebuild/g71_luyen_go.js", "utf8");
const g71GdSrc = fs.readFileSync(BASE + "/ielts-rebuild/g71_giai_do.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g;
let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);
if (!inlines.length) { console.log("FAIL: không tách được script inline"); process.exit(1); }

function makeFakeIDB() {
  const dbs = {};
  function mkReq() { const r = { result: undefined, error: undefined, onsuccess: null, onerror: null, onupgradeneeded: null }; r._ok = (v) => { r.result = v; setTimeout(() => { if (r.onsuccess) r.onsuccess({ target: r }); }, 0); }; return r; }
  function mkStore(st) { return { getAll() { const r = mkReq(); r._ok(st.records.slice()); return r; }, add(v) { const r = mkReq(); const c = Object.assign({}, v); if (st.autoIncrement && c[st.keyPath] == null) c[st.keyPath] = st.nextId++; st.records.push(c); r._ok(c[st.keyPath]); return r; }, delete(id) { const r = mkReq(); st.records = st.records.filter((x) => x[st.keyPath] !== id); r._ok(undefined); return r; }, clear() { const r = mkReq(); st.records = []; r._ok(undefined); return r; }, openCursor() { const r = mkReq(); let i = 0; const fire = () => { if (i < st.records.length) { const cur = { value: st.records[i], continue: () => { i++; setTimeout(fire, 0); } }; r.result = cur; if (r.onsuccess) r.onsuccess({ target: r }); } else { r.result = null; if (r.onsuccess) r.onsuccess({ target: r }); } }; setTimeout(fire, 0); return r; } }; }
  function mkDB(rec) { return { objectStoreNames: { contains: (n) => !!rec.stores[n] }, createObjectStore(n, opts) { const st = { name: n, keyPath: opts && opts.keyPath, autoIncrement: !!(opts && opts.autoIncrement), records: [], nextId: 1 }; rec.stores[n] = st; return st; }, transaction(names) { return { objectStore: (n) => mkStore(rec.stores[n]) }; }, close() {}, }; }
  return { open(name, version) { const r = mkReq(); setTimeout(() => { let rec = dbs[name]; const isNew = !rec; if (isNew) { rec = { version: version || 1, stores: {} }; dbs[name] = rec; } const db = mkDB(rec); r.result = db; if (isNew && r.onupgradeneeded) r.onupgradeneeded({ target: r }); if (r.onsuccess) r.onsuccess({ target: r }); }, 0); return r; } };
}
function makeStubCtx() {
  const calls = [];
  const ctx = { calls: calls, fillStyle: "", strokeStyle: "", globalAlpha: 1, lineWidth: 1, font: "", textAlign: "left", shadowColor: "", shadowBlur: 0,
    createLinearGradient: function () { const g = { stops: [], addColorStop: function (o, c) { this.stops.push([o, c]); } }; return g; },
    fillRect: function () {}, beginPath: function () {}, moveTo: function () {}, lineTo: function () {},
    arc: function () {}, arcTo: function () {}, ellipse: function () {}, quadraticCurveTo: function () {},
    closePath: function () {}, fill: function () {}, stroke: function () {}, save: function () {},
    restore: function () {}, translate: function () {}, rotate: function () {}, scale: function () {},
    clearRect: function () {}, drawImage: function () {}, fillText: function () {},
    measureText: function (s) { return { width: String(s).length * 9 }; }, setLineDash: function () {} };
  return ctx;
}
function loadWindow(track, touch) {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  w.indexedDB = makeFakeIDB();
  w.matchMedia = function (q) {
    return { matches: !!touch && String(q).indexOf("coarse") >= 0, media: q,
      addListener: function () {}, removeListener: function () {},
      addEventListener: function () {}, removeEventListener: function () {} };
  };
  const stub = makeStubCtx();
  w.HTMLCanvasElement.prototype.getContext = function (kind) { return kind === "2d" ? stub : null; };
  try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
  w.FaceMesh = class { setOptions() {} onResults() {} send() {} };
  /* v124: stub SpeechRecognition tang 1 (chi mic, nhi phan) — dung
     w.__srTx lam transcript, w.__srErr lam loi. */
  w.SpeechRecognition = class {
    constructor() { w.__srInstance = this; this.onresult = null; this.onerror = null; }
    start() {
      const self = this;
      setTimeout(() => {
        if (w.__srErr) { if (self.onerror) self.onerror({ error: w.__srErr }); return; }
        if (self.onresult) self.onresult({ results: [[{ transcript: w.__srTx || "" }]] });
      }, 10);
    }
    stop() {}
  };
  let evalOk = true, evalErr = "";
  w.eval("window.PRON_TARGETS={};window.PRON_VOCAB_TARGETS_EN={};window.PRON_VOCAB_TARGETS_TC={};window.PRON_VOCAB_TARGETS_ZH={};window.PRON_VOCAB_TARGETS_TP={};"); /* SUA 11/12 v293: buoc 4/SRS/am yeu di PronScore nap luoi file vocab+targets (jsdom khong tai script ngoai -> treo 60s); preset map rong de ep duong fallback SR cu, giu nguyen y do kiem verdict SR (duong PronScore da pin test_v293_vocab/contrast) */
  try { w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n" + g71Src.join("\n") + "\n;window.__TEST_CONTENT = CONTENT;"); }
  catch (e) { evalOk = false; evalErr = e.message; }
  if (evalOk) {
    try { w.eval("state.track = '" + (track || "en") + "';"); } catch (e) { evalOk = false; evalErr = e.message; }
    try { const g = w.document.querySelector("#landGuest"); if (g) g.click(); const e2 = w.document.querySelector("#landEn"); if (e2) e2.click(); } catch (e) {}
    try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; render();"); } catch (e) { evalOk = false; evalErr = e.message; }
  }
  return { dom: dom, w: w, stub: stub, evalOk: evalOk, evalErr: evalErr };
}
const tick = (ms) => new Promise((r) => setTimeout(r, ms || 60));
const sleep = tick;
let pass = 0, fail = 0;
const failures = [];
function check(name, ok, info) {
  if (ok) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + " :: " + (info || "")); }
}
function q(w, sel) { return w.document.querySelector(sel); }
function qa(w, sel) { return [...w.document.querySelectorAll(sel)]; }
function norm(s) { return (s || "").replace(/\s+/g, " ").trim(); }
/* Mô phỏng bàn phím mở: viewport co lại còn h px rồi bắn resize. */
function setInnerHeight(w, h) {
  try { Object.defineProperty(w, "innerHeight", { value: h, configurable: true }); } catch (e) {}
  try { w.dispatchEvent(new w.Event("resize")); } catch (e) {}
  return w.innerHeight;
}
function openGame(w, key) {
  const tab = q(w, '[data-tab="games"]');
  if (tab) tab.click();
  return tick(80).then(function () {
    /* Giải Đố + Rồng Lửa nằm trong cụm G1 (mặc định đóng) — mở cụm trước khi bấm. */
    if (key === "giaido" || key === "ronglua") {
      const g1 = q(w, "#gamesG1");
      if (g1 && !g1.open) { const sm = g1.querySelector(":scope > summary"); if (sm) sm.click(); }
      return tick(60);
    }
    return tick(0);
  }).then(function () {
    const btn = q(w, '[data-g71game="' + key + '"]');
    if (!btn) return null;
    btn.click();
    return tick(120).then(function () { return btn; });
  });
}
/* Khẳng định chung cho màn kết thúc v121: màn riêng, không phủ khung game. */
function checkEndScreenOwn(w, label) {
  const end = q(w, "#g71EndScreen");
  check(label + ": co man ket #g71EndScreen", !!end);
  check(label + ": man ket la con TRUC TIEP cua #g71Stage (man rieng trong luong san khau)",
    !!end && end.parentElement && end.parentElement.id === "g71Stage",
    "parent=" + (end && end.parentElement && (end.parentElement.id || end.parentElement.tagName)));
  const wrap = q(w, "#g71CanvasWrap");
  check(label + ": khung canvas AN (display:none) khi man ket hien — khong con gi de che",
    !!wrap && wrap.style.display === "none", "display=" + (wrap && wrap.style.display));
  check(label + ": man ket KHONG nam trong khung canvas (khong phu len khung game)",
    !!end && !(wrap && wrap.contains(end)));
  check(label + ": man ket cuon duoc neu dai hon man (overflow-y:auto)",
    !!end && end.style.overflowY === "auto", "overflowY=" + (end && end.style.overflowY));
  check(label + ": co nut Choi lai + Ve khu Tro choi", !!q(w, "#g71Replay") && !!q(w, "#g71Back"));
  check(label + ": khung canvas KHONG con hop phu cu (khong co rgba(4,6,15,.55) trong wrap)",
    !!wrap && wrap.innerHTML.indexOf("rgba(4,6,15,.55)") < 0);
}
function checkInputHiddenAtEnd(w, inputSel, label) {
  const inp = q(w, inputSel);
  check(label + ": o nhap AN (display:none) khi man ket hien — ban phim tu tat",
    !!inp && inp.style.display === "none", "display=" + (inp && inp.style.display));
  /* jsdom khong doi activeElement khi o nhap bi disabled (Giai Do khoa o
     nhap sau khi nop bai) — tren may that, o nhap an + disabled thi ban
     phim tu tat vi khong con o nhap dang focus ma go duoc; chap nhan
     disabled nhu mot dang "khong con go duoc". */
  check(label + ": o nhap KHONG con focus go duoc (het focus, hoac da disabled)",
    w.document.activeElement !== inp || !!inp.disabled,
    "active=" + (w.document.activeElement && w.document.activeElement.id) + " disabled=" + (inp && inp.disabled));
}

/* ---- Helpers mở thẻ từ EN (lấy từ probe v120, chỉ track EN) ---- */
function openVocabCardEn(w) {
  const d = w.document, app = d.querySelector("#app");
  const sw = d.querySelector('[data-track-switch="en"]');
  if (sw) sw.click();
  return tick(80).then(function () {
    const tab = d.querySelector('[data-tab="practice"]');
    if (tab) tab.click();
    return tick(80);
  }).then(function () {
    const g1 = app.querySelector('[data-g6="G1"]');
    if (!g1) return null;
    if (!g1.open) { const sm = g1.querySelector(":scope > summary"); if (sm) sm.click(); }
    return tick(60);
  }).then(function () {
    const vg = d.querySelector("#practiceGrpVocab");
    if (vg && !vg.open) { const vsm = vg.querySelector(":scope > summary"); if (vsm) vsm.click(); }
    return tick(60);
  }).then(function () {
    const btn = app.querySelector("#practiceGrpVocab [data-vocabset]") || app.querySelector("[data-vocabset]");
    if (!btn) return null;
    let n = btn.parentElement;
    while (n) {
      if (n.tagName === "DETAILS" && !n.open) { const sm = n.querySelector(":scope > summary"); if (sm) sm.click(); }
      n = n.parentElement;
    }
    return tick(40).then(function () { btn.click(); return tick(80).then(function () { return btn; }); });
  });
}
function answerChoiceEn(w, setIdx, pos, step) {
  const a = w.eval("(function(){return vkStepChoice('en', __TEST_CONTENT.vocab[" + setIdx + "].cards[" + pos + "], __TEST_CONTENT.vocab[" + setIdx + "].cards, " + pos + ", " + step + ").a;})()");
  const btn = q(w, '[data-vkchoice="' + a + '"]');
  if (!btn) throw new Error("không thấy nút lựa chọn đúng vkchoice=" + a);
  btn.click();
  return a;
}

(async function () {
  /* ================= A. Tĩnh ================= */
  check("A0 sw.js CACHE_VERSION la ielts-cache-v333; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.indexOf('"ielts-cache-v359"') >= 0);
  check("A1 viewport meta co interactive-widget=resizes-content (ban phim mo thi layout viewport co lai)",
    /<meta name="viewport"[^>]*interactive-widget=resizes-content/.test(htmlSrc));
  check("A2 endScreen moi: an khung canvas + o nhap, the ket la #g71EndScreen trong luong san khau",
    g71CommonSrc.indexOf("#g71EndScreen") >= 0
    && g71CommonSrc.indexOf('st.wrap.style.display = "none"') >= 0
    && g71CommonSrc.indexOf('ins[ii].style.display = "none"') >= 0
    && g71CommonSrc.indexOf('st.wrap.appendChild(box)') < 0);
  check("A3 openStage: co che do gon .g71-kb theo innerHeight < 560 + nghe visualViewport",
    g71CommonSrc.indexOf("g71-kb") >= 0 && g71CommonSrc.indexOf("innerHeight < 560") >= 0
    && g71CommonSrc.indexOf("visualViewport") >= 0 && g71CommonSrc.indexOf("g71StageKbCss") >= 0);
  check("A4 Giai Do: the cau hoi cuon duoc (overflow-y:auto + the con margin:auto)",
    g71GdSrc.indexOf("overflow-y:auto") >= 0 && g71GdSrc.indexOf("margin:auto;") >= 0
    && g71GdSrc.indexOf("align-items:flex-start") >= 0);
  check("A5 hoi quy v120b: CSS 4 o dap an to (.row.vk-choice-big column) con nguyen",
    /\.row\.vk-choice-big\{display:flex;flex-direction:column/.test(htmlSrc));
  check("A6 hoi quy v211: khoa tuan tu that (phOpenSym theo phNextSym, khong con stub return true) + nut Bo qua mau + huong dan cham phat am moi (SUA 17/11 v213: 'một thang, ba tầng' -> 'Cách chấm phát âm' o PRON_TIER_GUIDE_HTML) (SUA 23/12 v315 W1-B3: phOpenSym(sym, track)/phNextSym(track))",
    htmlSrc.indexOf("function phOpenSym(sym) { return true; }") < 0
    && htmlSrc.indexOf("function phOpenSym(sym, track)") >= 0 && htmlSrc.indexOf("function phNextSym(track)") >= 0 && htmlSrc.indexOf("phNextSym()") < 0 /* SUA 23/12 v315 W1-B3: phOpenSym(sym, track) o index.html:22707, phNextSym(track) o :22893 (duyet tcPhOrder() 43 am My, khong /ɒ/); moi callsite truyen track, khong con phNextSym() tran */
    && htmlSrc.indexOf("Bỏ qua mẫu này") >= 0 && htmlSrc.indexOf("Cách chấm phát âm") >= 0 && htmlSrc.indexOf("một thang, ba tầng") < 0);

  /* ================= B. Luyện Gõ (đường người dùng: hub → Chơi ngay) ================= */
  const dGo = loadWindow("en", true);
  check("B0 dom EN cam ung eval sach", dGo.evalOk, dGo.evalErr);
  const wGo = dGo.w;
  const goBtn = await openGame(wGo, "go");
  check("B1 mo duoc Luyen Go bang nut 'Choi ngay' trong hub Tro choi", !!goBtn && !!q(wGo, "#g71Stage"),
    "stage=" + !!q(wGo, "#g71Stage"));
  const goInput = q(wGo, "#g71TypeInput");
  check("B2 o nhap 'Cham de go' co mat + duoc focus khi vao tran", !!goInput && wGo.document.activeElement === goInput);
  /* Chế độ gọn khi viewport thấp. */
  const ih420 = setInnerHeight(wGo, 420);
  await tick(60);
  check("B3 viewport 420px (ban phim mo) -> san khau co class g71-kb", ih420 === 420 && q(wGo, "#g71Stage").classList.contains("g71-kb"),
    "innerHeight=" + ih420 + " cls=" + q(wGo, "#g71Stage").className);
  check("B3b co <style> che do gon #g71StageKbCss (thu hep tieu de/HUD/o nhap)",
    !!q(wGo, "#g71StageKbCss") && (q(wGo, "#g71StageKbCss").textContent || "").indexOf("#g71TypeInput") >= 0);
  setInnerHeight(wGo, 800);
  await tick(60);
  check("B3c viewport 800px tro lai -> tat class g71-kb", !q(wGo, "#g71Stage").classList.contains("g71-kb"));
  /* Gõ có ghi điểm không — bằng chứng trực tiếp cho vụ 0/20. */
  const stGo = wGo.G71LuyenGo._st;
  let ti = -1;
  for (let i = 0; i < stGo.words.length; i++) { const t = stGo.words[i].type || stGo.words[i].w; if (t.length >= 3) { ti = i; break; } }
  check("B4 co tu dai >=3 chu de go thu", ti >= 0);
  if (ti >= 0 && goInput) {
    stGo.words.forEach(function (wd, i) { wd.y = (i === ti) ? 0.3 : -1; wd.x = 0.5; });
    stGo.rocks.length = 0; stGo.graceUntil = 0;
    const tw0 = stGo.words[ti], w0 = tw0.type || tw0.w;
    for (let i = 0; i < w0.length; i++) {
      goInput.value = w0.slice(0, i + 1);
      goInput.dispatchEvent(new wGo.Event("input", { bubbles: true }));
    }
    await tick(80);
    check("B5 go het 1 tu bang o nhap that -> tu xong, +10 diem (duong ghi diem DUNG)",
      tw0.status === "done" && stGo.cleared === 1 && stGo.score === 10,
      "status=" + tw0.status + " cleared=" + stGo.cleared + " score=" + stGo.score);
  } else {
    check("B5 (bo qua vi thieu tu/o nhap)", false);
  }
  /* Ép thua để thấy màn kết thúc v121 (3 tim đã mất 0 — đặt 1 tim + cho từ rơi). */
  stGo.hearts = 1;
  stGo.words.forEach(function (wd) { if (wd.status === "falling") wd.y = 1.01; });
  await tick(500);
  check("B6 tran ket thuc (het tim) -> man ket hien", !!q(wGo, "#g71EndScreen") || stGo.over === "lose",
    "over=" + stGo.over + " end=" + !!q(wGo, "#g71EndScreen"));
  if (q(wGo, "#g71EndScreen")) {
    checkEndScreenOwn(wGo, "B7 man ket Luyen Go");
    checkInputHiddenAtEnd(wGo, "#g71TypeInput", "B8 man ket Luyen Go");
    const rp = q(wGo, "#g71Replay");
    if (rp) { rp.click(); await tick(150); }
    check("B9 bam 'Choi lai' -> san cu dong, tran moi mo (1 san khau, o nhap moi, diem 0)",
      qa(wGo, "#g71Stage").length === 1 && !!q(wGo, "#g71TypeInput")
      && wGo.G71LuyenGo._st && wGo.G71LuyenGo._st.cleared === 0 && wGo.G71LuyenGo._st.score === 0,
      "stages=" + qa(wGo, "#g71Stage").length + " cleared=" + (wGo.G71LuyenGo._st && wGo.G71LuyenGo._st.cleared));
  } else {
    check("B7 man ket Luyen Go: (bo qua — tran chua ket thuc)", false);
    check("B8 man ket Luyen Go: (bo qua — tran chua ket thuc)", false);
    check("B9 bam 'Choi lai': (bo qua — tran chua ket thuc)", false);
  }
  try { const ex = q(wGo, "#g71Exit"); if (ex) ex.click(); } catch (e) {}

  /* ================= C. Giải Đố ================= */
  const dGd = loadWindow("en", true);
  check("C0 dom EN cam ung eval sach", dGd.evalOk, dGd.evalErr);
  const wGd = dGd.w;
  const gdBtn = await openGame(wGd, "giaido");
  check("C1 mo duoc Giai Do bang nut 'Choi ngay' (mo cum G1 truoc vi nut nam trong details dong)",
    !!gdBtn && !!q(wGd, "#gdCard") && !!q(wGd, "#gdAnswer"), "card=" + !!q(wGd, "#gdCard"));
  const gdCard = q(wGd, "#gdCard");
  check("C2 the cau hoi cuon duoc: #gdCard overflow-y:auto + the con margin:auto",
    !!gdCard && gdCard.style.overflowY === "auto"
    && gdCard.firstElementChild && (gdCard.firstElementChild.style.margin || "").indexOf("auto") >= 0,
    "overflowY=" + (gdCard && gdCard.style.overflowY));
  setInnerHeight(wGd, 420);
  await tick(60);
  check("C3 viewport 420px -> san khau Giai Do co class g71-kb", q(wGd, "#g71Stage").classList.contains("g71-kb"));
  setInnerHeight(wGd, 800);
  await tick(60);
  const stGd = wGd.G71GiaiDo._st;
  const ansGd = wGd.G71GiaiDo.logic.current(stGd).answer;
  const gdInput = q(wGd, "#gdAnswer");
  check("C4 co dap an cau hien tai de go thu", typeof ansGd === "string" && ansGd.length > 0, "ans=" + ansGd);
  if (gdInput && ansGd) {
    gdInput.value = ansGd;
    q(wGd, "#gdSubmit").click();
    await tick(120);
    check("C5 go dung dap an -> +10 diem, phan hoi 'Đúng rồi'",
      stGd.score >= 10 && (q(wGd, "#gdFeedback") ? q(wGd, "#gdFeedback").textContent.indexOf("Đúng rồi") >= 0 : false),
      "score=" + stGd.score);
    const nx = q(wGd, "#gdNext");
    if (nx) { nx.click(); await tick(120); }
  } else {
    check("C5 (bo qua vi thieu o nhap/dap an)", false);
  }
  /* Trả lời sai 3 lần → hết tim → màn kết thúc. */
  let wrongDone = 0;
  for (let k = 0; k < 3; k++) {
    const inp = q(wGd, "#gdAnswer");
    const sub = q(wGd, "#gdSubmit");
    if (!inp || !sub) break;
    inp.value = "zzzqqq-khong-dung";
    sub.click();
    await tick(120);
    wrongDone++;
    const nx2 = q(wGd, "#gdNext");
    if (nx2) { nx2.click(); await tick(120); }
  }
  check("C6 tra loi sai 3 lan xong (hearts ve 0, tran ket thuc)", wrongDone === 3 && stGd.over === "lose",
    "wrongDone=" + wrongDone + " over=" + stGd.over + " hearts=" + stGd.hearts);
  if (q(wGd, "#g71EndScreen")) {
    checkEndScreenOwn(wGd, "C7 man ket Giai Do");
    checkInputHiddenAtEnd(wGd, "#gdAnswer", "C8 man ket Giai Do");
  } else {
    check("C7 man ket Giai Do: (bo qua — man ket chua hien)", false);
    check("C8 man ket Giai Do: (bo qua — man ket chua hien)", false);
  }
  try { const ex2 = q(wGd, "#g71Exit"); if (ex2) ex2.click(); } catch (e) {}

  /* ================= D. Rồng Lửa (cấu trúc sân + ô nhập) ================= */
  const dRl = loadWindow("en", true);
  check("D0 dom EN cam ung eval sach", dRl.evalOk, dRl.evalErr);
  const wRl = dRl.w;
  const rlBtn = await openGame(wRl, "ronglua");
  check("D1 mo duoc Rong Lua bang nut 'Choi ngay' (ban do hien)", !!rlBtn && !!q(wRl, "#g71Stage"),
    "stage=" + !!q(wRl, "#g71Stage"));
  check("D2 o nhap Rong Lua #rlTypeInput co trong san (an o che do ban do — dung thiet ke, chi hien khi vao tran)",
    !!q(wRl, "#rlTypeInput"), "display=" + (q(wRl, "#rlTypeInput") && q(wRl, "#rlTypeInput").style.display));
  check("D3 thanh he #rlElBar co trong san", !!q(wRl, "#rlElBar"));
  setInnerHeight(wRl, 420);
  await tick(60);
  check("D4 viewport 420px -> san khau Rong Lua co class g71-kb", q(wRl, "#g71Stage").classList.contains("g71-kb"));
  setInnerHeight(wRl, 800);
  await tick(60);
  check("D5 viewport 800px tro lai -> tat class g71-kb", !q(wRl, "#g71Stage").classList.contains("g71-kb"));
  try { const ex3 = q(wRl, "#g71Exit"); if (ex3) ex3.click(); await tick(60); } catch (e) {}
  check("D6 thoat san Rong Lua -> san bien mat", !q(wRl, "#g71Stage"));

  /* ================= E. Bước 5 thẻ từ EN ================= */
  const dVk = loadWindow("en", true);
  check("E0 dom EN cam ung eval sach", dVk.evalOk, dVk.evalErr);
  const wVk = dVk.w;
  const openedVk = await openVocabCardEn(wVk);
  check("E1 mo duoc the tu EN bang nut bo that trong G1", !!openedVk, String(openedVk));
  if (openedVk) {
    const setIdx = wVk.eval("curLesson.setIdx");
    const hn = q(wVk, "#vocabHeardNext"); if (hn) { hn.click(); await tick(60); }
    answerChoiceEn(wVk, setIdx, 0, 1); await tick(60);
    const nb1 = q(wVk, "#vocabChoiceNext"); if (nb1) { nb1.click(); await tick(60); }
    answerChoiceEn(wVk, setIdx, 0, 2); await tick(60);
    const nb2 = q(wVk, "#vocabChoiceNext"); if (nb2) { nb2.click(); await tick(60); }
    /* v124: #btnPronounce chi la nut guong (khong cham); cham tang 1 bang
       nut that #enT1Rec + stub SR — doc sai -> pronAttempted, hien
       #vocabPronNext, KHONG tu sang buoc go. Tu lay qua DOM #cardBig. */
    const wordVk = (q(wVk, "#cardBig") || {}).textContent || "";
    wVk.__srTx = "zzz-khong-dung";
    const t1r = q(wVk, "#enT1Rec"); if (t1r) { t1r.click(); await tick(200); }
    const t1res = (q(wVk, "#enT1Res") || {}).textContent || "";
    check("E1b buoc 4 (v124): doc sai bang tang 1 -> '✗ Máy chưa nghe ra từ' + hien nut Tiếp tục",
      t1res.indexOf("✗ Máy chưa nghe ra từ") >= 0 && !!q(wVk, "#vocabPronNext"),
      "word=" + wordVk + " res=" + t1res);
    const pn = q(wVk, "#vocabPronNext"); if (pn) { pn.click(); await tick(60); }
    const inp5 = q(wVk, "#vocabTypeInp");
    check("E2 buoc 5: co o go #vocabTypeInp (khong bi an/khoa)", !!inp5 && !inp5.disabled);
    if (inp5) {
      /* Viewport thấp: ô nhập vẫn trong DOM, không bị phần tử fixed nào đè —
         thanh trên + thanh dưới đã ẩn trong màn học (luật v120). */
      setInnerHeight(wVk, 420);
      await tick(60);
      let ancHidden = false;
      let n = inp5;
      while (n) { try { if (wVk.getComputedStyle(n).display === "none") { ancHidden = true; break; } } catch (e) {} n = n.parentElement; }
      check("E3 viewport 420px (ban phim mo): o go buoc 5 van thay duoc (khong co to tien display:none)",
        !ancHidden);
      check("E3b viewport 420px: thanh tren + thanh duoi van an trong man hoc",
        wVk.getComputedStyle(q(wVk, ".app-topbar")).display === "none"
        && wVk.getComputedStyle(q(wVk, "#bottombar")).display === "none");
      setInnerHeight(wVk, 800);
      await tick(60);
      const word = wVk.eval("__TEST_CONTENT.vocab[" + setIdx + "].cards[0].w");
      inp5.value = "zzz-khong-dung";
      q(wVk, "#vocabTypeCheck").click(); await tick(60);
      check("E4 buoc 5: go sai -> co phan hoi loi, chua xong the",
        !!q(wVk, "#vocabTypeWhy") && !q(wVk, "#vocabMultiFinish"));
      const inp5b = q(wVk, "#vocabTypeInp");
      if (inp5b) { inp5b.value = word; }
      q(wVk, "#vocabTypeCheck").click(); await tick(60);
      check("E5 buoc 5: go dung tu -> 'Đúng rồi ✓' + hien nut 'Tiếp tục →' (go o buoc 5 GHI DIEM)",
        (q(wVk, "#vocabTypeOk") ? q(wVk, "#vocabTypeOk").textContent.indexOf("Đúng rồi") >= 0 : false)
        && !!q(wVk, "#vocabMultiFinish"), "word=" + word);
    } else {
      check("E3 viewport 420px: (bo qua — khong co o go)", false);
      check("E3b viewport 420px: (bo qua — khong co o go)", false);
      check("E4 buoc 5: (bo qua — khong co o go)", false);
      check("E5 buoc 5: (bo qua — khong co o go)", false);
    }
  } else {
    check("E2 buoc 5: (bo qua — khong mo duoc the)", false);
    check("E3 viewport 420px: (bo qua — khong mo duoc the)", false);
    check("E3b viewport 420px: (bo qua — khong mo duoc the)", false);
    check("E4 buoc 5: (bo qua — khong mo duoc the)", false);
    check("E5 buoc 5: (bo qua — khong mo duoc the)", false);
  }

  console.log("\nV121_SUMMARY passes=" + pass + " fails=" + fail);
  if (failures.length) console.log("FAILURES: " + failures.join(" | "));
  process.exit(fail ? 1 : 0);
})().catch(function (e) { console.log("PROBE_ERR " + (e && e.stack || e)); process.exit(2); });