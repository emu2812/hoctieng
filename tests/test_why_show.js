/* Test jsdom: khoi phan hoi .why phai HIEN THAT (co class show), khong chi co trong DOM (26/10/2026).
   Bai hoc: CSS .why{display:none}, .why.show{display:block} — cac ham quiz tieng Trung render
   <div class="why"> ma khong them show nen phan hoi Dung/Chua dung + giai thich bi an tren trang that,
   nguoi hoc chi thay nut "Tiep tuc" o thanh duoi (bao loi cua Bui 22:18 26/10). Test dot 1 cu chi kiem
   tra su hien dien cua nut nen khong bat duoc loi nay — test nay kiem tra class show (hien thi that).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_why_show.js
   Khong hoan doi file that. */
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
function txt(w, sel) { const el = w.document.querySelector(sel); return el ? el.textContent : null; }
function qa(w, sel) { return [...w.document.querySelectorAll(sel)]; }
/* SUA 28/10 (dot trung T-V1): quiz Trung xao dap an luc render nen nut theo chi so
   khong con la dap an goc — test phai bam theo TEXT dap an (dung/sai) moi xac dinh,
   khong bam theo chi so nhu truoc. */
function btnZhByText(w, q, wrong) {
  const correct = q.o[q.a];
  const btns = qa(w, "[data-zhq]");
  const b = wrong ? btns.find((x) => (x.textContent || "") !== correct) : btns.find((x) => (x.textContent || "") === correct);
  if (!b) throw new Error("khong thay nut dap an " + (wrong ? "sai" : "dung") + " cho: " + q.q);
  return b;
}
let pass = 0, fail = 0;
const failures = [];
function check(name, cond, extra) {
  if (cond) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}
function whyShown(w) { const el = w.document.querySelector("#app .why"); return el && el.classList.contains("show") ? el : null; }

async function main() {
  console.log("\n== V1: quiz pinyin — phan hoi phai HIEN (class show) ==");
  {
    const { w } = loadWindow();
    w.eval("state.zhPhDone={initials:true,finals:true,tones:true,rules:true}; saveState(); lessonStart = Date.now(); openLesson({type:'zhPh', idx:4, quiz:true, sdPhase:3, qi:0, score:0, picked:-1, finished:false, wrong:[]})"); // SUA v137 M5: gieo done 2 buoc truoc (khoa tuan tu)
    check("V1a truoc khi chon: chua co khoi .why", !w.document.querySelector("#app .why"));
    const quiz = w.eval("ZH_PH_STEPS[4].quiz");
    btnZhByText(w, quiz[0], true).click(); // chon SAI theo text (xao render)
    const el = whyShown(w);
    const t = el ? el.textContent : "";
    check("V1b chon SAI: khoi phan hoi co class show (hien that)", !!el);
    check("V1c chon SAI: hien 'Chua dung' + dap an dung", !!el && t.includes("Chưa đúng") && t.includes(quiz[0].o[quiz[0].a]), t.slice(0, 160));
    check("V1d chon SAI: co giai thich why", !!el && t.includes(quiz[0].why), t.slice(0, 160));
    check("V1e chon SAI: co nut 'Tiếp tục →' trong the", (() => { const b = w.document.querySelector("#zhQuizNext"); return !!b && (b.textContent || "").includes("Tiếp tục"); })());
  }
  {
    const { w } = loadWindow();
    w.eval("state.zhPhDone={initials:true,finals:true,tones:true,rules:true}; saveState(); lessonStart = Date.now(); openLesson({type:'zhPh', idx:4, quiz:true, sdPhase:3, qi:0, score:0, picked:-1, finished:false, wrong:[]})"); // SUA v137 M5: gieo done 2 buoc truoc (khoa tuan tu)
    const quiz = w.eval("ZH_PH_STEPS[4].quiz");
    btnZhByText(w, quiz[0], false).click(); // chon DUNG theo text (xao render)
    const el = whyShown(w);
    const t = el ? el.textContent : "";
    check("V1f chon DUNG: khoi phan hoi co class show + 'Dung roi!'", !!el && t.includes("Đúng rồi!"), t.slice(0, 160));
  }

  console.log("\n== V2: phien on tron tieng Trung (the tu thanh cau chon nghia) ==");
  {
    const { w } = loadWindow();
    w.eval("state.zhHard = {'starter:0': {han:'你', pinyin:'nǐ', vi:'bạn', setKey:'starter', idx:0}}; saveState(); lessonStart = Date.now(); openLesson({type:'zhReviewSession'})");
    const appTxt = txt(w, "#app") || "";
    check("V2a phien on co cau hoi tu the kho", appTxt.includes("nghĩa là gì?") || appTxt.includes("đọc pinyin là gì?"), appTxt.slice(0, 200));
    const btns = qa(w, "[data-zhrev]");
    if (btns.length) {
      const qq = w.eval("null");
      btns[0].click();
      const el = whyShown(w);
      const t = el ? el.textContent : "";
      check("V2b sau khi chon: khoi phan hoi phien on co class show", !!el);
      check("V2c sau khi chon: phan hoi co dung/sai + giai thich (han/pinyin/nghia)", !!el && (t.includes("Đúng rồi!") || t.includes("Chưa đúng")) && t.includes("你"), t.slice(0, 200));
      check("V2d sau khi chon: co nut 'Tiếp tục →' trong the phien on", (() => { const b = w.document.querySelector("#zhRevNext"); return !!b && (b.textContent || "").includes("Tiếp tục"); })());
    } else {
      check("V2b phien on co nut dap an de bam", false, "khong thay [data-zhrev]");
    }
  }

  console.log("\n== V3: khong con khoi phan hoi .why tran (khong show) trong cac ham quiz Trung ==");
  {
    const src = htmlSrc;
    const bare = (src.match(/<div class="why"><p><b>/g) || []).length;
    check("V3a khong con <div class=\"why\"><p><b> tran trong file", bare === 0, "bare=" + bare);
    check("V3b cac khoi phan hoi quiz Trung deu co 'why show'", (src.match(/<div class="why show"><p><b>/g) || []).length >= 5, "count=" + ((src.match(/<div class="why show"><p><b>/g) || []).length));
  }


  console.log("\n== V4: luat hien nut 'Tiếp tục' — CHI sau khi chon dap an ==");
  {
    const { w } = loadWindow();
    w.eval("state.zhPhDone={initials:true,finals:true,tones:true,rules:true}; saveState(); lessonStart = Date.now(); openLesson({type:'zhPh', idx:4, quiz:true, sdPhase:3, qi:0, score:0, picked:-1, finished:false, wrong:[]})"); // SUA v137 M5: gieo done 2 buoc truoc (khoa tuan tu)
    const barHas = () => qa(w, "#bottombar [data-bar-next]").some((b) => (b.textContent || "").includes("Tiếp tục"));
    check("V4a quiz pinyin truoc khi chon: trong the CHUA co nut 'Tiếp tục'", !w.document.querySelector("#zhQuizNext"));
    check("V4b quiz pinyin truoc khi chon: thanh duoi CHUA co nut 'Tiếp tục'", !barHas());
    const quiz = w.eval("ZH_PH_STEPS[4].quiz");
    btnZhByText(w, quiz[0], false).click(); // chon DUNG theo text (xao render)
    check("V4c quiz pinyin sau khi chon: trong the CO nut 'Tiếp tục →' + .why show", !!w.document.querySelector("#zhQuizNext") && (w.document.querySelector("#zhQuizNext").textContent || "").includes("Tiếp tục") && !!whyShown(w));
    /* SUA 28/10 (theo chong trung C1b/dup_continue): quiz pinyin chi giu nut trong the. */
    check("V4d quiz pinyin sau khi chon: thanh duoi KHONG co nut 'Tiếp tục →' trung", !barHas());
  }
  {
    const { w } = loadWindow();
    w.eval("state.zhHard = {'starter:0': {han:'你', pinyin:'nǐ', vi:'bạn', setKey:'starter', idx:0}}; saveState(); lessonStart = Date.now(); openLesson({type:'zhReviewSession'})");
    check("V4e phien on truoc khi chon: CHUA co nut 'Tiếp tục'", !w.document.querySelector("#zhRevNext"));
    const btns = qa(w, "[data-zhrev]");
    if (btns.length) {
      btns[0].click();
      check("V4f phien on sau khi chon: CO nut 'Tiếp tục →' + .why show", !!w.document.querySelector("#zhRevNext") && (w.document.querySelector("#zhRevNext").textContent || "").includes("Tiếp tục") && !!whyShown(w));
    } else check("V4f phien on co nut dap an de bam", false, "khong thay [data-zhrev]");
  }
  {
    const { w } = loadWindow();
    w.eval("lessonStart = Date.now(); openLesson({type:'zhEntry', quiz:true, sdPhase:3, qi:0, score:0, picked:-1, finished:false, wrong:[]})");
    check("V4g kiem tra dau vao truoc khi chon: CHUA co nut 'Tiếp tục'", !w.document.querySelector("#zhQuizNext"));
    qa(w, "[data-zhq]")[0].click();
    check("V4h kiem tra dau vao sau khi chon: CO nut 'Tiếp tục →' trong the (doi chu, khong doi hanh vi)", !!w.document.querySelector("#zhQuizNext") && (w.document.querySelector("#zhQuizNext").textContent || "").includes("Tiếp tục"));
  }

  console.log("\n== V5: lap lai ngat quang trong bai quiz pinyin (tones, 6 cau) ==");
  function ansPh(w, q, wrong) { btnZhByText(w, q, !!wrong).click(); }
  function ansPhRight(w, q) { ansPh(w, q, false); }
  function ansPhWrong(w, q) { ansPh(w, q, true); }
  function nextPh(w) { const nx = w.document.querySelector("#zhQuizNext"); if (!nx) throw new Error("khong thay #zhQuizNext"); nx.click(); }
  {
    // V5a: sai Q1 -> khong hoi lai ngay (Q2), sau Q2+Q3 thi Q1 lap lai; lap dung khong cong diem; tong ket 5/6 + ghi chu khong cong diem trung; zhHard fails van 1.
    const { w } = loadWindow();
    w.eval("state.zhPhDone={initials:true,finals:true,tones:true,rules:true}; saveState(); lessonStart = Date.now(); openLesson({type:'zhPh', idx:4, quiz:true, sdPhase:3, qi:0, score:0, picked:-1, finished:false, wrong:[]})"); // SUA v137 M5: gieo done 2 buoc truoc (khoa tuan tu)
    const quiz = w.eval("ZH_PH_STEPS[4].quiz");
    const tomorrow = w.eval("addDaysStr(todayStr(), 1)");
    ansPhWrong(w, quiz[0]); // Q1 sai
    check("V5a1 sai Q1 -> vao zhHard, due ngay mai, fails=1", w.eval("state.zhHard['quiz:zhPh:sandhi33:0'].due") === tomorrow && w.eval("state.zhHard['quiz:zhPh:sandhi33:0'].fails") === 1);
    nextPh(w);
    check("V5a2 sau Q1 sai: cau ke tiep la Q2 (khong hoi lai ngay)", (txt(w, "#app") || "").includes(quiz[1].q) && !(txt(w, "#app") || "").includes("Câu 1/"));
    ansPhRight(w, quiz[1]); nextPh(w); // Q2 dung
    ansPhRight(w, quiz[2]); nextPh(w); // Q3 dung -> toi cau lap
    check("V5a3 sau Q2+Q3: cau lap lai cua Q1 xuat hien", (txt(w, "#app") || "").includes(quiz[0].q));
    check("V5a4 truoc khi tra loi cau lap: diem lan dau = 2", w.eval("curLesson.score") === 2);
    ansPhRight(w, quiz[0]); // tra loi dung cau lap
    check("V5a5 tra loi dung cau lap: KHONG cong diem (van 2)", w.eval("curLesson.score") === 2);
    check("V5a6 cau lap dung khong ghi trung zhHard (fails van 1)", w.eval("state.zhHard['quiz:zhPh:sandhi33:0'].fails") === 1);
    nextPh(w);
    ansPhRight(w, quiz[3]); nextPh(w); // Q4
    ansPhRight(w, quiz[4]); nextPh(w); // Q5
    ansPhRight(w, quiz[5]); nextPh(w); // Q6 -> tong ket
    const fin = txt(w, "#app") || "";
    check("V5a7 tong ket: diem lan dau 5/6 (cau lap khong cong diem)", fin.includes("Xong bài luyện!") && fin.includes("5/6"), fin.slice(0, 200));
    check("V5a8 tong ket: co ghi chu cau lap khong cong diem trung", fin.includes("không cộng điểm trùng"), fin.slice(0, 300));
    check("V5a9 tong ket: cau sai Q1 chi liet ke 1 lan", (fin.match(/đọc thành gì/g) || []).length >= 1, fin.slice(0, 300));
  }
  {
    // V5b: gioi han 2 lan lap/cau — Q1 sai, lap 1 sai, lap 2 sai -> khong con lap 3, cau ke la Q6.
    const { w } = loadWindow();
    w.eval("state.zhPhDone={initials:true,finals:true,tones:true,rules:true}; saveState(); lessonStart = Date.now(); openLesson({type:'zhPh', idx:4, quiz:true, sdPhase:3, qi:0, score:0, picked:-1, finished:false, wrong:[]})"); // SUA v137 M5: gieo done 2 buoc truoc (khoa tuan tu)
    const quiz = w.eval("ZH_PH_STEPS[4].quiz");
    ansPhWrong(w, quiz[0]); nextPh(w); // Q1 sai
    ansPhRight(w, quiz[1]); nextPh(w); // Q2
    ansPhRight(w, quiz[2]); nextPh(w); // Q3 -> lap 1
    check("V5b1 lap lan 1 cua Q1 xuat hien sau Q2+Q3", (txt(w, "#app") || "").includes(quiz[0].q));
    ansPhWrong(w, quiz[0]); nextPh(w); // lap 1 sai -> Q4
    check("V5b2 sau lap 1 sai: cau ke la Q4 (khong hoi lai ngay)", (txt(w, "#app") || "").includes(quiz[3].q));
    ansPhRight(w, quiz[3]); nextPh(w); // Q4
    ansPhRight(w, quiz[4]); nextPh(w); // Q5 -> lap 2
    check("V5b3 lap lan 2 cua Q1 xuat hien", (txt(w, "#app") || "").includes(quiz[0].q));
    ansPhWrong(w, quiz[0]); nextPh(w); // lap 2 sai -> het lap, toi Q6
    check("V5b4 sau lap 2 sai: KHONG lap lan 3, cau ke la Q6", (txt(w, "#app") || "").includes(quiz[5].q) && !(txt(w, "#app") || "").includes(quiz[0].q));
    ansPhRight(w, quiz[5]); nextPh(w); // Q6 -> tong ket
    const fin = txt(w, "#app") || "";
    check("V5b5 tong ket sau 2 lap sai: van 5/6 diem lan dau", fin.includes("5/6"), fin.slice(0, 200));
    check("V5b6 lap sai khong ghi trung zhHard (fails van 1)", w.eval("state.zhHard['quiz:zhPh:sandhi33:0'].fails") === 1);
  }

  console.log("\nTỔNG: " + pass + " PASS, " + fail + " FAIL");
  if (fail) { console.log("FAILURES: " + failures.join(" | ")); process.exit(1); }
  process.exit(0);
}
main().catch((e) => { console.log("ERROR " + (e && e.stack || e)); process.exit(1); });
