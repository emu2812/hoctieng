/* Test jsdom sua luu clip guong 25/10: chi tu luu clip cham dung + tach hang luu tay.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_mirror_save_strict.js
   Dung MediaRecorder + IndexedDB + FaceMesh gia, chay dung code that trong index.html.
   Kiem: (1) giu 1 giay duoi 80% thi khong tu luu; (2) giu 1 giay tu 80% tro len thi
   tu luu dung 1 clip mang dung diem luc du dieu kien, khong lay diem khung cuoi;
   (3) bat khoanh khac duoi nguong khong luu; (4) luu tay vao hang duoi ghi "luu de
   doi chieu", khong vao hang mau dung; (5) luu tay sau do van cap nhat lai entry
   cua minh (van 1 clip); (6) ban ghi cu khong co co auto + ban ghi moment vao
   dung hang (cu xuong hang duoi, moment len hang tren). */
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
      w.__fmInstance = this; this.cb = null; this.sends = 0; this.closed = false; this.sendMode = "ok";
    }
    setOptions() {}
    onResults(cb) { this.cb = cb; }
    send() { this.sends++; return Promise.resolve(); }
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
/* Render thư viện là bất đồng bộ nên các assert đọc DOM thư viện chờ có điều
   kiện tối đa 600ms (cùng điều kiện, tránh race như S1/U6 ở baseline). */
async function waitFor(w, fn, ms) {
  const end = Date.now() + (ms || 600);
  while (Date.now() < end) { try { if (fn()) return true; } catch (e) {} await tick(40); }
  return false;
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
function closedLandmarks() {
  // Miệng khép: 13 trùng 14 -> open = 0, lệch khỏi đích /æ/ o:[0.55,1] -> tổng ~50% < 80%.
  const lm = aeLandmarks();
  lm[14] = { x: 0.5, y: 0 };
  return lm;
}
/* (startCam cũ gọi .mr-speak trong khung đã gỡ ở helper mới phía trên.) */
function feed(w, lm) { w.__fmInstance.cb({ multiFaceLandmarks: [lm] }); }
function libHTML(lib) { return (lib.querySelector(".mr-lib") && lib.querySelector(".mr-lib").innerHTML) || ""; }
function topPart(lib) {
  const h = libHTML(lib);
  const i = h.indexOf("Video lưu tay");
  return i < 0 ? h : h.slice(0, i);
}
function bottomPart(lib) {
  const h = libHTML(lib);
  const i = h.indexOf("Video lưu tay");
  return i < 0 ? "" : h.slice(i);
}

async function main() {
  /* T1: giữ 1 giây dưới 80% thì không tự lưu. */
  {
    const { w } = loadWindow();
    const slot = openPractice(w, "æ");
    const lib = w.__lib;
    await startCam(w, slot);
    feed(w, closedLandmarks());
    const s1 = w.eval("mrScoreFrame(mrIndices(" + JSON.stringify(closedLandmarks().slice(0, 468).map((p) => ({ x: p.x, y: p.y }))) + "), RB_MIRROR_TARGETS['æ'])");
    check("T1 khung miệng khép chấm dưới 80% (mồi)", s1 && s1.total < 80, JSON.stringify(s1));
    await tick(1200);
    feed(w, closedLandmarks());
    await tick(60);
    check("T1 giữ dưới 80% thì pendingAuto không bật", w.eval("MR.pendingAuto") === false && w.eval("MR.pendingAutoScore") === null, "pendingAuto=" + w.eval("MR.pendingAuto"));
    w.eval("MR.rec.stop()");
    await tick(150);
    const list = await w.eval("mrVidAll()");
    check("T1 hết đoạn quay vẫn không có clip tự lưu", list.length === 0, "len=" + list.length);
    w.eval("mirrorStop()");
  }
  /* T2: giữ 1 giây từ 80% trở lên thì tự lưu đúng 1 clip mang điểm lúc đạt. */
  {
    const { w } = loadWindow();
    const slot = openPractice(w, "æ");
    const lib = w.__lib;
    await startCam(w, slot);
    feed(w, aeLandmarks());
    await tick(1200);
    feed(w, aeLandmarks());
    await tick(60);
    check("T2 giữ đúng 1 giây thì pendingAuto bật + điểm đạt 100", w.eval("MR.pendingAuto") === true && w.eval("MR.pendingAutoScore") === 100, "pendingAuto=" + w.eval("MR.pendingAuto") + " score=" + w.eval("MR.pendingAutoScore"));
    feed(w, closedLandmarks()); // khung cuối tụt xuống ~50% trước khi đoạn kết thúc
    await tick(60);
    check("T2 khung cuối tụt nhưng điểm đạt vẫn giữ 100", w.eval("MR.lastLiveScore") < 80 && w.eval("MR.pendingAutoScore") === 100, "last=" + w.eval("MR.lastLiveScore") + " pending=" + w.eval("MR.pendingAutoScore"));
    w.eval("MR.rec.stop()");
    await tick(150);
    const list = await w.eval("mrVidAll()");
    check("T2 tự lưu đúng 1 clip, cờ auto, điểm 100 (không lấy điểm khung cuối)", list.length === 1 && list[0].auto === true && list[0].kind === "video" && list[0].score === 100, JSON.stringify(list.map((v) => ({ auto: v.auto, kind: v.kind, score: v.score }))));
    await waitFor(w, () => /Video mẫu đúng/.test(topPart(lib)) && /100%/.test(topPart(lib)));
    check("T2 clip tự lưu vào hàng trên (Video mẫu đúng + 100%)", /Video mẫu đúng/.test(topPart(lib)) && /100%/.test(topPart(lib)) && !/<video/.test(bottomPart(lib)), libHTML(lib).slice(0, 400));
    w.eval("mirrorStop()");
    check("T2 tắt camera xóa điểm đạt chờ", w.eval("MR.pendingAutoScore") === null);
  }
  /* T3: bắt khoảnh khắc dưới ngưỡng không lưu. */
  {
    const { w } = loadWindow();
    const slot = openPractice(w, "æ");
    const lib = w.__lib;
    await startCam(w, slot);
    for (let i = 0; i < 6; i++) feed(w, closedLandmarks());
    await tick(100);
    const list = await w.eval("mrVidAll()");
    check("T3 6 khung dưới ngưỡng thì không bắt khoảnh khắc", list.length === 0, "len=" + list.length);
    w.eval("mirrorStop()");
  }
  /* T4: dot bo luu tay 26/10 — khong con nut Luu, khong con hang duoi; luu tu dong vao muc Video mau dung duy nhat. */
  {
    const { w } = loadWindow();
    const slot = openPractice(w, "æ");
    const lib = w.__lib;
    await startCam(w, slot);
    w.eval("MR.rec.stop()");
    await tick(80);
    check("T4 khong con nut Luu tay", !q(slot, ".mr-save"));
    w.__slotSave = slot; w.eval("mrSaveCurrent(__slotSave, true, 90)");
    await tick(150);
    const list = await w.eval("mrVidAll()");
    check("T4 luu tu dong co 1 clip, co auto true", list.length === 1 && list[0].auto === true, JSON.stringify(list.map((v) => ({ auto: v.auto, kind: v.kind }))));
    check("T4 muc thu vien duy nhat la Video mau dung (khong con hang luu tay)", /Video mẫu đúng/.test(libHTML(lib)) && !/Video lưu tay/.test(libHTML(lib)), libHTML(lib).slice(0, 300));
    check("T4 dong dem chi con 1 video mau dung", /1 video mẫu đúng/.test(lib.querySelector(".mr-lib-count").textContent || ""), lib.querySelector(".mr-lib-count").textContent);
    check("T4 toast luu tu dong chi sang muc mau dung", /Đã lưu video mẫu tự bắt/.test(w.document.querySelector("#toast") ? w.document.querySelector("#toast").textContent : ""), w.document.querySelector("#toast") ? w.document.querySelector("#toast").textContent : "no-toast");
    w.eval("mirrorStop()");
  }
  /* T5: luu tu dong 2 lan trong cung lan tap, theo luat 1 clip/khoa 26/10 — van chi 1 clip, clip diem cao hon thay clip cu. */
  {
    const { w } = loadWindow();
    const slot = openPractice(w, "æ");
    const lib = w.__lib;
    await startCam(w, slot);
    w.eval("MR.rec.stop()");
    await tick(80);
    w.__slotSave = slot; w.eval("mrSaveCurrent(__slotSave, true, 85)");
    await tick(150);
    w.eval("MR.rec.stop()"); // đoạn mới tự quay tiếp sau onstop
    await tick(80);
    w.__slotSave = slot; w.eval("mrSaveCurrent(__slotSave, true, 90)");
    await tick(150);
    const list = await w.eval("mrVidAll()");
    check("T5 luu tu dong 2 lan trong 1 lan tap van 1 clip, diem cao hon (90) thay clip cu", list.length === 1 && list[0].auto === true && list[0].score === 90, "len=" + list.length + " score=" + (list[0] && list[0].score));
    w.eval("mirrorStop()");
  }
  /* T6: dot bo luu tay 26/10 — chi con 1 muc Video mau dung; ban ghi cu khong co auto khong hien; moment len muc mau dung. */
  {
    const { w } = loadWindow();
    const slot = openPractice(w, "æ");
    const lib = w.__lib;
    w.eval('mrVidAddFull({sym:"æ", ts:Date.now(), blob:new Blob(["x"], {type:"video/webm"}), shot:"", kind:"video", score:95}).then(function(){ mrRenderLib(__lib); });');
    await tick(120);
    w.eval('mrVidAddFull({sym:"æ", ts:Date.now(), blob:null, shot:"data:image/png;base64,AAA", kind:"moment", score:90}).then(function(){ mrRenderLib(__lib); });');
    await waitFor(w, () => /Khoảnh khắc đúng/.test(topPart(lib)) && /90%/.test(topPart(lib)));
    check("T6 moment 90% ở mục mẫu đúng", /Khoảnh khắc đúng/.test(topPart(lib)) && /90%/.test(topPart(lib)), topPart(lib).slice(0, 300));
    check("T6 bản ghi cũ 95% không cờ auto KHÔNG hiển thị ở đâu (không còn hàng lưu tay)", !/<video/.test(bottomPart(lib)) && !/lưu để đối chiếu/.test(libHTML(lib)), libHTML(lib).slice(0, 300));
  }
  console.log("\n== TỔNG: " + pass + " PASS / " + fail + " FAIL ==");
  if (failures.length) console.log("FAILURES: " + failures.join(", "));
  process.exit(fail ? 1 : 0);
}
main().catch((e) => { console.log("HARNESS ERROR: " + (e && e.stack || e)); process.exit(2); });
