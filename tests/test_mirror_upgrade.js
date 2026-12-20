/* Test jsdom gương nâng cấp: vẽ từng khung hình + bảng % khớp khẩu hình + bắt khoảnh khắc.
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_mirror_upgrade.js
   Dùng MediaRecorder + IndexedDB + FaceMesh GIẢ nhưng chạy đúng code thật trong index.html.
   Ngưỡng tạm: đạt 80%, bắt sau 6 khung hình liên tiếp đạt (xem MR_SCORE_PASS/MR_CAPTURE_*). */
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
    constructor() { w.__fmInstance = this; this.cb = null; }
    setOptions() {}
    onResults(cb) { this.cb = cb; }
    send() {}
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
   kiện tối đa 600ms (cùng điều kiện, tránh race như U6 ở baseline). */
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
function recordingCtx() {
  const calls = [];
  const ctx = { calls };
  ["clearRect", "beginPath", "moveTo", "lineTo", "closePath", "stroke", "arc", "fill"].forEach((fn) => {
    ctx[fn] = (...a) => { calls.push([fn, ...a]); };
  });
  return ctx;
}
/* (startCam cũ gọi .mr-speak trong khung đã gỡ ở helper mới phía trên.) */

async function main() {
  /* U1: canvas overlay có trong gương, ẩn trước khi bật camera, hiện khi quay. */
  {
    const { w } = loadWindow();
    const slot = openPractice(w, "æ");
    check("U1 canvas overlay có trong gương, ẩn lúc đầu", !!q(slot, ".mr-overlay") && q(slot, ".mr-overlay").style.display === "none");
    await startCam(w, slot);
    check("U1 bật camera thì overlay hiện", q(slot, ".mr-overlay").style.display === "block");
    w.eval("mirrorStop()");
  }
  /* U2: vẽ khung hình — tọa độ lật ngang khớp video đã lật (góc môi 61: x=0.325 -> 432/640). */
  {
    const { w } = loadWindow();
    const slot = openPractice(w, "æ");
    await startCam(w, slot);
    const ctx = recordingCtx();
    q(slot, ".mr-overlay").getContext = () => ctx;
    w.__fmInstance.cb({ multiFaceLandmarks: [aeLandmarks()] });
    const arcs = ctx.calls.filter((c) => c[0] === "arc");
    const corner = arcs.find((c) => Math.abs(c[1] - 432) < 2);
    check("U2 vẽ điểm mốc với x đã lật ngang (góc môi 61 -> 432)", !!corner, "arcs=" + JSON.stringify(arcs.slice(0, 3)));
    check("U2 vẽ vòng môi (có moveTo/lineTo)", ctx.calls.some((c) => c[0] === "moveTo") && ctx.calls.some((c) => c[0] === "lineTo"));
    w.eval("mirrorStop()");
  }
  /* U3: chấm điểm khung hình (hàm thuần). */
  {
    const { w } = loadWindow();
    const s1 = w.eval('mrScoreFrame({round:0, spread:0.76, open:0.626}, RB_MIRROR_TARGETS["æ"])');
    check("U3 âm æ đúng đích thì tổng 100%, 2 mục đều đạt", s1 && s1.total === 100 && s1.items.length === 2 && s1.items.every((i) => i.ok), JSON.stringify(s1));
    const s2 = w.eval('mrScoreFrame({round:0, spread:0.76, open:0.40}, RB_MIRROR_TARGETS["æ"])');
    const openItem = s2 && s2.items.find((i) => i.key === "o");
    check("U3 mở hàm thiếu (0.40 < đích 0.55) thì chưa đạt + gợi ý mở hàm", openItem && !openItem.ok && openItem.score === 67 && /Mở hàm/.test(openItem.tip), JSON.stringify(openItem));
    const s3 = w.eval('mrScoreFrame({round:0.3, spread:0, open:0.5}, RB_MIRROR_TARGETS["u:"])');
    const roundItem = s3 && s3.items.find((i) => i.key === "r");
    check("U3 tròn môi thiếu thì gợi ý tròn môi", roundItem && !roundItem.ok && roundItem.score === 25 && /Tròn môi/.test(roundItem.tip), JSON.stringify(roundItem));
    const s4 = w.eval('mrScoreFrame({round:0.5, spread:0.5, open:0.5}, RB_MIRROR_TARGETS["f"])');
    check("U3 âm không có đích camera (f) thì không chấm điểm", s4 === null);
  }
  /* U4: bảng nhận xét render + dòng trung thực tách điểm âm thanh. */
  {
    const { w } = loadWindow();
    const slot = openPractice(w, "æ");
    await startCam(w, slot);
    w.__fmInstance.cb({ multiFaceLandmarks: [aeLandmarks()] });
    /* Đoạn trung thực tĩnh trong hộp gương cũ đã chết cùng nó; dòng trung thực
       còn sống nằm trong bảng nhận xét sau khi chấm nên U4 kiểm tra ở đó. */
    check("U4 ghi chú trung thực: guong KHÔNG phải điểm phát âm", /không phải điểm phát âm/.test(q(slot, ".mr-feed-body").textContent || ""));
    const body = q(slot, ".mr-feed-body").innerHTML;
    check("U4 bảng nhận xét hiện trang thai dinh tinh, KHONG co %", /Khẩu hình lúc này/.test(body) && /Mở hàm/.test(body) && /Rộng môi/.test(body) && /Trong khoảng đích/.test(body) && body.indexOf("%") < 0, body.slice(0, 200));
    w.eval("mirrorStop()");
  }
  /* U5: bắt khoảnh khắc sau 6 khung đạt, không lưu trùng video tự bắt cũ. */
  {
    const { w } = loadWindow();
    const slot = openPractice(w, "æ");
    const lib = w.__lib;
    await startCam(w, slot);
    w.eval("MR.rec.stop()"); // có curBlob làm clip cho khoảnh khắc
    await tick(80);
    for (let i = 0; i < 6; i++) w.__fmInstance.cb({ multiFaceLandmarks: [aeLandmarks()] });
    await tick(150);
    const list = await w.eval("mrVidAll()");
    check("U5 đủ 6 khung trong dich thì lưu 1 khoảnh khắc (kind moment, khong diem)", list.length === 1 && list[0].kind === "moment" && list[0].score == null, "len=" + list.length + " kind=" + (list[0] && list[0].kind));
    check("U5 toast báo bắt khoảnh khắc", /khoảnh khắc/.test(toastText(w) || ""), "toast=" + toastText(w));
    w.eval("MR.rec.stop()"); // nhịp đoạn sau: video tự bắt cũ phải bị chặn (đã có khoảnh khắc)
    await tick(150);
    const list2 = await w.eval("mrVidAll()");
    check("U5 không lưu trùng thêm video tự bắt sau khoảnh khắc", list2.length === 1, "len=" + list2.length);
    await waitFor(w, () => /Khoảnh khắc đúng/.test(lib.querySelector(".mr-lib").innerHTML));
    check("U5 thư viện ghi rõ khoảnh khắc, KHONG co %", /Khoảnh khắc đúng nhất/.test(lib.querySelector(".mr-lib").innerHTML) && (lib.querySelector(".mr-lib").textContent || "").indexOf("%") < 0);
    w.eval("mirrorStop()");
  }
  /* U6: mục khoảnh khắc chỉ có ảnh (không clip) vẫn render được. */
  {
    const { w } = loadWindow();
    const slot = openPractice(w, "æ");
    const lib = w.__lib;
    w.eval('mrVidAddFull({sym:"æ", ts:Date.now(), blob:null, shot:"data:image/png;base64,AAA", kind:"moment", score:90, items:[]}).then(function(){ mrRenderLib(__lib); });');
    await waitFor(w, () => !!lib.querySelector(".mr-lib img"));
    check("U6 khoảnh khắc chỉ có ảnh thì thư viện render <img>, KHONG co %", !!lib.querySelector(".mr-lib img") && /Khoảnh khắc đúng nhất/.test(lib.querySelector(".mr-lib").innerHTML) && (lib.querySelector(".mr-lib").textContent || "").indexOf("%") < 0);
  }
  /* U7: dot bo luu tay 26/10 — khong con nut Luu; luu tu dong xong thi dong dem + toast chi muc mau dung. */
  {
    const { w } = loadWindow();
    const slot = openPractice(w, "æ");
    const lib = w.__lib;
    await startCam(w, slot);
    w.eval("MR.rec.stop()");
    await tick(80);
    check("U7 khong con nut Luu tay trong khung tap", !q(slot, ".mr-save"));
    w.__slotSave = slot; w.eval("mrSaveCurrent(__slotSave, true, 90)");
    await waitFor(w, () => /1 video/.test(lib.querySelector(".mr-lib-count").textContent || ""));
    check("U7 sau khi luu tu dong, dong dem thu vien hien 1 video", /1 video/.test(lib.querySelector(".mr-lib-count").textContent || ""));
    check("U7 toast chi ro muc Video mau dung", /Video mẫu đúng/.test(toastText(w) || ""), "toast=" + toastText(w));
    w.eval("mirrorStop()");
  }
  /* U8: âm không chấm được (f) vẫn vẽ khung, bảng báo khó chấm. */
  {
    const { w } = loadWindow();
    const slot = openPractice(w, "f");
    await startCam(w, slot);
    const ctx = recordingCtx();
    q(slot, ".mr-overlay").getContext = () => ctx;
    w.__fmInstance.cb({ multiFaceLandmarks: [aeLandmarks()] });
    check("U8 âm f vẫn vẽ khung hình dù không chấm điểm", ctx.calls.some((c) => c[0] === "moveTo"));
    check("U8 âm f bảng báo camera khó chấm tự động", /khó chấm tự động/.test(q(slot, ".mr-feed-body").textContent || ""));
    w.eval("mirrorStop()");
  }
  console.log("\n== TỔNG: " + pass + " PASS / " + fail + " FAIL ==");
  if (failures.length) console.log("FAILURES: " + failures.join(", "));
  process.exit(fail ? 1 : 0);
}
main().catch((e) => { console.log("HARNESS ERROR: " + (e && e.stack || e)); process.exit(2); });
