/* Test jsdom dot 1 "Track Trung ngang bang — nut bai pinyin" (26/10/2026).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_track_trung_dot1.js
   Do: (1) moi cau quiz pinyin co nut Nghe doc dung am speak bang giong
   zh-CN; (2) pha quiz co nut "Bo qua buoc nay" ghi zhPhSkipped, KHONG
   tinh xong; (3) sau khi chon dap an, thanh dinh duoi co nut chinh
   "Tiep tuc →" tuong duong nut trong the, bam thi sang cau tiep; (4) lam
   xong bai van ghi zhPhDone nhu cu; (5) kiem tra dau vao HSK dung chung
   ham renderZhQuiz nhung KHONG doi hanh vi (khong nut nghe, khong nut
   bo qua, khong nut thanh duoi). Khong hoan doi file that. */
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
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n"));
  try { const g = w.document.querySelector("#landGuest"); if (g) g.click(); const e2 = w.document.querySelector("#landEn"); if (e2) e2.click(); } catch (e) {}
  return { dom, w };
}
function click(w, sel) { const el = w.document.querySelector(sel); if (!el) throw new Error("không thấy " + sel); el.click(); return el; }
function txt(w, sel) { const el = w.document.querySelector(sel); return el ? el.textContent : null; }
function qa(w, sel) { return [...w.document.querySelectorAll(sel)]; }
/* SUA 28/10 (dot trung T-V1): quiz Trung xao dap an luc render — bam theo TEXT dap an,
   khong bam theo chi so (chi so nay la vi tri hien thi, khong phai dap an goc). */
function btnZhText(w, q, wrong) {
  const correct = q.o[q.a];
  const btns = qa(w, "[data-zhq]");
  const b = wrong ? btns.find((x) => (x.textContent || "") !== correct) : btns.find((x) => (x.textContent || "") === correct);
  if (!b) throw new Error("khong thay nut dap an " + (wrong ? "sai" : "dung"));
  return b;
}
let pass = 0, fail = 0;
const failures = [];
function check(name, cond, extra) {
  if (cond) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}
function barNext(w) { return qa(w, "#bottombar [data-bar-next]").find((b) => (b.textContent || "").includes("Tiếp tục")); }
function openPhQuiz(w, idx) {
  w.eval("lessonStart = Date.now(); openLesson({type:'zhPh', idx:" + idx + ", quiz:true, qi:0, score:0, picked:-1, finished:false, wrong:[]})");
}
function openEntryQuiz(w) {
  w.eval("lessonStart = Date.now(); openLesson({type:'zhEntry', quiz:true, qi:0, score:0, picked:-1, finished:false, wrong:[]})");
}

async function main() {
  /* ============ A: quiz pinyin — nghe / bỏ qua / nút thanh dưới ============ */
  console.log("\n== A: quiz pinyin ==");
  {
    const { w } = loadWindow();
    w.SpeechSynthesisUtterance = function (t) { this.text = t; };
    w.speechSynthesis = { cancel() {}, speak(u) { w.__spoken = u; }, getVoices() { return []; } };
    openPhQuiz(w, 0);
    const appTxt = txt(w, "#app") || "";
    check("A1 màn quiz thanh điệu đúng câu 1/6 trong ảnh chụp", appTxt.includes("Câu 1/6") && appTxt.includes("mā") && appTxt.includes("mang dấu thanh nào"), appTxt.slice(0, 200));
    check("A2 trước khi chọn: có nút Nghe + nút Bỏ qua bước này", !!w.document.querySelector("#zhQuizListen") && !!w.document.querySelector("#zhQuizSkip") && (txt(w, "#zhQuizSkip") || "").includes("Bỏ qua bước này"));
    check("A3 trước khi chọn: thanh dưới CHỈ có Quay lại, chưa có nút chính", !!w.document.querySelector("#bottombar #bbBack") && !barNext(w), "bar=" + (txt(w, "#bottombar") || ""));
    check("A3b trước khi chọn: trong thẻ cũng CHƯA có nút 'Tiếp tục'", !w.document.querySelector("#zhQuizNext"));
    click(w, "#zhQuizListen");
    check("A4 bấm Nghe ở câu thanh điệu: đọc đúng âm 妈 bằng giọng zh-CN", !!w.__spoken && w.__spoken.text === "妈" && w.__spoken.lang === "zh-CN", w.__spoken ? w.__spoken.text + "/" + w.__spoken.lang : "không đọc");
    const q1 = w.eval("ZH_PH_STEPS[0].quiz[0]");
    btnZhText(w, q1, false).click(); // tra loi DUNG theo text de khong sinh cau lap, giu "Cau 2/6"
    check("A5 sau khi chọn: nút trong thẻ 'Tiếp tục →' hiện", (() => { const b = w.document.querySelector("#zhQuizNext"); return !!b && (b.textContent || "").includes("Tiếp tục"); })());
    /* SUA 28/10 (theo chong trung C1b/dup_continue): quiz pinyin chi giu nut trong the — thanh duoi khong con nut trung. */
    check("A6 sau khi chọn: thanh dưới KHÔNG có nút 'Tiếp tục →' trùng (chỉ nút trong thẻ)", !barNext(w), "bar=" + (txt(w, "#bottombar") || ""));
    w.document.querySelector("#zhQuizNext").click();
    const appTxt2 = txt(w, "#app") || "";
    check("A7 bấm nút trong thẻ: sang câu 2/6, thanh dưới vẫn không có nút trùng", appTxt2.includes("Câu 2/6") && !barNext(w), appTxt2.slice(0, 160));
    check("A8 câu 2 vẫn có nút Nghe (đọc đúng âm của câu đó)", !!w.document.querySelector("#zhQuizListen"));
    w.__spoken = null;
    click(w, "#zhQuizListen");
    const speak2 = w.eval("ZH_PH_STEPS[0].quiz[1].speak");
    check("A9 nút Nghe câu 2 đọc đúng trường speak của câu đó", !!w.__spoken && w.__spoken.text === speak2 && speak2 === "马", w.__spoken ? w.__spoken.text : "không đọc");
  }

  /* ============ B: làm xong bài vẫn ghi zhPhDone như cũ ============ */
  console.log("\n== B: làm xong bài ==");
  {
    const { w } = loadWindow();
    openPhQuiz(w, 0);
    const quiz = w.eval("ZH_PH_STEPS[0].quiz");
    for (let i = 0; i < quiz.length; i++) {
      const btn = btnZhText(w, quiz[i], false);
      btn.click();
      if (i < quiz.length - 1) click(w, "#zhQuizNext");
      else click(w, "#zhQuizNext");
    }
    const finTxt = txt(w, "#app") || "";
    check("B1 làm hết 6 câu: màn tổng kết 'Xong bài luyện!' + đúng 6/6", finTxt.includes("Xong bài luyện!") && finTxt.includes("6/6"), finTxt.slice(0, 200));
    check("B2 bước tones ghi zhPhDone = true", w.eval("!!state.zhPhDone['tones']") === true);
    check("B3 màn tổng kết: có thẻ 'Học tiếp' (thanh dưới không thêm nút 'Bài tiếp theo' trùng), không sót nút 'Tiếp tục →'", !!w.document.querySelector("#zhNextStepBtn") && !w.document.querySelector("#btnNextStep") && !barNext(w), "bar=" + (txt(w, "#bottombar") || ""));
  }

  /* ============ C: bỏ qua trong pha quiz ============ */
  console.log("\n== C: bỏ qua trong pha quiz ==");
  {
    const { w } = loadWindow();
    openPhQuiz(w, 0);
    click(w, "#zhQuizSkip");
    check("C1 bấm Bỏ qua: bước tones vào zhPhSkipped", (w.eval("state.zhPhSkipped") || []).includes("tones"));
    check("C2 bấm Bỏ qua: KHÔNG tính xong (zhPhDone falsy)", !w.eval("state.zhPhDone['tones']"));
    check("C3 bấm Bỏ qua: rời màn quiz (không còn nút bỏ qua quiz)", !w.document.querySelector("#zhQuizSkip") && !(txt(w, "#app") || "").includes("Câu 1/6"));
    check("C4 sau bỏ qua: không sót nút thanh dưới của bài cũ", !barNext(w));
  }

  /* ============ D: kiểm tra đầu vào HSK giữ nguyên hành vi ============ */
  console.log("\n== D: kiểm tra đầu vào HSK ==");
  {
    const { w } = loadWindow();
    openEntryQuiz(w);
    check("D1 kiểm tra đầu vào: KHÔNG có nút Nghe mới", !w.document.querySelector("#zhQuizListen"));
    check("D2 kiểm tra đầu vào: KHÔNG có nút Bỏ qua mới", !w.document.querySelector("#zhQuizSkip"));
    check("D2b kiểm tra đầu vào trước khi chọn: CHƯA có nút 'Tiếp tục' trong thẻ", !w.document.querySelector("#zhQuizNext"));
    const opt = qa(w, "[data-zhq]")[0];
    if (!opt) throw new Error("không thấy đáp án kiểm tra đầu vào");
    opt.click();
    check("D3 sau khi chọn ở kiểm tra đầu vào: vẫn có 'Tiếp tục →' trong thẻ (chỉ đổi chữ)", (() => { const b = w.document.querySelector("#zhQuizNext"); return !!b && (b.textContent || "").includes("Tiếp tục"); })());
    check("D4 sau khi chọn ở kiểm tra đầu vào: thanh dưới KHÔNG có nút chính mới", !barNext(w), "bar=" + (txt(w, "#bottombar") || ""));
  }

  /* ============ E: dữ liệu speak đủ cho cả 4 bước pinyin ============ */
  console.log("\n== E: dữ liệu speak ==");
  {
    const { w } = loadWindow();
    const steps = w.eval("ZH_PH_STEPS");
    let total = 0, missing = [];
    steps.forEach((s) => (s.quiz || []).forEach((q, i) => { total++; if (!q.speak) missing.push(s.id + "#" + (i + 1)); }));
    check("E1 cả 4 bước pinyin đủ 24 câu đều có trường speak khác rỗng", total === 24 && missing.length === 0, "total=" + total + " missing=" + missing.join(","));
    const tonesSpeak = steps[0].quiz.map((q) => q.speak).join("|");
    check("E2 câu thanh điệu nghe đúng âm mang dấu (mā→妈, mǎ→马, thanh 4 đủ 4 âm)", tonesSpeak === "妈|马|妈麻马骂|吗|妈骂|你好", tonesSpeak);
  }


  /* ============ F: lặp lại ngắt quãng trong bài quiz pinyin (gọn) ============ */
  console.log("\n== F: lặp lại ngắt quãng ==");
  {
    const { w } = loadWindow();
    openPhQuiz(w, 0);
    const quiz = w.eval("ZH_PH_STEPS[0].quiz");
    const ans = (q, wrong) => btnZhText(w, q, !!wrong).click();
    const nx = () => click(w, "#zhQuizNext");
    ans(quiz[0], true); nx(); // Q1 sai
    check("F1 sai Q1: câu kế là Q2 (không hỏi lại ngay)", (txt(w, "#app") || "").includes(quiz[1].q));
    ans(quiz[1]); nx(); // Q2 đúng
    ans(quiz[2]); nx(); // Q3 đúng -> câu lặp Q1
    check("F2 sau Q2+Q3: câu lặp lại của Q1 xuất hiện", (txt(w, "#app") || "").includes(quiz[0].q));
    check("F3 trước câu lặp: điểm lần đầu = 2", w.eval("curLesson.score") === 2);
    ans(quiz[0]); // câu lặp đúng
    check("F4 câu lặp đúng: KHÔNG cộng điểm (vẫn 2)", w.eval("curLesson.score") === 2);
    nx();
    ans(quiz[3]); nx(); ans(quiz[4]); nx(); ans(quiz[5]); nx();
    const fin = txt(w, "#app") || "";
    check("F5 tổng kết: điểm lần đầu 5/6 + ghi chú không cộng điểm trùng", fin.includes("5/6") && fin.includes("không cộng điểm trùng"), fin.slice(0, 200));
  }

  console.log("\nTỔNG: " + pass + " PASS, " + fail + " FAIL");
  if (fail) { console.log("FAILURES: " + failures.join(" | ")); process.exit(1); }
  process.exit(0);
}
main().catch((e) => { console.log("ERROR " + (e && e.stack || e)); process.exit(1); });
