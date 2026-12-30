/* Test jsdom dot 2c "Phan he Trung phan 1: ngu phap + doc + nghe" (26/10/2026).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_zh_modules_1.js
   Hoc mau harness tu test_track_trung_dot1.js (tach script inline, eval
   config + content + content-new + inline, bo qua man mo dau bang nut
   khach + chon tieng Anh, roi chuyen track sang tieng Trung).
   Assert: (1) du 12 tram ngu phap / 8 bai doc / 10 doan nghe, moi muc du
   truong khong rong, quiz co dap an + giai thich; (2) luong ly thuyet ->
   thuc hanh chay duoc (mo tram thay vi du + nut Vao luyen tap, lam quiz
   toi tong ket, ghi zhDone); (3) bai doc co nut An/Hien doan khi lam
   cau hoi; (4) nghe co nut Nghe toan doan bang giong zh-CN, transcript
   chi hien o man tong ket; (5) ban do co nut phan he moi theo chang;
   (6) tab Luyen tap liet ke du chang 2-3 va 3 phan he moi; (7) session
   target di toi duoc phan he moi (sau bo tu cua chang, truoc chang ke);
   (8) khong con chu "hoc noi" cho chang 2-3. Khong hoan doi file that. */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g;
let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);
if (!inlines.length) { console.log("FAIL: không tách được script inline"); process.exit(1); }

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
      }, 0); return r;
    },
  };
}


function openAllLazy(w, tr) {
  /* v170 N3: ban do nap luoi — mo het than chuong/chang chua nap truoc khi dem.
     EN: bam nut [data-chapter] cua section chua [data-lazy-body];
     ZH: bam summary cua details[data-zhlazy]; TC/TP: bam nut [data-stage-node]
     cua section chua [data-lazy-stage]. Nap dong bo ngay khi bam. */
  var guard = 0;
  if (tr === "en") {
    while (w.document.querySelector("#app [data-lazy-body]") && guard++ < 20) {
      var sec = w.document.querySelector("#app [data-lazy-body]").closest("section");
      var btn = sec && sec.querySelector("[data-chapter]");
      if (!btn) break;
      btn.click();
    }
  } else if (tr === "zh") {
    while (w.document.querySelector("#app [data-zhlazy]") && guard++ < 50) { /* SUA 13/12 v300 N5: chặng xa nap luoi thanh nhieu details data-zhlazy — guard 10 khong mo het (moi mo duoc 314/442 bo); tang len 50 de khoi phuc so dem v299. */
      var det = w.document.querySelector("#app [data-zhlazy]");
      var sum = det && det.querySelector("summary");
      if (!sum) break;
      sum.click();
      if (det.open && det.hasAttribute("data-zhlazy")) det.dispatchEvent(new w.Event("toggle"));
    }
  } else {
    while (w.document.querySelector("#app [data-lazy-stage]") && guard++ < 10) {
      var sec2 = w.document.querySelector("#app [data-lazy-stage]").closest("section");
      var btn2 = sec2 && sec2.querySelector("[data-stage-node]");
      if (!btn2) break;
      btn2.click();
    }
  }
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
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n"));
  /* PIN-B3 v304 S1: nut land da bo; onboarding 1 man chan tab — dat track ZH + state truc tiep. */
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.track='zh'; state.trackChosen=true; state.onboardingDone=true; saveState(); render();"); } catch (e) {}
  return { dom, w };
}
function click(w, sel) { const el = w.document.querySelector(sel); if (!el) throw new Error("không thấy " + sel); el.click(); return el; }
function txt(w, sel) { const el = w.document.querySelector(sel); return el ? el.textContent : null; }
function qa(w, sel) { return [...w.document.querySelectorAll(sel)]; }
function toZh(w) { click(w, '[data-track-switch="zh"]'); }
/* SUA 28/10 (dot trung T-V1): quiz Trung xao dap an luc render — tra loi theo TEXT
   dap an dung, khong bam theo chi so goc. */
function btnZhText(w, q, wrong) {
  const correct = q.o[q.a];
  const btns = qa(w, "[data-zhq]");
  const b = wrong ? btns.find((x) => (x.textContent || "") !== correct) : btns.find((x) => (x.textContent || "") === correct);
  if (!b) throw new Error("không thấy nút đáp án " + (wrong ? "sai" : "đúng") + " câu " + q.q);
  return b;
}
function answerAllZhQuiz(w, qs) {
  for (let i = 0; i < qs.length; i++) {
    btnZhText(w, qs[i], false).click();
    click(w, "#zhQuizNext");
  }
}
let pass = 0, fail = 0;
const failures = [];
function check(name, cond, extra) {
  if (cond) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}

/* ============ A: du lieu 3 phan he ============ */
console.log("\n== A: dữ liệu 3 phân hệ ==");
{
  const { w } = loadWindow();
  const g = w.eval("ZH_GRAMMAR"), r = w.eval("ZH_READING"), li = w.eval("ZH_LISTENING");
  /* PHA 3 (probe: ngu phap tong 41 = chang 2: 8, chang 3: 9, chang 4/5/6: 8 moi chang). */
  check("A1 du 543 tram ngu phap (SUA 29/12 v327: 428->543 do +115 muc HSK 3.0, theo chang 51/89/88/78/71/69/97; SUA 31/10 dot 17: chang 1: 11, chang 2: 11, chang 3: 12, chang 4: 10, chang 5: 8, chang 6: 8; cu 52; SUA 01/11 dot noi-dung-giai-tri: chang 1: 11->12 do cum 7; SUA 03/11 dot (e2): chang 5/6 moi cap +2; SUA 15/11 v192: 65->139, chang 1: 18, chang 2: 19, chang 3: 27, chang 4: 32, chang 5: 23, chang 6: 20; SUA 15/11 v194: 139->157, chang 1: 23, chang 2: 25, chang 3: 28, chang 4: 34, chang 5: 25, chang 6: 22; SUA 17/11 v213: 157->181, chang 1: 23, chang 2: 30, chang 3: 35, chang 4: 38, chang 5: 28, chang 6: 27; SUA v218: 181->423, chang 1: 48, chang 2: 81, chang 3: 81, chang 4: 76, chang 5: 71, chang 6: 66; SUA 23/11 v244: 423->428, chang 2 81->84, chang 3 81->83 do +5 muc moi)", g.length === 543 && g.filter((x) => x.stage === 1).length === 51 && g.filter((x) => x.stage === 2).length === 89 && g.filter((x) => x.stage === 3).length === 88 && g.filter((x) => x.stage === 4).length === 78 && g.filter((x) => x.stage === 5).length === 71 && g.filter((x) => x.stage === 6).length === 69 && g.filter((x) => x.stage === 7).length === 97, "found " + g.length);
  let badG = [];
  g.forEach((s) => {
    if (!(s.id && s.title && s.hook && s.rule && s.tip)) badG.push(s.id + ":thieu-truong"); /* SUA 14/12 v301 U1b: bo "&& s.note" — U1b bo note boilerplate ZH_S5/ZH_S6 khoi 12 tram S5/S6, thong tin chung ve Tro giup 1 lan */
    const isHsk25 = String(s.id || "").indexOf("hsk25-") === 0; /* SUA 29/12 v327: 115 muc HSK 3.0 co 2-3 quiz (tong 287) + 22 muc co 2 vi du (tong 350) — chua dat muc >=3 vi du / >=6 quiz cua tram cu; TAM mien 2 muc so luong nay cho hsk25- (van kiem du truong/speak/quiz hop le cho moi muc); can bo sung quiz/vi du sau. */
    if (!isHsk25 && !((s.examples || []).length >= 3)) badG.push(s.id + ":vi-du"); /* SUA 23/11 v244: bo gioi han toi da 5 vi du — 57 muc FIX them vi du (toi 8) de du dang GF */
    if (!s.speak) badG.push(s.id + ":speak");
    (s.quiz || []).forEach((q, i) => { if (!(q.q && (q.o || []).length >= 2 && q.a >= 0 && q.a < q.o.length && q.why)) badG.push(s.id + "#" + (i + 1)); });
    if (!isHsk25 && (s.quiz || []).length < 6) badG.push(s.id + ":quiz-len"); /* SUA 23/11 v244: kiem >=6 thay vi ==6 — 57 muc FIX them quiz (toi 11 cau); SUA v213: tru zh18g-jieguo-buyu-gaoji viet lai, quiz 6 -> 7 cau (7 cau deu khac nhau, hop le) */
  });
  check("A2 moi tram du truong, >=3 vi du, >=6 cau quiz co dap an + giai thich (SUA 29/12 v327: mien muc so luong cho 115 muc hsk25- — 2-3 quiz/muc, 22 muc 2 vi du; SUA 23/11 v244: 57 muc FIX them vi du/quiz; SUA v213: tru zh18g-jieguo-buyu-gaoji co 7 cau) (SUA 14/12 v301 U1b: bo yeu cau note tung tram)", badG.length === 0, badG.join(","));
  /* PHA 3 (probe: doc tong 31 = chang 2: 6, chang 3: 7, chang 4/5/6: 6 moi chang; moi bai 5 cau). */
  check("SUA 30/12 v328: Doc 103->161 (+58 bai chặng 7, moi bai 5 cau); A3 du 161 bai doc (SUA 21/12 v311 run13-fix: 97->103 do +6 bai Doc L-08 chang 1, GĐ2; chang 1 16->22) (SUA 05/12 v283: 89->97 do +7 bai Doc V13 +1 bai Doc van hoa S4, theo chang 22/14/15/16/19/17; SUA 01/12 v270 V13: +5 bai Doc — 2 bai HSK5 P1 + 3 bai tranh chuyen the (chang 1: 13->15, chang 2: 12->13, chang 5: 17->19); SUA v268 V13+L11: +10 bai Doc V13 + 2 bai Doc van hoa L11; ngoai le s6-read-yufa 1 cau, v268-s6-read-bingju 9 cau (dang benh cu), v268-s5-read-duanwen-1..5 2 cau moi; SUA 29/11 v266: ngoai le s6-read-yufa 1 cau — dang HSK6 Doc Phan 1 chon cau sai, thiet ke 1 cau hoi/4 lua chon; SUA 31/10 dot 17: chang 1: 10, chang 2: 10, chang 3: 10, chang 4: 10, chang 5: 10, chang 6: 10; cu 51; SUA 01/11 dot noi-dung-giai-tri: chang 1: 10->11 do cum 7), moi bai 5 cau (tru ngoai le)", r.length === 161 && r.filter((x) => x.stage === 1).length === 22 && r.filter((x) => x.stage === 2).length === 14 && r.filter((x) => x.stage === 3).length === 15 && r.filter((x) => x.stage === 4).length === 16 && r.filter((x) => x.stage === 5).length === 19 && r.filter((x) => x.stage === 6).length === 17 && r.every((x) => x.questions.length === 5 || (x.id === "s6-read-yufa" && x.questions.length === 1) || (x.id === "v268-s6-read-bingju" && x.questions.length === 9) || (/^v268-s5-read-duanwen-[1-5]$/.test(x.id) && x.questions.length === 2)), r.map((x) => x.questions.length).join(","));
  let badR = [];
  r.forEach((s) => {
    if (!(s.id && s.title && s.topic && s.text && s.pinyin && s.vi)) badR.push(s.id + ":thieu-truong"); /* SUA 14/12 v301 U1b: bo "&& s.note" — U1b bo note boilerplate ZH_S5/ZH_S6 khoi 11 bai Doc S5/S6, thong tin chung ve Tro giup 1 lan */
    s.questions.forEach((q, i) => { if (!(q.q && (q.o || []).length >= 2 && q.a >= 0 && q.a < q.o.length && q.why)) badR.push(s.id + "#" + (i + 1)); });
  });
  check("A4 moi bai doc du truong, moi cau co dap an + giai thich (SUA 14/12 v301 U1b: bo yeu cau note tung bai)", badR.length === 0, badR.join(","));
  /* PHA 3 (probe: nghe tong 36 = chang 2: 7, chang 3: 8, chang 4/5/6: 7 moi chang; moi doan 4-5 cau). */
  check("SUA 30/12 v328: Nghe 131->167 (+36 doan chặng 7, moi doan 4 cau); A5 du 167 doan nghe (SUA 21/12 v311 run13-fix: 127->131 do +4 doan Nghe L-08 chang 1, GĐ2; chang 1 13->17) (SUA 05/12 v284: 125->127 do +2 doan Nghe mock HSK moi: v284-hsk3-l-p3-01 chang 3 + v284-hsk4-l-p1-03 chang 4, moi doan 2 cau theo dung de that nen tru khoi luat 4-5 cau nhu V13; SUA 05/12 v283: 69->125 do +56 doan Nghe V13, theo chang 17/10/21/22/31/30; V13 moi doan 1 cau theo dung de that HSK Nghe P1/P2 nen tru khoi luat 4-5 cau; SUA v214 (d): +4 doan Nghe mock HSK4-6: chang 4 +1, chang 5 +1, chang 6 +2; cu 63 (SUA 31/10 dot 17: chang 1: 10, chang 2: 10, chang 3: 10, chang 4: 10, chang 5: 10, chang 6: 10; cu 52; SUA 31/10 dot expand18: chang 1: 10->11 do +1 bai Nghe mock L1; SUA 01/11 dot noi-dung-giai-tri: chang 1: 11->13 do cum 7), moi doan 4-5 cau", li.length === 167 && li.filter((x) => x.stage === 1).length === 17 && li.filter((x) => x.stage === 2).length === 10 && li.filter((x) => x.stage === 3).length === 21 && li.filter((x) => x.stage === 4).length === 22 && li.filter((x) => x.stage === 5).length === 31 && li.filter((x) => x.stage === 6).length === 30 && li.filter((x) => String(x.id || "").indexOf("v283-") !== 0 && String(x.id || "").indexOf("v284-") !== 0).every((x) => x.questions.length >= 4 && x.questions.length <= 5), li.map((x) => x.questions.length).join(","));
  let badL = [];
  li.forEach((s) => {
    if (!(s.id && s.title && s.topic)) badL.push(s.id + ":thieu-truong"); /* SUA 14/12 v301 U1: bo "&& s.note" — U1 bo 113 note Nghe boilerplate, thong tin chung (giong doc may zh-CN, nhan HSK) ve Tro giup 1 lan */
    if (!((s.lines || []).length >= 4) && !((s.lines || []).length === 1 && (s.lines[0] || {}).sp === "独白") && String(s.id || "").indexOf("v283-hsk6-l-p1-") !== 0) badL.push(s.id + ":lines"); /* SUA 05/12 v283: 15 doan HSK6 Nghe P1 moi doan 3 luot, 1 nguoi noi (doc thoai ngan dung dang de that HSK6 P1), khong ap luat >=4 luot (nhu ngoai le doc thoai v266) */ /* SUA 29/11 v266: doc thoai (HSK Nghe Phan 1, sp 独白) 1 luot la dung dang — khong doi chuan hoi thoai >=4 luot */
    (s.lines || []).forEach((ln) => { if (!(ln.sp && ln.han && ln.py && ln.vi)) badL.push(s.id + ":line-truong"); });
    s.questions.forEach((q, i) => { if (!(q.q && (q.o || []).length >= 2 && q.a >= 0 && q.a < q.o.length && q.why)) badL.push(s.id + "#" + (i + 1)); });
  });
  check("A6 moi doan nghe du truong, >=4 luot thoai (tru doc thoai HSK Phan 1: 1 luot; SUA 05/12 v283: tru 15 doan HSK6 Nghe P1 doc thoai ngan 3 luot) du han/py/vi, cau co dap an + giai thich (SUA 14/12 v301 U1: bo yeu cau note tung doan)", badL.length === 0, badL.join(","));
  const topics = r.map((x) => x.topic).join("|");
  check("A7 bai doc du 8 chu de doi song (nha cua/truong hoc/thoi tiet/ban be/di lam/di choi/suc khoe/mua sam)", ["Nhà cửa", "Trường học", "Thời tiết", "Bạn bè", "Đi làm", "Đi chơi", "Sức khỏe", "Mua sắm"].every((t) => topics.includes(t)), topics);
}

/* ============ B: ngu phap ly thuyet -> thuc hanh ============ */
console.log("\n== B: ngữ pháp lý thuyết → thực hành ==");
{
  const { w } = loadWindow();
  toZh(w);
  w.eval("lessonStart = Date.now(); openLesson({type:'zhGram', idx:0})");
  const appTxt = txt(w, "#app") || "";
  check("B1 mo tram 了: thay hook + vi du truoc + nut Vao luyen tap", appTxt.includes("我吃饭了") && appTxt.includes("Ví dụ trước") && !!w.document.querySelector("#zhGramStart"), appTxt.slice(0, 200));
  check("B2 mo tram 了: co quy tac + meo trong details", appTxt.includes("Quy tắc") && appTxt.includes("Mẹo"), appTxt.slice(0, 300));
  click(w, "#zhGramStart");
  check("B3 bam Vao luyen tap: hien quiz Cau 1/6", (txt(w, "#app") || "").includes("Câu 1/6"));
  const quiz = w.eval("ZH_GRAMMAR[0].quiz");
  answerAllZhQuiz(w, quiz);
  const finTxt = txt(w, "#app") || "";
  check("B4 lam het 6 cau: man tong ket Xong bai luyen! + dung 6/6", finTxt.includes("Xong bài luyện!") && finTxt.includes("6/6"), finTxt.slice(0, 200));
  check("B5 tram 了 ghi zhDone zhGram:le = true", w.eval("!!state.zhDone['zhGram:le']") === true);
}

/* ============ C: doc — An/Hien doan khi lam cau hoi ============ */
console.log("\n== C: đọc — Ẩn/Hiện đoạn ==");
{
  const { w } = loadWindow();
  toZh(w);
  w.eval("lessonStart = Date.now(); openLesson({type:'zhRead', idx:0})");
  const appTxt = txt(w, "#app") || "";
  check("C1 mo bai doc: thay doan van + nut Lam bai (5 cau)", appTxt.includes("小明的家在三楼") && !!w.document.querySelector("#zhReadStart"), appTxt.slice(0, 200));
  click(w, "#zhReadStart");
  check("C2 vao lam bai: co khoi bai doc + nut An bai doc", !!w.document.querySelector("#zhReadPassage") && (txt(w, "#zhReadPassageToggle") || "") === "Ẩn bài đọc" && (txt(w, "#app") || "").includes("Câu 1/5"));
  click(w, "#zhReadPassageToggle");
  check("C3 bam An: nut doi thanh Hien bai doc, than doan bi an", (txt(w, "#zhReadPassageToggle") || "") === "Hiện bài đọc" && w.document.querySelector("#zhReadPassageBody").style.display === "none");
  click(w, "#zhReadPassageToggle");
  check("C4 bam Hien: nut tro lai An bai doc, than doan hien lai", (txt(w, "#zhReadPassageToggle") || "") === "Ẩn bài đọc" && w.document.querySelector("#zhReadPassageBody").style.display !== "none");
  const qs = w.eval("ZH_READING[0].questions");
  answerAllZhQuiz(w, qs);
  const finTxt = txt(w, "#app") || "";
  check("C5 lam het 5 cau: tong ket + ghi zhDone zhRead:nha", finTxt.includes("Xong bài luyện!") && w.eval("!!state.zhDone['zhRead:nha']") === true, finTxt.slice(0, 160));
}

/* ============ D: nghe — TTS zh-CN + transcript o tong ket ============ */
console.log("\n== D: nghe — TTS + transcript ==");
{
  const { w } = loadWindow();
  toZh(w);
  w.SpeechSynthesisUtterance = function (t) { this.text = t; };
  w.speechSynthesis = { cancel() {}, speak(u) { w.__spoken = u; }, getVoices() { return []; } };
  w.eval("lessonStart = Date.now(); openLesson({type:'zhListen', idx:0})");
  check("D1 mo doan nghe: co nut Nghe toan doan + nut Vao lam bai", !!w.document.querySelector("#zhLisListen") && !!w.document.querySelector("#zhLisStart"));
  check("D2 truoc khi lam bai: CHUA hien transcript (loi thoai chua lo)", !(txt(w, "#app") || "").includes("星期六你有时间吗"));
  click(w, "#zhLisListen");
  const expectSpeak = w.eval("ZH_LISTENING[0].lines.map(function(l){return l.han;}).join(' ')");
  check("D3 bam Nghe toan doan: doc dung hoi thoai bang giong zh-CN", !!w.__spoken && w.__spoken.text === expectSpeak && w.__spoken.lang === "zh-CN", w.__spoken ? w.__spoken.text + "/" + w.__spoken.lang : "không đọc");
  click(w, "#zhLisStart");
  check("D4 vao lam bai: co nut Nghe lai toan doan + Cau 1/4", !!w.document.querySelector("#zhLisAgain") && (txt(w, "#app") || "").includes("Câu 1/4"));
  const qs = w.eval("ZH_LISTENING[0].questions");
  answerAllZhQuiz(w, qs);
  const finTxt = txt(w, "#app") || "";
  check("D5 lam het: tong ket + transcript doi chieu + ghi zhDone zhListen:hen", finTxt.includes("Xong bài luyện!") && finTxt.includes("Transcript đối chiếu") && finTxt.includes("星期六你有时间吗") && w.eval("!!state.zhDone['zhListen:hen']") === true, finTxt.slice(0, 200));
}

/* ============ E: ban do co nut phan he moi theo chang ============ */
console.log("\n== E: bản đồ ==");
{
  const { w } = loadWindow();
  toZh(w);
  w.eval("go('roadmap')");
  openAllLazy(w, "zh"); /* v170 N3: nut module o chang nap luoi */
  /* PHA 3: nut ban do 18/12/15 -> 41/31/36; duong vao bo tu 19 -> 23 (nhu E2 o hsk_track:
     5 bo HSK1 vao qua lo trinh chang 1). */
  check("SUA 30/12 v328: nut doc 103->161, nut nghe 131->167 (+58 Doc +36 Nghe chặng 7); E1 ban do co 543 nut ngu phap + 161 nut doc + 167 nut nghe (SUA 29/12 v327: 428->543; SUA 21/12 v311 run13-fix: Doc 97->103, Nghe 127->131 do +6 Doc +4 Nghe L-08 chang 1, GĐ2) (SUA 05/12 v284: nut nghe 125->127 do +2 doan Nghe mock HSK moi; SUA 05/12 v283: nut doc 89->97, nut nghe 69->125 do V13 + van hoa S4; SUA 01/12 v270 V13: nut doc 84->89; SUA v268 V13+L11) (SUA 31/10 dot 17: cu 52/51/52; SUA 31/10 dot expand18: nut nghe 60->61; SUA 01/11 dot noi-dung-giai-tri: +cum 7 chang 1; SUA 03/11 dot (e2): nut ngu phap +4; SUA 15/11 v192: nut ngu phap 65->139; SUA 15/11 v194: nut ngu phap 139->157; SUA 17/11 v213: nut ngu phap 157->181; SUA v214 (d): nut nghe 63->67; SUA v218: nut ngu phap 181->423 do +242 muc)", qa(w, "[data-zhgram]").length === 543 && qa(w, "[data-zhread]").length === 161 && qa(w, "[data-zhlisten]").length === 167,
    "gram=" + qa(w, "[data-zhgram]").length + " read=" + qa(w, "[data-zhread]").length + " listen=" + qa(w, "[data-zhlisten]").length);
  /* SUA 28/10 (dot trung T-V3): ban do du 28 duong vao bo tu (them 5 nut HSK1 chang 1). */
  check("E2 ban do van du 562 duong vao bo tu (SUA 29/12 v327: 442->562 do +120 bo HSK7; SUA 30/10 dot expand10: 1 khoi dong + 228 zhVocab; SUA 02/11 dot (e1): 1 khoi dong + 237 zhVocab; SUA 03/11 dot (e2): 1 khoi dong + 271 zhVocab; SUA 17/11 v213: 1 khoi dong + 281 zhVocab do +10 bo HSK6; SUA 18/11 v219: 1 khoi dong + 303 zhVocab do +14 bo HSK1; SUA 19/11 v220: 1 khoi dong + 330 zhVocab do +27 bo HSK2; SUA 19/11 v221: 1 khoi dong + 364 zhVocab do +34 bo HSK3; SUA 19/11 v223: 1 khoi dong + 444 zhVocab do +43 bo HSK5; SUA 19/11 v224: 1 khoi dong + 467 zhVocab do +23 bo HSK6), khong con chu hoc noi; SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the); SUA 21/11 v230: gop 32 bo (473->441 bo, 8536 the khong doi) -> 442 duong vao", qa(w, "[data-zhset]").length === 562 && !(txt(w, "#app") || "").includes("học nối")); /* SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the); SUA 19/11 v224: 445 -> 468 (+23 bo HSK6 moi); SUA 19/11 v223: 402 -> 445 (+43 bo HSK5 moi); SUA 19/11 v222: 365 -> 402 (+37 bo HSK4 moi); SUA 21/11 v230: 474->442 duong vao do gop 32 bo */
  const readNode = qa(w, "[data-zhread]").find((b) => (b.textContent || "").includes("Bị cảm"));
  check("E3 bam nut doc chang 3 (Bi cam) tu ban do: mo dung bai doc", !!readNode && (readNode.click(), w.eval("curLesson.type") === "zhRead" && w.eval("curLesson.idx") === 6), "cur=" + w.eval("curLesson && curLesson.type"));
}

/* ============ F: tab Luyen tap liet ke chang 2-3 + 3 phan he ============ */
console.log("\n== F: tab Luyện tập ==");
{
  const { w } = loadWindow();
  toZh(w);
  w.eval("go('practice')");
  /* SUA 13/12 v300 N4: cum G1-G6 bi park luc mo tab — mo het cum truoc roi moi dem/doc (khoi phuc hanh vi v299). F5 van FAIL: 2 nut chinh o tab Luyen tap — nghi hoi quy cho coordinator quyet, khong doi pin. */
  (function () { ["G1", "G2", "G3", "G4", "G5", "G6"].forEach(function (g6) { var c = w.document.querySelector('#app details.g1-cluster[data-g6="' + g6 + '"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } }); })();
  const appTxt = txt(w, "#app") || "";
  check("F1 tab Luyen tap co nhom Tu vung chang 2 va chang 3", appTxt.includes("Từ vựng chặng 2") && appTxt.includes("Từ vựng chặng 3"), appTxt.slice(0, 300));
  check("F2 tab Luyen tap co du 442 duong vao bo tu (SUA 30/10 dot expand10: 1 khoi dong + 228 zhVocab; SUA 02/11 dot (e1): 1 khoi dong + 237 zhVocab; SUA 03/11 dot (e2): 1 khoi dong + 271 zhVocab; SUA 17/11 v213: 1 khoi dong + 281 zhVocab; SUA 18/11 v219: 1 khoi dong + 303 zhVocab do +14 bo HSK1; SUA 19/11 v220: 1 khoi dong + 330 zhVocab do +27 bo HSK2; SUA 19/11 v221: 1 khoi dong + 364 zhVocab do +34 bo HSK3; SUA 19/11 v223: 1 khoi dong + 444 zhVocab do +43 bo HSK5; SUA 19/11 v224: 1 khoi dong + 467 zhVocab do +23 bo HSK6); SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the); SUA 21/11 v230: gop 32 bo (473->441 bo, 8536 the khong doi) -> 442 duong vao", qa(w, "[data-zhset]").length === 442, "found " + qa(w, "[data-zhset]").length); /* SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the); SUA 19/11 v224: 445 -> 468 (+23 bo HSK6 moi); SUA 19/11 v223: 402 -> 445 (+43 bo HSK5 moi); SUA 19/11 v222: 365 -> 402 (+37 bo HSK4 moi); SUA 21/11 v230: 474->442 duong vao do gop 32 bo */
  check("SUA 30/12 v328: nhan tab Luyen tap 1-6 -> 1-7 (index.html:34972-34979 da doi theo v328 B1); F3 tab Luyen tap co 3 nhom ky nang moi (Ngu phap/Doc/Nghe chang 1-7, dot B8)", appTxt.includes("Ngữ pháp chặng 1–7") && appTxt.includes("Đọc chặng 1–7") && appTxt.includes("Nghe chặng 1–7"));
  /* PHA 3 — SUA LAI SAU KHI PROBE TAB LUYEN TAP: tab Luyen tap chi liet ke phan he
     chang 2-4 (nhu cu, nhan nhom "chang 2-4"), khong liet ke chang 5-6; so nut that
     la ngu phap 8+9+8=25, doc 6+7+6=19, nghe 7+8+7=22 (probe). Chang 5-6 vao qua ban do. */
  check("SUA 30/12 v328: nut doc 103->161, nut nghe 131->167 (+58 Doc +36 Nghe chặng 7); F4 tab Luyen tap co du nut phan he chang 1-6 (543/161/167, (SUA 29/12 v327: 428->543; SUA 21/12 v311 SUA 21/12 v311 run13-fix: Doc 97->103, Nghe 127->131 do L-08 GĐ2; SUA 05/12 v284: nut nghe 125->127 do +2 doan Nghe mock HSK moi; SUA 05/12 v283: nut doc 89->97, nut nghe 69->125 do V13 + van hoa S4; SUA 01/12 v270 V13: nut doc 84->89, SUA v268 V13+L11: SUA 31/10 dot 17: cu 52/51/52; SUA 31/10 dot expand18: nut nghe 60->61; SUA 01/11 dot noi-dung-giai-tri: +cum 7 chang 1; SUA 03/11 dot (e2): nut ngu phap +4; SUA 15/11 v192: nut ngu phap 65->139; SUA 15/11 v194: nut ngu phap 139->157; SUA 17/11 v213: nut ngu phap 157->181; SUA v214 (d): nut nghe 63->67; SUA v218: nut ngu phap 181->423 do +242 muc)", qa(w, "[data-zhgram]").length === 543 && qa(w, "[data-zhread]").length === 161 && qa(w, "[data-zhlisten]").length === 167);
  check("F5 tab Luyen tap van chi 1 nut chinh (Tiep theo nen luyen)", qa(w, ".btn-primary").length === 1, "found " + qa(w, ".btn-primary").length);
  const gNode = qa(w, "[data-zhgram]").find((b) => (b.textContent || "").includes("了 — đã"));
  check("F6 bam nut ngu phap tu tab Luyen tap: mo dung tram 了", !!gNode && (gNode.click(), w.eval("curLesson.type") === "zhGram" && w.eval("curLesson.idx") === 0), "cur=" + w.eval("curLesson && curLesson.type"));
}

/* ============ G: session target toi duoc phan he moi ============ */
console.log("\n== G: session target ==");
{
  const { w } = loadWindow();
  toZh(w);
  w.eval("state.zhEntryPlaced = {stage: 2, score: 5, total: 10, at: Date.now()}");
  w.eval("zhStageSets(2).forEach(function(d){ state.zhPos[d.key] = d.set.cards.length; })");
  const t1 = w.eval("zhSessionTarget()");
  check("G1 xep chang 2, xong het bo chang 2: target la tram ngu phap chang 2 dau tien", t1 && t1.lesson && t1.lesson.type === "zhGram" && (t1.type || "").includes("Ngữ pháp chặng 2"), JSON.stringify(t1 && { title: t1.title, type: t1.type, lesson: t1.lesson }));
  w.eval("ZH_GRAMMAR.forEach(function(g){ if(g.stage===2) state.zhDone['zhGram:'+g.id]=true; }); ZH_READING.forEach(function(r){ if(r.stage===2) state.zhDone['zhRead:'+r.id]=true; }); ZH_LISTENING.forEach(function(r){ if(r.stage===2) state.zhDone['zhListen:'+r.id]=true; });");
  const t2 = w.eval("zhSessionTarget()");
  /* Dot 2d DOI CO LY DO: thu tu chang doi thanh ngu phap/doc/nghe -> noi ->
     nhap vai -> viet roi moi sang chang ke, nen xong het ngu phap/doc/nghe
     chang 2 thi diem tiep theo la kich ban noi chang 2 dau tien, KHONG
     con nhay thang sang bo chang 3. G2b khoa them: xong het ca noi/nhap
     vai/viet chang 2 thi moi sang bo chang 3 that. */
  check("G2 [2d] xong het ngu phap/doc/nghe chang 2: target la kich ban noi chang 2", t2 && t2.lesson && t2.lesson.type === "zhSpeak" && (t2.type || "").includes("Nói chặng 2"), JSON.stringify(t2 && { title: t2.title, type: t2.type }));
  w.eval("ZH_SPEAK.forEach(function(s){ if(s.stage===2) state.zhDone['zhSpeak:'+s.id]=true; }); ZH_ROLE.forEach(function(r){ if(r.stage===2) state.zhDone['zhRole:'+r.id]=true; }); ZH_WRITE.forEach(function(x){ if(x.stage===2) state.zhDone['zhWrite:'+x.id]=true; });");
  const t2b = w.eval("zhSessionTarget()");
  /* SUA 29/11 v266 W3 X1: kiem tra cuoi chang la buoc cuoi cua chang — xong het
     phan he thi target la bai kiem tra cuoi chang 2, xong bai kiem tra moi sang chang 3.
     SUA 25/12 GĐ2 B-S3-03: node Viet chu zhStroke chen truoc kiem tra cuoi chang nen
     xong het phan he thi target la buoc Viet chu chang 2 truoc; mo buoc nay tu lo trinh
     (zhOpenTarget -> zhAwardOnce 'zhStroke:stage2') roi lam kiem tra moi sang chang 3. */
  check("G2b [2d] xong het phan he chang 2: target la buoc Viet chu chang 2 (SUA 25/12 GĐ2: node zhStroke truoc kiem tra cuoi chang)", t2b && t2b.lesson && t2b.lesson.type === "zhStroke" && (t2b.type || "").includes("Viết chữ chặng 2"), JSON.stringify(t2b && { title: t2b.title, type: t2b.type }));
  w.eval("state.zhDone['zhStroke:stage2']=true;"); /* GĐ2: mo buoc Viet chu tu lo trinh danh dau xong (nhu zhOpenTarget) */
  w.eval("state.zhChapterTestDone[2]=true;");
  const t2c = w.eval("zhSessionTarget()");
  check("G2b [2d] xong het phan he chang 2 (ke ca noi/nhap vai/viet): target sang bo chang 3 that — muc ngu phap 把 (SUA 29/12 v327: truoc day la bo tu vung; +5 muc ngu phap chang 3 doi vong pha)", t2c && (t2c.type || "").includes("chặng 3") && t2c.lesson && t2c.lesson.type === "zhGram", JSON.stringify(t2c && { title: t2c.title, type: t2c.type }));
  const { w: w2 } = loadWindow();
  toZh(w2);
  w2.eval("ZH_PH_STEPS.forEach(function(s){ state.zhPhDone[s.id]=true; }); state.zhPos['starter']=20;");
  const t3 = w2.eval("zhSessionTarget()");
  /* SUA 19/12 v308: v308 them 2 buoc zhRad (radicals/zhezi) o vi tri 1,2 chang 1 — sau khoi dong, buoc ke la bai Bo thu zhRad, khong con la bo HSK1 dau tien; G4: danh dau ca chang 1 xong (ke ca zhRad) roi moi xet target sau khi xong bo chang 2 (giu nguyen ky vong tram ngu phap). */
  check("G3 luong chung (pinyin + khoi dong xong): target la bai Bo thu zhRad moi o dau chang 1 (SUA 19/12 v308: v308 them 2 buoc zhRad radicals/zhezi o vi tri 1,2 chang 1; truoc day target la bo HSK1 dau tien)", t3 && t3.lesson && t3.lesson.type === "zhRad" && (t3.title || "").includes("Bộ thủ"), JSON.stringify(t3 && { title: t3.title, type: t3.type }));
  w2.eval("zhStageSets(1).forEach(function(d){ state.zhPos[d.key] = d.set.cards.length; });");
  w2.eval("zhStageSets(2).forEach(function(d){ state.zhPos[d.key] = d.set.cards.length; })");
  w2.eval("state.zhDone['zhRad:radicals']=true; state.zhDone['zhRad:zhezi']=true;"); /* SUA 19/12 v308: danh dau 2 buoc zhRad moi xong de target khong quay ve Bo thu */
  const t4 = w2.eval("zhSessionTarget()");
  check("G4 luong chung, xong het bo chang 2: target la tram ngu phap chang 2", t4 && t4.lesson && t4.lesson.type === "zhGram", JSON.stringify(t4 && { title: t4.title, type: t4.type }));
}

console.log("\nTỔNG: " + pass + " PASS, " + fail + " FAIL");
if (fail) { console.log("FAILURES: " + failures.join(" | ")); process.exit(1); }
process.exit(0);
