/* Test jsdom GĐ2: gương đậm + chẩn đoán, phát âm/bảng chữ cái, bản đồ 13 chương, trò chuyện AI.
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_gd2.js
   Dùng harness như test_mirror_upgrade (jsdom + eval inline, fake IDB/MediaRecorder/FaceMesh). */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
// SUA 07/12 v286: doi duong nap config.js/content.js tu cay cu sang cay nhap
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
      transaction(names) { const arr = Array.isArray(names) ? names : [names]; return { objectStore: (n) => mkStore(rec.stores[n]) }; },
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
class FakeRecorder {
  static isTypeSupported(m) { return /webm/.test(m); }
  constructor(stream, options) { this.stream = stream; this.mimeType = (options && options.mimeType) || ""; this.state = "inactive"; this.ondataavailable = null; this.onstop = null; }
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

function openAllLazy(w, tr) {
  /* v170 N3: ban do nap luoi — mo het than chuong/chang chua nap truoc khi dem.
     EN: bam nut [data-chapter] cua section chua [data-lazy-body];
     ZH: bam summary cua details[data-zhlazy]; TC/TP: bam nut [data-stage-node]
     cua section chua [data-lazy-stage]. Nap dong bo ngay khi bam. */
  var guard = 0;
  if (tr === "en") {
    while (w.document.querySelector("#app [data-lazy-body]") && guard++ < 20) {
      var sec = w.document.querySelector("#app [data-lazy-body]").closest("section");
      var btn = sec && sec.querySelector("[data-chapter]");
      if (!btn) break;
      btn.click();
    }
  } else if (tr === "zh") {
    while (w.document.querySelector("#app [data-zhlazy]") && guard++ < 10) {
      var det = w.document.querySelector("#app [data-zhlazy]");
      var sum = det && det.querySelector("summary");
      if (!sum) break;
      sum.click();
      if (det.open && det.hasAttribute("data-zhlazy")) det.dispatchEvent(new w.Event("toggle"));
    }
  } else {
    while (w.document.querySelector("#app [data-lazy-stage]") && guard++ < 10) {
      var sec2 = w.document.querySelector("#app [data-lazy-stage]").closest("section");
      var btn2 = sec2 && sec2.querySelector("[data-stage-node]");
      if (!btn2) break;
      btn2.click();
    }
  }
}

function loadWindow(seed) {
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
  w.SpeechRecognition = class { constructor() { w.__srInstance = this; this.onresult = null; this.onerror = null; } start() { const self = this; setTimeout(() => { if (w.__srErr) { if (self.onerror) self.onerror({ error: w.__srErr }); return; } if (self.onresult) self.onresult({ results: [[{ transcript: w.__srTx || "" }]] }); }, 10); } stop() {} };
  if (seed) w.localStorage.setItem("ielts_rebuild_v1", seed);
  w.eval("window.PRON_TARGETS={};window.PRON_VOCAB_TARGETS_EN={};window.PRON_VOCAB_TARGETS_TC={};window.PRON_VOCAB_TARGETS_ZH={};window.PRON_VOCAB_TARGETS_TP={};"); /* SUA 11/12 v293: buoc 4/SRS/am yeu di PronScore nap luoi file vocab+targets (jsdom khong tai script ngoai -> treo 60s); preset map rong de ep duong fallback SR cu, giu nguyen y do kiem verdict SR (duong PronScore da pin test_v293_vocab/contrast) */
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n;window.__CONTENT_REF = (typeof CONTENT !== \"undefined\" ? CONTENT : null);");
  // Qua man mo dau nhu nguoi dung that (26/10/2026): Bo qua (khach) -> chon Tieng Anh.
  // Khong qua buoc nay, man auth chan nen khong co [data-step=pron1] / #nextBtn.
  w.eval("state.track='en'; state.trackChosen=true; state.onboardingDone=true; saveState(); render();"); // SUA r2 v304 S1: #land* da bo — dat state truc tiep (mau PIN-A3)
  return { dom, w };
}
const tick = (ms) => new Promise((r) => setTimeout(r, ms || 40));
let pass = 0, fail = 0;
const failures = [];
function check(name, cond, extra) {
  if (cond) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}
function click(w, sel) { const el = w.document.querySelector(sel); if (!el) throw new Error("không thấy " + sel); el.click(); }
/* SUA v270 (cong F/F2): pin VIP phai set CA authState.user + authState.vip
   (chi vip=true ma khong co user van la khach — chatGateState tra "guest"). */
function pinVip(w) { w.eval("authState.user = {id:'u1', email:'vip@test.vn'}; authState.vip = true; render();"); }
function txt(w, sel) { const el = w.document.querySelector(sel); return el ? el.textContent || "" : ""; }
function bodyTxt(w) { return w.document.body.textContent || ""; }
function appTxt(w) { const a = w.document.querySelector("#app"); return a ? a.textContent || "" : ""; }
/* Đường sống mới (đợt dọn code thừa): khung tập phPracticeSlotHTML + mục
   thư viện riêng mrLibSectionHTML (nằm NGOÀI khung tập, như màn thật).
   Nút Phát âm ngoài khung gọi mirrorStart(slot) — không còn hàm nối hộp cũ. */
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
function recordingCtx() {
  const calls = [];
  const ctx = { calls };
  ["clearRect", "beginPath", "moveTo", "lineTo", "closePath", "stroke", "arc", "fill"].forEach((fn) => {
    ctx[fn] = (...a) => { calls.push([fn, ...a]); };
  });
  return ctx;
}
function openPronTable(w) {
  click(w, '#appSidebarNav [data-tab="roadmap"]');
  click(w, '[data-step="pron1"]');
  const nudge = w.document.querySelector("#nudgeModal");
  if (nudge && nudge.style.display === "flex") click(w, "#nudgeGo");
}
/* SUA v213 (17/11/2026): ORDER = thu tu 44 am theo song MOI [23,11,10] (phAllOrder = noi 3 song) — song 1 gom 6 cap dai-ngan, song 2 bat dau bang e, song 3 la 10 phu am cuoi. */
const ORDER = ["m", "n", "p", "b", "f", "s", "h", "l", "t", "d", "k", "ɡ", "ŋ", "j", "i:", "ɪ", "ɑ:", "ʌ", "ɔ:", "ɒ", "u:", "ʊ", "æ", "e", "ə", "ɜ:", "eɪ", "aɪ", "aʊ", "ɔɪ", "ɪə", "eə", "ʊə", "əʊ", "v", "z", "tʃ", "dʒ", "r", "w", "θ", "ð", "ʒ", "ʃ"];
function seedWith(doneSyms) {
  const phDone = {};
  doneSyms.forEach((s) => { phDone[s] = true; });
  return JSON.stringify({ progress: {}, cards: {}, hard: {}, xp: 0, checkin: {}, studyLog: {}, savedWords: {}, goal: 30, pos: {}, skipped: [], phDone: phDone, testDone: false, xpClaimed: {}, migrated: false });
}

async function main() {
  console.log("\n== G1: gương vẽ đậm + chẩn đoán từng chặng ==");
  {
    const { w } = loadWindow();
    check("G1a code vẽ NÉT MẢNH (W/320) + điểm nhỏ (W/160) — Bùi chê nét to 16:57 25/10", htmlSrc.includes("Math.max(1.5, W / 320)") && htmlSrc.includes("Math.max(3, W / 160)"));
    const slot = openPractice(w, "æ");
    /* Khung mới để .mr-diag trống cho tới khi mirrorStart chạy (màn thật chỉ
       hiện khung sau khi bấm Phát âm) nên G1b kiểm tra sau khi bắt đầu tập. */
    await startCam(w, slot);
    check("G1b panel gương có dòng chẩn đoán", !!q(slot, ".mr-diag") && (q(slot, ".mr-diag").textContent || "").includes("Chẩn đoán gương"));
    check("G1c bật camera: chẩn đoán báo FaceMesh đã tải", (q(slot, ".mr-diag").textContent || "").includes("đã tải"));
    const ctx = recordingCtx();
    q(slot, ".mr-overlay").getContext = () => ctx;
    w.__fmInstance.cb({ multiFaceLandmarks: [aeLandmarks()] });
    const arcs = ctx.calls.filter((c) => c[0] === "arc");
    const radii = arcs.map((c) => c[3]);
    check("G1d điểm mốc MẢNH: quầng (bán kính 5.5) + lõi nhỏ (bán kính 4)", radii.includes(5.5) && radii.includes(4), "radii=" + radii.slice(0, 8).join(","));
    check("G1e có mặt: chẩn đoán báo đã thấy + đang chạy", (q(slot, ".mr-diag").textContent || "").includes("đã thấy") && (q(slot, ".mr-diag").textContent || "").includes("đang chạy"), q(slot, ".mr-diag").textContent);
    w.__fmInstance.cb({ multiFaceLandmarks: [] });
    check("G1f không mặt: chẩn đoán báo chưa thấy mặt, đứng", (q(slot, ".mr-diag").textContent || "").includes("chưa thấy mặt"), q(slot, ".mr-diag").textContent);
    w.eval("mirrorStop()");
    check("G1g tắt camera: chẩn đoán báo camera đã tắt", (q(slot, ".mr-diag").textContent || "").includes("camera đã tắt"));
  }
  console.log("\n== G2: nội dung phát âm đã sửa (bảng chữ cái đã gỡ 25/10) ==");
  {
    const { w } = loadWindow();
    const ph1 = w.eval("RB_PH1");
    const rSound = ph1.concat(w.eval("RB_PH2")).find((x) => x.s === "r");
    check("G2a âm /r/ không rung lưỡi, không đọc như r Hà Nội", rSound && /Không rung lưỡi/.test(rSound.ex) && /Hà Nội/.test(rSound.ex), rSound ? rSound.ex : "không thấy /r/");
    const waves = w.eval("RB_PH_WAVES");
    check("G2b đợt khó vẫn 23/11/10 = 44 âm (SUA v213 17/11: sóng [23,15,6] -> [23,11,10], 6 cặp dài-ngắn gom chung đợt 1; SUA v213: 23/15/6 -> 23/11/10)", waves[1].length === 23 && waves[2].length === 11 && waves[3].length === 10, [waves[1].length, waves[2].length, waves[3].length].join("/"));
    const pairs = w.eval("RB_PH_PAIRS");
    check("G2c cặp t/d đổi sang to/do (từ quen thuộc)", pairs["t"].a === "to" && pairs["t"].b === "do" && pairs["d"].a === "do" && pairs["d"].b === "to");
    check("G2d cặp ɔ: saw/so là tối thiểu thật", pairs["ɔ:"].minimal === true);
    const reasons = w.eval("RB_PH_PAIR_REASONS");
    check("G2e đủ lý do 4 cặp không tối thiểu (h, ʊə, ə, ʒ)", ["h", "ʊə", "ə", "ʒ"].every((s) => reasons[s] && reasons[s].length > 20) && /giống hệt nhau/.test(reasons["ʊə"]));
    const ph2 = w.eval("RB_PH2");
    const j = ph1.find((p) => p.s === "j"), o = ph1.find((p) => p.s === "ɔ:");
    check("G2f j Gần giống + ɔ: dài hơn ɒ", j && j.ex.startsWith("Gần giống") && o && o.ex.includes("Âm dài hơn ɒ"));
    check("G2g đủ 3 khu loại âm (12 + 8 + 24 = 44)", (() => { const g = w.eval("RB_PH_TYPE_GROUPS"); return g.length === 3 && g[0].list.length === 12 && g[1].list.length === 8 && g[2].list.length === 24; })());
    check("G2h đủ ghi chú 3 nhóm độ khó kèm cảnh báo âm cuối", (() => { const n = w.eval("RB_PH_DIFF_NOTES"); return n && /nuốt/.test(n.kho.d) && /cat/.test(n.kho.d) && /watched/.test(n.kho.d); })());
  }
  console.log("\n== G3: khóa U6 + chế độ xem + chiều sâu bài học ==");
  {
    const { w } = loadWindow();
    openPronTable(w);
    check("G3a dải đủ 43 nút (khung Mỹ mặc định; 44 ở khung Anh) (SUA 30/12 v330), âm đang học mở + âm sau KHÓA 🔒 (SUA v211: khóa tuần tự trở lại)", w.document.querySelectorAll(".ph-btn").length === 43 && !!w.document.querySelector('.ph-btn[data-s="m"]') && !!w.document.querySelector('.ph-btn[data-s="ɪ"]') && (w.document.querySelector('.ph-btn[data-s="ɪ"]').className || "").includes("lock") && (w.document.querySelector('.ph-btn[data-s="ɪ"]').textContent || "").includes("Chưa mở"));
    check("G3b thanh tiến độ phát âm hiện 0/43 (khung Mỹ) (SUA 30/12 v330)", appTxt(w).includes("Đã học xong 0 trên 43 âm"));
    click(w, "#phViewType");
    check("G3c xem theo loại âm chia 3 khu đúng định nghĩa cũ (SUA 30/12 v330: khung Mỹ 11 nguyên âm đơn + 8 đôi + 24 phụ âm = 43)", appTxt(w).includes("Nguyên âm đơn (11 âm)") && appTxt(w).includes("âm trượt từ âm này sang âm khác"));
    click(w, "#phViewWave");
    check("G3d quay lại xem theo đợt khó (Đợt 3 — âm khó và âm cuối)", appTxt(w).includes("Đợt 3 — âm khó và âm cuối"));
    const bI = Array.from(w.document.querySelectorAll(".ph-btn")).find((x) => x.dataset.s === "ɪ");
    bI.click();
    check("G3e bấm âm sau (ɪ) KHÓA: không mở bài + hiện hộp khóa + KHÔNG gom vào Đã bỏ qua (SUA v211)", w.eval("curLesson && curLesson.sound") !== "ɪ" && (w.document.querySelector("#nudgeModal") || {}).style.display === "flex" && !((w.eval("state.phSkipped") || []).includes("ɪ")));
    check("G3f bấm âm sau HIỆN hộp nhắc khóa, không hiện mục Đã bỏ qua (phát âm) (SUA v211)", ((w.document.querySelector("#nudgeModal") || {}).style.display === "flex") && !appTxt(w).includes("Đã bỏ qua (phát âm)"));
  }
  {
    const { w } = loadWindow(seedWith(ORDER.slice(0, 15))); /* SUA v213: 15 am truoc /ɪ/ trong thu tu song moi (truoc day slice(0,23) theo thu tu cu) */
    openPronTable(w);
    const bI = Array.from(w.document.querySelectorAll(".ph-btn")).find((x) => x.dataset.s === "ɪ");
    bI.click();
    // Đợt video 28/10: caption cũ theo đoạn cắt BBC đổi thành caption video riêng từng âm.
    check("G3g (SUA 11/12 v294: 7 man) am mo dau (ɪ) man neo + video sub1 dung am + nut Nghe neo", appTxt(w).includes("Màn 1/7 — Neo âm") && !!w.document.querySelector("#phHearEx"));
    w.eval("curLesson.sub = 1; render();");
    check("G3g2 video sub1 caption dung am /ɪ/", appTxt(w).includes("Video dạy âm /ɪ/"));
    w.eval("curLesson.sub = 4; render();");
    check("G3h Man 5/7 Doc tu co tu them chua that am /ɪ/ (hang luyen them)", appTxt(w).includes("Màn 5/7 — Đọc từ") && w.document.querySelectorAll('[data-t1^="exw"]').length >= 1, "số từ thêm: " + w.document.querySelectorAll('[data-t1^="exw"]').length);
    w.eval("curLesson.sub = 5; render();");
    check("G3i Man 6/7 Cum -> cau co cau chua neo + hang luyen them nghe mau (SUA 11/12 v294: extras cap, chi nghe mau)", appTxt(w).includes("Màn 6/7 — Cụm → câu") && appTxt(w).includes("Luyện thêm cụm/câu chứa âm này"));
    check("G3j (SUA 11/12 v294) dieu huong man bai: Man truoc/tiep + Bo qua am, khong nut am truoc/sau", !!w.document.querySelector("#phPrev") && !!w.document.querySelector("#phNext") && !!w.document.querySelector("#phSkipSound") && !w.document.querySelector("#phPrevSound"));
  }
  {
    const { w } = loadWindow(seedWith(ORDER.slice(0, 32))); /* SUA v213: 32 am truoc /ʊə/ trong thu tu song moi (truoc day slice(0,29) theo thu tu cu thieu æ, ə, ɜ: nen /ʊə/ bi khoa, crash #phNext) */
    openPronTable(w);
    const b = Array.from(w.document.querySelectorAll(".ph-btn")).find((x) => x.dataset.s === "ʊə");
    b.click();
    w.eval("curLesson.sub = 3; render();");
    check("G3k Man 4/7 Phan biet cua ʊə hien ly do sure/shore (khong toi thieu that)", appTxt(w).includes("Màn 4/7 — Nghe phân biệt") && !!w.document.querySelector("#diffHear1"));
    click(w, "#diffHear1"); click(w, "#diffHear2"); click(w, "#diffReveal");
    const opts = w.document.querySelectorAll("#diffChoices .diff-opt");
    check("G3l man nghe phan biet hien 2 lua chon", opts.length === 2);
    opts[1].click();
    check("G3m chọn sai vẫn thấy lý do cặp trong giải thích", (txt(w, "#diffWhy") || "").includes("cặp hay nhầm"), txt(w, "#diffWhy"));
  }
  console.log("\n== G4: thẻ từ thường sau khi gỡ chữ cái (bản đồ chữ cái đã bỏ 25/10, thẻ chữ cái đã gỡ 25/10) ==");
  {
    const { w } = loadWindow();
    w.eval("openStep(stepById('classroom'), {noNudge:true})"); /* v166 F0: the tu lop hoc gio la buoc 2 — mo truc tiep */
    check("G4a trang thẻ KHONG con ban do chu cai, khong nut ban do, khong huy hiệu nhóm tên", !appTxt(w).includes("Bản đồ bảng chữ cái") && !w.document.querySelector("[data-azletter]") && !w.document.querySelector("[data-azsound]") && !appTxt(w).includes("nhóm tên"));
    check("G4b thẻ từ lớp học đầu tiên: không video chữ, không nút Nghe chậm/Khẩu hình riêng", !w.document.querySelector("#vidBox iframe") && !w.document.querySelector("#btnSpeakSlow") && !w.document.querySelector("#btnMouth"));
    check("G4c (v120) thẻ từ buoc 1: co nut Nghe, KHONG co nut Phat am (chi o buoc phat am), khong con nut Gương riêng", !!w.document.querySelector("#btnSpeak") && !w.document.querySelector("#btnPronounce") && !w.document.querySelector("#btnMirror"));
    /* v120: phat am chi o buoc 4 — di het luong (nghe -> chon x2) roi moi cham; the chi xong khi du 5 buoc + go dung o buoc go. */
    var wordEl0 = w.document.querySelector("#cardBig");
    var word0 = wordEl0 ? (wordEl0.textContent || "").trim() : "";
    click(w, "#vocabHeardNext");
    for (let s = 0; s < 2; s++) {
      let nextBtn = null, tries = 0;
      while (!nextBtn && tries < 4) {
        const opts = Array.from(w.document.querySelectorAll("[data-vkchoice]"));
        if (!opts.length) break;
        opts[tries].click(); tries++;
        nextBtn = w.document.querySelector("#vocabChoiceNext");
      }
      if (!nextBtn) throw new Error("không qua được bước chọn " + (s + 1));
      nextBtn.click();
    }
    /* v124: nut chinh buoc 4 la #enT1Rec (Doc to, tang 1, chi mic); #btnPronounce
       chi la nut guong phu (chi camera, khong mic, khong cham). */
    check("G4c2 (SUA 11/12 v294) buoc 4: nut Doc to #enT1Rec CO (nut chinh), KHONG guong the tu", !!w.document.querySelector("#enT1Rec") && (w.document.querySelector("#enT1Rec").className || "").includes("btn-primary") && !w.document.querySelector("#btnPronounce"));
    w.__srTx = word0; w.__srErr = null;
    click(w, "#enT1Rec");
    await tick(150);
    check("G4e (v124) phat am dat o buoc 4 (tang 1): '✓ Máy nghe ra từ…' o #enT1Res + wordPron {ai:100}, chua qua the (pos 0, thanh tien do van 1/20), chua tu sang buoc go",
      (txt(w, "#enT1Res") || "").includes("Máy nghe ra") && (w.eval("state.wordPron && state.wordPron['s24:0'] && state.wordPron['s24:0'].ai") || 0) === 100 && (w.eval("state.pos['vocab:24']") || 0) === 0 && (w.document.querySelector(".vk-progress") || {}).getAttribute("aria-valuenow") === "5" && !!w.document.querySelector("#vocabPronNext") && !w.document.querySelector("#vocabTypeInp"), txt(w, "#enT1Res"));
    /* v124: KHONG tu sang buoc go — phai bam Tiep tuc moi sang. */
    click(w, "#vocabPronNext");
    await tick(60);
    check("G4e1b (v124) sau cham dat + bam Tiep tuc: the sang buoc go (o go xuat hien), chua co nut Xong the", !!w.document.querySelector("#vocabTypeInp") && !w.document.querySelector("#vocabMultiFinish"));
    var inp = w.document.querySelector("#vocabTypeInp");
    if (inp) { inp.value = word0; }
    click(w, "#vocabTypeCheck");
    check("G4e2 du 5 buoc + go dung thi co nut Xong the o buoc go", !!w.document.querySelector("#vocabMultiFinish"));
    click(w, "#vocabMultiFinish");
    check("G4e3 (v120) xong the thi sang the tiep theo (pos 1, thanh tien do 2/20)", (w.eval("state.pos['vocab:24']") || 0) === 1 && (w.document.querySelector(".vk-progress") || {}).getAttribute("aria-valuenow") === "10");
    check("G4f (v120) the tiep theo buoc 1: co nut Nghe, KHONG co nut Phat am, khong nut Guong rieng", !!w.document.querySelector("#btnSpeak") && !w.document.querySelector("#btnPronounce") && !w.document.querySelector("#btnMirror"));
    check("G4h (v120): không còn nút Gương riêng, nut Phat am chi o buoc 4; ghi chu buoc 4/5 doi ve Huong dan #guideVocab (SUA v213 17/11: cau moi '...nghe ra đúng từ hay không...', bo '(chấm tầng 1...)' + 'quỹ đạo miệng')", !w.document.querySelector("#btnMirror") && !w.document.querySelector("#vocabMirrorSlot") && !w.document.querySelector("#btnPronounce") && htmlSrc.includes("Bước 4 đọc to — máy chỉ kiểm tra có nghe ra đúng từ hay không"));
  }
  console.log("\n== G5: bản đồ 13 chương ==");
  {
    const { w } = loadWindow();
    /* v267 A-A1: trang chủ gọn — bỏ dòng link #mapGo ("Xem bản đồ 14 chương →"), Bản đồ mở qua thanh bên (mục "Thế giới cấp độ", điều hướng duy nhất). */
    check("G5a màn chính KHÔNG còn thẻ/link Bản đồ riêng #mapGo (A1 bỏ có chủ đích); thanh bên có mục Thế giới cấp độ", !w.document.querySelector("#mapGo") && !!w.document.querySelector('#appSidebarNav [data-tab="roadmap"]'));
    click(w, '#appSidebarNav [data-tab="roadmap"]');
    check("G5b (dot don lon xon 25/10: cac chuong da mo) lộ trình có đủ chương, Band 7,5+ ghi trạng thái (v170 N3: tieu de 'Ban do 13 chuong con lai'; V14: chip dung tu trang thai, khong con 'Da mo')", appTxt(w).includes("Thế giới cấp độ: 17 chương còn lại") && appTxt(w).includes("7,5+") && appTxt(w).includes("Chưa tới") && appTxt(w).includes("Học xong làm được"));
    check("G5c (DOI 30/10: tro chuyen doi sang trang rieng; SUA r2 v304 S1/S4: #mapToNative da go khoi Lo trinh, cua duy nhat la tab sidebar Hoi thoai AI) lo trinh khong con nut mo tro chuyen tai cho, khong con 2 nut mo tai cho", !w.document.querySelector("#mapToNative") && !w.document.querySelector("#mapChatType") && !w.document.querySelector("#mapChatVoice") && !w.document.querySelector("#mapChat") && !!w.document.querySelector('#appSidebarNav [data-tab="native"]'));
    check("G5d bản đồ ghi rõ luật mở cổng 80% bằng 1 dòng ngắn (SUA 07/12 v286: cau cong cu -> cau moi 'mo luon'; SUA v306 (b): them '(80% là chuẩn nội bộ của web)'; SUA v106: 'chuẩn nội bộ' ghi ở Cài đặt → Nguồn nội dung, mục Chuẩn nội bộ của web)", appTxt(w).includes("Bài kiểm tra cuối chương mở luôn — nên làm khi đã xong 80% số bước của chương đó (80% là chuẩn nội bộ của web) để kết quả phản ánh đúng trình độ."));
  }
  console.log("\n== G6: trò chuyện AI liên tục ==");
  {
    const { w } = loadWindow();
    w.__supabaseReady = Promise.resolve(null);
    pinVip(w); /* SUA v270: phien chat chi mo cho VIP — pin VIP de giu y do goc cua G6b/G6c (noi dung phien chat). */
    click(w, '#appSidebarNav [data-tab="practice"]');
    /* SUA 13/12 v300 N4: nut #speakToNative o cum Luyen nghe-nói-doc-viet (G3) bi park luc mo tab — mo cum truoc. */
    { const g3 = w.document.querySelector('#app details.g1-cluster[data-g6="G3"]'); if (g3) { g3.open = true; g3.dispatchEvent(new w.Event("toggle")); } }
    check("G6a (DOI 30/10: tro chuyen doi sang trang rieng) Luyen tap -> Noi chi co nut sang trang Giao tiep ban dia", !!w.document.querySelector("#speakToNative") && !w.document.querySelector('[data-chat="type"]') && !w.document.querySelector('[data-chat="voice"]'));
    click(w, "#speakToNative");
    const chatT = w.document.querySelector('[data-chat="type"]');
    const chatV = w.document.querySelector('[data-chat="voice"]');
    check("G6a2 trang Giao tiep ban dia co 2 loai rieng go tay + noi live, khong con nut mo chung (SUA r2 v304 S4: chip Chi VIP an khoi DOM khi VIP — the #nativeQuick thay #nativeGate; VIP khong thay chip nao)", !!w.document.querySelector('#appSidebarNav [data-tab="native"].on') && !!chatT && !!chatV && !w.document.querySelector('[data-chat="1"]') && !!w.document.querySelector("#nativeQuick") && !w.document.querySelector("#nativeGate") && !(w.document.querySelector("#app").textContent || "").includes("Chỉ VIP"));
    chatT.click();
    check("G6b lời chào đầu phiên tự nhận là AI, không phải người thật", appTxt(w).includes("không phải người thật"));
    /* v267 D-C04: nút Báo cáo dời xuống màn tổng kết (#chatSummaryReport); trong phiên chỉ còn ô gõ + kết thúc, kèm dòng hướng dẫn báo cáo ở tổng kết. */
    check("G6c chế độ gõ tay: có ô gõ + kết thúc phiên, KHÔNG mic, KHÔNG giọng nói, KHÔNG nút Báo cáo trong phiên (báo cáo ở màn tổng kết)", !!w.document.querySelector("#chatInp") && !w.document.querySelector("#chatMic") && !w.document.querySelector("#chatMicToggle") && !w.document.querySelector("#chatReport") && !!w.document.querySelector("#chatEnd") && appTxt(w).includes("bấm ⚑ Báo cáo ở màn tổng kết"));
  }
  {
    /* SUA v270 (cong F/F2): khach khong vao duoc phien chat de go nen G6d cu
       (go "Hello" roi doi toast "Can dang nhap") khong con chay duoc — y do
       goc "chua dang nhap: bao ro, khong bia cau tra loi" gio kiem o man cong. */
    const { w } = loadWindow();
    w.__supabaseReady = Promise.resolve(null);
    click(w, '#appSidebarNav [data-tab="native"]');
    w.document.querySelector('[data-chat="type"]').click();
    check("G6d (SUA v270) khach mo go tay: cong bao ro can dang nhap, khong o go, khong bia cau tra loi", appTxt(w).includes("cần đăng nhập") && !w.document.querySelector("#chatInp") && !!w.document.querySelector("#chatGateToAccount"));
  }
  {
    const { w } = loadWindow();
    w.__supabaseReady = Promise.resolve({ auth: { getSession: () => Promise.resolve({ data: { session: { access_token: "tok123" } } }) } });
    pinVip(w); /* SUA v270: luong goi AI that chi mo cho VIP — pin VIP de giu y do goc cua G6e-G6j. */
    const calls = [];
    w.fetch = (url, opts) => {
      calls.push({ url, body: JSON.parse(opts.body || "{}") });
      return Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "Hello! Nice to meet you. (Xin chào! Rất vui được gặp bạn.)" }) });
    };
    click(w, '#appSidebarNav [data-tab="native"]');
    w.document.querySelector('[data-chat="type"]').click(); // DOI 30/10: mo tu trang rieng, khong tu Luyen tap
    w.document.querySelector("#chatInp").value = "Hi, my name is Linh";
    click(w, "#chatSend");
    await tick(120);
    check("G6e gọi thật ai-tutor (mode chat, kèm hướng dẫn 3 cấm)", calls.length >= 1 && calls[0].body.mode === "chat" && /không nội dung 18\+/.test(calls[0].body.context || ""), JSON.stringify(calls[0] && calls[0].body).slice(0, 200));
    check("G6f câu trả lời AI hiện trong transcript, không điểm số chen ngang", appTxt(w).includes("Nice to meet you") && !appTxt(w).includes("Điểm của bạn"));
    const star = w.document.querySelector("[data-star]");
    check("G6g tin nhắn AI có nút giữ câu hay", !!star);
    if (star) {
      star.click();
      check("G6h bấm ⭐ lưu câu hay trên máy", (() => { try { return w.eval("state.chatStars").length === 1; } catch (e) { return false; } })());
    }
    click(w, "#chatEnd");
    await tick(120);
    const st = JSON.parse(w.localStorage.getItem("ielts_rebuild_v1") || "{}");
    check("G6i kết thúc phiên cộng đúng +10 XP một lần", st.xp === 10, "xp=" + st.xp);
    check("G6j tổng kết phiên có transcript + câu hay + ghi chú lỗi + nút Báo cáo ở tổng kết (D-C04)", appTxt(w).includes("Phiên trò chuyện đã kết thúc") && appTxt(w).includes("Câu hay dùng lại") && appTxt(w).includes("Ghi chú lỗi") && !!w.document.querySelector("#chatSummaryReport"));
  }
  console.log("\n== TỔNG: " + pass + " PASS / " + fail + " FAIL ==");
  if (failures.length) console.log("FAILURES: " + failures.join(", "));
  process.exit(fail ? 1 : 0);
}
main().catch((e) => { console.log("HARNESS ERROR: " + (e && e.stack || e)); process.exit(2); });
