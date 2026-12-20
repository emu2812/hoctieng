/* Harness chẩn đoán đường lưu gương bản mới: MediaRecorder -> IndexedDB.
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_mirror_save.js
   Dùng MediaRecorder + IndexedDB GIẢ nhưng chạy đúng các hàm thật trong index.html
   (mrStartSeg, mrSaveCurrent, mrVidAdd, mrVidAll, mrRenderLib, mrFaceMesh).
   Không sửa test cũ, không đụng live/GitHub. */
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

/* ---- IndexedDB giả (đủ đúng cho mrDb/mrVidAdd/mrVidAll/mrVidDelete/mrVidClear) ---- */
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

/* ---- MediaRecorder giả (giống Chrome: chỉ hỗ trợ webm) ---- */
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

function loadWindow(opts) {
  opts = opts || {};
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  if (!opts.noIDB) w.indexedDB = makeFakeIDB();
  w.MediaRecorder = FakeRecorder;
  try {
    Object.defineProperty(w.navigator, "mediaDevices", {
      value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) },
      configurable: true,
    });
  } catch (e) { w.navigator.mediaDevices = { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }; }
  w.URL.createObjectURL = () => "blob:fake-video";
  w.URL.revokeObjectURL = () => {};
  if (opts.faceMesh) {
    w.FaceMesh = class {
      constructor() { w.__fmInstance = this; this.cb = null; }
      setOptions() {}
      onResults(cb) { this.cb = cb; }
      send() {}
    };
  }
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
/* Đường sống mới (đợt dọn code thừa): xem chú thích ở test_gd2.js.
   Thư viện nằm ở mục riêng (w.__lib), không còn trong khung tập. */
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
/* Render thư viện là bất đồng bộ (qua IndexedDB giả) nên các assert đọc DOM
   thư viện phải chờ tới khi điều kiện đúng, tối đa 600ms — cùng điều kiện,
   chỉ thay tick cố định bằng chờ có điều kiện (tránh race đã gặp ở baseline:
   S1 từng FAIL khi máy tải nặng). */
async function waitFor(w, fn, ms) {
  const end = Date.now() + (ms || 600);
  while (Date.now() < end) { try { if (fn()) return true; } catch (e) {} await tick(40); }
  return false;
}
function q(slot, sel) { return slot.querySelector(sel); }
function toastText(w) { const t = w.document.querySelector("#toast"); return t ? t.textContent : null; }
/* Landmark cho âm /æ/ đạt đích: open 0.626 trong [0.55,1], spread 0.76 trong [0.15,0.8]. */
function aeLandmarks() {
  const lm = [];
  for (let i = 0; i < 468; i++) lm.push({ x: 0.5, y: 0.5 });
  lm[234] = { x: 0, y: 0 }; lm[454] = { x: 1, y: 0 };
  lm[61] = { x: 0.325, y: 0 }; lm[291] = { x: 0.675, y: 0 };
  lm[0] = { x: 0.5, y: 0 }; lm[17] = { x: 0.5, y: 0.105 };
  lm[13] = { x: 0.5, y: 0 }; lm[14] = { x: 0.5, y: 0.08 };
  return lm;
}

async function main() {
  /* S1: lưu tay sau khi đoạn 7s đầu hoàn tất. */
  {
    const { w } = loadWindow();
    const slot = openPractice(w, "æ");
    const lib = w.__lib;
    await startCam(w, slot);
    check("S1 camera bật, recorder đang quay", !!w.eval("MR.stream") && !!w.eval("MR.rec") && w.eval("MR.rec.state") === "recording");
    w.eval("MR.rec.stop()"); // mô phỏng nhịp 7s của segTimer
    await tick(80);
    check("S1 hết đoạn 7s thì có curBlob", !!w.eval("MR.curBlob") && w.eval("MR.curBlob.size") > 0);
    check("S1 dot bo luu tay 26/10: khong con nut Luu", !q(slot, ".mr-save"));
    w.__slotSave = slot; w.eval("mrSaveCurrent(__slotSave, true, 90)");
    await tick(120);
    const list = await w.eval("mrVidAll()");
    check("S1 luu tu dong thi thu vien co 1 video dung am æ", list.length === 1 && list[0].sym === "æ" && list[0].blob && list[0].blob.size > 0, "len=" + list.length);
    await waitFor(w, () => !!lib.querySelector(".mr-lib video"));
    check("S1 thư viện render ra thẻ video", !!lib.querySelector(".mr-lib video") && /Video mẫu đúng/.test(lib.querySelector(".mr-lib").innerHTML));
    w.eval("mirrorStop()");
  }
  /* S2: tự bắt khi giữ đúng đích (FaceMesh giả). */
  {
    const { w } = loadWindow({ faceMesh: true });
    const slot = openPractice(w, "æ");
    const lib = w.__lib;
    await startCam(w, slot);
    w.eval("MR.holdStart = Date.now() - 1500");
    w.__fmInstance.cb({ multiFaceLandmarks: [aeLandmarks()] });
    await tick(60);
    check("S2 giữ đúng đích thì pendingAuto bật", w.eval("MR.pendingAuto") === true, "pendingAuto=" + w.eval("MR.pendingAuto"));
    w.eval("MR.rec.stop()"); // nhịp đoạn tiếp theo -> onstop kích hoạt lưu tự động
    await tick(150);
    const list = await w.eval("mrVidAll()");
    check("S2 tự bắt lưu được 1 video vào thư viện", list.length === 1 && list[0].sym === "æ", "len=" + list.length);
    check("S2 toast báo lưu tự bắt", /tự bắt/.test(toastText(w) || ""), "toast=" + toastText(w));
    w.eval("mirrorStop()");
  }
  /* S3: dot bo luu tay 26/10 — khong con nut Luu truoc doan dau; het doan van luu tu dong duoc. */
  {
    const { w } = loadWindow();
    const slot = openPractice(w, "æ");
    const lib = w.__lib;
    await startCam(w, slot);
    check("S3 khong con nut Luu ngay khi bat dau quay", !q(slot, ".mr-save"));
    w.eval("MR.rec.stop()");
    await tick(80);
    w.__slotSave = slot; w.eval("mrSaveCurrent(__slotSave, true, 90)");
    await tick(150);
    const list = await w.eval("mrVidAll()");
    check("S3 het doan dau thi van luu tu dong duoc 1 video", list.length === 1 && list[0].sym === "æ", "len=" + list.length);
    w.eval("mirrorStop()");
  }
  /* S4: trình duyệt chặn IndexedDB. */
  {
    const { w } = loadWindow({ noIDB: true });
    w.indexedDB = undefined;
    const slot = openPractice(w, "æ");
    const lib = w.__lib;
    check("S4 chặn IDB thì thư viện báo rõ không lưu được", /không lưu được video mẫu/.test(lib.querySelector(".mr-lib").textContent || ""));
    await startCam(w, slot);
    w.eval("MR.rec.stop()");
    await tick(80);
    w.__slotSave = slot; w.eval("mrSaveCurrent(__slotSave, true, 90)");
    await tick(100);
    check("S4 chặn IDB thì luu tu dong báo lỗi lưu (không im lặng)", /Không lưu được/.test(toastText(w) || ""), "toast=" + toastText(w));
    w.eval("mirrorStop()");
  }
  /* S6: hồi quy crash cũ — tắt camera khi đang quay, rồi mở lại và lưu (không được crash). */
  {
    const { w } = loadWindow();
    const slot = openPractice(w, "æ");
    const lib = w.__lib;
    await startCam(w, slot);
    w.eval("mirrorStop()"); // nút Phát âm ngoài khung bấm lại = dừng khi recorder đang quay -> onstop bất đồng bộ chạy sau
    await tick(120); // onstop cũ chạy ở đây; trước sửa nó crash ở MR.rec.mimeType
    await startCam(w, slot); // mở lại gương trên cùng slot
    check("S6 mở lại gương sau khi tắt giữa chừng thì vẫn quay được", !!w.eval("MR.rec") && w.eval("MR.rec.state") === "recording");
    w.eval("MR.rec.stop()");
    await tick(80);
    w.__slotSave = slot; w.eval("mrSaveCurrent(__slotSave, true, 90)");
    await tick(150);
    const list = await w.eval("mrVidAll()");
    check("S6 sau tắt/mở lại thì lưu tự động vẫn được 1 video", list.length === 1, "len=" + list.length);
    w.eval("mirrorStop()");
  }
  {
    const { w } = loadWindow();
    w.eval("MediaRecorder.isTypeSupported = function(){ return false; };");
    const slot = openPractice(w, "æ");
    const lib = w.__lib;
    await startCam(w, slot);
    w.eval("MR.rec.stop()");
    await tick(80);
    check("S5 không mime nào hỗ trợ thì đoạn vẫn hoàn tất (mime mặc định)", !!w.eval("MR.curBlob"), "curBlob=" + !!w.eval("MR.curBlob"));
    w.eval("mirrorStop()");
  }
  console.log("\n== TỔNG: " + pass + " PASS / " + fail + " FAIL ==");
  if (failures.length) console.log("FAILURES: " + failures.join(", "));
  process.exit(fail ? 1 : 0);
}
main().catch((e) => { console.log("HARNESS ERROR: " + (e && e.stack || e)); process.exit(2); });
