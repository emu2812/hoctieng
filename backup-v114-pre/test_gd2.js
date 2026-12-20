/* Test jsdom GĐ2: gương đậm + chẩn đoán, phát âm/bảng chữ cái, bản đồ 13 chương, trò chuyện AI.
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_gd2.js
   Dùng harness như test_mirror_upgrade (jsdom + eval inline, fake IDB/MediaRecorder/FaceMesh). */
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
  if (seed) w.localStorage.setItem("ielts_rebuild_v1", seed);
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n;window.__CONTENT_REF = (typeof CONTENT !== \"undefined\" ? CONTENT : null);");
  // Qua man mo dau nhu nguoi dung that (26/10/2026): Bo qua (khach) -> chon Tieng Anh.
  // Khong qua buoc nay, man auth chan nen khong co [data-step=pron1] / #nextBtn.
  { const g = w.document.querySelector("#landGuest"); if (g) g.click(); const e = w.document.querySelector("#landEn"); if (e) e.click(); }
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
  click(w, '.tab[data-tab="roadmap"]');
  click(w, '[data-step="pron1"]');
  const nudge = w.document.querySelector("#nudgeModal");
  if (nudge && nudge.style.display === "flex") click(w, "#nudgeGo");
}
const ORDER = ["m", "n", "p", "b", "f", "s", "h", "l", "t", "d", "k", "ɡ", "ŋ", "j", "i:", "e", "ɑ:", "ɔ:", "u:", "eɪ", "aɪ", "aʊ", "ɔɪ", "ɪ", "ʊ", "ʌ", "ɒ", "ɪə", "eə", "ʊə", "əʊ", "ə", "v", "z", "tʃ", "dʒ", "r", "w", "æ", "ɜ:", "θ", "ð", "ʒ", "ʃ"];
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
    check("G2b đợt khó vẫn 23/15/6 = 44 âm", waves[1].length === 23 && waves[2].length === 15 && waves[3].length === 6, [waves[1].length, waves[2].length, waves[3].length].join("/"));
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
    check("G3a dải đủ 44 nút, âm đầu mở, âm sau khóa", w.document.querySelectorAll(".ph-btn").length === 44 && !!w.document.querySelector('.ph-btn[data-s="m"][data-lock=""]') && !!w.document.querySelector('.ph-btn[data-s="ɪ"][data-lock="1"]'));
    check("G3b thanh tiến độ phát âm hiện 0/44", appTxt(w).includes("Đã học xong 0 trên 44 âm"));
    click(w, "#phViewType");
    check("G3c xem theo loại âm chia 3 khu đúng định nghĩa cũ", appTxt(w).includes("Nguyên âm đơn (12 âm)") && appTxt(w).includes("âm trượt từ âm này sang âm khác"));
    click(w, "#phViewWave");
    check("G3d quay lại xem theo đợt khó (Đợt 3 — âm khó và âm cuối)", appTxt(w).includes("Đợt 3 — âm khó và âm cuối"));
    const bI = Array.from(w.document.querySelectorAll(".ph-btn")).find((x) => x.dataset.s === "ɪ");
    bI.click();
    check("G3e bấm âm khóa gom vào Đã bỏ qua (phát âm)", (() => { try { return (w.eval("state.phSkipped") || []).includes("ɪ"); } catch (e) { return false; } })());
    const lb2 = w.document.querySelector("#phNudgeLater"); if (lb2) lb2.click();
    check("G3f danh sách Đã bỏ qua hiện dưới bảng sau khi đóng hộp nhắc", appTxt(w).includes("Đã bỏ qua (phát âm)"));
  }
  {
    const { w } = loadWindow(seedWith(ORDER.slice(0, 23)));
    openPronTable(w);
    const bI = Array.from(w.document.querySelectorAll(".ph-btn")).find((x) => x.dataset.s === "ɪ");
    bI.click();
    // Đợt video 28/10: caption cũ theo đoạn cắt BBC đổi thành caption video riêng từng âm.
    check("G3g bổ sung D: âm mở đầu (ɪ) vào bài: vị trí Âm 24 trên 44 + dòng video chỉ dạy đúng âm + nút Phát âm ngay màn đầu", appTxt(w).includes("Âm 24 trên 44 âm") && appTxt(w).includes("Video này chỉ dạy đúng âm /ɪ/") && !!w.document.querySelector("#phSpeakBtn"));
    click(w, "#phNext");
    check("G3h bước 2 Từ đơn có thêm từ từ kho cũ chứa thật âm /ɪ/", appTxt(w).includes("Bước 2 — Từ đơn") && appTxt(w).includes("Thêm từ chứa âm") && w.document.querySelectorAll("[data-word-speak]").length >= 1, "số từ thêm: " + w.document.querySelectorAll("[data-word-speak]").length);
    click(w, "#phNext"); click(w, "#phNext");
    check("G3i bước 4 có câu mẫu + câu thêm từ kho cũ", appTxt(w).includes("Bước 4 — Câu mẫu") && w.document.querySelectorAll("[data-sen-speak]").length >= 1, "số câu thêm: " + w.document.querySelectorAll("[data-sen-speak]").length);
    check("G3j nút âm trước/sau hiện trong bài học", !!w.document.querySelector("#phPrevSound") && !!w.document.querySelector("#phNextSound"));
  }
  {
    const { w } = loadWindow(seedWith(ORDER.slice(0, 29)));
    openPronTable(w);
    const b = Array.from(w.document.querySelectorAll(".ph-btn")).find((x) => x.dataset.s === "ʊə");
    b.click();
    for (let i = 0; i < 4; i++) click(w, "#phNext");
    check("G3k bước 5 của ʊə hiện lý do sure/shore (không tối thiểu thật)", appTxt(w).includes("giống hệt nhau"));
    click(w, "#diffHear1"); click(w, "#diffHear2"); click(w, "#diffReveal");
    const opts = w.document.querySelectorAll("#diffChoices .diff-opt");
    check("G3l bước 5 hiện 2 lựa chọn", opts.length === 2);
    opts[1].click();
    check("G3m chọn sai vẫn thấy lý do cặp trong giải thích", (txt(w, "#diffWhy") || "").includes("giống hệt nhau"), txt(w, "#diffWhy"));
  }
  console.log("\n== G4: thẻ từ thường sau khi gỡ chữ cái (bản đồ chữ cái đã bỏ 25/10, thẻ chữ cái đã gỡ 25/10) ==");
  {
    const { w } = loadWindow();
    click(w, "#nextBtn");
    check("G4a trang thẻ KHONG con ban do chu cai, khong nut ban do, khong huy hiệu nhóm tên", !appTxt(w).includes("Bản đồ bảng chữ cái") && !w.document.querySelector("[data-azletter]") && !w.document.querySelector("[data-azsound]") && !appTxt(w).includes("nhóm tên"));
    check("G4b thẻ từ lớp học đầu tiên: không video chữ, không nút Nghe chậm/Khẩu hình riêng", !w.document.querySelector("#vidBox iframe") && !w.document.querySelector("#btnSpeakSlow") && !w.document.querySelector("#btnMouth"));
    check("G4c thẻ từ có nút Nghe + Phát âm, không còn nút Gương riêng", !!w.document.querySelector("#btnSpeak") && !!w.document.querySelector("#btnPronounce") && !w.document.querySelector("#btnMirror"));
    /* v107: phat am dat tu buoc dau chi ghi nhan o tieu de ("Phát âm: AI 90/100"),
       KHONG tu qua the; the chi xong khi du 5 buoc + go dung o buoc go. */
    var wordEl0 = w.document.querySelector("#cardBig");
    var word0 = wordEl0 ? (wordEl0.textContent || "").trim() : "";
    click(w, "#btnPronounce");
    w.eval("vocabKnownSimulateGrade(90, 90)");
    check("G4e phat am dat tu buoc dau chi ghi 'Phát âm: AI 90/100', chua qua the",
      appTxt(w).includes("Phát âm: AI 90/100") && appTxt(w).includes("Thẻ 1/20") && !appTxt(w).includes("Thẻ 2/20"));
    /* Đi hết 5 bước (nghe -> chọn x2 -> đọc lại đã đạt -> gõ) mới sang thẻ sau. */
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
    /* Buoc doc lai: da doc tu truoc nen co nut sang buoc go, chua co nut Xong the. */
    check("G4e1b o buoc doc lai (da dat tu truoc): co nut sang buoc go, chua co nut Xong the", !!w.document.querySelector("#vocabPronNext") && !w.document.querySelector("#vocabMultiFinish"));
    w.document.querySelector("#vocabPronNext").click();
    var inp = w.document.querySelector("#vocabTypeInp");
    if (inp) { inp.value = word0; }
    click(w, "#vocabTypeCheck");
    check("G4e2 du 5 buoc + go dung thi co nut Xong the o buoc go", !!w.document.querySelector("#vocabMultiFinish"));
    click(w, "#vocabMultiFinish");
    check("G4e3 xong the thi sang the tiep theo (The 2/20)", appTxt(w).includes("Thẻ 2/20"));
    check("G4f the tiep theo co nut Nghe + Phat am, khong nut Guong rieng", !!w.document.querySelector("#btnSpeak") && !!w.document.querySelector("#btnPronounce") && !w.document.querySelector("#btnMirror"));
    check("G4h (v113 G3 §4): không còn nút Gương riêng, co nut Phat am; ghi chu buoc 4/5 doi ve Huong dan #guideVocab", !w.document.querySelector("#btnMirror") && !w.document.querySelector("#vocabMirrorSlot") && !!w.document.querySelector("#btnPronounce") && htmlSrc.includes("Bước 4 đọc to — AI chấm từng âm"));
  }
  console.log("\n== G5: bản đồ 13 chương ==");
  {
    const { w } = loadWindow();
    check("G5a màn chính có thẻ Bản đồ 13 chương (không thêm CTA cạnh tranh)", !!w.document.querySelector("#mapGo"));
    click(w, "#mapGo");
    check("G5b (dot don lon xon 25/10: cac chuong da mo) lộ trình có đủ 13 chương, Band 7,5+ ghi Đã mở", appTxt(w).includes("Bản đồ 13 chương") && appTxt(w).includes("7,5+") && appTxt(w).includes("Đã mở") && appTxt(w).includes("Học xong làm được"));
    check("G5c (DOI 30/10: tro chuyen doi sang trang rieng) lo trinh co nut sang trang Giao tiep ban dia, khong con 2 nut mo tai cho", !!w.document.querySelector("#mapToNative") && !w.document.querySelector("#mapChatType") && !w.document.querySelector("#mapChatVoice") && !w.document.querySelector("#mapChat"));
    check("G5d bản đồ ghi rõ luật mở cổng 80% bằng 1 dòng ngắn (SUA v106: 'chuẩn nội bộ' ghi ở Cài đặt → Nguồn nội dung, mục Chuẩn nội bộ của web)", appTxt(w).includes("Bài kiểm tra cuối chương mở khi bạn học xong 80% số bước của chương đó."));
  }
  console.log("\n== G6: trò chuyện AI liên tục ==");
  {
    const { w } = loadWindow();
    w.__supabaseReady = Promise.resolve(null);
    click(w, '.tab[data-tab="practice"]');
    check("G6a (DOI 30/10: tro chuyen doi sang trang rieng) Luyen tap -> Noi chi co nut sang trang Giao tiep ban dia", !!w.document.querySelector("#speakToNative") && !w.document.querySelector('[data-chat="type"]') && !w.document.querySelector('[data-chat="voice"]'));
    click(w, "#speakToNative");
    const chatT = w.document.querySelector('[data-chat="type"]');
    const chatV = w.document.querySelector('[data-chat="voice"]');
    check("G6a2 trang Giao tiep ban dia co 2 loai rieng go tay + noi live, deu Dang mo", !!w.document.querySelector('.tab[data-tab="native"].on') && !!chatT && !!chatV && (chatT.textContent || "").includes("Đang mở") && (chatV.textContent || "").includes("Đang mở") && !w.document.querySelector('[data-chat="1"]'));
    chatT.click();
    check("G6b lời chào đầu phiên tự nhận là AI, không phải người thật", appTxt(w).includes("không phải người thật"));
    check("G6c chế độ gõ tay: có ô gõ + báo cáo + kết thúc phiên, KHÔNG mic, KHÔNG giọng nói", !!w.document.querySelector("#chatInp") && !w.document.querySelector("#chatMic") && !w.document.querySelector("#chatMicToggle") && !!w.document.querySelector("#chatReport") && !!w.document.querySelector("#chatEnd"));
    w.document.querySelector("#chatInp").value = "Hello";
    click(w, "#chatSend");
    await tick(80);
    check("G6d chưa đăng nhập: báo rõ, không bịa câu trả lời", (txt(w, "#toast") || "").includes("Cần đăng nhập"), txt(w, "#toast"));
  }
  {
    const { w } = loadWindow();
    w.__supabaseReady = Promise.resolve({ auth: { getSession: () => Promise.resolve({ data: { session: { access_token: "tok123" } } }) } });
    const calls = [];
    w.fetch = (url, opts) => {
      calls.push({ url, body: JSON.parse(opts.body || "{}") });
      return Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "Hello! Nice to meet you. (Xin chào! Rất vui được gặp bạn.)" }) });
    };
    click(w, '.tab[data-tab="native"]');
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
    check("G6j tổng kết phiên có transcript + câu hay + ghi chú lỗi", appTxt(w).includes("Phiên trò chuyện đã kết thúc") && appTxt(w).includes("Câu hay dùng lại") && appTxt(w).includes("Ghi chú lỗi"));
  }
  console.log("\n== TỔNG: " + pass + " PASS / " + fail + " FAIL ==");
  if (failures.length) console.log("FAILURES: " + failures.join(", "));
  process.exit(fail ? 1 : 0);
}
main().catch((e) => { console.log("HARNESS ERROR: " + (e && e.stack || e)); process.exit(2); });
