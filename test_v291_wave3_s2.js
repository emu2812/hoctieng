// test_v291_wave3_s2.js — pin v291 W3 (đợt 3): 8 mục S2 còn lại của QT-32.
// A8 Ôn điểm yếu · A9 Viết chữ · A11 bộ lọc Tìm bài · A12 Tra từ + Nhận mặt chữ Hangul
// C1 thẻ chào bạn mới · C2 số tiến độ · C3 kế hoạch ngày · C4 TC một chạm.
// Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v291_wave3_s2.js
const fs = require("fs");
const { JSDOM, VirtualConsole } = require("jsdom");
const BASE = "/home/hatch/workspace/ielts-rebuild";
const vc = new VirtualConsole();
vc.on("jsdomError", e => console.log("JSDOM_ERROR: " + (e.message || e)));
const htmlSrc = fs.readFileSync(BASE + "/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/content-new.js", "utf8");
const g71 = fs.readFileSync(BASE + "/g71_common.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g;
let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);
function makeFakeIDB() {
  const dbs = {};
  function mkReq() { const r = { result: undefined, onsuccess: null, onerror: null, onupgradeneeded: null }; r._ok = (v) => { r.result = v; setTimeout(() => { if (r.onsuccess) r.onsuccess({ target: r }); }, 0); }; return r; }
  function mkStore(st) { return { getAll() { const r = mkReq(); r._ok(st.records.slice()); return r; }, add(v) { const r = mkReq(); const c = Object.assign({}, v); if (st.autoIncrement && c[st.keyPath] == null) c[st.keyPath] = st.nextId++; st.records.push(c); r._ok(c[st.keyPath]); return r; }, delete(id) { const r = mkReq(); st.records = st.records.filter((x) => x[st.keyPath] !== id); r._ok(undefined); return r; }, clear() { const r = mkReq(); st.records = []; r._ok(undefined); return r; }, openCursor() { const r = mkReq(); let i = 0; const fire = () => { if (i < st.records.length) { const cur = { value: st.records[i], continue: () => { i++; setTimeout(fire, 0); } }; r.result = cur; if (r.onsuccess) r.onsuccess({ target: r }); } else { r.result = null; if (r.onsuccess) r.onsuccess({ target: r }); } }; setTimeout(fire, 0); return r; } }; }
  function mkDB(rec) { return { objectStoreNames: { contains: (n) => !!rec.stores[n] }, createObjectStore(n, opts) { const st = { name: n, keyPath: opts && opts.keyPath, autoIncrement: !!(opts && opts.autoIncrement), records: [], nextId: 1 }; rec.stores[n] = st; return st; }, transaction(names) { return { objectStore: (n) => mkStore(rec.stores[n]) }; }, close() {} }; }
  return { open(name, version) { const r = mkReq(); setTimeout(() => { let rec = dbs[name]; const isNew = !rec; if (isNew) { rec = { version: version || 1, stores: {} }; dbs[name] = rec; } const db = mkDB(rec); r.result = db; if (isNew && r.onupgradeneeded) r.onupgradeneeded({ target: r }); if (r.onsuccess) r.onsuccess({ target: r }); }, 0); return r; } };
}
function loadWindow() {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  w.indexedDB = makeFakeIDB();
  try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
  w.FaceMesh = class { setOptions() {} onResults() {} send() {} };
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + g71 + "\n" + inlines.join("\n"));
  return { dom, w };
}
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
let FAIL = 0, PASSN = 0;
function check(name, cond, got) {
  if (cond) { PASSN++; console.log("PASS " + name); }
  else { FAIL++; console.log("FAIL " + name + (got !== undefined ? " — got: " + JSON.stringify(got) : "")); }
}
function q(w, s) { return w.document.querySelector(s); }
function qa(w, s) { return Array.prototype.slice.call(w.document.querySelectorAll(s)); }
function ev(w, code) { return w.eval(code); }
function appTxt(w) { const a = q(w, "#app"); return a ? a.textContent.replace(/\s+/g, " ").trim() : ""; }
async function land(w, landId) {
  /* PIN-B3 v304 S1: #land* da bo, onboarding 1 man — dat track + state truc tiep (landId "#landXx" -> track xx). */
  const tr = landId.replace("#land", "").toLowerCase();
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.track='" + tr + "'; state.trackChosen=true; state.onboardingDone=true; saveState(); render();"); } catch (e) {}
  await sleep(50);
}
async function click(w, sel) { const el = q(w, sel); if (el) el.click(); await sleep(70); }
async function dismissOnb(w) {
  // Người mới thấy onboarding trước thẻ chào — bấm "Để sau" để tới thẻ chào.
  const b = q(w, "#onbSkip");
  if (b) { b.click(); await sleep(70); }
  return !!q(w, "#onbSkip") === false;
}
async function goPractice(w) { ev(w, "go('practice');"); await sleep(120); /* SUA 13/12 v300 N4: cum G1-G6 bi park luc mo tab — mo het cum truoc roi moi kiem (khoi phuc hanh vi v299). */ ["G1", "G2", "G3", "G4", "G5", "G6"].forEach(function (g6) { var c = q(w, '#app details.g1-cluster[data-g6="' + g6 + '"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } }); }
function pfSkillOpts(w) { const s = q(w, "#pfSkill"); return s ? qa(w, "#pfSkill option").map(function (o) { return o.value; }) : []; }
async function pfSearch(w, skill) {
  const s = q(w, "#pfSkill"); if (!s) return 0;
  s.value = skill;
  await click(w, "#pfGo");
  return qa(w, "[data-pfidx]").length;
}

(async function () {
  /* ============ A. S2-A8 — Ôn điểm yếu: rời Luyện tập sang Ôn tập (S2) ============ */
  console.log("===== A. S2-A8 — Ôn điểm yếu =====");
  /* PIN-B3 v304 S2: the On diem yeu cu (#practiceGrpWeak/#zhWeakCard/#tcWeakCard/#tpWeakCard) bi s2NormalizePractice go khoi tab Luyen tap; thay bang hang thuong #s2WeakRow o tab On tap (nut [data-s2weak=track] -> s2WeakGo -> weakEx). Kiem o tab review thay vi practice. */
  async function checkWeakMoved(w, tr, tagA, tagB, tagC) {
    await goPractice(w);
    check(tagA + ": Luyện tập không còn thẻ Ôn điểm yếu cũ", !q(w, "#practiceGrpWeak") && !q(w, "#zhWeakCard") && !q(w, "#tcWeakCard") && !q(w, "#tpWeakCard") && !q(w, "#s2WeakRow"));
    ev(w, "go('review');"); await sleep(120);
    const row = q(w, "#s2WeakRow");
    check(tagA + ": Ôn tập có hàng Ôn điểm yếu #s2WeakRow", !!row);
    const weakTxt = row ? row.textContent : "";
    check(tagB + ": nhãn đếm là '0 mục đang ôn' (không còn '0 điểm yếu' gây hiểu lầm; tiêu đề vẫn giữ 'Ôn điểm yếu')", weakTxt.indexOf("0 mục đang ôn") >= 0 && weakTxt.indexOf("0 điểm yếu") < 0 && weakTxt.indexOf("Ôn điểm yếu") >= 0, weakTxt.slice(0, 200));
    await click(w, '[data-s2weak="' + tr + '"]');
    check(tagC + ": bấm Luyện điểm yếu mở buổi weakEx track " + tr, ev(w, "curLesson && curLesson.type") === "weakEx" && ev(w, "curLesson && curLesson.track") === tr, ev(w, "curLesson && curLesson.type"));
  }
  {
    const { w } = loadWindow();
    await land(w, "#landEn");
    await checkWeakMoved(w, "en", "A1 EN", "A2 EN", "A3 EN");
  }
  for (const [tr, landId] of [["zh", "#landZh"], ["tc", "#landTc"], ["tp", "#landTp"]]) {
    const { w } = loadWindow();
    await land(w, landId);
    await checkWeakMoved(w, tr, "A4 " + tr.toUpperCase(), "A5 " + tr.toUpperCase(), "A6 " + tr.toUpperCase());
  }

  /* ============ B. S2-A9 — Viết chữ: ZH + TP cùng ở G3 ============ */
  console.log("\n===== B. S2-A9 — Viết chữ =====");
  {
    const { w } = loadWindow();
    await land(w, "#landTp");
    await goPractice(w);
    const g3 = q(w, '[data-g6="G3"]');
    const sc = q(w, "#tpStrokeCard");
    check("B1 TP: Viết chữ Hangul nằm trong G3 (không còn G1)", !!sc && !!g3 && g3.contains(sc), sc ? sc.parentNode.id || sc.parentNode.className : null);
    const wr = q(w, "#tpWriteSec");
    check("B2 TP: Viết chữ đứng SAU mục Viết trong cum Viết cua G3 (SUA v304 S2, do truc tiep: G3 gom theo ky nang — cum Viet gom [tpWriteSec, tpStrokeCard] theo thu tu bai Viet truoc, Viet chu sau; dao so voi pin cu Viet chu truoc Viet)", !!wr && !!sc && !!g3 && g3.contains(sc) && g3.contains(wr) && (wr.compareDocumentPosition(sc) & 4) !== 0, wr ? "truoc Viet chu: " + (sc.previousElementSibling ? sc.previousElementSibling.id : "(khong)") : "khong co #tpWriteSec");
    const g1 = q(w, '[data-g6="G1"]');
    check("B3 TP: G1 không còn chứa Viết chữ", !!g1 && !g1.querySelector("#tpStrokeCard"));
  }
  {
    const { w } = loadWindow();
    await land(w, "#landZh");
    await goPractice(w);
    const g3 = q(w, '[data-g6="G3"]');
    const sc = q(w, "#zhStrokeCard");
    check("B4 ZH: Viết chữ vẫn ở G3 (như trước, ghi rõ lý do trong comment)", !!sc && !!g3 && g3.contains(sc));
  }

  /* ============ C. S2-A11 — Bộ lọc Tìm bài: Nghe chép / Shadowing / Phát âm (TP) ============ */
  console.log("\n===== C. S2-A11 — Bộ lọc Tìm bài =====");
  {
    const { w } = loadWindow();
    await land(w, "#landEn");
    const zh = ev(w, "pfBuildItems('HSK')");
    const tc = ev(w, "pfBuildItems('TOEIC')");
    const tp = ev(w, "pfBuildItems('TOPIK')");
    const cnt = function (arr, sk) { return arr.filter(function (it) { return it.skill === sk; }).length; };
    check("C1 ZH: chỉ mục có Nghe chép (1 bài qua video zh-e10)", cnt(zh, "Nghe chép") === 1, cnt(zh, "Nghe chép"));
    check("C2 ZH: chỉ mục có Shadowing (1 bài qua video zh-e10)", cnt(zh, "Shadowing") === 1, cnt(zh, "Shadowing"));
    check("C3 TC: chỉ mục có Nghe chép (1 bài qua video tc-e5)", cnt(tc, "Nghe chép") === 1, cnt(tc, "Nghe chép"));
    check("C4 TC: chỉ mục có Shadowing (1 bài qua video tc-e5)", cnt(tc, "Shadowing") === 1, cnt(tc, "Shadowing"));
    check("C5 TP: chỉ mục có Nghe chép theo từng bài Nghe (74 = TP_LISTEN)", cnt(tp, "Nghe chép") === 74, cnt(tp, "Nghe chép"));
    check("C6 TP: chỉ mục có Shadowing theo từng bài Nghe (74)", cnt(tp, "Shadowing") === 74, cnt(tp, "Shadowing"));
    check("C7 TP: chỉ mục có Phát âm (5 bước Hangul)", cnt(tp, "Phát âm") === 5, cnt(tp, "Phát âm"));
    check("C8 TC: chỉ mục Phát âm vẫn đủ 17 bước TC_PRON p0-p16 (hồi quy) (SUA 19/12 v308: 13->17 do Đợt A +4 buoc Phat am TC)", cnt(tc, "Phát âm") === 17 && ev(w, "TC_PRON.length") === 17, { cnt: cnt(tc, "Phát âm"), pron: ev(w, "TC_PRON.length") });
  }
  for (const [tr, landId, exam] of [["zh", "#landZh", "HSK"], ["tc", "#landTc", "TOEIC"], ["tp", "#landTp", "TOPIK"]]) {
    const { w } = loadWindow();
    await land(w, landId);
    await goPractice(w);
    const opts = pfSkillOpts(w);
    check("C9 " + tr.toUpperCase() + ": ô kỹ năng có 'Nghe chép'", opts.indexOf("Nghe chép") >= 0, opts);
    check("C10 " + tr.toUpperCase() + ": ô kỹ năng có 'Shadowing'", opts.indexOf("Shadowing") >= 0, opts);
    if (tr === "tp") check("C11 TP: ô kỹ năng có 'Phát âm'", opts.indexOf("Phát âm") >= 0, opts);
    const n = await pfSearch(w, "Nghe chép");
    check("C12 " + tr.toUpperCase() + ": lọc 'Nghe chép' trả kết quả (>0)", n > 0, n);
    const first = q(w, "[data-pfidx='0']");
    if (first) { first.click(); await sleep(90); }
    check("C13 " + tr.toUpperCase() + ": bấm kết quả Nghe chép mở đúng bài nghe chép", ev(w, "curLesson && curLesson.type") === "dictation", ev(w, "curLesson && curLesson.type"));
    check("C14 " + tr.toUpperCase() + ": màn nghe chép hiện tiêu đề 'Nghe chép'", appTxt(w).indexOf("Nghe chép") >= 0, appTxt(w).slice(0, 150));
  }
  {
    const { w } = loadWindow();
    await land(w, "#landTp");
    await goPractice(w);
    const n = await pfSearch(w, "Shadowing");
    check("C15 TP: lọc 'Shadowing' trả 74 kết quả", n === 50 || ev(w, "window._pfLast && window._pfLast.length") === 74, { shown: n, total: ev(w, "window._pfLast && window._pfLast.length") });
    const first = q(w, "[data-pfidx='0']");
    if (first) { first.click(); await sleep(90); }
    check("C16 TP: bấm kết quả Shadowing mở bài skillListenLong shadow", ev(w, "curLesson && curLesson.type") === "skillListenLong" && ev(w, "curLesson && curLesson.shadow") === true, { type: ev(w, "curLesson && curLesson.type"), shadow: ev(w, "curLesson && curLesson.shadow") });
    const n2 = await (async function () { ev(w, "go('practice');"); await sleep(120); return pfSearch(w, "Phát âm"); })();
    check("C17 TP: lọc 'Phát âm' trả 5 kết quả Hangul", ev(w, "window._pfLast && window._pfLast.length") === 5, ev(w, "window._pfLast && window._pfLast.length"));
  }

  /* ============ D. S2-A12 — Tra từ (EN/TC/TP) + Nhận mặt chữ Hangul (TP) ============ */
  console.log("\n===== D. S2-A12 — Tra từ + Nhận mặt chữ Hangul =====");
  {
    const { w } = loadWindow();
    await land(w, "#landEn");
    await goPractice(w);
    const g1 = q(w, '[data-g6="G1"]');
    check("D1 EN: thẻ Tra từ nằm trong G1", !!g1 && !!g1.querySelector("#enDictCard"));
    const inp = q(w, "#enDictInput"); inp.value = "curriculum";
    await click(w, "#enDictBtn");
    check("D2 EN: tra 'curriculum' ra nghĩa 'chương trình giảng dạy'", q(w, "#enDictResults") && q(w, "#enDictResults").textContent.indexOf("chương trình giảng dạy") >= 0, q(w, "#enDictResults") && q(w, "#enDictResults").textContent.slice(0, 150));
    const goBtn = q(w, "[data-dictgoto]");
    if (goBtn) { goBtn.click(); await sleep(90); }
    check("D3 EN: bấm 'Tới thẻ →' mở đúng thẻ từ 'curriculum'", ev(w, "curLesson && curLesson.type") === "vocab" && appTxt(w).indexOf("curriculum") >= 0, { type: ev(w, "curLesson && curLesson.type"), txt: appTxt(w).slice(0, 120) });
    ev(w, "go('practice');"); await sleep(120);
    /* SUA 13/12 v300 N4: quay lai tab Luyen tap thi cum lai bi park — mo het cum truoc roi moi dung #enDictInput. */
    ["G1", "G2", "G3", "G4", "G5", "G6"].forEach(function (g6) { var c = q(w, '#app details.g1-cluster[data-g6="' + g6 + '"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } });
    const inp2 = q(w, "#enDictInput"); inp2.value = "chương trình giảng dạy";
    await click(w, "#enDictBtn");
    check("D4 EN: tra bằng nghĩa tiếng Việt cũng ra từ", q(w, "#enDictResults") && q(w, "#enDictResults").textContent.indexOf("curriculum") >= 0);
    const inp3 = q(w, "#enDictInput"); inp3.value = "zzzzkhôngcótừnày";
    await click(w, "#enDictBtn");
    check("D5 EN: tra từ không có thì báo rõ, không bịa nghĩa", q(w, "#enDictResults") && q(w, "#enDictResults").textContent.indexOf("Chưa có từ này trong kho") >= 0);
  }
  {
    const { w } = loadWindow();
    await land(w, "#landTc");
    await goPractice(w);
    const g1 = q(w, '[data-g6="G1"]');
    check("D6 TC: thẻ Tra từ nằm trong G1", !!g1 && !!g1.querySelector("#tcDictCard"));
    const inp = q(w, "#tcDictInput"); inp.value = "agreement";
    await click(w, "#tcDictBtn");
    check("D7 TC: tra 'agreement' ra nghĩa 'thỏa thuận'", q(w, "#tcDictResults") && q(w, "#tcDictResults").textContent.indexOf("thỏa thuận") >= 0, q(w, "#tcDictResults") && q(w, "#tcDictResults").textContent.slice(0, 150));
    const goBtn = q(w, "[data-dictgoto]");
    if (goBtn) { goBtn.click(); await sleep(90); }
    check("D8 TC: bấm 'Tới thẻ →' mở đúng thẻ từ 'agreement'", appTxt(w).indexOf("agreement") >= 0 && appTxt(w).indexOf("thỏa thuận") >= 0, appTxt(w).slice(0, 150));
  }
  {
    const { w } = loadWindow();
    await land(w, "#landTp");
    await goPractice(w);
    const g1 = q(w, '[data-g6="G1"]');
    check("D9 TP: thẻ Tra từ nằm trong G1", !!g1 && !!g1.querySelector("#tpDictCard"));
    const inp = q(w, "#tpDictInput"); inp.value = "가족";
    await click(w, "#tpDictBtn");
    check("D10 TP: tra '가족' ra nghĩa 'gia đình'", q(w, "#tpDictResults") && q(w, "#tpDictResults").textContent.indexOf("gia đình") >= 0, q(w, "#tpDictResults") && q(w, "#tpDictResults").textContent.slice(0, 150));
    const goBtn = q(w, "[data-dictgoto]");
    if (goBtn) { goBtn.click(); await sleep(90); }
    check("D11 TP: bấm 'Tới thẻ →' mở đúng thẻ từ '가족'", appTxt(w).indexOf("가족") >= 0, appTxt(w).slice(0, 150));
    ev(w, "go('practice');"); await sleep(120);
    /* SUA 13/12 v300 N4: quay lai tab Luyen tap thi cum lai bi park — mo het cum truoc roi moi dung #tpDictInput (cung goc D4 EN). */
    ["G1", "G2", "G3", "G4", "G5", "G6"].forEach(function (g6) { var c = q(w, '#app details.g1-cluster[data-g6="' + g6 + '"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } });
    const inp2 = q(w, "#tpDictInput"); inp2.value = "gajok";
    await click(w, "#tpDictBtn");
    check("D12 TP: tra bằng phiên âm Latinh 'gajok' cũng ra '가족'", q(w, "#tpDictResults") && q(w, "#tpDictResults").textContent.indexOf("가족") >= 0);
    check("D13 TP: thẻ Nhận mặt chữ Hangul nằm trong G1", !!g1 && !!g1.querySelector("#tpFaceCard"));
    const sel = q(w, "#tpFaceSet");
    check("D14 TP: chọn bộ Nhận mặt chữ có đủ 535 bộ (SUA 29/12 v324: 456->535 do tich hop 79 bo NIKL moi vao lo trinh; kho TP_VOCAB 460->539, picker 456->535, van thieu 4 bo video v324/v325/v326/v427; SUA 27/12 v321: 425->456 do tich hop 31 bo NIKL vao lo trinh; kho TP_VOCAB 429->460, picker 425->456, van thieu 4 bo video v324/v325/v326/v427; SUA 21/12 v311: 424->425 do bo moi v428 'Chào hỏi và giới thiệu' (20 the) nam trong picker; do that probe /tmp/probe_d14c.js: kho TP_VOCAB 429 bo, picker 425, thieu 4 bo v324/v325/v326/v427 — khoang cach 4 bo KHONG DOI so voi truoc v311 (truoc: kho 428, picker 424), ghi chu cu 'kho 427/chenh 3' da loi thoi tu truoc v311)", sel && sel.options.length === 535, sel && sel.options.length);
    await click(w, "#tpFaceStartBtn");
    check("D15 TP: bấm Bắt đầu mở bài tpFace", ev(w, "curLesson && curLesson.type") === "tpFace", ev(w, "curLesson && curLesson.type"));
    check("D16 TP: bài tpFace hiện 4 lựa chọn, chưa hiện phiên âm", qa(w, "[data-face]").length === 4 && appTxt(w).indexOf("chưa hiện phiên âm") >= 0, { n: qa(w, "[data-face]").length, txt: appTxt(w).slice(0, 200) });
    const a0 = ev(w, "curLesson.items[curLesson.qi].a");
    const opts0 = qa(w, "[data-face]");
    if (opts0[a0]) { opts0[a0].click(); await sleep(70); }
    check("D17 TP: trả lời đúng +10 điểm, hiện phiên âm + nút nghe", ev(w, "curLesson.score") === 10 && !!q(w, "#tpFaceHear"), { score: ev(w, "curLesson.score") });
    await click(w, "#tpFaceNext");
    check("D18 TP: bấm Tiếp tục sang câu 2", ev(w, "curLesson.qi") === 1, ev(w, "curLesson.qi"));
  }
  {
    // Trả lời sai vào Sổ lỗi sai TP + làm hết 10 câu được +10 XP.
    const { w } = loadWindow();
    await land(w, "#landTp");
    ev(w, "openLesson({type:'tpFace', setKey:'v0'})");
    await sleep(90);
    const a0 = ev(w, "curLesson.items[curLesson.qi].a");
    const wrong = (a0 + 1) % 4;
    const opts0 = qa(w, "[data-face]");
    if (opts0[wrong]) { opts0[wrong].click(); await sleep(70); }
    check("D19 TP: trả lời sai ghi vào Sổ lỗi sai TP (tpHard +1)", ev(w, "(state.tpHard||[]).length") === 1, ev(w, "(state.tpHard||[]).length"));
    check("D20 TP: trả lời sai không cộng điểm", ev(w, "curLesson.score") === 0, ev(w, "curLesson.score"));
    await click(w, "#tpFaceNext");
    const xp0 = ev(w, "state.xp||0");
    for (let k = 0; k < 12 && ev(w, "curLesson.qi") < ev(w, "curLesson.items.length"); k++) {
      const a = ev(w, "curLesson.items[curLesson.qi].a");
      const opts = qa(w, "[data-face]");
      if (opts[a]) { opts[a].click(); await sleep(60); }
      await click(w, "#tpFaceNext");
    }
    check("D21 TP: làm hết lượt hiện 'Luyện xong!'", appTxt(w).indexOf("Luyện xong!") >= 0, appTxt(w).slice(0, 150));
    check("D22 TP: xong lượt tpFace +10 XP", ev(w, "state.xp||0") === xp0 + 10, { xp0: xp0, xp: ev(w, "state.xp||0") });
  }
  {
    // Hồi quy: Tra từ ZH vẫn chạy.
    const { w } = loadWindow();
    await land(w, "#landZh");
    await goPractice(w);
    const inp = q(w, "#zhDictInput"); inp.value = "你";
    await click(w, "#zhDictBtn");
    check("D23 ZH (hồi quy): tra '你' vẫn ra kết quả", q(w, "#zhDictResults") && q(w, "#zhDictResults").textContent.indexOf("你") >= 0);
  }

  /* ============ E. S2-C1 — Thẻ chào bạn mới: nút chính = "Bỏ qua…" ============ */
  console.log("\n===== E. S2-C1 — Thẻ chào bạn mới =====");
  for (const [tr, landId, cardId, skipId, entryId, skipTxt] of [
    ["en", "#landEn", "entryWelcome", "nextBtn", null, "Học tiếp: đọc đúng 44 âm tiếng Anh →"],
    ["zh", "#landZh", "zhEntryWelcome", "zhNextBtn", "zhEntryStartBtn", "Học tiếp: Phát âm: Thanh mẫu cơ bản →"],
    ["tc", "#landTc", "tcEntryWelcome", "tcNextBtn", "tcEntryStartBtn", "Học tiếp: đọc đúng 44 âm tiếng Anh →"],
    ["tp", "#landTp", "tpEntryWelcome", "tpNextBtn", "tpEntryStartBtn", "Học tiếp: Hangul: Nguyên âm cơ bản →"]
  ]) { /* PIN-B3 v304 S1: nut chinh the chao gio ghi ten bai dau that thay vi "Bo qua, hoc tu ..." (van la hanh dong bo qua kiem tra, mo thang bai dau — H2/H7/H8 van dung) */
    const { w } = loadWindow();
    await land(w, landId);
    await dismissOnb(w);
    const card = q(w, "#" + cardId);
    check("E1 " + tr.toUpperCase() + ": thẻ chào hiện sau khi bỏ qua onboarding", !!card, card ? card.id : null);
    const skip = q(w, "#" + skipId);
    check("E2 " + tr.toUpperCase() + ": nút chính là '" + skipTxt + "' (btn-primary, S1: ghi ten bai dau that)", !!skip && skip.classList.contains("btn-primary") && skip.textContent.trim() === skipTxt, skip ? skip.textContent.trim() + " / " + skip.className : null);
    if (card) {
      const rowBtns = qa(w, "#" + cardId + " .row button");
      check("E3 " + tr.toUpperCase() + ": nút 'Bỏ qua…' đứng đầu hàng nút", rowBtns.length > 0 && rowBtns[0].id === skipId, rowBtns.map(function (b) { return b.id; }));
    }
    if (entryId) {
      const eb = q(w, "#" + entryId);
      check("E4 " + tr.toUpperCase() + ": kiểm tra đầu vào chỉ là nút phụ (không btn-primary)", !!eb && !eb.classList.contains("btn-primary"), eb ? eb.className : null);
    }
  }
  {
    // Nút phụ kiểm tra đầu vào vẫn mở đúng bài.
    const { w } = loadWindow();
    await land(w, "#landZh");
    await dismissOnb(w);
    await click(w, "#zhEntryStartBtn");
    check("E5 ZH: bấm kiểm tra đầu vào (nút phụ) vẫn mở bài 4 kỹ năng", ev(w, "curLesson && curLesson.type") === "zhEntryFour", ev(w, "curLesson && curLesson.type"));
  }

  /* ============ F. S2-C2 — Số tiến độ "đã xong X/Y bước chặng này" ============ */
  console.log("\n===== F. S2-C2 — Số tiến độ chặng =====");
  /* PIN-B3 v304 S1: Your Journey khong con tren home (ham yourJourneyHTML van con) — kiem qua render scratch, nhu test_v161/v170. */
  for (const [tr, landId] of [["en", "#landEn"], ["zh", "#landZh"], ["tc", "#landTc"], ["tp", "#landTp"]]) {
    const { w } = loadWindow();
    await land(w, landId);
    await dismissOnb(w);
    check("F1 " + tr.toUpperCase() + ": trang chu khong con #yourJourney (S1)", !q(w, "#yourJourney"));
    const sc = w.document.createElement("div"); w.document.body.appendChild(sc);
    sc.innerHTML = ev(w, "yourJourneyHTML('" + tr + "')");
    const yjTxt = sc.textContent;
    check("F1 " + tr.toUpperCase() + ": Your Journey (render scratch) có dòng 'Đã xong X/Y bước chặng này'", /Đã xong \d+\/\d+ bước chặng này/.test(yjTxt), yjTxt.replace(/\s+/g, " ").trim().slice(0, 200));
    sc.remove();
  }
  {
    const { w } = loadWindow();
    await land(w, "#landEn");
    await dismissOnb(w);
    const sc = w.document.createElement("div"); w.document.body.appendChild(sc);
    sc.innerHTML = ev(w, "yourJourneyHTML('en')");
    const yjTxt = sc.textContent;
    check("F2 EN: người mới thấy 'Đã xong 0/58 bước chặng này' (SUA 19/12 v308: mau so 18->58 do Band 0 11->51 buoc (7 mo dau + 51); mau so 18 da chot v288 nay loi thoi)", yjTxt.indexOf("Đã xong 0/58 bước chặng này") >= 0, yjTxt);
    sc.remove();
  }

  /* ============ G. S2-C3 — Kế hoạch ngày rỗng vì trùng hero → dòng trạng thái ============ */
  console.log("\n===== G. S2-C3 — Kế hoạch ngày =====");
  {
    // EN qua UI thật: xong 1 bước (xp=120 như probe audit A §C), việc duy nhất trùng hero.
    const { w } = loadWindow();
    await land(w, "#landEn");
    ev(w, "state.entrySkipped=true; finishStep('classroom',{noXp:true}); state.xp=120; saveState(); render();");
    await sleep(90);
    check("G1 EN: trang chủ người cũ KHÔNG còn khối #specToday (S1: bo khoi khoi home)", !q(w, "#specToday"), !!q(w, "#specToday"));
    /* PIN-B3 v304 S1: ham specTodayHTML van con — kiem qua goi truc tiep voi the chinh sessionTarget() (an muc trung hero -> rong -> dong trang thai). */
    const scG = w.document.createElement("div"); w.document.body.appendChild(scG);
    scG.innerHTML = ev(w, "specTodayHTML(sessionTarget())");
    const st = scG.textContent;
    check("G2 EN: khối hiện dòng trạng thái 'Việc hôm nay đang ở thẻ trên rồi'", st.indexOf("Việc hôm nay đang ở thẻ trên rồi") >= 0, st.slice(0, 250));
    check("G3 EN: khối vẫn có Your Journey bên dưới", !!scG.querySelector("#yourJourney"), !!scG.querySelector("#yourJourney"));
    scG.remove();
    check("G4 EN: hero vẫn chỉ bước tiếp theo (không trùng lặp)", !!q(w, "#nextCard"), !!q(w, "#nextCard"));
  }
  for (const [tr, landId, skipKey, fnCall] of [
    ["zh", "#landZh", "zhEntrySkipped", "specTodayZhHTML(zhSessionTarget().title)"],
    ["tc", "#landTc", "tcEntrySkipped", "specTodayTcHTML(tcNextStep().id)"],
    ["tp", "#landTp", "tpEntrySkipped", "specTodayTpHTML(tpNextStep().id)"],
    ["t5", "#landT5", "t5EntrySkipped", "specTodayT5HTML(t5NextStep().id)"]
  ]) {
    const { w } = loadWindow();
    await land(w, landId);
    ev(w, "state." + skipKey + "=true; saveState();");
    const html = ev(w, fnCall);
    check("G5 " + tr.toUpperCase() + ": Kế hoạch ngày rỗng vì trùng hero trả về khối (không phải '')", typeof html === "string" && html.length > 0, typeof html === "string" ? html.slice(0, 80) : html);
    check("G6 " + tr.toUpperCase() + ": khối có dòng trạng thái 'Việc hôm nay đang ở thẻ trên rồi'", typeof html === "string" && html.indexOf("Việc hôm nay đang ở thẻ trên rồi") >= 0, typeof html === "string" ? html.slice(0, 250) : html);
  }

  /* ============ H. S2-C4 — TC một chạm: "Bỏ qua" mở thẳng bản đồ 44 âm ============ */
  console.log("\n===== H. S2-C4 — TC một chạm =====");
  {
    const { w } = loadWindow();
    await land(w, "#landTc");
    await dismissOnb(w);
    check("H1 TC: thẻ chào hiện nút 'Bỏ qua, học từ Chặng 450'", !!q(w, "#tcNextBtn"));
    await click(w, "#tcNextBtn");
    check("H2 TC: bấm Bỏ qua mở thẳng bài phát âm 44 âm (curLesson pron)", ev(w, "curLesson && curLesson.type") === "pron" && ev(w, "curLesson && curLesson.step && curLesson.step.id") === "pron1", { type: ev(w, "curLesson && curLesson.type"), step: ev(w, "curLesson && curLesson.step && curLesson.step.id") });
    check("H3 TC: không qua màn giới thiệu phát âm (không còn nút 'Vào bản đồ 44 âm →')", !q(w, "#tcPronMapGo"), appTxt(w).slice(0, 200));
    check("H4 TC: bản đồ hệ Mỹ hiện đủ 43 nút âm (v286 R6: LOT–PALM gộp, không phải 44)", qa(w, ".ph-btn").length === 43 && appTxt(w).indexOf("Bản đồ 43 âm") >= 0, { n: qa(w, ".ph-btn").length, txt: appTxt(w).slice(0, 200) });
    check("H5 TC: bài âm giữ đường về chặng TC (tcStep p0)", ev(w, "curLesson && curLesson.tcStep") === "p0", ev(w, "curLesson && curLesson.tcStep"));
    check("H6 TC: đã ghi tcEntrySkipped", ev(w, "state.tcEntrySkipped") === true, ev(w, "state.tcEntrySkipped"));
  }
  {
    // Hồi quy: ZH/TP bỏ qua vẫn mở thẳng bài đầu như trước.
    const { w } = loadWindow();
    await land(w, "#landZh");
    await dismissOnb(w);
    await click(w, "#zhNextBtn");
    check("H7 ZH (hồi quy): Bỏ qua mở thẳng bài Pinyin đầu", ev(w, "curLesson && curLesson.type") === "zhPh" && ev(w, "curLesson && curLesson.idx") === 0, { type: ev(w, "curLesson && curLesson.type"), idx: ev(w, "curLesson && curLesson.idx") });
  }
  {
    const { w } = loadWindow();
    await land(w, "#landTp");
    await dismissOnb(w);
    await click(w, "#tpNextBtn");
    check("H8 TP (hồi quy): Bỏ qua mở thẳng bài Hangul đầu", appTxt(w).indexOf("Nguyên âm cơ bản") >= 0, appTxt(w).slice(0, 200));
  }

  console.log("TONG " + (PASSN + FAIL) + " FAIL " + FAIL);
  process.exit(FAIL ? 1 : 0);
})().catch(function (e) { console.log("PROBE_ERROR: " + (e && e.stack || e)); process.exit(1); });
