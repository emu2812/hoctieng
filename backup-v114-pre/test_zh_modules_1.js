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
const configSrc = fs.readFileSync(BASE + "/english-web-standalone/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/english-web-standalone/content.js", "utf8");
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
  try { const g = w.document.querySelector("#landGuest"); if (g) g.click(); const e2 = w.document.querySelector("#landEn"); if (e2) e2.click(); } catch (e) {}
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
  check("A1 du 65 tram ngu phap (SUA 31/10 dot 17: chang 1: 11, chang 2: 11, chang 3: 12, chang 4: 10, chang 5: 8, chang 6: 8; cu 52; SUA 01/11 dot noi-dung-giai-tri: chang 1: 11->12 do cum 7; SUA 03/11 dot (e2): chang 5/6 moi cap +2)", g.length === 65 && g.filter((x) => x.stage === 1).length === 12 && g.filter((x) => x.stage === 2).length === 11 && g.filter((x) => x.stage === 3).length === 12 && g.filter((x) => x.stage === 4).length === 10 && g.filter((x) => x.stage === 5).length === 10 && g.filter((x) => x.stage === 6).length === 10, "found " + g.length);
  let badG = [];
  g.forEach((s) => {
    if (!(s.id && s.title && s.hook && s.rule && s.tip && s.note)) badG.push(s.id + ":thieu-truong");
    if (!((s.examples || []).length >= 3 && s.examples.length <= 5)) badG.push(s.id + ":vi-du");
    if (!s.speak) badG.push(s.id + ":speak");
    (s.quiz || []).forEach((q, i) => { if (!(q.q && (q.o || []).length >= 2 && q.a >= 0 && q.a < q.o.length && q.why)) badG.push(s.id + "#" + (i + 1)); });
    if ((s.quiz || []).length !== 6) badG.push(s.id + ":quiz-len");
  });
  check("A2 moi tram du truong, 3-5 vi du, 6 cau quiz co dap an + giai thich", badG.length === 0, badG.join(","));
  /* PHA 3 (probe: doc tong 31 = chang 2: 6, chang 3: 7, chang 4/5/6: 6 moi chang; moi bai 5 cau). */
  check("A3 du 61 bai doc (SUA 31/10 dot 17: chang 1: 10, chang 2: 10, chang 3: 10, chang 4: 10, chang 5: 10, chang 6: 10; cu 51; SUA 01/11 dot noi-dung-giai-tri: chang 1: 10->11 do cum 7), moi bai 5 cau", r.length === 61 && r.filter((x) => x.stage === 1).length === 11 && r.filter((x) => x.stage === 2).length === 10 && r.filter((x) => x.stage === 3).length === 10 && r.filter((x) => x.stage === 4).length === 10 && r.filter((x) => x.stage === 5).length === 10 && r.filter((x) => x.stage === 6).length === 10 && r.every((x) => x.questions.length === 5), r.map((x) => x.questions.length).join(","));
  let badR = [];
  r.forEach((s) => {
    if (!(s.id && s.title && s.topic && s.text && s.pinyin && s.vi && s.note)) badR.push(s.id + ":thieu-truong");
    s.questions.forEach((q, i) => { if (!(q.q && (q.o || []).length >= 2 && q.a >= 0 && q.a < q.o.length && q.why)) badR.push(s.id + "#" + (i + 1)); });
  });
  check("A4 moi bai doc du truong, moi cau co dap an + giai thich", badR.length === 0, badR.join(","));
  /* PHA 3 (probe: nghe tong 36 = chang 2: 7, chang 3: 8, chang 4/5/6: 7 moi chang; moi doan 4-5 cau). */
  check("A5 du 63 doan nghe (SUA 31/10 dot 17: chang 1: 10, chang 2: 10, chang 3: 10, chang 4: 10, chang 5: 10, chang 6: 10; cu 52; SUA 31/10 dot expand18: chang 1: 10->11 do +1 bai Nghe mock L1; SUA 01/11 dot noi-dung-giai-tri: chang 1: 11->13 do cum 7), moi doan 4-5 cau", li.length === 63 && li.filter((x) => x.stage === 1).length === 13 && li.filter((x) => x.stage === 2).length === 10 && li.filter((x) => x.stage === 3).length === 10 && li.filter((x) => x.stage === 4).length === 10 && li.filter((x) => x.stage === 5).length === 10 && li.filter((x) => x.stage === 6).length === 10 && li.every((x) => x.questions.length >= 4 && x.questions.length <= 5), li.map((x) => x.questions.length).join(","));
  let badL = [];
  li.forEach((s) => {
    if (!(s.id && s.title && s.topic && s.note)) badL.push(s.id + ":thieu-truong");
    if (!((s.lines || []).length >= 4)) badL.push(s.id + ":lines");
    (s.lines || []).forEach((ln) => { if (!(ln.sp && ln.han && ln.py && ln.vi)) badL.push(s.id + ":line-truong"); });
    s.questions.forEach((q, i) => { if (!(q.q && (q.o || []).length >= 2 && q.a >= 0 && q.a < q.o.length && q.why)) badL.push(s.id + "#" + (i + 1)); });
  });
  check("A6 moi doan nghe du truong, >=4 luot thoai du han/py/vi, cau co dap an + giai thich", badL.length === 0, badL.join(","));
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
  /* PHA 3: nut ban do 18/12/15 -> 41/31/36; duong vao bo tu 19 -> 23 (nhu E2 o hsk_track:
     5 bo HSK1 vao qua lo trinh chang 1). */
  check("E1 ban do co 65 nut ngu phap + 61 nut doc + 63 nut nghe (SUA 31/10 dot 17: cu 52/51/52; SUA 31/10 dot expand18: nut nghe 60->61; SUA 01/11 dot noi-dung-giai-tri: +cum 7 chang 1; SUA 03/11 dot (e2): nut ngu phap +4)", qa(w, "[data-zhgram]").length === 65 && qa(w, "[data-zhread]").length === 61 && qa(w, "[data-zhlisten]").length === 63,
    "gram=" + qa(w, "[data-zhgram]").length + " read=" + qa(w, "[data-zhread]").length + " listen=" + qa(w, "[data-zhlisten]").length);
  /* SUA 28/10 (dot trung T-V3): ban do du 28 duong vao bo tu (them 5 nut HSK1 chang 1). */
  check("E2 ban do van du 272 duong vao bo tu (SUA 30/10 dot expand10: 1 khoi dong + 228 zhVocab; SUA 02/11 dot (e1): 1 khoi dong + 237 zhVocab; SUA 03/11 dot (e2): 1 khoi dong + 271 zhVocab), khong con chu hoc noi", qa(w, "[data-zhset]").length === 272 && !(txt(w, "#app") || "").includes("học nối"));
  const readNode = qa(w, "[data-zhread]").find((b) => (b.textContent || "").includes("Bị cảm"));
  check("E3 bam nut doc chang 3 (Bi cam) tu ban do: mo dung bai doc", !!readNode && (readNode.click(), w.eval("curLesson.type") === "zhRead" && w.eval("curLesson.idx") === 6), "cur=" + w.eval("curLesson && curLesson.type"));
}

/* ============ F: tab Luyen tap liet ke chang 2-3 + 3 phan he ============ */
console.log("\n== F: tab Luyện tập ==");
{
  const { w } = loadWindow();
  toZh(w);
  w.eval("go('practice')");
  const appTxt = txt(w, "#app") || "";
  check("F1 tab Luyen tap co nhom Tu vung chang 2 va chang 3", appTxt.includes("Từ vựng chặng 2") && appTxt.includes("Từ vựng chặng 3"), appTxt.slice(0, 300));
  check("F2 tab Luyen tap co du 272 duong vao bo tu (SUA 30/10 dot expand10: 1 khoi dong + 228 zhVocab; SUA 02/11 dot (e1): 1 khoi dong + 237 zhVocab; SUA 03/11 dot (e2): 1 khoi dong + 271 zhVocab)", qa(w, "[data-zhset]").length === 272, "found " + qa(w, "[data-zhset]").length);
  check("F3 tab Luyen tap co 3 nhom ky nang moi (Ngu phap/Doc/Nghe chang 1-6, dot B8)", appTxt.includes("Ngữ pháp chặng 1–6") && appTxt.includes("Đọc chặng 1–6") && appTxt.includes("Nghe chặng 1–6"));
  /* PHA 3 — SUA LAI SAU KHI PROBE TAB LUYEN TAP: tab Luyen tap chi liet ke phan he
     chang 2-4 (nhu cu, nhan nhom "chang 2-4"), khong liet ke chang 5-6; so nut that
     la ngu phap 8+9+8=25, doc 6+7+6=19, nghe 7+8+7=22 (probe). Chang 5-6 vao qua ban do. */
  check("F4 tab Luyen tap co du nut phan he chang 1-6 (65/61/63, SUA 31/10 dot 17: cu 52/51/52; SUA 31/10 dot expand18: nut nghe 60->61; SUA 01/11 dot noi-dung-giai-tri: +cum 7 chang 1; SUA 03/11 dot (e2): nut ngu phap +4)", qa(w, "[data-zhgram]").length === 65 && qa(w, "[data-zhread]").length === 61 && qa(w, "[data-zhlisten]").length === 63);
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
  check("G2b [2d] xong het phan he chang 2 (ke ca noi/nhap vai/viet): target sang bo chang 3 that", t2b && (t2b.type || "").includes("chặng 3") && t2b.lesson && t2b.lesson.type === "zhVocab", JSON.stringify(t2b && { title: t2b.title, type: t2b.type }));
  const { w: w2 } = loadWindow();
  toZh(w2);
  w2.eval("ZH_PH_STEPS.forEach(function(s){ state.zhPhDone[s.id]=true; }); state.zhPos['starter']=20;");
  const t3 = w2.eval("zhSessionTarget()");
  /* PHA 3: sau khoi dong, buoc ke la bo HSK1 dau tien (chang 1 nay co 5 bo HSK1),
     khong phai bo HSK2 — sua G3 cho dung luong that; G4: danh dau ca chang 1 xong
     roi moi xet target sau khi xong bo chang 2 (giu nguyen ky vong tram ngu phap). */
  check("G3 luong chung (pinyin + khoi dong xong): target la bo HSK1 dau tien (pha 3), chua nhay toi phan he", t3 && t3.lesson && t3.lesson.type === "zhVocab" && (t3.title || "").includes("HSK1 — Gia đình và bản thân"), JSON.stringify(t3 && { title: t3.title, type: t3.type }));
  w2.eval("zhStageSets(1).forEach(function(d){ state.zhPos[d.key] = d.set.cards.length; });");
  w2.eval("zhStageSets(2).forEach(function(d){ state.zhPos[d.key] = d.set.cards.length; })");
  const t4 = w2.eval("zhSessionTarget()");
  check("G4 luong chung, xong het bo chang 2: target la tram ngu phap chang 2", t4 && t4.lesson && t4.lesson.type === "zhGram", JSON.stringify(t4 && { title: t4.title, type: t4.type }));
}

console.log("\nTỔNG: " + pass + " PASS, " + fail + " FAIL");
if (fail) { console.log("FAILURES: " + failures.join(" | ")); process.exit(1); }
process.exit(0);
