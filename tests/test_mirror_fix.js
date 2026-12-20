/* Test jsdom sua loi guong khong nhan mat (nguyen nhan goc: closure onResults cu).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_mirror_fix.js
   Dung MediaRecorder + IndexedDB + FaceMesh GIA nhung chay dung code that trong index.html.
   Kiem: (1) mo guong o slot khac nhau trong cung phien van nhan mat (loi cu: handler
   khoa slot dau tien nen guong thu hai chet vinh vien, dung o "dang cho khung hinh dau tien");
   (2) loi gui khung hinh (promise reject / throw) hien trong chan doan, khong chim;
   (3) tu khoi tao lai 1 lan sau 8 giay khong ket qua; (4) dong chan doan chi tiet;
   (5) dong chan doan chinh giu nguyen dinh dang (test cu khong vo). */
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
      getAll() { const r = mkReq(); const snap = st.records.slice(); r._ok(snap); return r; },
      add(v) {
        const r = mkReq(); const c = Object.assign({}, v);
        if (st.autoIncrement && c[st.keyPath] == null) c[st.keyPath] = st.nextId++;
        st.records.push(c); r._ok(c[st.keyPath]); return r;
      },
      delete(id) { const r = mkReq(); st.records = st.records.filter((x) => x[st.keyPath] !== id); r._ok(undefined); return r; },
      clear() { const r = mkReq(); st.records = []; r._ok(undefined); return r; },
      openCursor() {
        const r = mkReq(); let i = 0;
        const fire = () => {
          if (i < st.records.length) {
            const cur = { value: st.records[i], continue: () => { i++; setTimeout(fire, 0); } };
            r.result = cur; if (r.onsuccess) r.onsuccess({ target: r });
          } else { r.result = null; if (r.onsuccess) r.onsuccess({ target: r }); }
        };
        setTimeout(fire, 0); return r;
      },
    };
  }
  function mkDB(rec) {
    return {
      objectStoreNames: { contains: (n) => !!rec.stores[n] },
      createObjectStore(n, opts) {
        const st = { name: n, keyPath: opts && opts.keyPath, autoIncrement: !!(opts && opts.autoIncrement), records: [], nextId: 1 };
        rec.stores[n] = st; return st;
      },
      transaction(names) {
        const arr = Array.isArray(names) ? names : [names];
        return { objectStore: (n) => mkStore(rec.stores[n]) };
      },
      close() {},
    };
  }
  return {
    open(name, version) {
      const r = mkReq();
      setTimeout(() => {
        let rec = dbs[name]; const isNew = !rec;
        if (isNew) { rec = { version: version || 1, stores: {} }; dbs[name] = rec; }
        const db = mkDB(rec);
        r.result = db;
        if (isNew && r.onupgradeneeded) r.onupgradeneeded({ target: r });
        if (r.onsuccess) r.onsuccess({ target: r });
      }, 0);
      return r;
    },
  };
}
class FakeRecorder {
  static isTypeSupported(m) { return /webm/.test(m); }
  constructor(stream, options) {
    this.stream = stream; this.mimeType = (options && options.mimeType) || "";
    this.state = "inactive"; this.ondataavailable = null; this.onstop = null;
  }
  start() { this.state = "recording"; }
  stop() {
    if (this.state === "inactive") return;
    this.state = "inactive";
    setTimeout(() => {
      if (this.ondataavailable) this.ondataavailable({ data: new Blob(["x".repeat(500)], { type: "video/webm" }) });
      if (this.onstop) this.onstop();
    }, 0);
  }
}
function loadWindow() {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  w.indexedDB = makeFakeIDB();
  w.MediaRecorder = FakeRecorder;
  try {
    Object.defineProperty(w.navigator, "mediaDevices", {
      value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) },
      configurable: true,
    });
  } catch (e) { w.navigator.mediaDevices = { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }; }
  w.URL.createObjectURL = () => "blob:fake-video";
  w.URL.revokeObjectURL = () => {};
  w.FaceMesh = class {
    constructor() {
      w.__fmInstance = this; this.cb = null;
      this.sends = 0; this.closed = false; this.sendMode = "ok";
    }
    setOptions() {}
    onResults(cb) { this.cb = cb; }
    send() {
      this.sends++;
      if (this.sendMode === "reject") return Promise.reject(new Error("wasm fail"));
      if (this.sendMode === "throw") throw new Error("send boom");
      return Promise.resolve();
    }
    close() { this.closed = true; return Promise.resolve(); }
  };
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n"));
  return { dom, w };
}
const tick = (ms) => new Promise((r) => setTimeout(r, ms || 40));
let pass = 0, fail = 0;
const failures = [];
function check(name, cond, extra) {
  if (cond) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}
/* Đường sống mới (đợt dọn code thừa): xem chú thích ở test_gd2.js. */
function openPractice(w, sym) {
  const slot = w.document.createElement("div");
  w.document.body.appendChild(slot);
  const lib = w.document.createElement("div");
  w.document.body.appendChild(lib);
  w.__slot = slot;
  w.__lib = lib;
  w.eval('__slot.innerHTML = phPracticeSlotHTML("' + sym + '");');
  w.eval('__lib.innerHTML = mrLibSectionHTML(); wireMrLibSection(__lib);');
  return slot;
}
async function startCam(w, slot) {
  w.__startSlot = slot;
  w.eval('MR.micWant = true; mirrorStart(__startSlot);');
  await tick(120);
}
function q(slot, sel) { return slot.querySelector(sel); }
function aeLandmarks() {
  const lm = [];
  for (let i = 0; i < 468; i++) lm.push({ x: 0.5, y: 0.5 });
  lm[234] = { x: 0, y: 0 }; lm[454] = { x: 1, y: 0 };
  lm[61] = { x: 0.325, y: 0 }; lm[291] = { x: 0.675, y: 0 };
  lm[0] = { x: 0.5, y: 0 }; lm[17] = { x: 0.5, y: 0.105 };
  lm[13] = { x: 0.5, y: 0 }; lm[14] = { x: 0.5, y: 0.08 };
  return lm;
}
/* (startCam cũ gọi .mr-speak trong khung đã gỡ ở helper mới phía trên.) */

async function main() {
  /* F1: loi goc — mo guong o slot thu hai trong cung phien van nhan mat. */
  {
    const { w } = loadWindow();
    const slotA = openPractice(w, "æ");
    await startCam(w, slotA);
    const slotB = openPractice(w, "æ");
    await startCam(w, slotB);
    w.__fmInstance.cb({ multiFaceLandmarks: [aeLandmarks()] });
    const diagB = (q(slotB, ".mr-diag").textContent || "");
    check("F1 guong thu hai van nhan mat (khong ket o cho khung hinh dau tien)",
      /đã thấy/.test(diagB) && /đang chạy/.test(diagB), diagB);
    /* v124: feed-body KHONG con "Điểm khớp khẩu hình: X%" — chi hien bang
       dinh tinh "Trong khoảng đích" / "Ngoài khoảng đích" + tieu de
       "Khẩu hình lúc này (chỉ để tự nhìn và chỉnh miệng — không phải điểm
       phát âm)". Guong khong ra % nua. */
    check("F1 guong thu hai hien hang dinh tinh vao feed-body (Trong khoảng đích, khong %)",
      /Khẩu hình lúc này/.test(q(slotB, ".mr-feed-body").textContent || "")
      && /Trong khoảng đích/.test(q(slotB, ".mr-feed-body").textContent || "")
      && !/Điểm khớp khẩu hình/.test(q(slotB, ".mr-feed-body").textContent || "")
      && !/%/.test(q(slotB, ".mr-feed-body").textContent || ""),
      q(slotB, ".mr-feed-body").textContent);
    w.eval("mirrorStop()");
  }
  /* F2: loi gui khung hinh hien trong chan doan (reject + throw + guard readyState). */
  {
    const { w } = loadWindow();
    const slot = openPractice(w, "æ");
    await startCam(w, slot);
    const fakeVideo = { readyState: 3, videoWidth: 640, videoHeight: 480 };
    w.__fakeSlot = { querySelector: (sel) => (sel === ".mr-video" ? fakeVideo : null) };
    w.__fmInstance.sendMode = "reject";
    const ok = w.eval("mrSendFrame(__fakeSlot)");
    await tick(40);
    check("F2 send reject: tra true, dem gui tang, loi ghi ro",
      ok === true && w.eval("MR.diagSends") === 1 && /wasm fail/.test(w.eval("MR.diagSendErr") || ""),
      "sends=" + w.eval("MR.diagSends") + " err=" + w.eval("MR.diagSendErr"));
    check("F2 video ghi readyState/kich thuoc luc gui", w.eval("MR.diagVState") === "3/640x480", w.eval("MR.diagVState"));
    w.__fmInstance.sendMode = "throw";
    w.eval("mrSendFrame(__fakeSlot)");
    check("F2 send throw dong bo: loi ghi ro, khong crash", /send boom/.test(w.eval("MR.diagSendErr") || ""));
    fakeVideo.readyState = 1;
    const before = w.eval("MR.diagSends");
    const ok2 = w.eval("mrSendFrame(__fakeSlot)");
    check("F2 video chua san sang (readyState<2): khong gui, dem khong tang", ok2 === false && w.eval("MR.diagSends") === before);
    w.eval("mirrorStop()");
  }
  /* F3: tu khoi tao lai 1 lan sau 8 giay khong ket qua; khong lap lai; khong thu lai khi da co ket qua. */
  {
    const { w } = loadWindow();
    const slot = openPractice(w, "æ");
    await startCam(w, slot);
    const oldInst = w.__fmInstance;
    const oldGen = w.eval("MR.fmGen");
    w.eval("MR.fmStartAt = Date.now() - 9000; MR.diagResults = 0; MR.fmRetried = false;");
    const ret = w.eval("mrMaybeRetry(__slot)");
    check("F3 qua 8s khong ket qua: thu lai tra true, co instance moi, gen tang",
      ret === true && w.__fmInstance !== oldInst && w.eval("MR.fmGen") === oldGen + 1 && w.eval("MR.fmRetried") === true,
      "gen=" + w.eval("MR.fmGen"));
    check("F3 instance cu da dong", oldInst.closed === true);
    check("F3 dong chan doan ghi da thu lai", /đã thử lại 1 lần/.test(q(slot, ".mr-diag2").textContent || ""), q(slot, ".mr-diag2").textContent);
    const ret2 = w.eval("mrMaybeRetry(__slot)");
    check("F3 chi thu lai 1 lan (lan 2 tra false)", ret2 === false);
    w.eval("MR.diagResults = 1; MR.fmRetried = false; MR.fmStartAt = Date.now() - 9000;");
    check("F3 da co ket qua thi khong thu lai", w.eval("mrMaybeRetry(__slot)") === false);
    w.eval("MR.diagResults = 0; MR.fmStartAt = Date.now();");
    check("F3 chua qua 8s thi khong thu lai", w.eval("mrMaybeRetry(__slot)") === false);
    w.eval("mirrorStop()");
  }
  /* F4: dong chan doan chi tiet ton tai, cap nhat theo phien; dong chinh giu nguyen dinh dang. */
  {
    const { w } = loadWindow();
    const slot = openPractice(w, "æ");
    const d2a = q(slot, ".mr-diag2");
    /* Khung mới để .mr-diag2 trống cho tới khi mirrorStart chạy nên dòng chi
       tiết được kiểm tra sau khi bắt đầu tập (cùng nội dung, cùng giá trị đầu). */
    await startCam(w, slot);
    check("F4 co dong chan doan chi tiet, ghi Gửi/Ket qua/Thu lai",
      !!d2a && /Gửi: 0/.test(d2a.textContent || "") && /Thử lại: chưa/.test(d2a.textContent || ""), d2a && d2a.textContent);
    w.__fmInstance.cb({ multiFaceLandmarks: [aeLandmarks()] });
    check("F4 sau 1 ket qua: dem ket qua = 1, diem moc > 0",
      /Kết quả: 1/.test(q(slot, ".mr-diag2").textContent || "") && !/Điểm mốc: 0/.test(q(slot, ".mr-diag2").textContent || ""),
      q(slot, ".mr-diag2").textContent);
    check("F5 dong chinh giu dinh dang 'Chẩn đoán gương — FaceMesh:'",
      w.eval("mrDiagText()").indexOf("Chẩn đoán gương — FaceMesh:") === 0, w.eval("mrDiagText()"));
    w.eval("mirrorStop()");
    check("F5 tat camera: dong chinh bao camera da tat",
      /camera đã tắt/.test(q(slot, ".mr-diag").textContent || ""));
  }
  console.log("\n== TỔNG: " + pass + " PASS / " + fail + " FAIL ==");
  if (failures.length) console.log("FAILURES: " + failures.join(", "));
  process.exit(fail ? 1 : 0);
}
main().catch((e) => { console.log("HARNESS ERROR: " + (e && e.stack || e)); process.exit(2); });
