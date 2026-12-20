/* Test jsdom dot sua loi audit Khu vuc 1 — L-01 (26/10/2026).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_u7_position_zh.js
   Do: (1) o track Trung, dai #u7Position KHONG con tinh theo chuong 1
   tieng Anh (0/5 buoc) ma tinh theo chang Trung (zhStageSeq);
   (2) moi type zh* hien ten loai buoc dung, khong roi ve "Bai hoc"
   chung chung; (3) o track Anh, dai vi tri giu nguyen nhu cu.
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
let pass = 0, fail = 0;
const failures = [];
function check(name, cond, extra) {
  if (cond) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}

async function main() {
  /* ============ A: track Anh giu nguyen ============ */
  console.log("\n== A: track Anh (hoi quy) ==");
  {
    const { w } = loadWindow();
    w.eval("curLesson=null; curTab='review'; render();");
    const s = txt(w, "#u7Position") || "";
    check("A1 tab On tap track Anh: 'O Tap · Chuong 1 · 0/7 buoc' (sua Chặng->Chương cho track Anh; SUA 01/11 dot V7: 0/5 -> 0/7; SUA 05/11 v76: bo tien to + ten tab)", s === "Chương 1 · 0/7 bước đã xong", s);
    // Goi thang ham (khong qua render): bai gia thieu du lieu render se bi
    // renderLesson tra ve tab, khong phai loi dai vi tri.
    const s2 = w.eval("curLesson={type:'skillRead',title:'Bai doc mau'}; u7PositionText()");
    check("A2 bai Anh skillRead: nhan 'Bai Doc' + 0/7 (SUA 01/11 dot V7)", s2.includes("Bài Đọc") && s2.includes("0/7 bước đã xong"), s2);
    const s3 = w.eval("curLesson={step:{id:'gram0',title:'Hoc xong: tu gioi thieu'}}; u7PositionText()");
    /* SUA 28/10 (UI GD-01): Vi tri khong lap tieu de bai nua (lessonHead da hien) — chi con "Chuong 1 · Buoc 2/7" (SUA 01/11 dot V7). */
    check("A3 bai Anh dang step: 'Chuong 1 · Buoc 2/7' (UI GD-01: bo tieu de khoi Vi tri; SUA 01/11 dot V7; SUA 05/11 v76: bo tien to 'Vi tri: ')", s3 === "Chương 1 · Bước 2/7", s3);
  }

  /* ============ B: track Trung, tab (khong bai) ============ */
  console.log("\n== B: track Trung, tab ==");
  {
    const { w } = loadWindow();
    const seq1 = w.eval("zhStageSeq(1).length");
    const seq2 = w.eval("zhStageSeq(2).length");
    /* B8: lo trinh chang 1 nay 12 buoc (6 bo tu + 6 mo-dun rieng), chang 2 48 buoc.
       B3/B4: phai hoc xong CA 12 buoc chang 1 thi dai moi nhay sang chang 2. */
    check("B0 du lieu neo: chang 1 co " + seq1 + " buoc, chang 2 co " + seq2 + " buoc (SUA 01/11 dot noi-dung-giai-tri: 73/66 — them cum 7 chang 1; SUA 02/11 dot (e1): 76/67)", seq1 === 76 && seq2 === 67, "seq1=" + seq1 + " seq2=" + seq2);
    w.eval("state.track='zh'; curLesson=null; go('review');");
    const s = txt(w, "#u7Position") || "";
    check("B1 tab On tap track Trung MOI: khong con '0/5' chuong 1 tieng Anh (SUA 31/10 dot expand15: so sanh chuoi chinh xac '0/5 bước' vi '0/50' chua '0/5')", !s.includes("0/5 bước"), s);
    check("B2 tab On tap track Trung MOI: 'O Tap · Chang 1 · 0/76 buoc hoc' theo chang Trung (SUA 01/11 dot noi-dung-giai-tri: 0/67->0/73; SUA 02/11 dot (e1): 0/73->0/76; SUA 01/11 dot R2-A V2: ghi ro 'buoc hoc'; SUA 05/11 v76: bo tien to + ten tab)", s === "Chặng 1 · 0/76 bước học đã xong", s);
    // Hoc xong CA 32 buoc chang 1 (14 bo tu + 18 mo-dun) -> dai nhay sang chang 2.
    // SUA 30/10: danh dau xong TOAN BO mo-dun chang 1 (khong chi 6 khoa cu nhu truoc,
    // vi chang 1 nay co 5 ngu phap + 5 doc + 5 nghe + 1 noi + 1 nhap vai + 1 viet).
    w.eval("state.zhPos['starter']=ZH_STARTER.cards.length; zhStageSets(1).forEach(function(d){ state.zhPos[d.key] = d.set.cards.length; }); ZH_GRAMMAR.forEach(function(g){ if(g.stage===1) state.zhDone['zhGram:'+g.id]=true; }); ZH_READING.forEach(function(g){ if(g.stage===1) state.zhDone['zhRead:'+g.id]=true; }); ZH_LISTENING.forEach(function(g){ if(g.stage===1) state.zhDone['zhListen:'+g.id]=true; }); ZH_SPEAK.forEach(function(g){ if(g.stage===1) state.zhDone['zhSpeak:'+g.id]=true; }); ZH_ROLE.forEach(function(g){ if(g.stage===1) state.zhDone['zhRole:'+g.id]=true; }); ZH_WRITE.forEach(function(g){ if(g.stage===1) state.zhDone['zhWrite:'+g.id]=true; }); curLesson=null; go('review');");
    const s2 = txt(w, "#u7Position") || "";
    check("B3 xong het chang 1 (76 buoc): dai nhay sang Chang 2 · 0/67 buoc hoc (SUA 31/10 dot 17: cu 50 buoc / 0/60; SUA 01/11 dot R2-A V2: ghi ro 'buoc hoc'; SUA 05/11 v76: bo tien to + ten tab)", s2 === "Chặng 2 · 0/67 bước học đã xong", s2);
    // Ham truc tiep cung phai dung (khong chi qua DOM).
    const f = w.eval("state.track='zh'; curLesson=null; curTab='review'; u7PositionText()");
    check("B4 u7PositionText() truc tiep o track Trung tra chang Trung (SUA 31/10 dot 17: 0/66; cu 0/60; SUA 01/11 dot R2-A V2: 'buoc hoc'; SUA 02/11 dot (e1): 0/67; SUA 05/11 v76: bo tien to + ten tab)", f === "Chặng 2 · 0/67 bước học đã xong", f);
  }

  /* ============ C: track Trung, bai hoc — ten loai buoc zh* ============ */
  console.log("\n== C: track Trung, bai hoc ==");
  {
    const { w } = loadWindow();
    w.eval("state.track='zh'");
    const cases = [
      ["zhVocab starter", "{type:'zhVocab',setKey:'starter',idx:-1}", "Từ vựng", "Chặng 1 · 0/76 bước học đã xong"],
      ["zhPh pinyin", "{type:'zhPh',idx:0}", "Phát âm Pinyin", "Chặng 1"],
      ["zhGram chang 2", "{type:'zhGram',idx:0}", "Ngữ pháp", "Chặng 2 · 0/67 bước học đã xong"],
      ["zhRead chang 2", "{type:'zhRead',idx:0}", "Bài Đọc", "Chặng 2"],
      ["zhListen chang 2", "{type:'zhListen',idx:0}", "Bài Nghe", "Chặng 2"],
      ["zhSpeak chang 2", "{type:'zhSpeak',idx:0}", "Bài Nói", "Chặng 2"],
      ["zhRole chang 2", "{type:'zhRole',idx:0}", "Nhập vai", "Chặng 2"],
      ["zhWrite chang 2", "{type:'zhWrite',idx:0}", "Bài Viết", "Chặng 2"],
      ["zhChapterTest chang 2", "{type:'zhChapterTest',stage:2}", "Kiểm tra cuối chặng", "Chặng 2 · 0/67 bước học đã xong"],
    ];
    cases.forEach(function (c) {
      const s = w.eval("curLesson=" + c[1] + "; u7PositionText()");
      check("C " + c[0] + ": nhan '" + c[2] + "' + '" + c[3] + "', khong 'Bai hoc' chung, khong '0/5'",
        s.includes(c[2]) && s.includes(c[3]) && !s.includes("Bài học") && !s.includes("0/5 bước"), s); // SUA 31/10 dot expand15: "0/50" chua "0/5" nen so sanh chuoi chinh xac
    });
    // Bai khong thuoc day chang (khong co so buoc kieu chuong 1): chi nhan + khong fake count.
    const aux = [
      ["zhStroke", "{type:'zhStroke',han:'你'}", "Viết chữ"],
      ["zhEntry", "{type:'zhEntry'}", "Kiểm tra đầu vào HSK"],
      ["zhHskk", "{type:'zhHskk'}", "Luyện HSKK"],
      ["zhReviewSession", "{type:'zhReviewSession'}", "Buổi ôn trộn"],
      ["zhMock HSK2", "{type:'zhMock',hsk:2}", "Thi thử HSK"],
    ];
    aux.forEach(function (c) {
      const s = w.eval("curLesson=" + c[1] + "; u7PositionText()");
      check("C " + c[0] + ": nhan '" + c[2] + "', khong 'Bai hoc', khong '0/5' gia",
        s.includes(c[2]) && !s.includes("Bài học") && !s.includes("0/5 bước"), s); // SUA 31/10 dot expand15: "0/50" chua "0/5" nen so sanh chuoi chinh xac
    });
    // Qua DOM: mo bai ngu phap Trung that thi dai #u7Position cung dung.
    w.eval("openLesson({type:'zhGram',idx:0});");
    const dom = txt(w, "#u7Position") || "";
    check("C DOM mo bai zhGram: dai hien 'Ngu phap · Chang 2 · 0/66 buoc hoc' (SUA 31/10 dot 17: cu 0/60; SUA 01/11 dot R2-A V2; SUA 02/11 dot (e1): 0/67)", dom.includes("Ngữ pháp") && dom.includes("Chặng 2 · 0/67 bước học đã xong"), dom);
  }

  console.log("\n" + pass + " PASS, " + fail + " FAIL" + (failures.length ? " :: " + failures.join(" | ") : ""));
  process.exit(fail ? 1 : 0);
}
main();
