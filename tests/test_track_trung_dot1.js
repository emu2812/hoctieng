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
  /* SUA v137 M5: mach pinyin khoa tuan tu — muon mo buoc idx phai xong cac buoc truoc; gieo done cho buoc truoc de mo thang buoc can kiem. */
  w.eval("state.zhPhDone = state.zhPhDone || {}; for (var i=0;i<" + idx + ";i++) state.zhPhDone[ZH_PH_STEPS[i].id]=true; saveState();");
  w.eval("lessonStart = Date.now(); openLesson({type:'zhPh', idx:" + idx + ", quiz:true, qi:0, score:0, picked:-1, finished:false, wrong:[]})");
}
function openEntryQuiz(w) {
  w.eval("lessonStart = Date.now(); openLesson({type:'zhEntry', quiz:true, qi:0, score:0, picked:-1, finished:false, wrong:[]})");
}

async function main() {
  /* SUA 11/12 v294: quiz chu ZH_PH da bo QT-34 — ly thuyet -> hoc xong/bo qua. */
  console.log("\n== A: ly thuyet thanh dieu (quiz da bo) ==");
  {
    const { w } = loadWindow();
    openPhQuiz(w, 2);
    const appTxt = txt(w, "#app") || "";
    check("A1 man ly thuyet thanh dieu: vi du truoc + khong quiz Cau 1/6", appTxt.includes("mā") && !appTxt.includes("Câu 1/6") && !w.document.querySelector("[data-zhq]"), appTxt.slice(0, 200));
    check("A2 co nut Nghe mau + Hoc xong + Bo qua buoc nay", !!w.document.querySelector("#zhPhListen") && !!w.document.querySelector("#zhPhStart") && !!w.document.querySelector("#zhPhSkip"));
  }
  console.log("\n== B: hoc xong ghi zhPhDone ==");
  {
    const { w } = loadWindow();
    openPhQuiz(w, 2);
    click(w, "#zhPhStart");
    check("B2 hoc xong buoc tones ghi zhPhDone = true + sang buoc ke", w.eval("!!state.zhPhDone['tones']") === true && w.eval("curLesson.idx") === 3);
  }
  console.log("\n== C: bo qua buoc ==");
  {
    const { w } = loadWindow();
    openPhQuiz(w, 2);
    click(w, "#zhPhSkip");
    check("C1 bam Bo qua: buoc tones vao zhPhSkipped", (w.eval("state.zhPhSkipped") || []).includes("tones"));
    check("C2 bam Bo qua: KHONG tinh xong (zhPhDone falsy)", !w.eval("state.zhPhDone['tones']"));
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
    check("E1 cả 7 bước pinyin đủ 42 câu đều có trường speak khác rỗng (SUA v172 F5: them buoc sandhi 6 cau; SUA v180: sandhi tach thanh 3 bai, moi bai 6 cau)", total === 42 && missing.length === 0, "total=" + total + " missing=" + missing.join(","));
    const tonesSpeak = steps[2].quiz.map((q) => q.speak).join("|"); // SUA v137 M5: tones la buoc 3
    check("E2 câu thanh điệu nghe đúng âm mang dấu (mā→妈, mǎ→马, thanh 4 đủ 4 âm)", tonesSpeak === "妈|马|妈麻马骂|吗|妈骂|你好", tonesSpeak);
  }


  console.log("\n== F: quiz chu da bo (SUA 11/12 v294) ==");
  {
    const { w } = loadWindow();
    openPhQuiz(w, 2);
    check("F1 khong quiz lap lai trong bai pinyin", !w.document.querySelector("[data-zhq]") && !w.document.querySelector("#zhQuizNext"));
  }

  console.log("\nTỔNG: " + pass + " PASS, " + fail + " FAIL");
  if (fail) { console.log("FAILURES: " + failures.join(" | ")); process.exit(1); }
  process.exit(0);
}
main().catch((e) => { console.log("ERROR " + (e && e.stack || e)); process.exit(1); });
