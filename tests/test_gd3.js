/* Test jsdom đợt Bùi gật 25/10: chỗ nhận báo cáo phía máy chủ cho phiên trò chuyện AI.
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_gd3.js
   Dùng harness như test_gd2 (jsdom + eval inline, fake IDB, fetch stub, prompt stub). */
const { JSDOM } = require("jsdom");
const fs = require("fs");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8"); // SUA r2 v304: loader ve cay that (ban cu 16/11 do nham — mau PIN-A3)
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8"); // SUA r2 v304: loader ve cay that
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
  // Khong qua buoc nay, man auth chan nen tab Luyen tap khong co nut chat.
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
   (chi vip=true ma khong co user van la khach — chatGateState tra "guest").
   Duong bao cao dung supabase session (JWT) chu khong dung authState, nen
   R5 van kiem duoc "khong session -> khong goi mang" du da pin VIP o cua UI. */
function pinVip(w) { w.eval("authState.user = {id:'u1', email:'vip@test.vn'}; authState.vip = true; render();"); }
function txt(w, sel) { const el = w.document.querySelector(sel); return el ? el.textContent || "" : ""; }
function bodyTxt(w) { return w.document.body.textContent || ""; }
function appTxt(w) { const a = w.document.querySelector("#app"); return a ? a.textContent || "" : ""; }
/* Đợt dọn code thừa: helper openMirror cũ đã chết (main không gọi chỗ nào)
   nên gỡ hẳn cùng code hộp gương cũ, không thay bằng helper mới. */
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
const ORDER = ["m", "n", "p", "b", "f", "s", "h", "l", "t", "d", "k", "ɡ", "ŋ", "j", "i:", "e", "ɑ:", "ɔ:", "u:", "eɪ", "aɪ", "aʊ", "ɔɪ", "ɪ", "ʊ", "ʌ", "ɒ", "ɪə", "eə", "ʊə", "əʊ", "ə", "v", "z", "tʃ", "dʒ", "r", "w", "æ", "ɜ:", "θ", "ð", "ʒ", "ʃ"];
function seedWith(doneSyms) {
  const phDone = {};
  doneSyms.forEach((s) => { phDone[s] = true; });
  return JSON.stringify({ progress: {}, cards: {}, hard: {}, xp: 0, checkin: {}, studyLog: {}, savedWords: {}, goal: 30, pos: {}, skipped: [], phDone: phDone, testDone: false, xpClaimed: {}, migrated: false });
}


async function main() {
  const authed = () => Promise.resolve({ auth: { getSession: () => Promise.resolve({ data: { session: { access_token: "tok123" } } }) } });
  function openChat(w) {
    click(w, '#appSidebarNav [data-tab="native"]'); // DOI 30/10: tro chuyen mo tu trang rieng
    w.document.querySelector('[data-chat="type"]').click();
  }
  /* SUA v267 D-C04: nut Bao cao doi khoi phien chat xuong man tong ket, doi id
     #chatReport -> #chatSummaryReport — muon bao cao phai ket thuc phien truoc. */
  function openReport(w) {
    click(w, "#chatEnd");
    click(w, "#chatSummaryReport");
  }
  function reports(w) { try { return w.eval("state.chatReports") || []; } catch (e) { return []; } }

  console.log("\n== R1: gửi thành công về máy chủ ==");
  {
    const { w } = loadWindow();
    w.__supabaseReady = authed();
    pinVip(w); /* SUA v270: phien chat chi mo cho VIP — pin VIP de vao duoc phien roi moi kiem duong bao cao. */
    const calls = [];
    w.fetch = (url, opts) => {
      calls.push({ url, headers: opts.headers || {}, body: JSON.parse(opts.body || "{}") });
      return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({ ok: true }) });
    };
    const answers = ["nói bậy", "câu số 3"];
    w.prompt = () => answers.shift();
    openChat(w);
    check("R1a (SUA v267 D-C04) nut Bao cao KHONG con trong phien — hint huong xuong man tong ket",
      !w.document.querySelector("#chatReport") && appTxt(w).includes("bấm ⚑ Báo cáo ở màn tổng kết"));
    check("R1b ghi chú mới nói rõ chỉ gửi lý do + ghi chú ngắn, không còn câu chưa có hệ thống",
      appTxt(w).includes("chỉ gửi lý do + ghi chú ngắn") && !appTxt(w).includes("chưa có hệ thống xử lý báo cáo phía máy chủ"));
    click(w, "#chatEnd");
    check("R1a2 (SUA v267 D-C04) ket thuc phien thi man tong ket co nut #chatSummaryReport", !!w.document.querySelector("#chatSummaryReport"));
    click(w, "#chatSummaryReport");
    await tick(120);
    check("R1c gọi đúng hàm chat-report kèm JWT", calls.length === 1 && (calls[0].url || "").includes("chat-report") && (calls[0].headers.Authorization || "") === "Bearer tok123", calls[0] && calls[0].url);
    const b = calls[0] && calls[0].body;
    check("R1d payload tối thiểu đúng 3 trường, không transcript/audio", !!b && b.reason === "nói bậy" && b.note === "câu số 3" && typeof b.session_started_at === "string" && !("msgs" in b) && !("transcript" in b) && !("audio" in b), JSON.stringify(b));
    check("R1e toast báo đã gửi về máy chủ", (txt(w, "#toast") || "").includes("Đã gửi báo cáo về máy chủ"), txt(w, "#toast"));
    check("R1f bản lưu trên máy đánh dấu đã gửi", reports(w).length === 1 && reports(w)[0].sent === true, JSON.stringify(reports(w)));
  }

  console.log("\n== R2: 401 -> cần đăng nhập, giữ bản lưu ==");
  {
    const { w } = loadWindow();
    w.__supabaseReady = authed();
    pinVip(w); /* SUA v270: phien chat chi mo cho VIP — pin VIP de vao duoc phien roi moi kiem duong bao cao. */
    let n = 0;
    w.fetch = () => { n++; return Promise.resolve({ ok: false, status: 401 }); };
    w.prompt = () => "nội dung 18+";
    // prompt thứ hai (ghi chú) trả rỗng
    const orig = w.prompt;
    let c = 0;
    w.prompt = () => { c++; return c === 1 ? "nội dung 18+" : ""; };
    openChat(w);
    openReport(w);
    await tick(120);
    check("R2a toast cần đăng nhập + đã lưu trên máy", (txt(w, "#toast") || "").includes("Cần đăng nhập") && (txt(w, "#toast") || "").includes("lưu trên máy"), txt(w, "#toast"));
    check("R2b bản lưu giữ lại, chưa đánh dấu gửi", reports(w).length === 1 && reports(w)[0].sent === false);
  }

  console.log("\n== R3: 404 -> hệ thống chưa mở, giữ bản lưu ==");
  {
    const { w } = loadWindow();
    w.__supabaseReady = authed();
    pinVip(w); /* SUA v270: phien chat chi mo cho VIP — pin VIP de vao duoc phien roi moi kiem duong bao cao. */
    w.fetch = () => Promise.resolve({ ok: false, status: 404 });
    let c = 0;
    w.prompt = () => { c++; return c === 1 ? "vi phạm pháp luật" : ""; };
    openChat(w);
    openReport(w);
    await tick(120);
    check("R3a toast nói rõ hệ thống chưa mở + đã lưu trên máy", (txt(w, "#toast") || "").includes("chưa mở") && (txt(w, "#toast") || "").includes("lưu trên máy"), txt(w, "#toast"));
    check("R3b bản lưu giữ lại", reports(w).length === 1 && reports(w)[0].sent === false);
  }

  console.log("\n== R4: mất mạng -> giữ bản lưu ==");
  {
    const { w } = loadWindow();
    w.__supabaseReady = authed();
    pinVip(w); /* SUA v270: phien chat chi mo cho VIP — pin VIP de vao duoc phien roi moi kiem duong bao cao. */
    w.fetch = () => Promise.reject(new Error("network down"));
    let c = 0;
    w.prompt = () => { c++; return c === 1 ? "nói bậy" : ""; };
    openChat(w);
    openReport(w);
    await tick(120);
    check("R4a toast mất mạng + đã lưu trên máy", (txt(w, "#toast") || "").includes("Mất mạng") && (txt(w, "#toast") || "").includes("lưu trên máy"), txt(w, "#toast"));
    check("R4b bản lưu giữ lại", reports(w).length === 1 && reports(w)[0].sent === false);
  }

  console.log("\n== R5: chưa đăng nhập -> không gọi mạng, giữ bản lưu ==");
  {
    const { w } = loadWindow();
    w.__supabaseReady = Promise.resolve(null);
    pinVip(w); /* SUA v270: phien chat chi mo cho VIP — pin VIP de vao duoc phien roi moi kiem duong bao cao. */
    let n = 0;
    w.fetch = () => { n++; return Promise.resolve({ ok: true, status: 200 }); };
    let c = 0;
    w.prompt = () => { c++; return c === 1 ? "nói bậy" : ""; };
    openChat(w);
    openReport(w);
    await tick(120);
    check("R5a không gọi mạng khi chưa đăng nhập", n === 0, "calls=" + n);
    check("R5b toast cần đăng nhập + đã lưu trên máy", (txt(w, "#toast") || "").includes("Cần đăng nhập") && (txt(w, "#toast") || "").includes("lưu trên máy"), txt(w, "#toast"));
    check("R5c bản lưu giữ lại", reports(w).length === 1 && reports(w)[0].sent === false);
  }

  console.log("\n== R6: hủy ở hộp lý do -> không lưu, không gọi ==");
  {
    const { w } = loadWindow();
    w.__supabaseReady = authed();
    pinVip(w); /* SUA v270: phien chat chi mo cho VIP — pin VIP de vao duoc phien roi moi kiem duong bao cao. */
    let n = 0;
    w.fetch = () => { n++; return Promise.resolve({ ok: true, status: 200 }); };
    w.prompt = () => null;
    openChat(w);
    openReport(w);
    await tick(80);
    check("R6a không lưu gì khi hủy", reports(w).length === 0);
    check("R6b không gọi mạng khi hủy", n === 0);
    check("R6c toast đã hủy", (txt(w, "#toast") || "").includes("Đã hủy báo cáo"), txt(w, "#toast"));
  }

  console.log("\n== R7: file phía máy chủ đi kèm ==");
  {
    const fn = fs.readFileSync(BASE + "/ielts-rebuild/chat-report-function.ts", "utf8");
    const sql = fs.readFileSync(BASE + "/ielts-rebuild/chat_reports.sql", "utf8");
    check("R7a hàm chat-report xác thực JWT kiểu ai-tutor + ghi bảng chat_reports",
      fn.includes("/auth/v1/user") && fn.includes("chat_reports") && fn.includes("SERVICE_ROLE_KEY"));
    const fnCode = fn.split("\n").filter((ln) => !/^\s*\/\//.test(ln)).join("\n");
    check("R7b code hàm không nhận transcript/audio (chỉ nhắc trong chú thích)", !/transcript|audio/.test(fnCode));
    check("R7c SQL tạo bảng chat_reports + bật RLS, không policy đọc cho người dùng",
      sql.includes("create table") && sql.includes("chat_reports") && sql.includes("enable row level security") && !/create policy/i.test(sql));
  }

  console.log("\n== TỔNG: " + pass + " PASS / " + fail + " FAIL ==");
  if (failures.length) console.log("FAILURES: " + failures.join(", "));
  process.exit(fail ? 1 : 0);
}
main().catch((e) => { console.log("HARNESS ERROR: " + (e && e.stack || e)); process.exit(2); });
