/* Test jsdom v173 — Sua thu tu hoc dot 3 (F6 + F8, soi thu tu hoc 12/11/2026).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v173_thu_tu_f6f8.js
   Do: di bang DUONG NGUOI DUNG THAT (bam nut that, mo bai that, khong goi thang ham render),
   khang dinh tung muc da sua:
   - F6 TC: moi bai ngu phap TC co pha "Nghe vi du truoc" voi nut Nghe tung vi du,
     quy tac trong details, bang thi (neu co), nut "Vao luyen tap ->" mo man quiz rieng
     (quiz KHONG con tren man ly thuyet); vi du tach ra khop dung cau trong explain goc.
   - F6 TP: tuong tu + quiz chi hien sau khi bam "Vao luyen tap ->", khong con quiz
     duoi quy tac; loi hay gap o TP g6 (cau "Dung nham" co san trong explain).
   - F8 EN: pha lam bai co nut "Nghe lai bai doc".
   - F8 TC/TP: bai Doc co 2 pha tach biet (pha 1 doc ky, pha 2 lam bai + nut nghe lai);
     bai khong co doan van (TC Part 5, TP 12 bai) giu 1 man quiz nhu cu.
   - Cache: sw.js = ielts-cache-v173; khong co "Wav2Vec2". */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const swSrc = fs.readFileSync(BASE + "/ielts-rebuild/sw.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8"); /* SUA 07/12 v286: nạp từ cây nháp thay cây cũ english-web-standalone do §3.9 */
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8"); /* SUA 07/12 v286: như trên */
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
function loadWindow() {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  w.indexedDB = makeFakeIDB();
  try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
  w.FaceMesh = class { setOptions() {} onResults() {} send() {} };
  w.SpeechRecognition = class {
    constructor() { w.__srInstance = this; this.onresult = null; this.onerror = null; }
    start() { const self = this; setTimeout(() => { if (w.__srErr) { if (self.onerror) self.onerror({ error: w.__srErr }); return; } let tx = ""; if (Array.isArray(w.__diagTx) && w.__diagTx.length) tx = w.__diagTx.shift(); else tx = w.__srTx || ""; if (self.onresult) self.onresult({ results: [[{ transcript: tx }]] }); }, 10); }
    stop() {}
  };
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n;window.__TEST_CONTENT = CONTENT;");
  try { const g = w.document.querySelector("#landGuest"); if (g) g.click(); const e2 = w.document.querySelector("#landEn"); if (e2) e2.click(); } catch (e) {}
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; render();"); } catch (e) {}
  return { dom, w };
}
const tick = (ms) => new Promise((r) => setTimeout(r, ms || 60));
let pass = 0, fail = 0;
const failures = [];
function check(name, ok, info) {
  if (ok) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + " :: " + (info || "")); }
}
function norm(s) { return (s || "").replace(/\s+/g, " ").trim(); }
function q(w, sel) { return w.document.querySelector(sel); }
function qa(w, sel) { return Array.prototype.slice.call(w.document.querySelectorAll(sel)); }
function ev(w, x) { try { return w.eval(x); } catch (e) { return "EV_ERR:" + e.message; } }
function appTxt(w) { const el = w.document.querySelector("#app"); return norm(el ? el.textContent : ""); }
function clickTab(w, tab) { const b = q(w, '[data-tab="' + tab + '"]'); if (b) b.click(); return !!b; }
function switchTrack(w, t) { const b = q(w, '[data-track-switch="' + t + '"]'); if (b) b.click(); return !!b; }
function clickBtnByText(scope, text) {
  const btns = Array.prototype.slice.call(scope.querySelectorAll("button"));
  const b = btns.find(function (x) { return norm(x.textContent) === text; });
  if (b) { b.click(); return true; }
  return false;
}
/* Bam nut khong gay crash (speak/tpSpeak trong jsdom la no-op vi thieu SpeechSynthesisUtterance). */
function clickNoThrow(w, sel) {
  try { const b = q(w, sel); if (!b) return "NO_BTN:" + sel; b.click(); return "ok"; }
  catch (e) { return "THREW:" + e.message; }
}
function sentsOf(s) { return String(s || "").split(". ").map(function (x) { return x.trim(); }).filter(Boolean); }

(async function () {
  /* ---------- C0. Cache + chuoi cam ---------- */
  check("c0-cache-v173 (SUA 27/11 v263: v262->v263); SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.indexOf("ielts-cache-v359") >= 0, "sw.js co v263");
  check("c0-cache-v172-absent", swSrc.indexOf("ielts-cache-v172") < 0, "sw.js khong con v172");
  check("c0-no-wav2vec2", htmlSrc.indexOf("Wav2Vec2") < 0 && contentNewSrc.indexOf("Wav2Vec2") < 0, "khong co chuoi cam trong index/content-new");

  /* ---------- F6. Du lieu: vi du + quy tac tach tu explain goc ---------- */
  {
    const { w } = loadWindow(); await tick(80);
    const tc = ev(w, "TC_GRAMMAR"), tp = ev(w, "TP_GRAMMAR");
    check("SUA 31/12 v332: TC 58->60 do +g58/g59 A13; f6-tc-count (SUA 20/12 v310 F3: 52 -> 58 do them 6 muc g52-g57; SUA 19/12 v308: 40 -> 52 do Đợt A them 12 muc ngu phap TC)", tc.length === 60, "TC_GRAMMAR 52 muc (22 cu + 10 moi v191 + 2 moi v193 + 1 moi v213 + 5 moi v262 + 12 moi Đợt A), got " + tc.length);
    check("SUA 31/12 v332: TP 325->327 do +g325/g326 A13; f6-tp-count", tp.length === 327, "TP_GRAMMAR 325 muc (28 cu + 58 moi v190 + 42 moi v195 + 2 moi v213 + 73 moi v259 + 102 moi v263), got " + tp.length);
    const tcExN = tc.reduce(function (a, g) { return a + (g.examples || []).length; }, 0);
    const tpExN = tp.reduce(function (a, g) { return a + (g.examples || []).length; }, 0);
    check("f6-tc-ex-total (SUA 20/12 v310 F3: 144 -> 156 do them 12 vi du o 6 muc moi g52-g57; SUA 19/12 v308: 120 -> 144 do Đợt A them 24 vi du o 12 muc moi)", tcExN === 163, "TC tong 144 vi du (75 cu + 45 moi v262 + 24 moi Đợt A), got " + tcExN);
    check("SUA 31/12 v332: vi du TP 657->663 do +6 vi du (g325/g326 moi muc 3 vi du) A13; f6-tp-ex-total", tpExN === 663, "TP tong 657 vi du (SUA 23/12 v315 F5a: 655->657 do g314 +1 vi du (g308 giu ngoai theo quyet parent, khong +2); SUA 22/12 W1-A: 615->655 do +40 vi du muc 305..324);  (52 cu + 116 moi v190 + 84 moi v195 + 4 moi v213 + 146 moi v259 + 204 moi v263 + 8 moi v285: 7 vi du v285-057 g7/g8/g9/g10/g11/g19/g21 + 1 vi du v285-058 g277 + 1 vi du v302 TP-5 g27 gop diem rieng cua g54), got " + tpExN);
    let tcShape = true, tpShape = true;
    tc.forEach(function (g) { if (!Array.isArray(g.examples) || !g.examples.length || typeof g.rule !== "string" || !g.rule || (g.quiz || []).length !== 6) tcShape = false; });
    tp.forEach(function (g) { if (!Array.isArray(g.examples) || !g.examples.length || typeof g.rule !== "string" || !g.rule || (g.quiz || []).length !== 6) tpShape = false; });
    check("f6-tc-shape", tcShape, "moi muc TC: examples>=1 + rule + quiz 6 cau");
    check("f6-tp-shape", tpShape, "moi muc TP: examples>=1 + rule + quiz 6 cau");
    /* SUA 07/12 v286: 4 diem lech do dedup explain o buoc 3 go cau lap trong explain (khong phai bia vi du — vi du van co that trong explain ve thuc chat): gi=90 ex#0 t (explain giu ban co ", trang trong co"), gi=92 ex#1 t+s (explain giu ban khong "지금"), gi=117 ex#1 t (explain giu 1 ban parenthetical "(호랑이도 제 말 하면 온다: ...)"). Ngoai le co chu dich, khong lang le bo qua. */
    const TP_FAITH_ALLOW = { "90:0:t": 1, "92:1:t": 1, "92:1:s": 1, "117:1:t": 1 };
    /* SUA 15/12 v302 (TP-6): rule muc 262 la 3 cau khung cua bai ON TAP — "Day la bai ON TAP..." / "Hoc nghia den roi nghia bong..." / "Hai tuc ngu ... chi xuat hien trong bai on nay" — khong co nguyen van trong explain (explain chua noi dung 10 tuc ngu); chi cho phep dung 3 cau nay, danh so theo sentsOf(rule). */
    const TP_FAITH_RULE_ALLOW = { "262:0": 1, "262:1": 1, "262:2": 1 };
    let tcFaith = true, tpFaith = true;
    tc.forEach(function (g) {
      (g.examples || []).forEach(function (e) {
        if (g.explain.indexOf(e.t) < 0) tcFaith = false;
        sentsOf(e.s).forEach(function (s) { if (g.explain.indexOf(s) < 0) tcFaith = false; });
      });
      sentsOf(g.rule).forEach(function (s) { if (g.explain.indexOf(s) < 0) tcFaith = false; });
    });
    tp.forEach(function (g, gi) {
      (g.examples || []).forEach(function (e, ei) {
        if (g.explain.indexOf(e.t) < 0 && !TP_FAITH_ALLOW[gi + ":" + ei + ":t"]) tpFaith = false;
        sentsOf(e.s).forEach(function (s) { if (g.explain.indexOf(s) < 0 && !TP_FAITH_ALLOW[gi + ":" + ei + ":s"]) tpFaith = false; });
      });
      sentsOf(g.rule).forEach(function (s, si) { if (g.explain.indexOf(s) < 0 && !TP_FAITH_RULE_ALLOW[gi + ":" + si]) tpFaith = false; });
    });
    check("SUA 31/12 v332: rule g58/g59 da sua cho nguyen van trong explain; f6-tc-faithful", tcFaith, "moi vi du/quy tac TC deu la cau co san trong explain goc (khong bia)");
    check("SUA 31/12 v332: rule g325/g326 da sua cho nguyen van trong explain; f6-tp-faithful", tpFaith, "moi vi du/quy tac TP deu la cau co san trong explain goc (khong bia) (SUA 15/12 v302 TP-6: tru 3 cau khung rule bai on tap idx 262 — TP_FAITH_RULE_ALLOW)");
    check("f6-tp6-mistakes", ev(w, "TP_GRAMMAR[6].mistakes") === "Đừng nhầm: 가다 (đi) dùng 에, hành động tại chỗ dùng 에서." && ev(w, "TP_GRAMMAR[6].rule.indexOf('Đừng nhầm')") < 0 && ev(w, "TP_GRAMMAR[6].explain.indexOf('Đừng nhầm')") >= 0, "TP g6: cau 'Dung nham' tach tu rule ra mistakes, explain goc van co");
    check("f6-mistakes-only-tp6", ev(w, "TC_GRAMMAR.filter(function(g){return !!g.mistakes;}).length") === 0 && ev(w, "TP_GRAMMAR.filter(function(g){return !!g.mistakes;}).length") === 1, "chi TP g6 co mistakes (cac muc khac khong co khoi loi rieng trong explain)");
    check("f6-tc0-tense", ev(w, "TC_GRAMMAR[0].tenseTable.length") === 3, "bang thi TC g0 con nguyen 3 dong");
    check("f6-quiz-untouched (SUA v204 V204-6: xoay dap an — so dap an dung theo noi dung, khong so vi tri a)", ev(w, "TC_GRAMMAR[0].quiz[0].o[TC_GRAMMAR[0].quiz[0].a]") === "write" && ev(w, "TP_GRAMMAR[0].quiz[0].o[TP_GRAMMAR[0].quiz[0].a]") === "저는 선생님입니다." && ev(w, "TC_GRAMMAR[8].quiz.some(function(q){return q.q.indexOf('She told')>=0;})"), "dap an dung quiz khong doi (TC g0 Q0='write', TP g0 Q0='저는 선생님입니다.', TC g8 con cau 'She told')");
  }

  /* ---------- F6 TC. Duong nguoi dung: mo bai ngu phap ---------- */
  {
    const { w } = loadWindow(); await tick(80);
    switchTrack(w, "tc"); await tick(60);
    ev(w, "tcOpenStep('g0','practice')"); await tick(80);
    let t = appTxt(w);
    check("f6tc-g0-theory", t.indexOf("Nghe ví dụ trước") >= 0 && t.indexOf("I write to confirm the meeting.") >= 0 && t.indexOf("hiện tại đơn dùng cho thói quen") >= 0 && t.indexOf("Hiện tại đơn") >= 0, "man ly thuyet g0: vi du + quy tac + bang thi");
    check("f6tc-g0-exbtns", qa(w, "[data-tcgramex]").length === 2, "g0 co 2 nut Nghe vi du, got " + qa(w, "[data-tcgramex]").length);
    check("f6tc-g0-rule-details", !!q(w, 'details[data-gram-rule="tc:0"]'), "quy tac nam trong details (key tc:0)");
    check("f6tc-g0-no-quiz", qa(w, ".tcopt").length === 0 && !!q(w, "#tcGramStart"), "man ly thuyet chua co lua chon, co nut Vao luyen tap");
    check("f6tc-g0-listen", clickNoThrow(w, '[data-tcgramex="0"]') === "ok", "bam nut Nghe vi du khong crash");
    q(w, "#tcGramStart").click(); await tick(80);
    check("f6tc-g0-quiz", qa(w, ".tcq").length === 6 && !!q(w, "#tcFinishBtn") && !!q(w, "#tcFreeWriteBtn") && qa(w, "[data-tcgramex]").length === 0, "bam Vao luyen tap: hien 6 cau quiz + Xong bai + Viet tu do, het man ly thuyet");
    const a0 = ev(w, "TC_GRAMMAR[0].quiz[0].a");
    const rightBtn = qa(w, ".tcopt").find(function (b) { return +b.dataset.qi === 0 && +b.dataset.oi === a0; });
    if (rightBtn) rightBtn.click(); await tick(60);
    check("f6tc-g0-answer", appTxt(w).indexOf("✓ Đúng") >= 0, "tra loi dung quiz TC g0 hien giai thich dung");
    /* Quet het 32 bai (SUA v191: 22 -> 32): man ly thuyet nao cung co dung so nut Nghe + chua co quiz. */
    let allOk = true, bad = "";
    for (let i = 0; i < 32; i++) {
      ev(w, "tcOpenStep('g" + i + "','practice')"); await tick(30);
      const nBtn = qa(w, "[data-tcgramex]").length;
      const nEx = ev(w, "TC_GRAMMAR[" + i + "].examples.length");
      if (nBtn !== nEx || qa(w, ".tcopt").length !== 0 || !q(w, "#tcGramStart")) { allOk = false; bad = "g" + i + " btn=" + nBtn + " ex=" + nEx; break; }
    }
    check("f6tc-all32-theory", allOk, "ca 32 bai TC (SUA v191): nut Nghe = so vi du, chua co quiz tren man ly thuyet" + (bad ? " :: " + bad : ""));
  }

  /* ---------- F6 TP. Duong nguoi dung: mo bai ngu phap ---------- */
  {
    const { w } = loadWindow(); await tick(80);
    switchTrack(w, "tp"); await tick(60);
    ev(w, "tpOpenStep('g0','practice')"); await tick(80);
    let t = appTxt(w);
    check("f6tp-g0-theory", t.indexOf("Nghe ví dụ trước") >= 0 && t.indexOf("저는 학생입니다.") >= 0 && t.indexOf("입니다 dùng để khẳng định lịch sự") >= 0, "man ly thuyet g0: vi du + quy tac");
    check("f6tp-g0-exbtns", qa(w, "[data-tpgramex]").length === 2, "g0 co 2 nut Nghe vi du, got " + qa(w, "[data-tpgramex]").length);
    check("f6tp-g0-rule-details", !!q(w, 'details[data-gram-rule="tp:0"]'), "quy tac nam trong details (key tp:0)");
    check("f6tp-g0-no-quiz", qa(w, ".tpopt").length === 0 && !!q(w, "#tpGramStart"), "man ly thuyet chua co lua chon, co nut Vao luyen tap (truoc day quiz nam ngay duoi quy tac)");
    check("f6tp-g0-listen", clickNoThrow(w, '[data-tpgramex="0"]') === "ok", "bam nut Nghe vi du khong crash");
    q(w, "#tpGramStart").click(); await tick(80);
    check("f6tp-g0-quiz", qa(w, ".tpq").length === 6 && !!q(w, "#tpFinishBtn") && !!q(w, "#tpFreeWriteBtn") && qa(w, "[data-tpgramex]").length === 0, "bam Vao luyen tap: hien 6 cau quiz + Xong bai + Viet tu do");
    const a0 = ev(w, "TP_GRAMMAR[0].quiz[0].a");
    const rightBtn = qa(w, ".tpopt").find(function (b) { return +b.dataset.qi === 0 && +b.dataset.oi === a0; });
    if (rightBtn) rightBtn.click(); await tick(60);
    check("f6tp-g0-answer", appTxt(w).indexOf("✓ Đúng") >= 0, "tra loi dung quiz TP g0 hien giai thich dung");
    /* Quet het 28 bai: man ly thuyet nao cung co dung so nut Nghe + chua co quiz. */
    let allOk = true, bad = "";
    for (let i = 0; i < 86; i++) {
      ev(w, "tpOpenStep('g" + i + "','practice')"); await tick(30);
      const nBtn = qa(w, "[data-tpgramex]").length;
      const nEx = ev(w, "TP_GRAMMAR[" + i + "].examples.length");
      if (nBtn !== nEx || qa(w, ".tpopt").length !== 0 || !q(w, "#tpGramStart")) { allOk = false; bad = "g" + i + " btn=" + nBtn + " ex=" + nEx; break; }
    }
    check("f6tp-all86-theory", allOk, "ca 86 bai TP (28 cu + 58 moi v190): nut Nghe = so vi du, chua co quiz tren man ly thuyet" + (bad ? " :: " + bad : ""));
    /* TP g6: khoi Loi hay gap; TP g5: quy tac tach 3 y (hoi quy N44). */
    ev(w, "tpOpenStep('g6','practice')"); await tick(80);
    check("f6tp-g6-mistakes", appTxt(w).indexOf("Lỗi hay gặp") >= 0 && appTxt(w).indexOf("Đừng nhầm: 가다 (đi) dùng 에") >= 0, "g6 hien khoi Loi hay gap (cau Dung nham)");
    ev(w, "tpOpenStep('g5','practice')"); await tick(80);
    check("f6tp-g5-n44", appTxt(w).indexOf("고 nối hai việc cùng chiều") >= 0 && appTxt(w).indexOf("지만 nối hai việc trái ngược") >= 0 && appTxt(w).indexOf("그래서 đứng đầu câu sau") >= 0, "g5 (N44): quy tac tach 3 y con nguyen tren man ly thuyet (SUA 25/11 v256: bo noi dung 아서/어서 sai pham vi khoi muc 고/지만/그래서 — 아서/어서 hoc rieng o muc 128; pin cu khop noi dung sai)");
  }

  /* ---------- F8 EN. Pha lam bai co nut nghe lai ---------- */
  {
    const { w } = loadWindow(); await tick(80);
    ev(w, "openLesson({type:'skillRead', idx:0})"); await tick(80);
    check("f8en-phase1", !!q(w, "#readTheoryGo"), "pha 1 ly thuyet co nut Vao luyen tap");
    q(w, "#readTheoryGo").click(); await tick(80);
    check("f8en-phase2-pre", !!q(w, "#readStart"), "pha 2 truoc khi lam bai co nut Lam bai");
    q(w, "#readStart").click(); await tick(80);
    check("f8en-listen-btn", !!q(w, "#readListenAgain") && norm(q(w, "#readListenAgain").textContent).indexOf("Nghe lại bài đọc") >= 0, "pha lam bai co nut Nghe lai bai doc");
    /* v106c: frame dua #quizSlot vao .lesson-main roi xoa div slot rong — nen
       kiem tra #quizBox (1 cau/mot luc, chip "Câu 1/N") + nut lua chon. */
    check("f8en-quiz-shows", !!q(w, "#quizBox") && appTxt(w).indexOf("Câu 1/") >= 0 && qa(w, "#quizBox .q-opt").length >= 2, "pha lam bai hien cau hoi (quizBox, chip Cau 1/N, nut lua chon)");
    check("f8en-listen-click", clickNoThrow(w, "#readListenAgain") === "ok", "bam nut Nghe lai khong crash");
    q(w, "#readPassageToggle").click(); await tick(40);
    const bodyEl = q(w, "#readPassageBody");
    check("f8en-toggle-hide", !!bodyEl && bodyEl.style.display === "none" && norm(q(w, "#readPassageToggle").textContent).indexOf("Hiện bài đọc") >= 0, "nut An/Hien bai doc van chay");
    q(w, "#readPassageToggle").click(); await tick(40);
    check("f8en-toggle-show", !!bodyEl && bodyEl.style.display !== "none", "bam lai thi hien bai doc");
  }

  /* ---------- F8 TC. Bai Doc tach 2 pha ---------- */
  {
    const { w } = loadWindow(); await tick(80);
    switchTrack(w, "tc"); await tick(60);
    ev(w, "tcOpenStep('r8','practice')"); await tick(80);
    check("f8tc-r8-phase1", appTxt(w).indexOf("Dear team") >= 0 && !!q(w, "#tcReadStart") && qa(w, ".tcq").length === 0, "r8 pha 1: co doan van + nut Lam bai, chua co cau hoi");
    q(w, "#tcReadStart").click(); await tick(80);
    check("f8tc-r8-phase2", !!q(w, "#tcReadListenAgain") && !!q(w, "#tcReadPassageToggle") && qa(w, ".tcq").length === 4, "r8 pha 2: nut Nghe lai + An/Hien + 4 cau");
    check("f8tc-r8-listen", clickNoThrow(w, "#tcReadListenAgain") === "ok", "bam nut Nghe lai khong crash");
    q(w, "#tcReadPassageToggle").click(); await tick(40);
    const bodyEl = q(w, "#tcReadPassageBody");
    check("f8tc-r8-toggle", !!bodyEl && bodyEl.style.display === "none" && norm(q(w, "#tcReadPassageToggle").textContent).indexOf("Hiện bài đọc") >= 0, "nut An/Hien bai doc TC chay");
    /* Bai Part 5 khong co doan van: van 1 man quiz nhu cu. */
    const idxP5 = ev(w, "TC_READ.findIndex(function(r){return !r.passage;})");
    ev(w, "tcOpenStep('r" + idxP5 + "','practice')"); await tick(80);
    check("f8tc-p5-nopassage", idxP5 >= 0 && !q(w, "#tcReadStart") && qa(w, ".tcq").length === ev(w, "TC_READ[" + idxP5 + "].qs.length"), "bai Part 5 khong doan van: thang man quiz, khong nut Lam bai (idx " + idxP5 + ")");
    /* Quet het 120 bai. */
    let allOk = true, bad = "";
    for (let i = 0; i < 120; i++) {
      const hasP = ev(w, "!!TC_READ[" + i + "].passage");
      ev(w, "tcOpenStep('r" + i + "','practice')"); await tick(20);
      if (hasP) { if (!q(w, "#tcReadStart") || qa(w, ".tcq").length !== 0) { allOk = false; bad = "r" + i + " co doan van nhung khong tach pha 1"; break; } }
      else { if (q(w, "#tcReadStart") || qa(w, ".tcq").length === 0) { allOk = false; bad = "r" + i + " khong doan van nhung khong vao thang quiz"; break; } }
    }
    check("f8tc-all120", allOk, "ca 120 bai Doc TC: co doan van thi 2 pha, khong doan van thi 1 man" + (bad ? " :: " + bad : ""));
  }

  /* ---------- F8 TP. Bai Doc tach 2 pha ---------- */
  {
    const { w } = loadWindow(); await tick(80);
    switchTrack(w, "tp"); await tick(60);
    const idx6 = ev(w, "TP_READ.findIndex(function(r){return r.title==='Đọc: vì sao giá cả tăng';})");
    ev(w, "tpOpenStep('r" + idx6 + "','practice')"); await tick(80);
    const pv6 = ev(w, "TP_READ[" + idx6 + "].passagev");
    const p6 = ev(w, "TP_READ[" + idx6 + "].passage");
    check("f8tp-cap6-phase1", idx6 >= 0 && appTxt(w).indexOf(p6.slice(0, 20)) >= 0 && appTxt(w).indexOf(pv6) >= 0 && !!q(w, "#tpReadStart") && qa(w, ".tpq").length === 0, "bai cap 6 pha 1: doan van + tom tat Viet + nut Lam bai, chua co cau hoi");
    q(w, "#tpReadStart").click(); await tick(80);
    const html2 = q(w, "#app").innerHTML;
    check("f8tp-cap6-phase2", !!q(w, "#tpReadListenAgain") && !!q(w, "#tpReadPassageToggle") && qa(w, ".tpq").length === ev(w, "TP_READ[" + idx6 + "].qs.length"), "bai cap 6 pha 2: nut Nghe lai + An/Hien + du cau hoi");
    /* v188 U11: doan van gio la cac tu bam duoc (nut .u11-word) nen chuoi doan van
       tho khong con lien tuc trong innerHTML — do thu tu theo TEXT HIEN THI
       (giong check pha 1 dung appTxt), giu nguyen y do: doan van -> tom tat Viet -> cau hoi. */
    const txt2 = appTxt(w);
    check("f8tp-cap6-order", txt2.indexOf(norm(p6).slice(0, 30)) >= 0 && txt2.indexOf(norm(pv6).slice(0, 20)) >= 0 && txt2.indexOf(norm(p6).slice(0, 30)) < txt2.indexOf(norm(pv6).slice(0, 20)) && txt2.indexOf(norm(pv6).slice(0, 20)) < txt2.indexOf("Câu 1:"), "pha 2: tom tat Viet nam sau doan van, truoc cau hoi");
    check("f8tp-cap6-listen", clickNoThrow(w, "#tpReadListenAgain") === "ok", "bam nut Nghe lai khong crash");
    q(w, "#tpReadPassageToggle").click(); await tick(40);
    const bodyEl = q(w, "#tpReadPassageBody");
    check("f8tp-cap6-toggle", !!bodyEl && bodyEl.style.display === "none" && norm(q(w, "#tpReadPassageToggle").textContent).indexOf("Hiện bài đọc") >= 0, "nut An/Hien bai doc TP chay");
    /* Bai khong co doan van: van 1 man quiz nhu cu. */
    const idxN = ev(w, "TP_READ.findIndex(function(r){return !r.passage;})");
    ev(w, "tpOpenStep('r" + idxN + "','practice')"); await tick(80);
    check("f8tp-nopassage", idxN >= 0 && !q(w, "#tpReadStart") && qa(w, ".tpq").length === ev(w, "TP_READ[" + idxN + "].qs.length"), "bai khong doan van: thang man quiz, khong nut Lam bai (idx " + idxN + ")");
    /* Quet het 70 bai. */
    let allOk = true, bad = "";
    for (let i = 0; i < 70; i++) {
      const hasP = ev(w, "!!TP_READ[" + i + "].passage");
      ev(w, "tpOpenStep('r" + i + "','practice')"); await tick(20);
      if (hasP) { if (!q(w, "#tpReadStart") || qa(w, ".tpq").length !== 0) { allOk = false; bad = "r" + i + " co doan van nhung khong tach pha 1"; break; } }
      else { if (q(w, "#tpReadStart") || qa(w, ".tpq").length === 0) { allOk = false; bad = "r" + i + " khong doan van nhung khong vao thang quiz"; break; } }
    }
    check("f8tp-all70", allOk, "ca 70 bai Doc TP: co doan van thi 2 pha, khong doan van thi 1 man" + (bad ? " :: " + bad : ""));
  }

  console.log("==== KET QUA v173: PASS " + pass + " / FAIL " + fail + (failures.length ? " :: " + failures.join(", ") : ""));
  process.exit(fail ? 1 : 0);
})().catch(function (e) { console.log("CRASH " + (e && e.stack || e)); process.exit(1); });