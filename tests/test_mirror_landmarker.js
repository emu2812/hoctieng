/* Test jsdom doi guong sang FaceLandmarker + mic ket hop + cham theo qua trinh.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_mirror_landmarker.js
   Dung MediaRecorder + IndexedDB + FaceMesh gia + stub Tasks Vision gia, chay dung
   code that trong index.html. Kiem: (1) landmarker la bo chinh, chan doan ghi
   "FaceLandmarker:"; (2) landmarker loi thi roi ve FaceMesh du phong; (3) cham qua
   trinh cho am doi va am don; (4) guong+mic cung lan tap, ca khi mic bi tu choi;
   (5) luu clip dung nhat (funnel xoa+them, luu tay khoa auto sau do);
   (6) anh xa dich am the chu F (set 69) -> sym "f", khong con "e"/"Chua co hinh mau". */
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
function loadWindow(opts) {
  opts = opts || {};
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  w.indexedDB = makeFakeIDB();
  w.MediaRecorder = FakeRecorder;
  try {
    Object.defineProperty(w.navigator, "mediaDevices", {
      value: {
        getUserMedia: (c) => {
          if (opts.micDeny && c && c.audio) return Promise.reject(new Error("denied"));
          return Promise.resolve({ getTracks: () => [{ stop() {} }] });
        },
      },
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
/* Chuỗi lưu qua IndexedDB giả có nhiều nhịp setTimeout nên thời gian phân giải
   dao động theo tải máy (đo được 76-302ms cho cùng một lần lưu) — các assert sau
   lần lưu chờ có điều kiện thay vì tick cố định 150ms (cùng điều kiện). */
async function waitFor(w, fn, ms) {
  const end = Date.now() + (ms || 1000);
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
/* (startCam cũ gọi .mr-speak trong khung đã gỡ ở helper mới phía trên.) */
function setVideoReady(w, slot) {
  const v = q(slot, ".mr-video");
  try { Object.defineProperty(v, "readyState", { value: 3, configurable: true }); } catch (e) {}
  try { Object.defineProperty(v, "videoWidth", { value: 640, configurable: true }); } catch (e) {}
  try { Object.defineProperty(v, "videoHeight", { value: 480, configurable: true }); } catch (e) {}
}

async function main() {
  /* L1: landmarker qua stub -> bo chinh, ve moc, cham diem, dem gui/ket qua. */
  {
    const { w } = loadWindow();
    const lmFake = {
      detectForVideo() { return { faceLandmarks: [aeLandmarks()] }; },
      close() { lmFake.closed = true; return Promise.resolve(); },
    };
    w.__mrForceLandmarker = true;
    w.__mrVisionStub = {
      FilesetResolver: { forVisionTasks: async () => ({}) },
      FaceLandmarker: { createFromOptions: async () => lmFake },
    };
    const slot = openPractice(w, "æ");
    await startCam(w, slot);
    setVideoReady(w, slot);
    await tick(300);
    const diag = q(slot, ".mr-diag").textContent || "";
    check("L1 chan doan ghi FaceLandmarker (bo chinh)", diag.indexOf("Chẩn đoán gương — FaceLandmarker:") === 0, diag);
    /* v124: feed-body chi hien dinh tinh "Trong khoảng đích", khong con
       "Điểm khớp khẩu hình: 100%" (guong khong ra %). */
    check("L1 landmarker hien hang dinh tinh vao feed-body (Trong khoảng đích, khong %)", /Khẩu hình lúc này/.test(q(slot, ".mr-feed-body").textContent || "") && /Trong khoảng đích/.test(q(slot, ".mr-feed-body").textContent || "") && !/Điểm khớp khẩu hình/.test(q(slot, ".mr-feed-body").textContent || "") && !/%/.test(q(slot, ".mr-feed-body").textContent || ""), q(slot, ".mr-feed-body").textContent);
    check("L1 dem gui/ket qua/diem moc tang", /Kết quả: [1-9]/.test(q(slot, ".mr-diag2").textContent || "") && !/Điểm mốc: 0/.test(q(slot, ".mr-diag2").textContent || ""), q(slot, ".mr-diag2").textContent);
    check("L1 engine = landmarker", w.eval("MR.engine") === "landmarker", w.eval("MR.engine"));
    w.eval("mirrorStop()");
    check("L1 tat camera dong landmarker", lmFake.closed === true);
  }
  /* L2: landmarker loi -> roi ve FaceMesh, chan doan ghi du phong. */
  {
    const { w } = loadWindow();
    w.__mrForceLandmarker = true;
    w.__mrVisionStub = {
      FilesetResolver: { forVisionTasks: async () => { throw new Error("wasm down"); } },
      FaceLandmarker: { createFromOptions: async () => { throw new Error("no"); } },
    };
    const slot = openPractice(w, "æ");
    await startCam(w, slot);
    await tick(100);
    const diag = q(slot, ".mr-diag").textContent || "";
    check("L2 loi landmarker -> FaceMesh du phong", /FaceMesh:/.test(diag) && /dự phòng/.test(diag) && w.eval("MR.engineFallback") === true, diag);
    w.__fmInstance.cb({ multiFaceLandmarks: [aeLandmarks()] });
    check("L2 FaceMesh du phong van nhan mat", /đã thấy/.test(q(slot, ".mr-diag").textContent || ""), q(slot, ".mr-diag").textContent);
    w.eval("mirrorStop()");
  }
  /* L3: cham qua trinh — am don, am doi, khong mo mieng, am khong dich so. */
  {
    const { w } = loadWindow();
    w.eval("__sSingle = [{o:0,r:0,s:0.2,total:20},{o:0,r:0,s:0.2,total:20},{o:0,r:0,s:0.2,total:20},{o:0,r:0,s:0.2,total:20},{o:0.78,r:0.3,s:0.5,total:100},{o:0.78,r:0.3,s:0.5,total:100},{o:0.78,r:0.3,s:0.5,total:100},{o:0.78,r:0.3,s:0.5,total:100},{o:0.78,r:0.3,s:0.5,total:100},{o:0.78,r:0.3,s:0.5,total:100},{o:0.78,r:0.3,s:0.5,total:100},{o:0.78,r:0.3,s:0.5,total:100}];");
    const single = w.eval("mrProcessScore(__sSingle, 'æ')");
    check("L3 am don dong->dung->giu: tong cao, khong phai am doi", single && single.total >= 70 && single.glide === false, JSON.stringify(single));
    // ɔɪ: duong dich doi ca o (.45->.25) va s (chi co o am cuoi .6) nen phan biet ro
    // giua truot het duong va chi giu hinh am dau (s .3, o .45 khong doi).
    w.eval("__sGlide = [{o:0,r:0,s:0.2,total:20},{o:0,r:0,s:0.2,total:20},{o:0,r:0,s:0.2,total:20},{o:0,r:0,s:0.2,total:20},{o:0.45,r:0.7,s:0.6,total:90},{o:0.39,r:0.7,s:0.6,total:90},{o:0.32,r:0.7,s:0.6,total:90},{o:0.25,r:0.7,s:0.6,total:90},{o:0.25,r:0.7,s:0.6,total:90}];");
    w.eval("__sStay = [{o:0,r:0,s:0.2,total:20},{o:0,r:0,s:0.2,total:20},{o:0,r:0,s:0.2,total:20},{o:0,r:0,s:0.2,total:20},{o:0.45,r:0.7,s:0.3,total:90},{o:0.45,r:0.7,s:0.3,total:90},{o:0.45,r:0.7,s:0.3,total:90},{o:0.45,r:0.7,s:0.3,total:90},{o:0.45,r:0.7,s:0.3,total:90}];");
    const glide = w.eval("mrProcessScore(__sGlide, 'ɔɪ')");
    const stay = w.eval("mrProcessScore(__sStay, 'ɔɪ')");
    check("L3 am doi truot het duong cao hon chi giu am dau", glide && stay && glide.total > stay.total + 10 && glide.glide === true, "glide=" + JSON.stringify(glide) + " stay=" + JSON.stringify(stay));
    w.eval("__sClosed = [{o:0,r:0,s:0.2,total:20},{o:0,r:0,s:0.2,total:20},{o:0,r:0,s:0.2,total:20},{o:0,r:0,s:0.2,total:20},{o:0,r:0,s:0.2,total:20},{o:0,r:0,s:0.2,total:20}];");
    const closed = w.eval("mrProcessScore(__sClosed, 'æ')");
    check("L3 khong mo mieng: total null + ghi ro", closed && closed.total === null && /chưa thấy miệng mở/.test(closed.note || ""), JSON.stringify(closed));
    const fScore = w.eval("mrProcessScore(__sSingle, 'f')");
    check("L3 am f khong dich so: khong bia diem qua trinh", fScore && fScore.total === null, JSON.stringify(fScore));
    const few = w.eval("mrProcessScore([{o:0.78,r:0.3,s:0.5,total:100}], 'æ')");
    check("L3 qua it khung hinh: total null", few && few.total === null, JSON.stringify(few));
  }
  /* L4: mic bi tu choi -> guong van chay phan hinh, ghi ro chua cham tieng. */
  {
    const { w } = loadWindow({ micDeny: true });
    const slot = openPractice(w, "æ");
    await startCam(w, slot);
    check("L4 mic tu choi: micOn false, micWant false", w.eval("MR.micOn") === false && w.eval("MR.micWant") === false, "micOn=" + w.eval("MR.micOn") + " micWant=" + w.eval("MR.micWant"));
    check("L4 trang thai mic ghi chua cho phep", /Chưa cho phép mic/.test(q(slot, ".mr-mic-status").textContent || ""), q(slot, ".mr-mic-status").textContent);
    w.__fmInstance.cb({ multiFaceLandmarks: [aeLandmarks()] });
    /* v124: guong van ve hang dinh tinh du mic loi (khong con diem % hinh). */
    check("L4 guong van hien khau hinh du mic loi (Trong khoảng đích, khong %)", /Trong khoảng đích/.test(q(slot, ".mr-feed-body").textContent || "") && !/Điểm khớp khẩu hình/.test(q(slot, ".mr-feed-body").textContent || ""));
    w.eval("mirrorStop()");
    const sb = q(slot, ".mr-session").textContent || "";
    /* v213: hop lan tap hien DUONG MIENG (mrTrajHTML) + dong "chi soi guong
       — khong ghi am, khong cham diem" (bo tu "quy dao"); khong con "chua
       cham tieng, chi cham hinh" / diem %. */
    check("L4 hop lan tap ghi duong mieng + chi soi guong, khong ghi am/khong cham diem (v124; SUA 17/11 v213: 'quỹ đạo miệng' -> 'đường miệng', bo 'quỹ đạo')", /Chưa vẽ được đường miệng/.test(sb) && /chỉ soi gương — không ghi âm, không chấm điểm/.test(sb) && !/chỉ chấm hình/.test(sb) && !/%/.test(sb), sb);
  }
  /* L5: mic ok + SR + AI pronounce (stub) -> diem AI thay uoc luong; uoc luong tai cho score null + note ca 3 truong hop (SUA 06/12 v285: bo 90/40). */
  {
    const { w } = loadWindow();
    w.SpeechRecognition = class {
      constructor() { w.__srInstance = this; this.onresult = null; }
      start() {}
      stop() {}
    };
    w.FileReader = class {
      readAsDataURL() { this.result = "data:audio/webm;base64,AAAA"; setTimeout(() => { if (this.onload) this.onload(); }, 0); }
    };
    w.__supabaseReady = Promise.resolve({ auth: { getSession: () => Promise.resolve({ data: { session: { access_token: "tok" } } }) } });
    w.SUPABASE_URL = "https://example.supabase.co";
    w.SUPABASE_ANON_KEY = "anonkey";
    w.fetch = async (url, opts) => {
      w.__fetchUrl = url; w.__fetchBody = opts.body;
      return { ok: true, json: async () => ({ score: 85, transcript: "fish", issues: ["lưỡi chưa chạm"] }) };
    };
    const est90 = w.eval("mrLocalAudioEstimate('fish', 'fish')");
    const est40 = w.eval("mrLocalAudioEstimate('cat', 'fish')");
    const estNull = w.eval("mrLocalAudioEstimate('', 'fish')");
    check("L5 uoc luong tai cho: ca 3 truong hop score null + note (v285; SUA 06/12 v285: bo 90/40 — khong trinh bay khop nhi phan thanh %)", est90.score === null && est40.score === null && estNull.score === null && /nghe đúng từ ví dụ/.test(est90.note || "") && /nghe được .cat. nhưng chưa đúng từ ví dụ/.test(est40.note || "") && /không nghe được bản ghi/.test(estNull.note || ""), JSON.stringify([est90, est40, estNull]));
    const slot = openPractice(w, "f");
    await startCam(w, slot);
    check("L5 mic ok: micOn true", w.eval("MR.micOn") === true);
    if (w.__srInstance && w.__srInstance.onresult) {
      w.__srInstance.onresult({ results: [{ isFinal: true, 0: { transcript: "fish" } }] });
    }
    check("L5 ban ghi SR gom duoc tu vi du", (w.eval("MR.audioTranscript") || "").indexOf("fish") >= 0, w.eval("MR.audioTranscript"));
    w.eval("mirrorStop()");
    await tick(300);
    const sb = q(slot, ".mr-session").textContent || "";
    check("L5 AI cham thay uoc luong (85% + transcript)", /Điểm tiếng \(AI chấm\): 85%/.test(sb) && /fish/.test(sb), sb);
    check("L5 goi pronounce dung referenceText", (w.__fetchUrl || "").indexOf("/pronounce") >= 0 && (w.__fetchBody || "").indexOf("fish") >= 0, w.__fetchUrl + " " + w.__fetchBody);
  }
  /* L6: luu clip dung nhat — funnel xoa+them; dot bo luu tay 26/10: khong con khoa manual. */
  {
    const { w } = loadWindow();
    const slot = openPractice(w, "æ");
    w.eval("__blob = new Blob(['x'.repeat(500)], {type:'video/webm'});");
    w.eval("mrSaveSessionClip(__slot, __blob, 70, 'shot70', 'video', false).then(function(){ __step1 = true; });");
    await waitFor(w, () => { try { return !!w.eval("MR.sessionMoment"); } catch (e) { return false; } });
    w.eval("mrSaveSessionClip(__slot, __blob, 100, 'shot100', 'moment', false).then(function(){ __step2 = true; });");
    await tick(150);
    const list = await w.eval("mrVidAll()");
    /* v124: clip moi nhat THANG clip cu cung khoa (van 1 clip/khoa) nhung
       score LUON null — guong khong ra diem nen khong so sanh diem nua. */
    check("L6 khoanh khac moi nhat thay entry cu (van 1 clip, score null — guong khong ra diem)", list.length === 1 && list[0].score === null && list[0].kind === "moment", "len=" + list.length + " score=" + (list[0] && list[0].score) + " kind=" + (list[0] && list[0].kind));
    /* Khong con luu tay/khoa auto (dot bo luu tay 26/10): phien moi, luu tu dong roi cho 6 khung dat -> VAN bat khoanh khac. */
    const { w: w2 } = loadWindow();
    const slot2 = openPractice(w2, "æ");
    await startCam(w2, slot2);
    w2.eval("MR.rec.stop()");
    await tick(80);
    w2.eval("mrSaveCurrent(__slot, true, 90)");
    await tick(150);
    check("L6 khong con co che manualLocked", w2.eval("MR.manualLocked") === false);
    for (let i = 0; i < 6; i++) w2.__fmInstance.cb({ multiFaceLandmarks: [aeLandmarks()] });
    await tick(150);
    const list2 = await w2.eval("mrVidAll()");
    /* v124: trong CUNG phien, da luu tu dong 1 clip thi khoanh khac khong bat
       them (co che !MR.sessionMoment o khung hinh) — van dung luat 1 clip/
       khoa, khong them clip thu 2, score null (guong khong ra diem). */
    check("L6 sau luu tu dong, 6 khung dat KHONG them clip (van 1 clip/khoa, score null)", list2.length === 1 && list2[0].kind === "video" && list2[0].score === null, "len=" + list2.length + " kind=" + (list2[0] && list2[0].kind) + " score=" + (list2[0] && list2[0].score));
    w2.eval("mirrorStop()");
  }
  /* L7 (bổ sung 25/10): gương âm /f/ trực tiếp — thẻ chữ cái đã gỡ nên không còn
       ánh xạ RB_AZ_FIRST_SYM; gương không còn hình mẫu vẽ. */
  {
    const { w } = loadWindow();
    const opened = w.eval("typeof renderVocab === 'function'");
    check("L7 ham renderVocab ton tai", opened === true);
    const sym = "f";
    const slot = openPractice(w, sym);
    await startCam(w, slot);
    w.__fmInstance.cb({ multiFaceLandmarks: [aeLandmarks()] });
    const diag = q(slot, ".mr-diag").textContent || "";
    check("L7 chan doan am /f/: Dich am /f/: co", /Đích âm \/f\/: có/.test(diag), diag);
    check("L7 guong am /f/ khong con hinh mau ve (.mr-model)", !q(slot, ".mr-model") && !!q(slot, ".mr-video"), "");
  }
  console.log("\n== TỔNG: " + pass + " PASS / " + fail + " FAIL ==");
  if (failures.length) console.log("FAILURES: " + failures.join(", "));
  process.exit(fail ? 1 : 0);
}
main().catch((e) => { console.log("HARNESS ERROR: " + (e && e.stack || e)); process.exit(2); });
